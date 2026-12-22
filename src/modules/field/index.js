import { Router } from 'express';
import * as controller from './controller.js';
import { read, manage } from '../inventory/middleware.js';
import { loginRequired } from '../auth/middleware.js';

const router = Router({ mergeParams: true });
router.get('/', read, controller.list);
router.put('/', loginRequired, manage, controller.save);
router.delete('/', loginRequired, manage, controller.remove);

export default router;
