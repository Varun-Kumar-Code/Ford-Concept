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
  
  // Dynamic import of server to catch compilation/import errors
  try {
    const serverModule = await import('../server/src/server.js');
    const app = serverModule.default;
    return app(req, res);
  } catch (err) {
    console.error('Failed to load or run Express app:', err);
    res.setHeader('Content-Type', 'application/json');
    return res.status(500).json({ error: 'Internal server error' });
  }
}