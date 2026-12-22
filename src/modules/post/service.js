import { db, query } from '../../database.js';

export const list = (id, range) =>
  query(
    db
      .from('discussion_posts')
      .select('*,author:users(id,name)')
      .eq('inventory_id', id)
      .order('created_at')
      .range(...range),
  );
export const create = (inventory_id, author_id, body) =>
  query(db.from('discussion_posts').insert({ inventory_id, author_id, body }).select().single());
