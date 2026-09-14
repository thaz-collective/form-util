import { describe, expectTypeOf, test } from 'vite-plus/test';

import type { ZonedDateTime } from '@internationalized/date';
import type { InferInput, InferOutput } from 'valibot';

import { instant } from '#src/schema/instant';

describe('instant', () => {
  describe('nullable variant', () => {
    const schema = instant('message');

    test('infers input type', () => {
      expectTypeOf<InferInput<typeof schema>>().toEqualTypeOf<
        Temporal.Instant | Temporal.ZonedDateTime | ZonedDateTime | null | undefined
      >();
    });

    test('infers output type', () => {
      expectTypeOf<InferOutput<typeof schema>>().toEqualTypeOf<Temporal.Instant | null>();
    });
  });
});
