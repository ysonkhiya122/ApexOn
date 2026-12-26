/**
 * Resilient RTK Query base query (checklist items #1 caching-lite, #18
 * rate limiting, #24 circuit breakers, #29 timeouts, #27 logging, #32 p95).
 *
 * Wraps `fetchBaseQuery` with, in order: client-side rate limiting (token
 * bucket), a circuit breaker that short-circuits after repeated failures, an
 * in-memory GET cache, request latency recording, and a 503-style fast path
 * when the circuit is open.
 *
 * This is the SPA-side substitute for backend infrastructure. Real Redis
 * caching, server rate limiting, and circuit breakers live on the API gateway
 * (see docs); this layer makes the browser resilient and keeps p95 observable.
 */
import {
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import { logger } from '@/utils/logger';
import { recordLatency } from '@/utils/perf';

interface CacheEntry {
  data: unknown;
  expires: number;
}

class RequestCache {
  private store = new Map<string, CacheEntry>();
  constructor(private readonly ttlMs: number) {}

  get(key: string): unknown | undefined {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    if (Date.now() > entry.expires) {
      this.store.delete(key);
      return undefined;
    }
    return entry.data;
  }

  set(key: string, data: unknown): void {
    this.store.set(key, { data, expires: Date.now() + this.ttlMs });
  }
}

class TokenBucket {
  private tokens: number;
  private last = Date.now();

  constructor(
    private readonly capacity: number,
    private readonly refillMs: number
  ) {
    this.tokens = capacity;
  }

  async acquire(): Promise<void> {
    const now = Date.now();
    const elapsed = now - this.last;
    this.tokens = Math.min(this.capacity, this.tokens + (elapsed / this.refillMs) * this.capacity);
    this.last = now;
    if (this.tokens >= 1) {
      this.tokens -= 1;
      return;
    }
    const deficit = 1 - this.tokens;
    const wait = (deficit / this.capacity) * this.refillMs;
    await new Promise<void>((resolve) => setTimeout(resolve, wait));
    this.tokens = 0;
  }
}

class CircuitBreaker {
  private failures = 0;
  private openedAt: number | null = null;

  constructor(
    private readonly threshold: number,
    private readonly resetMs: number
  ) {}

  isOpen(): boolean {
    if (this.openedAt && Date.now() - this.openedAt > this.resetMs) {
      this.failures = 0;
      this.openedAt = null;
    }
    return this.failures >= this.threshold;
  }

  success(): void {
    this.failures = 0;
    this.openedAt = null;
  }

  failure(): void {
    this.failures += 1;
    if (this.failures >= this.threshold) this.openedAt = Date.now();
  }
}

export interface ResilientOptions {
  baseUrl: string;
  host: string;
  timeout?: number;
  cacheTtlMs?: number;
  rateLimit?: { capacity: number; refillMs: number };
  breaker?: { threshold: number; resetMs: number };
  failFastOn429?: boolean;
}

export function makeResilientBaseQuery(
  opts: ResilientOptions
): BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> {
  const base = fetchBaseQuery({ baseUrl: opts.baseUrl, timeout: opts.timeout });
  const cache = new RequestCache(opts.cacheTtlMs ?? 5 * 60 * 1000);
  const limiter = new TokenBucket(opts.rateLimit?.capacity ?? 10, opts.rateLimit?.refillMs ?? 1000);
  const breaker = new CircuitBreaker(opts.breaker?.threshold ?? 5, opts.breaker?.resetMs ?? 30_000);

  return async (args, api, extraOptions) => {
    await limiter.acquire();

    if (breaker.isOpen()) {
      logger.warn('Circuit breaker open; short-circuiting request', { host: opts.host });
      return {
        error: { status: 503, data: `Circuit open for ${opts.host}` } as FetchBaseQueryError,
      };
    }

    const method = typeof args === 'string' ? 'GET' : (args.method ?? 'GET');
    const key = `${method}:${typeof args === 'string' ? args : JSON.stringify(args)}`;

    if (method === 'GET') {
      const cached = cache.get(key);
      if (cached !== undefined) {
        logger.debug('Cache hit', { host: opts.host });
        return { data: cached };
      }
    }

    const start = performance.now();
    const result = await base(args, api, extraOptions);
    const ms = Math.round(performance.now() - start);
    recordLatency(opts.host, ms, !result.error);

    if (result.error) {
      breaker.failure();
      if (opts.failFastOn429 && result.error.status === 429) {
        logger.warn('Upstream rate limit (429); failing fast', { host: opts.host });
      }
    } else {
      breaker.success();
      if (method === 'GET' && result.data !== undefined) cache.set(key, result.data);
    }

    return result;
  };
}
