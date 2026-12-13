"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Defers rendering (and therefore downloading) an expensive child until it is
 * close to the viewport. Used for the calculator, whose bundle is far larger
 * than anything else on the landing page and sits below the fold.
 */
export default function DeferredMount({
  children,
  fallback,
  className,
  eagerHash,
}: {
  children: React.ReactNode;
  /** Rendered until the real child mounts; must reserve the same height. */
  fallback: React.ReactNode;
  className?: string;
  /** Mount right away when the URL hash starts with this value (deep links). */
  eagerHash?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (mounted) return;

    if (eagerHash && window.location.hash.startsWith(eagerHash)) {
      setMounted(true);
      return;
    }

    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setMounted(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setMounted(true);
      },
      { rootMargin: "500px 0px" },
    );

    observer.observe(node);

    // A deep link can arrive after this effect runs (back/forward, in-page link).
    const onHashChange = () => {
      if (eagerHash && window.location.hash.startsWith(eagerHash)) setMounted(true);
    };
    window.addEventListener("hashchange", onHashChange);

    return () => {
      observer.disconnect();
      window.removeEventListener("hashchange", onHashChange);
    };
  }, [eagerHash, mounted]);

  return (
    <div ref={containerRef} className={className}>
      {mounted ? children : fallback}
    </div>
  );
}
