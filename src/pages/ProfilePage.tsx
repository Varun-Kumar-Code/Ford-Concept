import React, { useEffect, useState } from 'react';
import { CalendarDays, Camera, LogOut, Pencil, UserRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getAuthErrorMessage } from '../utils/authError';

const ProfilePage: React.FC = () => {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();
  const accountName = user?.displayName?.trim()
    || user?.providerData.find((profile) => profile.providerId === 'google.com')?.displayName?.trim()
    || user?.email?.split('@')[0]
    || '';
  const [isEditing, setIsEditing] = useState(false);
  const [displayName, setDisplayName] = useState(accountName);
  const [photoURL, setPhotoURL] = useState(user?.photoURL ?? '');
  const [busy, setBusy] = useState<'save' | 'logout' | null>(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setDisplayName(accountName);
    setPhotoURL(user?.photoURL ?? '');
  }, [accountName, user?.photoURL]);

  if (!user) return null;

  const createdAt = user.metadata.creationTime
    ? new Date(user.metadata.creationTime).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })
    : 'Not available';

  const saveProfile = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy('save');
    setError('');
    setMessage('');
    try {
      await updateProfile(displayName, photoURL);
      setImageFailed(false);
      setIsEditing(false);
      setMessage('Your profile has been updated.');
    } catch (requestError) {
      setError(getAuthErrorMessage(requestError));
    } finally {
      setBusy(null);
    }
  };

  const signOut = async () => {
    setBusy('logout');
    setError('');
    try {
      await logout();
      navigate('/login', { replace: true, state: { notice: 'You have been signed out.' } });
    } catch (requestError) {
      setError(getAuthErrorMessage(requestError));
      setBusy(null);
    }
  };

  return (
    <main className="min-h-[70vh] bg-brand-light px-6 pb-20 pt-32 text-brand-dark transition-colors dark:bg-brand-dark dark:text-white">
      <section className="mx-auto max-w-4xl">
        <header className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-brand-accent dark:text-blue-400">Ford account</p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">Your profile</h1>
        </header>

        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-900/5 dark:border-white/10 dark:bg-slate-900/70 dark:shadow-black/20">
          <div className="flex flex-col gap-6 border-b border-slate-200 p-6 sm:flex-row sm:items-center sm:p-9 dark:border-white/10">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-100 text-slate-400 dark:bg-white/10 dark:text-slate-300">
              {photoURL && !imageFailed
                ? <img src={photoURL} alt={`${displayName || accountName || 'User'} profile`} onError={() => setImageFailed(true)} className="h-full w-full object-cover" />
                : <UserRound aria-hidden="true" className="h-12 w-12" />}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-2xl font-bold">{displayName.trim() || accountName || 'Ford driver'}</h2>
              <p className="mt-1 break-all text-slate-600 dark:text-slate-300">{user.email}</p>
              <p className="mt-3 inline-flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                <CalendarDays className="h-4 w-4" /> Member since {createdAt}
              </p>
            </div>
            {!isEditing && (
              <button type="button" onClick={() => { setMessage(''); setError(''); setIsEditing(true); }} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-3 text-sm font-semibold transition hover:bg-slate-50 dark:border-white/20 dark:hover:bg-white/5">
                <Pencil className="h-4 w-4" /> Edit profile
              </button>
            )}
          </div>

          {isEditing && (
            <form onSubmit={saveProfile} className="space-y-5 border-b border-slate-200 p-6 sm:p-9 dark:border-white/10">
              <h3 className="text-lg font-semibold">Edit your details</h3>
              <div>
                <label htmlFor="profile-name" className="mb-2 block text-sm font-medium">Full name</label>
                <input id="profile-name" required minLength={2} maxLength={80} value={displayName} onChange={(event) => setDisplayName(event.target.value)} className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 outline-none focus:border-brand-accent dark:border-white/15 dark:bg-white/5" />
              </div>
              <div>
                <label htmlFor="profile-photo" className="mb-2 flex items-center gap-2 text-sm font-medium"><Camera className="h-4 w-4" /> Profile picture URL</label>
                <input id="profile-photo" type="url" value={photoURL} onChange={(event) => setPhotoURL(event.target.value)} placeholder="https://example.com/your-photo.jpg" className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 outline-none focus:border-brand-accent dark:border-white/15 dark:bg-white/5" />
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Use a public image URL. Leave blank to use the default avatar.</p>
              </div>
              {error && <p role="alert" className="text-sm text-red-600 dark:text-red-300">{error}</p>}
              <div className="flex flex-col-reverse gap-3 sm:flex-row">
                <button type="button" onClick={() => { setIsEditing(false); setDisplayName(accountName); setPhotoURL(user.photoURL ?? ''); setError(''); }} disabled={busy !== null} className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold dark:border-white/20">Cancel</button>
                <button type="submit" disabled={busy !== null} className="rounded-xl bg-brand-dark px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-accent disabled:opacity-50 dark:bg-white dark:text-brand-dark dark:hover:bg-blue-200">
                  {busy === 'save' ? 'Saving...' : 'Save changes'}
                </button>
              </div>
            </form>
          )}

          <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-9">
            <div>
              <p className="text-sm font-semibold">Account details</p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Email: {user.email || 'Not available'}</p>
              {message && <p role="status" className="mt-3 text-sm text-emerald-700 dark:text-emerald-300">{message}</p>}
              {error && !isEditing && <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-300">{error}</p>}
            </div>
            <button type="button" onClick={signOut} disabled={busy !== null} className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-300 px-5 py-3 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-50 dark:border-red-300/30 dark:text-red-300 dark:hover:bg-red-300/10">
              <LogOut className="h-4 w-4" /> {busy === 'logout' ? 'Signing out...' : 'Log out'}
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};

export default ProfilePage;
