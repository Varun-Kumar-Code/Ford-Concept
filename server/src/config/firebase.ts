import { config } from 'dotenv';
import { createPrivateKey } from 'node:crypto';
import { resolve } from 'node:path';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

config({ path: resolve(process.cwd(), '.env') });
config({ path: resolve(process.cwd(), '..', '.env') });

const requiredFirebaseVariables = ['FIREBASE_PROJECT_ID', 'FIREBASE_CLIENT_EMAIL', 'FIREBASE_PRIVATE_KEY'] as const;

const getPrivateKey = () => {
  let privateKey = process.env.FIREBASE_PRIVATE_KEY?.trim();
  if (privateKey && privateKey.startsWith('"') && privateKey.endsWith('"')) {
    privateKey = privateKey.slice(1, -1);
  }
  return privateKey?.replace(/\\n/g, '\n').replace(/\r/g, '');
};

export const isFirebaseAdminConfigured = () => {
  if (!requiredFirebaseVariables.every((name) => Boolean(process.env[name]))) return false;
  try {
    createPrivateKey({ key: getPrivateKey() as string, format: 'pem' });
    return true;
  } catch {
    return false;
  }
};

const getFirebaseApp = () => {
  const missing = requiredFirebaseVariables.filter((name) => !process.env[name]);
  if (missing.length > 0) throw new Error(`Firebase Admin is not configured. Missing: ${missing.join(', ')}`);

  const privateKey = getPrivateKey();
	try {
		createPrivateKey({ key: privateKey as string, format: 'pem' });
	} catch {
		throw new Error('Firebase Admin private key is invalid. Download a fresh service-account key and copy its private_key value exactly.');
	}

  return getApps()[0] || initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey,
    }),
  });
};

export const getDb = () => getFirestore(getFirebaseApp());
export { getFirebaseApp };