import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { randomUUID } from 'node:crypto';
import { POST } from '@/app/api/auth/demo/route';
import { setAuthCookie, verifyPassword, verifyToken } from '@/lib/auth';
import { demoAccounts } from '@/lib/demo-accounts';
import { isLocalDemoHost } from '@/lib/local-demo-sign-in';
import { prisma } from '@/lib/prisma';
import { studentDemoProjects } from '@/lib/student-demo-projects';
import { demoAccountPasswordHash, studentProjectDemoPasswordHash } from '../../../../scripts/demo-accounts.js';

vi.mock('@/lib/auth', async (importOriginal) => ({
  ...(await importOriginal()),
  setAuthCookie: vi.fn(),
  verifyPassword: vi.fn(),
}));
vi.unmock('next/server');

const localOrigin = 'http://127.0.0.1:3000';

function makeRequest({
  role = 'STUDENT',
  action,
  studentProjectId,
  host = '127.0.0.1:3000',
  origin = localOrigin,
  url = localOrigin,
} = {}) {
  const headers = new Headers({ host, 'Content-Type': 'application/json' });
  if (origin !== null) {
    headers.set('origin', origin);
  }

  return new Request(`${url}/api/auth/demo`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ role, action, studentProjectId }),
  });
}

describe('POST /api/auth/demo', () => {
  beforeEach(() => {
    vi.stubEnv('NODE_ENV', 'development');
    vi.stubEnv('CAPSTONEHUB_LOCAL_DEMO_PASSWORD', undefined);
    prisma.user.findUnique.mockReset();
    setAuthCookie.mockClear();
    verifyPassword.mockReset();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it.each(Object.entries(demoAccounts))('creates a session for the configured %s fixture', async (accountKey, account) => {
    const role = accountKey.toUpperCase();
    const user = { ...account, role, name: 'Demo account', department: 'Demo department' };
    prisma.user.findUnique.mockResolvedValue({ ...user, passwordHash: demoAccountPasswordHash });

    const response = await POST(makeRequest({ role }));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ user });
    expect(prisma.user.findUnique.mock.calls[0][0].where).toEqual({ ...account, role });
    expect(setAuthCookie).toHaveBeenCalledOnce();
    expect(verifyToken(setAuthCookie.mock.calls[0][0])).toMatchObject({
      userId: user.id,
      email: user.email,
      role,
    });
  });

  it.each(studentDemoProjects)('signs in the assigned student for $projectId', async ({ projectId, studentId, name, teamId }) => {
    const user = { id: studentId, role: 'STUDENT', name, email: 'student@example.test' };
    const passwordHash = studentId === demoAccounts.student.id ? demoAccountPasswordHash : studentProjectDemoPasswordHash;
    prisma.user.findUnique.mockResolvedValue({ ...user, passwordHash });

    const response = await POST(makeRequest({ studentProjectId: projectId }));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ user });
    expect(prisma.user.findUnique.mock.calls[0][0].where).toEqual({
      id: studentId,
      role: 'STUDENT',
      teamMemberships: { some: { teamId, team: { allocatedProject: { id: projectId } } } },
    });
    expect(verifyToken(setAuthCookie.mock.calls[0][0])).toMatchObject({ userId: studentId, role: 'STUDENT' });
  });

  it.each([
    { studentProjectId: 'unknown' },
    { studentProjectId: studentDemoProjects[0].projectId, role: 'ADMIN' },
    { studentProjectId: studentDemoProjects[0].projectId, action: 'autofill' },
  ])('rejects an unsupported project or request combination', async (requestOptions) => {
    const response = await POST(makeRequest(requestOptions));

    expect(response.status).toBe(400);
    expect(prisma.user.findUnique).not.toHaveBeenCalled();
    expect(setAuthCookie).not.toHaveBeenCalled();
  });

  it('does not create a session for a missing project assignment', async () => {
    prisma.user.findUnique.mockResolvedValue(null);

    const response = await POST(makeRequest({ studentProjectId: studentDemoProjects[0].projectId }));

    expect(response.status).toBe(404);
    expect(setAuthCookie).not.toHaveBeenCalled();
  });

  it('requires the locked fixture hash for an alternate project student', async () => {
    const alternateProject = studentDemoProjects.find(({ studentId }) => studentId !== demoAccounts.student.id);
    prisma.user.findUnique.mockResolvedValue({
      id: alternateProject.studentId,
      role: 'STUDENT',
      passwordHash: demoAccountPasswordHash,
    });

    const response = await POST(makeRequest({ studentProjectId: alternateProject.projectId }));

    expect(response.status).toBe(404);
    expect(setAuthCookie).not.toHaveBeenCalled();
  });

  it.each([
    ['a non-local Host', { host: 'example.com' }],
    ['a non-local server URL', { url: 'http://0.0.0.0:3000' }],
    ['a missing Origin', { origin: null }],
    ['an external Origin', { origin: 'https://example.com' }],
    ['an Origin with a different port', { origin: 'http://127.0.0.1:3001' }],
    ['an Origin with a different scheme', { origin: 'https://127.0.0.1:3000' }],
  ])('rejects %s before reading the database', async (_description, requestOptions) => {
    const response = await POST(makeRequest(requestOptions));

    expect(response.status).toBe(403);
    expect(prisma.user.findUnique).not.toHaveBeenCalled();
    expect(setAuthCookie).not.toHaveBeenCalled();
  });

  it('rejects requests in production', async () => {
    vi.stubEnv('NODE_ENV', 'production');

    const response = await POST(makeRequest());

    expect(response.status).toBe(403);
    expect(prisma.user.findUnique).not.toHaveBeenCalled();
    expect(setAuthCookie).not.toHaveBeenCalled();
  });

  it('requires a supported role', async () => {
    const response = await POST(makeRequest({ role: 'UNKNOWN' }));

    expect(response.status).toBe(400);
    expect(prisma.user.findUnique).not.toHaveBeenCalled();
  });

  it('rejects unsupported actions before reading the database', async () => {
    const response = await POST(makeRequest({ action: 'unknown' }));

    expect(response.status).toBe(400);
    expect(prisma.user.findUnique).not.toHaveBeenCalled();
    expect(setAuthCookie).not.toHaveBeenCalled();
  });

  it('returns matching demo autofill values with no cache or session cookie', async () => {
    const password = randomUUID();
    vi.stubEnv('CAPSTONEHUB_LOCAL_DEMO_PASSWORD', password);
    verifyPassword.mockResolvedValue(true);
    prisma.user.findUnique.mockResolvedValue({
      ...demoAccounts.student,
      role: 'STUDENT',
      passwordHash: demoAccountPasswordHash,
    });

    const response = await POST(makeRequest({ action: 'autofill' }));

    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(response.headers.has('set-cookie')).toBe(false);
    expect(await response.json()).toEqual({ email: demoAccounts.student.email, password });
    expect(verifyPassword).toHaveBeenCalledWith(password, demoAccountPasswordHash);
    expect(setAuthCookie).not.toHaveBeenCalled();
  });

  it.each(['missing', 'mismatched'])('rejects autofill when the configured password is %s', async (state) => {
    if (state === 'mismatched') {
      vi.stubEnv('CAPSTONEHUB_LOCAL_DEMO_PASSWORD', randomUUID());
      verifyPassword.mockResolvedValue(false);
    }
    prisma.user.findUnique.mockResolvedValue({
      ...demoAccounts.student,
      role: 'STUDENT',
      passwordHash: demoAccountPasswordHash,
    });

    const response = await POST(makeRequest({ action: 'autofill' }));

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: 'Demo autofill is unavailable.' });
    expect(setAuthCookie).not.toHaveBeenCalled();
  });

  it('blocks cross-origin autofill before verifying any credentials', async () => {
    const response = await POST(makeRequest({ action: 'autofill', origin: 'https://example.com' }));

    expect(response.status).toBe(403);
    expect(prisma.user.findUnique).not.toHaveBeenCalled();
    expect(verifyPassword).not.toHaveBeenCalled();
  });

  it.each([
    ['missing', null],
    ['modified', { ...demoAccounts.student, role: 'STUDENT', passwordHash: 'different-digest' }],
  ])('does not sign in when the fixture is %s', async (_description, fixture) => {
    prisma.user.findUnique.mockResolvedValue(fixture);

    const response = await POST(makeRequest());

    expect(response.status).toBe(404);
    expect(setAuthCookie).not.toHaveBeenCalled();
  });

  it('recognizes loopback hostnames and rejects similar names', () => {
    expect(isLocalDemoHost('localhost')).toBe(true);
    expect(isLocalDemoHost('[::1]:3000')).toBe(true);
    expect(isLocalDemoHost('localhost.example.com')).toBe(false);
    expect(isLocalDemoHost('localhost:65536')).toBe(false);
  });
});
