import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

const requiredFirebaseVariables = ['FIREBASE_PROJECT_ID', 'FIREBASE_CLIENT_EMAIL', 'FIREBASE_PRIVATE_KEY'] as const;

export const isFirebaseAdminConfigured = () => requiredFirebaseVariables.every((name) => Boolean(process.env[name]));

const getFirebaseApp = () => {
  const missing = requiredFirebaseVariables.filter((name) => !process.env[name]);
  if (missing.length > 0) throw new Error(`Firebase Admin is not configured. Missing: ${missing.join(', ')}`);

  return getApps()[0] || initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    }),
  });
};

export const getDb = () => getFirestore(getFirebaseApp());
export { getFirebaseApp };