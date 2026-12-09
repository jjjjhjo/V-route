import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkIpRateLimit } from './api/_security.ts';
import { handleAiPlannerRequest } from './api/ai-planner.ts';
import { loadRussiaGeometry } from './api/russia-geometry.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const trustProxyHops = Number(process.env.TRUST_PROXY_HOPS ?? 0);
  app.set(
    'trust proxy',
    Number.isInteger(trustProxyHops) && trustProxyHops >= 1 && trustProxyHops <= 5
      ? trustProxyHops
      : false
  );
  app.disable('x-powered-by');
  const httpServer = http.createServer(app);
  const port = Number(process.env.PORT) || 3000;

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob: https:; connect-src 'self' https://ko.wikipedia.org https://en.wikipedia.org https://ja.wikipedia.org https://zh.wikipedia.org https://vi.wikipedia.org https://ru.wikipedia.org https://commons.wikimedia.org https://api.open-meteo.com; base-uri 'self'; form-action 'self' https://calendar.google.com; object-src 'none'; upgrade-insecure-requests"
    );
    if (_req.secure) res.setHeader('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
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

  app.get('/robots.txt', (_req, res) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    return res.send(`User-agent: *
Allow: /
Sitemap: https://vroute.ai.studio/sitemap.xml
`);
  });

  app.get('/sitemap.xml', (_req, res) => {
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    return res.send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://vroute.ai.studio/</loc>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`);
  });

  app.all('/api/ai-planner', async (req, res) => {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return res.status(405).json({ error: 'METHOD_NOT_ALLOWED', message: 'Only POST requests are allowed.' });
    }
    const limit = checkIpRateLimit(req.ip || 'unknown');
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

  app.all('/api/russia-geometry', async (req, res) => {
    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET');
      return res.status(405).json({ error: 'METHOD_NOT_ALLOWED', message: 'Only GET requests are allowed.' });
    }
    const limit = checkIpRateLimit(req.ip || 'unknown', Date.now(), 40, 60_000);
    if (!limit.allowed) {
      res.setHeader('Retry-After', String(limit.retryAfterSec));
      return res.status(429).json({ error: 'RATE_LIMIT_EXCEEDED', message: 'Too many map requests.' });
    }
    try {
      const payload = await loadRussiaGeometry();
      res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800');
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      return res.status(200).json(payload);
    } catch {
      return res.status(503).json({ error: 'RUSSIA_MAP_UNAVAILABLE', message: 'Russia vector map data is temporarily unavailable.' });
    }
  });

  // Image Proxy for Wikimedia / Thumb
  const photoProxyCache = new Map<string, { buffer: Buffer; contentType: string }>();
  const PHOTO_PROXY_MAX_CACHE = 200;
  let activeUpstreamRequests = 0;
  const upstreamQueue: Array<() => void> = [];

  const acquireUpstreamSlot = async () => {
    if (activeUpstreamRequests < 6) {
      activeUpstreamRequests++;
      return;
    }
    await new Promise<void>((resolve) => {
      upstreamQueue.push(resolve);
    });
    activeUpstreamRequests++;
  };

  const releaseUpstreamSlot = () => {
    activeUpstreamRequests--;
    if (upstreamQueue.length > 0 && activeUpstreamRequests < 6) {
      const next = upstreamQueue.shift();
      if (next) next();
    }
  };

  const isAllowedWikimediaHost = (hostname: string): boolean => {
    return hostname === 'upload.wikimedia.org' || hostname === 'thumb.wikimedia.org';
  };

  app.get('/api/photo', async (req, res) => {
    const rawU = req.query.u;
    if (typeof rawU !== 'string' || !rawU) {
      return res.status(400).json({ error: 'BAD_REQUEST', message: 'Missing URL parameter u.' });
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(rawU);
    } catch {
      return res.status(400).json({ error: 'BAD_REQUEST', message: 'Invalid URL.' });
    }

    if (parsedUrl.protocol !== 'https:') {
      return res.status(400).json({ error: 'BAD_REQUEST', message: 'Only HTTPS URLs are allowed.' });
    }

    if (!isAllowedWikimediaHost(parsedUrl.hostname)) {
      return res.status(400).json({ error: 'BAD_REQUEST', message: 'Host not allowed.' });
    }

    const cacheKey = parsedUrl.toString();
    if (photoProxyCache.has(cacheKey)) {
      const cached = photoProxyCache.get(cacheKey)!;
      photoProxyCache.delete(cacheKey);
      photoProxyCache.set(cacheKey, cached);
      res.setHeader('Cache-Control', 'public, max-age=2592000, immutable');
      res.setHeader('Content-Type', cached.contentType);
      return res.status(200).send(cached.buffer);
    }

    await acquireUpstreamSlot();
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);

      const upstreamRes = await fetch(cacheKey, {
        method: 'GET',
        headers: {
          'User-Agent': 'V-ROUTE/1.0 (https://vroute.ai.studio/)',
        },
        redirect: 'follow',
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      let finalHostname = parsedUrl.hostname;
      try {
        const finalUrl = new URL(upstreamRes.url);
        finalHostname = finalUrl.hostname;
      } catch {
        // use original if failed
      }

      if (!isAllowedWikimediaHost(finalHostname)) {
        return res.status(502).json({ error: 'PROXY_UPSTREAM_ERROR', message: 'Redirected host not allowed.' });
      }

      if (upstreamRes.status !== 200) {
        return res.status(502).json({ error: 'PROXY_UPSTREAM_ERROR', message: `Upstream status ${upstreamRes.status}` });
      }

      const contentType = upstreamRes.headers.get('content-type') || '';
      if (!contentType.toLowerCase().startsWith('image/')) {
        return res.status(502).json({ error: 'PROXY_UPSTREAM_ERROR', message: 'Invalid content type.' });
      }

      const arrayBuffer = await upstreamRes.arrayBuffer();
      if (arrayBuffer.byteLength > 5 * 1024 * 1024) {
        return res.status(502).json({ error: 'PROXY_UPSTREAM_ERROR', message: 'Image size exceeds 5MB.' });
      }

      const buffer = Buffer.from(arrayBuffer);

      if (photoProxyCache.size >= PHOTO_PROXY_MAX_CACHE) {
        const firstKey = photoProxyCache.keys().next().value;
        if (firstKey !== undefined) {
          photoProxyCache.delete(firstKey);
        }
      }
      photoProxyCache.set(cacheKey, { buffer, contentType });

      res.setHeader('Cache-Control', 'public, max-age=2592000, immutable');
      res.setHeader('Content-Type', contentType);
      return res.status(200).send(buffer);
    } catch {
      return res.status(502).json({ error: 'PROXY_UPSTREAM_ERROR', message: 'Failed to fetch upstream image.' });
    } finally {
      releaseUpstreamSlot();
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
