import { db, query, one } from '../../database.js';

export const list = (id) =>
  query(db.from('inventory_fields').select('*').eq('inventory_id', id).order('position'));

export function save(inventory_id, { id, ...data }) {
  if (id)
    return one(
      db
        .from('inventory_fields')
        .update(data)
        .eq('inventory_id', inventory_id)
        .eq('id', id)
        .select(),
    );
  return query(
    db
      .from('inventory_fields')
      .insert({ ...data, inventory_id })
      .select()
      .single(),
  );
}
export const remove = (inventory, id) =>
  one(db.from('inventory_fields').delete().eq('inventory_id', inventory).eq('id', id).select('id'));
