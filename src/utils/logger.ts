/**
 * Structured logger (checklist item #27). Logs are emitted as a single
 * structured object so they survive JSON shipping to a collector / OpenTelemetry
 * exporter unchanged. In the browser the object is logged once (inspectable in
 * devtools); on the server (tests / SSR) it can be captured via `setLogSink`.
 */

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface LogContext {
  [key: string]: unknown;
}

export interface LogEntry {
  ts: string;
  level: LogLevel;
  message: string;
  service: string;
  context?: LogContext;
  error?: { name: string; message: string; stack?: string };
}

type LogSink = ((entry: LogEntry) => void) | null;

let sink: LogSink = null;

/**
 * Register a sink to forward structured logs to a backend, OpenTelemetry
 * exporter, or test harness. Pass `null` to disable.
 */
export function setLogSink(fn: LogSink): void {
  sink = fn;
}

const isBrowser = typeof window !== 'undefined';

function emit(entry: LogEntry): void {
  if (isBrowser) {
    const payload = { ...entry };
    switch (entry.level) {
      case 'error':
        console.error('[apexon]', payload);
        break;
      case 'warn':
        console.warn('[apexon]', payload);
        break;
      // info/debug are delivered to the injected sink only; the lint config
      // restricts browser console output to warn/error.
    }
  }
  if (sink) sink(entry);
}

function normalizeError(error: unknown): LogEntry['error'] {
  if (error instanceof Error) {
    return { name: error.name, message: error.message, stack: error.stack };
  }
  if (typeof error === 'string') return { name: 'Error', message: error };
  return { name: 'Unknown', message: String(error) };
}

export const logger = {
  debug(message: string, context?: LogContext): void {
    emit({ ts: new Date().toISOString(), level: 'debug', message, service: 'apexon-web', context });
  },
  info(message: string, context?: LogContext): void {
    emit({ ts: new Date().toISOString(), level: 'info', message, service: 'apexon-web', context });
  },
  warn(message: string, context?: LogContext): void {
    emit({ ts: new Date().toISOString(), level: 'warn', message, service: 'apexon-web', context });
  },
  error(message: string, error?: unknown, context?: LogContext): void {
    emit({
      ts: new Date().toISOString(),
      level: 'error',
      message,
      service: 'apexon-web',
      context,
      error: error === undefined ? undefined : normalizeError(error),
    });
  },
};
