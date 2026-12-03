import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { ProjectWorkspaceInteractive } from './workspace-interactive';

export default async function ProjectWorkspacePage({ params }) {
  const { id } = await params;
  const user = await getCurrentUser();

  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      sponsor: true,
      supervisor: true,
      allocatedTeam: {
        include: {
          members: { include: { user: true } },
        },
      },
      applications: true,
      milestones: { orderBy: { dueDate: 'asc' } },
      supervisorLogs: { orderBy: { meetingDate: 'desc' } },
      evaluations: {
        include: { examiner: true },
      },
    },
  });

  if (!project) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-7 sm:px-6 lg:px-8 lg:py-9">
      <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-sm text-slate-600">
        <Link href="/dashboard" className="shrink-0 rounded-sm font-medium transition-colors hover:text-orange-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600">Dashboard</Link>
        <ChevronRight className="size-3.5 shrink-0 text-slate-400" aria-hidden="true" />
        <Link href="/marketplace" className="shrink-0 rounded-sm font-medium transition-colors hover:text-orange-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600">Marketplace</Link>
        <ChevronRight className="size-3.5 shrink-0 text-slate-400" aria-hidden="true" />
        <span aria-current="page" className="truncate font-semibold text-slate-900">{project.title}</span>
      </nav>

      <ProjectWorkspaceInteractive project={project} currentUser={user} />
    </div>
  );
}
