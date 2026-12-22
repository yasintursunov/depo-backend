import * as service from './service.js';
import * as model from './model.js';

export async function list(req, res) {
  res.json(await service.list(req.inventory.id));
}

export async function replace(req, res) {
  res.json(await service.replace(req.inventory.id, model.config.parse(req.body).elements));
}
