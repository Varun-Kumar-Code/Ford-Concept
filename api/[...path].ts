import type { Request, Response } from 'express';
import app from '../server/src/server.js';

export default function handler(request: Request, response: Response) {
  const originalUrl = request.url || '/';
  request.url = originalUrl.startsWith('/api') ? originalUrl : `/api${originalUrl === '/' ? '' : originalUrl}`;
  return app(request, response);
}