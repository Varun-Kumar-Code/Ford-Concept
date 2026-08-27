import type { Request, Response } from 'express';
import app from '../server/src/server.js';

export default function handler(req: Request, res: Response) {
  if (!req.url) req.url = '/';
  
  if (req.query && req.query.path) {
    const queryPath = Array.isArray(req.query.path) 
      ? req.query.path.join('/') 
      : req.query.path;
    req.url = `/api/${queryPath}`;
  } else if (!req.url.startsWith('/api')) {
    req.url = '/api' + (req.url.startsWith('/') ? '' : '/') + req.url;
  }
  
  try {
    app(req, res);
  } catch (err) {
    console.error('Express wrapper error:', err);
    res.status(500).json({ error: 'Express wrapper error: ' + (err as Error).message });
  }
}