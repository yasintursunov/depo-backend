import { db, query, one } from '../../database.js';

export const permission = (id, user) =>
  query(
    db
      .from('inventory_access')
      .select('can_write')
      .eq('inventory_id', id)
      .eq('user_id', user)
      .maybeSingle(),
  );
export const list = (id) =>
  query(
    db.from('inventory_access').select('*, user:users(id,name,email,role)').eq('inventory_id', id),
  );
export const grant = (id, data) =>
  query(
    db
      .from('inventory_access')
      .upsert({ ...data, inventory_id: id }, { onConflict: 'inventory_id,user_id' })
      .select()
      .single(),
  );
export const revoke = (id, user) =>
  one(db.from('inventory_access').delete().eq('inventory_id', id).eq('user_id', user).select('id'));
