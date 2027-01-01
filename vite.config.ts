import path from 'node:path';
import { getRequestListener } from '@hono/node-server';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Connect, type Plugin } from 'vite';
import { createApp } from './server/app.ts';

/** Runs the party-room API inside the dev and preview servers, so one command is enough. */
const partyRoomApi = (): Plugin => {
  const listener = getRequestListener(createApp().fetch);
  const middleware: Connect.NextHandleFunction = (req, res, next) => {
    if (req.url?.startsWith('/api/')) void listener(req, res);
    else next();
  };
  return {
    name: 'party-room-api',
    configureServer: server => { server.middlewares.use(middleware); },
    configurePreviewServer: server => { server.middlewares.use(middleware); },
  };
};

export default defineConfig({
  server: { port: 3000, host: '0.0.0.0' },
  preview: { port: 3000, host: '0.0.0.0' },
  plugins: [react(), tailwindcss(), partyRoomApi()],
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, '.') },
  },
});
