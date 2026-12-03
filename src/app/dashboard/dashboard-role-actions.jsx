'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/context/toast-context';
import { cn, formatDate } from '@/lib/utils';
import {
  ArrowUpRight,
  FolderGit2,
  CheckCircle2,
  ChevronDown,
  FileCheck2,
  GraduationCap,
  Upload,
  PlusCircle,
  Trash2,
  Calendar,
  ExternalLink,
  Users,
  Building,
  ShieldCheck,
  Star,
  Eye,
  X,
} from 'lucide-react';

const rolePresentation = {
  STUDENT: { label: 'Student dashboard', icon: GraduationCap, description: 'Track your milestones, submit work, and review feedback.' },
  SUPERVISOR: { label: 'Supervisor dashboard', icon: Users, description: 'Review student work and keep project meetings on record.' },
  EXAMINER: { label: 'Examiner dashboard', icon: FileCheck2, description: 'Review project assessments and record rubric scores.' },
  SPONSOR: { label: 'Sponsor dashboard', icon: Building, description: 'Manage industry challenges and follow your project’s progress.' },
  ADMIN: { label: 'Admin dashboard', icon: ShieldCheck, description: 'Review proposals, manage projects, and allocate teams.' },
};

const metricGrid = 'grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4';
const sectionCard = 'rounded-2xl border-slate-200 bg-white p-4 sm:p-6';
const dashboardLink = 'inline-flex min-h-9 shrink-0 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-800 hover:border-orange-200 hover:bg-orange-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 focus-visible:ring-offset-2';

function DashboardMetric({ icon: Icon, label, value, detail, textValue = false, children }) {
  return (
    <Card className="min-w-0 rounded-2xl border-slate-200 bg-white p-4 sm:p-5">
      <span className="mb-3 flex size-9 items-center justify-center rounded-xl bg-orange-50 text-orange-700">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <p className="text-sm font-medium text-slate-600">{label}</p>
      <p className={cn('mt-1 break-words font-semibold leading-tight text-slate-950', textValue ? 'text-lg' : 'text-2xl tabular-nums sm:text-3xl')}>
        {value}
      </p>
      {detail && <p className="mt-2 text-pretty text-xs leading-relaxed text-slate-600">{detail}</p>}
      {children}
    </Card>
  );
}

function DashboardProjectList({ projects, showGrading = false }) {
  return (
    <Card className={sectionCard}>
      <CardHeader className="pb-4">
        <CardTitle className="text-lg text-slate-950">All projects</CardTitle>
      </CardHeader>
      <CardContent>
        {projects.length ? (
          <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-slate-50">
            {projects.map((project) => (
              <li key={project.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="min-w-0 space-y-1">
                  <p className="text-pretty text-sm font-semibold text-slate-950">{project.title}</p>
                  <p className="text-sm text-slate-600">{project.allocatedTeam?.name || 'No team assigned'}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Link href={`/workspace/${project.id}`} aria-label={`Open workspace for ${project.title}`} className={dashboardLink}>
                    Workspace <ArrowUpRight className="size-4" aria-hidden="true" />
                  </Link>
                  {showGrading && (
                    <Link href={`/evaluation?projectId=${project.id}`} aria-label={`Grade ${project.title}`} className={dashboardLink}>
                      Grade project
                    </Link>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-5 text-sm text-slate-600">No projects are available yet.</p>
        )}
      </CardContent>
    </Card>
  );
}

function DashboardDialog({ title, description, onDismiss, error, role, busy, children }) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      role={role}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      aria-busy={busy || undefined}
      className="m-auto max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] max-w-xl rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 shadow-xl backdrop:bg-slate-950/60 sm:p-6"
      onCancel={(event) => {
        event.preventDefault();
        onDismiss();
      }}
    >
      <div className="mb-5 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 id={titleId} className="text-balance text-lg font-semibold text-slate-950 sm:text-xl">{title}</h3>
          {description && <p id={descriptionId} className="mt-1 text-pretty text-sm text-slate-600">{description}</p>}
        </div>
        <Button type="button" size="sm" variant="ghost" className="size-9 shrink-0 p-0" aria-label="Close dialog" disabled={busy} onClick={onDismiss}>
          <X className="size-4" aria-hidden="true" />
        </Button>
      </div>
      {error && <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {children}
    </dialog>
  );
}

export function DashboardRoleActions({ user, project: initialProject, allProjects: initialAllProjects }) {
  const { toast } = useToast();
  const [project, setProject] = useState(initialProject);
  const [allProjects, setAllProjects] = useState(initialAllProjects);
  const projectPickerRef = useRef(null);
  const projectPickerSummaryRef = useRef(null);
  const [dialogError, setDialogError] = useState('');

  // Sponsor: Create Opportunity Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('AI Autonomous Campus Delivery Rover');
  const [newDesc, setNewDesc] = useState('Autonomous robotic payload delivery across university pedestrian networks.');
  const [newProblem, setNewProblem] = useState('Inter-departmental mail and lab specimen logistics encounter delays. An autonomous low-speed rover platform bridges campus logistics.');
  const [newSkills, setNewSkills] = useState('ROS2, Python, Next.js, WebSockets, Embedded C++');
  const [newOutcomes, setNewOutcomes] = useState('Working prototype rover with GPS path-following web control dashboard.');
  const [isCreatingProject, setIsCreatingProject] = useState(false);

  // Student: Submit Deliverable Modal (dedicated functionality)
  const [studentSubmitMilestone, setStudentSubmitMilestone] = useState(null);
  const [deliverableUrl, setDeliverableUrl] = useState('https://github.com/capstonehub-demo/smart-campus-navigation/releases/tag/v1.0.0');
  const [isSubmittingDeliverable, setIsSubmittingDeliverable] = useState(false);

  // Supervisor: Record Meeting Minutes Modal (dedicated functionality)
  const [meetingModalProject, setMeetingModalProject] = useState(null);
  const [meetingDate, setMeetingDate] = useState(new Date().toISOString().split('T')[0]);
  const [discussionPoints, setDiscussionPoints] = useState('');
  const [actionItems, setActionItems] = useState('');
  const [satisfactionRating, setSatisfactionRating] = useState(5);
  const [isRecordingMeeting, setIsRecordingMeeting] = useState(false);

  // Supervisor: Review Submissions Modal (dedicated functionality)
  const [reviewModalProject, setReviewModalProject] = useState(null);
  const [supervisorFeedback, setSupervisorFeedback] = useState('Approved. Architecture and test benchmarks meet requirements.');
  const [isReviewingMilestone, setIsReviewingMilestone] = useState(false);

  // Admin: Inspect Project Details Modal (dedicated functionality)
  const [inspectModalProject, setInspectModalProject] = useState(null);

  // Admin: Approve/Reject action
  const [isProcessingApproval, setIsProcessingApproval] = useState(false);

  // Admin/Supervisor: Team allocation action
  const [isAllocatingTeam, setIsAllocatingTeam] = useState(false);
  const [isRejectingApp, setIsRejectingApp] = useState(false);

  // Admin: Delete Project action
  const [deletingProjectId, setDeletingProjectId] = useState(null);
  const [pendingDeleteProject, setPendingDeleteProject] = useState(null);
  const isDialogBusy = Boolean(isSubmittingDeliverable || isRecordingMeeting || isReviewingMilestone || isCreatingProject || deletingProjectId);

  const role = user.role;
  const { label: roleLabel, icon: RoleIcon, description: roleDescription } = rolePresentation[role];
  const hasProject = project.id !== 'none' && allProjects.some((item) => item.id === project.id);
  const showProjectPanel = ['SUPERVISOR', 'EXAMINER', 'SPONSOR'].includes(role);
  const canChooseProject = showProjectPanel && (allProjects.length > 1 || (!hasProject && allProjects.length === 1));

  useEffect(() => {
    if (!canChooseProject) return;

    const dismissProjectPicker = (event) => {
      const picker = projectPickerRef.current;
      if (picker?.open && !picker.contains(event.target)) picker.open = false;
    };

    document.addEventListener('pointerdown', dismissProjectPicker);
    document.addEventListener('focusin', dismissProjectPicker);
    return () => {
      document.removeEventListener('pointerdown', dismissProjectPicker);
      document.removeEventListener('focusin', dismissProjectPicker);
    };
  }, [canChooseProject]);

  const totalMilestones = project.milestones?.length || 0;
  const approvedMilestones = project.milestones?.filter((m) => m.status === 'APPROVED').length || 0;
  const progressPercent = totalMilestones > 0 ? Math.round((approvedMilestones / totalMilestones) * 100) : 0;

  // Real calculated admin statistics
  const pendingApprovalsCount = allProjects.filter((p) => p.status === 'PENDING_APPROVAL').length;
  const activeProjectsCount = allProjects.filter(
    (p) => p.status === 'APPROVED' || p.status === 'ALLOCATED' || p.status === 'IN_PROGRESS' || p.status === 'COMPLETED'
  ).length;

  const uniqueSponsorsCount = new Set(
    allProjects
      .map((p) => p.sponsor?.name || p.sponsorId)
      .filter(Boolean)
  ).size;

  const totalStudentsCount = allProjects.reduce((acc, p) => {
    const memberCount = p.allocatedTeam?.members?.length || (p.allocatedTeamId ? 2 : 0);
    return acc + memberCount;
  }, 0);

  const allProjectEvaluations = project.evaluations || [];
  const calculatedExaminerAvg = allProjectEvaluations.length > 0
    ? (allProjectEvaluations.reduce((sum, e) => sum + (e.totalScore || 0), 0) / allProjectEvaluations.length).toFixed(1)
    : '0.0';
  const submittedEvaluationsCount = allProjectEvaluations.filter((e) => e.isSubmitted).length;
  const meetingLogs = project.supervisorLogs ?? [];
  const meetingCount = meetingLogs.length;
  const averageRating = meetingCount > 0
    ? (meetingLogs.reduce((sum, log) => sum + log.satisfactionRating, 0) / meetingCount).toFixed(1)
    : null;
  const supervisedProjectIds = new Set(allProjects
    .filter((item) => item.supervisorId === user.id || item.supervisor?.id === user.id)
    .map((item) => item.id));

  // Change active project
  const closeProjectPicker = () => {
    projectPickerRef.current.open = false;
    projectPickerSummaryRef.current.focus();
  };

  const handleSelectProject = (projectId) => {
    const found = allProjects.find((p) => p.id === projectId);
    if (found) {
      setProject(found);
      closeProjectPicker();
    }
  };

  const dismissDialog = (setter, value = null) => {
    if (isDialogBusy) return;
    setDialogError('');
    setter(value);
  };

  // Step 1: Sponsor Creates Project
  const handleCreateProject = async (e) => {
    e.preventDefault();
    setDialogError('');
    setIsCreatingProject(true);
    try {
      const res = await fetch('/api/projects/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle,
          description: newDesc,
          problemStatement: newProblem,
          requiredSkills: newSkills.split(',').map((s) => s.trim()),
          expectedOutcomes: newOutcomes,
          category: 'INDUSTRY_SPONSORED',
          ipStatus: 'CONFIDENTIAL',
          tags: ['Autonomous Rover', 'Next.js', 'Robotics'],
          maxTeamSize: 4,
          applicationDeadline: '2026-11-20T23:59:59.000Z',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit project');

      toast(data.message || 'Project opportunity created and pending Admin approval!', 'success');
      setShowCreateModal(false);
      setAllProjects((prev) => [data.project, ...prev]);
    } catch (err) {
      setDialogError(err.message);
    } finally {
      setIsCreatingProject(false);
    }
  };

  // Student: Submit Deliverable Action (Dedicated in-place functionality)
  const handleStudentSubmitDeliverable = async (e) => {
    e.preventDefault();
    if (!studentSubmitMilestone || !deliverableUrl) {
      setDialogError('Enter a deliverable URL.');
      return;
    }
    setDialogError('');
    setIsSubmittingDeliverable(true);
    try {
      const res = await fetch('/api/milestones/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: project.id,
          action: 'SUBMIT',
          submissionData: { milestoneId: studentSubmitMilestone.id, deliverableUrl },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Submission failed');

      toast('Deliverable submitted successfully!', 'success');
      const updatedMilestones = project.milestones.map((m) =>
        m.id === studentSubmitMilestone.id ? { ...m, status: 'SUBMITTED', deliverableUrl } : m
      );
      setProject((prev) => ({ ...prev, milestones: updatedMilestones }));
      setAllProjects((prev) =>
        prev.map((p) => (p.id === project.id ? { ...p, milestones: updatedMilestones } : p))
      );
      setStudentSubmitMilestone(null);
    } catch (err) {
      setDialogError(err.message);
    } finally {
      setIsSubmittingDeliverable(false);
    }
  };

  // Supervisor: Record Meeting Action (Dedicated in-place functionality)
  const handleSupervisorRecordMeeting = async (e) => {
    e.preventDefault();
    if (!meetingModalProject) return;
    if (!discussionPoints || !actionItems) {
      setDialogError('Enter the discussion points and action items.');
      return;
    }
    setDialogError('');
    setIsRecordingMeeting(true);
    try {
      const res = await fetch('/api/meetings/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: meetingModalProject.id,
          meetingDate,
          discussionPoints,
          actionItems,
          satisfactionRating,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to record meeting');

      toast('Meeting minutes recorded successfully!', 'success');
      const appendLog = (logs) => [data.log, ...(logs || [])];

      setProject((prev) =>
        prev.id === meetingModalProject.id ? { ...prev, supervisorLogs: appendLog(prev.supervisorLogs) } : prev
      );
      setAllProjects((prev) =>
        prev.map((p) => (p.id === meetingModalProject.id ? { ...p, supervisorLogs: appendLog(p.supervisorLogs) } : p))
      );
      setMeetingModalProject(null);
      setDiscussionPoints('');
      setActionItems('');
    } catch (err) {
      setDialogError(err.message);
    } finally {
      setIsRecordingMeeting(false);
    }
  };

  // Supervisor: Review Deliverable Action (Dedicated in-place functionality)
  const handleSupervisorReviewMilestone = async (milestoneId, status) => {
    if (!reviewModalProject) return;
    setDialogError('');
    setIsReviewingMilestone(true);
    try {
      const res = await fetch('/api/milestones/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: reviewModalProject.id,
          action: 'REVIEW',
          reviewData: { milestoneId, status, feedback: supervisorFeedback || 'Approved by supervisor.' },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Review failed');

      toast(`Milestone ${status === 'APPROVED' ? 'approved' : 'revision requested'}!`, 'success');
      const updateMilestones = (milestones) =>
        milestones?.map((m) =>
          m.id === milestoneId ? { ...m, status, feedback: supervisorFeedback || 'Approved by supervisor.' } : m
        );

      setReviewModalProject((prev) => (prev ? { ...prev, milestones: updateMilestones(prev.milestones) } : null));
      setProject((prev) =>
        prev.id === reviewModalProject.id ? { ...prev, milestones: updateMilestones(prev.milestones) } : prev
      );
      setAllProjects((prev) =>
        prev.map((p) => (p.id === reviewModalProject.id ? { ...p, milestones: updateMilestones(p.milestones) } : p))
      );
    } catch (err) {
      setDialogError(err.message);
    } finally {
      setIsReviewingMilestone(false);
    }
  };

  // Step 2: Admin Approves / Rejects Project
  const handleApproveProject = async (pId, action) => {
    setIsProcessingApproval(true);
    try {
      const res = await fetch('/api/projects/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId: pId, action }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Action failed');

      toast(data.message || 'Project status updated!', 'success');
      setAllProjects((prev) =>
        prev.map((p) => (p.id === pId ? { ...p, status: action === 'APPROVE' ? 'APPROVED' : 'ARCHIVED' } : p))
      );
      if (project.id === pId) {
        setProject((prev) => ({ ...prev, status: action === 'APPROVE' ? 'APPROVED' : 'ARCHIVED' }));
      }
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setIsProcessingApproval(false);
    }
  };

  // Step 4: Admin / Supervisor Allocates Team
  const handleAllocateTeam = async (pId, appId) => {
    setIsAllocatingTeam(true);
    try {
      const res = await fetch('/api/projects/allocate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId: pId, selectedApplicationId: appId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Allocation failed');

      toast(data.message || 'Team successfully allocated!', 'success');
      // Update project status AND all applications statuses in one go
      const updateProject = (p) => {
        if (p.id !== pId) return p;
        return {
          ...p,
          status: 'ALLOCATED',
          applications: p.applications.map((a) => ({
            ...a,
            status: a.id === appId ? 'ACCEPTED' : 'REJECTED',
          })),
        };
      };
      setProject((prev) => updateProject(prev));
      setAllProjects((prev) => prev.map(updateProject));
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setIsAllocatingTeam(false);
    }
  };

  // Admin: Reject a single application without allocating
  const handleRejectApplication = async (pId, appId) => {
    setIsRejectingApp(true);
    try {
      const res = await fetch('/api/projects/reject-application', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applicationId: appId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Rejection failed');

      toast('Application rejected.', 'success');
      const updateProject = (p) => {
        if (p.id !== pId) return p;
        return {
          ...p,
          applications: p.applications.map((a) =>
            a.id === appId ? { ...a, status: 'REJECTED' } : a
          ),
        };
      };
      setProject((prev) => updateProject(prev));
      setAllProjects((prev) => prev.map(updateProject));
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setIsRejectingApp(false);
    }
  };

  const handleDeleteProject = async (projectId, projectTitle) => {
    setDialogError('');
    setDeletingProjectId(projectId);
    try {
      const res = await fetch('/api/projects/delete', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Delete failed');

      toast(`Project "${projectTitle}" deleted permanently`, 'success');
      setAllProjects((prev) => prev.filter((p) => p.id !== projectId));
      setPendingDeleteProject(null);
      if (project.id === projectId) {
        const remaining = allProjects.filter((p) => p.id !== projectId);
        if (remaining.length > 0) setProject(remaining[0]);
      }
    } catch (err) {
      setDialogError(err.message || 'Failed to delete project');
    } finally {
      setDeletingProjectId(null);
    }
  };

  return (
    <div className="space-y-5 sm:space-y-7">
      <header className="relative z-10 rounded-2xl bg-stone-950 p-5 text-white sm:rounded-3xl sm:p-8 lg:p-10">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 hidden overflow-hidden rounded-3xl sm:block">
          <span className="absolute -right-28 -top-56 size-96 rounded-full border border-white/15" />
          <span className="absolute -right-12 -top-40 size-96 rounded-full border border-white/15" />
        </div>
        <div className={cn('grid items-start gap-6', showProjectPanel && 'lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-10')}>
          <div className="min-w-0">
            <p className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-orange-200">
              <RoleIcon className="size-4" aria-hidden="true" />
              {roleLabel}
            </p>
            <h1 className="max-w-2xl text-balance font-heading text-3xl font-normal leading-tight text-white sm:text-4xl lg:text-5xl">
              Welcome back, {user.name}
            </h1>
            <p className="mt-3 max-w-lg text-pretty text-sm leading-relaxed text-orange-100 sm:text-base">{roleDescription}</p>
            {user.department && <p className="mt-4 break-words text-sm text-orange-100">{user.department}</p>}
          </div>

          {showProjectPanel && (
            <div className="min-w-0 rounded-2xl border border-white/15 bg-orange-900 p-4 sm:p-5">
              <p className="text-xs font-medium text-orange-100">Viewing project</p>
              {canChooseProject ? (
                <details
                  ref={projectPickerRef}
                  className="group relative mt-2 min-w-0 rounded-xl border border-orange-700 bg-stone-950"
                  onKeyDown={(event) => {
                    if (event.key === 'Escape' && event.currentTarget.open) {
                      event.preventDefault();
                      closeProjectPicker();
                    }
                  }}
                >
                  <summary
                    ref={projectPickerSummaryRef}
                    className="flex h-11 cursor-pointer list-none items-center gap-3 rounded-xl px-3 text-sm font-medium text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-200 [&::-webkit-details-marker]:hidden"
                  >
                    {hasProject && <span className="sr-only">Change project. Currently viewing </span>}
                    <span className="min-w-0 flex-1 truncate" title={hasProject ? project.title : undefined}>{hasProject ? project.title : 'Select a project'}</span>
                    <ChevronDown className="size-4 shrink-0 text-orange-200 group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <ul aria-label="Projects" className="absolute inset-x-0 top-full z-20 mt-2 max-h-80 space-y-1 overflow-y-auto overscroll-contain rounded-xl border border-orange-700 bg-stone-950 p-1.5 shadow-xl">
                    {allProjects.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          aria-current={item.id === project.id || undefined}
                          onClick={() => handleSelectProject(item.id)}
                          className={cn(
                            'flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm text-white hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-200',
                            item.id === project.id && 'bg-orange-900 font-semibold'
                          )}
                        >
                          <span className="min-w-0 break-words">{item.title}</span>
                          {item.id === project.id && <CheckCircle2 className="size-4 shrink-0 text-orange-200" aria-hidden="true" />}
                        </button>
                      </li>
                    ))}
                  </ul>
                </details>
              ) : (
                <p className="mt-1 break-words text-sm font-semibold text-white">{hasProject ? project.title : 'No active project'}</p>
              )}
              <div className="mt-4 flex flex-wrap gap-2">
                {role === 'SPONSOR' && (
                  <Button
                    type="button"
                    variant="outline"
                    className="border-orange-700 bg-orange-800 text-white hover:border-orange-600 hover:bg-orange-700 hover:text-white"
                    onClick={() => setShowCreateModal(true)}
                  >
                    <PlusCircle className="size-4" aria-hidden="true" /> Post Problem Statement
                  </Button>
                )}

                <Link
                  href={hasProject ? `/workspace/${project.id}` : '/marketplace'}
                  className={cn(dashboardLink, 'border-white px-3 hover:border-orange-100 focus-visible:ring-orange-200 focus-visible:ring-offset-orange-900')}
                >
                  {hasProject ? 'Open Full Workspace' : 'Browse projects'}
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* ============================================================ */}
      {/* 1. STUDENT VIEW                                              */}
      {/* ============================================================ */}
      {role === 'STUDENT' && !hasProject && (
        <section aria-labelledby="student-allocation-heading" className={cn(sectionCard, 'border')}>
          <span className="mb-4 flex size-10 items-center justify-center rounded-xl bg-orange-50 text-orange-700">
            <FolderGit2 className="size-5" aria-hidden="true" />
          </span>
          <h2 id="student-allocation-heading" className="text-balance text-lg font-semibold text-slate-950">No capstone allocated yet</h2>
          <p className="mt-2 max-w-lg text-pretty text-sm leading-relaxed text-slate-600">
            Your project, milestones, and team will appear here after your team receives an allocation.
          </p>
          <Link href="/marketplace" className={cn(dashboardLink, 'mt-4')}>
            Browse projects <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </section>
      )}
      {role === 'STUDENT' && hasProject && (
        <div className="space-y-5 sm:space-y-6">
          <div className={metricGrid}>
            <DashboardMetric
              icon={FolderGit2}
              label="Allocated Capstone"
              value={(
                <Link
                  href={`/workspace/${project.id}`}
                  className="rounded-sm hover:text-orange-800 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700"
                >
                  {project.title}
                </Link>
              )}
              detail={project.category.replaceAll('_', ' ')}
              textValue
            />
            <DashboardMetric
              icon={CheckCircle2}
              label="Milestone Progress"
              value={`${progressPercent}%`}
              detail={`${approvedMilestones} of ${totalMilestones} milestones approved`}
            >
              <progress className="mt-3 block h-1.5 w-full accent-orange-600" value={progressPercent} max={100} aria-label="Milestone progress" />
            </DashboardMetric>
            <DashboardMetric
              icon={ShieldCheck}
              label="Originality Report"
              value={`${project.similarityScore ?? 12}%`}
              detail="Similarity score"
            />
            <DashboardMetric icon={Calendar} label="Supervisor Meetings" value={meetingCount} detail="Meeting logs recorded" />
          </div>

          <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <Card className={sectionCard}>
              <CardHeader className="flex flex-wrap items-start justify-between gap-3 space-y-0 pb-5 sm:flex-row sm:items-center">
                <div>
                  <CardTitle className="text-lg text-slate-950">Milestone deliverables</CardTitle>
                  <CardDescription>Submit links and review your supervisor’s feedback.</CardDescription>
                </div>
                {totalMilestones > 0 && (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      const firstPending = project.milestones.find((m) => m.status !== 'APPROVED') || project.milestones[0];
                      setStudentSubmitMilestone(firstPending);
                      setDeliverableUrl(firstPending.deliverableUrl || '');
                    }}
                  >
                    <Upload className="size-4" aria-hidden="true" /> Submit Deliverable
                  </Button>
                )}
              </CardHeader>
              <CardContent>
                {totalMilestones > 0 ? (
                  <ol className="divide-y divide-slate-100 border-t border-slate-100">
                    {project.milestones.map((m, idx) => (
                      <li key={m.id} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 py-5 last:pb-0 sm:gap-4">
                        <span className="flex size-8 items-center justify-center rounded-lg bg-orange-50 text-xs font-semibold tabular-nums text-orange-800" aria-hidden="true">
                          {idx + 1}
                        </span>
                        <div className="min-w-0 space-y-3">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <h4 className="min-w-0 flex-1 text-balance text-sm font-semibold text-slate-950 sm:text-base">{m.title}</h4>
                            <div className="flex flex-wrap items-center gap-2">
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
                                {m.status.replaceAll('_', ' ')}
                              </Badge>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setStudentSubmitMilestone(m);
                                  setDeliverableUrl(m.deliverableUrl || '');
                                }}
                              >
                                {m.deliverableUrl ? 'Update' : 'Submit'}
                              </Button>
                            </div>
                          </div>
                          <p className="text-pretty text-sm leading-relaxed text-slate-600">{m.description}</p>
                          {m.deliverableUrl && (
                            <a
                              href={m.deliverableUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              title={m.deliverableUrl}
                              className="inline-flex items-center gap-1.5 rounded text-sm font-medium text-orange-800 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
                            >
                              View submitted link <ExternalLink className="size-3.5" aria-hidden="true" />
                            </a>
                          )}
                          {m.feedback && (
                            <div className="rounded-xl border border-orange-100 bg-orange-50 p-3 text-sm leading-relaxed text-stone-950">
                              <p className="mb-1 font-semibold">Supervisor feedback</p>
                              <p className="text-pretty">{m.feedback}</p>
                            </div>
                          )}
                        </div>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-5 text-sm text-slate-600">
                    <p className="mb-3">No milestones are scheduled for this project.</p>
                    <Link href={`/workspace/${project.id}`} className={dashboardLink}>
                      Open workspace
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className={sectionCard}>
              <CardHeader className="pb-4">
                <CardTitle className="text-lg text-slate-950">Team roster</CardTitle>
                <CardDescription className="break-words">{project.allocatedTeam?.name || 'No team assigned'}</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="divide-y divide-slate-100">
                  {project.allocatedTeam?.members?.map(({ userId, user: member, isLeader }) => (
                    <li key={userId} className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-orange-50 text-sm font-semibold text-orange-800" aria-hidden="true">
                        {member.name.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('')}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="break-words text-sm font-semibold text-slate-950">{member.name}</p>
                        <p className="break-all text-xs text-slate-600">{member.email}</p>
                      </div>
                      {isLeader ? <Badge variant="info">Leader</Badge> : <span className="text-xs text-slate-600">Member</span>}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 2. SUPERVISOR VIEW                                           */}
      {/* ============================================================ */}
      {role === 'SUPERVISOR' && (
        <div className="space-y-5 sm:space-y-6">
          <div className={metricGrid}>
            <DashboardMetric icon={Users} label="Supervised Cohorts" value={supervisedProjectIds.size} />
            <DashboardMetric icon={FileCheck2} label="Milestones Reviewed" value={`${approvedMilestones} / ${totalMilestones}`} detail="Approved milestones" />
            <DashboardMetric icon={Calendar} label="Meeting Logs Recorded" value={meetingCount} />
            <DashboardMetric
              icon={Star}
              label="Average Satisfaction"
              value={averageRating !== null ? `${averageRating} / 5` : '—'}
              detail={averageRating !== null ? 'From supervisor meeting logs' : 'No meeting ratings yet'}
            />
          </div>

          <Card className={sectionCard}>
            <CardHeader className="pb-5">
              <CardTitle className="text-lg text-slate-950">All projects</CardTitle>
              <CardDescription>Open any workspace or manage the projects you supervise.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              {allProjects.map((p) => (
                  <article key={p.id} className="min-w-0 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h4 className="text-balance text-base font-semibold text-slate-950">{p.title}</h4>
                      <Badge variant={p.status === 'COMPLETED' || p.status === 'APPROVED' ? 'success' : 'default'}>{p.status.replaceAll('_', ' ')}</Badge>
                    </div>
                    <p className="max-w-3xl text-pretty text-sm leading-relaxed text-slate-600">{p.problemStatement}</p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
                      <span>{p.allocatedTeam?.name || 'No team assigned'}</span>
                      <span className="tabular-nums">{p.milestones?.length || 0} milestones · {p.supervisorLogs?.length || 0} meeting logs</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 pt-4">
                      {supervisedProjectIds.has(p.id) && (
                        <>
                          <Button variant="primary" size="sm" onClick={() => setMeetingModalProject(p)}>
                            <PlusCircle className="size-3.5" aria-hidden="true" /> Record Meeting Minutes
                          </Button>
                          <Button variant="secondary" size="sm" onClick={() => setReviewModalProject(p)}>
                            <FileCheck2 className="size-3.5" aria-hidden="true" /> Review Submissions
                          </Button>
                        </>
                      )}
                        <Link href={`/workspace/${p.id}`} className={dashboardLink}>Workspace <ArrowUpRight className="size-4" aria-hidden="true" /></Link>
                    </div>
                  </article>
                ))}
              {!allProjects.length && (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-5 text-sm text-slate-600">
                  <p className="mb-3">No projects are available yet.</p>
                  <Link href="/marketplace" className={dashboardLink}>Browse projects</Link>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* ============================================================ */}
      {/* 3. EXAMINER VIEW                                             */}
      {/* ============================================================ */}
      {role === 'EXAMINER' && (
        <div className="space-y-5 sm:space-y-6">
          <div className={metricGrid}>
            <DashboardMetric icon={FolderGit2} label="Projects to assess" value={allProjects.length} />
            <DashboardMetric icon={Users} label="Evaluators" value={allProjectEvaluations.length} detail={`${submittedEvaluationsCount} scores submitted`} />
            <DashboardMetric icon={FileCheck2} label="Average Score" value={`${calculatedExaminerAvg} / 100`} detail="Across project evaluations" />
            <DashboardMetric icon={ShieldCheck} label="Originality Report" value={`${project.similarityScore ?? 12}%`} detail="Similarity score" />
          </div>

          <Card className={sectionCard}>
            <CardHeader className="flex flex-wrap items-start justify-between gap-3 space-y-0 pb-5 sm:flex-row sm:items-center">
              <div>
                <CardTitle className="text-lg text-slate-950">Examiner rubric</CardTitle>
                <CardDescription>Score the project using the six assessment criteria.</CardDescription>
              </div>
              <Link href={hasProject ? `/evaluation?projectId=${project.id}` : '/evaluation'} className={cn(dashboardLink, 'border-orange-700 bg-orange-700 text-white hover:border-orange-800 hover:bg-orange-800')}>
                <FileCheck2 className="size-4" aria-hidden="true" /> Open Rubric Grading Tool
              </Link>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h4 className="text-balance text-base font-semibold text-slate-950">{project.title}</h4>
                  <Badge variant="info" className="tabular-nums">Average {calculatedExaminerAvg} / 100</Badge>
                </div>
                <dl className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
                  <div><dt className="text-slate-600">Project team</dt><dd className="font-medium text-slate-900">{project.allocatedTeam?.name || 'Unassigned'}</dd></div>
                  <div><dt className="text-slate-600">Supervisor</dt><dd className="font-medium text-slate-900">{project.supervisor?.name || 'Assigned faculty'}</dd></div>
                </dl>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* ============================================================ */}
      {/* 4. SPONSOR VIEW                                              */}
      {/* ============================================================ */}
      {role === 'SPONSOR' && (
        <div className="space-y-5 sm:space-y-6">
          <div className={metricGrid}>
            <DashboardMetric icon={Building} label="Sponsor" value={project.sponsor?.name || 'No sponsor assigned'} textValue />
            <DashboardMetric icon={FolderGit2} label="Challenge Statements" value={allProjects.length} detail="Projects in the portfolio" />
            <DashboardMetric icon={ShieldCheck} label="IP Status" value={(project.ipStatus || 'CONFIDENTIAL').replaceAll('_', ' ')} textValue />
            <DashboardMetric icon={Users} label="Allocated Cohort" value={project.allocatedTeam?.name || 'Pending allocation'} textValue />
          </div>

          <Card className={sectionCard}>
            <CardHeader className="flex flex-wrap items-start justify-between gap-3 space-y-0 pb-5 sm:flex-row sm:items-center">
              <div>
                <CardTitle className="text-lg text-slate-950">Selected project</CardTitle>
                <CardDescription>Project progress and intellectual property records.</CardDescription>
              </div>
              {hasProject && (
                <Button variant="outline" size="sm" onClick={() => setInspectModalProject(project)}>
                  <Eye className="size-4" aria-hidden="true" /> View Summary
                </Button>
              )}
            </CardHeader>
            <CardContent className="space-y-3">
              {hasProject ? (
                <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-balance text-base font-semibold text-slate-950">{project.title}</h4>
                    <Badge variant="default">{project.ipStatus.replaceAll('_', ' ')}</Badge>
                  </div>
                  <p className="max-w-3xl text-pretty text-sm leading-relaxed text-slate-600">{project.problemStatement}</p>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 text-sm">
                    <p className="text-slate-600">Faculty supervisor <span className="font-medium text-slate-900">{project.supervisor?.name || 'Assigned'}</span></p>
                    <Link href={`/workspace/${project.id}`} className={dashboardLink}>Open Full Workspace <ArrowUpRight className="size-4" aria-hidden="true" /></Link>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-5 text-sm text-slate-600">
                  <p className="mb-3">No projects are available yet.</p>
                  <Button type="button" size="sm" onClick={() => setShowCreateModal(true)}>Post Problem Statement</Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {(role === 'EXAMINER' || role === 'SPONSOR') && (
        <DashboardProjectList projects={allProjects} showGrading={role === 'EXAMINER'} />
      )}

      {/* ============================================================ */}
      {/* 5. ADMIN VIEW                                                */}
      {/* ============================================================ */}
      {role === 'ADMIN' && (
        <div className="space-y-5 sm:space-y-6">
          {/* Institutional Overview Statistics */}
          <div className={metricGrid}>
            <DashboardMetric icon={Users} label="Total Students" value={totalStudentsCount} detail="Allocated in cohorts" />
            <DashboardMetric icon={FolderGit2} label="Active Projects" value={activeProjectsCount} detail="Approved, underway, or completed" />
            <DashboardMetric icon={Building} label="Sponsors & Partners" value={uniqueSponsorsCount} />
            <DashboardMetric
              icon={FileCheck2}
              label="Pending Approvals"
              value={pendingApprovalsCount}
              detail={pendingApprovalsCount ? 'Waiting for admin review' : 'No proposals waiting for review'}
            />
          </div>

          {/* Project Approvals */}
          <Card className={sectionCard}>
            <CardHeader className="flex flex-row items-center justify-between pb-5">
              <div>
                <CardTitle className="text-lg text-slate-950">Project approvals and registry</CardTitle>
                <CardDescription>
                  Review project proposals before they appear in the marketplace.
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {allProjects.map((p) => (
                <div key={p.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-balance text-sm font-semibold text-slate-950 sm:text-base">{p.title}</h4>
                        <Badge variant={p.status === 'PENDING_APPROVAL' ? 'warning' : p.status === 'APPROVED' || p.status === 'COMPLETED' ? 'success' : 'default'}>
                          {p.status.replaceAll('_', ' ')}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-500">Sponsor: {p.sponsor?.name || 'Faculty Proposed'}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {p.status === 'PENDING_APPROVAL' ? (
                        <>
                          <Button
                            size="sm"
                            variant="primary"
                            isLoading={isProcessingApproval}
                            onClick={() => handleApproveProject(p.id, 'APPROVE')}
                          >
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            isLoading={isProcessingApproval}
                            onClick={() => handleApproveProject(p.id, 'REJECT')}
                          >
                            Reject
                          </Button>
                        </>
                      ) : null}
                      <Button size="sm" variant="outline" onClick={() => setInspectModalProject(p)}>
                        Inspect Details
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-gray-400 hover:text-red-600 p-2"
                        title="Delete Project"
                        aria-label={`Delete project ${p.title}`}
                        isLoading={deletingProjectId === p.id}
                        onClick={() => setPendingDeleteProject(p)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
              {!allProjects.length && (
                <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-5 text-sm text-slate-600">New sponsor proposals will appear here for review.</p>
              )}
            </CardContent>
          </Card>

          {/* Allocation Review */}
          <Card className={sectionCard}>
            <CardHeader className="pb-5">
              <CardTitle className="text-lg text-slate-950">Team applications and allocation</CardTitle>
              <CardDescription>
                Review team proposals and assign cohorts to projects.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {allProjects.some((p) => p.applications && p.applications.length > 0) ? (
                <div className="space-y-4">
                  {allProjects
                    .filter((p) => p.applications && p.applications.length > 0)
                    .map((p) => (
                      <div key={p.id} className="space-y-3 border-b border-slate-100 pb-5 last:border-0 last:pb-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="text-balance text-base font-semibold text-slate-950">{p.title}</h4>
                          <Badge variant="default">{p.status.replaceAll('_', ' ')}</Badge>
                        </div>
                        <div className="grid items-start gap-3 lg:grid-cols-2">
                          {p.applications.map((app) => (
                            <div key={app.id} className="min-w-0 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                              <div className="flex flex-wrap items-start justify-between gap-2">
                                <div>
                                  <h5 className="text-balance text-sm font-semibold text-slate-950">{app.teamName}</h5>
                                  <p className="text-xs text-slate-600">Team lead {app.leaderName}</p>
                                </div>
                                <Badge
                                  variant={
                                    app.status === 'ACCEPTED'
                                      ? 'success'
                                      : app.status === 'REJECTED'
                                      ? 'danger'
                                      : 'warning'
                                  }
                                >
                                  {app.status}
                                </Badge>
                              </div>
                              <p className="text-pretty rounded-lg border border-slate-200 bg-white p-3 text-sm leading-relaxed text-slate-700">
                                <strong className="mb-1 block">Proposal</strong> {app.proposal}
                              </p>

                              {/* Action row — only show buttons when not already rejected */}
                              {app.status !== 'REJECTED' && (
                                <div className="flex flex-wrap items-center gap-2">
                                  {app.status === 'ACCEPTED' ? (
                                    // Already accepted — show confirmation badge + re-allocate option
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      isLoading={isAllocatingTeam}
                                      onClick={() => handleAllocateTeam(p.id, app.id)}
                                    >
                                      Re-Allocate
                                    </Button>
                                  ) : (
                                    // Pending — show Accept & Reject
                                    <>
                                      <Button
                                        size="sm"
                                        variant="primary"
                                        isLoading={isAllocatingTeam}
                                        onClick={() => handleAllocateTeam(p.id, app.id)}
                                      >
                                        <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                                        Accept & Allocate
                                      </Button>
                                      <Button
                                        size="sm"
                                        variant="danger"
                                        isLoading={isRejectingApp}
                                        onClick={() => handleRejectApplication(p.id, app.id)}
                                      >
                                        <X className="w-3.5 h-3.5 mr-1" />
                                        Reject
                                      </Button>
                                    </>
                                  )}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                </div>
              ) : (
                <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-5 text-sm text-slate-600">Cohort applications will appear here after teams apply.</p>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL 1: Student Submit Deliverable                          */}
      {/* ============================================================ */}
      {studentSubmitMilestone && (
        <DashboardDialog
          title="Submit milestone deliverable"
          description={studentSubmitMilestone.title}
          onDismiss={() => dismissDialog(setStudentSubmitMilestone)}
          error={dialogError}
          busy={isDialogBusy}
        >
          <form onSubmit={handleStudentSubmitDeliverable} className="space-y-3 text-xs">
            <Input
              label="Deliverable URL"
              type="url"
              value={deliverableUrl}
              onChange={(e) => setDeliverableUrl(e.target.value)}
              placeholder="https://"
              required
            />
            <p className="text-xs tabular-nums text-slate-600">
              Milestone weight {studentSubmitMilestone.weightage}% · Due{' '}
              {formatDate(studentSubmitMilestone.dueDate)}
            </p>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
              <Button variant="ghost" size="sm" type="button" disabled={isDialogBusy} onClick={() => dismissDialog(setStudentSubmitMilestone)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" type="submit" isLoading={isSubmittingDeliverable}>
                <Upload className="w-3.5 h-3.5 mr-1" /> Submit Deliverable
              </Button>
            </div>
          </form>
        </DashboardDialog>
      )}

      {/* ============================================================ */}
      {/* MODAL 2: Supervisor Record Meeting Minutes                   */}
      {/* ============================================================ */}
      {meetingModalProject && (
        <DashboardDialog
          title="Record meeting minutes"
          description={meetingModalProject.title}
          onDismiss={() => dismissDialog(setMeetingModalProject)}
          error={dialogError}
          busy={isDialogBusy}
        >
          <form onSubmit={handleSupervisorRecordMeeting} className="space-y-3 text-xs">
            <Input
              label="Meeting Date"
              type="date"
              value={meetingDate}
              onChange={(e) => setMeetingDate(e.target.value)}
              required
            />
            <div>
              <label htmlFor="meeting-discussion" className="mb-1 block text-sm font-medium text-slate-700">
                Discussion Points & Progress
              </label>
              <textarea
                id="meeting-discussion"
                rows={3}
                value={discussionPoints}
                onChange={(e) => setDiscussionPoints(e.target.value)}
                placeholder="Summarize key topics discussed with the student team..."
                className="w-full rounded-md border border-gray-300 p-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-700/20 focus:border-orange-700"
                required
              />
            </div>
            <div>
              <label htmlFor="meeting-action-items" className="mb-1 block text-sm font-medium text-slate-700">
                Agreed Action Items
              </label>
              <textarea
                id="meeting-action-items"
                rows={3}
                value={actionItems}
                onChange={(e) => setActionItems(e.target.value)}
                placeholder="1. Action item 1&#10;2. Action item 2..."
                className="w-full rounded-md border border-gray-300 p-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-700/20 focus:border-orange-700"
                required
              />
            </div>
            <div>
              <label htmlFor="meeting-progress-rating" className="mb-1 block text-sm font-medium text-slate-700">
                Student Progress Rating (1-5)
              </label>
              <select
                id="meeting-progress-rating"
                value={satisfactionRating}
                onChange={(e) => setSatisfactionRating(Number(e.target.value))}
                className="w-full rounded-md border border-gray-300 p-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-700/20 focus:border-orange-700"
              >
                <option value={5}>5 Stars – Exemplary Progress</option>
                <option value={4}>4 Stars – Good Progress</option>
                <option value={3}>3 Stars – Satisfactory</option>
                <option value={2}>2 Stars – Needs Improvement</option>
                <option value={1}>1 Star – Critical Bottlenecks</option>
              </select>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
              <Button variant="ghost" size="sm" type="button" disabled={isDialogBusy} onClick={() => dismissDialog(setMeetingModalProject)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" type="submit" isLoading={isRecordingMeeting}>
                Save Meeting Minutes
              </Button>
            </div>
          </form>
        </DashboardDialog>
      )}

      {/* ============================================================ */}
      {/* MODAL 3: Supervisor Review Submissions                       */}
      {/* ============================================================ */}
      {reviewModalProject && (
        <DashboardDialog
          title="Review milestone deliverables"
          description={reviewModalProject.title}
          onDismiss={() => dismissDialog(setReviewModalProject)}
          error={dialogError}
          busy={isDialogBusy}
        >
          <div className="mb-4 space-y-3">
            {reviewModalProject.milestones && reviewModalProject.milestones.length > 0 ? (
              reviewModalProject.milestones.map((m, idx) => (
                <div key={m.id} className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-gray-900 text-sm">
                      {idx + 1}. {m.title}
                    </span>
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
                  </div>
                  <p className="text-gray-500">{m.description}</p>
                  {m.deliverableUrl && (
                    <div>
                      <a
                        href={m.deliverableUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={m.deliverableUrl}
                        className="inline-flex items-center gap-1 rounded font-medium text-orange-800 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
                      >
                        View submitted link <ExternalLink className="size-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  )}
                  <div className="pt-2 border-t border-gray-200 space-y-2">
                    <Input
                      id={`review-feedback-${m.id}`}
                      label="Supervisor feedback"
                      placeholder="Supervisor evaluation feedback..."
                      defaultValue={m.feedback || supervisorFeedback}
                      onChange={(e) => setSupervisorFeedback(e.target.value)}
                      className="h-8 text-xs"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        size="sm"
                        variant="primary"
                        isLoading={isReviewingMilestone}
                        onClick={() => handleSupervisorReviewMilestone(m.id, 'APPROVED')}
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        isLoading={isReviewingMilestone}
                        onClick={() => handleSupervisorReviewMilestone(m.id, 'REVISION_REQUESTED')}
                      >
                        Request Revision
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-gray-400 text-center py-4">No milestones found on this project.</p>
            )}
          </div>

          <div className="flex justify-end pt-2 border-t border-gray-100">
            <Button variant="ghost" size="sm" disabled={isDialogBusy} onClick={() => dismissDialog(setReviewModalProject)}>
              Close
            </Button>
          </div>
        </DashboardDialog>
      )}

      {/* ============================================================ */}
      {/* MODAL 4: Admin / Sponsor Inspect Project Details            */}
      {/* ============================================================ */}
      {inspectModalProject && (
        <DashboardDialog
          title={inspectModalProject.title}
          onDismiss={() => dismissDialog(setInspectModalProject)}
          error={dialogError}
        >
          <div className="mb-4 flex flex-wrap gap-2">
            <Badge variant="default">{inspectModalProject.category?.replaceAll('_', ' ')}</Badge>
            <Badge variant="info">{inspectModalProject.status.replaceAll('_', ' ')}</Badge>
            <Badge variant="default">IP: {inspectModalProject.ipStatus.replaceAll('_', ' ')}</Badge>
          </div>
          <div className="space-y-3 text-xs text-gray-700">
            <div className="p-3 rounded-lg bg-gray-50 border border-gray-200 space-y-1">
              <p className="font-semibold text-gray-900">Problem Statement:</p>
              <p className="text-gray-600 leading-relaxed">{inspectModalProject.problemStatement}</p>
            </div>

            {inspectModalProject.expectedOutcomes && (
              <div className="p-3 rounded-lg bg-gray-50 border border-gray-200 space-y-1">
                <p className="font-semibold text-gray-900">Expected Outcomes:</p>
                <p className="text-gray-600">{inspectModalProject.expectedOutcomes}</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="p-2.5 rounded border border-gray-200">
                <span className="text-gray-400 block text-[11px]">Sponsor</span>
                <span className="font-semibold text-gray-900">{inspectModalProject.sponsor?.name || 'Faculty Proposed'}</span>
              </div>
              <div className="p-2.5 rounded border border-gray-200">
                <span className="text-gray-400 block text-[11px]">Faculty Supervisor</span>
                <span className="font-semibold text-gray-900">{inspectModalProject.supervisor?.name || 'Assigned'}</span>
              </div>
            </div>

            <div className="p-2.5 rounded border border-gray-200">
              <span className="text-gray-400 block text-[11px]">Allocated Cohort</span>
              <span className="font-semibold text-gray-900">
                {inspectModalProject.allocatedTeam?.name || 'Pending Allocation'}
              </span>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
            <Link href={`/workspace/${inspectModalProject.id}`} className={dashboardLink}>
              <FolderGit2 className="size-4" aria-hidden="true" /> Open Full Workspace
            </Link>
            <Button variant="ghost" size="sm" onClick={() => dismissDialog(setInspectModalProject)}>
              Close
            </Button>
          </div>
        </DashboardDialog>
      )}

      {/* ============================================================ */}
      {/* MODAL 5: Sponsor Post Problem Statement                      */}
      {/* ============================================================ */}
      {showCreateModal && (
        <DashboardDialog
          title="Post problem statement"
          description="Describe the challenge and the expected outcome."
          onDismiss={() => dismissDialog(setShowCreateModal, false)}
          error={dialogError}
          busy={isDialogBusy}
        >
          <form onSubmit={handleCreateProject} className="space-y-3 text-xs">
            <Input
              label="Project Title"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              required
            />
            <div>
              <label htmlFor="proposal-problem" className="mb-1 block text-sm font-medium text-slate-700">
                Problem Statement
              </label>
              <textarea
                id="proposal-problem"
                rows={3}
                value={newProblem}
                onChange={(e) => setNewProblem(e.target.value)}
                className="w-full rounded-md border border-gray-300 p-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-700/20 focus:border-orange-700"
                required
              />
            </div>
            <div>
              <label htmlFor="proposal-description" className="mb-1 block text-sm font-medium text-slate-700">
                Description & Objectives
              </label>
              <textarea
                id="proposal-description"
                rows={2}
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                className="w-full rounded-md border border-gray-300 p-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-700/20 focus:border-orange-700"
                required
              />
            </div>
            <Input
              label="Required Skills (comma separated)"
              value={newSkills}
              onChange={(e) => setNewSkills(e.target.value)}
            />
            <Input
              label="Expected Outcomes"
              value={newOutcomes}
              onChange={(e) => setNewOutcomes(e.target.value)}
            />
            <div className="grid grid-cols-2 gap-3">
              <Input label="Max Team Size" type="number" defaultValue={4} />
              <Input label="Deadline" type="date" defaultValue="2026-11-20" />
            </div>
            <p className="rounded-lg border border-orange-100 bg-orange-50 p-3 text-sm text-orange-900">An administrator reviews this proposal before it is approved.</p>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
              <Button variant="ghost" size="sm" type="button" disabled={isDialogBusy} onClick={() => dismissDialog(setShowCreateModal, false)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" type="submit" isLoading={isCreatingProject}>
                Submit Opportunity
              </Button>
            </div>
          </form>
        </DashboardDialog>
      )}
      {pendingDeleteProject && (
        <DashboardDialog
          title="Delete this project?"
          description={`“${pendingDeleteProject.title}” and its project records will be deleted permanently.`}
          onDismiss={() => dismissDialog(setPendingDeleteProject)}
          error={dialogError}
          role="alertdialog"
          busy={isDialogBusy}
        >
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="outline" disabled={isDialogBusy} onClick={() => dismissDialog(setPendingDeleteProject)}>Cancel</Button>
            <Button type="button" variant="danger" isLoading={isDialogBusy} onClick={() => handleDeleteProject(pendingDeleteProject.id, pendingDeleteProject.title)}>Delete project</Button>
          </div>
        </DashboardDialog>
      )}
    </div>
  );
}
