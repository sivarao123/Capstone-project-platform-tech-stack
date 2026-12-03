'use client';

import { useCallback, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Bookmark,
  Building2,
  GraduationCap,
  Search,
  X,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/context/toast-context';
import { cn } from '@/lib/utils';

const categories = [
  { id: 'ALL', label: 'All projects' },
  { id: 'INDUSTRY_SPONSORED', label: 'Industry' },
  { id: 'ACADEMIC_RESEARCH', label: 'Research' },
  { id: 'ENTREPRENEURSHIP_CAPSTONE', label: 'Entrepreneurship' },
];

const categoryLabels = {
  INDUSTRY_SPONSORED: 'Industry sponsored',
  ACADEMIC_RESEARCH: 'Academic research',
  ENTREPRENEURSHIP_CAPSTONE: 'Entrepreneurship',
};

const workspaceLinkStyle = 'inline-flex min-h-10 items-center gap-1.5 rounded-md py-1.5 text-sm font-semibold text-orange-800 hover:text-stone-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 focus-visible:ring-offset-2';

function ProjectCard({ project, bookmarked, onBookmark, currentRole, onApply }) {
  const href = '/workspace/' + project.id;
  const hasTeam = Boolean(project.allocatedTeamId);
  const isOpen = !hasTeam || project.status === 'APPROVED';

  return (
    <Card className="flex h-full flex-col gap-4 border-slate-200 p-5 hover:border-orange-200 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <span className="pt-2 text-xs font-semibold uppercase text-orange-800">
          {categoryLabels[project.category]}
        </span>
        <button
          type="button"
          aria-pressed={bookmarked}
          aria-label={'Bookmark ' + project.title}
          onClick={() => onBookmark(project.id)}
          className={cn(
            'grid size-10 shrink-0 place-items-center rounded-xl border text-slate-500 hover:border-orange-200 hover:text-orange-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 focus-visible:ring-offset-2',
            bookmarked ? 'border-orange-200 bg-orange-50 text-orange-800' : 'border-slate-200 bg-white',
          )}
        >
          <Bookmark className={cn('size-4', bookmarked && 'fill-current')} aria-hidden="true" />
        </button>
      </div>

      <div className="space-y-2">
        <h2 className="text-balance text-xl font-semibold leading-snug text-slate-950">
          <Link href={href} className="rounded-sm hover:text-orange-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600">
            {project.title}
          </Link>
        </h2>
        <p className="line-clamp-3 text-pretty text-sm leading-relaxed text-slate-600">
          {project.problemStatement}
        </p>
      </div>

      {project.requiredSkills.length > 0 && (
        <ul aria-label="Required skills" className="flex flex-wrap gap-1.5">
          {project.requiredSkills.map((skill) => (
            <li key={skill} className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-700">
              {skill}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-auto space-y-4 pt-1">
        <dl className="space-y-2 border-t border-slate-100 pt-4 text-sm">
          {project.sponsor && (
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <dt className="flex items-center gap-2 text-slate-600">
                <Building2 className="size-4" aria-hidden="true" /> Sponsor
              </dt>
              <dd className="font-medium text-slate-900">{project.sponsor.name}</dd>
            </div>
          )}
          {project.supervisor && (
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <dt className="flex items-center gap-2 text-slate-600">
                <GraduationCap className="size-4" aria-hidden="true" /> Supervisor
              </dt>
              <dd className="font-medium text-slate-900">{project.supervisor.name}</dd>
            </div>
          )}
          <div className="flex items-center justify-between gap-3">
            <dt className="text-slate-600">Status</dt>
            <dd><Badge variant={isOpen ? 'success' : 'default'}>{isOpen ? 'Open' : 'Allocated'}</Badge></dd>
          </div>
        </dl>

        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-slate-100 pt-3">
          <Link href={href} className={workspaceLinkStyle}>
            Workspace <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
          {!currentRole && (
            <Link href="/login" className={workspaceLinkStyle}>
              Sign in to apply
            </Link>
          )}
          {currentRole === 'STUDENT' && (
            <Button
              type="button"
              variant={hasTeam ? 'outline' : 'primary'}
              onClick={() => onApply(project)}
              className="min-h-10"
            >
              {hasTeam ? 'Apply anyway' : 'Apply'}
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}

function ApplicationDialog({ project, onClose }) {
  const { toast } = useToast();
  const dialogRef = useRef(null);
  const [teamName, setTeamName] = useState('');
  const [proposal, setProposal] = useState('');
  const [error, setError] = useState('');
  const [isApplying, setIsApplying] = useState(false);

  const openDialog = useCallback((dialog) => {
    dialogRef.current = dialog;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  async function submitApplication(event) {
    event.preventDefault();
    if (isApplying) return;

    if (!proposal.trim()) {
      setError('Enter your proposed solution.');
      return;
    }

    setIsApplying(true);
    setError('');
    try {
      const response = await fetch('/api/projects/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: project.id,
          teamName: teamName.trim(),
          proposal: proposal.trim(),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || 'Could not submit your application. Try again.');
        return;
      }

      toast(data.message || 'Application submitted.', 'success');
      dialogRef.current?.close();
    } catch {
      setError('Could not submit your application. Try again.');
    } finally {
      setIsApplying(false);
    }
  }

  return (
    <dialog
      ref={openDialog}
      aria-labelledby="application-title"
      aria-describedby="application-project"
      onClose={onClose}
      onCancel={(event) => { if (isApplying) event.preventDefault(); }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-3xl border border-slate-200 bg-white p-0 text-slate-950 shadow-xl backdrop:bg-slate-950/50"
    >
      <form onSubmit={submitApplication} className="space-y-5 p-5 sm:p-7">
        <header className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 id="application-title" className="text-balance text-xl font-semibold">Apply to this project</h2>
            <p id="application-project" className="mt-1 text-pretty text-sm text-slate-600">{project.title}</p>
          </div>
          <button
            type="button"
            aria-label="Close application"
            disabled={isApplying}
            onClick={() => dialogRef.current?.close()}
            className="grid size-10 shrink-0 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 disabled:opacity-50"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </header>

        <Input
          label="Team name (optional)"
          id="application-team-name"
          value={teamName}
          onChange={(event) => setTeamName(event.target.value)}
          autoComplete="organization"
        />
        <div className="space-y-1.5">
          <label htmlFor="application-proposal" className="block text-sm font-medium text-slate-800">
            Proposed solution
          </label>
          <textarea
            id="application-proposal"
            required
            rows={5}
            value={proposal}
            onChange={(event) => setProposal(event.target.value)}
            placeholder="Describe your team’s approach to this challenge."
            className="block w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-950 outline-none placeholder:text-slate-500 focus:border-orange-600 focus:ring-2 focus:ring-orange-100"
          />
        </div>

        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}

        <footer className="flex flex-wrap justify-end gap-2 border-t border-slate-200 pt-4">
          <Button type="button" variant="ghost" disabled={isApplying} onClick={() => dialogRef.current?.close()}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isApplying}>
            {isApplying ? 'Submitting application' : 'Submit application'}
          </Button>
        </footer>
      </form>
    </dialog>
  );
}

export function MarketplaceClientFilter({ projects, currentRole, initialCategory, initialQuery }) {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [category, setCategory] = useState(() =>
    categories.some(({ id }) => id === initialCategory) ? initialCategory : 'ALL',
  );
  const [bookmarkedIds, setBookmarkedIds] = useState([]);
  const [applicationProject, setApplicationProject] = useState(null);
  const searchInputRef = useRef(null);

  const query = searchTerm.trim().toLowerCase();
  const filteredProjects = projects.filter((project) => {
    if (category !== 'ALL' && project.category !== category) return false;
    if (!query) return true;
    return [
      project.title,
      project.problemStatement,
      project.description,
      ...project.requiredSkills,
      ...project.tags,
    ].some((field) => field.toLowerCase().includes(query));
  });

  function clearFilters() {
    setSearchTerm('');
    setCategory('ALL');
    searchInputRef.current?.focus();
  }

  function toggleBookmark(id) {
    if (bookmarkedIds.includes(id)) {
      setBookmarkedIds((previous) => previous.filter((bookmark) => bookmark !== id));
      toast('Bookmark removed.', 'info');
    } else {
      setBookmarkedIds((previous) => [...previous, id]);
      toast('Project bookmarked.', 'success');
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <div role="search" className="relative w-full lg:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
          <Input
            ref={searchInputRef}
            type="search"
            aria-label="Search projects"
            placeholder="Search projects or skills"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            className="min-h-11 rounded-xl border-slate-300 pl-10"
          />
        </div>

        <div role="group" aria-label="Filter projects by category" className="flex flex-wrap items-center gap-1.5">
          {categories.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={category === id}
              onClick={() => setCategory(id)}
              className={cn(
                'min-h-10 rounded-lg px-3 py-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 focus-visible:ring-offset-2',
                category === id ? 'bg-orange-700 text-white' : 'text-slate-700 hover:bg-orange-50 hover:text-orange-900',
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {projects.length > 0 && (
        <p role="status" className="px-1 text-sm tabular-nums text-slate-600">
          {filteredProjects.length} {filteredProjects.length === 1 ? 'project' : 'projects'}
        </p>
      )}

      {filteredProjects.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              bookmarked={bookmarkedIds.includes(project.id)}
              onBookmark={toggleBookmark}
              currentRole={currentRole}
              onApply={setApplicationProject}
            />
          ))}
        </div>
      ) : (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center">
          <Search className="mx-auto mb-4 size-6 text-orange-700" aria-hidden="true" />
          <h2 className="text-balance text-lg font-semibold text-slate-950">
            {projects.length ? 'No matching projects' : 'No projects available yet'}
          </h2>
          {projects.length > 0 ? (
            <>
              <p className="mt-2 text-pretty text-sm text-slate-600">Try a different search or category.</p>
              <Button type="button" variant="outline" className="mt-4" onClick={clearFilters}>
                Clear filters
              </Button>
            </>
          ) : (
            <Link href="/showcase" className={cn(workspaceLinkStyle, 'mt-3')}>
              Browse the showcase <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          )}
        </section>
      )}

      {applicationProject && (
        <ApplicationDialog project={applicationProject} onClose={() => setApplicationProject(null)} />
      )}
    </div>
  );
}
