import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { browserLocalPersistence, onAuthStateChanged, setPersistence, type User } from 'firebase/auth';
import { auth } from '../firebase/client';
import {
  createAccount,
  loginWithEmail,
  loginWithGoogle,
  logoutFromFirebase,
  resetPassword,
  updateAccountProfile,
} from '../services/authService';

type AuthValue = {
  user: User | null;
  loading: boolean;
  authError: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  updateProfile: (displayName: string, photoURL: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthValue | null>(null);

export const AuthProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const firebaseAuth = auth;
    if (!firebaseAuth) {
      setLoading(false);
      return undefined;
    }

    let active = true;
    let unsubscribe: (() => void) | undefined;

    setPersistence(firebaseAuth, browserLocalPersistence)
      .then(() => {
        if (!active) return;
        unsubscribe = onAuthStateChanged(
          firebaseAuth,
          (nextUser) => {
            setUser(nextUser);
            setAuthError(null);
            setLoading(false);
          },
          (error) => {
            setAuthError(error.message);
            setLoading(false);
          },
        );
      })
      .catch((error: Error) => {
        if (!active) return;
        setAuthError(error.message);
        setLoading(false);
      });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    setUser(await loginWithEmail(email, password));
  }, []);

  const signUp = useCallback(async (email: string, password: string, displayName: string) => {
    setUser(await createAccount(email, password, displayName));
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setUser(await loginWithGoogle());
  }, []);

  const sendPasswordReset = useCallback(async (email: string) => {
    await resetPassword(email);
  }, []);

  const updateProfile = useCallback(async (displayName: string, photoURL: string) => {
    await updateAccountProfile(displayName, photoURL);
  }, []);

  const logout = useCallback(async () => {
    await logoutFromFirebase();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, authError, signIn, signUp, signInWithGoogle, sendPasswordReset, updateProfile, logout }),
    [user, loading, authError, signIn, signUp, signInWithGoogle, sendPasswordReset, updateProfile, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
};
