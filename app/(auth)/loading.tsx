export default function Loading() {
  return (
    <div
      aria-busy="true"
      className="relative overflow-hidden rounded-3xl border border-border/70 bg-card/95 p-5 shadow-xl shadow-black/5 backdrop-blur-2xl sm:rounded-[2.5rem] sm:p-8 animate-in fade-in duration-300"
    >
      {/* Top decorative bar */}
      <div className="h-1 w-full rounded-full bg-linear-to-r from-transparent via-primary/50 to-transparent opacity-70 mb-6" />

      {/* Logo / Title area */}
      <div className="flex flex-col items-center gap-3 mb-6">
        <div className="h-8 w-24 animate-pulse rounded-xl bg-muted/60" />
        <div className="h-4 w-32 animate-pulse rounded-lg bg-muted/50" />
      </div>

      {/* Form container */}
      <div className="space-y-4">
        {/* Email input */}
        <div className="space-y-2">
          <div className="h-3 w-20 animate-pulse rounded bg-muted/50" />
          <div className="h-10 w-full animate-pulse rounded-xl bg-muted/60" />
        </div>

        {/* Password input */}
        <div className="space-y-2">
          <div className="h-3 w-24 animate-pulse rounded bg-muted/50" />
          <div className="h-10 w-full animate-pulse rounded-xl bg-muted/60" />
        </div>

        {/* Submit button */}
        <div className="h-12 w-full animate-pulse rounded-2xl bg-primary/80 mt-6" />
      </div>
    </div>
  );
}
