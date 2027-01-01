import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { createApp } from './app.ts';

const port = Number(process.env.PORT) || 3000;
const app = createApp();

app.use('*', serveStatic({ root: './dist' }));

serve({ fetch: app.fetch, port, hostname: '0.0.0.0' }, () => {
  console.log(`Imposter is running at http://localhost:${port}`);
});
