import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { DashboardRoleActions } from './dashboard-role-actions';

export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  const isStudent = user.role === 'STUDENT';
  const allProjects = isStudent
    ? await prisma.project.findMany({
      where: { allocatedTeam: { is: { members: { some: { userId: user.id } } } } },
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      take: 1,
      select: {
        id: true,
        title: true,
        category: true,
        similarityScore: true,
        allocatedTeam: {
          select: {
            name: true,
            members: { select: { userId: true, isLeader: true, user: { select: { name: true, email: true } } } },
          },
        },
        milestones: { orderBy: { dueDate: 'asc' } },
        supervisorLogs: { select: { satisfactionRating: true } },
      },
    })
    : await prisma.project.findMany({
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
        evaluations: true,
      },
    });

  const fallbackProject = {
    id: 'none',
    title: 'No Active Projects Available',
    description: 'No capstone projects are currently assigned or active.',
    problemStatement: 'No active problem statement.',
    category: 'INDUSTRY_SPONSORED',
    status: 'ARCHIVED',
    ipStatus: 'OPEN_SOURCE',
    tags: [],
    milestones: [],
    supervisorLogs: [],
    evaluations: [],
    applications: [],
  };

  // Find the project relevant to this user based on role:
  let activeProject = isStudent ? allProjects[0] ?? fallbackProject : null;

  if (user.role === 'SUPERVISOR') {
    activeProject =
      allProjects.find(
        (p) =>
          (p.supervisorId === user.id || p.supervisor?.id === user.id || p.supervisor?.email === user.email) &&
          p.id === 'smart-campus-nav'
      ) ||
      allProjects.find(
        (p) => p.supervisorId === user.id || p.supervisor?.id === user.id || p.supervisor?.email === user.email
      );
  } else if (user.role === 'SPONSOR') {
    activeProject = allProjects.find(
      (p) => p.sponsorId === user.id || p.sponsor?.id === user.id || p.sponsor?.email === user.email
    );
  }

  if (!activeProject) {
    activeProject = allProjects.find((p) => p.id === 'smart-campus-nav') || allProjects[0] || fallbackProject;
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 sm:py-8 lg:px-8">
      <DashboardRoleActions
        key={isStudent ? `${user.id}:${activeProject.id}` : undefined}
        user={user}
        project={activeProject}
        allProjects={allProjects}
      />
    </div>
  );
}
