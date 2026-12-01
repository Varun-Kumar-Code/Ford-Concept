import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { isFirebaseConfigured } from '../firebase/client';
import { getAuthErrorMessage } from '../utils/authError';
import AuthLayout from '../components/auth/AuthLayout';

const LoginPage: React.FC = () => {
  const { signIn, signInWithGoogle, sendPasswordReset, authError } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const notice = (location.state as { notice?: string } | null)?.notice ?? '';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState<'login' | 'google' | 'reset' | null>(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState(notice);
  const authUnavailable = !isFirebaseConfigured || Boolean(authError);

  const finishLogin = () => {
    const state = location.state as { from?: { pathname?: string } } | null;
    const destination = state?.from?.pathname;
    navigate(destination && destination !== '/login' && destination !== '/signup' ? destination : '/profile', { replace: true });
  };

  const submitLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy('login');
    setError('');
    setMessage('');
    try {
      await signIn(email, password);
      finishLogin();
    } catch (requestError) {
      setError(getAuthErrorMessage(requestError));
    } finally {
      setBusy(null);
    }
  };

  const submitGoogle = async () => {
    setBusy('google');
    setError('');
    setMessage('');
    try {
      await signInWithGoogle();
      finishLogin();
    } catch (requestError) {
      setError(getAuthErrorMessage(requestError));
    } finally {
      setBusy(null);
    }
  };

  const submitReset = async () => {
    setError('');
    setMessage('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address above and then choose Forgot password.');
      return;
    }

    setBusy('reset');
    try {
      await sendPasswordReset(email);
      setMessage('If an account exists for this email, Firebase has sent a password reset link.');
    } catch (requestError) {
      setError(getAuthErrorMessage(requestError));
    } finally {
      setBusy(null);
    }
  };

  return (
    <AuthLayout eyebrow="Ford account" title="Welcome back" description="Sign in to view and manage your Ford account.">
      {(!isFirebaseConfigured || authError) && (
        <p role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-300/30 dark:bg-amber-300/10 dark:text-amber-100">
          {authError || 'Firebase is not configured. Add the Firebase web settings from .env.example to your .env file.'}
        </p>
      )}
      <form onSubmit={submitLogin} className="space-y-4">
        <label className="block text-sm font-medium" htmlFor="login-email">Email address</label>
        <input id="login-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 outline-none transition focus:border-brand-accent dark:border-white/15 dark:bg-white/5 dark:text-white" placeholder="you@example.com" />
        <label className="block text-sm font-medium" htmlFor="login-password">Password</label>
        <input id="login-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 outline-none transition focus:border-brand-accent dark:border-white/15 dark:bg-white/5 dark:text-white" placeholder="Your password" />
        {error && <p role="alert" className="text-sm text-red-600 dark:text-red-300">{error}</p>}
        {message && <p role="status" className="text-sm text-emerald-700 dark:text-emerald-300">{message}</p>}
        <button type="submit" disabled={authUnavailable || busy !== null} className="w-full rounded-xl bg-brand-dark px-5 py-3 font-semibold text-white transition hover:bg-brand-accent disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-brand-dark dark:hover:bg-blue-200">
          {busy === 'login' ? 'Signing in...' : 'Log in'}
        </button>
      </form>
      <div className="flex justify-between gap-4 text-sm">
        <button type="button" onClick={submitReset} disabled={authUnavailable || busy !== null} className="font-medium text-brand-accent hover:underline disabled:opacity-50 dark:text-blue-400">
          {busy === 'reset' ? 'Sending link...' : 'Forgot password?'}
        </button>
        <span className="text-slate-600 dark:text-slate-300">Password reset by email</span>
      </div>
      <div className="relative py-1 text-center text-xs uppercase tracking-widest text-slate-500 before:absolute before:left-0 before:top-1/2 before:h-px before:w-full before:bg-slate-200 before:content-[''] dark:before:bg-white/10">
        <span className="relative bg-white px-3 dark:bg-slate-900">or</span>
      </div>
      <button type="button" onClick={submitGoogle} disabled={authUnavailable || busy !== null} className="w-full rounded-xl border border-slate-300 px-5 py-3 font-semibold transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/20 dark:hover:bg-white/5">
        {busy === 'google' ? 'Connecting to Google...' : 'Continue with Google'}
      </button>
      <p className="text-center text-sm text-slate-600 dark:text-slate-300">
        Don&apos;t have an account? <Link to="/signup" state={location.state} className="font-semibold text-brand-accent hover:underline dark:text-blue-400">Sign up</Link>
      </p>
    </AuthLayout>
  );
};

export default LoginPage;
