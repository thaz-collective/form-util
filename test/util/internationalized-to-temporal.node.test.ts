import { describe, expect, test } from 'vite-plus/test';

import { ZonedDateTime, CalendarDateTime, CalendarDate, Time } from '@internationalized/date';

import { internationalizedToTemporal } from '#src/util/internationalized-to-temporal';

describe('internationalizedToTemporal', () => {
  describe('should convert to the matching type', () => {
    test.each([
      [
        'a ZonedDateTime to a Temporal.ZonedDateTime',
        new ZonedDateTime(2024, 6, 15, 'America/Chicago', -5 * 60 * 60 * 1000, 12, 30, 45, 500),
        Temporal.ZonedDateTime.from('2024-06-15T12:30:45.5-05:00[America/Chicago]'),
      ],
      [
        'a CalendarDateTime to a Temporal.PlainDateTime',
        new CalendarDateTime(2024, 1, 1, 10, 15, 30, 250),
        Temporal.PlainDateTime.from('2024-01-01T10:15:30.25'),
      ],
      ['a CalendarDate to a Temporal.PlainDate', new CalendarDate(2024, 1, 1), Temporal.PlainDate.from('2024-01-01')],
      ['a Time to a Temporal.PlainTime', new Time(10, 15, 30, 250), Temporal.PlainTime.from('10:15:30.25')],
    ])('converts %s', (_name, value, expected) => {
      expect(internationalizedToTemporal(value)).toStrictEqual(expected);
    });
  });

  describe('time zone offsets', () => {
    const hour = 60 * 60 * 1000;

    test.each([
      ['the first pass of a repeated hour', -5 * hour, '2024-11-03T01:30:00-05:00[America/Chicago]'],
      ['the second pass of a repeated hour', -6 * hour, '2024-11-03T01:30:00-06:00[America/Chicago]'],
      ['an offset that does not match the time zone', 0, '2024-11-03T01:30:00-05:00[America/Chicago]'],
    ])('handles %s', (_name, offset, expected) => {
      const value = new ZonedDateTime(2024, 11, 3, 'America/Chicago', offset, 1, 30, 0);

      expect(internationalizedToTemporal(value)).toStrictEqual(Temporal.ZonedDateTime.from(expected));
    });
  });
});
