import { randomInt, randomUUID } from 'node:crypto';

export function formatPart({ element_type: type, params }) {
  if (type === 'fixed') return params?.text ?? '';
  if (type === 'guid') return randomUUID();
  if (type === 'datetime') return new Date().toISOString().slice(0, 16).replace(/\D/g, '');
  const length = { rand6: 6, rand9: 9, rand20: 6, rand32: 9 }[type];
  return Array.from({ length }, () => randomInt(10)).join('');
}
