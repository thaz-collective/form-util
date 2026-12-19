import { describe, expect, test } from 'vite-plus/test';

import { ZonedDateTime, CalendarDateTime, CalendarDate, Time } from '@internationalized/date';

import { temporalToInternationalized } from '#src/util/temporal-to-internationalized';

describe('temporalToInternationalized', () => {
  describe('should convert to the matching type', () => {
    test.each([
      [
        'a Temporal.ZonedDateTime to a ZonedDateTime',
        Temporal.ZonedDateTime.from('2024-06-15T12:30:45.5-05:00[America/Chicago]'),
        new ZonedDateTime(2024, 6, 15, 'America/Chicago', -5 * 60 * 60 * 1000, 12, 30, 45, 500),
      ],
      [
        'a Temporal.PlainDateTime to a CalendarDateTime',
        Temporal.PlainDateTime.from('2024-01-01T10:15:30.25'),
        new CalendarDateTime(2024, 1, 1, 10, 15, 30, 250),
      ],
      ['a Temporal.PlainDate to a CalendarDate', Temporal.PlainDate.from('2024-01-01'), new CalendarDate(2024, 1, 1)],
      ['a Temporal.PlainTime to a Time', Temporal.PlainTime.from('10:15:30.25'), new Time(10, 15, 30, 250)],
    ])('converts %s', (_name, value, expected) => {
      expect(temporalToInternationalized(value)).toStrictEqual(expected);
    });
  });
});
