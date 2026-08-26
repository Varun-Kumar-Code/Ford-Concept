import React from 'react';

type State = { error: Error | null };

export default class AppErrorBoundary extends React.Component<React.PropsWithChildren, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-center text-white">
        <section className="max-w-lg border border-white/10 bg-white/5 p-10">
          <p className="text-xs uppercase tracking-[0.25em] text-blue-300">Ford Vehicle Experience</p>
          <h1 className="mt-4 text-3xl font-bold">This experience could not load.</h1>
          <p className="mt-4 text-slate-300">Refresh the page to try again. If the problem continues, check the browser console for the error details.</p>
          <button type="button" onClick={() => window.location.reload()} className="mt-7 bg-white px-6 py-3 text-sm font-semibold text-slate-950">Refresh experience</button>
        </section>
      </main>
    );
  }
}