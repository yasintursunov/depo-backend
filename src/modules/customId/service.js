import { db, query } from '../../database.js';
import { randomUUID } from 'node:crypto';
import { formatPart } from './utils.js';

export const list = (id) =>
  query(db.from('custom_id_elements').select('*').eq('inventory_id', id).order('position'));
export const replace = (id, elements) =>
  query(db.rpc('replace_custom_elements', { inv: id, elements }));

export async function generate(id) {
  const elements = await list(id);
  if (!elements.length) return randomUUID();
  let value = '';
  for (const element of elements) {
    if (element.element_type === 'sequence') {
      const seq = await query(db.rpc('next_custom_seq', { inv: id }));
      value += String(seq).padStart(Math.min(32, Number(element.params?.width) || 0), '0');
    } else value += formatPart(element);
  }
  return value;
}
