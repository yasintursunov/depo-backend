import * as service from './service.js';
import * as model from './model.js';

export async function load(req, res, next) {
  req.params.id = (await service.target(model.id.parse(req.params.itemId))).inventory_id;
  next();
}

export async function like(req, res) {
  res.json(await service.like(req.params.itemId, req.user.id));
}

export async function unlike(req, res) {
  await service.unlike(req.params.itemId, req.user.id);
  res.json({ message: 'unliked' });
}
