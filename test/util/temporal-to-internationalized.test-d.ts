import { describe, expectTypeOf, test } from 'vite-plus/test';

import type { CalendarDate, CalendarDateTime, Time, ZonedDateTime } from '@internationalized/date';

import { temporalToInternationalized } from '#src/util/temporal-to-internationalized';

describe('temporalToInternationalized', () => {
  test('maps Temporal.ZonedDateTime to ZonedDateTime', () => {
    expectTypeOf(temporalToInternationalized<Temporal.ZonedDateTime>).returns.toEqualTypeOf<ZonedDateTime>();
  });

  test('maps Temporal.PlainDateTime to CalendarDateTime', () => {
    expectTypeOf(temporalToInternationalized<Temporal.PlainDateTime>).returns.toEqualTypeOf<CalendarDateTime>();
  });

  test('maps Temporal.PlainDate to CalendarDate', () => {
    expectTypeOf(temporalToInternationalized<Temporal.PlainDate>).returns.toEqualTypeOf<CalendarDate>();
  });

  test('maps Temporal.PlainTime to Time', () => {
    expectTypeOf(temporalToInternationalized<Temporal.PlainTime>).returns.toEqualTypeOf<Time>();
  });

  test('maps each member of a union', () => {
    expectTypeOf(temporalToInternationalized<Temporal.ZonedDateTime | Temporal.PlainTime>).returns.toEqualTypeOf<
      ZonedDateTime | Time
    >();
  });
});
