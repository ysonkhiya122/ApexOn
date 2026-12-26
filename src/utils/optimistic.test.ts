import { describe, it, expect, vi } from 'vitest';
import { withOptimistic } from './optimistic';

describe('withOptimistic', () => {
  it('applies the change, confirms, and returns the confirmed value', async () => {
    const apply = vi.fn();
    const confirm = vi.fn().mockResolvedValue('done');
    const rollback = vi.fn();

    const result = await withOptimistic(apply, confirm, rollback);

    expect(apply).toHaveBeenCalledTimes(1);
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(rollback).not.toHaveBeenCalled();
    expect(result).toBe('done');
  });

  it('applies the change, then rolls back on confirmation failure', async () => {
    const apply = vi.fn();
    const confirm = vi.fn().mockRejectedValue(new Error('network down'));
    const rollback = vi.fn();

    await expect(withOptimistic(apply, confirm, rollback)).rejects.toThrow('network down');

    expect(apply).toHaveBeenCalledTimes(1);
    expect(rollback).toHaveBeenCalledTimes(1);
  });
});
