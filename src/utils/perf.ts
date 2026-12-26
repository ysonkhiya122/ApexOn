/**
 * Client-side performance instrumentation (checklist items #28 tracing-lite and
 * #32 p95 latency). Records request latency per upstream host and computes
 * rolling p50/p95/p99 plus error rate. Also provides a lightweight span tracer
 * that feeds the structured logger. A real deployment would forward these
 * samples to OpenTelemetry + a backend metrics store; here we keep them in
 * memory and expose them via `getLatencyStats`.
 */
import { logger } from '@/utils/logger';

export interface LatencySample {
  host: string;
  ms: number;
  ok: boolean;
  at: number;
}

const samples: LatencySample[] = [];
const MAX_SAMPLES = 500;

export function recordLatency(host: string, ms: number, ok = true): void {
  samples.push({ host, ms, ok, at: Date.now() });
  if (samples.length > MAX_SAMPLES) {
    samples.splice(0, samples.length - MAX_SAMPLES);
  }
}

function percentile(values: number[], p: number): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.floor((p / 100) * sorted.length)));
  return sorted[idx];
}

export interface LatencyStats {
  count: number;
  p50: number | null;
  p95: number | null;
  p99: number | null;
  errorRate: number;
}

export function getLatencyStats(host?: string, windowMs = 5 * 60 * 1000): LatencyStats {
  const cutoff = Date.now() - windowMs;
  const relevant = samples.filter((s) => (!host || s.host === host) && s.at >= cutoff);
  const ms = relevant.map((s) => s.ms);
  return {
    count: relevant.length,
    p50: percentile(ms, 50),
    p95: percentile(ms, 95),
    p99: percentile(ms, 99),
    errorRate: relevant.length ? relevant.filter((s) => !s.ok).length / relevant.length : 0,
  };
}

export interface Span {
  name: string;
  start: number;
  attrs: Record<string, unknown>;
}

/**
 * Minimal span tracer. Returns an object with `end()` that logs the duration.
 * Mirrors the OpenTelemetry span lifecycle (start/finish + attributes).
 */
export function startSpan(
  name: string,
  attrs: Record<string, unknown> = {}
): {
  end: (extra?: Record<string, unknown>) => number;
} {
  const span: Span = { name, start: performance.now(), attrs };
  return {
    end(extra?: Record<string, unknown>): number {
      const durationMs = performance.now() - span.start;
      logger.debug(`span ${name} completed`, {
        ...span.attrs,
        ...extra,
        span: name,
        durationMs: Math.round(durationMs * 100) / 100,
      });
      return durationMs;
    },
  };
}
