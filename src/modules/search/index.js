import { Router } from 'express';
import * as controller from './controller.js';

const router = Router({ mergeParams: true });
router.get('/', controller.search);

export default router;
