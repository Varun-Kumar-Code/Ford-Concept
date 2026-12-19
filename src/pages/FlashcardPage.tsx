import React, { useState } from 'react';
import { AlertTriangle, ArrowRight, ShieldCheck, Sparkles, Wrench } from 'lucide-react';

type Powertrain = 'electric' | 'petrol' | 'diesel';
type Transmission = 'automatic' | 'manual';

type TroubleshootingStep = {
  title: string;
  illustrationDescription: string;
  procedure: string[];
  expectedResult: string;
  ifNotResolved: string;
  imageDataUrl?: string;
  imageError?: string;
};

type TroubleshootingResult = {
  summary: string;
  safetyNote: string;
  steps: TroubleshootingStep[];
};

const isTroubleshootingResult = (value: unknown): value is TroubleshootingResult => {
  if (typeof value !== 'object' || value === null) return false;
  const result = value as Record<string, unknown>;
  if (typeof result.summary !== 'string' || typeof result.safetyNote !== 'string' || !Array.isArray(result.steps)) {
    return false;
  }

  return result.steps.every((step: unknown) => {
    if (typeof step !== 'object' || step === null) return false;
    const item = step as Record<string, unknown>;
    return typeof item.title === 'string'
      && typeof item.illustrationDescription === 'string'
      && Array.isArray(item.procedure)
      && item.procedure.every((instruction: unknown) => typeof instruction === 'string')
      && typeof item.expectedResult === 'string'
      && typeof item.ifNotResolved === 'string'
      && (item.imageDataUrl === undefined || typeof item.imageDataUrl === 'string')
      && (item.imageError === undefined || typeof item.imageError === 'string');
  });
};

const formFieldClass = 'mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-brand-dark outline-none transition focus:border-blue-500 dark:border-white/15 dark:bg-slate-900 dark:text-white';

const FlashcardPage: React.FC = () => {
  const [vehicleName, setVehicleName] = useState('');
  const [powertrain, setPowertrain] = useState<Powertrain>('electric');
  const [transmission, setTransmission] = useState<Transmission>('automatic');
  const [problem, setProblem] = useState('');
  const [result, setResult] = useState<TroubleshootingResult | null>(null);
  const [flippedSteps, setFlippedSteps] = useState<Record<number, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const reportedProblem = problem.trim();
    if (reportedProblem.length < 8 || isSubmitting) return;

    setIsSubmitting(true);
    setErrorMessage('');
    setResult(null);
    setFlippedSteps({});

    try {
      const response = await fetch('/api/troubleshoot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problem: reportedProblem,
          vehicleName: vehicleName.trim(),
          powertrain,
          transmission,
        }),
      });

      let payload: unknown;
      try {
        payload = await response.json();
      } catch {
        throw new Error('The assistant returned an invalid response. Please try again.');
      }

      if (!response.ok) {
        const apiError = typeof payload === 'object' && payload !== null
          ? (payload as Record<string, unknown>).error
          : undefined;
        throw new Error(typeof apiError === 'string' ? apiError : 'The assistant could not create a troubleshooting plan. Please try again.');
      }
      if (!isTroubleshootingResult(payload)) {
        throw new Error('The assistant returned an incomplete troubleshooting plan. Please try again.');
      }

      setResult(payload);
    } catch (requestError) {
      setErrorMessage(requestError instanceof Error ? requestError.message : 'The assistant could not create a troubleshooting plan. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleStep = (index: number) => {
    setFlippedSteps((current) => ({ ...current, [index]: !current[index] }));
  };

  return (
    <main className="min-h-screen bg-brand-light pt-24 text-brand-dark transition-colors duration-500 dark:bg-brand-dark dark:text-white">
      <section className="relative isolate overflow-hidden bg-slate-950 text-white">
        <img src='https://www.kenganleyfordparma.com/static/dealer-16809/Ford_Service_4953_RET.jpg' alt="Ford Mustang Mach-E" className="absolute inset-0 -z-20 h-full w-full object-cover object-center" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-200/5 via-slate-950 to-slate-950" />
        <div className="mx-auto max-w-7xl px-6 py-20 md:px-12 md:py-28">
          <div className="max-w-3xl">
            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-300/20 bg-blue-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-blue-200">
              <Sparkles className="h-4 w-4" /> AI guided troubleshooting
            </p>
            <h1 className="text-5xl font-bold tracking-tight md:text-7xl">A clearer next step.</h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-300">
              Describe what your Ford is doing. Get a few careful checks as visual flashcards, tailored to its powertrain and transmission.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:px-12 lg:grid-cols-[0.85fr_1.15fr] lg:py-20">
        <div>
          <div className="mb-6 flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-400/10 dark:text-blue-300">
              <Wrench className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-700 dark:text-blue-300">Start with the symptoms</p>
              <h2 className="mt-1 text-2xl font-bold">Tell us what happened</h2>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/[0.04] md:p-8">
            <div>
              <label htmlFor="vehicle-name" className="text-sm font-semibold">Ford model and year <span className="font-normal text-slate-500">(optional)</span></label>
              <input
                id="vehicle-name"
                value={vehicleName}
                onChange={(event) => setVehicleName(event.target.value)}
                maxLength={120}
                placeholder="e.g. Mustang Mach-E, 2024"
                className={formFieldClass}
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="vehicle-powertrain" className="text-sm font-semibold">Powertrain</label>
                <select
                  id="vehicle-powertrain"
                  value={powertrain}
                  onChange={(event) => {
                    const value = event.target.value;
                    if (value === 'electric' || value === 'petrol' || value === 'diesel') setPowertrain(value);
                  }}
                  className={formFieldClass}
                >
                  <option value="electric">Electric (EV)</option>
                  <option value="petrol">Petrol</option>
                  <option value="diesel">Diesel</option>
                </select>
              </div>
              <div>
                <label htmlFor="vehicle-transmission" className="text-sm font-semibold">Transmission</label>
                <select
                  id="vehicle-transmission"
                  value={transmission}
                  onChange={(event) => {
                    const value = event.target.value;
                    if (value === 'automatic' || value === 'manual') setTransmission(value);
                  }}
                  className={formFieldClass}
                >
                  <option value="automatic">Automatic</option>
                  <option value="manual">Manual</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="vehicle-problem" className="text-sm font-semibold">Describe the problem</label>
              <textarea
                id="vehicle-problem"
                value={problem}
                onChange={(event) => setProblem(event.target.value)}
                minLength={8}
                maxLength={1000}
                rows={5}
                required
                placeholder="What are you noticing? When did it start? Include any dashboard message."
                className={`${formFieldClass} resize-y`}
              />
              <p className="mt-2 text-right text-xs text-slate-500 dark:text-slate-400">{problem.length}/1000</p>
            </div>

            <button
              type="submit"
              disabled={problem.trim().length < 8 || isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3.5 font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              {isSubmitting ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Creating your flashcards…
                </>
              ) : (
                <>
                  Get troubleshooting steps <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
            {errorMessage && <p role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-400/30 dark:bg-red-950/30 dark:text-red-200">{errorMessage}</p>}
          </form>

          <div className="mt-5 flex gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm leading-relaxed text-emerald-950 dark:border-emerald-400/20 dark:bg-emerald-950/20 dark:text-emerald-100">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" />
            <p>For low-risk checks only. AI images are illustrative, not repair instructions. Follow your owner&apos;s manual; never work under a vehicle or on brakes, steering, fuel, airbags, hot components, or high-voltage parts.</p>
          </div>
        </div>

        <div>
          {!result && !isSubmitting && (
            <div className="flex h-full min-h-[420px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-8 py-12 text-center dark:border-white/15 dark:bg-white/[0.02]">
              <span className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-blue-700 dark:bg-blue-400/10 dark:text-blue-300">
                <Wrench className="h-7 w-7" />
              </span>
              <h2 className="text-2xl font-bold">Your steps will appear here</h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-300">Submit a symptom to create up to three flashcards. Select a card to flip between its illustration and safe check procedure.</p>
            </div>
          )}

          {isSubmitting && (
            <div role="status" className="flex h-full min-h-[420px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 px-8 py-12 text-center dark:border-white/10 dark:bg-white/[0.02]">
              <Sparkles className="mb-5 h-10 w-10 animate-pulse text-blue-600 dark:text-blue-300" />
              <h2 className="text-2xl font-bold">Building your guide</h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-300">Gemini is preparing safe checks and generating step illustrations. This may take a little while.</p>
            </div>
          )}

          {result && (
            <section id="troubleshooting-results" aria-live="polite">
              <div className="mb-6 rounded-2xl border border-blue-200 bg-blue-50 p-5 dark:border-blue-400/20 dark:bg-blue-950/30">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-800 dark:text-blue-200">Your guide</p>
                <h2 className="mt-2 text-xl font-bold">{result.summary}</h2>
                <p className="mt-3 flex gap-2 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-300" />
                  {result.safetyNote}
                </p>
              </div>

              {result.steps.length > 0 ? (
                <>
                  <p className="mb-4 text-sm text-slate-600 dark:text-slate-300">Tap or press a flashcard to reveal its check and procedure.</p>
                  <div className="grid gap-5 sm:grid-cols-2">
                    {result.steps.map((step, index) => {
                      const isFlipped = Boolean(flippedSteps[index]);
                      return (
                        <div key={`${step.title}-${index}`} className="[perspective:1200px]">
                          <button
                            type="button"
                            onClick={() => toggleStep(index)}
                            aria-pressed={isFlipped}
                            aria-label={isFlipped ? `Show illustration for step ${index + 1}` : `Reveal procedure for step ${index + 1}`}
                            className={`relative h-[440px] w-full appearance-none text-left transition-transform duration-700 motion-reduce:transition-none [transform-style:preserve-3d] ${isFlipped ? '[transform:rotateY(180deg)]' : ''}`}
                          >
                            <span aria-hidden={isFlipped} className="absolute inset-0 flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm [backface-visibility:hidden] dark:border-white/10 dark:bg-slate-900">
                              <span className="relative flex h-64 items-center justify-center overflow-hidden bg-slate-100 dark:bg-slate-800">
                                {step.imageDataUrl ? (
                                  <img src={step.imageDataUrl} alt={`AI-generated illustration for ${step.title}`} className="h-full w-full object-cover" />
                                ) : (
                                  <span className="flex flex-col items-center gap-2 px-5 text-center text-sm text-slate-500 dark:text-slate-300">
                                    <Wrench className="h-8 w-8" />
                                    {step.imageError ?? 'Illustration unavailable'}
                                  </span>
                                )}
                                <span className="absolute left-4 top-4 rounded-full bg-slate-950/75 px-3 py-1 text-xs font-semibold text-white">Step {index + 1}</span>
                              </span>
                              <span className="flex flex-1 flex-col justify-center p-5">
                                <span className="text-lg font-bold">{step.title}</span>
                                <span className="mt-2 text-sm text-blue-700 dark:text-blue-300">Tap to reveal the test and procedure</span>
                              </span>
                            </span>

                            <span aria-hidden={!isFlipped} className="absolute inset-0 flex flex-col overflow-y-auto rounded-2xl border border-blue-200 bg-white p-5 shadow-sm [backface-visibility:hidden] [transform:rotateY(180deg)] dark:border-blue-400/20 dark:bg-slate-900">
                              <span className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700 dark:text-blue-300">Step {index + 1} · Test &amp; procedure</span>
                              <span className="mt-2 text-lg font-bold">{step.title}</span>
                              <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                                {step.procedure.map((instruction, instructionIndex) => <li key={instructionIndex}>{instruction}</li>)}
                              </ol>
                              <span className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm leading-relaxed text-emerald-950 dark:bg-emerald-950/30 dark:text-emerald-100">
                                <strong>What to look for:</strong> {step.expectedResult}
                              </span>
                              <span className="mt-3 rounded-xl bg-slate-100 p-3 text-sm leading-relaxed text-slate-700 dark:bg-white/5 dark:text-slate-200">
                                <strong>If it continues:</strong> {step.ifNotResolved}
                              </span>
                              <span className="mt-auto pt-4 text-xs text-blue-700 dark:text-blue-300">Tap to return to the illustration</span>
                            </span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : (
                <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950 dark:border-amber-400/20 dark:bg-amber-950/20 dark:text-amber-100">
                  <AlertTriangle className="mb-2 h-5 w-5" />
                  No safe at-home flashcards are available for this issue. Follow the guidance above and contact a qualified technician.
                </div>
              )}
            </section>
          )}
        </div>
      </section>
    </main>
  );
};

export default FlashcardPage;
