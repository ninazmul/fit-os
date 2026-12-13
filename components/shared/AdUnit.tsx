"use client";

import { useEffect, useId, useRef, useState } from "react";

export type AdSize =
  | "auto"
  | "banner"
  | "large-banner"
  | "leaderboard"
  | "medium-rectangle"
  | "large-rectangle"
  | "half-page";

type AdUnitProps = {
  slotId?: string;
  size?: AdSize;
  className?: string;
  label?: string;
  maxWidth?: string;
};

const SIZE_PRESETS: Record<AdSize, { w: number; h: number; format: string }> = {
  auto: { w: 0, h: 0, format: "auto" },
  banner: { w: 468, h: 60, format: "horizontal" },
  "large-banner": { w: 728, h: 90, format: "horizontal" },
  leaderboard: { w: 970, h: 90, format: "horizontal" },
  "medium-rectangle": { w: 300, h: 250, format: "rectangle" },
  "large-rectangle": { w: 336, h: 280, format: "rectangle" },
  "half-page": { w: 300, h: 600, format: "vertical" },
};

const ADSENSE_CLIENT_ID =
  process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
const ADSENSE_DEFAULT_SLOT = process.env.NEXT_PUBLIC_ADSENSE_SLOT_ID;
declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export default function AdUnit({
  slotId,
  size = "auto",
  className = "",
  label = "Sponsored",
  maxWidth,
}: AdUnitProps) {
  const instanceId = useId().replace(/:/g, "");
  const effectiveSlot = (slotId ?? ADSENSE_DEFAULT_SLOT ?? "").trim();
  const effectiveClient = (ADSENSE_CLIENT_ID ?? "").trim();
  const preset = SIZE_PRESETS[size] || SIZE_PRESETS.auto;
  const isResponsive = size === "auto";
  const pushed = useRef(false);
  const adRef = useRef<HTMLModElement>(null);
  const [adStatus, setAdStatus] = useState<"pending" | "filled" | "unfilled">(
    "pending",
  );

  useEffect(() => {
    if (!effectiveClient || !effectiveSlot) return;
    const ad = adRef.current;
    if (!ad) return;

    const updateStatus = () => {
      const status = ad.getAttribute("data-ad-status");
      if (status === "filled" || status === "unfilled") {
        setAdStatus(status);
      }
    };
    const observer = new MutationObserver(updateStatus);
    observer.observe(ad, {
      attributes: true,
      attributeFilter: ["data-ad-status"],
    });
    updateStatus();

    try {
      if (!pushed.current) {
        window.adsbygoogle = window.adsbygoogle || [];
        window.adsbygoogle.push({});
        pushed.current = true;
      }
    } catch (err) {
      console.warn("AdSense unit initialization notice:", err);
      ad.setAttribute("data-ad-status", "unfilled");
    }
    return () => observer.disconnect();
  }, [effectiveClient, effectiveSlot, instanceId]);

  if (!effectiveClient || !effectiveSlot || adStatus === "unfilled") return null;

  return (
    <div
      className={`mx-auto w-full my-4 ${className}`}
      style={{ maxWidth: maxWidth ?? (preset.w > 0 ? `${preset.w}px` : "100%") }}
    >
      {adStatus === "filled" && label && (
        <p className="mb-1 text-center text-[9px] font-bold uppercase tracking-widest text-muted-foreground/50">
          {label}
        </p>
      )}
      <div
        className={`flex justify-center overflow-hidden rounded-2xl ${
          adStatus === "filled"
            ? "border border-border/40 bg-card/30 p-1 backdrop-blur-sm transition-all hover:border-border/60"
            : ""
        }`}
      >
        <ins
          ref={adRef}
          key={`${effectiveSlot || "auto"}-${instanceId}`}
          className="adsbygoogle block w-full"
          style={{
            display: "block",
            width: isResponsive ? "100%" : `${preset.w}px`,
            minHeight:
              adStatus === "filled"
                ? isResponsive
                  ? "90px"
                  : `${preset.h}px`
                : 0,
          }}
          data-ad-client={effectiveClient}
          {...(effectiveSlot ? { "data-ad-slot": effectiveSlot } : {})}
          data-ad-format={isResponsive ? "auto" : preset.format}
          data-full-width-responsive={isResponsive ? "true" : "false"}
        />
      </div>
    </div>
  );
}
