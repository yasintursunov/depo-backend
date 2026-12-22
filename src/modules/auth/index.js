import { Router } from 'express';
import * as controller from './controller.js';
import { loginRequired } from './middleware.js';

const router = Router({ mergeParams: true });
router.get('/google', controller.google);
router.get('/google/callback', controller.verify, controller.complete);
router.get('/session', loginRequired, controller.current);
router.post('/logout', controller.logout);
router.get('/failure', (req, res) => res.status(401).json({ error: 'oauth_failure' }));

export default router;
