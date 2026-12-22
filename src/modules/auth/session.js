import session from 'express-session';
import { db, query } from '../../database.js';
import { config, production } from '../../config.js';

class SupabaseStore extends session.Store {
  get(sid, done) {
    query(
      db
        .from('sessions')
        .select('sess')
        .eq('sid', sid)
        .gt('expires', new Date().toISOString())
        .maybeSingle(),
    ).then((row) => done(null, row?.sess ?? null), done);
  }
  set(sid, sess, done) {
    query(db.from('sessions').upsert({ sid, sess, expires: sess.cookie.expires })).then(
      () => done(),
      done,
    );
  }
  destroy(sid, done) {
    query(db.from('sessions').delete().eq('sid', sid)).then(() => done(), done);
  }
  touch(sid, sess, done) {
    query(db.from('sessions').update({ expires: sess.cookie.expires }).eq('sid', sid)).then(
      () => done(),
      done,
    );
  }
}
if (config.NODE_ENV !== 'test') {
  setInterval(
    () =>
      query(db.from('sessions').delete().lt('expires', new Date().toISOString())).catch(() =>
        console.error('Session cleanup failed'),
      ),
    600000,
  ).unref();
}
export const sessions = session({
  store: new SupabaseStore(),
  secret: config.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  rolling: true,
  cookie: {
    secure: production,
    sameSite: production ? 'none' : 'lax',
    httpOnly: true,
    maxAge: 7 * 86400000,
  },
});
