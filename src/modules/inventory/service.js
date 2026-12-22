import { db, query, one } from '../../database.js';

export const visible = (user) => db.rpc('visible_inventories', { viewer: user?.id ?? null });
export const list = (user, range) =>
  query(
    visible(user)
      .select('*')
      .order('created_at', { ascending: false })
      .range(...range),
  );
export const find = (id) => one(db.from('inventories').select('*').eq('id', id));
export const create = (owner_id, data) =>
  query(
    db
      .from('inventories')
      .insert({ ...data, owner_id })
      .select()
      .single(),
  );

export function update(id, { version, ...patch }) {
  const request = db.from('inventories').update(patch).eq('id', id);
  if (version) request.eq('version', version);
  return one(request.select(), !!version);
}
export const remove = (id) => one(db.from('inventories').delete().eq('id', id).select('id'));
