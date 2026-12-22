import test from 'node:test';
import assert from 'node:assert/strict';
import { login, request, viewer } from '../setup.js';
test('Health and database checks', async () => {
  for (const path of ['/health', '/health/ready', '/api/v1/debug/supabase'])
    assert.equal((await request(path)).status, 200);
});
test('Google login sets a session and uses state', async () => {
  const res = await request('/api/v1/auth/google');
  assert.equal(res.status, 302);
  assert.ok(new URL(res.headers.get('location')).searchParams.get('state'));
  assert.match(res.headers.get('set-cookie'), /HttpOnly/);
});
test('Anonymous users cannot edit a profile', async () => {
  assert.equal(
    (await request('/api/v1/users/me', { method: 'PUT', body: { name: 'B' } })).status,
    401,
  );
});
test('Profile updates exclude role changes', async () => {
  const cookie = await login();
  const update = (body) => request('/api/v1/users/me', { method: 'PUT', cookie, body });
  assert.equal((await update({ role: 'admin' })).status, 400);
  const res = await update({ name: 'B' });
  assert.equal(res.status, 200);
  assert.equal((await res.json()).user.name, 'B');
});
test('Both admin aliases enforce blocking and roles', async () => {
  const cookie = await login();
  for (const path of ['/api/v1/users', '/api/v1/admin/users']) {
    viewer.role = 'user';
    assert.equal((await request(path, { cookie })).status, 403);
    viewer.role = 'admin';
    assert.equal((await request(path, { cookie })).status, 200);
    viewer.blocked = true;
    assert.equal((await request(path, { cookie })).status, 403);
    viewer.blocked = false;
  }
});
test('Popup targets only the frontend and excludes Google credentials', async () => {
  const response = await request('/api/v1/debug/fake-callback');
  const html = await response.text();
  assert.match(html, /http:\/\/localhost:3000/);
  assert.doesNotMatch(html, /access_token|refresh_token/);
  assert.match(response.headers.get('content-security-policy'), /nonce-/);
});
