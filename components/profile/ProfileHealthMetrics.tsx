"use client";

import { Flame, Heart, Scale, ShieldCheck, Zap } from "lucide-react";
import StatCard from "@/components/shared/StatCard";
import { useI18n } from "@/components/shared/I18nProvider";
import { cn } from "@/lib/utils";

interface ProfileHealthMetricsProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any;
}

export default function ProfileHealthMetrics({
  data,
}: ProfileHealthMetricsProps) {
  const { t } = useI18n();
  const profile = data?.profile;
  const metrics = data?.metrics;

  return (
    <section className="space-y-3">
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
        <StatCard
          title={t("profile.metric.currentWeight")}
          value={metrics?.currentWeight ?? profile?.currentWeight ?? "--"}
          unit="kg"
          subtitle={t("profile.metric.targetSubtitle", {
            value: profile?.targetWeight ?? "--",
          })}
          icon={Scale}
          variant="purple"
        />

        <div className="glass-card relative overflow-hidden rounded-2xl border border-border/50 p-3.5 transition-all hover:shadow-md sm:p-4 stat-card-orange">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                {t("profile.metric.bmi")}
              </p>
              <div className="mt-1 flex items-baseline gap-1">
                <span className="text-xl font-black tracking-tight sm:text-2xl">
                  {metrics?.bmi ?? "--"}
                </span>
                <span className="text-xs font-semibold text-muted-foreground">
                  kg/m²
                </span>
              </div>
              {metrics?.bmiCategory && (
                <p
                  className={cn(
                    "mt-1 text-xs font-bold",
                    metrics.bmiCategory.color,
                  )}
                >
                  {metrics.bmiCategory.label}
                </p>
              )}
            </div>
            <div className="flex items-center justify-center rounded-xl bg-amber-500/10 p-2 text-amber-600 dark:text-amber-400 sm:p-2.5">
              <Heart className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
          </div>
          {metrics?.idealWeightRange && (
            <p className="mt-2 border-t border-border/40 pt-2 text-[10px] font-medium text-muted-foreground">
              <span className="font-bold">
                {t("profile.metric.idealRange")}
              </span>{" "}
              {metrics.idealWeightRange.min} - {metrics.idealWeightRange.max} kg
            </p>
          )}
        </div>

        <StatCard
          title={t("profile.metric.bmrTitle")}
          value={metrics?.bmr ?? "--"}
          unit="kcal"
          subtitle={t("profile.metric.bmrSubtitle")}
          icon={Zap}
          variant="orange"
        />
        <StatCard
          title={t("profile.metric.tdeeTitle")}
          value={metrics?.tdee ?? "--"}
          unit="kcal"
          subtitle={t("profile.metric.tdeeSubtitle")}
          icon={Flame}
          variant="green"
        />
      </div>

      <div className="glass-card space-y-3 rounded-2xl border border-border/50 p-4 sm:p-5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-primary sm:h-5 sm:w-5" />
          <h3 className="text-sm font-bold sm:text-base">
            {t("profile.bodyComp.title")}
          </h3>
        </div>
        {metrics?.bodyFatPct == null && (
          <p className="text-xs text-muted-foreground">
            {t("profile.bodyComp.hint")}
          </p>
        )}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
          <MetricTile
            label={t("profile.bodyComp.bodyFat")}
            value={metrics?.bodyFatPct}
            unit="%"
            subtitle={metrics?.bodyFatCategory?.label}
          />
          <MetricTile
            label={t("profile.bodyComp.leanMass")}
            value={metrics?.leanMass}
            unit="kg"
          />
          <MetricTile
            label={t("profile.bodyComp.fatMass")}
            value={metrics?.fatMass}
            unit="kg"
          />
          <MetricTile
            label={t("profile.bodyComp.whr")}
            value={metrics?.whr}
            subtitle={metrics?.whrRisk?.label}
          />
          <MetricTile
            label={t("profile.bodyComp.whtr")}
            value={metrics?.whtr}
            subtitle={metrics?.whtrCategory?.label}
          />
          <MetricTile
            label={t("profile.metric.metabolicAge")}
            value={metrics?.metabolicAge}
            unit="yrs"
          />
        </div>
      </div>
    </section>
  );
}

function MetricTile({
  label,
  value,
  unit,
  subtitle,
}: {
  label: string;
  value?: number | null;
  unit?: string;
  subtitle?: string;
}) {
  return (
    <div className="space-y-1 rounded-2xl border border-border/30 bg-muted/40 p-3">
      <p className="text-[11px] font-medium text-muted-foreground">{label}</p>
      <p className="text-lg font-bold">
        {value ?? "--"}
        {value != null && unit && (
          <span className="ml-1 text-xs font-semibold text-muted-foreground">
            {unit}
          </span>
        )}
      </p>
      {subtitle && (
        <p className="text-[10px] font-semibold text-muted-foreground">
          {subtitle}
        </p>
      )}
    </div>
  );
}
