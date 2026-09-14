import { describe, expectTypeOf, test } from 'vite-plus/test';

import type { InferInput, InferOutput } from 'valibot';

import { boolean } from '#src/schema/boolean';

describe('boolean', () => {
  describe('nullable variant', () => {
    const schema = boolean('message');

    test('infers input type', () => {
      expectTypeOf<InferInput<typeof schema>>().toEqualTypeOf<boolean | string | null | undefined>();
    });

    test('infers output type', () => {
      expectTypeOf<InferOutput<typeof schema>>().toEqualTypeOf<boolean | null>();
    });
  });
});
