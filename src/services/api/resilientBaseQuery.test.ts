import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import type { BaseQueryApi } from '@reduxjs/toolkit/query';
import { makeResilientBaseQuery } from './resilientBaseQuery';

/**
 * Integration tests for the resilient base query — the SPA-side stand-in for
 * backend infra (checklist items #1 cache, #18 rate limiting, #24 circuit
 * breaker, #29 timeout). They drive a mocked `fetch` through the real
 * token-bucket, cache, and breaker logic.
 */

const jsonResponse = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });

function makeApi(): BaseQueryApi {
  const controller = new AbortController();
  return {
    getState: () => ({}),
    dispatch: () => Promise.resolve(undefined as never),
    signal: controller.signal,
    abort: (reason?: string) => controller.abort(reason),
    extra: undefined,
  } as unknown as BaseQueryApi;
}

describe('resilientBaseQuery', () => {
  let api: BaseQueryApi;

  beforeEach(() => {
    vi.restoreAllMocks();
    api = makeApi();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('caches GET responses and reuses them on a second call', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ ok: 1 }));
    vi.stubGlobal('fetch', fetchMock);

    const baseQuery = makeResilientBaseQuery({ baseUrl: 'https://api.test', host: 't' });
    await baseQuery('/thing', api, {});
    await baseQuery('/thing', api, {});

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('does not cache errors and re-fetches', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ error: 'boom' }, 500))
      .mockResolvedValueOnce(jsonResponse({ ok: 1 }));
    vi.stubGlobal('fetch', fetchMock);

    const baseQuery = makeResilientBaseQuery({ baseUrl: 'https://api.test', host: 't' });
    await baseQuery('/thing', api, {});
    await baseQuery('/thing', api, {});

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('opens the circuit breaker and short-circuits after repeated failures', async () => {
    // A fresh Response per call — reusing one body-consumed Response throws.
    const fetchMock = vi
      .fn()
      .mockImplementation(() => Promise.resolve(jsonResponse({ error: 'down' }, 500)));
    vi.stubGlobal('fetch', fetchMock);

    const baseQuery = makeResilientBaseQuery({
      baseUrl: 'https://api.test',
      host: 't',
      breaker: { threshold: 2, resetMs: 60_000 },
    });

    const first = await baseQuery('/thing', api, {});
    const second = await baseQuery('/thing', api, {});
    const third = await baseQuery('/thing', api, {});

    // First two reach the network, the third is short-circuited (503).
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(first.error).toBeTruthy();
    expect(second.error).toBeTruthy();
    expect(third.error).toMatchObject({ status: 503 });
  });

  it('closes the circuit after the reset window elapses', async () => {
    let fail = true;
    const fetchMock = vi
      .fn()
      .mockImplementation(() =>
        fail
          ? Promise.resolve(jsonResponse({ error: 'x' }, 500))
          : Promise.resolve(jsonResponse({ ok: 1 }))
      );
    vi.stubGlobal('fetch', fetchMock);

    const baseQuery = makeResilientBaseQuery({
      baseUrl: 'https://api.test',
      host: 't',
      breaker: { threshold: 1, resetMs: 50 },
    });

    await baseQuery('/a', api, {}); // fails -> circuit opens
    expect((await baseQuery('/b', api, {})).error).toMatchObject({ status: 503 });

    fail = false;
    // Wait out the short reset window so the breaker allows a probe.
    await new Promise((r) => setTimeout(r, 70));
    const result = await baseQuery('/c', api, {});
    expect(result.data).toEqual({ ok: 1 });
  });

  it('records request latency via the perf sink', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ ok: 1 }));
    vi.stubGlobal('fetch', fetchMock);

    const baseQuery = makeResilientBaseQuery({ baseUrl: 'https://api.test', host: 'latency' });
    await baseQuery('/thing', api, {});

    // Latency stats accumulate per host; a recorded entry must exist.
    const { getLatencyStats } = await import('@/utils/perf');
    const stats = getLatencyStats('latency');
    expect(stats.count).toBeGreaterThan(0);
  });
});
