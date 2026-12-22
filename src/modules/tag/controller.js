import * as service from './service.js';
import * as model from './model.js';
import { pagination } from '../../pagination.js';

export async function list(req, res) {
  res.json(await service.list(model.prefix.parse(req.query.prefix), pagination(req.query, 10)));
}

export async function create(req, res) {
  res.status(201).json(await service.create(model.tag.parse(req.body)));
}

export async function add(req, res) {
  res.json(await service.add(req.inventory.id, model.id.parse(req.params.tagId)));
}

export async function remove(req, res) {
  await service.remove(req.inventory.id, model.id.parse(req.params.tagId));
  res.json({ message: 'deleted' });
}
