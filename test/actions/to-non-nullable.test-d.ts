import { describe, expectTypeOf, test } from 'vite-plus/test';

import type { InferInput, InferOutput } from 'valibot';
import * as v from 'valibot';

import { toNonNullable } from '#src/actions/to-non-nullable';
import { number } from '#src/schema/number';

describe('toNonNullable', () => {
  const schema = v.pipe(number('message'), toNonNullable('required'));

  test('infers input type as the wrapped schema input, unchanged', () => {
    expectTypeOf<InferInput<typeof schema>>().toEqualTypeOf<number | string | null | undefined>();
  });

  test('infers output type with null excluded', () => {
    expectTypeOf<InferOutput<typeof schema>>().toEqualTypeOf<number>();
  });
});
