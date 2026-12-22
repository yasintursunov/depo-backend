import { db, query, one } from '../../database.js';

export const target = (id) => one(db.from('items').select('inventory_id').eq('id', id));
export const like = (item_id, user_id) =>
  query(db.from('likes').insert({ item_id, user_id }).select().single(), 'already_liked');
export const unlike = (item_id, user_id) =>
  query(db.from('likes').delete().match({ item_id, user_id }));
