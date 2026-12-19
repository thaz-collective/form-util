import { ZonedDateTime, CalendarDateTime, CalendarDate } from '@internationalized/date';

import type { TemporalDateTimeValue, InternationalizedDateTimeValue, MapInternationalizedToTemporal } from './types';

/**
 * Converts an `@internationalized/date` value to the matching `Temporal` type.
 *
 * - `ZonedDateTime` -> {@link Temporal.ZonedDateTime}
 * - `CalendarDateTime` -> {@link Temporal.PlainDateTime}
 * - `CalendarDate` -> {@link Temporal.PlainDate}
 * - `Time` -> {@link Temporal.PlainTime}
 *
 * The offset of a `ZonedDateTime` is kept, so both passes of a repeated hour (DST) convert correctly. An
 * offset that does not match the time zone is ignored.
 *
 * @param value - The `@internationalized/date` value to convert.
 *
 * @returns The matching `Temporal` value.
 */
export function internationalizedToTemporal<T extends InternationalizedDateTimeValue>(
  value: T,
): MapInternationalizedToTemporal<T>;
export function internationalizedToTemporal(value: InternationalizedDateTimeValue): TemporalDateTimeValue {
  if (value instanceof ZonedDateTime) {
    return Temporal.ZonedDateTime.from(value.toString(), { offset: 'prefer' });
  }

  if (value instanceof CalendarDateTime) {
    return Temporal.PlainDateTime.from(value.toString());
  }

  if (value instanceof CalendarDate) {
    return Temporal.PlainDate.from(value.toString());
  }

  return Temporal.PlainTime.from(value.toString());
}
