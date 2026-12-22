import { Router } from 'express';
import * as controller from './controller.js';
import { read } from '../inventory/middleware.js';
import { loginRequired } from '../auth/middleware.js';

const router = Router({ mergeParams: true });
router.post('/:itemId/like', loginRequired, controller.load, read, controller.like);
router.post('/:itemId/unlike', loginRequired, controller.load, read, controller.unlike);

export default router;
