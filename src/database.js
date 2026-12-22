import { createClient } from '@supabase/supabase-js';
import { config } from './config.js';
import { HttpError } from './errors.js';

export const db = createClient(config.SUPABASE_URL, config.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

export async function query(request, conflict = 'duplicate') {
  const { data, error } = await request;
  if (!error) return data;
  if (error.code === '23514' && error.message === 'fields_limit_exceeded')
    throw new HttpError(400, 'fields_limit_exceeded');
  if (error.code === '23505') throw new HttpError(409, conflict);
  if (error.code === '23503') throw new HttpError(409, 'reference_conflict');
  if (['23514', '22P02', '22003', '23502'].includes(error.code))
    throw new HttpError(400, 'invalid_data');
  throw error;
}

export async function one(request, versioned = false, conflict) {
  const row = await query(request.maybeSingle(), conflict);
  if (!row)
    throw versioned ? new HttpError(409, 'version_conflict') : new HttpError(404, 'not_found');
  return row;
}

export async function checkConnection() {
  await query(db.from('sessions').select('sid').limit(1));
  await query(db.rpc('visible_inventories', { viewer: null }).select('id').limit(1));
}
