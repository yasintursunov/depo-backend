import { Router } from 'express';
import * as controller from './controller.js';
import { read } from '../inventory/middleware.js';
import { loginRequired } from '../auth/middleware.js';

const router = Router({ mergeParams: true });
router.get('/', read, controller.list);
router.post('/', loginRequired, read, controller.create);

export default router;
