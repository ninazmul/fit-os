"use client";

import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Shown where a heavy, below-the-fold block (the calculator) will render.
 *
 * The height is reserved via `className` so it can match the real block at every
 * breakpoint — that keeps everything below it from jumping when the deferred
 * chunk finally mounts. It doubles as the loading animation for that block.
 */
export default function SectionSkeleton({
  label,
  className,
}: {
  label?: string;
  /** Height reservation (`min-h-*` utilities); must match the real block. */
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-3xl border border-border/60 bg-card/50 backdrop-blur-xl",
        className,
      )}
    >
      <Loader2 className="h-5 w-5 animate-spin text-primary" />
      {label ? <span className="landing-shimmer-text text-xs font-bold">{label}</span> : null}
      <div className="w-full max-w-md space-y-2 px-6">
        <div className="landing-skeleton h-3 w-2/3 rounded-full bg-muted/50" />
        <div className="landing-skeleton h-3 w-1/2 rounded-full bg-muted/40" />
      </div>
    </div>
  );
}
