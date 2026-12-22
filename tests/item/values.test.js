import test from 'node:test';
import assert from 'node:assert/strict';
import { validateValues } from '../../src/modules/item/validation.js';
const fields = [{ id: 'x', title: 'RAM', kind: 'number' }];
test('Fields accept ID or title', () => {
  validateValues(fields, { x: 16 });
  validateValues(fields, { RAM: 16 });
});
test('Unknown fields and wrong types fail', () => {
  assert.throws(() => validateValues(fields, { RAM: '16' }), /invalid_field_type/);
  assert.throws(() => validateValues(fields, { other: 16 }), /unknown_field/);
});
