'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/context/toast-context';
import { cn, formatDate } from '@/lib/utils';
import {
  Award,
  Calendar,
  ClipboardList,
  LayoutGrid,
  MessagesSquare,
  Scale,
  TrendingUp,
  FileCheck2,
  ExternalLink,
  Code,
  Building2,
  ShieldCheck,
  Users,
  FileText,
  Lock,
  Play,
  PlusCircle,
  Upload,
} from 'lucide-react';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
} from 'recharts';
import { getProjectSourceHref, projectDemos } from '../../demos/project-demos';

export function ProjectWorkspaceInteractive({ project: initialProject, currentUser }) {
  const { toast } = useToast();
  const [project, setProject] = useState(initialProject);
  const [activeTab, setActiveTab] = useState('OVERVIEW');

  // Milestone submission modal / form state
  const [selectedMilestoneId, setSelectedMilestoneId] = useState('');
  const [deliverableUrl, setDeliverableUrl] = useState('https://github.com/capstonehub-demo/smart-campus-navigation/releases/tag/v1.0.0');
  const [isSubmittingDeliverable, setIsSubmittingDeliverable] = useState(false);

  // Supervisor review state
  const [reviewMilestoneId, setReviewMilestoneId] = useState('');
  const [supervisorFeedback, setSupervisorFeedback] = useState('Approved. Vector pathfinding benchmarks verified against campus floorplans.');

  // Supervisor meeting form state
  const [meetingDate, setMeetingDate] = useState('2026-11-26');
  const [discussionPoints, setDiscussionPoints] = useState('Demonstrated working 2-floor navigation prototype to Elena Rostova. Verified Steerpath NDA requirements.');
  const [actionItems, setActionItems] = useState('1. Maya: Add NDA and IP disclosure document to repository.\n2. Alex: Conduct user trial with 15 freshman students.');
  const [isRecordingMeeting, setIsRecordingMeeting] = useState(false);

  const role = currentUser?.role;
  const totalMilestones = project.milestones?.length || 0;
  const approvedMilestones = project.milestones?.filter((m) => m.status === 'APPROVED').length || 0;
  const progressPercent = totalMilestones > 0 ? Math.round((approvedMilestones / totalMilestones) * 100) : 0;
  const teamMembers = project.allocatedTeam?.members ?? [];
  const similarity = project.similarityScore;

  // Handle Deliverable Submission
  const handleSubmitDeliverable = async (mId) => {
    setIsSubmittingDeliverable(true);
    try {
      const res = await fetch('/api/milestones/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: project.id,
          action: 'SUBMIT',
          submissionData: { milestoneId: mId, deliverableUrl },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Submission failed');

      toast(data.message || 'Deliverable submitted!', 'success');
      setProject((prev) => ({
        ...prev,
        milestones: prev.milestones.map((m) => (m.id === mId ? { ...m, status: 'SUBMITTED', deliverableUrl } : m)),
      }));
      setSelectedMilestoneId('');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setIsSubmittingDeliverable(false);
    }
  };

  // Handle Supervisor Review
  const handleReviewDeliverable = async (mId, status) => {
    try {
      const res = await fetch('/api/milestones/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: project.id,
          action: 'REVIEW',
          reviewData: { milestoneId: mId, status, feedback: supervisorFeedback },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Review failed');

      toast(data.message || 'Milestone reviewed!', 'success');
      setProject((prev) => ({
        ...prev,
        milestones: prev.milestones.map((m) =>
          m.id === mId ? { ...m, status, feedback: supervisorFeedback } : m
        ),
      }));
      setReviewMilestoneId('');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  // Handle Supervisor Meeting Log Recording
  const handleRecordMeeting = async (e) => {
    e.preventDefault();
    setIsRecordingMeeting(true);
    try {
      const res = await fetch('/api/meetings/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: project.id,
          meetingDate,
          discussionPoints,
          actionItems,
          satisfactionRating: 5,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Log failed');

      toast(data.message || 'Meeting recorded!', 'success');
      setProject((prev) => ({
        ...prev,
        supervisorLogs: [data.log, ...(prev.supervisorLogs || [])],
      }));
      setDiscussionPoints('');
      setActionItems('');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setIsRecordingMeeting(false);
    }
  };

  const evaluations = project.evaluations || [];
  const submittedEvals = evaluations.filter((e) => e.isSubmitted);
  const avgTotalScore =
    submittedEvals.length > 0
      ? (
          submittedEvals.reduce((acc, curr) => acc + curr.totalScore, 0) /
          submittedEvals.length
        ).toFixed(1)
      : 'N/A';

  const avgCriteria = [
    {
      subject: 'Tech Impl (25)',
      score:
        submittedEvals.length > 0
          ? Number(
              (
                submittedEvals.reduce((acc, c) => acc + c.technicalImplementationScore, 0) /
                submittedEvals.length
              ).toFixed(1)
            )
          : 0,
      fullMark: 25,
    },
    {
      subject: 'Problem (15)',
      score:
        submittedEvals.length > 0
          ? Number(
              (
                submittedEvals.reduce((acc, c) => acc + c.problemUnderstandingScore, 0) /
                submittedEvals.length
              ).toFixed(1)
            )
          : 0,
      fullMark: 15,
    },
    {
      subject: 'Innovation (15)',
      score:
        submittedEvals.length > 0
          ? Number(
              (
                submittedEvals.reduce((acc, c) => acc + c.innovationScore, 0) /
                submittedEvals.length
              ).toFixed(1)
            )
          : 0,
      fullMark: 15,
    },
    {
      subject: 'Documentation (15)',
      score:
        submittedEvals.length > 0
          ? Number(
              (
                submittedEvals.reduce((acc, c) => acc + c.documentationScore, 0) /
                submittedEvals.length
              ).toFixed(1)
            )
          : 0,
      fullMark: 15,
    },
    {
      subject: 'Presentation (15)',
      score:
        submittedEvals.length > 0
          ? Number(
              (
                submittedEvals.reduce((acc, c) => acc + c.presentationScore, 0) /
                submittedEvals.length
              ).toFixed(1)
            )
          : 0,
      fullMark: 15,
    },
    {
      subject: 'Outcome (15)',
      score:
        submittedEvals.length > 0
          ? Number(
              (
                submittedEvals.reduce((acc, c) => acc + c.projectOutcomeScore, 0) /
                submittedEvals.length
              ).toFixed(1)
            )
          : 0,
      fullMark: 15,
    },
  ];

  const sourceHref = getProjectSourceHref(project.id, project.githubUrl);

  return (
    <div className="space-y-7">
      <section className="relative isolate overflow-hidden rounded-3xl bg-stone-950 px-6 py-8 text-white sm:px-9 sm:py-10 lg:px-12">
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-32 size-96 rounded-full border border-white/10" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-36 -top-32 size-[29rem] rounded-full border border-white/10" />
        <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="min-w-0 space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="font-medium capitalize text-orange-100">{project.category.toLowerCase().replaceAll('_', ' ')}</span>
              <span aria-hidden="true" className="text-orange-400">·</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold capitalize text-white">
                <span className="size-1.5 rounded-full bg-orange-300" aria-hidden="true" />
                {project.status.toLowerCase().replaceAll('_', ' ')}
              </span>
            </div>
            <h1 className="max-w-3xl text-balance font-heading text-3xl leading-tight sm:text-4xl lg:text-5xl">
              {project.title}
            </h1>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-orange-50/85">
              {project.sponsor && (
                <span className="inline-flex items-center gap-2">
                  <Building2 className="size-4 text-orange-300" aria-hidden="true" /> {project.sponsor.name}
                </span>
              )}
              {project.supervisor && (
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="size-4 text-orange-300" aria-hidden="true" /> {project.supervisor.name}
                </span>
              )}
              {project.ipStatus && (
                <span className="inline-flex items-center gap-2 capitalize">
                  <Lock className="size-4 text-orange-300" aria-hidden="true" /> {project.ipStatus.toLowerCase().replaceAll('_', ' ')}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {projectDemos.has(project.id) && (
              <Link
                href={'/demos/' + project.id}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-orange-100 px-3.5 text-sm font-semibold text-orange-950 transition-colors hover:bg-orange-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300"
              >
                <Play className="size-4" aria-hidden="true" /> Try demo
              </Link>
            )}
            {sourceHref && (
              <a
                href={sourceHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/20 px-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300"
              >
                <Code className="size-4" aria-hidden="true" /> Source code
              </a>
            )}
            {project.isPublicShowcase && (
              <Link
                href="/showcase"
                className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-white px-3.5 text-sm font-semibold text-stone-950 transition-colors hover:bg-orange-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300"
              >
                Public showcase <ExternalLink className="size-4" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <Card className="rounded-2xl border-slate-200/80 p-5">
          <p className="flex items-center gap-2.5 text-sm font-medium text-slate-600">
            <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-orange-50 text-orange-700">
              <TrendingUp className="size-4" aria-hidden="true" />
            </span>
            Milestone progress
          </p>
          <p className="mt-3 text-3xl font-semibold tabular-nums text-slate-950">{progressPercent}%</p>
          <div
            className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100"
            role="progressbar"
            aria-label="Milestone progress"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div className="h-full rounded-full bg-orange-600" style={{ width: `${progressPercent}%` }} />
          </div>
          <p className="mt-2 text-xs font-medium tabular-nums text-slate-600">{approvedMilestones} of {totalMilestones} approved</p>
        </Card>

        <Card className="rounded-2xl border-slate-200/80 p-5">
          <p className="flex items-center gap-2.5 text-sm font-medium text-slate-600">
            <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-orange-50 text-orange-700">
              <Award className="size-4" aria-hidden="true" />
            </span>
            Examiner average
          </p>
          <p className="mt-3 text-3xl font-semibold tabular-nums text-slate-950">
            {submittedEvals.length ? (
              <>{avgTotalScore}<span className="ml-1 text-sm font-medium text-slate-500">/ 100</span></>
            ) : '—'}
          </p>
          <p className="mt-3 text-xs font-medium text-slate-600">
            {submittedEvals.length ? `${submittedEvals.length} submitted` : 'Awaiting evaluations'}
          </p>
        </Card>

        <Card className="rounded-2xl border-slate-200/80 p-5">
          <p className="flex items-center gap-2.5 text-sm font-medium text-slate-600">
            <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-orange-50 text-orange-700">
              <FileCheck2 className="size-4" aria-hidden="true" />
            </span>
            Similarity index
          </p>
          <p className="mt-3 text-3xl font-semibold tabular-nums text-slate-950">{similarity != null ? `${similarity}%` : '—'}</p>
          <p className="mt-3 text-xs font-medium text-slate-600">{similarity != null ? 'Recorded originality score' : 'Awaiting report'}</p>
        </Card>

        <Card className="rounded-2xl border-slate-200/80 p-5">
          <p className="flex items-center gap-2.5 text-sm font-medium text-slate-600">
            <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-orange-50 text-orange-700">
              <Users className="size-4" aria-hidden="true" />
            </span>
            Project team
          </p>
          <p className="mt-3 break-words text-lg font-semibold leading-tight text-slate-950">{project.allocatedTeam?.name || 'Unassigned'}</p>
          {teamMembers.length > 0 && (
            <p className="mt-3 text-xs font-medium text-slate-600">{teamMembers.length} {teamMembers.length === 1 ? 'member' : 'members'}</p>
          )}
        </Card>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white p-1.5">
        <div role="group" aria-label="Workspace sections" className="flex min-w-max items-center gap-1">
          {[
            { id: 'OVERVIEW', label: 'Overview', Icon: LayoutGrid },
            { id: 'MILESTONES', label: 'Milestones', Icon: ClipboardList },
            { id: 'MEETINGS', label: 'Meeting logs', Icon: MessagesSquare },
            { id: 'EVALUATIONS', label: 'Rubrics', Icon: Scale },
            { id: 'ORIGINALITY_IP', label: 'Originality & IP', Icon: ShieldCheck },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={activeTab === id}
              aria-controls="workspace-panel"
              onClick={() => setActiveTab(id)}
              className={cn(
                'inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-2 rounded-xl px-4 text-sm font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-orange-600 focus-visible:ring-inset',
                activeTab === id ? 'bg-stone-950 text-white' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950',
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </div>

      <section id="workspace-panel" aria-label="Selected workspace section">
        {/* TAB 1: OVERVIEW */}
        {activeTab === 'OVERVIEW' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Card className="shadow-none border-gray-200">
                <CardHeader className="pb-3">
                  <CardTitle>Problem Statement</CardTitle>
                </CardHeader>
                <CardContent className="space-y-5 text-sm leading-relaxed text-slate-700 text-pretty">
                  <p>{project.problemStatement}</p>
                  {project.objectives && (
                    <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-4">
                      <p className="font-semibold text-gray-900 mb-1">Key objectives</p>
                      <p className="whitespace-pre-line text-gray-600">{project.objectives}</p>
                    </div>
                  )}
                  {project.expectedOutcomes && (
                    <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-4">
                      <p className="font-semibold text-gray-900 mb-1">Expected deliverables</p>
                      <p className="text-gray-600">{project.expectedOutcomes}</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="shadow-none border-gray-200">
                <CardHeader className="pb-3">
                  <CardTitle>Technology Stack</CardTitle>
                  <CardDescription>Frameworks, languages, and libraries</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-1.5">
                    {project.requiredSkills?.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full border border-orange-100 bg-orange-50 px-3 py-1.5 text-sm font-medium text-orange-800"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card className="shadow-none border-gray-200">
                <CardHeader className="pb-3">
                  <CardTitle>Stakeholders</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {[
                    { role: 'Industry sponsor', name: project.sponsor?.name, Icon: Building2 },
                    { role: 'Faculty supervisor', name: project.supervisor?.name, Icon: ShieldCheck },
                  ].map(({ role, name, Icon }) => (
                    <div key={role} className="flex items-center gap-3 rounded-xl border border-slate-200/80 p-3">
                      <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-orange-50 text-orange-700">
                        <Icon className="size-5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-slate-600">{role}</p>
                        <p className="break-words text-sm font-semibold text-slate-950">{name || 'Unassigned'}</p>
                      </div>
                    </div>
                  ))}

                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-xs font-medium text-slate-600">Allocated team</p>
                    <p className="mt-1 text-sm font-semibold text-slate-950">{project.allocatedTeam?.name || 'Unassigned'}</p>
                    {teamMembers.length > 0 && (
                      <ul className="mt-2 divide-y divide-slate-200/80">
                        {teamMembers.map(({ isLeader, user }) => (
                          <li key={user.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                            <span className="text-slate-700">{user.name}</span>
                            <span className="text-xs font-medium text-slate-600">{isLeader ? 'Team lead' : 'Team member'}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* TAB 2: MILESTONES */}
        {activeTab === 'MILESTONES' && (
          <Card className="shadow-none border-gray-200">
            <CardHeader className="flex flex-wrap flex-row items-center justify-between gap-3 pb-5">
              <div>
                <CardTitle>Milestone Roadmap</CardTitle>
                <CardDescription>Track deliverable submissions and supervisor reviews</CardDescription>
              </div>
              <span className="text-sm font-medium tabular-nums text-slate-600">{approvedMilestones} of {totalMilestones} approved</span>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {totalMilestones === 0 && <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-600">Milestones will appear here when they are added.</p>}
                {project.milestones?.map((m, idx) => (
                  <div key={m.id} className="space-y-3 rounded-xl border border-slate-200/80 bg-white p-4 sm:p-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-xs font-semibold text-orange-800 tabular-nums">
                          {idx + 1}
                        </span>
                        <h4 className="font-semibold text-gray-900 text-sm">{m.title}</h4>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            m.status === 'APPROVED'
                              ? 'success'
                              : m.status === 'SUBMITTED'
                              ? 'info'
                              : m.status === 'REVISION_REQUESTED'
                              ? 'danger'
                              : 'warning'
                          }
                        >
                          {m.status.replace(/_/g, ' ')}
                        </Badge>
                        <span className="text-xs text-gray-500 font-medium">{m.weightage}%</span>
                      </div>
                    </div>

                    <p className="text-pretty text-sm leading-relaxed text-slate-600 sm:pl-9">{m.description}</p>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs sm:pl-9">
                      <span className="flex items-center gap-1.5 text-gray-500">
                        <Calendar className="w-3.5 h-3.5" /> Due: {formatDate(m.dueDate)}
                      </span>

                      {m.deliverableUrl && (
                        <a
                          href={m.deliverableUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-orange-700 hover:text-orange-900 font-medium"
                        >
                          <ExternalLink className="w-3 h-3" /> Submitted Link
                        </a>
                      )}

                      {role === 'STUDENT' && (
                        <div>
                          {selectedMilestoneId === m.id ? (
                            <div className="flex flex-wrap items-end gap-2 sm:flex-nowrap">
                              <Input
                                label="Deliverable URL"
                                type="url"
                                placeholder="https://github.com/..."
                                value={deliverableUrl}
                                onChange={(e) => setDeliverableUrl(e.target.value)}
                                className="h-9 text-sm sm:w-64"
                              />
                              <Button
                                size="sm"
                                isLoading={isSubmittingDeliverable}
                                onClick={() => handleSubmitDeliverable(m.id)}
                              >
                                Send
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setSelectedMilestoneId('')}
                              >
                                Cancel
                              </Button>
                            </div>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedMilestoneId(m.id);
                                if (m.deliverableUrl) setDeliverableUrl(m.deliverableUrl);
                              }}
                            >
                              <Upload className="w-3.5 h-3.5 mr-1" />
                              {m.deliverableUrl ? 'Update' : 'Submit'}
                            </Button>
                          )}
                        </div>
                      )}

                      {(role === 'SUPERVISOR' || role === 'ADMIN') && (
                        <div>
                          {reviewMilestoneId === m.id ? (
                            <div className="flex flex-col gap-3 rounded-xl border border-slate-200/80 bg-slate-50 p-3">
                              <Input
                                label="Supervisor feedback"
                                placeholder="Feedback..."
                                value={supervisorFeedback}
                                onChange={(e) => setSupervisorFeedback(e.target.value)}
                                className="h-9 text-sm sm:w-80"
                              />
                              <div className="flex flex-wrap items-center gap-2">
                                <Button
                                  size="sm"
                                  variant="primary"
                                  onClick={() => handleReviewDeliverable(m.id, 'APPROVED')}
                                >
                                  Approve
                                </Button>
                                <Button
                                  size="sm"
                                  variant="danger"
                                  onClick={() => handleReviewDeliverable(m.id, 'REVISION_REQUESTED')}
                                >
                                  Request Revision
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => setReviewMilestoneId('')}
                                >
                                  Cancel
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => {
                                setReviewMilestoneId(m.id);
                                if (m.feedback) setSupervisorFeedback(m.feedback);
                              }}
                            >
                              <FileCheck2 className="w-3.5 h-3.5 mr-1" /> Review
                            </Button>
                          )}
                        </div>
                      )}
                    </div>

                    {m.feedback && (
                      <div className="rounded-xl border border-orange-100 bg-orange-50/80 p-3 text-sm text-orange-900 sm:ml-9">
                        <strong>Supervisor feedback</strong> · {m.feedback}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* TAB 3: MEETING LOGS */}
        {activeTab === 'MEETINGS' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Card className="shadow-none border-gray-200">
                <CardHeader className="pb-3">
                  <CardTitle>Supervisor Meeting Minutes</CardTitle>
                  <CardDescription>Official meeting logs, discussions, and agreed action items</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {!project.supervisorLogs?.length && <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-600">No meetings have been recorded.</p>}
                  {project.supervisorLogs?.map((log) => (
                    <div key={log.id} className="space-y-3 rounded-xl border border-slate-200/80 bg-white p-4 sm:p-5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-gray-900">
                          Date: {formatDate(log.meetingDate)}
                        </span>
                        <span className="text-amber-600 font-medium">
                          Rating: {'★'.repeat(log.satisfactionRating || 5)}
                        </span>
                      </div>

                      <div className="text-xs text-gray-500">
                        <strong>Attendees:</strong> {log.attendees}
                      </div>

                      <div className="space-y-1 rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
                        <p className="font-semibold text-gray-900">Discussion Points:</p>
                        <p>{log.discussionPoints}</p>
                      </div>

                      <div className="space-y-1 rounded-xl border border-orange-100 bg-orange-50/80 p-3 text-sm text-orange-900">
                        <p className="font-semibold text-stone-950">Action Items:</p>
                        <p className="whitespace-pre-line">{log.actionItems}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              {(role === 'SUPERVISOR' || role === 'ADMIN') ? (
                <Card className="shadow-none border-gray-200">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center gap-1.5">
                      <PlusCircle className="w-4 h-4 text-orange-700" /> Record Meeting Log
                    </CardTitle>
                    <CardDescription>Log minutes and assign team action items</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleRecordMeeting} className="space-y-3 text-xs">
                      <Input
                        label="Date"
                        type="date"
                        value={meetingDate}
                        onChange={(e) => setMeetingDate(e.target.value)}
                      />
                      <div>
                        <label htmlFor="workspace-discussion" className="mb-1 block text-sm font-medium text-slate-700">
                          Discussion points
                        </label>
                        <textarea
                          id="workspace-discussion"
                          rows={3}
                          value={discussionPoints}
                          onChange={(e) => setDiscussionPoints(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-900 outline-none focus-visible:border-orange-600 focus-visible:ring-2 focus-visible:ring-orange-600/20"
                        />
                      </div>
                      <div>
                        <label htmlFor="workspace-action-items" className="mb-1 block text-sm font-medium text-slate-700">
                          Agreed action items
                        </label>
                        <textarea
                          id="workspace-action-items"
                          rows={3}
                          value={actionItems}
                          onChange={(e) => setActionItems(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-900 outline-none focus-visible:border-orange-600 focus-visible:ring-2 focus-visible:ring-orange-600/20"
                        />
                      </div>
                      <Button type="submit" size="sm" className="w-full mt-1" isLoading={isRecordingMeeting}>
                        Save Meeting Log
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              ) : (
                <Card className="shadow-none border-gray-200">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Continuous Supervision</CardTitle>
                  </CardHeader>
                  <CardContent className="text-xs text-gray-500 leading-relaxed">
                    Your supervisor logs regular check-ins. All assigned action items appear here automatically.
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: EVALUATIONS */}
        {activeTab === 'EVALUATIONS' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Card className="shadow-none border-gray-200">
                <CardHeader className="flex flex-wrap flex-row items-center justify-between gap-3 pb-5">
                  <div>
                    <CardTitle>Independent Evaluations</CardTitle>
                    <CardDescription>Submitted marks from faculty evaluators</CardDescription>
                  </div>
                  <div className="text-right">
                    <span className="text-3xl font-semibold tabular-nums text-slate-950">{avgTotalScore}</span>
                    <span className="text-xs text-gray-400"> / 100</span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {!evaluations.length && <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-600">Evaluations will appear here when examiners submit their marks.</p>}
                  {project.evaluations?.map((ev, idx) => (
                    <div key={ev.id} className="space-y-3 rounded-xl border border-slate-200/80 bg-white p-4 sm:p-5">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-semibold text-gray-900 text-sm">
                            Examiner {idx + 1}: {ev.examiner?.name || ev.examinerName}
                          </h4>
                          <p className="text-[11px] text-gray-500">{ev.examiner?.department || ev.examinerDepartment}</p>
                        </div>
                        <Badge variant={ev.isSubmitted ? 'success' : 'warning'}>
                          {ev.isSubmitted ? `${ev.totalScore} / 100` : 'Pending'}
                        </Badge>
                      </div>

                      {ev.isSubmitted && (
                        <>
                          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center text-xs tabular-nums">
                            <div className="rounded-lg bg-slate-50 p-2">
                              <p className="text-[10px] text-gray-500">Tech (25)</p>
                              <p className="font-bold text-gray-900">{ev.technicalImplementationScore}</p>
                            </div>
                            <div className="rounded-lg bg-slate-50 p-2">
                              <p className="text-[10px] text-gray-500">Problem (15)</p>
                              <p className="font-bold text-gray-900">{ev.problemUnderstandingScore}</p>
                            </div>
                            <div className="rounded-lg bg-slate-50 p-2">
                              <p className="text-[10px] text-gray-500">Innov (15)</p>
                              <p className="font-bold text-gray-900">{ev.innovationScore}</p>
                            </div>
                            <div className="rounded-lg bg-slate-50 p-2">
                              <p className="text-[10px] text-gray-500">Doc (15)</p>
                              <p className="font-bold text-gray-900">{ev.documentationScore}</p>
                            </div>
                            <div className="rounded-lg bg-slate-50 p-2">
                              <p className="text-[10px] text-gray-500">Pres (15)</p>
                              <p className="font-bold text-gray-900">{ev.presentationScore}</p>
                            </div>
                            <div className="rounded-lg bg-slate-50 p-2">
                              <p className="text-[10px] text-gray-500">Outcome (15)</p>
                              <p className="font-bold text-gray-900">{ev.projectOutcomeScore}</p>
                            </div>
                          </div>

                          <div className="rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
                            <strong>Viva Remarks:</strong> {ev.comments}
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card className="shadow-none border-gray-200">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold">Rubric Assessment Radar</CardTitle>
                  <CardDescription className="text-xs">Composite score distribution</CardDescription>
                </CardHeader>
                <CardContent className="h-[250px] w-full pt-0 flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={avgCriteria}>
                      <PolarGrid stroke="#e5e7eb" />
                      <PolarAngleAxis dataKey="subject" stroke="#6b7280" tick={{ fontSize: 10 }} />
                      <PolarRadiusAxis stroke="#e5e7eb" tick={{ fontSize: 8 }} />
                      <Radar
                        name="Score"
                        dataKey="score"
                        stroke="#c2410c"
                        fill="#fb923c"
                        fillOpacity={0.22}
                        isAnimationActive={false}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* TAB 5: ORIGINALITY & IP */}
        {activeTab === 'ORIGINALITY_IP' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="shadow-none border-gray-200">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-emerald-600" />
                  Originality & Verification
                </CardTitle>
                <CardDescription>Academic integrity compliance report</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                <div className="space-y-3 rounded-xl bg-slate-50 p-4 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-slate-600">Document</span>
                    <span className="font-semibold text-gray-900">Project Report & Source Code</span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-slate-600">Similarity index</span>
                    <span className="font-semibold tabular-nums text-slate-950">{similarity != null ? `${similarity}%` : 'Not recorded'}</span>
                  </div>
                  {project.originalityReportUrl && (
                    <a href={project.originalityReportUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-semibold text-orange-800 hover:underline">
                      View originality report <ExternalLink className="size-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-none border-gray-200">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-amber-600" />
                  IP Governance
                </CardTitle>
                <CardDescription>Ownership and confidentiality</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                <div className="space-y-3 rounded-xl bg-slate-50 p-4 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-slate-600">Intellectual property status</span>
                    <Badge variant={project.ipStatus === 'CONFIDENTIAL' ? 'warning' : 'default'} className="capitalize">
                      {project.ipStatus?.toLowerCase().replaceAll('_', ' ') || 'Not recorded'}
                    </Badge>
                  </div>
                  {project.sponsor && (
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-3">
                      <span className="text-slate-600">Sponsor</span>
                      <span className="font-semibold text-slate-900">{project.sponsor.name}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </section>
    </div>
  );
}
