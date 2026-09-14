import { describe, expectTypeOf, test } from 'vite-plus/test';

import type { CalendarDateTime, ZonedDateTime } from '@internationalized/date';
import type { InferInput, InferOutput } from 'valibot';

import { plainDateTime } from '#src/schema/plain-date-time';

describe('plainDateTime', () => {
  describe('nullable variant', () => {
    const schema = plainDateTime('message');

    test('infers input type', () => {
      expectTypeOf<InferInput<typeof schema>>().toEqualTypeOf<
        Temporal.PlainDateTime | Temporal.ZonedDateTime | ZonedDateTime | CalendarDateTime | null | undefined
      >();
    });

    test('infers output type', () => {
      expectTypeOf<InferOutput<typeof schema>>().toEqualTypeOf<Temporal.PlainDateTime | null>();
    });
  });
});
