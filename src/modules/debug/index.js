import { Router } from 'express';
import { checkConnection } from '../../database.js';
import { complete } from '../auth/controller.js';

const router = Router();
router.get('/whoami', (req, res) =>
  res.json({ ok: true, user: req.user ?? null, sessionExists: !!req.session }),
);
router.get('/supabase', async (req, res) => {
  await checkConnection();
  res.json({ ok: true, result: { ok: true } });
});
router.get('/fake-callback', (_req, res) =>
  complete({ user: { id: 'fake-1', name: 'Fake User' } }, res),
);
export default router;
