/**
 * Input sanitization helpers (checklist item #17, defense-in-depth).
 *
 * IMPORTANT: This is a frontend-only SPA with no SQL database, so there is no
 * actual SQL-injection surface here. Real SQL-injection protection happens
 * server-side via parameterized queries / an ORM — see docs. These helpers
 * exist as defense-in-depth to keep user-supplied search/filter strings from
 * breaking regexes or injecting markup into the DOM.
 */

/**
 * Strip ASCII control characters (codes < 0x20 and DEL 0x7f) from a string.
 * Implemented via a char-code check rather than a control-character regex so
 * the pattern stays readable and lint-clean.
 */
function stripControlChars(input: string): string {
  return Array.from(input)
    .filter((ch) => {
      const code = ch.charCodeAt(0);
      return code >= 0x20 && code !== 0x7f;
    })
    .join('');
}

export function sanitizeSearch(input: string): string {
  return stripControlChars(input)
    .replace(/[<>]/g, '') // strip angle brackets — no raw HTML
    .replace(/\s+/g, ' ') // collapse whitespace runs
    .slice(0, 64)
    .trim();
}

/** Escape a string for safe use inside a `RegExp`. */
export function escapeRegExp(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
