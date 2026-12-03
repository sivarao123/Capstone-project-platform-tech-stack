import { NextResponse } from 'next/server';
import { demoAccountPasswordHash, studentProjectDemoPasswordHash } from '../../../../../scripts/demo-accounts.js';
import { setAuthCookie, signToken, verifyPassword } from '@/lib/auth';
import { demoAccounts } from '@/lib/demo-accounts';
import { isLocalDemoHost } from '@/lib/local-demo-sign-in';
import { prisma } from '@/lib/prisma';
import { studentDemoProjects } from '@/lib/student-demo-projects';
import { userRoleSchema } from '@/lib/validations';

export async function POST(request) {
  const host = request.headers.get('host');
  const requestUrl = new URL(request.url);
  const isHttp = requestUrl.protocol === 'http:' || requestUrl.protocol === 'https:';
  if (!isHttp || !isLocalDemoHost(host) || !isLocalDemoHost(requestUrl.host)) {
    return NextResponse.json({ error: 'Demo sign-in is available only on the local development server.' }, { status: 403 });
  }

  const localUrl = new URL(`${requestUrl.protocol}//${host}`);
  if (localUrl.port !== requestUrl.port || request.headers.get('origin') !== localUrl.origin) {
    return NextResponse.json({ error: 'Demo sign-in requires a same-origin request.' }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const result = userRoleSchema.safeParse(body?.role);
  if (!result.success) {
    return NextResponse.json({ error: 'Select a role.' }, { status: 400 });
  }

  const action = body.action;
  if (action !== undefined && action !== 'autofill') {
    return NextResponse.json({ error: 'Unsupported demo action.' }, { status: 400 });
  }

  const role = result.data;
  const { studentProjectId } = body;
  const studentProject = studentDemoProjects.find(({ projectId }) => projectId === studentProjectId);
  if (studentProjectId !== undefined && (role !== 'STUDENT' || action === 'autofill' || !studentProject)) {
    return NextResponse.json({ error: 'Choose a valid student project for demo sign-in.' }, { status: 400 });
  }

  const account = studentProject
    ? {
        id: studentProject.studentId,
        teamMemberships: {
          some: {
            teamId: studentProject.teamId,
            team: { allocatedProject: { id: studentProject.projectId } },
          },
        },
      }
    : demoAccounts[role.toLowerCase()];
  const expectedPasswordHash = studentProject && studentProject.studentId !== demoAccounts.student.id
    ? studentProjectDemoPasswordHash
    : demoAccountPasswordHash;

  try {
    const fixture = await prisma.user.findUnique({
      where: { ...account, role },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        department: true,
        passwordHash: true,
      },
    });

    const password = process.env.CAPSTONEHUB_LOCAL_DEMO_PASSWORD;
    const isPrimaryFixture = expectedPasswordHash === demoAccountPasswordHash;
    const configuredPasswordMatches = Boolean(
      fixture && isPrimaryFixture && password &&
      (action === 'autofill' || fixture.passwordHash !== expectedPasswordHash) &&
      await verifyPassword(password, fixture.passwordHash)
    );

    if (!fixture || (fixture.passwordHash !== expectedPasswordHash && !configuredPasswordMatches)) {
      return NextResponse.json({ error: 'The selected demo account is unavailable.' }, { status: 404 });
    }

    if (action === 'autofill') {
      if (!configuredPasswordMatches) {
        return NextResponse.json({ error: 'Demo autofill is unavailable.' }, { status: 404 });
      }

      return NextResponse.json(
        { email: fixture.email, password },
        { headers: { 'Cache-Control': 'no-store' } },
      );
    }

    const { id, email, name, department } = fixture;
    await setAuthCookie(signToken({ userId: id, email, name, role: fixture.role }));

    return NextResponse.json({ user: { id, email, name, role: fixture.role, department } });
  } catch (error) {
    console.error('Demo login error:', error);
    return NextResponse.json({ error: 'Unable to sign in to the demo account.' }, { status: 500 });
  }
}
