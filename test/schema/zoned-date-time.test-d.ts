import { describe, expectTypeOf, test } from 'vite-plus/test';

import type { ZonedDateTime } from '@internationalized/date';
import type { InferInput, InferOutput } from 'valibot';

import { zonedDateTime } from '#src/schema/zoned-date-time';

describe('zonedDateTime', () => {
  describe('nullable variant', () => {
    const schema = zonedDateTime('message');

    test('infers input type', () => {
      expectTypeOf<InferInput<typeof schema>>().toEqualTypeOf<
        Temporal.ZonedDateTime | ZonedDateTime | null | undefined
      >();
    });

    test('infers output type', () => {
      expectTypeOf<InferOutput<typeof schema>>().toEqualTypeOf<Temporal.ZonedDateTime | null>();
    });
  });
});
