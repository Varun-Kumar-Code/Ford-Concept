import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const AuthLoading: React.FC = () => (
  <main className="flex min-h-[65vh] items-center justify-center px-6 pt-24 text-brand-dark dark:text-white">
    <p role="status" className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-current border-r-transparent" />
      Checking your account...
    </p>
  </main>
);

export const RequireAuth: React.FC<React.PropsWithChildren> = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <AuthLoading />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return <>{children}</>;
};

export const GuestOnly: React.FC<React.PropsWithChildren> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return <AuthLoading />;
  if (user) return <Navigate to="/profile" replace />;
  return <>{children}</>;
};
