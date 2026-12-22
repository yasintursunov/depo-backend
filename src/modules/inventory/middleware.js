import { z } from 'zod';
import { find } from './service.js';
import { permission } from '../access/service.js';
import { HttpError } from '../../errors.js';

function authorize(action) {
  return async (req, res, next) => {
    const id = z.uuid().parse(req.params.id);
    const inv = await find(id);
    const user = req.user;
    const manager = user && (user.role === 'admin' || inv.owner_id === user.id);
    if (!manager) {
      if (action === 'manage') throw new HttpError(403, 'owner_required');
      if (action === 'write' || !inv.is_public) {
        const grant = user && (await permission(id, user.id));
        if (!grant || (action === 'write' && !grant.can_write))
          throw new HttpError(user ? 403 : 401, 'access_denied');
      }
    }
    req.inventory = inv;
    next();
  };
}
export const read = authorize('read');
export const write = authorize('write');
export const manage = authorize('manage');
