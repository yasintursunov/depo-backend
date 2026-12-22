import { db, query } from '../../database.js';
import { visible } from '../inventory/service.js';

export async function search(user, q, range) {
  if (!q) return { inventories: [], items: [] };
  const match = (request) =>
    query(
      request
        .select('*')
        .textSearch('search_vector', q, { config: 'simple', type: 'plain' })
        .order('created_at', { ascending: false })
        .range(...range),
    );
  const [inventories, items] = await Promise.all([
    match(visible(user)),
    match(db.rpc('visible_items', { viewer: user?.id ?? null })),
  ]);
  return { inventories, items };
}
