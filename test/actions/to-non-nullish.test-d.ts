import { describe, expectTypeOf, test } from 'vite-plus/test';

import type { InferInput, InferOutput } from 'valibot';
import * as v from 'valibot';

import { toNonNullish } from '#src/actions/to-non-nullish';
import { number } from '#src/schema/number';

describe('toNonNullish', () => {
  const schema = v.pipe(number('message'), toNonNullish('required'));

  test('infers input type as the wrapped schema input, unchanged', () => {
    expectTypeOf<InferInput<typeof schema>>().toEqualTypeOf<number | string | null | undefined>();
  });

  test('infers output type with null and undefined excluded', () => {
    expectTypeOf<InferOutput<typeof schema>>().toEqualTypeOf<number>();
  });
});
