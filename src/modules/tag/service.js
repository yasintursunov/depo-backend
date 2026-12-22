import { db, query } from '../../database.js';

export function list(prefix, range) {
  const request = db.from('tags').select('*');
  if (prefix) request.ilike('value', prefix + '%');
  return query(request.order('value').range(...range));
}
export const create = (data) => query(db.from('tags').insert(data).select().single());
export const add = (inventory_id, tag_id) =>
  query(db.from('inventory_tags').insert({ inventory_id, tag_id }).select().single());
export const remove = (inventory_id, tag_id) =>
  query(db.from('inventory_tags').delete().match({ inventory_id, tag_id }));
