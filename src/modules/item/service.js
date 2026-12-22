import { db, query, one } from '../../database.js';
import { generate } from '../customId/service.js';
import { list as fields } from '../field/service.js';
import { validateValues } from './validation.js';
import { HttpError } from '../../errors.js';

export function list(id, range, q) {
  const request = db.from('items').select('*').eq('inventory_id', id);
  if (q) request.textSearch('search_vector', q, { config: 'simple', type: 'plain' });
  return query(request.order('created_at', { ascending: false }).range(...range));
}
export const find = (inventory_id, id) =>
  one(db.from('items').select('*').match({ inventory_id, id }));

export async function create(inventory_id, creator_id, { custom_id, values = {} }) {
  validateValues(await fields(inventory_id), values);
  const code = custom_id || (await generate(inventory_id));
  if (!code.trim()) throw new HttpError(400, 'empty_custom_id');
  return query(
    db
      .from('items')
      .insert({ inventory_id, creator_id, custom_id: code, values })
      .select()
      .single(),
    'custom_id_conflict',
  );
}

export async function update(inventory_id, id, { version, ...patch }) {
  if (patch.values) validateValues(await fields(inventory_id), patch.values);
  const request = db.from('items').update(patch).match({ inventory_id, id });
  if (version) request.eq('version', version);
  return one(request.select(), !!version, 'custom_id_conflict');
}
export const remove = (inventory_id, id) =>
  one(db.from('items').delete().match({ inventory_id, id }).select('id'));
