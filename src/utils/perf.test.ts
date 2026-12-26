import { describe, it, expect, beforeEach } from 'vitest';
import { recordLatency, getLatencyStats, startSpan } from './perf';

describe('perf latency instrumentation', () => {
  beforeEach(() => {
    // getLatencyStats filters by a 5-minute window; record samples with a
    // current timestamp by relying on real time (Date.now()).
  });

  it('computes p50/p95/p99 from recorded samples', () => {
    const host = 'test-host';
    for (let i = 1; i <= 100; i++) recordLatency(host, i, true);

    const stats = getLatencyStats(host);
    expect(stats.count).toBe(100);
    // percentile() uses floor(p/100 * n), so index 50 -> value 51, etc.
    expect(stats.p50).toBe(51);
    expect(stats.p95).toBe(96);
    expect(stats.p99).toBe(100);
    expect(stats.errorRate).toBe(0);
  });

  it('tracks error rate separately', () => {
    const host = 'test-host-err';
    recordLatency(host, 10, true);
    recordLatency(host, 20, false);
    recordLatency(host, 30, true);
    recordLatency(host, 40, false);

    const stats = getLatencyStats(host);
    expect(stats.count).toBe(4);
    expect(stats.errorRate).toBe(0.5);
  });

  it('scopes stats to a single host', () => {
    recordLatency('host-a', 10, true);
    recordLatency('host-b', 20, true);

    expect(getLatencyStats('host-a').count).toBe(1);
    expect(getLatencyStats('host-b').count).toBe(1);
  });

  it('startSpan returns a duration on end()', () => {
    const span = startSpan('test-span', { foo: 'bar' });
    const duration = span.end();
    expect(typeof duration).toBe('number');
    expect(duration).toBeGreaterThanOrEqual(0);
  });
});
