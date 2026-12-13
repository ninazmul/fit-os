"use client";

import { useState, useEffect } from "react";
import { generateInsights } from "@/lib/actions/insights.actions";
import {
  generateDeepAIAnalytics,
  type AIAnalyticsData,
} from "@/lib/actions/ai-analytics.actions";
import { Button } from "@/components/ui/button";
import toast from "react-hot-toast";
import {
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Info,
  Lightbulb,
  ArrowRight,
  RefreshCw,
  Trophy,
  TrendingUp,
  Utensils,
  Dumbbell,
  Moon,
  Zap,
  Heart,
  Target,
  BarChart2,
  ChevronRight,
  Star,
  ShieldCheck,
} from "lucide-react";
import type { AIInsight } from "@/types/fitness";
import Link from "next/link";
import { useI18n } from "@/components/shared/I18nProvider";
import { useDynamicTranslation } from "@/lib/i18n/use-dynamic-translation";

const CATEGORY_FILTERS = [
  "all",
  "nutrition",
  "training",
  "recovery",
  "longevity",
  "habits",
] as const;
type CategoryFilter = (typeof CATEGORY_FILTERS)[number];

const categoryIcons: Record<string, React.ElementType> = {
  nutrition: Utensils,
  training: Dumbbell,
  recovery: Moon,
  longevity: Heart,
  habits: Zap,
  all: Sparkles,
};

const insightTypeStyles: Record<string, string> = {
  critical: "border-red-500/30 bg-red-500/10 text-red-900 dark:text-red-200",
  optimization:
    "border-amber-500/30 bg-amber-500/10 text-amber-900 dark:text-amber-200",
  achievement:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200",
  milestone:
    "border-blue-500/30 bg-blue-500/10 text-blue-900 dark:text-blue-200",
  // legacy
  warning:
    "border-amber-500/30 bg-amber-500/10 text-amber-900 dark:text-amber-200",
  success:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200",
  info: "border-blue-500/30 bg-blue-500/10 text-blue-900 dark:text-blue-200",
  tip: "border-purple-500/30 bg-purple-500/10 text-purple-900 dark:text-purple-200",
};

const insightTypeIcons: Record<string, React.ElementType> = {
  critical: AlertTriangle,
  optimization: Lightbulb,
  achievement: CheckCircle2,
  milestone: Trophy,
  warning: AlertTriangle,
  success: CheckCircle2,
  info: Info,
  tip: Lightbulb,
};

function ScoreRing({
  score,
  label,
  color,
}: {
  score: number;
  label: string;
  color: string;
}) {
  const circumference = 2 * Math.PI * 38;
  const offset = circumference - (score / 100) * circumference;
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative w-20 h-20">
        <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
          <circle
            cx="50"
            cy="50"
            r="38"
            fill="none"
            strokeWidth="8"
            className="stroke-muted/40"
          />
          <circle
            cx="50"
            cy="50"
            r="38"
            fill="none"
            strokeWidth="8"
            stroke={color}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{
              transition: "stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)",
            }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-lg font-black">{score}</span>
        </div>
      </div>
      <span className="text-[10px] font-semibold text-muted-foreground text-center">
        {label}
      </span>
    </div>
  );
}

export default function AnalyticsSection({
  compact = false,
}: {
  compact?: boolean;
}) {
  const { t } = useI18n();

  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [aiData, setAiData] = useState<AIAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);
  const [activeFilter, setActiveFilter] = useState<CategoryFilter>("all");

  // AI-generated report is translated on the fly.
  const localizedAI = useDynamicTranslation(aiData);
  const localizedLegacyInsights = useDynamicTranslation(insights);

  useEffect(() => {
    const fetch = async () => {
      try {
        setLoading(true);
        // allSettled so a failing AI analytics call never hides the rule-based
        // insights (and vice-versa) — each result is applied independently.
        const [aiResults, deepAI] = await Promise.allSettled([
          generateInsights(),
          generateDeepAIAnalytics(),
        ]);
        if (aiResults.status === "fulfilled") setInsights(aiResults.value ?? []);
        if (deepAI.status === "fulfilled") setAiData(deepAI.value);
        [aiResults, deepAI].forEach((result) => {
          if (result.status === "rejected") {
            console.error("Error loading analytics data:", result.reason);
          }
        });
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const refreshAI = async () => {
    try {
      setAiLoading(true);
      const [deepAI, legacyInsights] = await Promise.allSettled([
        generateDeepAIAnalytics(),
        generateInsights(),
      ]);
      if (deepAI.status === "fulfilled") setAiData(deepAI.value);
      if (legacyInsights.status === "fulfilled")
        setInsights(legacyInsights.value ?? []);
      if (deepAI.status === "rejected" && legacyInsights.status === "rejected") {
        toast.error(t("analytics.refreshFailed"));
      } else {
        toast.success(t("analytics.refreshed"));
      }
    } finally {
      setAiLoading(false);
    }
  };

  const filteredInsights = [
    ...(aiData?.categorizedInsights || []).filter(
      (i) => activeFilter === "all" || i.category === activeFilter,
    ),
    ...insights.filter(() => activeFilter === "all"),
  ];

  const scoreGradeColor = (s: number) =>
    s >= 85
      ? "hsl(142, 76%, 45%)"
      : s >= 70
        ? "hsl(48, 96%, 53%)"
        : "hsl(0, 84%, 60%)";

  if (compact) {
    const compactScores = aiData
      ? [
          { label: t("analytics.nutrition"), value: aiData.scoreBreakdown.nutrition },
          { label: t("analytics.workouts"), value: aiData.scoreBreakdown.workouts },
          { label: t("analytics.recovery"), value: aiData.scoreBreakdown.recovery },
          { label: t("analytics.hydration"), value: aiData.scoreBreakdown.hydration },
        ]
      : [];

    return (
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-black">{t("analytics.healthInsights")}</h2>
          <Button
            onClick={refreshAI}
            size="sm"
            variant="outline"
            disabled={aiLoading}
            className="rounded-xl gap-1.5 text-xs font-bold"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${aiLoading ? "animate-spin" : ""}`}
            />
            {aiLoading ? t("analytics.analysing") : t("analytics.refresh")}
          </Button>
        </div>

        {loading ? (
          <div className="glass-card h-36 animate-pulse rounded-2xl border border-border/50" />
        ) : aiData ? (
          <div className="glass-card space-y-4 rounded-2xl border border-primary/20 p-4 sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-full border-4 text-center"
                style={{ borderColor: scoreGradeColor(aiData.healthScore) }}
              >
                <span className="text-xl font-black leading-none">
                  {aiData.healthScore}
                </span>
                <span className="text-[8px] font-bold text-muted-foreground">
                  {t("analytics.score")}
                </span>
              </div>
              <div className="min-w-0">
                <p className="font-bold">
                  {localizedAI?.healthGrade ?? aiData.healthGrade}
                </p>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {localizedAI?.executiveSummary ?? aiData.executiveSummary}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {compactScores.map(({ label, value }) => (
                <div
                  key={label}
                  className="rounded-xl bg-muted/40 px-3 py-2 text-center"
                >
                  <p className="text-lg font-black">{value}</p>
                  <p className="text-[10px] text-muted-foreground">{label}</p>
                </div>
              ))}
            </div>

          </div>
        ) : (
          <div className="glass-card rounded-2xl border border-border/50 p-5 text-sm text-muted-foreground">
            {t("analytics.emptyInsights")}
          </div>
        )}
      </section>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Section toolbar: AI analysis refresh (relocated from the old page header) */}
      <div className="flex items-center justify-end">
        <Button
          onClick={refreshAI}
          size="sm"
          variant="outline"
          disabled={aiLoading}
          className="rounded-xl gap-1.5 text-xs font-bold"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${aiLoading ? "animate-spin" : ""}`}
          />
          {aiLoading ? t("analytics.analysing") : t("analytics.refresh")}
        </Button>
      </div>

      {/* Health Score Banner */}
      {loading ? (
        <div className="glass-card rounded-3xl border border-border/50 p-6 animate-pulse h-48" />
      ) : aiData ? (
        <div className="glass-card rounded-3xl border border-primary/20 overflow-hidden">
          <div className="bg-linear-to-br from-primary/15 via-transparent to-purple-500/10 p-6">
            <div className="flex flex-wrap items-center gap-6">
              {/* Big Score Ring */}
              <div className="relative">
                <div className="w-28 h-28">
                  <svg
                    viewBox="0 0 100 100"
                    className="w-full h-full -rotate-90"
                  >
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      strokeWidth="10"
                      className="stroke-muted/30"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      strokeWidth="10"
                      stroke={scoreGradeColor(aiData.healthScore)}
                      strokeDasharray={2 * Math.PI * 40}
                      strokeDashoffset={
                        2 * Math.PI * 40 * (1 - aiData.healthScore / 100)
                      }
                      strokeLinecap="round"
                      style={{
                        transition:
                          "stroke-dashoffset 1.5s cubic-bezier(0.4,0,0.2,1)",
                      }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-black leading-none">
                      {aiData.healthScore}
                    </span>
                    <span className="text-[9px] text-muted-foreground font-semibold tracking-wide">
                      {t("analytics.score")}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg font-black">
                    {localizedAI?.healthGrade ?? aiData.healthGrade}
                  </span>
                  {aiData.isAIGenerated && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/20 text-primary font-bold flex items-center gap-1">
                      <Sparkles className="w-2.5 h-2.5" /> Gemini AI
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">
                  {localizedAI?.executiveSummary ?? aiData.executiveSummary}
                </p>
              </div>

              {/* Component scores */}
              <div className="flex gap-4 flex-wrap">
                <ScoreRing
                  score={aiData.scoreBreakdown.nutrition}
                  label={t("analytics.nutrition")}
                  color="#10b981"
                />
                <ScoreRing
                  score={aiData.scoreBreakdown.workouts}
                  label={t("analytics.workouts")}
                  color="#6366f1"
                />
                <ScoreRing
                  score={aiData.scoreBreakdown.recovery}
                  label={t("analytics.recovery")}
                  color="#8b5cf6"
                />
                <ScoreRing
                  score={aiData.scoreBreakdown.hydration}
                  label={t("analytics.hydration")}
                  color="#3b82f6"
                />
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Strengths & Growth Areas */}
      {aiData &&
        (aiData.keyStrengths.length > 0 || aiData.growthAreas.length > 0) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="glass-card p-5 rounded-3xl border border-emerald-500/20 space-y-3">
              <h3 className="font-bold text-sm flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                <ShieldCheck className="w-4 h-4" />{" "}
                {t("analytics.keyStrengths")}
              </h3>
              <ul className="space-y-2">
                {(localizedAI?.keyStrengths ?? aiData.keyStrengths).map(
                  (s, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-xs leading-relaxed"
                    >
                      <Star className="w-3 h-3 text-emerald-500 shrink-0 mt-0.5" />
                      {s}
                    </li>
                  ),
                )}
              </ul>
            </div>
            <div className="glass-card p-5 rounded-3xl border border-amber-500/20 space-y-3">
              <h3 className="font-bold text-sm flex items-center gap-2 text-amber-700 dark:text-amber-400">
                <TrendingUp className="w-4 h-4" /> {t("analytics.growthAreas")}
              </h3>
              <ul className="space-y-2">
                {(localizedAI?.growthAreas ?? aiData.growthAreas).map(
                  (g, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-xs leading-relaxed"
                    >
                      <ChevronRight className="w-3 h-3 text-amber-500 shrink-0 mt-0.5" />
                      {g}
                    </li>
                  ),
                )}
              </ul>
            </div>
          </div>
        )}

      {/* 7-Day Action Plan */}
      {aiData && aiData.actionPlan.length > 0 && (
        <div className="glass-card p-5 rounded-3xl border border-border/50 space-y-4">
          <h2 className="font-bold text-base flex items-center gap-2">
            <Target className="w-5 h-5 text-primary" />
            {t("analytics.actionPlanTitle")}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {aiData.actionPlan.map((step, idx) => {
              const localizedStep =
                (localizedAI?.actionPlan ?? aiData.actionPlan)[idx] ?? step;
              return (
                <div
                  key={step.step}
                  className="p-4 rounded-2xl bg-muted/40 border border-border/30 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black text-muted-foreground">
                      {t("analytics.step", { step: step.step })}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        step.impact === "High"
                          ? "bg-primary/15 text-primary"
                          : step.impact === "Quick Win"
                            ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                            : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                      }`}
                    >
                      {localizedStep.impact ?? step.impact}
                    </span>
                  </div>
                  <p className="text-xs font-bold">{localizedStep.title}</p>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    {localizedStep.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Insight Filter Tabs */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-primary" />
            {t("analytics.healthInsights")}
          </h2>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-hide">
          {CATEGORY_FILTERS.map((filter) => {
            const Icon = categoryIcons[filter] || Sparkles;
            return (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap transition-all border ${
                  activeFilter === filter
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-muted/40 text-muted-foreground border-border/40 hover:border-primary/40 hover:text-primary"
                }`}
              >
                <Icon className="w-3 h-3" />
                {t(`analytics.filter.${filter}`)}
              </button>
            );
          })}
        </div>

        {filteredInsights.length === 0 && !loading && (
          <div className="glass-card p-8 text-center rounded-3xl border border-border/50 text-xs text-muted-foreground">
            {t("analytics.emptyInsights")}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* AI Categorized Insights */}
          {(aiData?.categorizedInsights || [])
            .map((item, idx) => ({
              item,
              localized:
                (localizedAI?.categorizedInsights ??
                  aiData?.categorizedInsights ??
                  [])[idx] ?? item,
            }))
            .filter(
              ({ item }) =>
                activeFilter === "all" || item.category === activeFilter,
            )
            .map(({ item, localized }) => {
              const Icon = insightTypeIcons[item.type] || Info;
              const style = insightTypeStyles[item.type];
              return (
                <div
                  key={item.id}
                  className={`p-5 rounded-3xl border ${style} space-y-2 relative overflow-hidden`}
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-xl bg-background/60 backdrop-blur-sm shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-bold text-sm">{localized.title}</h3>
                        {item.metric && (
                          <span className="text-[10px] font-black bg-background/60 px-2 py-0.5 rounded-full shrink-0">
                            {localized.metric}
                          </span>
                        )}
                      </div>
                      <p className="text-xs mt-1 leading-relaxed opacity-90">
                        {localized.description}
                      </p>
                      {item.recommendation && (
                        <p className="text-[11px] mt-1.5 opacity-75 italic leading-relaxed">
                          💡 {localized.recommendation}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

          {/* Legacy Rule-Based Insights (shown only in "all" tab) */}
          {activeFilter === "all" &&
            insights.map((item, idx) => {
              const Icon = insightTypeIcons[item.type] || Info;
              const style = insightTypeStyles[item.type];
              const localized = localizedLegacyInsights[idx] ?? item;
              return (
                <div
                  key={item.id}
                  className={`p-5 rounded-3xl border ${style} space-y-2 relative overflow-hidden`}
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-xl bg-background/60 backdrop-blur-sm shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm">{localized.title}</h3>
                      <p className="text-xs mt-1 leading-relaxed opacity-90">
                        {localized.description}
                      </p>
                      {item.actionableText && (
                        <Link href="/diet">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="mt-3 text-xs font-bold gap-1 px-0 hover:bg-transparent"
                          >
                            {localized.actionableText}{" "}
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* Correlation Observations */}
      {aiData && aiData.correlations.length > 0 && (
        <div className="glass-card p-5 rounded-3xl border border-border/50 space-y-4">
          <h2 className="font-bold text-base flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-purple-500" />
            {t("analytics.correlations")}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {aiData.correlations.map((cor, i) => {
              const localizedCor =
                (localizedAI?.correlations ?? aiData.correlations)[i] ?? cor;
              return (
                <div
                  key={i}
                  className="p-4 rounded-2xl bg-purple-500/5 border border-purple-500/20 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-purple-700 dark:text-purple-300">
                      {localizedCor.title}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        cor.confidence === "High"
                          ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                          : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                      }`}
                    >
                      {t("analytics.confidence", {
                        level: localizedCor.confidence ?? cor.confidence,
                      })}
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    {localizedCor.observation}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Daily Targets Overview removed — targets already live in the Targets tab */}
    </div>
  );
}
