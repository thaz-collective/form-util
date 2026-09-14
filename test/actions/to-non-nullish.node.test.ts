import { describe, expect, test } from 'vite-plus/test';

import * as v from 'valibot';

import { toNonNullish } from '#src/actions/to-non-nullish';
import { number } from '#src/schema/number';

describe('toNonNullish', () => {
  const schema = v.pipe(number('Wrong type'), toNonNullish('Required'));

  test('passes valid values through', () => {
    expect(v.safeParse(schema, 5)).toMatchObject({ success: true, output: 5 });
  });

  test('rejects null with the required message', () => {
    expect(v.safeParse(schema, null)).toMatchObject({
      success: false,
      output: null,
      issues: [{ message: 'Required' }],
    });
  });

  test('rejects undefined with the required message', () => {
    expect(v.safeParse(schema, undefined)).toMatchObject({
      success: false,
      output: null,
      issues: [{ message: 'Required' }],
    });
  });

  test('rejects wrong types with the wrapped schema message', () => {
    expect(v.safeParse(schema, 'abc')).toMatchObject({
      success: false,
      output: 'abc',
      issues: [{ message: 'Wrong type' }],
    });
  });
});
