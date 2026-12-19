import { describe, expect, test } from 'vite-plus/test';

import { Time, parseZonedDateTime, CalendarDate, CalendarDateTime } from '@internationalized/date';

import type {
  InternationalizedTimeIssue,
  InternationalizedTimeSchema,
} from '#src/internationalized-date/schema/internationalized-time';
import { internationalizedTime } from '#src/internationalized-date/schema/internationalized-time';

describe('internationalizedTime', () => {
  describe('should return schema object', () => {
    const baseSchema: Omit<InternationalizedTimeSchema<never>, 'message'> = {
      kind: 'schema',
      type: 'internationalized_time',
      reference: internationalizedTime,
      expects: '@internationalized/date.Time',
      async: false,
      '~standard': {
        version: 1,
        vendor: 'valibot',
        validate: expect.any(Function),
      },
      '~run': expect.any(Function),
    };

    test('with undefined message', () => {
      const schema: InternationalizedTimeSchema<undefined> = { ...baseSchema, message: undefined };

      expect(internationalizedTime()).toStrictEqual(schema);
      expect(internationalizedTime(undefined)).toStrictEqual(schema);
    });

    test('with string message', () => {
      expect(internationalizedTime('message')).toStrictEqual({
        ...baseSchema,
        message: 'message',
      } satisfies InternationalizedTimeSchema<string>);
    });

    test('with function message', () => {
      const message = () => 'message';

      expect(internationalizedTime(message)).toStrictEqual({
        ...baseSchema,
        message,
      } satisfies InternationalizedTimeSchema<typeof message>);
    });
  });

  describe('should return dataset without issues', () => {
    const schema = internationalizedTime();

    test.each([
      ['a time value', new Time(12, 30, 0)],
      ['midnight', new Time(0, 0, 0)],
    ])('for %s', (_name, value) => {
      expect(schema['~run']({ value }, {})).toStrictEqual({ typed: true, value });
    });
  });

  describe('should return dataset with issues', () => {
    const schema = internationalizedTime('message');
    const baseIssue: Omit<InternationalizedTimeIssue, 'input' | 'received'> = {
      kind: 'schema',
      type: 'internationalized_time',
      expected: '@internationalized/date.Time',
      message: 'message',
      requirement: undefined,
      path: undefined,
      issues: undefined,
      lang: undefined,
      abortEarly: undefined,
      abortPipeEarly: undefined,
    };

    test.each([
      ['time strings', '12:30:00', '"12:30:00"'],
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
      ['@internationalized/date ZonedDateTime', parseZonedDateTime('2024-01-01T00:00:00+00:00[UTC]')],
    ])('for %s', (_name, value) => {
      expect(schema['~run']({ value }, {})).toStrictEqual({
        typed: false,
        value,
        issues: [{ ...baseIssue, input: value, received: value.constructor.name }],
      });
    });
  });
});
