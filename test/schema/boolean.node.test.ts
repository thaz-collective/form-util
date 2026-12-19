import { describe, expect, test } from 'vite-plus/test';

import * as v from 'valibot';

import { boolean } from '#src/schema/boolean';

describe('boolean', () => {
  describe('should return dataset without issues', () => {
    const schema = boolean();

    test.each([
      ['null', null, null],
      ['undefined', undefined, null],
      ['empty strings', '', null],
      ['space-only strings', '   ', null],
      ['tab and newline strings', '\t\n', null],
      ['true', true, true],
      ['false', false, false],
      ['padded true strings', '  yes  ', true],
      ['padded false strings', '  no  ', false],
    ])('for %s', (_name, value, expected) => {
      expect(schema['~run']({ value }, {})).toStrictEqual({ typed: true, value: expected });
    });

    test.each(['y', 'yes', 'true', '1', 'on', 'Y', 'YES', 'True', 'ON'])('converts string %j to true', (value) => {
      expect(schema['~run']({ value }, {})).toStrictEqual({ typed: true, value: true });
    });

    test.each(['n', 'no', 'false', '0', 'off', 'N', 'NO', 'False', 'OFF'])('converts string %j to false', (value) => {
      expect(schema['~run']({ value }, {})).toStrictEqual({ typed: true, value: false });
    });
  });

  describe('should return dataset with issues', () => {
    const schema = boolean('message');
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
      ['numbers', 5, '5'],
      ['unrecognized strings', 'maybe', '"maybe"'],
    ])('for %s', (_name, value, received) => {
      expect(schema['~run']({ value }, {})).toStrictEqual({
        typed: false,
        value,
        issues: [{ ...baseIssue, input: value, received, issues: expect.any(Array) }],
      });
    });
  });

  describe('should apply additional actions', () => {
    const schema = boolean(
      'message',
      v.check((value) => value, 'must be true'),
    );

    test.each([
      ['booleans', true, true, false, false],
      ['strings', 'yes', true, 'no', false],
    ])('to %s', (_name, passing, passingOutput, failing, failingOutput) => {
      expect(schema['~run']({ value: passing }, {})).toStrictEqual({ typed: true, value: passingOutput });
      expect(schema['~run']({ value: failing }, {})).toStrictEqual({
        typed: true,
        value: failingOutput,
        issues: [expect.objectContaining({ type: 'check', message: 'must be true' })],
      });
    });
  });
});
