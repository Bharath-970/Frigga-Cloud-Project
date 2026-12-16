const express = require('express');
const mongoose = require('mongoose');
const Incident = require('../models/incident');

const editableFields = ['title', 'description', 'priority', 'status'];

function incidentRoutes() {
  const router = express.Router();

  router.param('id', (req, res, next, id) => {
    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({ error: 'Invalid incident ID' });
    }
    next();
  });

  router.get('/', async (_req, res) => {
    const incidents = await Incident.find().sort({ createdAt: -1 });
    res.json(incidents);
  });

  router.post('/', async (req, res) => {
    const fields = pickFields(req.body);
    await new Incident(fields).validate();
    const incident = await Incident.create(fields);
    res.status(201).json(incident);
  });

  router.patch('/:id', async (req, res) => {
    const updates = pickFields(req.body);
    if (!Object.keys(updates).length) {
      return res.status(400).json({ error: 'No editable fields provided' });
    }
    await new Incident(updates).validate(Object.keys(updates));
    const incident = await Incident.findByIdAndUpdate(req.params.id, updates, {
      returnDocument: 'after', runValidators: true
    });
    if (!incident) return res.status(404).json({ error: 'Incident not found' });
    res.json(incident);
  });

  router.delete('/:id', async (req, res) => {
    const incident = await Incident.findByIdAndDelete(req.params.id);
    if (!incident) return res.status(404).json({ error: 'Incident not found' });
    res.status(204).end();
  });

  return router;
}

function pickFields(body) {
  return Object.fromEntries(
    editableFields.filter((field) => Object.hasOwn(body || {}, field))
      .map((field) => [field, body[field]])
  );
}

module.exports = { incidentRoutes };
