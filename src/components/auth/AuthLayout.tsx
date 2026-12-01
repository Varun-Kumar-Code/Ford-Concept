import React from 'react';

type AuthLayoutProps = React.PropsWithChildren<{
  eyebrow: string;
  title: string;
  description: string;
}>;

const AuthLayout: React.FC<AuthLayoutProps> = ({ eyebrow, title, description, children }) => (
  <main className="min-h-[70vh] bg-brand-light px-6 pb-20 pt-32 text-brand-dark transition-colors dark:bg-brand-dark dark:text-white">
    <section className="mx-auto max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-900/5 dark:border-white/10 dark:bg-slate-900/70 dark:shadow-black/20">
      <header className="border-b border-slate-200 px-7 py-8 dark:border-white/10 sm:px-9">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-brand-accent dark:text-blue-400">{eyebrow}</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{description}</p>
      </header>
      <div className="space-y-5 px-7 py-8 sm:px-9">{children}</div>
    </section>
  </main>
);

export default AuthLayout;
