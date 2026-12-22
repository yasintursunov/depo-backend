import { Router } from 'express';
import * as controller from './controller.js';
import { loginRequired, adminRequired } from '../auth/middleware.js';
import { read, manage } from './middleware.js';
import items from '../item/index.js';
import posts from '../post/index.js';
import fields from '../field/index.js';
import access from '../access/index.js';
import customId from '../customId/index.js';

const router = Router({ mergeParams: true });
router.get('/', controller.list);
router.post('/', loginRequired, controller.create);
router.get('/:id', read, controller.detail);
router.put('/:id', loginRequired, manage, controller.update);
router.delete('/:id', loginRequired, adminRequired, manage, controller.remove);
router.use('/:id/items', items);
router.use('/:id/posts', posts);
router.use('/:id/fields', fields);
router.use('/:id/access', loginRequired, manage, access);
router.use('/:id/custom-id-elements', customId);

export default router;
