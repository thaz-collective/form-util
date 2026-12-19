import { describe, expect, test } from 'vite-plus/test';

import * as v from 'valibot';

import { number } from '#src/schema/number';

describe('number', () => {
  describe('should return dataset without issues', () => {
    const schema = number();

    test.each([
      ['null', null, null],
      ['undefined', undefined, null],
      ['zero', 0, 0],
      ['positive numbers', 5, 5],
      ['negative numbers', -5, -5],
      ['numeric strings', '5', 5],
      ['padded numeric strings', '  5  ', 5],
      ['negative numeric strings', '-5', -5],
      ['empty strings', '', null],
      ['whitespace-only strings', '   ', null],
    ])('for %s', (_name, value, expected) => {
      expect(schema['~run']({ value }, {})).toStrictEqual({ typed: true, value: expected });
    });
  });

  describe('should return dataset with issues', () => {
    const schema = number('message');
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
      ['non-numeric strings', 'abc', '"abc"'],
      ['NaN', Number.NaN, 'NaN'],
    ])('for %s', (_name, value, received) => {
      expect(schema['~run']({ value }, {})).toStrictEqual({
        typed: false,
        value,
        issues: [{ ...baseIssue, input: value, received, issues: expect.any(Array) }],
      });
    });

    test.each([
      ['Infinity', Infinity],
      ['-Infinity', -Infinity],
    ])('for %s', (_name, value) => {
      expect(schema['~run']({ value }, {})).toStrictEqual({
        typed: true,
        value,
        issues: [expect.objectContaining({ type: 'finite', message: 'message' })],
      });
    });
  });

  describe('should apply additional actions', () => {
    const schema = number('message', v.minValue(10, 'too small'));

    test.each([
      ['numbers', 15, 15, 5, 5],
      ['numeric strings', '15', 15, '5', 5],
    ])('to %s', (_name, passing, passingOutput, failing, failingOutput) => {
      expect(schema['~run']({ value: passing }, {})).toStrictEqual({ typed: true, value: passingOutput });
      expect(schema['~run']({ value: failing }, {})).toStrictEqual({
        typed: true,
        value: failingOutput,
        issues: [expect.objectContaining({ type: 'min_value', message: 'too small' })],
      });
    });
  });
});
