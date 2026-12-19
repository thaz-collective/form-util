import { ZonedDateTime, CalendarDateTime, CalendarDate, Time } from '@internationalized/date';

import type { TemporalDateTimeValue, InternationalizedDateTimeValue, MapTemporalToInternationalized } from './types';

/**
 * Converts a `Temporal` value to the matching `@internationalized/date` type.
 *
 * - {@link Temporal.ZonedDateTime} -> `ZonedDateTime`
 * - {@link Temporal.PlainDateTime} -> `CalendarDateTime`
 * - {@link Temporal.PlainDate} -> `CalendarDate`
 * - {@link Temporal.PlainTime} -> `Time`
 *
 * `@internationalized/date` only supports milliseconds, so microseconds and nanoseconds are dropped.
 *
 * @param value - The `Temporal` value to convert.
 *
 * @returns The matching `@internationalized/date` value.
 */
export function temporalToInternationalized<T extends TemporalDateTimeValue>(
  value: T,
): MapTemporalToInternationalized<T>;
export function temporalToInternationalized(value: TemporalDateTimeValue): InternationalizedDateTimeValue {
  if (value instanceof Temporal.ZonedDateTime) {
    return new ZonedDateTime(
      value.year,
      value.month,
      value.day,
      value.timeZoneId,
      value.offsetNanoseconds / 1_000_000,
      value.hour,
      value.minute,
      value.second,
      value.millisecond,
    );
  }

  if (value instanceof Temporal.PlainDateTime) {
    return new CalendarDateTime(
      value.year,
      value.month,
      value.day,
      value.hour,
      value.minute,
      value.second,
      value.millisecond,
    );
  }

  if (value instanceof Temporal.PlainDate) {
    return new CalendarDate(value.year, value.month, value.day);
  }

  return new Time(value.hour, value.minute, value.second, value.millisecond);
}
