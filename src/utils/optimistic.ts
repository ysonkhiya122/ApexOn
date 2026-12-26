/**
 * Optimistic update helper (checklist item #9). Applies a tentative UI change
 * immediately, confirms it with the server, and rolls back on failure. With the
 * current client-only state, mutations are already instant; this pattern is the
 * building block for optimistic UI once a real backend exists, and is used by
 * the fan-profile favorites toggle.
 */
export async function withOptimistic<T>(
  apply: () => void,
  confirm: () => Promise<T>,
  rollback: () => void
): Promise<T> {
  apply();
  try {
    return await confirm();
  } catch (err) {
    rollback();
    throw err;
  }
}
