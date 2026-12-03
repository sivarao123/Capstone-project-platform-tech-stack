import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Award, BriefcaseBusiness, ClipboardCheck, GraduationCap, Users } from 'lucide-react';

const roles = [
  { icon: Users, name: 'Students', detail: 'Find a project, submit work, and track feedback.' },
  { icon: GraduationCap, name: 'Supervisors', detail: 'Review milestones and keep a record of project meetings.' },
  { icon: ClipboardCheck, name: 'Examiners', detail: 'Grade consistently with a shared rubric.' },
  { icon: BriefcaseBusiness, name: 'Sponsors', detail: 'Propose industry challenges and follow project progress.' },
  { icon: Award, name: 'Administrators', detail: 'Approve proposals, allocate teams, and publish completed work.' },
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-12 pt-6 sm:px-6 sm:pb-16 sm:pt-8 lg:px-8">
      <section className="grid overflow-hidden rounded-3xl border border-stone-200 bg-[#fff5e8] lg:grid-cols-[1fr_1fr]">
        <div className="flex flex-col items-start justify-center p-7 sm:p-11 lg:p-14">
          <p className="mb-5 flex items-center gap-3 text-sm font-semibold text-orange-800">
            <span className="h-px w-7 bg-orange-700" aria-hidden="true" />
            University capstone projects
          </p>
          <h1 className="max-w-2xl font-heading text-4xl leading-none text-stone-950 sm:text-5xl lg:text-6xl">
            From the first proposal to the final showcase.
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-slate-700 sm:text-lg">
            Discover project opportunities, guide student teams, and bring their best work to the university community.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/marketplace"
              className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-orange-800 px-5 font-semibold text-white transition-colors hover:bg-stone-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-800"
            >
              Explore projects <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/login"
              className="inline-flex min-h-12 items-center rounded-xl border border-orange-900/20 bg-white/60 px-5 font-semibold text-stone-950 transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-800"
            >
              Sign in
            </Link>
          </div>
        </div>
        <div className="relative aspect-[5/3] overflow-hidden bg-stone-950 lg:aspect-auto">
          <Image
            src="/campus-library.webp"
            alt="Students walking through a sunlit university library atrium"
            fill
            sizes="(max-width: 1023px) 100vw, 50vw"
            className="object-cover"
            fetchPriority="high"
          />
        </div>
      </section>

      <section aria-labelledby="project-roles" className="py-10 sm:py-14">
        <h2 id="project-roles" className="mb-5 font-heading text-3xl text-stone-950 sm:mb-7 sm:text-4xl">
          How each role contributes
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {roles.map(({ icon: Icon, name, detail }) => (
            <li key={name} className="rounded-2xl border border-stone-200 bg-white p-5">
              <div className="mb-4 flex size-10 items-center justify-center rounded-xl bg-orange-50 text-orange-800">
                <Icon className="size-5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-semibold text-slate-900">{name}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{detail}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-5 rounded-3xl bg-stone-950 px-7 py-7 text-white sm:px-10">
        <div>
          <h2 className="font-heading text-3xl">See what students built</h2>
          <p className="mt-2 text-sm text-orange-100">Explore completed capstones in the Engineering Showcase.</p>
        </div>
        <Link
          href="/showcase"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-4 font-semibold text-stone-950 transition-colors hover:bg-orange-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          View Showcase <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
