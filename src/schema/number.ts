import * as v from 'valibot';

/**
 * Valibot pipe action that can be applied to the `number` value.
 */
export type NumberAction<TInput = number, TOutput = TInput> = v.PipeAction<TInput, TOutput, v.BaseIssue<unknown>>;

/**
 * Nullable `number` schema. Accepts `null` / `undefined` / a finite `number` / `string`
 * representing a finite number, trimmed (an empty result becomes `null`). Use with `f.toNonNullable` to require a value.
 *
 * @param message - Optional wrong-type error text.
 * @param actions - Additional valibot actions applied to the `number` value.
 *
 * @returns A schema outputting `number | null`.
 */
// @__NO_SIDE_EFFECTS__
export function number(message?: string, ...actions: NumberAction[]) {
  return v.union(
    [
      v.null(message),
      v.pipe(
        v.undefined(message),
        v.transform(() => null),
      ),
      v.pipe(v.number(message), v.finite(message), ...actions),
      v.pipe(
        v.string(message),
        v.trim(),
        v.union(
          [
            v.pipe(
              v.literal('', message),
              v.transform(() => null),
            ),
            v.pipe(v.string(message), v.toNumber(message), v.pipe(v.number(message), v.finite(message), ...actions)),
          ],
          message,
        ),
      ),
    ],
    message,
  );
}
