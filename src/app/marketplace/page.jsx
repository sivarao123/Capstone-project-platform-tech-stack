import Link from 'next/link';
import { Plus } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { MarketplaceClientFilter } from './marketplace-client';

export default async function MarketplacePage({ searchParams }) {
  const { category, q } = await searchParams;
  const initialCategory = typeof category === 'string' ? category : 'ALL';
  const initialQuery = typeof q === 'string' ? q : '';

  const [user, projects] = await Promise.all([
    getCurrentUser(),
    prisma.project.findMany({
      select: {
        id: true,
        title: true,
        description: true,
        problemStatement: true,
        requiredSkills: true,
        category: true,
        status: true,
        tags: true,
        allocatedTeamId: true,
        sponsor: { select: { name: true } },
        supervisor: { select: { name: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <header className="flex flex-col gap-5 rounded-3xl border border-orange-100 bg-orange-50 p-6 sm:p-9 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-balance font-heading text-4xl text-stone-950 sm:text-5xl">
            Project Marketplace
          </h1>
          <p className="mt-3 max-w-xl text-pretty text-sm leading-relaxed text-orange-900 sm:text-base">
            Explore industry challenges, academic research, and venture ideas for your capstone.
          </p>
        </div>

        {user?.role === 'SPONSOR' && (
          <Link
            href="/dashboard"
            className="inline-flex min-h-11 w-fit shrink-0 items-center justify-center gap-2 rounded-xl bg-orange-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 focus-visible:ring-offset-2"
          >
            <Plus className="size-4" aria-hidden="true" />
            Post a problem statement
          </Link>
        )}
      </header>

      <MarketplaceClientFilter
        key={JSON.stringify([initialCategory, initialQuery])}
        projects={projects}
        currentRole={user?.role}
        initialCategory={initialCategory}
        initialQuery={initialQuery}
      />
    </div>
  );
}
