import { describe, expect, test } from 'vite-plus/test';

import { CalendarDate, parseZonedDateTime, CalendarDateTime, Time } from '@internationalized/date';

import type {
  InternationalizedCalendarDateIssue,
  InternationalizedCalendarDateSchema,
} from '#src/internationalized-date/schema/internationalized-calendar-date';
import { internationalizedCalendarDate } from '#src/internationalized-date/schema/internationalized-calendar-date';

describe('internationalizedCalendarDate', () => {
  describe('should return schema object', () => {
    const baseSchema: Omit<InternationalizedCalendarDateSchema<never>, 'message'> = {
      kind: 'schema',
      type: 'internationalized_calendar_date',
      reference: internationalizedCalendarDate,
      expects: '@internationalized/date.CalendarDate',
      async: false,
      '~standard': {
        version: 1,
        vendor: 'valibot',
        validate: expect.any(Function),
      },
      '~run': expect.any(Function),
    };

    test('with undefined message', () => {
      const schema: InternationalizedCalendarDateSchema<undefined> = { ...baseSchema, message: undefined };

      expect(internationalizedCalendarDate()).toStrictEqual(schema);
      expect(internationalizedCalendarDate(undefined)).toStrictEqual(schema);
    });

    test('with string message', () => {
      expect(internationalizedCalendarDate('message')).toStrictEqual({
        ...baseSchema,
        message: 'message',
      } satisfies InternationalizedCalendarDateSchema<string>);
    });

    test('with function message', () => {
      const message = () => 'message';

      expect(internationalizedCalendarDate(message)).toStrictEqual({
        ...baseSchema,
        message,
      } satisfies InternationalizedCalendarDateSchema<typeof message>);
    });
  });

  describe('should return dataset without issues', () => {
    const schema = internationalizedCalendarDate();

    test.each([
      ['a calendar date', new CalendarDate(2024, 1, 1)],
      ['a leap day', new CalendarDate(2024, 2, 29)],
    ])('for %s', (_name, value) => {
      expect(schema['~run']({ value }, {})).toStrictEqual({ typed: true, value });
    });
  });

  describe('should return dataset with issues', () => {
    const schema = internationalizedCalendarDate('message');
    const baseIssue: Omit<InternationalizedCalendarDateIssue, 'input' | 'received'> = {
      kind: 'schema',
      type: 'internationalized_calendar_date',
      expected: '@internationalized/date.CalendarDate',
      message: 'message',
      requirement: undefined,
      path: undefined,
      issues: undefined,
      lang: undefined,
      abortEarly: undefined,
      abortPipeEarly: undefined,
    };

    test.each([
      ['calendar date strings', '2024-01-01', '"2024-01-01"'],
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
      ['@internationalized/date CalendarDateTime', new CalendarDateTime(2024, 1, 1, 10, 0, 0)],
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
