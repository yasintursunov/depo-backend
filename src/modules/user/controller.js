import * as service from './service.js';
import * as model from './model.js';
import { pagination } from '../../pagination.js';

export function me(req, res) {
  res.json({ user: req.user });
}

export async function editMe(req, res) {
  res.json({ user: await service.update(req.user.id, model.profile.parse(req.body)) });
}

export async function list(req, res) {
  res.json(await service.list(pagination(req.query)));
}

export async function update(req, res) {
  res.json(await service.update(model.id.parse(req.params.id), model.change.parse(req.body)));
}

export async function remove(req, res) {
  await service.remove(model.id.parse(req.params.id));
  res.json({ message: 'deleted' });
}
