'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BarChart3, CheckCircle2, ReceiptText } from 'lucide-react';

const candidates = [
  {
    id: 'avery',
    name: 'Avery Rowan',
    initials: 'AR',
    platform: 'Extended library hours and quiet study spaces',
    sampleVotes: 48,
  },
  {
    id: 'nia',
    name: 'Nia Calder',
    initials: 'NC',
    platform: 'More funding for student clubs and events',
    sampleVotes: 37,
  },
  {
    id: 'jordan',
    name: 'Jordan Vale',
    initials: 'JV',
    platform: 'A more accessible campus and better evening transport',
    sampleVotes: 29,
  },
];

const steps = [
  { id: 'ballot', label: 'Ballot' },
  { id: 'review', label: 'Review' },
  { id: 'receipt', label: 'Receipt' },
];

const primaryButton =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-orange-800 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-orange-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-800 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-600';

export default function SecureVoteDemo() {
  const [step, setStep] = useState('ballot');
  const [selectedId, setSelectedId] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const headingRef = useRef(null);
  const previousStep = useRef(step);

  useEffect(() => {
    if (previousStep.current !== step) {
      headingRef.current?.focus();
      previousStep.current = step;
    }
  }, [step]);

  const selectedCandidate = candidates.find((candidate) => candidate.id === selectedId);
  const tally = candidates.map((candidate) => ({
    ...candidate,
    votes: candidate.sampleVotes + Number(receipt?.candidateId === candidate.id),
  }));
  const total = tally.reduce((sum, candidate) => sum + candidate.votes, 0);
  const currentStep = steps.findIndex((item) => item.id === step);

  function submitBallot() {
    if (!selectedCandidate || receipt) return;

    const bytes = crypto.getRandomValues(new Uint8Array(5));
    const reference = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('').toUpperCase();
    setReceipt({ candidateId: selectedCandidate.id, reference: `SV-${reference}` });
    setStep('receipt');
  }

  return (
    <div className="space-y-5">
      <p className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-stone-800">
        <strong className="font-semibold text-orange-900">Practice ballot.</strong> Candidates and votes are fictional. This page demonstrates the voting workflow.
      </p>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <section aria-labelledby="securevote-step-title" className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7">
          <ol aria-label="Voting steps" className="mb-6 grid grid-cols-3 gap-2 text-center text-xs font-semibold sm:gap-3 sm:text-sm">
            {steps.map((item, index) => (
              <li
                key={item.id}
                aria-current={step === item.id ? 'step' : undefined}
                className={`rounded-lg border px-2 py-2.5 ${step === item.id ? 'border-orange-300 bg-orange-100 text-orange-950' : 'border-stone-200 bg-stone-50 text-stone-600'}`}
              >
                <span className="inline-flex items-center gap-1.5">
                  {index < currentStep && <CheckCircle2 className="size-3.5" aria-hidden="true" />}
                  {item.label}
                </span>
              </li>
            ))}
          </ol>

          <h2 id="securevote-step-title" ref={headingRef} tabIndex={-1} className="font-heading text-3xl leading-tight text-stone-950">
            {step === 'ballot' && 'Student council ballot'}
            {step === 'review' && 'Review your ballot'}
            {step === 'receipt' && 'Demo ballot submitted'}
          </h2>

          {step === 'ballot' && (
            <>
              <p className="mt-2 text-sm text-stone-600">Choose one candidate for student representative.</p>
              <fieldset className="mt-5 space-y-3">
                <legend className="sr-only">Candidates for student representative</legend>
                {candidates.map((candidate) => (
                  <label
                    key={candidate.id}
                    className={`flex min-h-16 cursor-pointer items-center gap-3 rounded-xl border p-3 transition-colors sm:gap-4 ${selectedId === candidate.id ? 'border-orange-500 bg-orange-50' : 'border-stone-200 hover:border-stone-400'}`}
                  >
                    <input
                      type="radio"
                      name="securevote-candidate"
                      value={candidate.id}
                      checked={selectedId === candidate.id}
                      onChange={() => setSelectedId(candidate.id)}
                      className="size-4 shrink-0 cursor-pointer accent-orange-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-800"
                    />
                    <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-stone-100 text-xs font-bold text-stone-700">
                      {candidate.initials}
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-stone-950">{candidate.name}</span>
                      <span className="block text-xs leading-relaxed text-stone-600 sm:text-sm">{candidate.platform}</span>
                    </span>
                  </label>
                ))}
              </fieldset>
              <button type="button" disabled={!selectedCandidate} className={`mt-5 ${primaryButton}`} onClick={() => setStep('review')}>
                Review ballot <ArrowRight className="size-4" aria-hidden="true" />
              </button>
            </>
          )}

          {step === 'review' && selectedCandidate && (
            <>
              <p className="mt-2 text-sm text-stone-600">Check your choice before submitting the practice ballot.</p>
              <div className="mt-5 rounded-xl border border-orange-200 bg-orange-50 p-4">
                <p className="text-xs font-semibold text-orange-900">Your selection</p>
                <p className="mt-1 text-lg font-semibold text-stone-950">{selectedCandidate.name}</p>
                <p className="text-sm text-stone-600">{selectedCandidate.platform}</p>
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                <button type="button" onClick={() => setStep('ballot')} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-stone-300 px-4 py-2.5 text-sm font-semibold text-stone-700 transition-colors hover:bg-stone-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-800">
                  <ArrowLeft className="size-4" aria-hidden="true" /> Change selection
                </button>
                <button type="button" onClick={submitBallot} className={primaryButton}>
                  Submit demo ballot <CheckCircle2 className="size-4" aria-hidden="true" />
                </button>
              </div>
            </>
          )}

          {receipt && (
            <>
              <p className="mt-2 text-sm text-stone-600">Your practice vote is included in the simulated tally.</p>
              <div className="mt-5 flex items-start gap-3 rounded-xl border border-stone-200 bg-stone-50 p-4">
                <ReceiptText className="mt-0.5 size-5 shrink-0 text-orange-800" aria-hidden="true" />
                <dl>
                  <dt className="text-xs font-semibold text-stone-700">Sample receipt</dt>
                  <dd className="mt-1 break-all font-mono text-base font-semibold tracking-wide text-stone-950">{receipt.reference}</dd>
                </dl>
              </div>
              <p className="mt-4 text-sm text-stone-600">One ballot can be submitted per page load.</p>
            </>
          )}
        </section>

        <aside aria-labelledby="securevote-tally-title" className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-800">
              <BarChart3 className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="securevote-tally-title" className="font-heading text-2xl leading-tight text-stone-950">Simulated results</h2>
              <p role="status" className="mt-0.5 text-sm text-stone-600">{total} sample ballots</p>
            </div>
          </div>
          <ul className="mt-5 space-y-4">
            {tally.map((candidate) => {
              const percentage = (candidate.votes / total) * 100;
              return (
                <li key={candidate.id}>
                  <div className="mb-1.5 flex justify-between gap-2 text-sm">
                    <span className="font-semibold text-stone-800">{candidate.name}</span>
                    <span className="text-right tabular-nums text-stone-600">{candidate.votes} votes</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-stone-100" aria-hidden="true">
                    <div className="h-full rounded-full bg-orange-700" style={{ width: `${percentage}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="mt-6 border-t border-stone-200 pt-4">
            <h3 className="text-sm font-semibold text-stone-900">Simulated integrity</h3>
            <p className="mt-1 text-sm text-stone-600">The sample receipt confirms submission in this tab. The results show aggregate counts.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
