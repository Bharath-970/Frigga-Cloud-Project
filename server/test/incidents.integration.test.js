const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const mongoose = require('mongoose');
const request = require('supertest');
const { createApp } = require('../src/app');
const Incident = require('../src/models/incident');

test('incident lifecycle with MongoDB', async () => {
  const uri = process.env.MONGODB_TEST_URI;
  assert.ok(uri, 'Set MONGODB_TEST_URI to run integration tests');
  const dbName = 'cloudops_test_' + randomUUID().replaceAll('-', '');
  try {
    await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 5000 });
    const api = request(createApp());
    const created = await api.post('/api/incidents').send({
      title: 'Integration test outage', priority: 'high'
    });
    assert.equal(created.status, 201);
    const id = created.body._id;
    const stored = await Incident.findById(id);
    assert.equal(stored.title, 'Integration test outage');

    const listed = await api.get('/api/incidents');
    assert.equal(listed.status, 200);
    assert.ok(listed.body.some((item) => item._id === id));

    const updated = await api.patch('/api/incidents/' + id).send({ status: 'resolved', unknownField: 'ignored', _id: '507f1f77bcf86cd799439011' });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.status, 'resolved');
    assert.equal(updated.body._id, id);
    assert.equal(updated.body.unknownField, undefined);
    assert.equal((await Incident.findById(id)).status, 'resolved');

    const removed = await api.delete('/api/incidents/' + id);
    assert.equal(removed.status, 204);
    assert.equal(await Incident.findById(id), null);
    assert.equal((await api.patch('/api/incidents/' + id).send({ status: 'open' })).status, 404);
    assert.equal((await api.delete('/api/incidents/' + id)).status, 404);
  } finally {
    if (mongoose.connection.readyState === 1) await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
});
