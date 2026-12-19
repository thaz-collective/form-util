import * as v from 'valibot';

/**
 * Valibot pipe action that can be applied to the `boolean` value.
 */
export type BooleanAction<TInput = boolean, TOutput = TInput> = v.PipeAction<TInput, TOutput, v.BaseIssue<unknown>>;

const TRUE_OPTIONS = ['y', 'yes', 'true', '1', 'on'];
const FALSE_OPTIONS = ['n', 'no', 'false', '0', 'off'];

/**
 * Nullable `boolean` schema. Accepts `null` / `undefined` / `boolean` / common truthy-falsy
 * strings (`yes`/`no`, `y`/`n`, `true`/`false`, `1`/`0`, `on`/`off`, trimmed and
 * case-insensitive). A blank string becomes `null`. Use with `f.toNonNullable` to require a value.
 *
 * @param message - Optional wrong-type error text.
 * @param actions - Additional valibot actions applied to the `boolean` value.
 *
 * @returns A schema outputting `boolean | null`.
 */
// @__NO_SIDE_EFFECTS__
export function boolean(message?: string, ...actions: BooleanAction[]) {
  return v.union(
    [
      v.null(message),
      v.pipe(
        v.undefined(message),
        v.transform(() => null),
      ),
      v.pipe(v.boolean(message), ...actions),
      v.pipe(
        v.string(message),
        v.trim(),
        v.union(
          [
            v.pipe(
              v.literal('', message),
              v.transform(() => null),
            ),
            v.pipe(
              v.string(message),
              v.toLowerCase(),
              v.picklist([...TRUE_OPTIONS, ...FALSE_OPTIONS], message),
              v.transform((input) => TRUE_OPTIONS.includes(input)),
              v.pipe(v.boolean(message), ...actions),
            ),
          ],
          message,
        ),
      ),
    ],
    message,
  );
}
