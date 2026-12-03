'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, userRoleSchema } from '@/lib/validations';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/context/toast-context';
import { studentDemoProjects } from '@/lib/student-demo-projects';
import { cn } from '@/lib/utils';
import {
  AlertCircle,
  ArrowRight,
  BookOpenCheck,
  BriefcaseBusiness,
  Check,
  ChevronDown,
  ClipboardCheck,
  Eye,
  EyeOff,
  GraduationCap,
  ShieldCheck,
} from 'lucide-react';

const loginFormSchema = loginSchema.extend({ role: userRoleSchema });
const roleIcons = {
  STUDENT: GraduationCap,
  SUPERVISOR: BookOpenCheck,
  EXAMINER: ClipboardCheck,
  SPONSOR: BriefcaseBusiness,
  ADMIN: ShieldCheck,
};
const roleCardClass = 'flex min-h-16 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border bg-white px-1 py-2 text-center text-xs font-semibold leading-tight text-slate-700 transition-colors hover:border-orange-500 hover:bg-orange-50/60';

export default function LoginForm({ demoEnabled, autofillEnabled }) {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [usePassword, setUsePassword] = useState(!demoEnabled);
  const [isAutofilling, setIsAutofilling] = useState(false);
  const autofillRequest = useRef(null);

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    clearErrors,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      role: '',
      email: '',
      password: '',
    },
  });

  useEffect(() => () => {
    autofillRequest.current?.abort();
    autofillRequest.current = null;
  }, []);

  const cancelAutofill = () => {
    if (!autofillRequest.current) return;
    autofillRequest.current.abort();
    autofillRequest.current = null;
    setIsAutofilling(false);
  };

  const fillDemoCredentials = async (role) => {
    if (!autofillEnabled || isLoading) return;

    autofillRequest.current?.abort();
    const request = new AbortController();
    autofillRequest.current = request;
    setIsAutofilling(true);
    clearErrors('root.server');

    try {
      const response = await fetch('/api/auth/demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, action: 'autofill' }),
        signal: request.signal,
      });
      if (!response.ok) throw new Error('Demo credentials are unavailable.');

      const { email, password } = await response.json();
      if (request.signal.aborted) return;
      setShowPassword(false);
      setValue('email', email, { shouldValidate: true });
      setValue('password', password, { shouldValidate: true });
    } catch {
      if (!request.signal.aborted) {
        setError('root.server', { type: 'server', message: 'Could not fill the demo details. Enter your email and password to sign in.' });
      }
    } finally {
      if (autofillRequest.current === request) {
        autofillRequest.current = null;
        setIsAutofilling(false);
      }
    }
  };

  const signIn = async (data, demo = false) => {
    clearErrors('root.server');
    setIsLoading(true);
    try {
      const res = await fetch(demo ? '/api/auth/demo' : '/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await res.json();
      if (!demo && res.status === 403) {
        setError('role', { type: 'server', message: result.error }, { shouldFocus: true });
        return;
      }
      if (!res.ok) {
        throw new Error(result.error || 'Sign-in failed. Please try again.');
      }

      toast('Welcome back, ' + result.user.name + '!', 'success');
      router.push('/dashboard');
      router.refresh();
    } catch (err) {
      setError('root.server', { type: 'server', message: err.message || 'Sign-in failed. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  const showPasswordSignIn = () => {
    clearErrors();
    setUsePassword(true);
  };

  return (
    <div className="mx-auto flex max-w-6xl items-center px-4 py-7 sm:px-6 sm:py-10">
      <div className="grid w-full overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm lg:min-h-[35rem] lg:grid-cols-[1.05fr_1fr]">
        <div className="hidden flex-col bg-stone-950 lg:flex">
          <div className="relative flex-1">
            <Image
              src="/campus-library.webp"
              alt=""
              fill
              sizes="(min-width: 1024px) 50vw, 1px"
              className="object-cover object-center"
            />
          </div>
          <p className="border-t border-stone-800 px-9 py-6 font-heading text-2xl text-white">
            Your capstone project workspace
          </p>
        </div>

        <section aria-labelledby="login-title" className="mx-auto flex w-full max-w-lg flex-col justify-center px-6 py-8 sm:px-11 sm:py-12">
          <div className="mb-7 space-y-2.5">
            <h1 id="login-title" className="font-heading text-4xl leading-none text-stone-950 sm:text-5xl">Sign in to CapstoneHub</h1>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              {!usePassword ? 'Choose a role to open its demo dashboard.' : autofillEnabled
                ? 'Choose a role to fill in its demo sign-in details.'
                : 'Choose your role and enter your account details.'}
            </p>
          </div>

          <form onSubmit={handleSubmit((data) => !isAutofilling && signIn(data))} aria-busy={isAutofilling || undefined} className="space-y-4">
            <fieldset className="min-w-0" aria-describedby={errors.role ? 'login-role-error' : undefined}>
              <legend className="mb-2 text-sm font-semibold text-slate-800">
                Sign in as
              </legend>
              <div className="grid grid-cols-6 gap-2 sm:grid-cols-5">
                {userRoleSchema.options.map((role, index) => {
                  const Icon = roleIcons[role];
                  const roleName = role[0] + role.slice(1).toLowerCase();
                  const cellClass = cn('relative col-span-2 min-w-0 sm:col-span-1', index === 3 && 'col-start-2 sm:col-start-auto');
                  const label = <><Icon className="size-5" aria-hidden="true" /><span>{roleName}</span></>;

                  if (!usePassword) {
                    return (
                      <button
                        key={role}
                        type="button"
                        disabled={isLoading}
                        onClick={() => signIn({ role }, true)}
                        className={cn(cellClass, roleCardClass, 'border-stone-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700 disabled:cursor-wait disabled:opacity-50')}
                      >
                        {label}
                      </button>
                    );
                  }

                  return (
                    <label key={role} className={cellClass}>
                      <input
                        type="radio"
                        value={role}
                        className="peer sr-only"
                        onClick={() => fillDemoCredentials(role)}
                        {...register('role')}
                      />
                      <span
                        className={cn(
                          roleCardClass,
                          'peer-checked:border-orange-700 peer-checked:bg-orange-50 peer-checked:text-orange-900 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-orange-700',
                          errors.role ? 'border-red-400' : 'border-stone-300'
                        )}
                      >
                        {label}
                      </span>
                      <Check className="pointer-events-none absolute right-1.5 top-1.5 size-3 text-orange-800 opacity-0 peer-checked:opacity-100" aria-hidden="true" />
                    </label>
                  );
                })}
              </div>
              {errors.role && (
                <p id="login-role-error" role="alert" className="mt-2 text-sm text-red-700">
                  {errors.role.message}
                </p>
              )}
            </fieldset>

            {demoEnabled && !usePassword && (
              <details className="group rounded-xl border border-stone-200 bg-stone-50">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-3.5 py-2 text-sm font-semibold text-stone-800 hover:text-orange-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700 [&::-webkit-details-marker]:hidden">
                  Sign in by student project
                  <ChevronDown className="size-4 shrink-0 text-stone-500 group-open:rotate-180" aria-hidden="true" />
                </summary>
                <ul className="space-y-1.5 px-2 pb-2">
                  {studentDemoProjects.map(({ projectId, name, title }) => (
                    <li key={projectId}>
                      <button
                        type="button"
                        disabled={isLoading}
                        onClick={() => signIn({ role: 'STUDENT', studentProjectId: projectId }, true)}
                        aria-label={`Sign in to ${title} as ${name}`}
                        className="flex w-full items-center justify-between gap-3 rounded-lg border border-stone-200 bg-white px-3 py-2.5 text-left hover:border-orange-500 hover:bg-orange-50/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-orange-700 disabled:cursor-wait disabled:opacity-50"
                      >
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold leading-snug text-stone-900">{title}</span>
                          <span className="mt-0.5 block text-xs text-stone-600">{name}</span>
                        </span>
                        <ArrowRight className="size-4 shrink-0 text-orange-800" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              </details>
            )}

            {usePassword && (
              <>
                <Input
                  label="Email"
                  type="email"
                  autoComplete="username"
                  autoCapitalize="none"
                  className="h-12 px-3.5 text-base sm:text-sm"
                  error={errors.email?.message}
                  onInput={cancelAutofill}
                  {...register('email')}
                />
                <Input
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className="h-12 pl-3.5 text-base sm:text-sm"
                  error={errors.password?.message}
                  endAdornment={
                    <button
                      type="button"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword(!showPassword)}
                      className="flex size-10 cursor-pointer items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-stone-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-800"
                    >
                      {showPassword ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
                    </button>
                  }
                  onInput={cancelAutofill}
                  {...register('password')}
                />
              </>
            )}

            {errors.root?.server && (
              <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800">
                <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <p>{errors.root.server.message}</p>
              </div>
            )}

            {usePassword ? (
              <Button type="submit" size="lg" className="relative w-full bg-orange-800 hover:bg-stone-950" isLoading={isLoading} disabled={isAutofilling}>
                <span>{isLoading ? 'Signing in…' : 'Sign in'}</span>
                {!isLoading && <ArrowRight className="absolute right-5 top-1/2 size-4 -translate-y-1/2" aria-hidden="true" />}
              </Button>
            ) : isLoading && (
              <p role="status" className="text-sm font-medium text-slate-700">Signing in…</p>
            )}

            {!usePassword && (
              <button
                type="button"
                disabled={isLoading}
                onClick={showPasswordSignIn}
                className="min-h-10 cursor-pointer rounded-md text-sm font-semibold text-orange-800 underline decoration-orange-300 underline-offset-4 hover:text-orange-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700 disabled:cursor-wait disabled:opacity-50"
              >
                Use email and password
              </button>
            )}
          </form>
        </section>
      </div>
    </div>
  );
}
