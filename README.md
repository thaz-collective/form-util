# [@thaz/form-util](https://github.com/thaz-collective/form-util)

Form validation utilities for applications and libraries in the thaz-collective namespace. Provides a set of
[Valibot](https://valibot.dev/) schemas built for standard form input. Allows for a wider range of input types and
then validates towards the preferred output type. Handles type coercion for various types under the hood.

To support this library, we use the [`Temporal`](https://tc39.es/proposal-temporal/docs/) (assumes a global `Temporal`, e.g. via
[`temporal-polyfill`](https://www.npmjs.com/package/temporal-polyfill)) and existing
utilities (via [`@thaz/temporal-util`](https://github.com/thaz-collective/temporal-util)). These allow us to coerce
date-like types appropriately.

Currently, we also use [`@internationalized/date`](https://react-spectrum.adobe.com/internationalized/date/index.html).
This is for compatibility with React-Aria, the component library of choice in the thaz-collective ecosystem.
This allows us to pass in our desired `Temporal` types and do internal transformations to `@internationalized/date`
until `Temporal` can be used safely in all browsers and is supported by React-Aria.

---

## Installation

```bash
vp add valibot temporal-polyfill @thaz/temporal-util @internationalized/date @thaz/form-util
```

---

## Requirements

This library assumes a global `Temporal` (and Temporal-aware `Intl`) is already available at runtime — it does not
bundle or import a Temporal polyfill itself. If you need one then [`temporal-polyfill`](https://www.npmjs.com/package/temporal-polyfill)
is the recommendation. In your application's entry point, before any code from this package
runs:

```ts
import 'temporal-polyfill/full/global';
```

And in your `tsconfig.json`:

```json
{
  "compilerOptions": {
    "lib": ["esnext.temporal", "esnext.intl", "esnext.date"]
  }
}
```

If your runtime ships native `Temporal` support, `temporal-polyfill` will detect and prefer it automatically — the
import above is still required to guarantee the ambient global is installed one way or the other. If you are sure `Temporal`
is in your runtime, then you do not need to install `temporal-polyfill`

---

## Message contract

Every schema builder in this package takes an optional `message` string as its first argument, followed by any
number of additional Valibot actions applied to the coerced value:

```ts
schema(message?: string, ...actions: PipeAction[])
```

`message` overrides the error text used when the input can't be coerced to the schema's type. All schemas built by
this package are **nullable** - `undefined`/`null` input (and, where noted, blank input) is accepted and normalized
to `null` rather than rejected.

To require a value, pipe the schema through [`toNonNullable`](#tononnullable--tononnullish) (or `toNonNullish`, if
you also want to reject `undefined` distinctly):

```ts
import * as f from '@thaz/form-util';

import * as v from 'valibot';

// nullable: succeeds with `null` for blank input
f.string('Must be a string');

// required: fails for `null` input
v.pipe(f.string('Must be a string'), f.toNonNullable('This field is required'));

// additional validation is available to the final output type on each schema builder
v.pipe(f.string('Must be a string', v.minLength(3), v.maxLength(20)), f.toNonNullable('This field is required'));
```

### Missing object keys

Inside `v.object`, a key that is missing entirely fails with Valibot's own "Invalid key" issue before the schema runs.
If a key can be absent, wrap the schema in `v.optional` with a `null` default:

```ts
const name = v.pipe(f.string('Must be a string'), f.toNonNullable('This field is required'));

v.object({ name: v.optional(name, null) }); // a missing `name` fails with "This field is required"
```

---

## Primitive schemas

```ts
import * as f from '@thaz/form-util';

import * as v from 'valibot';

const nameSchema = v.pipe(f.string('Must be a string', v.minLength(1)), f.toNonNullable('Name is required'));
const ageSchema = f.number('Must be a number', v.minValue(0));

v.parse(nameSchema, '  Ada  '); // -> "Ada" (trimmed)
v.parse(ageSchema, undefined); // -> null
```

| Schema         | Accepts/transforms                                                             | Output            | Notes                                                                                                                                                                                |
| -------------- | ------------------------------------------------------------------------------ | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `string(...)`  | `null`, `undefined`, `string`                                                  | `string \| null`  | Output is automatically trimmed; blank/whitespace-only input becomes `null`.                                                                                                         |
| `number(...)`  | `null`, `undefined`, `number`, `string` representing a finite number           | `number \| null`  | Numeric strings are coerced to `number`; the value must be finite. Blank/whitespace-only input becomes `null`.                                                                       |
| `boolean(...)` | `null`, `undefined`, `boolean`, common truthy/falsy strings (case-insensitive) | `boolean \| null` | Accepts `yes`/`no`, `y`/`n`, `true`/`false`, `1`/`0`, `on`/`off` as strings and coerces them to `boolean`. Blank/whitespace-only input becomes `null`; any other string is rejected. |

---

## Temporal schemas

Each of these accepts the matching `Temporal` type directly or related `Temporal` types that the output can be derived
from. It can also accept types from `@internationalized/date` although these should likely be internal to
the component and not passed directly to the schema. Supports additional validations provided
by [`@thaz/temporal-util`](https://github.com/thaz-collective/temporal-util).

```ts
import * as f from '@thaz/form-util';
import * as t from '@thaz/temporal-util';

import * as v from 'valibot';

const startDateSchema = v.pipe(
  f.plainDate(
    'Must be a date',
    t.temporalMinValue(Temporal.PlainDate.from('2024-01-01')),
    t.temporalMaxValue(Temporal.PlainDate.from('2025-01-01')),
  ),
  f.toNonNullable('Start date is required'),
);

v.parse(startDateSchema, Temporal.PlainDate.from('2024-06-01'));
```

| Schema               | Accepts/transforms                                                                                                                                                                                               | Output                           |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| `zonedDateTime(...)` | `Temporal.ZonedDateTime` / `@internationalized/date` `ZonedDateTime`                                                                                                                                             | `Temporal.ZonedDateTime \| null` |
| `instant(...)`       | `Temporal.ZonedDateTime` / `Temporal.Instant` / `@internationalized/date` `ZonedDateTime`                                                                                                                        | `Temporal.Instant \| null`       |
| `plainDateTime(...)` | `Temporal.ZonedDateTime` / `Temporal.PlainDateTime` / `@internationalized/date` `ZonedDateTime` / `@internationalized/date` `CalendarDateTime`                                                                   | `Temporal.PlainDateTime \| null` |
| `plainDate(...)`     | `Temporal.ZonedDateTime` / `Temporal.PlainDateTime` / `Temporal.PlainDate` / `@internationalized/date` `ZonedDateTime` / `@internationalized/date` `CalendarDateTime` / `@internationalized/date` `CalendarDate` | `Temporal.PlainDate \| null`     |
| `plainTime(...)`     | `Temporal.ZonedDateTime` / `Temporal.PlainDateTime` / `Temporal.PlainTime` / `@internationalized/date` `ZonedDateTime` / `@internationalized/date` `CalendarDateTime` / `@internationalized/date` `Time`         | `Temporal.PlainTime \| null`     |

All five also accept `null` and `undefined` as input, normalized to `null` - pipe through
[`toNonNullable`/`toNonNullish`](#tononnullable--tononnullish) to require a value.

---

## `toNonNullable` / `toNonNullish`

Every schema in this package is nullable by default. `toNonNullable` and `toNonNullish` are pipe actions you compose
with a schema to require a value:

- `f.toNonNullable(message?)` - fails when the value is `null`.
- `f.toNonNullish(message?)` - fails when the value is `null` or `undefined`.

Since every schema in this package already normalizes `undefined` to `null`, the two behave the same way in
practice against this package's schemas; `toNonNullish` is provided for use against schemas from elsewhere (e.g.
plain Valibot schemas) that may still produce `undefined`.

```ts
import * as f from '@thaz/form-util';

import * as v from 'valibot';

const requiredName = v.pipe(f.string('Must be a string'), f.toNonNullable('Name is required'));

v.parse(requiredName, 'Ada'); // -> "Ada"
v.parse(requiredName, undefined); // throws - "Name is required"
v.parse(requiredName, null); // throws - "Name is required"
```

---

## `when`

Selects between two non-transforming pipe actions based on a runtime condition, for validations that only apply
under certain form state (e.g. a field that's only required when a sibling checkbox is checked).

```ts
import * as f from '@thaz/form-util';

import * as v from 'valibot';

function buildQuantitySchema(hasMinimumOrder: boolean) {
  return v.pipe(v.number(), f.when(hasMinimumOrder, v.minValue(10), v.minValue(1)));
}

v.parse(buildQuantitySchema(true), 5); // throws - below the minimum order quantity
v.parse(buildQuantitySchema(false), 5); // 5
```

`when` only accepts actions that validate without changing the value's type (`v.GenericPipeAction<TInput, TInput>`).
It cannot be used to select between two transformations.

`f.toNonNullable` can be used with `when` to require a value conditionally, but the output type stays nullable because
the condition is only known at runtime.

---

## `@thaz/form-util/util`

A separate subpath export with helpers for converting between `Temporal` values and
[`@internationalized/date`](https://react-spectrum.adobe.com/internationalized/date/index.html) values - useful when
a component (e.g. a React Aria date field) needs an `@internationalized/date` value derived from a `Temporal` value
managed by your form state, or vice versa.

```ts
import { temporalToInternationalized, internationalizedToTemporal } from '@thaz/form-util/util';

const calendarDate = temporalToInternationalized(Temporal.PlainDate.from('2024-06-01')); // -> CalendarDate
const plainDate = internationalizedToTemporal(calendarDate); // -> Temporal.PlainDate
```

`temporalToInternationalized` and `internationalizedToTemporal` accept any of the types below and return the matching
type from the other library:

| `Temporal`               | `@internationalized/date` |
| ------------------------ | ------------------------- |
| `Temporal.ZonedDateTime` | `ZonedDateTime`           |
| `Temporal.PlainDateTime` | `CalendarDateTime`        |
| `Temporal.PlainDate`     | `CalendarDate`            |
| `Temporal.PlainTime`     | `Time`                    |

Types are also exported for values that flow through these conversions:

- `TemporalDateTimeValue` / `InternationalizedDateTimeValue` - every supported type.
- `TemporalDateValue` / `InternationalizedDateValue` - only the types with a date.
- `TemporalTimeValue` / `InternationalizedTimeValue` - only the types with a time.
- `MapTemporalToInternationalized<T>` / `MapInternationalizedToTemporal<T>` - the type `T` converts to.

---

## References

- [Valibot](https://valibot.dev/) - the schema library these schemas and actions extend
- [Temporal proposal](https://tc39.es/proposal-temporal/docs/) - the `Temporal` API these schemas normalize input into
- [`temporal-polyfill`](https://www.npmjs.com/package/temporal-polyfill) - the recommended polyfill if you don't already have the `Temporal` API in your runtime
- [`@thaz/temporal-util`](https://github.com/thaz-collective/temporal-util) - `Temporal` schemas and comparison actions this package builds on
- [`@internationalized/date`](https://react-spectrum.adobe.com/internationalized/date/index.html) - the date/time types accepted alongside `Temporal`
