"use client";

import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import {
  Flame,
  Dumbbell,
  Sparkles,
  ShieldCheck,
  Zap,
  Smartphone,
  Brain,
  TrendingUp,
  Moon,
  Lock,
  CheckCircle2,
  ArrowRight,
  LogIn,
} from "lucide-react";
import AdUnit from "@/components/shared/AdUnit";
import DeferredMount from "@/components/shared/DeferredMount";
import SectionSkeleton from "@/components/shared/SectionSkeleton";
import { LanguageToggle } from "@/components/shared/LanguageToggle";
import { useI18n } from "@/components/shared/I18nProvider";
import Health3DVisuals from "./Health3DVisuals";
import LandingLoader from "./LandingLoader";
import LandingVideo from "./LandingVideo";
import SupportWhatsApp from "./SupportWhatsApp";
import { cn } from "@/lib/utils";
import {
  APP_NAME,
  APP_VERSION,
  APP_TAGLINE,
  APP_LOGO,
  APP_LOGO_ALT,
} from "@/lib/constants";

/**
 * Height the calculator really occupies (measured 1500 / 1275 / 1195 px at
 * <640 / ≥640 / ≥768 px wide). The deferred placeholder must reserve exactly this
 * much, otherwise every block below it — including the closing CTA band and the
 * footer links — jumps down the moment the calculator chunk lands.
 */
const CALCULATOR_HEIGHT = "min-h-[1500px] sm:min-h-[1275px] md:min-h-[1195px]";

/**
 * The calculator is by far the heaviest block on this page, so its code is split
 * out of the landing bundle and only pulled in once it nears the viewport.
 */
const FitnessCalculator = dynamic(() => import("@/components/shared/FitnessCalculator"), {
  loading: () => <SectionSkeleton className={CALCULATOR_HEIGHT} />,
});

// Hero headline metrics
const heroStats = [
  { value: "100+", labelKey: "landing.stats.foods" },
  { value: "7", labelKey: "landing.stats.trackers" },
  { value: "Gemini", labelKey: "landing.stats.ai" },
];

// Core tracking pillars (bento grid)
const featureCards = [
  {
    icon: Flame,
    titleKey: "landing.feature.diet.title",
    descKey: "landing.serve.diet",
    accent: "text-emerald-500",
    ring: "bg-emerald-500/10",
  },
  {
    icon: Dumbbell,
    titleKey: "landing.feature.workout.title",
    descKey: "landing.serve.workout",
    accent: "text-blue-500",
    ring: "bg-blue-500/10",
  },
  {
    icon: TrendingUp,
    titleKey: "landing.feature.body.title",
    descKey: "landing.serve.body",
    accent: "text-orange-500",
    ring: "bg-orange-500/10",
  },
  {
    icon: Moon,
    titleKey: "landing.feature.sleep.title",
    descKey: "landing.serve.sleep",
    accent: "text-violet-500",
    ring: "bg-violet-500/10",
  },
];

const trustBadges = [
  { textKey: "landing.trust.noCreditCard", icon: Lock, sub: "100% Free" },
  { textKey: "landing.trust.encrypted", icon: ShieldCheck, sub: "Encrypted" },
  { textKey: "landing.trust.pwa", icon: Smartphone, sub: "Installable PWA" },
];

const navLinks = [
  { href: "#features", labelKey: "landing.nav.features" },
  { href: "#videos", labelKey: "landing.nav.videos" },
  { href: "#calc", labelKey: "nav.calculators" },
  { href: "/about", labelKey: "landing.nav.about" },
];

// 9:16 portrait ad clips placed in public/assets/videos
const adVideos = [
  {
    src: "/assets/videos/NutriBD_promo_9x16.mp4",
    titleKey: "landing.videos.promo.title",
    descKey: "landing.videos.promo.desc",
    tilt: "lg:[transform:rotateY(7deg)]",
  },
  {
    src: "/assets/videos/NutriBD_pills_9x16.mp4",
    titleKey: "landing.videos.pills.title",
    descKey: "landing.videos.pills.desc",
    tilt: "lg:[transform:rotateY(-7deg)]",
  },
  {
    src: "/assets/videos/NutriBD_rice_9x16.mp4",
    titleKey: "landing.videos.rice.title",
    descKey: "landing.videos.rice.desc",
    tilt: "lg:[transform:rotateY(7deg)]",
  },
];

// In-page shortcuts into the calculator tabs rendered further down the page
const calculatorShortcuts = [
  { id: "bmi", labelKey: "calculator.tab.bmi" },
  { id: "bmr", labelKey: "calculator.tab.bmr" },
  { id: "tdee", labelKey: "calculator.tab.tdee" },
  { id: "bodyfat", labelKey: "calculator.tab.bodyfat" },
  { id: "idealweight", labelKey: "calculator.tab.idealweight" },
];

/** Fade + rise on scroll for each landing block. */
function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export default function LandingShell() {
  const { t } = useI18n();

  return (
    <div className="relative z-10 mx-auto max-w-7xl px-3 pb-12 pt-2 sm:px-6 sm:pt-4 lg:px-8">
      {/* ── Boot overlay (fades out once the page hydrates) ──────── */}
      <LandingLoader />

      {/* ── Top navbar ───────────────────────────────────────────── */}
      <header className="sticky top-2 z-30 mb-6 flex items-center justify-between gap-2 rounded-2xl border border-border/60 bg-background/80 px-3.5 py-2.5 shadow-lg shadow-black/5 backdrop-blur-xl sm:top-3 sm:mb-10 sm:rounded-3xl sm:px-6 sm:py-3">
        <Link href="/welcome" className="group flex min-w-0 items-center gap-2.5 sm:gap-3">
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/50 bg-card p-1 shadow-xs transition-transform duration-300 group-hover:scale-105 sm:h-10 sm:w-10 sm:rounded-2xl">
            <Image src={APP_LOGO} alt={APP_LOGO_ALT} fill className="object-contain p-0.5" priority />
          </div>
          <div className="min-w-0">
            <span className="block truncate text-base font-black tracking-tight sm:text-lg">
              {APP_NAME}
            </span>
            <p className="hidden truncate text-[11px] font-medium text-muted-foreground sm:block">
              {APP_TAGLINE}
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-xl px-3 py-2 text-xs font-bold text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
            >
              {t(link.labelKey)}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <LanguageToggle />
          <Link
            href="/sign-in"
            className="flex rounded-xl border border-border/60 bg-muted/40 px-2.5 py-2 text-xs font-bold text-foreground transition-all hover:bg-muted active:scale-[0.98] sm:px-3.5"
          >
            {t("landing.footer.signIn")}
          </Link>
          <Link
            href="/sign-up"
            className="flex items-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-xs font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:bg-primary/90 active:scale-[0.98] sm:px-3.5"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t("landing.nav.getStarted")}</span>
            <span className="sm:hidden">{t("landing.nav.signUp")}</span>
          </Link>
        </div>
      </header>

      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section className="relative mb-14 sm:mb-20">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-12">
          <Reveal className="space-y-5 sm:space-y-6">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-[11px] font-bold text-primary shadow-xs">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>{t("landing.pill")}</span>
            </div>

            <h1 className="text-3xl font-black leading-[1.1] tracking-tight text-foreground sm:text-4xl lg:text-5xl xl:text-[3.4rem]">
              {t("landing.heroTitlePre")}{" "}
              <span className="bg-linear-to-r from-primary via-emerald-500 to-teal-500 bg-clip-text text-transparent">
                {t("landing.heroTitleHighlight")}
              </span>
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {t("landing.heroDesc")}
            </p>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <Link
                href="/sign-up"
                className="group flex items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground shadow-xl shadow-primary/25 transition-all hover:bg-primary/90 active:scale-[0.99]"
              >
                {t("landing.ctaCreate")}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="#calc"
                className="flex items-center justify-center gap-2 rounded-2xl border border-border/70 bg-card/60 px-5 py-3 text-sm font-bold text-foreground backdrop-blur-md transition-all hover:border-primary/40 hover:bg-card active:scale-[0.99]"
              >
                <Zap className="h-4 w-4 text-primary" />
                {t("landing.ctaExplore")}
              </Link>
            </div>

            <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
              {t("landing.hero.trust")}
            </p>

            <dl className="grid max-w-md grid-cols-3 gap-3 border-t border-border/50 pt-5">
              {heroStats.map((stat) => (
                <div key={stat.labelKey}>
                  <dt className="text-lg font-black tracking-tight text-foreground sm:text-xl">
                    {stat.value}
                  </dt>
                  <dd className="mt-0.5 text-[10px] font-bold uppercase leading-tight tracking-wide text-muted-foreground">
                    {t(stat.labelKey)}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <Reveal delay={0.12} className="relative">
            <Health3DVisuals />
          </Reveal>
        </div>
      </section>

      {/* ── Trust strip ──────────────────────────────────────────── */}
      <Reveal className="mb-14 sm:mb-20">
        <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
          {trustBadges.map(({ textKey, icon: Icon, sub }) => (
            <div
              key={textKey}
              className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-border/50 bg-card/60 px-2 py-3 text-center backdrop-blur-md transition-colors hover:border-primary/30"
            >
              <Icon className="h-4 w-4 text-primary" />
              <span className="mt-0.5 w-full truncate text-[10px] font-black text-foreground sm:text-xs">
                {t(textKey)}
              </span>
              <span className="w-full truncate text-[9px] font-medium text-muted-foreground">
                {sub}
              </span>
            </div>
          ))}
        </div>
      </Reveal>

      {/* ── Feature bento ────────────────────────────────────────── */}
      <section id="features" className="mb-14 scroll-mt-24 sm:mb-20">
        <Reveal className="mx-auto mb-8 max-w-2xl text-center">
          <p className="text-[11px] font-black uppercase tracking-wider text-primary">
            {t("landing.serve.title")}
          </p>
          <h2 className="mt-2 text-2xl font-black tracking-tight text-foreground sm:text-3xl">
            {t("landing.features.title")}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {t("landing.features.subtitle")}
          </p>
        </Reveal>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featureCards.map(({ icon: Icon, titleKey, descKey, accent, ring }, index) => (
            <Reveal key={titleKey} delay={index * 0.06} className="h-full">
              <div className="tilt-scene h-full">
                <div className="tilt-card relative h-full overflow-hidden rounded-3xl border border-border/60 bg-card/70 p-5 backdrop-blur-xl">
                  <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-primary/10 blur-2xl" />
                  <span
                    className={cn(
                      "tilt-layer flex h-11 w-11 items-center justify-center rounded-2xl shadow-sm",
                      ring,
                      accent,
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-base font-black text-foreground">{t(titleKey)}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    {t(descKey)}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        {/* AI spotlight */}
        <Reveal delay={0.15} className="mt-4">
          <div className="tilt-scene">
            <div className="tilt-card relative overflow-hidden rounded-3xl border border-primary/30 bg-linear-to-br from-primary/12 via-card/80 to-emerald-500/10 p-6 backdrop-blur-xl sm:p-8">
              <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-primary/15 blur-3xl" />
              <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-4">
                  <span className="tilt-layer flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-primary shadow-sm">
                    <Brain className="h-6 w-6" />
                  </span>
                  <div className="max-w-xl">
                    <h3 className="text-lg font-black text-foreground">
                      {t("landing.feature.ai.title")}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                      {t("landing.serve.ai")}
                    </p>
                  </div>
                </div>
                <Link
                  href="/sign-up"
                  className="group flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/25 transition-all hover:bg-primary/90 active:scale-[0.99]"
                >
                  {t("landing.nav.getStarted")}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ── 9:16 ad videos ───────────────────────────────────────── */}
      <section id="videos" className="mb-14 scroll-mt-24 sm:mb-20">
        <Reveal className="mx-auto mb-8 max-w-2xl text-center">
          <h2 className="text-2xl font-black tracking-tight text-foreground sm:text-3xl">
            {t("landing.videos.title")}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {t("landing.videos.subtitle")}
          </p>
        </Reveal>

        <div className="mx-auto grid max-w-lg grid-cols-2 gap-4 sm:max-w-3xl sm:grid-cols-3 sm:gap-6 lg:max-w-4xl lg:gap-8">
          {adVideos.map((video, index) => (
            <Reveal key={video.src} delay={index * 0.1}>
              <div className="space-y-3">
                <div className="tilt-scene">
                  <div
                    className={cn(
                      "tilt-card relative aspect-[9/16] overflow-hidden rounded-[2rem] border border-border/60 bg-black shadow-2xl shadow-black/20 transition-transform",
                      video.tilt,
                    )}
                  >
                    <LandingVideo src={video.src} label={t(video.titleKey)} />
                  </div>
                </div>
                <div className="text-center">
                  <p className="text-xs font-black text-foreground">{t(video.titleKey)}</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                    {t(video.descKey)}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── Calculators ──────────────────────────────────────────── */}
      <section className="mb-14 scroll-mt-24 sm:mb-20">
        <Reveal className="mb-4 space-y-2.5">
          <p className="text-[11px] font-black uppercase tracking-wider text-muted-foreground">
            {t("landing.calculatorsLabel")}
          </p>
          <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            {calculatorShortcuts.map((item) => (
              <Link
                key={item.id}
                href={`#calc-${item.id}`}
                className="flex shrink-0 items-center gap-1.5 rounded-full border border-border/60 bg-muted/40 px-3.5 py-1.5 text-xs font-bold text-foreground transition-all hover:border-primary/40 hover:bg-primary/10 hover:text-primary"
              >
                <Zap className="h-3 w-3 text-primary" />
                {t(item.labelKey)}
              </Link>
            ))}
          </div>
        </Reveal>

        <div id="calc" className="scroll-mt-24">
          <DeferredMount
            eagerHash="#calc"
            fallback={<SectionSkeleton label={t("landing.calc.loading")} className={CALCULATOR_HEIGHT} />}
          >
            <FitnessCalculator />
          </DeferredMount>
        </div>
      </section>

      {/* ── Closing CTA band ─────────────────────────────────────── */}
      <Reveal className="mb-14 sm:mb-20">
        <div className="relative overflow-hidden rounded-[2.5rem] border border-primary/30 bg-linear-to-br from-primary/15 via-card/80 to-emerald-500/10 p-8 text-center backdrop-blur-xl sm:p-12">
          <div className="pointer-events-none absolute -left-16 -top-16 h-52 w-52 rounded-full bg-primary/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 -right-16 h-52 w-52 rounded-full bg-emerald-500/15 blur-3xl" />
          <div className="relative mx-auto max-w-xl space-y-4">
            <h2 className="text-2xl font-black tracking-tight text-foreground sm:text-3xl">
              {t("landing.ctaBand.title")}
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {t("landing.ctaBand.desc")}
            </p>
            <div className="flex flex-col justify-center gap-2.5 pt-1 sm:flex-row">
              <Link
                href="/sign-up"
                className="flex items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground shadow-xl shadow-primary/25 transition-all hover:bg-primary/90 active:scale-[0.99]"
              >
                <CheckCircle2 className="h-4 w-4" />
                {t("landing.ctaCreate")}
              </Link>
              <Link
                href="/sign-in"
                className="flex items-center justify-center gap-2 rounded-2xl border border-border/70 bg-card/60 px-5 py-3 text-sm font-bold text-foreground backdrop-blur-md transition-all hover:bg-card active:scale-[0.99]"
              >
                <LogIn className="h-4 w-4 text-primary" />
                {t("landing.footer.signIn")}
              </Link>
            </div>
          </div>
        </div>
      </Reveal>

      {/* ── Ad unit ──────────────────────────────────────────────── */}
      <div className="border-t border-border/60 py-4 sm:py-6">
        <AdUnit size="auto" maxWidth="970px" />
      </div>

      {/* ── Footer ───────────────────────────────────────────────── */}
      <footer className="border-t border-border/60 py-8 sm:py-10">
        <div className="flex flex-col items-center justify-between gap-6 text-center sm:flex-row sm:text-left">
          <div className="space-y-1.5">
            <div className="flex items-center justify-center gap-2 sm:justify-start">
              <span className="font-black text-foreground">{APP_NAME}</span>
              <span className="rounded-full border border-border/60 bg-muted/50 px-2 py-0.5 text-[10px] font-black text-muted-foreground">
                {APP_VERSION}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">{APP_TAGLINE}</p>
          </div>

          <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-bold">
            <Link
              href="#features"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              {t("landing.nav.features")}
            </Link>
            <Link
              href="#calc"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              {t("nav.calculators")}
            </Link>
            <Link
              href="/sign-in"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              {t("landing.footer.signIn")}
            </Link>
            <Link
              href="/about"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              {t("landing.footer.aboutDonate")}
            </Link>
          </nav>
        </div>
      </footer>

      {/* ── Floating personal-support WhatsApp button ────────────── */}
      <SupportWhatsApp />
    </div>
  );
}
