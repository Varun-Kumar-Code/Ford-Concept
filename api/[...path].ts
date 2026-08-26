import type { Request, Response } from 'express';
import app from '../server/src/server.js';

export default function handler(request: Request, response: Response) {
  if (request.url && !request.url.startsWith('/api')) {
    request.url = `/api${request.url === '/' ? '' : request.url}`;
  }
  return app(request, response);
}