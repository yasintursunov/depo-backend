import * as service from './service.js';
import * as model from './model.js';
import { pagination } from '../../pagination.js';

export async function search(req, res) {
  res.json(
    await service.search(req.user, model.term.parse(req.query.q), pagination(req.query, 20)),
  );
}
