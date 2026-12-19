import * as v from 'valibot';

/**
 * Pipe action that fails with `message` when the value is `null`.
 *
 * @param message - Error message used when the value is `null`.
 *
 * @returns A pipe action that excludes `null` from the value.
 */
// @__NO_SIDE_EFFECTS__
export function toNonNullable<TInput>(message?: string) {
  return v.guard((value: TInput) => {
    return value !== null;
  }, message);
}
