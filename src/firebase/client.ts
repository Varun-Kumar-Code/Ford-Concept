import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { firebaseConfig, isFirebaseConfigured } from './firebase-config.js';

export { isFirebaseConfigured };
export const auth: Auth | null = isFirebaseConfigured ? getAuth(getApps().length ? getApp() : initializeApp(firebaseConfig)) : null;