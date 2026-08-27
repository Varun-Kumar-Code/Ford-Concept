import type { NextFunction, Request, Response } from 'express';
import { getAuth } from 'firebase-admin/auth';
import { getDb, getFirebaseApp } from '../config/firebase.js';

export type AuthenticatedRequest = Request & { user?: { uid: string; email?: string } };

export const requireAdmin = async (request: AuthenticatedRequest, response: Response, next: NextFunction) => {
  try {
    const header = request.headers.authorization;
    if (!header?.startsWith('Bearer ')) return response.status(401).json({ error: 'Authentication required' });
    const decoded = await getAuth(getFirebaseApp()).verifyIdToken(header.slice(7));
    const user = await getDb().collection('users').doc(decoded.uid).get();
    if (!user.exists || user.data()?.role !== 'admin') return response.status(403).json({ error: 'Admin access required' });
    request.user = { uid: decoded.uid, email: decoded.email };
    return next();
  } catch { return response.status(401).json({ error: 'Invalid authentication token' }); }
};