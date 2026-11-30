import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkIpRateLimit, extractClientIp } from './api/_security.ts';
import { handleAiPlannerRequest } from './api/ai-planner.ts';
import { handleTourRequest } from './api/tour.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  const httpServer = http.createServer(app);
  const port = Number(process.env.PORT) || 3000;

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader(
      'Permissions-Policy',
      'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()'
    );
    next();
  });

  app.use(express.json({ limit: '32kb' }));

  app.all('/api/health', (req, res) => {
    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET');
      return res.status(405).json({ error: 'METHOD_NOT_ALLOWED', message: 'Method not allowed.' });
    }
    return res.json({ ok: true });
  });

  app.all('/api/ai-planner', async (req, res) => {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return res.status(405).json({ error: 'METHOD_NOT_ALLOWED', message: 'Only POST requests are allowed.' });
    }
    const clientIp = extractClientIp(req.headers, req.ip);
    const limit = checkIpRateLimit(clientIp);
    if (!limit.allowed) {
      res.setHeader('Retry-After', String(limit.retryAfterSec));
      return res.status(429).json({
        error: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many requests. Please try again shortly.',
      });
    }
    try {
      const result = await handleAiPlannerRequest(req.body ?? {});
      return res.status(result.status).json(result.body);
    } catch {
      return res.status(500).json({ error: 'PLANNER_ERROR', message: 'Unable to process request.' });
    }
  });

  app.all('/api/tour', async (req, res) => {
    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET');
      return res.status(405).json({ error: 'METHOD_NOT_ALLOWED', message: 'Only GET requests are allowed.' });
    }
    const clientIp = extractClientIp(req.headers, req.ip);
    const limit = checkIpRateLimit(clientIp);
    if (!limit.allowed) {
      res.setHeader('Retry-After', String(limit.retryAfterSec));
      return res.status(429).json({
        error: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many requests. Please try again shortly.',
      });
    }
    try {
      const result = await handleTourRequest({
        endpoint: req.query.endpoint,
        keyword: req.query.keyword,
        areaCode: req.query.areaCode,
        sigunguCode: req.query.sigunguCode,
        contentId: req.query.contentId,
        contentTypeId: req.query.contentTypeId,
        arrange: req.query.arrange,
        numOfRows: req.query.numOfRows,
        pageNo: req.query.pageNo,
      });
      return res.status(result.status).json(result.body);
    } catch {
      return res.status(500).json({ error: 'TOUR_PROXY_ERROR', message: 'Unable to process request.' });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        return next();
      }
      return res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  // Never expose stack traces on malformed JSON or runtime server errors
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const status =
      typeof err === 'object' && err !== null && 'status' in err && typeof err.status === 'number'
        ? err.status
        : 400;
    return res.status(status >= 400 && status < 500 ? status : 500).json({
      error: 'REQUEST_ERROR',
      message: status < 500 ? 'Invalid request.' : 'Internal server error.',
    });
  });

  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`V.ROUTE server listening on http://localhost:${port}`);
  });
}

startServer().catch(() => {
  console.error('Failed to start V.ROUTE server.');
  process.exit(1);
});
