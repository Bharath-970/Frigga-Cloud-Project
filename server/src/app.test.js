const { test } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { createApp } = require('./app');

test('health endpoint responds', async () => {
  const response = await request(createApp()).get('/api/health');
  assert.equal(response.status, 200);
  assert.deepEqual(response.body, { status: 'ok' });
});

test('unknown routes return 404', async () => {
  const response = await request(createApp()).get('/missing');
  assert.equal(response.status, 404);
});

test('invalid JSON returns 400', async () => {
  const response = await request(createApp()).post('/api/health')
    .set('Content-Type', 'application/json').send('{');
  assert.equal(response.status, 400);
});

test('invalid incident IDs are rejected before database access', async () => {
  const response = await request(createApp()).patch('/api/incidents/not-an-id')
    .send({ status: 'resolved' });
  assert.equal(response.status, 400);
  assert.equal(response.body.error, 'Invalid incident ID');
});

test('incident schema requires a title and valid priority', async () => {
  const Incident = require('./models/incident');
  const error = await new Incident({ priority: 'urgent' }).validate().catch((err) => err);
  assert.ok(error.errors.title);
  assert.ok(error.errors.priority);
});

test('POST without title reports the missing field', async () => {
  const response = await request(createApp()).post('/api/incidents').send({});
  assert.equal(response.status, 400);
  assert.equal(response.body.fields.title, 'title is required');
});

test('POST rejects invalid priority and status', async () => {
  const response = await request(createApp()).post('/api/incidents')
    .send({ title: 'Outage', priority: 'urgent', status: 'unknown' });
  assert.equal(response.status, 400);
  assert.ok(response.body.fields.priority);
  assert.ok(response.body.fields.status);
});

test('PATCH rejects null title and invalid priority', async () => {
  const response = await request(createApp()).patch('/api/incidents/507f1f77bcf86cd799439011')
    .send({ title: null, priority: 'urgent' });
  assert.equal(response.status, 400);
  assert.equal(response.body.fields.title, 'title is required');
  assert.ok(response.body.fields.priority);
});

test('PATCH rejects empty updates', async () => {
  const response = await request(createApp()).patch('/api/incidents/507f1f77bcf86cd799439011')
    .send({ unknown: true });
  assert.equal(response.status, 400);
  assert.equal(response.body.error, 'No editable fields provided');
});
