import * as service from './service.js';
import * as model from './model.js';

export async function list(req, res) {
  res.json(await service.list(req.inventory.id));
}

export async function grant(req, res) {
  res.json(await service.grant(req.inventory.id, model.grant.parse(req.body)));
}

export async function revoke(req, res) {
  await service.revoke(req.inventory.id, model.revoke.parse(req.body).user_id);
  res.json({ message: 'removed' });
}
