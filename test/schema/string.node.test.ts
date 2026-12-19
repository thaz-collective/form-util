import { describe, expect, test } from 'vite-plus/test';

import * as v from 'valibot';

import { string } from '#src/schema/string';

describe('string', () => {
  describe('should return dataset without issues', () => {
    const schema = string();

    test.each([
      ['null', null, null],
      ['undefined', undefined, null],
      ['empty strings', '', null],
      ['space-only strings', '   ', null],
      ['tab and newline strings', '\t\n', null],
      ['padded strings', '  hello  ', 'hello'],
      ['non-blank strings', 'hello', 'hello'],
    ])('for %s', (_name, value, expected) => {
      expect(schema['~run']({ value }, {})).toStrictEqual({ typed: true, value: expected });
    });
  });

  describe('should return dataset with issues', () => {
    const schema = string('message');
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
      ['numbers', 42, '42'],
    ])('for %s', (_name, value, received) => {
      expect(schema['~run']({ value }, {})).toStrictEqual({
        typed: false,
        value,
        issues: [{ ...baseIssue, input: value, received, issues: expect.any(Array) }],
      });
    });
  });

  describe('should apply additional actions', () => {
    const schema = string('message', v.minLength(3, 'too short'));

    test.each([
      ['strings', 'hey', 'hey', 'hi', 'hi'],
      ['padded strings', ' hey ', 'hey', ' hi ', 'hi'],
    ])('to %s', (_name, passing, passingOutput, failing, failingOutput) => {
      expect(schema['~run']({ value: passing }, {})).toStrictEqual({ typed: true, value: passingOutput });
      expect(schema['~run']({ value: failing }, {})).toStrictEqual({
        typed: true,
        value: failingOutput,
        issues: [expect.objectContaining({ type: 'min_length', message: 'too short' })],
      });
    });
  });
});
