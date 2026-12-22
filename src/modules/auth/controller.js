import passport from 'passport';
import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { origin, callback } from '../../config.js';

const template = readFileSync(new URL('../../../templates/callback.html', import.meta.url), 'utf8');
export const google = passport.authenticate('google', { scope: ['profile', 'email'] });
export const verify = passport.authenticate('google', {
  failureRedirect: origin + '/auth/error?code=oauth_error',
});

export function complete(req, res) {
  const nonce = randomBytes(18).toString('base64');
  const payload = JSON.stringify({ user: req.user }).replaceAll('<', '\\u003c');
  res.set('Content-Security-Policy', "default-src 'none'; script-src 'nonce-" + nonce + "'");
  res.set('Cache-Control', 'no-store');
  res.send(
    template
      .replace('{{nonce}}', nonce)
      .replace('{{origin}}', () => JSON.stringify(origin))
      .replace('{{callback}}', () => JSON.stringify(callback).replaceAll('<', '\\u003c'))
      .replace('{{payload}}', () => payload),
  );
}

export function current(req, res) {
  res.json({ user: req.user });
}

export function logout(req, res, next) {
  req.logout((err) => {
    if (err) return next(err);
    req.session.destroy((error) => {
      if (error) return next(error);
      res.clearCookie('connect.sid');
      res.redirect(origin);
    });
  });
}
