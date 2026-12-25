import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { researchHandler } from './server/research.js';

function researchApi() {
  const register = server => {server.middlewares.use((req, res, next) => {
    const path = (req.url || '').split('?')[0];
    if (path === '/api/research') return researchHandler(req, res);
    next();
  });};
  return {name: 'relimb-research-api', configureServer: register, configurePreviewServer: register};
}

export default defineConfig({ plugins: [react(), researchApi()] });
