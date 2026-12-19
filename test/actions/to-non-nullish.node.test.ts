import { describe, expect, test } from 'vite-plus/test';

import * as v from 'valibot';

import { toNonNullish } from '#src/actions/to-non-nullish';
import { number } from '#src/schema/number';

describe('toNonNullish', () => {
  const schema = v.pipe(number('Wrong type'), toNonNullish('Required'));

  test('passes valid values through', () => {
    expect(v.safeParse(schema, 5)).toMatchObject({ success: true, output: 5 });
  });

  test.each([
    ['null with the required message', null, null, 'Required'],
    ['undefined with the required message', undefined, null, 'Required'],
    ['wrong types with the wrapped schema message', 'abc', 'abc', 'Wrong type'],
  ])('rejects %s', (_name, value, output, message) => {
    expect(v.safeParse(schema, value)).toMatchObject({ success: false, output, issues: [{ message }] });
  });

  test('rejects undefined from a schema that does not normalize it', () => {
    const nullishSchema = v.pipe(v.nullish(v.number()), toNonNullish('Required'));

    expect(v.safeParse(nullishSchema, undefined)).toMatchObject({ success: false, issues: [{ message: 'Required' }] });
  });
});
