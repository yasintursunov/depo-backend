import { Router } from 'express';
import * as controller from './controller.js';

const router = Router({ mergeParams: true });
router.get('/', controller.list);
router.post('/', controller.grant);
router.delete('/', controller.revoke);

export default router;
