import { db, query, one } from '../../database.js';
import { columns } from './model.js';

export const find = (id) => query(db.from('users').select(columns).eq('id', id).maybeSingle());
export const list = (range) =>
  query(
    db
      .from('users')
      .select(columns)
      .order('created_at', { ascending: false })
      .range(...range),
  );
export const update = (id, patch) =>
  one(db.from('users').update(patch).eq('id', id).select(columns));
export const remove = (id) => one(db.from('users').delete().eq('id', id).select('id'));
