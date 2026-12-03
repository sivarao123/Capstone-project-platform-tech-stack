import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyPassword, signToken, setAuthCookie } from '@/lib/auth';
import { loginSchema } from '@/lib/validations';
import { demoAccounts } from '@/lib/demo-accounts';

const loginUserFields = {
  id: true,
  email: true,
  name: true,
  role: true,
  department: true,
  passwordHash: true,
};

export async function POST(req) {
  try {
    const body = await req.json();
    const result = loginSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Invalid input fields', details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { email, password, role } = result.data;

    let user = await prisma.user.findUnique({
      where: { email },
      select: loginUserFields,
    });

    if (!user) {
      const normalizedEmail = email.toLowerCase();
      const demoAccount = Object.values(demoAccounts).find(({ email: savedEmail }) => {
        const normalizedSavedEmail = savedEmail.toLowerCase();
        return savedEmail !== email && normalizedEmail === normalizedSavedEmail;
      });

      if (demoAccount) {
        user = await prisma.user.findUnique({ where: demoAccount, select: loginUserFields });
      }
    }

    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      return NextResponse.json({ error: 'Invalid email or credentials' }, { status: 401 });
    }

    if (role && role !== user.role) {
      return NextResponse.json({ error: 'The selected role does not match your account.' }, { status: 403 });
    }

    const token = signToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    await setAuthCookie(token);

    return NextResponse.json({
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        department: user.department,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
