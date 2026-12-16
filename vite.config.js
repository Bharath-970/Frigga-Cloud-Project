const { defineConfig } = require('vite');
const react = require('@vitejs/plugin-react');

module.exports = defineConfig({
  root: 'client',
  plugins: [react()],
  server: {
    port: 5174,
    proxy: { '/api': process.env.API_TARGET || 'http://127.0.0.1:5001' }
  }
});
