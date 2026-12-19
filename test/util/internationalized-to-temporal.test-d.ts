import { describe, expectTypeOf, test } from 'vite-plus/test';

import type { CalendarDate, CalendarDateTime, Time, ZonedDateTime } from '@internationalized/date';

import { internationalizedToTemporal } from '#src/util/internationalized-to-temporal';

describe('internationalizedToTemporal', () => {
  test('maps ZonedDateTime to Temporal.ZonedDateTime', () => {
    expectTypeOf(internationalizedToTemporal<ZonedDateTime>).returns.toEqualTypeOf<Temporal.ZonedDateTime>();
  });

  test('maps CalendarDateTime to Temporal.PlainDateTime', () => {
    expectTypeOf(internationalizedToTemporal<CalendarDateTime>).returns.toEqualTypeOf<Temporal.PlainDateTime>();
  });

  test('maps CalendarDate to Temporal.PlainDate', () => {
    expectTypeOf(internationalizedToTemporal<CalendarDate>).returns.toEqualTypeOf<Temporal.PlainDate>();
  });

  test('maps Time to Temporal.PlainTime', () => {
    expectTypeOf(internationalizedToTemporal<Time>).returns.toEqualTypeOf<Temporal.PlainTime>();
  });

  test('maps each member of a union', () => {
    expectTypeOf(internationalizedToTemporal<ZonedDateTime | Time>).returns.toEqualTypeOf<
      Temporal.ZonedDateTime | Temporal.PlainTime
    >();
  });
});
