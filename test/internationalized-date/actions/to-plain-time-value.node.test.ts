import { describe, expect, test } from 'vite-plus/test';

import type { ToPlainTimeIssue } from '@thaz/temporal-util';

import { ZonedDateTime, CalendarDateTime, CalendarDate, Time } from '@internationalized/date';

import type { ToPlainTimeAction } from '#src/internationalized-date/actions/to-plain-time-value';
import { toPlainTime } from '#src/internationalized-date/actions/to-plain-time-value';

describe('toPlainTime', () => {
  describe('should return action object', () => {
    test('with undefined message', () => {
      expect(toPlainTime()).toStrictEqual({
        kind: 'transformation',
        type: 'to_plain_time',
        reference: toPlainTime,
        async: false,
        message: undefined,
        '~run': expect.any(Function),
      } satisfies ToPlainTimeAction<unknown, undefined>);
    });

    test('with string message', () => {
      expect(toPlainTime('message')).toStrictEqual({
        kind: 'transformation',
        type: 'to_plain_time',
        reference: toPlainTime,
        async: false,
        message: 'message',
        '~run': expect.any(Function),
      } satisfies ToPlainTimeAction<unknown, string>);
    });

    test('with function message', () => {
      const message = () => 'message';

      expect(toPlainTime(message)).toStrictEqual({
        kind: 'transformation',
        type: 'to_plain_time',
        reference: toPlainTime,
        async: false,
        message,
        '~run': expect.any(Function),
      } satisfies ToPlainTimeAction<unknown, typeof message>);
    });
  });

  describe('should transform to Temporal.PlainTime', () => {
    const action = toPlainTime();

    test.each([
      [
        'a ZonedDateTime with UTC timezone',
        new ZonedDateTime(2024, 1, 1, 'UTC', 0, 10, 30, 0),
        Temporal.PlainTime.from('10:30:00'),
      ],
      [
        'a ZonedDateTime with named timezone',
        new ZonedDateTime(2024, 6, 15, 'America/Chicago', -5 * 60 * 60 * 1000, 12, 0, 0),
        Temporal.PlainTime.from('12:00:00'),
      ],
      ['a CalendarDateTime', new CalendarDateTime(2024, 1, 1, 14, 45, 30), Temporal.PlainTime.from('14:45:30')],
      ['a Time', new Time(10, 30, 0), Temporal.PlainTime.from('10:30:00')],
    ])('converts %s', (_name, value, expected) => {
      expect(action['~run']({ typed: true, value }, {})).toStrictEqual({ typed: true, value: expected });
    });

    test('passes through an existing Temporal.PlainTime', () => {
      const value = Temporal.PlainTime.from('10:30:00');

      expect(action['~run']({ typed: true, value }, {})).toStrictEqual({ typed: true, value });
    });
  });

  describe('should return dataset with issues', () => {
    const action = toPlainTime('message');
    const baseIssue: Omit<ToPlainTimeIssue<unknown>, 'input' | 'received'> = {
      kind: 'transformation',
      type: 'to_plain_time',
      expected: null,
      message: 'message',
      requirement: undefined,
      path: undefined,
      issues: undefined,
      lang: undefined,
      abortEarly: undefined,
      abortPipeEarly: undefined,
    };

    test.each([
      ['undefined', undefined],
      ['null', null],
      ['plain objects', {}],
      ['strings', '10:30:00'],
      ['numbers', 0],
      ['Temporal.ZonedDateTime', Temporal.ZonedDateTime.from('2024-06-15T12:00:00+00:00[UTC]')],
      ['Temporal.Instant', Temporal.Instant.fromEpochMilliseconds(0)],
      ['Temporal.PlainDateTime', Temporal.PlainDateTime.from('2024-06-01T12:00:00')],
      ['Temporal.PlainDate', Temporal.PlainDate.from('2024-01-01')],
      ['@internationalized/date CalendarDate', new CalendarDate(2024, 1, 1)],
    ])('for %s', (_name, value) => {
      expect(action['~run']({ typed: true, value }, {})).toStrictEqual({
        typed: false,
        value,
        issues: [{ ...baseIssue, input: value, received: '"Invalid conversion option"' }],
      });
    });

    test('for a ZonedDateTime with an unrecognized time zone (conversion throws)', () => {
      const value = new ZonedDateTime(2024, 1, 1, 'Not/AZone', 0, 0, 0, 0);

      expect(action['~run']({ typed: true, value }, {})).toStrictEqual({
        typed: false,
        value,
        issues: [{ ...baseIssue, input: value, received: value.constructor.name }],
      });
    });
  });
});
