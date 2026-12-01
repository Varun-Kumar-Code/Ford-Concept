import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { isFirebaseConfigured } from '../firebase/client';
import { getAuthErrorMessage } from '../utils/authError';
import AuthLayout from '../components/auth/AuthLayout';

const SignUpPage: React.FC = () => {
  const { signUp, signInWithGoogle, authError } = useAuth();
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState<'signup' | 'google' | null>(null);
  const [error, setError] = useState('');
  const authUnavailable = !isFirebaseConfigured || Boolean(authError);

  const submitSignup = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }

    setBusy('signup');
    try {
      await signUp(email, password, displayName);
      navigate('/profile', { replace: true });
    } catch (requestError) {
      setError(getAuthErrorMessage(requestError));
    } finally {
      setBusy(null);
    }
  };

  const submitGoogle = async () => {
    setBusy('google');
    setError('');
    try {
      await signInWithGoogle();
      navigate('/profile', { replace: true });
    } catch (requestError) {
      setError(getAuthErrorMessage(requestError));
    } finally {
      setBusy(null);
    }
  };

  return (
    <AuthLayout eyebrow="Ford account" title="Create your account" description="Create an account to personalize your Ford experience.">
      {(!isFirebaseConfigured || authError) && (
        <p role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-300/30 dark:bg-amber-300/10 dark:text-amber-100">
          {authError || 'Firebase is not configured. Add the Firebase web settings from .env.example to your .env file.'}
        </p>
      )}
      <form onSubmit={submitSignup} className="space-y-4">
        <label className="block text-sm font-medium" htmlFor="signup-name">Full name</label>
        <input id="signup-name" type="text" autoComplete="name" required minLength={2} maxLength={80} value={displayName} onChange={(event) => setDisplayName(event.target.value)} className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 outline-none transition focus:border-brand-accent dark:border-white/15 dark:bg-white/5 dark:text-white" placeholder="Your name" />
        <label className="block text-sm font-medium" htmlFor="signup-email">Email address</label>
        <input id="signup-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 outline-none transition focus:border-brand-accent dark:border-white/15 dark:bg-white/5 dark:text-white" placeholder="you@example.com" />
        <label className="block text-sm font-medium" htmlFor="signup-password">Password</label>
        <input id="signup-password" type="password" autoComplete="new-password" required minLength={6} value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 outline-none transition focus:border-brand-accent dark:border-white/15 dark:bg-white/5 dark:text-white" placeholder="At least 6 characters" />
        <label className="block text-sm font-medium" htmlFor="signup-confirm-password">Confirm password</label>
        <input id="signup-confirm-password" type="password" autoComplete="new-password" required minLength={6} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 outline-none transition focus:border-brand-accent dark:border-white/15 dark:bg-white/5 dark:text-white" placeholder="Re-enter your password" />
        {error && <p role="alert" className="text-sm text-red-600 dark:text-red-300">{error}</p>}
        <button type="submit" disabled={authUnavailable || busy !== null} className="w-full rounded-xl bg-brand-dark px-5 py-3 font-semibold text-white transition hover:bg-brand-accent disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-brand-dark dark:hover:bg-blue-200">
          {busy === 'signup' ? 'Creating account...' : 'Create account'}
        </button>
      </form>
      <div className="relative py-1 text-center text-xs uppercase tracking-widest text-slate-500 before:absolute before:left-0 before:top-1/2 before:h-px before:w-full before:bg-slate-200 before:content-[''] dark:before:bg-white/10">
        <span className="relative bg-white px-3 dark:bg-slate-900">or</span>
      </div>
      <button type="button" onClick={submitGoogle} disabled={authUnavailable || busy !== null} className="w-full rounded-xl border border-slate-300 px-5 py-3 font-semibold transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/20 dark:hover:bg-white/5">
        {busy === 'google' ? 'Connecting to Google...' : 'Sign up with Google'}
      </button>
      <p className="text-center text-sm text-slate-600 dark:text-slate-300">
        Already have an account? <Link to="/login" className="font-semibold text-brand-accent hover:underline dark:text-blue-400">Log in</Link>
      </p>
    </AuthLayout>
  );
};

export default SignUpPage;
