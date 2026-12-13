"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Lazily-streamed 9:16 showcase clip.
 *
 * The three landing clips total ~97 MB, so nothing is fetched until the clip is
 * actually on screen (`preload="none"` + no `src` until then). Playback pauses
 * again as soon as the clip scrolls away so we never decode off-screen video.
 */
export default function LandingVideo({
  src,
  label,
  className,
}: {
  src: string;
  /** Accessible label / placeholder caption. */
  label: string;
  className?: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [inView, setInView] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) setInView(entry.isIntersecting);
      },
      { threshold: 0.25, rootMargin: "200px 0px" },
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  // `play()` must run after React has committed the `src`, hence the effect.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (inView) {
      const playback = video.play();
      if (playback) playback.catch(() => undefined);
    } else {
      video.pause();
    }
  }, [inView]);

  return (
    <div className={cn("relative h-full w-full overflow-hidden bg-black", className)}>
      <video
        ref={videoRef}
        src={inView ? src : undefined}
        className="h-full w-full object-cover"
        muted
        loop
        playsInline
        controls
        preload="none"
        aria-label={label}
        onLoadedData={() => setReady(true)}
        onCanPlay={() => setReady(true)}
      />

      {/* Shimmer while the clip is still buffering */}
      {!ready && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 bg-linear-to-b from-zinc-900 to-black"
        >
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
          <span className="landing-shimmer-text text-[10px] font-bold uppercase tracking-widest">
            {label}
          </span>
        </div>
      )}
    </div>
  );
}
