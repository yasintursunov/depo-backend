import { Router } from 'express';
import * as controller from './controller.js';
import { manage } from '../inventory/middleware.js';
import { loginRequired } from '../auth/middleware.js';

const router = Router({ mergeParams: true });
const path = '/inventories/:id/tags/:tagId';
router.get('/', controller.list);
router.post('/', loginRequired, controller.create);
router.post(path, loginRequired, manage, controller.add);
router.delete(path, loginRequired, manage, controller.remove);

export default router;
