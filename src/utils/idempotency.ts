/**
 * Idempotency key generation (checklist item #25). When the app eventually
 * talks to a backend that mutates state (POST/PUT/DELETE), every such request
 * should carry an `Idempotency-Key` header so that retries after a network
 * blip don't create duplicate records. This helper produces a unique key.
 */
export function createIdempotencyKey(prefix = 'apex'): string {
  const rand =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
  return `${prefix}_${rand}`;
}
