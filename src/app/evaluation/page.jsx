'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/context/toast-context';
import { AlertCircle, CheckCircle2, ClipboardCheck, Clock, Lock, Save } from 'lucide-react';
import { cn, formatDate } from '@/lib/utils';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
} from 'recharts';

const EXAMINER_DEFAULTS = [
  {
    tech: 24, problem: 14.5, innov: 14, doc: 14.5, pres: 14, outcome: 14.5,
    comments: 'Exceptional system architecture and solid delivery.',
  },
  {
    tech: 23.5, problem: 14, innov: 14.5, doc: 14, pres: 14.5, outcome: 14,
    comments: 'High practical utility. Clean implementation and solid defense.',
  },
  {
    tech: 23, problem: 14.5, innov: 13.5, doc: 14.5, pres: 14, outcome: 14,
    comments: 'Clean code and modular architecture. Deployment verified.',
  },
];

const EXAMINERS = [
  { id: 'usr_examiner_1', name: 'Prof. Sarah Jenkins', dept: 'Information Technology', title: 'Lead Technical Evaluator', email: 'examiner@capstonehub.test' },
  { id: 'usr_examiner_2', name: 'Dr. Vivek Sharma', dept: 'Computer Science & Engineering', title: 'External Assessment Chair', email: 'examiner2@capstonehub.test' },
  { id: 'usr_examiner_3', name: 'Prof. Claire Dubois', dept: 'Software Engineering', title: 'Industry Liaison Member', email: 'examiner3@capstonehub.test' },
];

const CRITERIA = [
  { key: 'tech', field: 'technicalImplementationScore', label: 'Technical implementation', axis: 'Technical', max: 25 },
  { key: 'problem', field: 'problemUnderstandingScore', label: 'Problem understanding', axis: 'Problem', max: 15 },
  { key: 'innov', field: 'innovationScore', label: 'Innovation and novelty', axis: 'Innovation', max: 15 },
  { key: 'doc', field: 'documentationScore', label: 'Documentation and schema', axis: 'Documentation', max: 15 },
  { key: 'pres', field: 'presentationScore', label: 'Presentation and viva', axis: 'Presentation', max: 15 },
  { key: 'outcome', field: 'projectOutcomeScore', label: 'Project deliverable', axis: 'Outcome', max: 15 },
];

function examinerIndex({ id, email, name }) {
  return EXAMINERS.findIndex((examiner) =>
    examiner.id === id ||
    examiner.email.toLowerCase() === email?.toLowerCase() ||
    examiner.name.toLowerCase() === name?.toLowerCase()
  );
}

export default function EvaluationPage() {
  const { toast } = useToast();
  const searchParams = useSearchParams();

  const [currentUser, setCurrentUser] = useState(null);
  const [isLoadingUser, setIsLoadingUser] = useState(true);
  const [projects, setProjects] = useState(null);
  const [selectedProjectId, setSelectedProjectId] = useState(searchParams.get('projectId') || '');
  const [results, setResults] = useState(null);
  const [viewingIndex, setViewingIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [draft, setDraft] = useState({});

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/auth/session', { signal: controller.signal })
      .then((response) => response.json())
      .then(({ user }) => {
        setCurrentUser(user);
        if (user?.role === 'EXAMINER') {
          setViewingIndex(Math.max(0, examinerIndex(user)));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!controller.signal.aborted) setIsLoadingUser(false);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/projects', { signal: controller.signal })
      .then((response) => response.json())
      .then(({ projects: availableProjects = [] }) => {
        setProjects(availableProjects);
        setSelectedProjectId((current) => {
          if (availableProjects.some((project) => project.id === current)) return current;
          const preferred = availableProjects.find((project) => project.id === 'smart-campus-nav');
          return preferred?.id || availableProjects[0]?.id || '';
        });
      })
      .catch(() => {
        if (!controller.signal.aborted) setProjects([]);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!selectedProjectId) return;
    const controller = new AbortController();

    fetch(`/api/evaluations?projectId=${encodeURIComponent(selectedProjectId)}`, { signal: controller.signal })
      .then(async (response) => {
        const { evaluations } = await response.json();
        if (!response.ok || !evaluations) throw new Error('Could not load evaluations.');

        const entries = {};
        for (const evaluation of evaluations) {
          const index = examinerIndex({ ...evaluation.examiner, id: evaluation.examinerId });
          if (index >= 0) entries[index] = evaluation;
        }
        if (!controller.signal.aborted) setResults({ projectId: selectedProjectId, entries });
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setResults({ projectId: selectedProjectId, entries: {}, error: 'Could not load evaluations for this project.' });
        }
      });

    return () => controller.abort();
  }, [selectedProjectId]);

  const activeResults = results?.projectId === selectedProjectId ? results : null;
  const evaluations = activeResults?.entries ?? {};
  const isLoadingEvals = Boolean(selectedProjectId) && !activeResults;
  const savedEvaluation = evaluations[viewingIndex];
  const defaults = EXAMINER_DEFAULTS[viewingIndex];
  const scores = Object.fromEntries(CRITERIA.map(({ key, field }) => [key, draft[key] ?? savedEvaluation?.[field] ?? defaults[key]]));
  const comments = draft.comments ?? savedEvaluation?.comments ?? defaults.comments;
  const totalScore = Number(CRITERIA.reduce((total, { key }) => total + (Number(scores[key]) || 0), 0).toFixed(1));
  const changed = Object.hasOwn(draft, 'comments') && comments.trim() !== (savedEvaluation?.comments ?? defaults.comments).trim()
    || CRITERIA.some(({ key, field }) => Number(scores[key]) !== Number(savedEvaluation?.[field] ?? defaults[key]));
  const radarData = CRITERIA.map(({ key, axis, max }) => ({
    subject: axis,
    percentage: ((Number(scores[key]) || 0) / max) * 100,
  }));

  const isAdmin = currentUser?.role === 'ADMIN';
  const isExaminer = currentUser?.role === 'EXAMINER';
  const ownExaminerIndex = isExaminer ? Math.max(0, examinerIndex(currentUser)) : null;
  const canEdit = isAdmin || ownExaminerIndex === viewingIndex;
  const readOnly = !canEdit || isSubmitting || isLoadingEvals || Boolean(activeResults?.error) || !selectedProjectId;
  const activeExaminer = EXAMINERS[viewingIndex];
  const lastSubmittedAt = savedEvaluation?.submittedAt || savedEvaluation?.updatedAt;
  const grade = totalScore >= 85 ? 'Distinction (A+)' : totalScore >= 70 ? 'Merit (A)' : 'Pass';

  function handleProjectChange(event) {
    setSelectedProjectId(event.target.value);
    setDraft({});
  }

  function handleExaminerChange(index) {
    if (index === viewingIndex) return;
    setViewingIndex(index);
    setDraft({});
  }

  function updateScore(key, max, value) {
    if (readOnly) return;
    const next = value === '' ? '' : Math.min(max, Math.max(0, Number(value)));
    if (typeof next === 'number' && !Number.isFinite(next)) return;
    setDraft((state) => ({ ...state, [key]: next }));
  }

  async function handleSubmitEvaluation(event) {
    event.preventDefault();
    if (readOnly) return;

    setIsSubmitting(true);
    try {
      const payload = {
        projectId: selectedProjectId,
        examinerEmail: activeExaminer.email,
        examinerId: activeExaminer.id,
        ...Object.fromEntries(CRITERIA.map(({ key, field }) => [field, Number(scores[key]) || 0])),
        comments,
      };
      const response = await fetch('/api/evaluations/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const { evaluation, error, message } = await response.json();
      if (!response.ok) throw new Error(error || 'Failed to submit evaluation.');

      if (evaluation) {
        setResults((state) => ({ ...state, entries: { ...state.entries, [viewingIndex]: evaluation } }));
        setDraft({});
      }
      toast(message || 'Evaluation saved.', 'success');
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-7 px-4 py-7 sm:px-6 lg:px-8 lg:py-9">
      <section className="relative isolate overflow-hidden rounded-3xl bg-stone-950 px-6 py-8 text-white sm:px-9 sm:py-10 lg:px-12">
        <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-40 size-96 rounded-full border border-white/10" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-40 size-[29rem] rounded-full border border-white/10" />
        <div className="relative grid gap-7 lg:grid-cols-[1fr_minmax(16rem,22rem)] lg:items-end">
          <div>
            <span className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-orange-200">
              <ClipboardCheck className="size-4" aria-hidden="true" /> Evaluation
            </span>
            <h1 className="text-balance font-heading text-3xl leading-tight sm:text-4xl lg:text-5xl">Multi-Examiner Evaluation</h1>
            <p className="mt-3 max-w-xl text-pretty text-sm leading-relaxed text-orange-50/85 sm:text-base">
              Review an examiner&apos;s marksheet and see how each criterion contributes to the final score.
            </p>
          </div>
          <div className="min-w-0">
            <label htmlFor="evaluation-project" className="mb-2 block text-sm font-medium text-white">Project</label>
            <select
              id="evaluation-project"
              value={selectedProjectId}
              onChange={handleProjectChange}
              disabled={!projects?.length || isSubmitting}
              className="min-h-11 w-full cursor-pointer rounded-xl border border-white/15 bg-white px-3.5 py-2 text-sm font-semibold text-slate-900 outline-none focus-visible:ring-2 focus-visible:ring-orange-300 disabled:cursor-default"
            >
              {!projects?.length && <option value="">{projects ? 'No projects available' : 'Loading projects…'}</option>}
              {projects?.map((project) => <option key={project.id} value={project.id}>{project.title}</option>)}
            </select>
          </div>
        </div>
      </section>

      <section aria-label="Examiner selection">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-slate-950">Examiner panel</h2>
          {isAdmin && <span className="text-sm text-slate-600">Administrator access</span>}
          {isLoadingUser && <span role="status" className="text-sm text-slate-600">Checking access…</span>}
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3">
          {EXAMINERS.map((examiner, index) => {
            const isActive = viewingIndex === index;
            const isOwn = ownExaminerIndex === index;
            const isSaved = evaluations[index]?.isSubmitted;
            return (
              <button
                key={examiner.id}
                type="button"
                aria-pressed={isActive}
                aria-label={`Examiner ${index + 1}: ${examiner.name}${isOwn ? ' (you)' : ''}`}
                onClick={() => handleExaminerChange(index)}
                disabled={isLoadingUser || isSubmitting}
                className={cn(
                  'flex min-w-0 items-center gap-3 rounded-2xl border bg-white p-3 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-orange-600 disabled:opacity-70 sm:p-4',
                  isActive ? 'border-orange-600 bg-orange-50/70' : 'border-slate-200/80 hover:border-orange-200 hover:bg-orange-50/30',
                )}
              >
                <span className={cn('grid size-9 shrink-0 place-items-center rounded-xl text-sm font-semibold tabular-nums', isActive ? 'bg-orange-900 text-white' : 'bg-slate-100 text-slate-600')} aria-hidden="true">
                  {index + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-slate-950">{examiner.name}</span>
                  <span className="mt-0.5 block text-xs text-slate-600">{isOwn ? 'Your marksheet' : isSaved ? 'Submitted' : 'Examiner'}</span>
                </span>
                {isSaved && <CheckCircle2 className="size-4 shrink-0 text-orange-700" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,22rem)] lg:gap-6">
        <Card className="rounded-2xl border-slate-200/80 p-0">
          <CardHeader className="border-b border-slate-100 px-5 pb-5 pt-5 sm:px-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-balance text-xl font-semibold text-slate-950">Marksheet: {activeExaminer.name}</h2>
                <p className="mt-1 text-pretty text-sm text-slate-600">{activeExaminer.title} · {activeExaminer.dept}</p>
              </div>
              {!isLoadingEvals && selectedProjectId && !activeResults?.error && (
                <div className="text-sm">
                  <Badge variant={savedEvaluation?.isSubmitted ? 'success' : 'warning'} className="gap-1.5">
                    {savedEvaluation?.isSubmitted
                      ? <CheckCircle2 className="size-3.5" aria-hidden="true" />
                      : <Clock className="size-3.5" aria-hidden="true" />}
                    {savedEvaluation?.isSubmitted ? 'Submitted' : 'Pending'}
                  </Badge>
                  {lastSubmittedAt && <p className="mt-1 text-xs text-slate-600">{formatDate(lastSubmittedAt)}</p>}
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent className="px-5 py-5 sm:px-6 sm:py-6">
            {isLoadingUser || isLoadingEvals || !projects ? (
              <div role="status" className="space-y-4">
                <span className="sr-only">Loading marksheet</span>
                <div className="grid gap-3 sm:grid-cols-2">
                  {CRITERIA.map(({ key }) => <div key={key} className="h-24 rounded-xl bg-slate-100" aria-hidden="true" />)}
                </div>
                <div className="h-24 rounded-xl bg-slate-100" aria-hidden="true" />
              </div>
            ) : activeResults?.error || !selectedProjectId ? (
              <p role="status" className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
                {activeResults?.error || 'A project is required to open a marksheet.'}
              </p>
            ) : (
              <form onSubmit={handleSubmitEvaluation} className="space-y-5">
                <div className="grid gap-3 sm:grid-cols-2">
                  {CRITERIA.map(({ key, label, max }) => (
                    <div key={key} className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5">
                      <Input
                        id={`criterion-${key}`}
                        label={label}
                        type="number"
                        inputMode="decimal"
                        step="0.5"
                        max={max}
                        min={0}
                        value={scores[key]}
                        readOnly={readOnly}
                        onChange={(event) => updateScore(key, max, event.target.value)}
                        className="mt-1 text-base font-semibold tabular-nums"
                        aria-describedby={`criterion-${key}-maximum`}
                      />
                      <p id={`criterion-${key}-maximum`} className="mt-1.5 text-xs font-medium tabular-nums text-slate-600">Maximum {max} points</p>
                    </div>
                  ))}
                </div>

                <div>
                  <label htmlFor="examiner-feedback" className="mb-2 block text-sm font-medium text-slate-900">Examiner feedback</label>
                  <textarea
                    id="examiner-feedback"
                    rows={3}
                    value={comments}
                    readOnly={readOnly}
                    onChange={(event) => setDraft((state) => ({ ...state, comments: event.target.value }))}
                    placeholder="Summarize the project’s strengths and areas for improvement."
                    className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm leading-relaxed text-slate-900 outline-none focus-visible:border-orange-600 focus-visible:ring-2 focus-visible:ring-orange-600/20 read-only:bg-slate-50"
                  />
                </div>

                {canEdit ? (
                  <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                    <span className="inline-flex items-center gap-2 text-sm text-slate-600">
                      {changed && (
                        <><AlertCircle className="size-4 shrink-0 text-amber-700" aria-hidden="true" /> Unsaved changes</>
                      )}
                    </span>
                    <Button type="submit" className="min-h-10 w-full sm:w-auto" isLoading={isSubmitting}>
                      <Save className="size-4" aria-hidden="true" />
                      {savedEvaluation?.isSubmitted ? 'Save changes' : 'Submit evaluation'}
                    </Button>
                  </div>
                ) : (
                  <p className="flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
                    <Lock className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    {isExaminer ? 'Choose your own marksheet to enter scores.' : 'This marksheet is read-only.'}
                  </p>
                )}
              </form>
            )}
          </CardContent>
        </Card>

        <aside className="min-w-0 space-y-5" aria-label="Score summary">
          <Card className="overflow-hidden rounded-2xl border-stone-800 bg-stone-950 p-5 text-white sm:p-6">
            <CardHeader className="pb-3">
              <h2 className="font-semibold text-white">Overall score</h2>
            </CardHeader>
            <CardContent>
              {selectedProjectId && !isLoadingUser && !isLoadingEvals && !activeResults?.error ? (
                <>
                  <div className="flex flex-wrap items-end gap-2">
                    <strong className="text-5xl font-semibold leading-none tabular-nums">{totalScore}</strong>
                    <span className="pb-1 text-sm font-medium text-orange-100">/ 100</span>
                  </div>
                  <div
                    className="mt-5 h-2 overflow-hidden rounded-full bg-white/15"
                    role="progressbar"
                    aria-label="Overall score"
                    aria-valuenow={totalScore}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div className="h-full rounded-full bg-orange-300" style={{ width: `${totalScore}%` }} />
                  </div>
                  <p className="mt-3 text-sm font-medium text-orange-100">{grade}</p>
                </>
              ) : (
                <p className="text-sm text-orange-100">{isLoadingEvals ? 'Loading scores…' : 'Score unavailable'}</p>
              )}
            </CardContent>
          </Card>

          {selectedProjectId && !isLoadingUser && !isLoadingEvals && !activeResults?.error && (
            <Card className="min-w-0 rounded-2xl border-slate-200/80 p-4">
              <CardHeader className="px-1 pb-2">
                <CardTitle>Competency radar</CardTitle>
                <CardDescription>Percentage of the available points in each criterion</CardDescription>
              </CardHeader>
              <CardContent className="h-60 min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData} outerRadius="62%">
                    <PolarGrid stroke="#e2e8f0" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#475569', fontSize: 10 }} />
                    <PolarRadiusAxis tick={false} axisLine={false} domain={[0, 100]} />
                    <Radar
                      name="Points earned (%)"
                      dataKey="percentage"
                      stroke="#c2410c"
                      strokeWidth={2}
                      fill="#fb923c"
                      fillOpacity={0.23}
                      isAnimationActive={false}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}
        </aside>
      </div>
    </div>
  );
}
