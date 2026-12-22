import { once } from 'node:events';
import { after } from 'node:test';
import { randomUUID } from 'node:crypto';
Object.assign(process.env, {
  NODE_ENV: 'test',
  SUPABASE_URL: 'http://127.0.0.1:54321',
  SUPABASE_SERVICE_ROLE_KEY: 'test-only',
  GOOGLE_CLIENT_ID: 'test',
  GOOGLE_CLIENT_SECRET: 'test',
  GOOGLE_CALLBACK_URL: 'http://localhost:8000/api/v1/auth/google/callback',
  FRONTEND_URL: 'http://localhost:3000',
  FRONTEND_CALLBACK_URL: 'http://localhost:3000/auth/callback',
  SESSION_SECRET: randomUUID(),
  TRUST_PROXY: '0',
});
export const viewer = { id: randomUUID(), name: 'A', role: 'user', blocked: false };
export const inventory = { id: randomUUID(), owner_id: randomUUID(), is_public: false };
export const calls = [];
const http = globalThis.fetch;
// Emulate only Supabase's HTTP boundary. Express, Passport and cookies run normally.
globalThis.fetch = async (input, init) => {
  const req = new Request(input, init);
  const url = new URL(req.url);
  const table = url.pathname.split('/').at(-1);
  const body = req.body ? await req.json() : null;
  calls.push({ table, url, body, method: req.method });
  let rows = [];
  if (table === 'sessions' && req.method === 'GET')
    rows = [
      {
        sess: {
          cookie: { originalMaxAge: 60000, httpOnly: true, path: '/' },
          passport: { user: viewer.id },
        },
      },
    ];
  if (table === 'users') rows = [{ ...viewer, ...body }];
  if (table === 'inventories' && req.method === 'GET') rows = [inventory];
  if (table === 'inventory_access' && viewer.grant) rows = [viewer.grant];
  if (table === 'items' && req.method === 'POST') rows = [body];
  const single = req.headers.get('accept')?.includes('vnd.pgrst.object');
  if (single && !rows.length)
    return Response.json(
      { code: 'PGRST116', details: 'The result contains 0 rows' },
      { status: 406 },
    );
  return Response.json(single ? rows[0] : rows);
};
const { default: app } = await import('../src/app.js');
const server = app.listen(0, '127.0.0.1');
await once(server, 'listening');
after(() => {
  server.close();
  globalThis.fetch = http;
});
export function request(path, { method = 'GET', body, cookie, origin } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (cookie) headers.cookie = cookie;
  if (origin) headers.origin = origin;
  return http('http://127.0.0.1:' + server.address().port + path, {
    method,
    headers,
    redirect: 'manual',
    body: JSON.stringify(body),
  });
}
export async function login() {
  const response = await request('/api/v1/auth/google');
  return response.headers.get('set-cookie').split(';')[0];
}
