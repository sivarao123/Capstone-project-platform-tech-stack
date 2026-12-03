// @vitest-environment happy-dom
import React from 'react';
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import DashboardPage from '@/app/dashboard/page';
import Providers from '@/components/providers';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { studentDemoProjects } from '@/lib/student-demo-projects';

vi.mock('@/lib/auth', () => ({ getCurrentUser: vi.fn() }));

const projects = studentDemoProjects.map(({ projectId, title, studentId, teamId }, index) => ({
  id: projectId,
  title,
  category: 'INDUSTRY_SPONSORED',
  status: 'COMPLETED',
  ipStatus: 'OPEN_SOURCE',
  problemStatement: 'A sample capstone project.',
  supervisorId: index === 0 ? 'supervisor' : 'another-supervisor',
  sponsorId: index === 0 ? 'sponsor' : 'another-sponsor',
  allocatedTeamId: teamId,
  allocatedTeam: {
    name: `Capstone team ${index + 1}`,
    members: [{ userId: studentId, isLeader: true, user: { name: 'Test Student', email: 'student@example.test' } }],
  },
  milestones: [],
  applications: [],
  supervisorLogs: [],
  evaluations: [],
}));

async function renderDashboard(role) {
  const id = role === 'STUDENT' ? studentDemoProjects.at(-1).studentId : role.toLowerCase();
  getCurrentUser.mockResolvedValue({ id, role, name: 'Dashboard Tester' });
  prisma.project.findMany.mockImplementation(async ({ where, take }) => {
    const userId = where?.allocatedTeam?.is?.members?.some?.userId;
    const userProjects = userId
      ? projects.filter((project) => project.allocatedTeam.members.some((member) => member.userId === userId))
      : projects;
    return userProjects.slice(0, take);
  });

  const page = await DashboardPage();
  return render(<Providers>{page}</Providers>);
}

describe('dashboard project visibility', () => {
  it('shows only the allocated project on the student dashboard', async () => {
    await renderDashboard('STUDENT');

    expect(screen.getAllByText(projects.at(-1).title)[0]).toBeVisible();
    for (const { title } of projects.slice(0, -1)) {
      expect(screen.queryByText(title)).not.toBeInTheDocument();
    }
    expect(screen.queryByRole('heading', { name: 'All projects' })).not.toBeInTheDocument();
  });

  it.each(['SUPERVISOR', 'EXAMINER', 'SPONSOR'])('shows all projects for %s with the picker closed', async (role) => {
    const { container } = await renderDashboard(role);

    const picker = container.querySelector('details');
    expect(picker).toBeInTheDocument();
    expect(picker).not.toHaveAttribute('open');
    expect(screen.getByRole('heading', { name: 'All projects' })).toBeVisible();

    for (const { id, title } of projects) {
      const visibleTitle = screen.getAllByText(title).find((element) => !picker.contains(element));
      expect(visibleTitle).toBeVisible();
      const workspace = role === 'SUPERVISOR'
        ? within(visibleTitle.closest('article')).getByRole('link', { name: 'Workspace' })
        : screen.getByRole('link', { name: `Open workspace for ${title}` });
      expect(workspace).toHaveAttribute('href', `/workspace/${id}`);
    }
  });

  it('shows supervision actions only for the assigned project', async () => {
    await renderDashboard('SUPERVISOR');

    for (const name of ['Record Meeting Minutes', 'Review Submissions']) {
      const controls = screen.getAllByRole('button', { name });
      expect(controls).toHaveLength(1);
      expect(controls[0].closest('article')).toHaveTextContent(projects[0].title);
    }
  });

  it('shows each project in the admin registry', async () => {
    await renderDashboard('ADMIN');

    expect(screen.getByRole('heading', { name: 'Project approvals and registry' })).toBeVisible();
    for (const { title } of projects) {
      expect(screen.getByRole('heading', { name: title, exact: true })).toBeVisible();
    }
  });
});
