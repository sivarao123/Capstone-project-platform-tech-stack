'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { GraduationCap, LogOut } from 'lucide-react';
import { useToast } from '@/context/toast-context';
import { cn } from '@/lib/utils';

export function Navbar({ user }) {
  const pathname = usePathname();
  const { toast } = useToast();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleLogout = async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);

    try {
      const response = await fetch('/api/auth/session', { method: 'POST' });
      if (!response.ok) throw new Error('Failed to sign out');
      window.location.replace('/login');
    } catch {
      toast('Failed to sign out', 'error');
      setIsSigningOut(false);
    }
  };

  const isLoginPage = pathname === '/login';
  const navLinks = [
    ...(user ? [{ href: '/dashboard', label: 'Dashboard' }] : []),
    { href: '/marketplace', label: 'Marketplace' },
    { href: '/showcase', label: 'Showcase' },
    ...(user?.role === 'EXAMINER' || user?.role === 'ADMIN'
      ? [{ href: '/evaluation', label: 'Grading' }]
      : []),
  ];
  const brandClassName = 'flex min-h-16 w-fit items-center gap-2.5 rounded-lg text-lg font-semibold text-stone-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-800';
  const brand = (
    <>
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#ee7e05] text-stone-950" aria-hidden="true">
        <GraduationCap className="size-5" />
      </span>
      <span>CapstoneHub</span>
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white">
      <div className="mx-auto grid min-h-16 max-w-7xl grid-cols-[1fr_auto] items-center gap-x-4 px-4 sm:px-6 md:grid-cols-[1fr_auto_1fr] lg:px-8">
        {user ? (
          <button
            type="button"
            onClick={handleLogout}
            disabled={isSigningOut}
            aria-label="CapstoneHub, sign out"
            title="Sign out"
            className={cn(brandClassName, 'cursor-pointer disabled:cursor-wait disabled:opacity-50')}
          >
            {brand}
          </button>
        ) : (
          <Link href="/" className={brandClassName}>
            {brand}
          </Link>
        )}

        {!isLoginPage && (
          <>
            <nav
              aria-label="Main navigation"
              className="col-span-2 col-start-1 row-start-2 flex gap-1 overflow-x-auto pb-2 md:col-span-1 md:col-start-2 md:row-start-1 md:pb-0"
            >
              {navLinks.map(({ href, label }) => {
                const isActive = pathname === href || pathname.startsWith(href + '/');
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      'inline-flex min-h-9 shrink-0 items-center rounded-lg px-2.5 py-1 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-800 sm:px-3',
                      isActive ? 'bg-orange-50 text-stone-950' : 'text-slate-600 hover:bg-stone-100 hover:text-slate-900'
                    )}
                  >
                    {label}
                  </Link>
                );
              })}
            </nav>

            <div className="col-start-2 row-start-1 flex min-w-0 items-center justify-self-end gap-3 md:col-start-3">
              {user ? (
                <>
                  <div className="hidden min-w-0 text-right xl:block">
                    <p className="truncate text-sm font-semibold leading-tight text-slate-900">{user.name}</p>
                    <p className="text-xs capitalize text-slate-600">{user.role.toLowerCase()}</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={isSigningOut}
                    className="inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-stone-200 px-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-stone-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-800 disabled:cursor-wait disabled:opacity-50"
                  >
                    <LogOut className="hidden size-4 sm:block" aria-hidden="true" />
                    Sign out
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  className="inline-flex min-h-10 items-center rounded-lg bg-orange-800 px-4 text-sm font-semibold text-white transition-colors hover:bg-stone-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-800"
                >
                  Sign in
                </Link>
              )}
            </div>
          </>
        )}
      </div>
    </header>
  );
}
