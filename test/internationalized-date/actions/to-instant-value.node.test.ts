import { describe, expect, test } from 'vite-plus/test';

import type { ToInstantIssue } from '@thaz/temporal-util';

import { ZonedDateTime, CalendarDateTime, CalendarDate, Time } from '@internationalized/date';

import type { ToInstantAction } from '#src/internationalized-date/actions/to-instant-value';
import { toInstant } from '#src/internationalized-date/actions/to-instant-value';

describe('toInstant', () => {
  describe('should return action object', () => {
    test('with undefined message', () => {
      expect(toInstant()).toStrictEqual({
        kind: 'transformation',
        type: 'to_instant',
        reference: toInstant,
        async: false,
        message: undefined,
        '~run': expect.any(Function),
      } satisfies ToInstantAction<unknown, undefined>);
    });

    test('with string message', () => {
      expect(toInstant('message')).toStrictEqual({
        kind: 'transformation',
        type: 'to_instant',
        reference: toInstant,
        async: false,
        message: 'message',
        '~run': expect.any(Function),
      } satisfies ToInstantAction<unknown, string>);
    });

    test('with function message', () => {
      const message = () => 'message';

      expect(toInstant(message)).toStrictEqual({
        kind: 'transformation',
        type: 'to_instant',
        reference: toInstant,
        async: false,
        message,
        '~run': expect.any(Function),
      } satisfies ToInstantAction<unknown, typeof message>);
    });
  });

  describe('should transform to Temporal.Instant', () => {
    const action = toInstant();

    test.each([
      [
        'a ZonedDateTime with UTC timezone',
        new ZonedDateTime(2024, 1, 1, 'UTC', 0, 0, 0, 0),
        Temporal.Instant.from('2024-01-01T00:00:00Z'),
      ],
      [
        'a ZonedDateTime with named timezone',
        new ZonedDateTime(2024, 6, 15, 'America/Chicago', -5 * 60 * 60 * 1000, 12, 0, 0),
        Temporal.Instant.from('2024-06-15T17:00:00Z'),
      ],
    ])('converts %s', (_name, value, expected) => {
      expect(action['~run']({ typed: true, value }, {})).toStrictEqual({ typed: true, value: expected });
    });

    test('passes through an existing Temporal.Instant', () => {
      const value = Temporal.Instant.fromEpochMilliseconds(1_000_000);

      expect(action['~run']({ typed: true, value }, {})).toStrictEqual({ typed: true, value });
    });
  });

  describe('should return dataset with issues', () => {
    const action = toInstant('message');
    const baseIssue: Omit<ToInstantIssue<unknown>, 'input' | 'received'> = {
      kind: 'transformation',
      type: 'to_instant',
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
      ['strings', '2024-01-01T00:00:00Z'],
      ['numbers', 1_700_000_000_000],
      ['Temporal.ZonedDateTime', Temporal.ZonedDateTime.from('2024-06-15T12:00:00+00:00[UTC]')],
      ['Temporal.PlainDateTime', Temporal.PlainDateTime.from('2024-06-01T12:00:00')],
      ['Temporal.PlainDate', Temporal.PlainDate.from('2024-01-01')],
      ['Temporal.PlainTime', Temporal.PlainTime.from('10:00:00')],
      ['@internationalized/date CalendarDateTime', new CalendarDateTime(2024, 1, 1, 10, 0, 0)],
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
