import { HttpError } from '../../errors.js';

export function validateValues(fields, values) {
  for (const [key, value] of Object.entries(values)) {
    const field = fields.find((f) => f.id === key) || fields.find((f) => f.title === key);
    if (!field) throw new HttpError(400, 'unknown_field');
    if (value == null) continue;
    const type = { number: 'number', bool: 'boolean' }[field.kind] || 'string';
    if (typeof value !== type) throw new HttpError(400, 'invalid_field_type');
  }
}
