import { describe, expect, test } from 'vite-plus/test';

import type { ToPlainDateTimeIssue } from '@thaz/temporal-util';

import { ZonedDateTime, CalendarDateTime, CalendarDate, Time } from '@internationalized/date';

import type { ToPlainDateTimeAction } from '#src/internationalized-date/actions/to-plain-date-time-value';
import { toPlainDateTime } from '#src/internationalized-date/actions/to-plain-date-time-value';

describe('toPlainDateTime', () => {
  describe('should return action object', () => {
    test('with undefined message', () => {
      expect(toPlainDateTime()).toStrictEqual({
        kind: 'transformation',
        type: 'to_plain_date_time',
        reference: toPlainDateTime,
        async: false,
        message: undefined,
        '~run': expect.any(Function),
      } satisfies ToPlainDateTimeAction<unknown, undefined>);
    });

    test('with string message', () => {
      expect(toPlainDateTime('message')).toStrictEqual({
        kind: 'transformation',
        type: 'to_plain_date_time',
        reference: toPlainDateTime,
        async: false,
        message: 'message',
        '~run': expect.any(Function),
      } satisfies ToPlainDateTimeAction<unknown, string>);
    });

    test('with function message', () => {
      const message = () => 'message';

      expect(toPlainDateTime(message)).toStrictEqual({
        kind: 'transformation',
        type: 'to_plain_date_time',
        reference: toPlainDateTime,
        async: false,
        message,
        '~run': expect.any(Function),
      } satisfies ToPlainDateTimeAction<unknown, typeof message>);
    });
  });

  describe('should transform to Temporal.PlainDateTime', () => {
    const action = toPlainDateTime();

    test.each([
      [
        'a ZonedDateTime with UTC timezone',
        new ZonedDateTime(2024, 1, 15, 'UTC', 0, 10, 30, 0),
        Temporal.PlainDateTime.from('2024-01-15T10:30:00'),
      ],
      [
        'a ZonedDateTime with named timezone',
        new ZonedDateTime(2024, 6, 15, 'America/Chicago', -5 * 60 * 60 * 1000, 12, 0, 0),
        Temporal.PlainDateTime.from('2024-06-15T12:00:00'),
      ],
      [
        'a CalendarDateTime',
        new CalendarDateTime(2024, 6, 15, 10, 30, 0),
        Temporal.PlainDateTime.from('2024-06-15T10:30:00'),
      ],
    ])('converts %s', (_name, value, expected) => {
      expect(action['~run']({ typed: true, value }, {})).toStrictEqual({ typed: true, value: expected });
    });

    test('passes through an existing Temporal.PlainDateTime', () => {
      const value = Temporal.PlainDateTime.from('2024-06-15T10:30:00');

      expect(action['~run']({ typed: true, value }, {})).toStrictEqual({ typed: true, value });
    });
  });

  describe('should return dataset with issues', () => {
    const action = toPlainDateTime('message');
    const baseIssue: Omit<ToPlainDateTimeIssue<unknown>, 'input' | 'received'> = {
      kind: 'transformation',
      type: 'to_plain_date_time',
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
      ['strings', '2024-06-15T10:30:00'],
      ['numbers', 0],
      ['Temporal.ZonedDateTime', Temporal.ZonedDateTime.from('2024-06-15T12:00:00+00:00[UTC]')],
      ['Temporal.Instant', Temporal.Instant.fromEpochMilliseconds(0)],
      ['Temporal.PlainDate', Temporal.PlainDate.from('2024-01-01')],
      ['Temporal.PlainTime', Temporal.PlainTime.from('10:00:00')],
      ['@internationalized/date CalendarDate', new CalendarDate(2024, 1, 1)],
      ['@internationalized/date Time', new Time(10, 0, 0)],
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
