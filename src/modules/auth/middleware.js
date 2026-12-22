import { origin } from '../../config.js';
import { HttpError } from '../../errors.js';

export function loginRequired(req, res, next) {
  if (!req.user) throw new HttpError(401, 'unauthenticated');
  if (req.user.blocked) throw new HttpError(403, 'user_blocked');
  next();
}

export function adminRequired(req, res, next) {
  if (req.user?.role !== 'admin') throw new HttpError(403, 'admin_required');
  next();
}

export function checkRequest(req, res, next) {
  if (
    !['GET', 'HEAD', 'OPTIONS'].includes(req.method) &&
    req.headers.origin &&
    req.headers.origin !== origin
  )
    return res.status(403).json({ error: 'invalid_origin' });
  if (req.user?.blocked && req.path !== '/auth/logout')
    return res.status(403).json({ error: 'user_blocked' });
  next();
}
