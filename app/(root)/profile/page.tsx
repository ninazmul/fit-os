"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useUser } from "@clerk/nextjs";
import { useI18n } from "@/components/shared/I18nProvider";
import { getFullProfileHealthMetrics } from "@/lib/actions/profile.actions";
import {
  generateAIProfileAssessment,
  type AIProfileAssessmentData,
} from "@/lib/actions/ai-profile.actions";
import {
  getGoalCelebrationStats,
  getGoalHistory,
  type GoalCelebrationStats,
} from "@/lib/actions/goal-history.actions";
import { useDataUpdateListener } from "@/lib/events";

import OnboardingModal from "@/components/shared/OnboardingModal";
import BodyMeasurementModal from "@/components/shared/BodyMeasurementModal";
import GoalTargetsEditorModal from "@/components/profile/GoalTargetsEditorModal";
import GoalCelebrationModal from "@/components/profile/GoalCelebrationModal";
import VitalsTargetsTab from "@/components/profile/VitalsTargetsTab";
import BodyMeasurementsTab from "@/components/profile/BodyMeasurementsTab";
import DeferredMount from "@/components/shared/DeferredMount";

import { Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import dynamic from "next/dynamic";
import type { IGoalHistory } from "@/types/fitness";

const AdUnit = dynamic(() => import("@/components/shared/AdUnit"), {
  ssr: false,
});
const DeferredAICoachMilestonesTab = dynamic(
  () => import("@/components/profile/AICoachMilestonesTab"),
  { loading: () => <ProfileSectionFallback heightClass="h-64" /> },
);
const DeferredProgressSection = dynamic(
  () => import("@/components/profile/ProgressSection"),
  { loading: () => <ProfileSectionFallback heightClass="h-[36rem]" /> },
);
const DeferredAnalyticsSection = dynamic(
  () => import("@/components/profile/AnalyticsSection"),
  { loading: () => <ProfileSectionFallback heightClass="h-96" /> },
);

function ProfileSectionFallback({ heightClass }: { heightClass: string }) {
  return (
    <div
      aria-hidden="true"
      className={`${heightClass} animate-pulse rounded-2xl border border-border/40 bg-muted/30`}
    />
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type HealthData = any;

export default function ProfilePage() {
  const { t } = useI18n();
  const { user: clerkUser } = useUser();
  const [data, setData] = useState<HealthData>(null);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [measurementModalOpen, setMeasurementModalOpen] = useState(false);
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [celebrationModalOpen, setCelebrationModalOpen] = useState(false);
  const [celebrationStats, setCelebrationStats] =
    useState<GoalCelebrationStats | null>(null);
  const [milestoneHistory, setMilestoneHistory] = useState<IGoalHistory[]>([]);
  const [aiAssessment, setAiAssessment] =
    useState<AIProfileAssessmentData | null>(null);
  const [aiAssessmentLoading, setAiAssessmentLoading] = useState(false);

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true);
      const [profileData, goalStats, goalMilestones] =
        await Promise.allSettled([
          getFullProfileHealthMetrics(),
          getGoalCelebrationStats(),
          getGoalHistory(),
        ]);
      if (profileData.status === "fulfilled") {
        setData(profileData.value);
        if (!profileData.value) setOnboardingOpen(true);
      }
      if (goalStats.status === "fulfilled") setCelebrationStats(goalStats.value);
      if (goalMilestones.status === "fulfilled")
        setMilestoneHistory(goalMilestones.value ?? []);
      [profileData, goalStats, goalMilestones].forEach((result) => {
        if (result.status === "rejected") {
          console.error("Error loading profile data:", result.reason);
        }
      });
    } finally {
      setLoading(false);
    }
  }, []);

  const aiAssessmentRequested = useRef(false);
  const aiAssessmentInFlight = useRef(false);
  const refreshAIAssessment = useCallback(async () => {
    if (aiAssessmentInFlight.current) return;

    aiAssessmentInFlight.current = true;
    try {
      aiAssessmentRequested.current = true;
      setAiAssessmentLoading(true);
      const aiData = await generateAIProfileAssessment();
      setAiAssessment(aiData);
    } catch (error) {
      console.error("Error loading AI profile assessment:", error);
    } finally {
      aiAssessmentInFlight.current = false;
      setAiAssessmentLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleDataUpdate = useCallback(
    (category?: string) => {
      if (
        category === "profile" ||
        category === "all" ||
        category === "measurement" ||
        category === "weight" ||
        category === "workout"
      ) {
        fetchAll();
        if (aiAssessmentRequested.current) {
          void refreshAIAssessment();
        }
      }
    },
    [fetchAll, refreshAIAssessment],
  );
  useDataUpdateListener(handleDataUpdate);

  const profile = data?.profile;
  const latest = data?.latestMeasurements;

  if (loading && !data) {
    return (
      <div className="space-y-5 animate-pulse max-w-7xl mx-auto pb-12">
        <div className="h-8 w-48 bg-muted/60 rounded-xl" />
        <div className="h-44 rounded-3xl bg-muted/40 border border-border/40" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="h-28 rounded-2xl bg-muted/40" />
          <div className="h-28 rounded-2xl bg-muted/40" />
          <div className="h-28 rounded-2xl bg-muted/40" />
          <div className="h-28 rounded-2xl bg-muted/40" />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-12 sm:space-y-8">
      {/* Modals */}
      <OnboardingModal
        open={onboardingOpen}
        onOpenChange={setOnboardingOpen}
        initialData={profile}
      />
      <GoalTargetsEditorModal
        open={goalModalOpen}
        onOpenChange={setGoalModalOpen}
        profile={profile}
        recommendedMacros={data?.recommendedMacros}
        onSaved={fetchAll}
      />
      <BodyMeasurementModal
        open={measurementModalOpen}
        onOpenChange={(open) => {
          setMeasurementModalOpen(open);
          if (!open) fetchAll();
        }}
        initialData={latest}
        onSuccess={fetchAll}
      />
      {celebrationStats && (
        <GoalCelebrationModal
          open={celebrationModalOpen}
          onOpenChange={setCelebrationModalOpen}
          stats={celebrationStats}
          onCompleted={fetchAll}
        />
      )}

      <header className="flex items-center justify-between gap-4 rounded-3xl border border-border/50 bg-card/70 p-4 shadow-sm sm:p-5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-lg font-black text-primary">
            {(profile?.name ||
              clerkUser?.fullName ||
              t("profile.defaultName"))
              .charAt(0)
              .toUpperCase()}
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-lg font-black sm:text-xl">
              {profile?.name || clerkUser?.fullName || t("profile.defaultName")}
            </h1>
            <p className="text-xs text-muted-foreground">{t("nav.profile")}</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {celebrationStats?.isGoalAchieved && (
            <Button
              type="button"
              size="icon"
              variant="outline"
              onClick={() => setCelebrationModalOpen(true)}
              aria-label={t("profile.celebration.viewCelebration")}
              title={t("profile.celebration.viewCelebration")}
              className="rounded-xl"
            >
              <Trophy className="h-4 w-4 text-amber-500" />
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            onClick={() => setOnboardingOpen(true)}
            className="rounded-xl text-xs font-bold"
          >
            {t("profile.actions.editProfile")}
          </Button>
        </div>
      </header>

      <VitalsTargetsTab
        data={data}
        onOpenGoalModal={() => setGoalModalOpen(true)}
        onOpenOnboarding={() => setOnboardingOpen(true)}
        compact
      />

      <BodyMeasurementsTab
        data={data}
        onOpenMeasurementModal={() => setMeasurementModalOpen(true)}
        compact
      />

      <DeferredMount
        fallback={<ProfileSectionFallback heightClass="h-64" />}
      >
        <DeferredAICoachMilestonesTab
          data={data}
          aiAssessment={aiAssessment}
          aiAssessmentLoading={aiAssessmentLoading}
          onRefreshAIAssessment={refreshAIAssessment}
          milestoneHistory={milestoneHistory}
          compact
        />
      </DeferredMount>

      <DeferredMount
        fallback={<ProfileSectionFallback heightClass="h-[36rem]" />}
      >
        <DeferredProgressSection compact />
      </DeferredMount>

      <DeferredMount
        fallback={<ProfileSectionFallback heightClass="h-96" />}
      >
        <DeferredAnalyticsSection compact />
      </DeferredMount>

      {/* Footer Ad */}
      <div className="pt-2">
        <AdUnit size="auto" maxWidth="970px" />
      </div>
    </div>
  );
}
