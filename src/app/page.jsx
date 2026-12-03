import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { projectDemos } from './demos/project-demos';

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="rounded-3xl bg-stone-950 p-6 text-white sm:p-10">
        <h1 className="font-heading text-4xl sm:text-5xl">Capstone prototypes</h1>
        <p className="mt-3 text-base text-orange-100">Try five browser demos built with fictional data and preset examples.</p>
      </header>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[...projectDemos].map(([id, project]) => (
          <li key={id}>
            <Link href={'/demos/' + id} className="flex h-full flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-5 hover:border-orange-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-700">
              <h2 className="text-lg font-semibold">{project.title}</h2>
              <p className="text-sm leading-relaxed text-stone-600">{project.description}</p>
              <span className="mt-auto inline-flex items-center gap-2 pt-2 text-sm font-semibold text-orange-800">
                Try demo <ArrowRight className="size-4" aria-hidden="true" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
