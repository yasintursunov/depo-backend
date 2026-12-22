import * as service from './service.js';
import * as model from './model.js';
import { pagination } from '../../pagination.js';

export async function list(req, res) {
  res.json(await service.list(req.inventory.id, pagination(req.query, 100)));
}

export async function create(req, res) {
  res
    .status(201)
    .json(await service.create(req.inventory.id, req.user.id, model.post.parse(req.body).body));
}
