import { describe, expectTypeOf, test } from 'vite-plus/test';

import type { CalendarDate, CalendarDateTime, ZonedDateTime } from '@internationalized/date';
import type { InferInput, InferOutput } from 'valibot';

import { plainDate } from '#src/schema/plain-date';

describe('plainDate', () => {
  describe('nullable variant', () => {
    const schema = plainDate('message');

    test('infers input type', () => {
      expectTypeOf<InferInput<typeof schema>>().toEqualTypeOf<
        | Temporal.PlainDate
        | Temporal.ZonedDateTime
        | Temporal.PlainDateTime
        | ZonedDateTime
        | CalendarDateTime
        | CalendarDate
        | null
        | undefined
      >();
    });

    test('infers output type', () => {
      expectTypeOf<InferOutput<typeof schema>>().toEqualTypeOf<Temporal.PlainDate | null>();
    });
  });
});
