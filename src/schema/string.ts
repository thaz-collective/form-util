import * as v from 'valibot';

/**
 * Valibot pipe action that can be applied to the `string` value.
 */
export type StringAction<TInput = string, TOutput = TInput> = v.PipeAction<TInput, TOutput, v.BaseIssue<unknown>>;

/**
 * Nullable `string` schema. Accepts `null` / `undefined` / `string`, trimmed (an empty result
 * becomes `null`). Use with `f.toNonNullable` to require a value.
 *
 * @param message - Optional wrong-type error text.
 * @param actions - Additional valibot actions applied to the `string` value.
 *
 * @returns A schema outputting `string | null`.
 */
// @__NO_SIDE_EFFECTS__
export function string(message?: string, ...actions: StringAction[]) {
  return v.union(
    [
      v.null(message),
      v.pipe(
        v.undefined(message),
        v.transform(() => null),
      ),
      v.pipe(
        v.string(message),
        v.trim(),
        v.union(
          [
            v.pipe(
              v.literal('', message),
              v.transform(() => null),
            ),
            v.pipe(v.string(message), ...actions),
          ],
          message,
        ),
      ),
    ],
    message,
  );
}
