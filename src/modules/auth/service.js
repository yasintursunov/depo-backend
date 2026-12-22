import { db, query } from '../../database.js';
import { columns } from '../user/model.js';
import { googleUser } from './model.js';
import { HttpError } from '../../errors.js';

export async function fromGoogle(profile) {
  const email = profile.emails?.[0];
  if (!(email?.verified === true || profile._json?.email_verified === true))
    throw new HttpError(403, 'unverified_email');
  const user = googleUser.parse({
    google_id: profile.id,
    email: email.value,
    name: profile.displayName || null,
  });
  const existing = await query(
    db.from('users').select(columns).eq('google_id', user.google_id).maybeSingle(),
  );
  if (existing?.blocked) throw new HttpError(403, 'user_blocked');
  if (existing) return existing;
  return query(db.from('users').insert(user).select(columns).single());
}
