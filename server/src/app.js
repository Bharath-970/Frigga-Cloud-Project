const express = require('express');
const cors = require('cors');
const { incidentRoutes } = require('./routes/incidents');

function createApp() {
  const app = express();
  app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5174' }));
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/incidents', incidentRoutes());

  app.use((_req, res) => {
    res.status(404).json({ error: 'Route not found' });
  });

  app.use((err, _req, res, _next) => {
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Invalid JSON' });
    }
    if (err.status === 413) {
      return res.status(413).json({ error: 'Request too large' });
    }
    if (err.name === 'ValidationError') {
      const fields = Object.fromEntries(Object.entries(err.errors).map(([field, issue]) => {
        const messages = {
          required: `${field} is required`,
          enum: `${field} must be one of the allowed values`,
          maxlength: `${field} is too long`
        };
        return [field, messages[issue.kind] || `${field} is invalid`];
      }));
      return res.status(400).json({ error: 'Invalid incident data', fields });
    }
    if (err.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid incident data' });
    }
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}

module.exports = { createApp };
