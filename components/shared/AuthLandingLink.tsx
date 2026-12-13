"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useI18n } from "@/components/shared/I18nProvider";

/**
 * "Back to home page" pill shown above the Clerk sign-in / sign-up cards
 * (app/(auth) route group). The auth layout is the default entry point for
 * guests, so this gives them a way to reach the public landing page.
 */
export default function AuthLandingLink() {
  const { t } = useI18n();

  return (
    <Link
      href="/welcome"
      className="group inline-flex items-center gap-2 rounded-full border border-border/60 bg-card/80 px-3.5 py-2 text-xs font-bold text-muted-foreground shadow-sm backdrop-blur-xl transition-all hover:border-primary/40 hover:text-primary active:scale-[0.98]"
    >
      <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
      {t("landing.auth.backToHome")}
    </Link>
  );
}
