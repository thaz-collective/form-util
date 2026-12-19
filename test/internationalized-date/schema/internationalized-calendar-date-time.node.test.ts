import { describe, expect, test } from 'vite-plus/test';

import { CalendarDateTime, parseZonedDateTime, CalendarDate, Time } from '@internationalized/date';

import type {
  InternationalizedCalendarDateTimeIssue,
  InternationalizedCalendarDateTimeSchema,
} from '#src/internationalized-date/schema/internationalized-calendar-date-time';
import { internationalizedCalendarDateTime } from '#src/internationalized-date/schema/internationalized-calendar-date-time';

describe('internationalizedCalendarDateTime', () => {
  describe('should return schema object', () => {
    const baseSchema: Omit<InternationalizedCalendarDateTimeSchema<never>, 'message'> = {
      kind: 'schema',
      type: 'internationalized_calendar_date_time',
      reference: internationalizedCalendarDateTime,
      expects: '@internationalized/date.CalendarDateTime',
      async: false,
      '~standard': {
        version: 1,
        vendor: 'valibot',
        validate: expect.any(Function),
      },
      '~run': expect.any(Function),
    };

    test('with undefined message', () => {
      const schema: InternationalizedCalendarDateTimeSchema<undefined> = { ...baseSchema, message: undefined };

      expect(internationalizedCalendarDateTime()).toStrictEqual(schema);
      expect(internationalizedCalendarDateTime(undefined)).toStrictEqual(schema);
    });

    test('with string message', () => {
      expect(internationalizedCalendarDateTime('message')).toStrictEqual({
        ...baseSchema,
        message: 'message',
      } satisfies InternationalizedCalendarDateTimeSchema<string>);
    });

    test('with function message', () => {
      const message = () => 'message';

      expect(internationalizedCalendarDateTime(message)).toStrictEqual({
        ...baseSchema,
        message,
      } satisfies InternationalizedCalendarDateTimeSchema<typeof message>);
    });
  });

  describe('should return dataset without issues', () => {
    const schema = internationalizedCalendarDateTime();

    test.each([
      ['a calendar date-time', new CalendarDateTime(2024, 1, 1, 10, 30, 0)],
      ['midnight', new CalendarDateTime(2024, 1, 1, 0, 0, 0)],
    ])('for %s', (_name, value) => {
      expect(schema['~run']({ value }, {})).toStrictEqual({ typed: true, value });
    });
  });

  describe('should return dataset with issues', () => {
    const schema = internationalizedCalendarDateTime('message');
    const baseIssue: Omit<InternationalizedCalendarDateTimeIssue, 'input' | 'received'> = {
      kind: 'schema',
      type: 'internationalized_calendar_date_time',
      expected: '@internationalized/date.CalendarDateTime',
      message: 'message',
      requirement: undefined,
      path: undefined,
      issues: undefined,
      lang: undefined,
      abortEarly: undefined,
      abortPipeEarly: undefined,
    };

    test.each([
      ['calendar date-time strings', '2024-01-01T10:30:00', '"2024-01-01T10:30:00"'],
      ['null', null, 'null'],
      ['undefined', undefined, 'undefined'],
      ['numbers', 0, '0'],
      ['booleans', true, 'true'],
      ['objects', {}, 'Object'],
      ['Temporal.ZonedDateTime', Temporal.ZonedDateTime.from('2024-01-01T00:00:00+00:00[UTC]'), 'ZonedDateTime'],
      ['Temporal.Instant', Temporal.Instant.fromEpochMilliseconds(0), 'Instant'],
      ['Temporal.PlainDateTime', Temporal.PlainDateTime.from('2024-01-01T10:00:00'), 'PlainDateTime'],
      ['Temporal.PlainDate', Temporal.PlainDate.from('2024-01-01'), 'PlainDate'],
      ['Temporal.PlainTime', Temporal.PlainTime.from('12:00:00'), 'PlainTime'],
    ])('for %s', (_name, value, received) => {
      expect(schema['~run']({ value }, {})).toStrictEqual({
        typed: false,
        value,
        issues: [{ ...baseIssue, input: value, received }],
      });
    });

    test.each([
      ['@internationalized/date CalendarDate', new CalendarDate(2024, 1, 1)],
      ['@internationalized/date ZonedDateTime', parseZonedDateTime('2024-01-01T00:00:00+00:00[UTC]')],
      ['@internationalized/date Time', new Time(12, 0, 0)],
    ])('for %s', (_name, value) => {
      expect(schema['~run']({ value }, {})).toStrictEqual({
        typed: false,
        value,
        issues: [{ ...baseIssue, input: value, received: value.constructor.name }],
      });
    });
  });
});
