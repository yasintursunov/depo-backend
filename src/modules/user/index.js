import { Router } from 'express';
import * as controller from './controller.js';
import { adminRequired, loginRequired } from '../auth/middleware.js';

const router = Router({ mergeParams: true });
export const management = Router();
management.use(loginRequired, adminRequired);
management.get('/', controller.list);
management.put('/:id', controller.update);
management.delete('/:id', controller.remove);
router.get('/me', loginRequired, controller.me);
router.put('/me', loginRequired, controller.editMe);
router.use(management);

export default router;
