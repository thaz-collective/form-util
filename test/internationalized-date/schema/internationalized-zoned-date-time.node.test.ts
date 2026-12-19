import { describe, expect, test } from 'vite-plus/test';

import { parseZonedDateTime, CalendarDate, CalendarDateTime, Time } from '@internationalized/date';

import type {
  InternationalizedZonedDateTimeIssue,
  InternationalizedZonedDateTimeSchema,
} from '#src/internationalized-date/schema/internationalized-zoned-date-time';
import { internationalizedZonedDateTime } from '#src/internationalized-date/schema/internationalized-zoned-date-time';

describe('internationalizedZonedDateTime', () => {
  describe('should return schema object', () => {
    const baseSchema: Omit<InternationalizedZonedDateTimeSchema<never>, 'message'> = {
      kind: 'schema',
      type: 'internationalized_zoned_date_time',
      reference: internationalizedZonedDateTime,
      expects: '@internationalized/date.ZonedDateTime',
      async: false,
      '~standard': {
        version: 1,
        vendor: 'valibot',
        validate: expect.any(Function),
      },
      '~run': expect.any(Function),
    };

    test('with undefined message', () => {
      const schema: InternationalizedZonedDateTimeSchema<undefined> = { ...baseSchema, message: undefined };

      expect(internationalizedZonedDateTime()).toStrictEqual(schema);
      expect(internationalizedZonedDateTime(undefined)).toStrictEqual(schema);
    });

    test('with string message', () => {
      expect(internationalizedZonedDateTime('message')).toStrictEqual({
        ...baseSchema,
        message: 'message',
      } satisfies InternationalizedZonedDateTimeSchema<string>);
    });

    test('with function message', () => {
      const message = () => 'message';

      expect(internationalizedZonedDateTime(message)).toStrictEqual({
        ...baseSchema,
        message,
      } satisfies InternationalizedZonedDateTimeSchema<typeof message>);
    });
  });

  describe('should return dataset without issues', () => {
    const schema = internationalizedZonedDateTime();

    test.each([
      ['UTC zoned date-time', parseZonedDateTime('2024-01-01T00:00:00+00:00[UTC]')],
      ['named timezone', parseZonedDateTime('2024-06-15T12:30:00-05:00[America/Chicago]')],
      ['positive offset timezone', parseZonedDateTime('2024-01-01T09:00:00+09:00[Asia/Tokyo]')],
    ])('for %s', (_name, value) => {
      expect(schema['~run']({ value }, {})).toStrictEqual({ typed: true, value });
    });
  });

  describe('should return dataset with issues', () => {
    const schema = internationalizedZonedDateTime('message');
    const baseIssue: Omit<InternationalizedZonedDateTimeIssue, 'input' | 'received'> = {
      kind: 'schema',
      type: 'internationalized_zoned_date_time',
      expected: '@internationalized/date.ZonedDateTime',
      message: 'message',
      requirement: undefined,
      path: undefined,
      issues: undefined,
      lang: undefined,
      abortEarly: undefined,
      abortPipeEarly: undefined,
    };

    test.each([
      ['zoned date-time strings', '2024-01-01T00:00:00+00:00[UTC]', '"2024-01-01T00:00:00+00:00[UTC]"'],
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
      ['@internationalized/date CalendarDateTime', new CalendarDateTime(2024, 1, 1, 10, 0, 0)],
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
