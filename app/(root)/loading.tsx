export default function Loading() {
  return (
    <div
      aria-busy="true"
      className="mx-auto max-w-5xl space-y-5 pb-12"
    >
      <div className="h-8 w-48 animate-pulse rounded-xl bg-muted/60" />
      <div className="h-40 animate-pulse rounded-3xl border border-border/40 bg-muted/40" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="h-28 animate-pulse rounded-2xl bg-muted/40" />
        <div className="h-28 animate-pulse rounded-2xl bg-muted/40" />
        <div className="h-28 animate-pulse rounded-2xl bg-muted/40" />
        <div className="h-28 animate-pulse rounded-2xl bg-muted/40" />
      </div>
    </div>
  );
}
