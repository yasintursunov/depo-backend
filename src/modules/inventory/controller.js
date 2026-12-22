import * as service from './service.js';
import * as model from './model.js';
import { pagination } from '../../pagination.js';

export async function list(req, res) {
  res.json(await service.list(req.user, pagination(req.query)));
}

export function detail(req, res) {
  res.json(req.inventory);
}

export async function create(req, res) {
  res.status(201).json(await service.create(req.user.id, model.create.parse(req.body)));
}

export async function update(req, res) {
  res.json(await service.update(req.inventory.id, model.update.parse(req.body)));
}

export async function remove(req, res) {
  await service.remove(req.inventory.id);
  res.json({ message: 'deleted' });
}
