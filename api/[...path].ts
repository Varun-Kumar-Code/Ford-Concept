import type { Request, Response } from 'express';

export default async function handler(req: Request, res: Response) {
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