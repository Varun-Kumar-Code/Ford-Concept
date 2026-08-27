import type { Request, Response } from 'express';
import app from '../server/src/server.js';

export default function handler(request: Request, response: Response) {
  return app(request, response);
}
