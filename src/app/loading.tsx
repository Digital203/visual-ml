export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6" role="status" aria-live="polite">
      <span className="sr-only">Loading…</span>
      <div className="h-9 w-56 animate-pulse rounded-xl bg-surface-subtle" />
      <div className="mt-3 h-4 w-full max-w-xl animate-pulse rounded-lg bg-surface-subtle" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-40 animate-pulse rounded-[20px] bg-surface-subtle" />
        ))}
      </div>
    </div>
  );
}
