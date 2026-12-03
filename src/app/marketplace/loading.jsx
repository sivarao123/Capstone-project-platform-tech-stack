export default function MarketplaceLoading() {
  return (
    <div role="status" className="mx-auto w-full max-w-7xl space-y-7 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <p className="sr-only">Loading the project marketplace</p>
      <div aria-hidden="true" className="space-y-5">
        <div className="space-y-4 rounded-3xl border border-orange-100 bg-orange-50 p-6 sm:p-9">
          <div className="h-10 w-3/4 max-w-sm rounded-lg bg-orange-100 sm:h-12" />
          <div className="h-4 w-full max-w-md rounded bg-orange-100" />
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="h-11 w-full max-w-sm rounded-xl bg-slate-100" />
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((placeholder) => (
            <div key={placeholder} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
              <div className="h-4 w-1/3 rounded bg-slate-100" />
              <div className="h-7 w-4/5 rounded bg-slate-100" />
              <div className="h-24 rounded-xl bg-slate-100" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
