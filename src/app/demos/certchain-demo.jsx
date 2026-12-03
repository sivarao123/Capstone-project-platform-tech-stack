'use client';

import { useState } from 'react';
import { BadgeCheck, FileBadge, Fingerprint, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const issuedCredential = {
  id: 'CERT-SAMPLE-1042',
  holder: 'Avery Example',
  qualification: 'BSc in Information Systems',
  issuer: 'Cedarbridge Institute',
  issuedOn: '2026-06-12',
};

const samples = [
  {
    key: 'original',
    label: 'Original credential',
    description: 'The issued academic record',
    credential: issuedCredential,
  },
  {
    key: 'tampered',
    label: 'Tampered credential',
    description: 'The same ID with an edited qualification',
    credential: { ...issuedCredential, qualification: 'MSc in Information Systems' },
  },
  {
    key: 'unregistered',
    label: 'Unregistered credential',
    description: 'A new ID outside the sample registry',
    credential: { ...issuedCredential, id: 'CERT-SAMPLE-9920' },
  },
];

// The fictional registry stores the fingerprint of the original credential.
const registeredFingerprint = 'b3775b02a6f644e4927f685ddf4ebe175c5f0ca00dc1cae58f1b89a6981bc4b1';

const resultViews = {
  idle: {
    icon: Fingerprint,
    title: 'Ready to verify',
    message: 'Select Verify credential to compare this sample with the registry.',
    className: 'border-stone-200 bg-stone-50 text-stone-800',
  },
  checking: {
    icon: Fingerprint,
    title: 'Verifying credential',
    message: 'Calculating the fingerprint and checking the registry.',
    className: 'border-stone-200 bg-stone-50 text-stone-800',
  },
  verified: {
    icon: BadgeCheck,
    title: 'Credential verified',
    message: 'The registry contains this credential ID, and the fingerprints match.',
    className: 'border-emerald-200 bg-emerald-50 text-emerald-950',
  },
  tampered: {
    icon: ShieldAlert,
    title: 'Fingerprint mismatch',
    message: 'The credential ID is registered. The edited qualification produces a different fingerprint.',
    className: 'border-orange-200 bg-orange-50 text-orange-950',
  },
  unregistered: {
    icon: ShieldAlert,
    title: 'Credential ID not found',
    message: 'This sample ID has no entry in the registry.',
    className: 'border-stone-300 bg-stone-100 text-stone-950',
  },
  unavailable: {
    icon: ShieldAlert,
    title: 'Verification unavailable',
    message: 'Open the demo over HTTPS or on localhost to use browser-based verification.',
    className: 'border-orange-200 bg-orange-50 text-orange-950',
  },
  failed: {
    icon: ShieldAlert,
    title: 'Verification failed',
    message: 'The browser could not calculate a fingerprint. Try verifying again.',
    className: 'border-orange-200 bg-orange-50 text-orange-950',
  },
};

export default function CertChainDemo() {
  const [sample, setSample] = useState(samples[0]);
  const [verification, setVerification] = useState({ status: 'idle' });

  const { credential } = sample;
  const isChecking = verification.status === 'checking';
  const result = resultViews[verification.status];
  const ResultIcon = result.icon;
  const credentialFields = [
    ['Credential ID', credential.id],
    ['Recipient', credential.holder],
    ['Qualification', credential.qualification],
    ['Issuer', credential.issuer],
    ['Date issued', credential.issuedOn],
  ];

  function selectSample(nextSample) {
    setSample(nextSample);
    setVerification({ status: 'idle' });
  }

  async function verifyCredential() {
    if (!window.crypto?.subtle) {
      setVerification({ status: 'unavailable' });
      return;
    }

    setVerification({ status: 'checking' });

    try {
      const serializedCredential = JSON.stringify(credentialFields.map(([, value]) => value));
      const data = new TextEncoder().encode(serializedCredential);
      const digest = await window.crypto.subtle.digest('SHA-256', data);
      const actual = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
      const registered = credential.id === issuedCredential.id ? registeredFingerprint : null;

      let status = 'unregistered';
      if (registered) {
        status = actual === registered ? 'verified' : 'tampered';
      }

      setVerification({ status, actual, registered });
    } catch {
      setVerification({ status: 'failed' });
    }
  }

  return (
    <div className="space-y-5">
      <fieldset className="space-y-3" disabled={isChecking}>
        <legend className="text-sm font-semibold text-stone-950">Choose a sample credential</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {samples.map((option) => (
            <button
              key={option.key}
              type="button"
              aria-pressed={sample.key === option.key}
              onClick={() => selectSample(option)}
              className={cn(
                'flex min-h-20 flex-col items-start justify-center gap-1 rounded-2xl border px-4 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70',
                sample.key === option.key
                  ? 'border-orange-300 bg-orange-50 text-orange-950'
                  : 'border-stone-200 bg-white text-stone-950 hover:border-stone-400',
              )}
            >
              <span className="text-sm font-semibold">{option.label}</span>
              <span className="text-xs leading-snug text-stone-600">{option.description}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <section aria-labelledby="certchain-credential-heading" className="rounded-3xl border border-stone-200 bg-white p-5 sm:p-7">
          <div className="mb-4 flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-orange-50 text-orange-800">
              <FileBadge className="size-5" aria-hidden="true" />
            </span>
            <h2 id="certchain-credential-heading" className="font-heading text-2xl text-stone-950">Credential details</h2>
          </div>

          <dl className="divide-y divide-stone-100 border-y border-stone-100 text-sm">
            {credentialFields.map(([label, value]) => (
              <div key={label} className="grid gap-0.5 py-2.5 sm:grid-cols-[7rem_1fr] sm:gap-3">
                <dt className="text-stone-600">{label}</dt>
                <dd className="break-words font-medium tabular-nums text-stone-950">{value}</dd>
              </div>
            ))}
          </dl>

          <Button
            type="button"
            onClick={verifyCredential}
            isLoading={isChecking}
            className="mt-5 w-full sm:w-auto"
          >
            {isChecking ? 'Verifying…' : 'Verify credential'}
          </Button>
        </section>

        <section aria-labelledby="certchain-result-heading" className="rounded-3xl border border-stone-200 bg-white p-5 sm:p-7">
          <h2 id="certchain-result-heading" className="mb-4 font-heading text-2xl text-stone-950">
            Verification result
          </h2>

          <div role="status" className={cn('flex items-start gap-3 rounded-2xl border p-4', result.className)}>
            <ResultIcon className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <h3 className="font-semibold">{result.title}</h3>
              <p className="mt-1 text-sm leading-relaxed">{result.message}</p>
            </div>
          </div>

          {verification.actual && (
            <dl className="mt-5 space-y-3">
              <div>
                <dt className="mb-1 text-xs font-semibold text-stone-700">Calculated SHA-256 fingerprint</dt>
                <dd>
                  <code className="block break-all rounded-lg bg-stone-100 px-3 py-2 text-xs text-stone-950">
                    {verification.actual}
                  </code>
                </dd>
              </div>
              <div>
                <dt className="mb-1 text-xs font-semibold text-stone-700">Registered SHA-256 fingerprint</dt>
                <dd>
                  {verification.registered ? (
                    <code className="block break-all rounded-lg bg-stone-100 px-3 py-2 text-xs text-stone-950">
                      {verification.registered}
                    </code>
                  ) : (
                    <p className="text-sm text-stone-600">No entry for this credential ID</p>
                  )}
                </dd>
              </div>
            </dl>
          )}

          <p className="mt-5 border-t border-stone-100 pt-3 text-xs leading-relaxed text-stone-600">
            This demo uses a fictional registry and runs entirely in your browser.
          </p>
        </section>
      </div>
    </div>
  );
}
