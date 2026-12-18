import type { Request, Response } from 'express';

export default async function handler(req: Request, res: Response) {
  const requestPath = (req.url || '/').split('?')[0];
  if (requestPath === '/api/health' || requestPath === '/health') {
    return res.status(200).json({
      ok: true,
      service: 'ford-api',
      databaseConfigured: Boolean(
        process.env.FIREBASE_PROJECT_ID &&
        process.env.FIREBASE_CLIENT_EMAIL &&
        process.env.FIREBASE_PRIVATE_KEY,
      ),
    });
  }

  try {
    const { default: app } = await import('../server/src/server');

    // Format URL for Express routing
    if (!req.url) req.url = '/';

    if (req.query && req.query.path) {
      const queryPath = Array.isArray(req.query.path)
        ? req.query.path.join('/')
        : req.query.path;

      // Preserve other query parameters
      const queryParams = { ...req.query };
      delete queryParams.path;
      const queryString = new URLSearchParams(queryParams as any).toString();

      req.url = `/api/${queryPath}${queryString ? '?' + queryString : ''}`;
    } else if (!req.url.startsWith('/api')) {
      req.url = '/api' + (req.url.startsWith('/') ? '' : '/') + req.url;
    }

    return app(req, res);
  } catch (error) {
    console.error('Vercel API handler failed', error);
    if (!res.headersSent) {
      return res.status(500).json({ error: 'The API server failed while handling this request. Check the Vercel function logs.' });
    }
  }
}