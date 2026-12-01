import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { auth } from '../firebase/client';

const requireAuth = () => {
  if (!auth) throw new Error('Firebase Authentication is not configured. Add the Firebase web settings to your .env file.');
  return auth;
};

export const loginWithEmail = async (email: string, password: string): Promise<User> => {
  const credential = await signInWithEmailAndPassword(requireAuth(), email.trim(), password);
  return credential.user;
};

export const createAccount = async (email: string, password: string, displayName: string): Promise<User> => {
  const credential = await createUserWithEmailAndPassword(requireAuth(), email.trim(), password);
  await updateProfile(credential.user, { displayName: displayName.trim() });
  return credential.user;
};

export const loginWithGoogle = async (): Promise<User> => {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const credential = await signInWithPopup(requireAuth(), provider);
  const googleName = credential.user.displayName?.trim()
    || credential.user.providerData.find((profile) => profile.providerId === GoogleAuthProvider.PROVIDER_ID)?.displayName?.trim();

  if (!credential.user.displayName?.trim() && googleName) {
    await updateProfile(credential.user, { displayName: googleName });
  }

  return credential.user;
};

export const resetPassword = async (email: string): Promise<void> => {
  await sendPasswordResetEmail(requireAuth(), email.trim());
};

export const updateAccountProfile = async (displayName: string, photoURL: string): Promise<void> => {
  const currentUser = requireAuth().currentUser;
  if (!currentUser) throw new Error('You must be signed in to update your profile.');

  await updateProfile(currentUser, {
    displayName: displayName.trim(),
    photoURL: photoURL.trim() || null,
  });
};

export const logoutFromFirebase = async (): Promise<void> => {
  await signOut(requireAuth());
};
