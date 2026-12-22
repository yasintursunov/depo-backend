import * as service from './service.js';
import * as model from './model.js';
import { pagination } from '../../pagination.js';

export async function list(req, res) {
  res.json(
    await service.list(req.inventory.id, pagination(req.query), model.search.parse(req.query.q)),
  );
}

export async function detail(req, res) {
  res.json(await service.find(req.inventory.id, model.id.parse(req.params.itemId)));
}

export async function create(req, res) {
  res
    .status(201)
    .json(await service.create(req.inventory.id, req.user.id, model.create.parse(req.body)));
}

export async function update(req, res) {
  res.json(
    await service.update(
      req.inventory.id,
      model.id.parse(req.params.itemId),
      model.update.parse(req.body),
    ),
  );
}

export async function remove(req, res) {
  await service.remove(req.inventory.id, model.id.parse(req.params.itemId));
  res.json({ message: 'deleted' });
}
