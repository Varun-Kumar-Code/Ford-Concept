import type { Request, Response } from 'express';

export default async function handler(req: Request, res: Response) {
  const originalUrl = req.url || '/';

  // 1. Diagnostic Endpoint
  if (originalUrl.includes('diag=1') || originalUrl.includes('health?')) {
    res.setHeader('Content-Type', 'application/json');
    return res.status(200).json({
      status: 'diagnostic',
      time: new Date().toISOString(),
      vercel: !!process.env.VERCEL,
      env: {
        PORT: process.env.PORT,
        CLIENT_ORIGIN: process.env.CLIENT_ORIGIN,
        HAS_FIREBASE_PROJECT_ID: !!process.env.FIREBASE_PROJECT_ID,
        HAS_FIREBASE_CLIENT_EMAIL: !!process.env.FIREBASE_CLIENT_EMAIL,
        HAS_FIREBASE_PRIVATE_KEY: !!process.env.FIREBASE_PRIVATE_KEY,
        FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID,
        FIREBASE_CLIENT_EMAIL: process.env.FIREBASE_CLIENT_EMAIL,
        FIREBASE_PRIVATE_KEY_STATS: process.env.FIREBASE_PRIVATE_KEY ? {
          length: process.env.FIREBASE_PRIVATE_KEY.length,
          startsWithBegin: process.env.FIREBASE_PRIVATE_KEY.startsWith('-----BEGIN PRIVATE KEY-----') || process.env.FIREBASE_PRIVATE_KEY.startsWith('"-----BEGIN PRIVATE KEY-----'),
          endsWithEnd: process.env.FIREBASE_PRIVATE_KEY.trim().endsWith('-----END PRIVATE KEY-----') || process.env.FIREBASE_PRIVATE_KEY.trim().endsWith('-----END PRIVATE KEY-----\n') || process.env.FIREBASE_PRIVATE_KEY.trim().endsWith('-----END PRIVATE KEY-----\n"'),
          containsNewlines: process.env.FIREBASE_PRIVATE_KEY.includes('\n'),
          containsEscapedNewlines: process.env.FIREBASE_PRIVATE_KEY.includes('\\n'),
        } : null
      }
    });
  }

  // 2. Format URL for Express routing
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
  
  // 3. Dynamic import of server to catch compilation/import errors
  try {
    const serverModule = await import('../server/src/server.js');
    const app = serverModule.default;
    return app(req, res);
  } catch (err) {
    console.error('Failed to load or run Express app:', err);
    res.setHeader('Content-Type', 'application/json');
    return res.status(500).json({
      error: 'Failed to initialize or run Express app',
      message: (err as Error).message,
      stack: (err as Error).stack
    });
  }
}