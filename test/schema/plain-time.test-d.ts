import { describe, expectTypeOf, test } from 'vite-plus/test';

import type { CalendarDateTime, Time, ZonedDateTime } from '@internationalized/date';
import type { InferInput, InferOutput } from 'valibot';

import { plainTime } from '#src/schema/plain-time';

describe('plainTime', () => {
  describe('nullable variant', () => {
    const schema = plainTime('message');

    test('infers input type', () => {
      expectTypeOf<InferInput<typeof schema>>().toEqualTypeOf<
        | Temporal.PlainTime
        | Temporal.ZonedDateTime
        | Temporal.PlainDateTime
        | ZonedDateTime
        | CalendarDateTime
        | Time
        | null
        | undefined
      >();
    });

    test('infers output type', () => {
      expectTypeOf<InferOutput<typeof schema>>().toEqualTypeOf<Temporal.PlainTime | null>();
    });
  });
});
