require('dotenv').config();
const mongoose = require('mongoose');
const { createApp } = require('./app');

async function start() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is required');
  }
  await mongoose.connect(process.env.MONGODB_URI);
  const port = process.env.PORT || 5001;
  createApp().listen(port, () => console.log(`API listening on port ${port}`));
}

start().catch((error) => {
  console.error('Startup failed:', error.message);
  process.exit(1);
});
