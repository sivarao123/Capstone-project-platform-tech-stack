export default function Loading() {
  return (
    <div role="status" className="mx-auto max-w-7xl space-y-5 px-4 py-8 sm:px-6 lg:px-8">
      <span className="sr-only">Loading page</span>
      <div aria-hidden="true" className="rounded-3xl border border-stone-200 bg-white p-7 sm:p-10">
        <div className="h-7 w-3/5 max-w-72 rounded-lg bg-stone-200" />
        <div className="mt-4 h-4 w-4/5 max-w-96 rounded-lg bg-stone-100" />
      </div>
      <div aria-hidden="true" className="grid gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div key={item} className="h-32 rounded-2xl border border-stone-200 bg-white/80" />
        ))}
      </div>
    </div>
  );
}
