/**
 * Integration tests: /api/auth/login route
 * Mocks Prisma and cookie headers. Verifies correct responses for
 * valid login, wrong password, unknown email, and missing fields.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { POST } from '@/app/api/auth/login/route';
import { prisma } from '@/lib/prisma';
import { hashPassword, setAuthCookie } from '@/lib/auth';

// Mock setAuthCookie so it doesn't touch next/headers internals
vi.mock('@/lib/auth', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    setAuthCookie: vi.fn(),
    getCurrentUser: vi.fn(),
  };
});

const makeRequest = (body) => ({
  json: async () => body,
});

describe('POST /api/auth/login', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    prisma.user.findUnique.mockReset();
  });

  it('returns 200 and user data for valid credentials', async () => {
    const passwordHash = await hashPassword('password123');
    prisma.user.findUnique.mockResolvedValue({
      id: 'usr_student_1',
      email: 'student@capstonehub.test',
      name: 'Alex Chen',
      passwordHash,
      role: 'STUDENT',
      department: 'Computer Science',
    });

    const req = makeRequest({ email: 'student@capstonehub.test', password: 'password123' });
    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.user.email).toBe('student@capstonehub.test');
    expect(body.user.role).toBe('STUDENT');
    expect(body.user.passwordHash).toBeUndefined(); // never expose hash
  });

  it.each([
    ['  STUDENT@capstonehub.test  ', 'usr_student_1', 'student@capstonehub.test', 'STUDENT'],
    ['SUPERVISOR@capstonehub.test', 'usr_supervisor_1', 'supervisor@capstonehub.test', 'SUPERVISOR'],
    ['EXAMINER@capstonehub.test', 'usr_examiner_1', 'examiner@capstonehub.test', 'EXAMINER'],
    ['SPONSOR@capstonehub.test', 'usr_sponsor_1', 'sponsor@capstonehub.test', 'SPONSOR'],
    ['ADMIN@capstonehub.test', 'admin@capstonehub.test', 'admin@capstonehub.test', 'ADMIN'],
  ])('authenticates the configured account for %s', async (email, id, savedEmail, role) => {
    const password = 'alias-test-password';
    const passwordHash = await hashPassword(password);
    prisma.user.findUnique
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ id, email: savedEmail, role, passwordHash });

    const res = await POST(makeRequest({ email, password, role }));
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(prisma.user.findUnique.mock.calls.map(([query]) => query.where)).toEqual([
      { email: email.trim() },
      { id, email: savedEmail },
    ]);
    expect(body.user).toMatchObject({ id, email: savedEmail, role });
    expect(body.user.passwordHash).toBeUndefined();
  });

  it('does not use an alias when an exact account has a different password', async () => {
    const email = 'STUDENT@capstonehub.test';
    const passwordHash = await hashPassword('registered-account-password');
    prisma.user.findUnique
      .mockResolvedValueOnce({ id: 'registered_user', email, passwordHash })
      .mockResolvedValueOnce({
        id: 'usr_student_1',
        email: 'Student@capstonehub.test',
        passwordHash: await hashPassword('alias-test-password'),
      });

    const res = await POST(makeRequest({ email, password: 'alias-test-password' }));

    expect(res.status).toBe(401);
    expect(prisma.user.findUnique.mock.calls.map(([query]) => query.where)).toEqual([{ email }]);
  });

  it('returns 401 for wrong password', async () => {
    const passwordHash = await hashPassword('correctPassword');
    prisma.user.findUnique.mockResolvedValue({
      id: 'usr_1',
      email: 'x@y.com',
      name: 'Test',
      passwordHash,
      role: 'STUDENT',
    });

    const req = makeRequest({ email: 'x@y.com', password: 'wrongPassword', role: 'ADMIN' });
    const res = await POST(req);

    expect(res.status).toBe(401);
    expect(setAuthCookie).not.toHaveBeenCalled();
  });

  it('does not create a session when the selected role differs from the account role', async () => {
    const email = 'account@example.com';
    const password = 'role-test-password';
    prisma.user.findUnique.mockResolvedValue({
      id: 'test_account',
      email,
      role: 'STUDENT',
      passwordHash: await hashPassword(password),
    });

    const res = await POST(makeRequest({ email, password, role: 'ADMIN' }));
    const body = await res.json();

    expect(res.status).toBe(403);
    expect(body.error).toMatch(/selected role/);
    expect(setAuthCookie).not.toHaveBeenCalled();
  });

  it('rejects an invalid role before looking up the account', async () => {
    const res = await POST(makeRequest({
      email: 'account@example.com',
      password: 'role-test-password',
      role: 'INVALID',
    }));
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.details.role).toEqual(['Select a role']);
    expect(prisma.user.findUnique).not.toHaveBeenCalled();
  });

  it('returns 401 for unknown email', async () => {
    prisma.user.findUnique.mockResolvedValue(null);

    const email = 'unknown@capstonehub.test';
    const req = makeRequest({ email, password: 'whatever' });
    const res = await POST(req);

    expect(res.status).toBe(401);
    expect(prisma.user.findUnique.mock.calls.map(([query]) => query.where)).toEqual([{ email }]);
  });

  it('returns 400 for missing email field', async () => {
    const req = makeRequest({ password: 'password123' });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it('returns 400 for invalid email format', async () => {
    const req = makeRequest({ email: 'not-an-email', password: 'password123' });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });
});
