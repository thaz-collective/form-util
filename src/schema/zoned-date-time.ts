import * as t from '@thaz/temporal-util';

import * as v from 'valibot';

import { toZonedDateTime } from '#src/internationalized-date/actions/to-zoned-date-time-value';
import { internationalizedZonedDateTime } from '#src/internationalized-date/schema/internationalized-zoned-date-time';

/**
 * Valibot pipe action that can be applied to the `Temporal.ZonedDateTime` value.
 */
export type ZonedDateTimeAction<TInput = Temporal.ZonedDateTime, TOutput = TInput> = v.PipeAction<
  TInput,
  TOutput,
  v.BaseIssue<unknown>
>;

/**
 * Nullable `Temporal.ZonedDateTime` schema. Accepts `null` / `undefined` /
 * `Temporal.ZonedDateTime` / `@internationalized/date` `ZonedDateTime`. Use with `f.toNonNullable`
 * to require a value.
 *
 * @param message - Optional wrong-type error text.
 * @param actions - Additional valibot actions applied to the `Temporal.ZonedDateTime` value.
 *
 * @returns A schema outputting `Temporal.ZonedDateTime | null`.
 */
// @__NO_SIDE_EFFECTS__
export function zonedDateTime(message?: string, ...actions: ZonedDateTimeAction[]) {
  return v.union(
    [
      v.null(message),
      v.pipe(
        v.undefined(message),
        v.transform(() => null),
      ),
      v.pipe(t.zonedDateTime(message), ...actions),
      v.pipe(
        internationalizedZonedDateTime(message),
        toZonedDateTime(message),
        v.pipe(t.zonedDateTime(message), ...actions),
      ),
    ],
    message,
  );
}
