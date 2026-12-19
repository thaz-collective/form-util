import * as v from 'valibot';

/**
 * Pipe action that fails with `message` when the value is `null` or `undefined`.
 *
 * @param message - Error message used when the value is `null` or `undefined`.
 *
 * @returns A pipe action that excludes `null` and `undefined` from the value.
 */
// @__NO_SIDE_EFFECTS__
export function toNonNullish<TInput>(message?: string) {
  return v.guard((value: TInput) => {
    return value !== null && value !== undefined;
  }, message);
}
