import * as t from '@thaz/temporal-util';

import * as v from 'valibot';

import { toPlainDate } from '#src/internationalized-date/actions/to-plain-date-value';
import { internationalizedCalendarDate } from '#src/internationalized-date/schema/internationalized-calendar-date';
import { internationalizedCalendarDateTime } from '#src/internationalized-date/schema/internationalized-calendar-date-time';
import { internationalizedZonedDateTime } from '#src/internationalized-date/schema/internationalized-zoned-date-time';

/**
 * Valibot pipe action that can be applied to the `Temporal.PlainDate` value.
 */
export type PlainDateAction<TInput = Temporal.PlainDate, TOutput = TInput> = v.PipeAction<
  TInput,
  TOutput,
  v.BaseIssue<unknown>
>;

/**
 * Nullable `Temporal.PlainDate` schema. Accepts `null` / `undefined` / `Temporal.PlainDate` /
 * `Temporal.ZonedDateTime` / `Temporal.PlainDateTime` / `@internationalized/date` `ZonedDateTime`
 * / `CalendarDateTime` / `CalendarDate`. Use with `f.toNonNullable` to require a value.
 *
 * @param message - Optional wrong-type error text.
 * @param actions - Additional valibot actions applied to the `Temporal.PlainDate` value.
 *
 * @returns A schema outputting `Temporal.PlainDate | null`.
 */
// @__NO_SIDE_EFFECTS__
export function plainDate(message?: string, ...actions: PlainDateAction[]) {
  return v.union(
    [
      v.null(message),
      v.pipe(
        v.undefined(message),
        v.transform(() => null),
      ),
      v.pipe(t.plainDate(message), ...actions),
      v.pipe(t.zonedDateTime(message), t.toPlainDate(message), v.pipe(t.plainDate(message), ...actions)),
      v.pipe(t.plainDateTime(message), t.toPlainDate(message), v.pipe(t.plainDate(message), ...actions)),
      v.pipe(internationalizedZonedDateTime(message), toPlainDate(message), v.pipe(t.plainDate(message), ...actions)),
      v.pipe(
        internationalizedCalendarDateTime(message),
        toPlainDate(message),
        v.pipe(t.plainDate(message), ...actions),
      ),
      v.pipe(internationalizedCalendarDate(message), toPlainDate(message), v.pipe(t.plainDate(message), ...actions)),
    ],
    message,
  );
}
