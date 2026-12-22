import * as service from './service.js';
import * as model from './model.js';

export async function list(req, res) {
  res.json(await service.list(req.inventory.id));
}

export async function save(req, res) {
  res.json(await service.save(req.inventory.id, model.field.parse(req.body)));
}

export async function remove(req, res) {
  await service.remove(req.inventory.id, model.id.parse(req.query.fieldId));
  res.json({ message: 'deleted' });
}
