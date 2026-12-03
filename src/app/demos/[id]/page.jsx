import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, Code } from 'lucide-react';
import CertChainDemo from '../certchain-demo';
import EcoTrackDemo from '../ecotrack-demo';
import MindBridgeDemo from '../mindbridge-demo';
import SecureVoteDemo from '../securevote-demo';
import SmartCampusDemo from '../smart-campus-demo';
import { getProjectSourceHref, projectDemos } from '../project-demos';

const actionClass = 'inline-flex min-h-11 items-center gap-2 rounded-xl border border-stone-600 px-4 text-sm font-semibold text-white hover:bg-stone-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-300';

const demoContents = {
  'securevote-elections': <SecureVoteDemo />,
  'ecotrack-campus': <EcoTrackDemo />,
  'blockchain-credentials': <CertChainDemo />,
  'ai-mental-health-bot': <MindBridgeDemo />,
  'smart-campus-nav': <SmartCampusDemo />,
};

export async function generateMetadata({ params }) {
  const { id } = await params;
  const demo = projectDemos.get(id);
  if (demo) return { title: `${demo.title} demo | CapstoneHub`, description: demo.description };
  return {};
}

export default async function ProjectDemoPage({ params }) {
  const { id } = await params;
  const demo = projectDemos.get(id);
  const demoContent = demoContents[id];
  if (!demo || !demoContent) notFound();

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-7 sm:px-6 sm:py-10 lg:px-8">
      <Link
        href="/showcase"
        className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-semibold text-orange-800 hover:text-stone-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-700"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> Showcase
      </Link>
      <header className="flex flex-wrap items-end justify-between gap-5 rounded-3xl bg-stone-950 p-6 text-white sm:p-9">
        <div className="min-w-0">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-orange-200">Interactive prototype</p>
          <h1 className="text-balance font-heading text-4xl leading-tight sm:text-5xl">{demo.title}</h1>
          {demo.subtitle && <p className="mt-1 text-base font-medium text-orange-100 sm:text-lg">{demo.subtitle}</p>}
          <p className="mt-3 max-w-2xl text-pretty text-sm leading-relaxed text-stone-300 sm:text-base">{demo.description}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href={'/workspace/' + id} className={actionClass}>
            Project workspace <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
          <a
            href={getProjectSourceHref(id)}
            target="_blank"
            rel="noopener noreferrer"
            className={actionClass}
            aria-label={'Source code for ' + demo.title + ' (opens in a new tab)'}
          >
            <Code className="size-4" aria-hidden="true" /> Source code
          </a>
        </div>
      </header>
      {demoContent}
    </div>
  );
}
