import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { apiRouter } from './server/routes';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);

app.set('trust proxy', 1);
app.use(express.json({ limit: '100kb' }));

// Baseline security headers
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Mount backend REST API
app.use('/api', apiRouter);

// Unmatched /api/* JSON 404
app.use('/api', (_req, res) => {
  res.status(404).json({ success: false, error: 'API endpoint not found.' });
});

async function startServer() {
  const isDev = process.env.NODE_ENV !== 'production';

  if (isDev) {
    process.env.DISABLE_HMR = 'true';
    const { createServer: createViteServer } = await import('vite');
    // Vite 8 still injects /@vite/client and connects to ws://host:24678 in middlewareMode
    // even when server.hmr and server.ws are false. Guard only the WS connect/send calls
    // so CSS injection (updateStyle/removeStyle) keeps working normally.
    const disableHmrClientWsPlugin = {
      name: 'disable-hmr-client-ws',
      enforce: 'post' as const,
      transform(code: string, id: string) {
        const cleanId = id.split('?')[0].replace(/\\/g, '/');
        if (!cleanId.endsWith('/vite/dist/client/client.mjs')) return null;
        return {
          code: code
            .replaceAll(
              'await wsTransport.connect(handlers);',
              'return; /* HMR WebSocket disabled in dev server */'
            )
            .replace(
              'wsTransport.send(data);',
              '/* HMR WebSocket disabled: ignore client send */'
            )
            .replace(
              'ws.send(JSON.stringify(data));',
              'ws?.send(JSON.stringify(data));'
            ),
          map: null,
        };
      },
    };
    const vite = await createViteServer({
      server: { middlewareMode: true, ws: false, hmr: false },
      plugins: [disableHmrClientWsPlugin],
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Trilokit backend & server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
