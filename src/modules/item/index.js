import { Router } from 'express';
import * as controller from './controller.js';
import { read, write } from '../inventory/middleware.js';
import { loginRequired } from '../auth/middleware.js';

const router = Router({ mergeParams: true });
router.get('/', read, controller.list);
router.post('/', loginRequired, write, controller.create);
router.get('/:itemId', read, controller.detail);
router.put('/:itemId', loginRequired, write, controller.update);
router.delete('/:itemId', loginRequired, write, controller.remove);

export default router;
