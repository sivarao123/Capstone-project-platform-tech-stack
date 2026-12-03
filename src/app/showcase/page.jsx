import Link from 'next/link';
import { connection } from 'next/server';
import { ArrowRight, ArrowUpRight, Code, Play } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { Card } from '@/components/ui/card';
import { getProjectSourceHref, projectDemos } from '../demos/project-demos';

const categoryLabels = {
  INDUSTRY_SPONSORED: 'Industry sponsored',
  ACADEMIC_RESEARCH: 'Academic research',
  ENTREPRENEURSHIP_CAPSTONE: 'Entrepreneurship',
};

const linkClass = 'inline-flex min-h-10 w-fit items-center gap-2 rounded-md py-1 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2';

function averageScore(evaluations) {
  if (!evaluations.length) return null;
  const score = evaluations.reduce((sum, evaluation) => sum + evaluation.totalScore, 0);
  return (score / evaluations.length).toFixed(1);
}

function ProjectDetails({ project }) {
  const score = averageScore(project.evaluations);
  const studentNames = project.allocatedTeam?.members.map(({ user }) => user.name) ?? [];
  const details = [
    ['Team', project.allocatedTeam?.name],
    [studentNames.length === 1 ? 'Student' : 'Students', studentNames.join(', ')],
    ['Supervisor', project.supervisor?.name],
    ['Sponsor', project.sponsor?.name],
    ['IP status', project.ipStatus.toLowerCase().replaceAll('_', ' ')],
  ].filter(([, value]) => value);

  return (
    <div className="space-y-4">
      <dl className="space-y-2 text-sm">
        {details.map(([label, value]) => (
          <div key={label} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <dt className="text-slate-600">{label}</dt>
            <dd className="font-medium text-slate-900 first-letter:uppercase">{value}</dd>
          </div>
        ))}
      </dl>
      {(score !== null || project.similarityScore !== null) && (
        <dl className="flex flex-wrap gap-x-6 gap-y-3 border-t border-slate-200 pt-3 text-sm">
          {score !== null && (
            <div>
              <dt className="text-xs text-slate-600">Examiner score</dt>
              <dd className="mt-1 font-semibold tabular-nums text-orange-800">{score} / 100</dd>
            </div>
          )}
          {project.similarityScore !== null && (
            <div>
              <dt className="text-xs text-slate-600">Similarity score</dt>
              <dd className="mt-1 font-semibold tabular-nums text-slate-900">{project.similarityScore}%</dd>
            </div>
          )}
        </dl>
      )}
    </div>
  );
}

function ProjectLinks({ project, featured = false }) {
  const hasPrototype = projectDemos.has(project.id);
  const sourceHref = getProjectSourceHref(project.id, project.githubUrl);
  const hasExternalDemo = project.demoUrl && (!hasPrototype || !/^https?:\/\/[^/]+\.demo\.internal(?:[/:?#]|$)/i.test(project.demoUrl));
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
      {hasPrototype && (
        <Link
          href={'/demos/' + project.id}
          aria-label={'Try demo for ' + project.title}
          className={linkClass + ' rounded-xl px-3 ' + (featured ? 'bg-white text-stone-950 hover:bg-orange-100 focus-visible:ring-offset-orange-950' : 'bg-orange-700 text-white hover:bg-orange-800')}
        >
          <Play className="size-4" aria-hidden="true" /> Try demo
        </Link>
      )}
      <Link
        href={'/workspace/' + project.id}
        className={linkClass + (featured ? ' text-white hover:text-orange-100 focus-visible:ring-offset-orange-950' : ' text-orange-800 hover:text-stone-950')}
      >
        Workspace <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
      {sourceHref && (
        <a
          href={sourceHref}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass + (featured ? ' text-orange-100 hover:text-white focus-visible:ring-offset-orange-950' : ' text-slate-700 hover:text-orange-800')}
          aria-label={'Source code for ' + project.title + ' (opens in a new tab)'}
        >
          <Code className="size-4" aria-hidden="true" /> Source code
        </a>
      )}
      {hasExternalDemo && (
        <a
          href={project.demoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass + (featured ? ' text-orange-100 hover:text-white focus-visible:ring-offset-orange-950' : ' text-slate-700 hover:text-orange-800')}
          aria-label={'Live demo for ' + project.title + ' (opens in a new tab)'}
        >
          Live demo <ArrowUpRight className="size-4" aria-hidden="true" />
        </a>
      )}
    </div>
  );
}

function ProjectTags({ tags, featured = false }) {
  if (!tags.length) return null;

  return (
    <ul aria-label="Project topics" className="flex flex-wrap gap-1.5">
      {tags.map((tag) => (
        <li
          key={tag}
          className={'rounded-md px-2 py-1 text-xs ' + (featured ? 'bg-orange-900 text-orange-100' : 'bg-slate-100 text-slate-700')}
        >
          {tag}
        </li>
      ))}
    </ul>
  );
}

export default async function ShowcasePage() {
  await connection();
  const projects = await prisma.project.findMany({
    where: { isPublicShowcase: true },
    select: {
      id: true,
      title: true,
      description: true,
      problemStatement: true,
      showcaseSummary: true,
      category: true,
      ipStatus: true,
      tags: true,
      githubUrl: true,
      demoUrl: true,
      similarityScore: true,
      allocatedTeam: {
        select: {
          name: true,
          members: {
            where: { user: { role: 'STUDENT' } },
            orderBy: [{ isLeader: 'desc' }, { user: { name: 'asc' } }],
            select: { user: { select: { name: true } } },
          },
        },
      },
      sponsor: { select: { name: true } },
      supervisor: { select: { name: true } },
      evaluations: { select: { totalScore: true } },
    },
    orderBy: { updatedAt: 'desc' },
  });

  const [featured, ...moreProjects] = projects;
  const showcaseAverage = averageScore(projects.flatMap((project) => project.evaluations));
  const stats = [
    { label: 'Published capstones', value: projects.length },
    { label: 'Average examiner score', value: showcaseAverage === null ? '—' : showcaseAverage + ' / 100' },
    { label: 'Open source', value: projects.filter((project) => project.ipStatus === 'OPEN_SOURCE').length },
    { label: 'Industry sponsored', value: projects.filter((project) => project.category === 'INDUSTRY_SPONSORED').length },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <header className="grid gap-6 border-b border-slate-200 pb-7 lg:grid-cols-[1fr_24rem] lg:items-end lg:gap-10">
        <div>
          <h1 className="text-balance font-heading text-4xl text-stone-950 sm:text-6xl">
            Engineering Showcase
          </h1>
          <p className="mt-3 max-w-xl text-pretty text-sm leading-relaxed text-slate-600 sm:text-base">
            Completed capstones and industry-sponsored innovations published with committee sign-off.
          </p>
        </div>

        {featured && (
          <dl className="grid grid-cols-2 gap-x-5 gap-y-4 rounded-2xl border border-orange-100 bg-orange-50 p-5">
            {stats.map(({ label, value }) => (
              <div key={label} className="flex flex-col-reverse gap-0.5">
                <dt className="text-xs leading-snug text-orange-900">{label}</dt>
                <dd className="text-xl font-semibold tabular-nums text-stone-950 sm:text-2xl">{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </header>

      {featured ? (
        <article className="grid overflow-hidden rounded-3xl border border-orange-950 bg-stone-950 lg:grid-cols-[1.5fr_1fr]">
          <div className="flex flex-col gap-4 px-6 py-7 sm:p-9">
            <span className="text-xs font-semibold uppercase text-orange-200">
              {categoryLabels[featured.category]}
            </span>
            <h2 className="max-w-xl text-balance font-heading text-3xl leading-snug text-white sm:text-4xl">
              {featured.title}
            </h2>
            <p className="max-w-xl text-pretty text-sm leading-relaxed text-orange-100 sm:text-base">
              {featured.showcaseSummary || featured.description}
            </p>
            <ProjectTags tags={featured.tags} featured />
            <div className="mt-auto border-t border-orange-800 pt-3">
              <ProjectLinks project={featured} featured />
            </div>
          </div>

          <aside className="flex flex-col justify-between gap-6 bg-white px-6 py-7 sm:p-8" aria-label="Featured project details">
            <div>
              <h3 className="text-sm font-semibold text-slate-950">The challenge</h3>
              <p className="mt-2 text-pretty text-sm leading-relaxed text-slate-600">{featured.problemStatement}</p>
            </div>
            <ProjectDetails project={featured} />
          </aside>
        </article>
      ) : (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center">
          <h2 className="text-balance text-lg font-semibold text-slate-950">No capstones have been published yet</h2>
          <Link href="/marketplace" className={linkClass + ' mt-3 text-orange-800 hover:text-stone-950'}>
            Browse the marketplace <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </section>
      )}

      {moreProjects.length > 0 && (
        <section aria-labelledby="more-projects-heading" className="space-y-4">
          <h2 id="more-projects-heading" className="text-balance text-xl font-semibold text-slate-950 sm:text-2xl">
            More completed projects
          </h2>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {moreProjects.map((project) => (
              <Card key={project.id} className="flex h-full flex-col gap-5 border-slate-200 p-5 sm:p-6">
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase text-orange-800">{categoryLabels[project.category]}</p>
                  <h3 className="text-balance text-xl font-semibold leading-snug text-slate-950">{project.title}</h3>
                  <p className="text-pretty text-sm leading-relaxed text-slate-700">
                    {project.showcaseSummary || project.description}
                  </p>
                  <p className="line-clamp-3 text-pretty text-sm leading-relaxed text-slate-600">
                    {project.problemStatement}
                  </p>
                </div>

                <ProjectTags tags={project.tags} />

                <div className="mt-auto border-t border-slate-100 pt-4">
                  <ProjectDetails project={project} />
                </div>

                <div className="border-t border-slate-100 pt-2">
                  <ProjectLinks project={project} />
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
