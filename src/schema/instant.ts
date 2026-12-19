import * as t from '@thaz/temporal-util';

import * as v from 'valibot';

import { toInstant } from '#src/internationalized-date/actions/to-instant-value';
import { internationalizedZonedDateTime } from '#src/internationalized-date/schema/internationalized-zoned-date-time';

/**
 * Valibot pipe action that can be applied to the `Temporal.Instant` value.
 */
export type InstantAction<TInput = Temporal.Instant, TOutput = TInput> = v.PipeAction<
  TInput,
  TOutput,
  v.BaseIssue<unknown>
>;

/**
 * Nullable `Temporal.Instant` schema. Accepts `null` / `undefined` / `Temporal.Instant` /
 * `Temporal.ZonedDateTime` / `@internationalized/date` `ZonedDateTime`. Use with `f.toNonNullable`
 * to require a value.
 *
 * @param message - Optional wrong-type error text.
 * @param actions - Additional valibot actions applied to the `Temporal.Instant` value.
 *
 * @returns A schema outputting `Temporal.Instant | null`.
 */
// @__NO_SIDE_EFFECTS__
export function instant(message?: string, ...actions: InstantAction[]) {
  return v.union(
    [
      v.null(message),
      v.pipe(
        v.undefined(message),
        v.transform(() => null),
      ),
      v.pipe(t.instant(message), ...actions),
      v.pipe(t.zonedDateTime(message), t.toInstant(message), v.pipe(t.instant(message), ...actions)),
      v.pipe(internationalizedZonedDateTime(message), toInstant(message), v.pipe(t.instant(message), ...actions)),
    ],
    message,
  );
}
