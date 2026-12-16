const { test, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const originalFetch = global.fetch;

afterEach(() => { global.fetch = originalFetch; });

test('client reports network failures', async () => {
  global.fetch = async () => { throw new TypeError('fetch failed'); };
  const { incidentApi } = await import('../src/api.js');
  await assert.rejects(incidentApi.list(), /Cannot reach the API/);
});

test('client handles a non-JSON error response', async () => {
  global.fetch = async () => new Response('Forbidden', { status: 403 });
  const { incidentApi } = await import('../src/api.js');
  await assert.rejects(incidentApi.list(), /HTTP 403/);
});

test('client displays field validation errors', async () => {
  global.fetch = async () => Response.json({
    error: 'Invalid incident data', fields: { title: 'title is required' }
  }, { status: 400 });
  const { incidentApi } = await import('../src/api.js');
  await assert.rejects(incidentApi.create({}), /title is required/);
});

test('client handles an empty successful delete response', async () => {
  global.fetch = async () => new Response(null, { status: 204 });
  const { incidentApi } = await import('../src/api.js');
  assert.equal(await incidentApi.remove('example'), null);
});
