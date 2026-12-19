import { describe, expect, test } from 'vite-plus/test';

import * as v from 'valibot';

import { when } from '#src/actions/when';

describe('when', () => {
  const ifAction = v.minValue<number, 10>(10);
  const elseAction = v.maxValue<number, 5>(5);

  describe.each([
    { condition: true, name: 'ifAction', action: ifAction, passing: 15, failing: 1 },
    { condition: false, name: 'elseAction', action: elseAction, passing: 1, failing: 15 },
  ])('should use $name when condition is $condition', ({ condition, action, passing, failing }) => {
    test('returns the action', () => {
      expect(when(condition, ifAction, elseAction)).toBe(action);
    });

    test('applies the action in a pipe', () => {
      const schema = v.pipe(v.number(), when(condition, ifAction, elseAction));

      expect(v.safeParse(schema, passing)).toMatchObject({ success: true, output: passing });
      expect(v.safeParse(schema, failing)).toMatchObject({ success: false, output: failing });
    });
  });
});
