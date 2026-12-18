import { describe, expect, test } from 'vite-plus/test';

import * as v from 'valibot';

import { boolean } from '#src/schema/boolean';

const wrongTypeMessage = 'Wrong type';

describe('nullable variant', () => {
  const schema = boolean(wrongTypeMessage);

  describe('should return dataset without issues', () => {
    test('passes null through', () => {
      expect(v.safeParse(schema, null)).toMatchObject({ success: true, output: null });
    });

    test('coerces undefined to null', () => {
      expect(v.safeParse(schema, undefined)).toMatchObject({ success: true, output: null });
    });

    test('passes true through', () => {
      expect(v.safeParse(schema, true)).toMatchObject({ success: true, output: true });
    });

    test('passes false through', () => {
      expect(v.safeParse(schema, false)).toMatchObject({ success: true, output: false });
    });

    test.each(['y', 'yes', 'true', '1', 'on', 'Y', 'YES', 'True', 'ON'])('coerces string %j to true', (value) => {
      expect(v.safeParse(schema, value)).toMatchObject({ success: true, output: true });
    });

    test.each(['n', 'no', 'false', '0', 'off', 'N', 'NO', 'False', 'OFF'])('coerces string %j to false', (value) => {
      expect(v.safeParse(schema, value)).toMatchObject({ success: true, output: false });
    });
  });

  describe('should return dataset with issues', () => {
    test('rejects objects', () => {
      expect(v.safeParse(schema, {})).toMatchObject({
        success: false,
        output: {},
        issues: [
          {
            kind: 'schema',
            message: 'Wrong type',
          },
        ],
      });
    });

    test('rejects numbers', () => {
      expect(v.safeParse(schema, 5)).toMatchObject({
        success: false,
        output: 5,
        issues: [
          {
            kind: 'schema',
            message: 'Wrong type',
          },
        ],
      });
    });

    test('rejects unrecognized strings', () => {
      expect(v.safeParse(schema, 'maybe')).toMatchObject({
        success: false,
        output: 'maybe',
        issues: [
          {
            kind: 'schema',
            message: 'Wrong type',
          },
        ],
      });
    });
  });

  test('passes extra boolean actions', () => {
    const schemaWithAction = boolean(
      wrongTypeMessage,
      v.check((value) => value, 'must be true'),
    );

    expect(v.safeParse(schemaWithAction, false)).toMatchObject({ success: false, output: false });
    expect(v.safeParse(schemaWithAction, true)).toMatchObject({ success: true, output: true });
  });
});
