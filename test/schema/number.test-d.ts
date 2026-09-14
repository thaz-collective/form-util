import { describe, expectTypeOf, test } from 'vite-plus/test';

import type { InferInput, InferOutput } from 'valibot';

import { number } from '#src/schema/number';

describe('number', () => {
  describe('nullable variant', () => {
    const schema = number('message');

    test('infers input type', () => {
      expectTypeOf<InferInput<typeof schema>>().toEqualTypeOf<number | string | null | undefined>();
    });

    test('infers output type', () => {
      expectTypeOf<InferOutput<typeof schema>>().toEqualTypeOf<number | null>();
    });
  });
});
