import { describe, expectTypeOf, test } from 'vite-plus/test';

import type { InferInput, InferOutput } from 'valibot';

import { string } from '#src/schema/string';

describe('string', () => {
  describe('nullable variant', () => {
    const schema = string('message');

    test('infers input type', () => {
      expectTypeOf<InferInput<typeof schema>>().toEqualTypeOf<string | null | undefined>();
    });

    test('infers output type', () => {
      expectTypeOf<InferOutput<typeof schema>>().toEqualTypeOf<string | null>();
    });
  });
});
