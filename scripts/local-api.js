import quote from '../api/quote.js';
import checkout from '../api/checkout.js';
import webhook from '../api/webhook.js';

// Adapt the Vercel handlers to Vite's local Node HTTP server.
export function localApi() {
  const handlers = { '/api/quote': quote, '/api/checkout': checkout, '/api/webhook': webhook };
  return {
    name: 'local-api',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url, 'http://localhost');
        const handler = handlers[url.pathname];
        if (!handler) {
          if (url.pathname.startsWith('/api/')) {
            res.writeHead(404, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'API no encontrada.' }));
            return;
          }
          return next();
        }
        res.status = (code) => { res.statusCode = code; return res; };
        res.json = (body) => {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify(body));
          return res;
        };
        req.query = Object.fromEntries(url.searchParams);
        try {
          // Webhooks need the original stream for signature verification.
          if (url.pathname !== '/api/webhook' && req.method === 'POST') {
            const chunks = [];
            let size = 0;
            for await (const chunk of req) {
              size += Buffer.byteLength(chunk);
              if (size > 65536) {
                res.status(413).json({ error: 'Solicitud demasiado grande.' });
                return;
              }
              chunks.push(Buffer.from(chunk));
            }
            const body = Buffer.concat(chunks).toString('utf8');
            try { req.body = body ? JSON.parse(body) : {}; }
            catch { res.status(400).json({ error: 'JSON invalido.' }); return; }
          }
          await handler(req, res);
        } catch (error) {
          server.config.logger.error(String(error));
          if (!res.writableEnded) res.status(500).json({ error: 'Error en la API local.' });
        }
      });
    },
  };
}
