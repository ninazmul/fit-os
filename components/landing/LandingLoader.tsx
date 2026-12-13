"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { APP_LOGO, APP_LOGO_ALT, APP_NAME } from "@/lib/constants";
import { useI18n } from "@/components/shared/I18nProvider";

/**
 * First-paint boot overlay for the landing page.
 *
 * The markup is server-rendered so it covers the screen instantly instead of a
 * blank white flash while the landing bundle hydrates. `data-state` flips to
 * `done` on mount, which fades it out; a CSS keyframe hides it on its own if
 * scripts never run.
 */
export default function LandingLoader() {
  const { t } = useI18n();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  return (
    <div
      aria-hidden={ready}
      aria-live="polite"
      role="status"
      data-state={ready ? "done" : "boot"}
      className="landing-loader fixed inset-0 z-[100] flex flex-col items-center justify-center gap-5 bg-background"
    >
      <div className="relative flex h-24 w-24 items-center justify-center">
        <span className="landing-spin absolute inset-0 rounded-full border-2 border-primary/15 border-t-primary" />
        <span className="absolute inset-3 rounded-full bg-primary/10" />
        <span className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl border border-border/60 bg-card p-1.5 shadow-lg">
          <Image
            src={APP_LOGO}
            alt={APP_LOGO_ALT}
            width={40}
            height={40}
            priority
            className="h-full w-full object-contain"
          />
        </span>
      </div>

      <div className="space-y-1.5 text-center">
        <p className="text-sm font-black tracking-tight text-foreground">{APP_NAME}</p>
        <p className="landing-shimmer-text text-[11px] font-bold uppercase tracking-widest">
          {t("landing.loading.label")}
        </p>
      </div>
    </div>
  );
}
