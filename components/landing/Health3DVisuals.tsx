"use client";

import type { MouseEvent } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import {
  Flame,
  Dumbbell,
  Moon,
  Droplets,
  Zap,
  Sparkles,
  CheckCircle2,
  Activity,
} from "lucide-react";

/**
 * Interactive 3D hero scene.
 *
 * The whole scene sits on a `.perspective-scene` stage; pointer movement
 * rotates it on X/Y while each floating element is pushed to a different
 * Z-depth so the parallax feels like real depth rather than a flat pan.
 */
export default function Health3DVisuals() {
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const springX = useSpring(pointerX, { stiffness: 110, damping: 18, mass: 0.4 });
  const springY = useSpring(pointerY, { stiffness: 110, damping: 18, mass: 0.4 });

  const rotateY = useTransform(springX, [-0.5, 0.5], [20, -20]);
  const rotateX = useTransform(springY, [-0.5, 0.5], [-16, 16]);

  const handleMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    pointerX.set((event.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((event.clientY - rect.top) / rect.height - 0.5);
  };

  const handleLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  return (
    <div
      className="perspective-scene relative w-full select-none"
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      <div className="relative mx-auto h-[380px] w-full max-w-[460px] sm:h-[440px]">
        {/* Ambient aurora glow */}
        <div
          aria-hidden="true"
          className="animate-aurora pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="animate-aurora pointer-events-none absolute bottom-4 right-6 h-40 w-40 rounded-full bg-emerald-500/15 blur-3xl"
          style={{ animationDelay: "-5s" }}
        />

        {/* Perspective floor grid */}
        <div
          aria-hidden="true"
          className="scene-grid pointer-events-none absolute -inset-x-6 bottom-0 h-40 opacity-50"
          style={{
            transform: "rotateX(74deg)",
            transformOrigin: "bottom center",
            maskImage: "linear-gradient(to top, black, transparent)",
            WebkitMaskImage: "linear-gradient(to top, black, transparent)",
          }}
        />

        {/* Rotating 3D stage */}
        <motion.div
          className="preserve-3d absolute inset-0"
          style={{ rotateX, rotateY }}
        >
          {/* Orbital rings (center-anchored with margins so keyframes own the transform) */}
          <div
            aria-hidden="true"
            className="animate-orbit-plane absolute left-1/2 top-1/2 -ml-[150px] -mt-[150px] h-[300px] w-[300px] rounded-full border-2 border-dashed border-primary/25"
          />
          <div
            aria-hidden="true"
            className="animate-orbit-plane absolute left-1/2 top-1/2 -ml-[200px] -mt-[200px] h-[400px] w-[400px] rounded-full border border-primary/15"
            style={{ animationDuration: "32s", animationDirection: "reverse" }}
          />

          {/* Pulsing halo behind the device */}
          <div
            aria-hidden="true"
            className="animate-pulse-ring absolute left-1/2 top-1/2 -ml-[110px] -mt-[110px] h-[220px] w-[220px] rounded-full border border-primary/40"
          />

          {/* ── Floating stat chips ───────────────────────────────── */}
          <Chip
            className="left-[1%] top-[13%] hidden sm:flex"
            depth={70}
            icon={<Zap className="h-3.5 w-3.5 fill-current" />}
            label="Streak"
            value="12 days"
            tone="border-amber-500/30 bg-amber-500/10 text-amber-500"
            animate="animate-float-slow"
          />
          <Chip
            className="left-[0%] top-[38%] flex"
            depth={110}
            icon={<Flame className="h-3.5 w-3.5" />}
            label="Calories"
            value="1,840 kcal"
            tone="border-primary/30 bg-primary/10 text-primary"
            animate="animate-float-med"
          />
          <Chip
            className="right-[0%] top-[20%] flex"
            depth={95}
            icon={<Dumbbell className="h-3.5 w-3.5" />}
            label="Workout"
            value="45 min"
            tone="border-blue-500/30 bg-blue-500/10 text-blue-500"
            animate="animate-float-slow"
          />
          <Chip
            className="bottom-[21%] left-[2%] hidden sm:flex"
            depth={100}
            icon={<Moon className="h-3.5 w-3.5" />}
            label="Sleep"
            value="7h 30m"
            tone="border-violet-500/30 bg-violet-500/10 text-violet-500"
            animate="animate-float-med"
          />
          <Chip
            className="bottom-[15%] right-[1%] flex"
            depth={125}
            icon={<Droplets className="h-3.5 w-3.5" />}
            label="Water"
            value="2.5 L"
            tone="border-cyan-500/30 bg-cyan-500/10 text-cyan-500"
            animate="animate-float-slow"
          />

          {/* ── Device mockup ─────────────────────────────────────── */}
          <div
            className="absolute left-1/2 top-1/2"
            style={{ transform: "translate(-50%, -50%) translateZ(45px)" }}
          >
            <div className="animate-float-slow [transform-style:preserve-3d]">
              <div className="w-[210px] rounded-[2rem] border border-white/50 bg-card/90 p-2 shadow-2xl shadow-black/25 backdrop-blur-xl dark:border-white/10">
                <div className="space-y-2.5 rounded-[1.6rem] border border-border/60 bg-background/85 p-3">
                  {/* Device header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/15 text-primary">
                        <Activity className="h-3 w-3" />
                      </span>
                      <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">
                        Today
                      </span>
                    </div>
                    <span className="rounded-full bg-primary/15 px-1.5 py-0.5 text-[9px] font-black text-primary">
                      On track
                    </span>
                  </div>

                  {/* Calorie ring */}
                  <div className="relative flex items-center justify-center py-0.5">
                    <svg viewBox="0 0 120 120" className="h-[124px] w-[124px] -rotate-90">
                      <defs>
                        <linearGradient id="heroRing" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="hsl(var(--primary))" />
                          <stop offset="100%" stopColor="#10B981" />
                        </linearGradient>
                      </defs>
                      <circle
                        cx="60"
                        cy="60"
                        r="52"
                        className="stroke-muted/50"
                        strokeWidth="9"
                        fill="none"
                      />
                      <circle
                        cx="60"
                        cy="60"
                        r="52"
                        stroke="url(#heroRing)"
                        strokeWidth="9"
                        strokeLinecap="round"
                        fill="none"
                        strokeDasharray="327"
                        strokeDashoffset="92"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <Sparkles className="h-3 w-3 text-primary" />
                      <span className="text-lg font-black tracking-tight text-foreground">
                        1,840
                      </span>
                      <span className="text-[9px] font-bold text-muted-foreground">
                        of 2,200 kcal
                      </span>
                    </div>
                  </div>

                  {/* Macro bars */}
                  <div className="space-y-1.5">
                    <MacroBar label="Protein" value="135 / 160g" pct={84} color="bg-emerald-500" />
                    <MacroBar label="Carbs" value="190 / 240g" pct={79} color="bg-blue-500" />
                    <MacroBar label="Fat" value="52 / 65g" pct={80} color="bg-violet-500" />
                  </div>

                  {/* Last meal row */}
                  <div className="flex items-center gap-2 rounded-xl border border-border/50 bg-card/80 p-2">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Flame className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[10px] font-bold text-foreground">
                        Rui fish bhuna + rice
                      </p>
                      <p className="text-[9px] font-medium text-muted-foreground">
                        AI logged · 1 bati
                      </p>
                    </div>
                    <span className="shrink-0 text-[10px] font-black text-foreground">465</span>
                  </div>
                </div>
              </div>

              {/* Soft contact shadow under the device */}
              <div className="mx-auto mt-3 h-3 w-32 rounded-full bg-black/20 blur-md dark:bg-black/50" />
            </div>
          </div>
        </motion.div>

        {/* Floating confidence badge (breaks out of the stage for extra depth) */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2">
          <div className="animate-drift flex items-center gap-1.5 rounded-full border border-primary/30 bg-card/90 px-3 py-1.5 text-[10px] font-bold text-foreground shadow-lg backdrop-blur-md">
            <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
            AI-verified nutrition in seconds
          </div>
        </div>
      </div>
    </div>
  );
}

/** One floating glass chip placed at a given Z-depth on the 3D stage. */
function Chip({
  className,
  depth,
  icon,
  label,
  value,
  tone,
  animate,
}: {
  className: string;
  depth: number;
  icon: React.ReactNode;
  label: string;
  value: string;
  tone: string;
  animate: string;
}) {
  return (
    <div
      className={`absolute items-center ${className}`}
      style={{ transform: `translateZ(${depth}px)` }}
    >
      <div
        className={`${animate} flex items-center gap-2 rounded-2xl border border-border/60 bg-card/90 px-2.5 py-2 shadow-xl shadow-black/10 backdrop-blur-md`}
      >
        <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl border ${tone}`}>
          {icon}
        </span>
        <span className="leading-tight">
          <span className="block text-[9px] font-bold uppercase tracking-wide text-muted-foreground">
            {label}
          </span>
          <span className="block text-xs font-black text-foreground">{value}</span>
        </span>
      </div>
    </div>
  );
}

function MacroBar({
  label,
  value,
  pct,
  color,
}: {
  label: string;
  value: string;
  pct: number;
  color: string;
}) {
  return (
    <div className="space-y-0.5">
      <div className="flex items-center justify-between text-[9px] font-bold">
        <span className="text-muted-foreground">{label}</span>
        <span className="text-foreground">{value}</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted/60">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
