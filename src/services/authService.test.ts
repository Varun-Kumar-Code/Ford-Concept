// Runtime validation coverage for Firebase account operations.
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => {
  const provider = { setCustomParameters: vi.fn() };
  const GoogleAuthProvider = vi.fn(function GoogleAuthProviderMock() { return provider; });
  Object.assign(GoogleAuthProvider, { PROVIDER_ID: 'google.com' });
  return {
    auth: { currentUser: null as { uid: string } | null },
    provider,
    GoogleAuthProvider,
    createUserWithEmailAndPassword: vi.fn(),
    signInWithEmailAndPassword: vi.fn(),
    signInWithPopup: vi.fn(),
    sendPasswordResetEmail: vi.fn(),
    updateProfile: vi.fn(),
    signOut: vi.fn(),
  };
});

vi.mock('firebase/auth', () => ({
  createUserWithEmailAndPassword: mocks.createUserWithEmailAndPassword,
  GoogleAuthProvider: mocks.GoogleAuthProvider,
  sendPasswordResetEmail: mocks.sendPasswordResetEmail,
  signInWithEmailAndPassword: mocks.signInWithEmailAndPassword,
  signInWithPopup: mocks.signInWithPopup,
  signOut: mocks.signOut,
  updateProfile: mocks.updateProfile,
}));

vi.mock('../firebase/client', () => ({ auth: mocks.auth }));

import {
  createAccount,
  loginWithEmail,
  loginWithGoogle,
  logoutFromFirebase,
  resetPassword,
  updateAccountProfile,
} from './authService';

describe('Firebase account operations', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.auth.currentUser = null;
  });

  it('creates an email account and stores the trimmed display name', async () => {
    const user = { uid: 'user-1' };
    mocks.createUserWithEmailAndPassword.mockResolvedValue({ user });

    await expect(createAccount(' person@example.com ', 'password123', ' Alex Ford ')).resolves.toBe(user);

    expect(mocks.createUserWithEmailAndPassword).toHaveBeenCalledWith(mocks.auth, 'person@example.com', 'password123');
    expect(mocks.updateProfile).toHaveBeenCalledWith(user, { displayName: 'Alex Ford' });
  });

  it('signs in with a trimmed email and password', async () => {
    const user = { uid: 'user-1' };
    mocks.signInWithEmailAndPassword.mockResolvedValue({ user });

    await expect(loginWithEmail(' person@example.com ', 'password123')).resolves.toBe(user);

    expect(mocks.signInWithEmailAndPassword).toHaveBeenCalledWith(mocks.auth, 'person@example.com', 'password123');
  });

  it('uses the Google provider with account selection enabled', async () => {
    const user = { uid: 'user-1', displayName: 'Google Account Name', providerData: [] };
    mocks.signInWithPopup.mockResolvedValue({ user });

    await expect(loginWithGoogle()).resolves.toBe(user);

    expect(mocks.GoogleAuthProvider).toHaveBeenCalledOnce();
    expect(mocks.provider.setCustomParameters).toHaveBeenCalledWith({ prompt: 'select_account' });
    expect(mocks.signInWithPopup).toHaveBeenCalledWith(mocks.auth, mocks.provider);
    expect(mocks.updateProfile).not.toHaveBeenCalled();
  });

  it('saves the Google provider name when Firebase Auth has no display name', async () => {
    const user = {
      uid: 'user-1',
      displayName: null,
      providerData: [{ providerId: 'google.com', displayName: 'Google Account Name' }],
    };
    mocks.signInWithPopup.mockResolvedValue({ user });

    await loginWithGoogle();

    expect(mocks.updateProfile).toHaveBeenCalledWith(user, { displayName: 'Google Account Name' });
  });

  it('sends password reset email to the trimmed address', async () => {
    await resetPassword(' person@example.com ');

    expect(mocks.sendPasswordResetEmail).toHaveBeenCalledWith(mocks.auth, 'person@example.com');
  });

  it('updates profile fields and clears an empty profile picture URL', async () => {
    const user = { uid: 'user-1' };
    mocks.auth.currentUser = user;

    await updateAccountProfile(' Alex Ford ', '  ');

    expect(mocks.updateProfile).toHaveBeenCalledWith(user, { displayName: 'Alex Ford', photoURL: null });
  });

  it('requires an authenticated user before updating a profile', async () => {
    await expect(updateAccountProfile('Alex Ford', '')).rejects.toThrow('You must be signed in to update your profile.');
    expect(mocks.updateProfile).not.toHaveBeenCalled();
  });

  it('logs out through Firebase Authentication', async () => {
    await logoutFromFirebase();

    expect(mocks.signOut).toHaveBeenCalledWith(mocks.auth);
  });
});
