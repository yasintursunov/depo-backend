import test from 'node:test';
import assert from 'node:assert/strict';
import { request, login, inventory, viewer, calls } from '../setup.js';
const base = '/api/v1/inventories/' + inventory.id;
test('Private records require access even for nested routes', async () => {
  for (const suffix of ['', '/items', '/fields', '/posts', '/custom-id-elements']) {
    assert.equal((await request(base + suffix)).status, 401);
  }
});
test('Public reading does not grant write permission', async () => {
  inventory.is_public = true;
  const cookie = await login();
  assert.equal((await request(base)).status, 200);
  assert.equal((await request(base + '/items', { cookie, method: 'POST', body: {} })).status, 403);
  inventory.is_public = false;
});
test('Read-only and editor grants are distinct', async () => {
  const cookie = await login();
  viewer.grant = { can_write: false };
  assert.equal((await request(base, { cookie })).status, 200);
  const create = () =>
    request(base + '/items', { cookie, method: 'POST', body: { custom_id: 'A' } });
  assert.equal((await create()).status, 403);
  viewer.grant.can_write = true;
  assert.equal((await create()).status, 201);
  assert.equal((await request(base + '/access', { cookie })).status, 403);
  assert.equal((await request(base, { cookie, method: 'PUT', body: { title: 'B' } })).status, 403);
});
test('Owner receives 409 on stale version', async () => {
  inventory.owner_id = viewer.id;
  const response = await request(base, {
    cookie: await login(),
    method: 'PUT',
    body: { version: 8, title: 'B' },
  });
  assert.equal(response.status, 409);
});
test('Pagination rejects invalid bounds', async () => {
  assert.equal((await request('/api/v1/inventories?limit=-1')).status, 400);
});
test('Item search keeps inventory scope', async () => {
  await request(base + '/items?q=Lenovo', { cookie: await login() });
  const { url } = calls.findLast((c) => c.table === 'items');
  assert.equal(url.searchParams.get('inventory_id'), 'eq.' + inventory.id);
  assert.match(url.searchParams.get('search_vector'), /Lenovo/);
});
