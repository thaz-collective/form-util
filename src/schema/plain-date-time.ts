import * as t from '@thaz/temporal-util';

import * as v from 'valibot';

import { toPlainDateTime } from '#src/internationalized-date/actions/to-plain-date-time-value';
import { internationalizedCalendarDateTime } from '#src/internationalized-date/schema/internationalized-calendar-date-time';
import { internationalizedZonedDateTime } from '#src/internationalized-date/schema/internationalized-zoned-date-time';

/**
 * Valibot pipe action that can be applied to the `Temporal.PlainDateTime` value.
 */
export type PlainDateTimeAction<TInput = Temporal.PlainDateTime, TOutput = TInput> = v.PipeAction<
  TInput,
  TOutput,
  v.BaseIssue<unknown>
>;

/**
 * Nullable `Temporal.PlainDateTime` schema. Accepts `null` / `undefined` / `Temporal.PlainDateTime`
 * / `Temporal.ZonedDateTime` / `@internationalized/date` `ZonedDateTime` / `CalendarDateTime`.
 * Use with `f.toNonNullable` to require a value.
 *
 * @param message - Optional wrong-type error text.
 * @param actions - Additional valibot actions applied to the `Temporal.PlainDateTime` value.
 *
 * @returns A schema outputting `Temporal.PlainDateTime | null`.
 */
// @__NO_SIDE_EFFECTS__
export function plainDateTime(message?: string, ...actions: PlainDateTimeAction[]) {
  return v.union(
    [
      v.null(message),
      v.pipe(
        v.undefined(message),
        v.transform(() => null),
      ),
      v.pipe(t.plainDateTime(message), ...actions),
      v.pipe(t.zonedDateTime(message), t.toPlainDateTime(message), v.pipe(t.plainDateTime(message), ...actions)),
      v.pipe(
        internationalizedZonedDateTime(message),
        toPlainDateTime(message),
        v.pipe(t.plainDateTime(message), ...actions),
      ),
      v.pipe(
        internationalizedCalendarDateTime(message),
        toPlainDateTime(message),
        v.pipe(t.plainDateTime(message), ...actions),
      ),
    ],
    message,
  );
}
