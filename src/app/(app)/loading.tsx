export default function Loading() {
  return (
    <div className="space-y-5" aria-busy="true" aria-live="polite">
      <div className="h-4 w-24 animate-pulse rounded-full bg-surface-2" />
      <div className="h-10 w-72 max-w-full animate-pulse rounded-2xl bg-surface-2" />
      <div className="h-4 w-full max-w-xl animate-pulse rounded-full bg-surface-2" />
      <div className="grid gap-4 sm:grid-cols-2">
        {[0, 1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-32 animate-pulse rounded-3xl border border-line bg-surface"
          />
        ))}
      </div>
    </div>
  );
}
