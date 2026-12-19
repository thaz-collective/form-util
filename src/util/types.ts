import type { ZonedDateTime, CalendarDateTime, CalendarDate, Time } from '@internationalized/date';

/**
 * Every `Temporal` type that can be converted to `@internationalized/date`.
 */
export type TemporalDateTimeValue =
  | Temporal.ZonedDateTime
  | Temporal.PlainDateTime
  | Temporal.PlainDate
  | Temporal.PlainTime;

/**
 * The convertible `Temporal` types that contain a date.
 */
export type TemporalDateValue = Temporal.ZonedDateTime | Temporal.PlainDateTime | Temporal.PlainDate;

/**
 * The convertible `Temporal` types that contain a time.
 */
export type TemporalTimeValue = Temporal.ZonedDateTime | Temporal.PlainDateTime | Temporal.PlainTime;

/**
 * The `@internationalized/date` type that the `Temporal` type `T` converts to.
 */
export type MapTemporalToInternationalized<T extends TemporalDateTimeValue> = T extends Temporal.ZonedDateTime
  ? ZonedDateTime
  : T extends Temporal.PlainDateTime
    ? CalendarDateTime
    : T extends Temporal.PlainDate
      ? CalendarDate
      : T extends Temporal.PlainTime
        ? Time
        : never;

/**
 * Every `@internationalized/date` type that can be converted to `Temporal`.
 */
export type InternationalizedDateTimeValue = ZonedDateTime | CalendarDateTime | CalendarDate | Time;

/**
 * The `@internationalized/date` types that contain a date.
 */
export type InternationalizedDateValue = ZonedDateTime | CalendarDateTime | CalendarDate;

/**
 * The `@internationalized/date` types that contain a time.
 */
export type InternationalizedTimeValue = ZonedDateTime | CalendarDateTime | Time;

/**
 * The `Temporal` type that the `@internationalized/date` type `T` converts to.
 */
export type MapInternationalizedToTemporal<T extends InternationalizedDateTimeValue> = T extends ZonedDateTime
  ? Temporal.ZonedDateTime
  : T extends CalendarDateTime
    ? Temporal.PlainDateTime
    : T extends CalendarDate
      ? Temporal.PlainDate
      : T extends Time
        ? Temporal.PlainTime
        : never;
