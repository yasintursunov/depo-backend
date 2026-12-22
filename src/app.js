import { checkRequest } from './modules/auth/middleware.js';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { config, origin, production } from './config.js';
import { handleError } from './errors.js';
import { checkConnection } from './database.js';
import { sessions } from './modules/auth/session.js';
import passport from './modules/auth/passport.js';
import auth from './modules/auth/index.js';
import users, { management } from './modules/user/index.js';
import inventories from './modules/inventory/index.js';
import tags from './modules/tag/index.js';
import likes from './modules/like/index.js';
import search from './modules/search/index.js';
import debug from './modules/debug/index.js';

const app = express();
app.set('trust proxy', config.TRUST_PROXY);
app.use(
  helmet({
    crossOriginOpenerPolicy: { policy: 'unsafe-none' },
    strictTransportSecurity: production,
    contentSecurityPolicy: production ? undefined : false,
  }),
);
app.use(cors({ origin, credentials: true }));
app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.get('/health/ready', async (req, res) => {
  try {
    await checkConnection();
    res.json({ status: 'ready' });
  } catch {
    res.status(503).json({ status: 'unavailable' });
  }
});
app.use(express.json({ limit: '1mb' }));
app.use(sessions, passport.initialize(), passport.session());
app.use('/api/v1', checkRequest);
app.use('/api/v1/auth', auth);
app.use('/api/v1/users', users);
app.use('/api/v1/admin/users', management);
app.use('/api/v1/inventories', inventories);
app.use('/api/v1/tags', tags);
app.use('/api/v1/likes', likes);
app.use('/api/v1/search', search);
if (!production) app.use('/api/v1/debug', debug);
app.use((req, res) => res.status(404).json({ error: 'not_found' }));
app.use(handleError);
export default app;
