const mongoose = require('mongoose');

const incidentSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, trim: true, maxlength: 2000, default: '' },
  priority: { type: String, required: true, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
  status: { type: String, required: true, enum: ['open', 'investigating', 'resolved'], default: 'open' }
}, { timestamps: true });

module.exports = mongoose.model('Incident', incidentSchema);
