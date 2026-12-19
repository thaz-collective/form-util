import * as t from '@thaz/temporal-util';

import * as v from 'valibot';

import { toPlainTime } from '#src/internationalized-date/actions/to-plain-time-value';
import { internationalizedCalendarDateTime } from '#src/internationalized-date/schema/internationalized-calendar-date-time';
import { internationalizedTime } from '#src/internationalized-date/schema/internationalized-time';
import { internationalizedZonedDateTime } from '#src/internationalized-date/schema/internationalized-zoned-date-time';

/**
 * Valibot pipe action that can be applied to the `Temporal.PlainTime` value.
 */
export type PlainTimeAction<TInput = Temporal.PlainTime, TOutput = TInput> = v.PipeAction<
  TInput,
  TOutput,
  v.BaseIssue<unknown>
>;

/**
 * Nullable `Temporal.PlainTime` schema. Accepts `null` / `undefined` / `Temporal.PlainTime` /
 * `Temporal.ZonedDateTime` / `Temporal.PlainDateTime` / `@internationalized/date` `ZonedDateTime`
 * / `CalendarDateTime` / `Time`. Use with `f.toNonNullable` to require a value.
 *
 * @param message - Optional wrong-type error text.
 * @param actions - Additional valibot actions applied to the `Temporal.PlainTime` value.
 *
 * @returns A schema outputting `Temporal.PlainTime | null`.
 */
// @__NO_SIDE_EFFECTS__
export function plainTime(message?: string, ...actions: PlainTimeAction[]) {
  return v.union(
    [
      v.null(message),
      v.pipe(
        v.undefined(message),
        v.transform(() => null),
      ),
      v.pipe(t.plainTime(message), ...actions),
      v.pipe(t.zonedDateTime(message), t.toPlainTime(message), v.pipe(t.plainTime(message), ...actions)),
      v.pipe(t.plainDateTime(message), t.toPlainTime(message), v.pipe(t.plainTime(message), ...actions)),
      v.pipe(internationalizedZonedDateTime(message), toPlainTime(message), v.pipe(t.plainTime(message), ...actions)),
      v.pipe(
        internationalizedCalendarDateTime(message),
        toPlainTime(message),
        v.pipe(t.plainTime(message), ...actions),
      ),
      v.pipe(internationalizedTime(message), toPlainTime(message), v.pipe(t.plainTime(message), ...actions)),
    ],
    message,
  );
}
