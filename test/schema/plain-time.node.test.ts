import { describe, expect, test } from 'vite-plus/test';

import * as t from '@thaz/temporal-util';

import { ZonedDateTime, parseZonedDateTime, toCalendarDateTime, toCalendarDate, toTime } from '@internationalized/date';
import * as v from 'valibot';

import { plainTime } from '#src/schema/plain-time';

describe('plainTime', () => {
  const zoned = Temporal.ZonedDateTime.from('2024-06-15T12:30:00-05:00[America/Chicago]');
  const internationalizedZoned = parseZonedDateTime(zoned.toString());
  const expected = Temporal.PlainTime.from('12:30:00');

  const validInputs = [
    ['Temporal.PlainTime', expected],
    ['Temporal.ZonedDateTime', zoned],
    ['Temporal.PlainDateTime', zoned.toPlainDateTime()],
    ['@internationalized/date ZonedDateTime', internationalizedZoned],
    ['@internationalized/date CalendarDateTime', toCalendarDateTime(internationalizedZoned)],
    ['@internationalized/date Time', toTime(internationalizedZoned)],
  ] as const;

  describe('should return dataset without issues', () => {
    const schema = plainTime();

    test.each([
      ['null', null],
      ['undefined', undefined],
    ])('converts %s to null', (_name, value) => {
      expect(schema['~run']({ value }, {})).toStrictEqual({ typed: true, value: null });
    });

    test.each(validInputs)('for %s', (_name, value) => {
      expect(schema['~run']({ value }, {})).toStrictEqual({ typed: true, value: expected });
    });
  });

  describe('should return dataset with issues', () => {
    const schema = plainTime('message');
    const baseIssue: Omit<v.UnionIssue<v.BaseIssue<unknown>>, 'input' | 'received' | 'issues'> = {
      kind: 'schema',
      type: 'union',
      expected: schema.expects,
      message: 'message',
      requirement: undefined,
      path: undefined,
      lang: undefined,
      abortEarly: undefined,
      abortPipeEarly: undefined,
    };

    test.each([
      ['objects', {}, 'Object'],
      ['true', true, 'true'],
      ['false', false, 'false'],
      ['strings', 'abc', '"abc"'],
      ['numbers', 5, '5'],
      ['Temporal.Instant', zoned.toInstant(), 'Instant'],
      ['Temporal.PlainDate', zoned.toPlainDate(), 'PlainDate'],
    ])('for %s', (_name, value, received) => {
      expect(schema['~run']({ value }, {})).toStrictEqual({
        typed: false,
        value,
        issues: [{ ...baseIssue, input: value, received, issues: expect.any(Array) }],
      });
    });

    test.each([
      [
        'a ZonedDateTime with an unrecognized time zone (conversion throws)',
        new ZonedDateTime(2024, 1, 1, 'Not/AZone', 0, 0, 0, 0),
      ],
      ['@internationalized/date CalendarDate', toCalendarDate(internationalizedZoned)],
    ])('for %s', (_name, value) => {
      const received = value.constructor.name;

      expect(schema['~run']({ value }, {})).toStrictEqual({
        typed: false,
        value,
        issues: [{ ...baseIssue, input: value, received, issues: expect.any(Array) }],
      });
    });
  });

  describe('should apply additional actions', () => {
    const passing = plainTime('message', t.temporalMinValue(Temporal.PlainTime.from('08:00:00'), 'too early'));
    const failing = plainTime('message', t.temporalMinValue(Temporal.PlainTime.from('16:00:00'), 'too early'));

    test.each(validInputs)('to %s', (_name, value) => {
      expect(passing['~run']({ value }, {})).toStrictEqual({ typed: true, value: expected });
      expect(failing['~run']({ value }, {})).toStrictEqual({
        typed: true,
        value: expected,
        issues: [expect.objectContaining({ type: 'temporal_min_value', message: 'too early' })],
      });
    });
  });
});
