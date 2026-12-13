"use server";

import { connectToDatabase } from "@/lib/database";
import UserProfile from "@/lib/database/models/user-profile.model";
import MealLog from "@/lib/database/models/meal-log.model";
import WeightLog from "@/lib/database/models/weight-log.model";
import WaterLog from "@/lib/database/models/water-log.model";
import WorkoutLog from "@/lib/database/models/workout-log.model";
import WorkoutPlan from "@/lib/database/models/workout-plan.model";
import SleepLog from "@/lib/database/models/sleep-log.model";
import { currentUser } from "@clerk/nextjs/server";
import type {
  IMealItem,
  IMealLog,
  ISleepLog,
  IUserProfile,
  IWaterLog,
  IWeightLog,
  IWorkoutLog,
  MealType,
  Gender,
  ActivityLevel,
  PrimaryGoal,
} from "@/types/fitness";

type DashboardWaterLog = IWaterLog & { amountMl?: number | string };
type DashboardSleepLog = ISleepLog & { quality?: number | string };

import { analyzeWeightTrend } from "@/lib/weight-prediction";
import { getLocalDateString } from "@/lib/utils";
import { calculateRecommendedMacros } from "@/lib/actions/profile.actions";

export async function getDashboardData(dateStr?: string) {
  await connectToDatabase();
  const user = await currentUser();
  if (!user) return null;

  const profile = (await UserProfile.findOne(
    { clerkId: user.id },
    {
      name: 1,
      goal: 1,
      currentWeight: 1,
      targetWeight: 1,
      dailyCaloriesGoal: 1,
      dailyProteinGoal: 1,
      dailyCarbGoal: 1,
      dailyFatGoal: 1,
      dailyFiberGoal: 1,
      waterGoalMl: 1,
      useCustomMacros: 1,
      gender: 1,
      age: 1,
      height: 1,
      activityLevel: 1,
      workoutDaysPerWeek: 1,
    },
  ).lean()) as IUserProfile | null;
  if (!profile) return { needsOnboarding: true };

  const today = dateStr || getLocalDateString();
  const selectedDayOfWeek = new Date(`${today}T12:00:00`).getDay();
  const now = new Date();
  const thirtyDaysAgo = new Date(now);
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const thirtyStr = getLocalDateString(thirtyDaysAgo);

  const oneYearAgo = new Date(now);
  oneYearAgo.setDate(oneYearAgo.getDate() - 365);
  const oneYearAgoStr = getLocalDateString(oneYearAgo);

  const weekDates: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    weekDates.push(getLocalDateString(d));
  }

  const [todayData, historyData] = await Promise.all([
    Promise.all([
      MealLog.find({ clerkId: user.id, date: today })
        .select("mealType items totalCalories totalProtein totalCarbs totalFat totalFiber")
        .lean(),
      WeightLog.findOne({ clerkId: user.id, date: today })
        .select("weight")
        .lean(),
      WaterLog.findOne({ clerkId: user.id, date: today })
        .select("entries totalMl")
        .lean(),
      WorkoutLog.find({ clerkId: user.id, date: today })
        .select("title workoutType durationMinutes caloriesBurned exercises notes")
        .lean(),
      SleepLog.findOne({ clerkId: user.id, date: today })
        .select("sessions totalHours avgQuality")
        .lean(),
      WorkoutPlan.findOne(
        { clerkId: user.id, "days.dayOfWeek": selectedDayOfWeek },
        { "days.$": 1 },
      ).lean(),
      profile.useCustomMacros === true
        ? Promise.resolve(null)
        : WeightLog.findOne({ clerkId: user.id })
            .select("weight")
            .sort({ date: -1 })
            .lean(),
    ]),
    Promise.all([
      MealLog.find({
        clerkId: user.id,
        date: { $gte: weekDates[0], $lte: weekDates[6] },
      })
        .select("date totalCalories totalProtein")
        .lean(),
      WeightLog.find({
        clerkId: user.id,
        date: { $gte: weekDates[0], $lte: weekDates[6] },
      })
        .select("date weight")
        .sort({ date: 1 })
        .lean(),
      WorkoutLog.find({
        clerkId: user.id,
        date: { $gte: weekDates[0], $lte: weekDates[6] },
      })
        .select("date")
        .lean(),
      // Streaks need only active dates, not full workout documents.
      WorkoutLog.distinct("date", {
        clerkId: user.id,
        date: { $gte: oneYearAgoStr },
      }),
      MealLog.distinct("date", {
        clerkId: user.id,
        date: { $gte: oneYearAgoStr },
      }),
      WeightLog.find({
        clerkId: user.id,
        date: { $gte: thirtyStr },
      })
        .select("date weight")
        .sort({ date: 1 })
        .lean(),
    ]),
  ]);
  const [
    meals,
    weightLog,
    waterLog,
    workouts,
    sleepLog,
    workoutPlan,
    latestWeightDoc,
  ] = todayData as unknown as [
      IMealLog[],
      IWeightLog | null,
      DashboardWaterLog | null,
      IWorkoutLog[],
      DashboardSleepLog | null,
      { days?: unknown[] } | null,
      { weight: number } | null,
    ];

  const isCustom = profile.useCustomMacros === true;
  let targetCalories = profile.dailyCaloriesGoal;
  let targetProtein = profile.dailyProteinGoal;
  let targetCarb = profile.dailyCarbGoal;
  let targetFat = profile.dailyFatGoal;
  let targetFiber = profile.dailyFiberGoal;
  let targetWater = profile.waterGoalMl;

  if (!isCustom) {
    const currentWeight = latestWeightDoc?.weight || profile.currentWeight;
    const recommended = await calculateRecommendedMacros({
      gender: profile.gender as Gender,
      age: profile.age,
      height: profile.height,
      currentWeight,
      targetWeight: profile.targetWeight,
      activityLevel: profile.activityLevel as ActivityLevel,
      goal: profile.goal as PrimaryGoal,
    });

    targetCalories = recommended.dailyCaloriesGoal;
    targetProtein = recommended.dailyProteinGoal;
    targetFat = recommended.dailyFatGoal;
    targetCarb = recommended.dailyCarbGoal;
    targetFiber = recommended.dailyFiberGoal;
    targetWater = recommended.waterGoalMl;

    if (
      profile.dailyCaloriesGoal !== recommended.dailyCaloriesGoal ||
      profile.dailyProteinGoal !== recommended.dailyProteinGoal
    ) {
      await UserProfile.updateOne(
        { clerkId: user.id },
        {
          $set: {
            dailyCaloriesGoal: recommended.dailyCaloriesGoal,
            dailyProteinGoal: recommended.dailyProteinGoal,
            dailyFatGoal: recommended.dailyFatGoal,
            dailyCarbGoal: recommended.dailyCarbGoal,
            dailyFiberGoal: recommended.dailyFiberGoal,
            waterGoalMl: recommended.waterGoalMl,
            useCustomMacros: false,
          },
        },
      );
    }
  }

  // Today's nutrition totals
  let todayCalories = 0;
  let todayProtein = 0;
  let todayCarbs = 0;
  let todayFat = 0;
  let todayFiber = 0;

  // Meal breakdown by slot
  const mealSlots: Record<
    MealType,
    {
      _id?: string;
      items: IMealItem[];
      calories: number;
      protein: number;
      carbs: number;
      fat: number;
    }
  > = {
    breakfast: { items: [], calories: 0, protein: 0, carbs: 0, fat: 0 },
    lunch: { items: [], calories: 0, protein: 0, carbs: 0, fat: 0 },
    dinner: { items: [], calories: 0, protein: 0, carbs: 0, fat: 0 },
    snack: { items: [], calories: 0, protein: 0, carbs: 0, fat: 0 },
  };

  for (const m of meals) {
    const slot = m.mealType as MealType;
    if (mealSlots[slot]) {
      mealSlots[slot]._id = String(m._id);
      mealSlots[slot].items = (m.items || []) as IMealItem[];
      mealSlots[slot].calories = Number(m.totalCalories || 0);
      mealSlots[slot].protein = Number(m.totalProtein || 0);
      mealSlots[slot].carbs = Number(m.totalCarbs || 0);
      mealSlots[slot].fat = Number(m.totalFat || 0);
    }
    todayCalories += Number(m.totalCalories || 0);
    todayProtein += Number(m.totalProtein || 0);
    todayCarbs += Number(m.totalCarbs || 0);
    todayFat += Number(m.totalFat || 0);
    todayFiber += Number(m.totalFiber || 0);
  }

  // Workouts summary
  let todayWorkoutCalories = 0;
  let todayWorkoutDuration = 0;
  const todayWorkoutsList = workouts.map((w) => {
    todayWorkoutCalories += Number(w.caloriesBurned || 0);
    todayWorkoutDuration += Number(w.durationMinutes || 0);
    return {
      _id: String(w._id),
      title: w.title,
      workoutType: w.workoutType,
      durationMinutes: w.durationMinutes,
      caloriesBurned: w.caloriesBurned,
      exerciseCount: w.exercises?.length || 0,
      notes: w.notes || "",
    };
  });

  // Water total: prefer totalMl field, fallback to summing entries
  const waterEntries =
    (waterLog?.entries as { amountMl: number; time: string }[] | undefined) ||
    [];
  const todayWaterMl =
    Number(waterLog?.totalMl) ||
    (waterEntries.length > 0
      ? waterEntries.reduce((s, e) => s + Number(e.amountMl || 0), 0)
      : Number(waterLog?.amountMl) || 0);

  // Sleep total: prefer sessions aggregation
  const sleepSessions =
    (sleepLog?.sessions as
      | {
          totalHours: number;
          quality: number;
          sleepTime: string;
          wakeTime: string;
          notes?: string;
        }[]
      | undefined) || [];
  const sleepHoursFromSessions = sleepSessions.length
    ? sleepSessions.reduce((s, ses) => s + Number(ses.totalHours || 0), 0)
    : null;
  const sleepQualityFromSessions = sleepSessions.length
    ? sleepSessions.reduce((s, ses) => s + Number(ses.quality || 0), 0) /
      sleepSessions.length
    : null;
  const todaySleepHours =
    Number(sleepLog?.totalHours) ||
    (sleepHoursFromSessions !== null
      ? Math.round(sleepHoursFromSessions * 10) / 10
      : (sleepLog?.totalHours ?? null));
  const todaySleepQuality =
    Number(sleepLog?.avgQuality) ||
    (sleepQualityFromSessions !== null
      ? Math.round(sleepQualityFromSessions * 10) / 10
      : (sleepLog?.quality ?? null));

  const [
    weekMeals,
    weekWeights,
    weekWorkouts,
    activeWorkoutDates,
    activeMealDates,
    monthWeights,
  ] = historyData as unknown as [
    Array<{ date: string; totalCalories?: number; totalProtein?: number }>,
    Array<{ date: string; weight: number }>,
    Array<{ date: string }>,
    string[],
    string[],
    Array<{ date: string; weight: number }>,
  ];

  // DSA Hash Map for O(1) daily meal aggregations
  const mealNutritionByDate = new Map<
    string,
    { calories: number; protein: number }
  >();
  for (const m of weekMeals) {
    const curr = mealNutritionByDate.get(m.date) || { calories: 0, protein: 0 };
    mealNutritionByDate.set(m.date, {
      calories: curr.calories + (Number(m.totalCalories) || 0),
      protein: curr.protein + (Number(m.totalProtein) || 0),
    });
  }

  // Build weekly calories chart
  const weeklyCaloriesChart = weekDates.map((date) => {
    const n = mealNutritionByDate.get(date) || { calories: 0, protein: 0 };
    return {
      date,
      day: new Date(date).toLocaleDateString("en-US", { weekday: "short" }),
      calories: n.calories,
      protein: n.protein,
    };
  });

  // Build weekly weight chart
  const weeklyWeightChart = weekWeights.map((w) => ({
    date: w.date,
    day: new Date(w.date).toLocaleDateString("en-US", { weekday: "short" }),
    weight: w.weight,
  }));

  // DSA Hash Set for O(1) workout & meal streak calculation
  const activeDatesSet = new Set<string>(activeWorkoutDates as string[]);
  for (const date of activeMealDates as string[]) activeDatesSet.add(date);

  let streak = 0;
  const checkDate = new Date();
  for (let i = 0; i < 365; i++) {
    const dateCheckStr = getLocalDateString(checkDate);
    if (activeDatesSet.has(dateCheckStr)) {
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }

  // Weekly workout consistency
  const workoutDaysThisWeek = new Set(weekWorkouts.map((w) => w.date)).size;

  // ===== Phase 1: Smart Weight Prediction =====
  const weightPoints = monthWeights.map((w) => ({
    date: w.date,
    weight: w.weight,
  }));
  const weightPrediction = analyzeWeightTrend(
    weightPoints,
    profile.targetWeight,
  );

  // ===== Phase 1: Daily Score (0-100) =====
  const calorieDiff = Math.abs(todayCalories - targetCalories);
  const calorieTolerance = targetCalories * 0.15;
  const caloriesHit = todayCalories > 0 && calorieDiff <= calorieTolerance;
  const proteinHit = todayProtein >= targetProtein * 0.8;
  const waterHit = todayWaterMl >= targetWater * 0.8;
  const workoutHit = workouts.length > 0;
  const sleepHit = todaySleepHours !== null && todaySleepHours >= 6;
  const weightHit = weightLog !== null;

  const scoreBreakdown = [
    {
      label: "Calorie Target (±15%)",
      points: caloriesHit
        ? 25
        : Math.min(
            25,
            Math.round((todayCalories / targetCalories) * 25),
          ),
      maxPoints: 25,
      done: caloriesHit,
    },
    {
      label: "Protein Target (≥80%)",
      points: proteinHit
        ? 20
        : Math.min(
            20,
            Math.round((todayProtein / targetProtein) * 20),
          ),
      maxPoints: 20,
      done: proteinHit,
    },
    {
      label: "Water Goal (≥80%)",
      points: waterHit
        ? 20
        : Math.min(
            20,
            Math.round((todayWaterMl / targetWater) * 20),
          ),
      maxPoints: 20,
      done: waterHit,
    },
    {
      label: "Workout Session",
      points: workoutHit ? 15 : 0,
      maxPoints: 15,
      done: workoutHit,
    },
    {
      label: "Sleep Logged (≥6h)",
      points: sleepHit ? 10 : 0,
      maxPoints: 10,
      done: sleepHit,
    },
    {
      label: "Daily Weight Logged",
      points: weightHit ? 10 : 0,
      maxPoints: 10,
      done: weightHit,
    },
  ];

  const totalScore = scoreBreakdown.reduce((sum, item) => sum + item.points, 0);

  let grade = "Needs Work";
  let gradeEmoji = "⚡";
  if (totalScore >= 85) {
    grade = "Excellent";
    gradeEmoji = "🔥";
  } else if (totalScore >= 70) {
    grade = "Great";
    gradeEmoji = "🌟";
  } else if (totalScore >= 50) {
    grade = "Good";
    gradeEmoji = "👍";
  }

  const dailyScore = {
    score: totalScore,
    maxScore: 100,
    grade,
    gradeEmoji,
    breakdown: scoreBreakdown,
  };

  // ===== Phase 1: Today's Mission (Hero section) =====
  const currentHour = new Date().getHours();
  let greetingTime = "Good Morning";
  let primaryMission = "Log your breakfast to start today's mission!";
  let missionAction: "meal" | "water" | "workout" | "weight" | "sleep" = "meal";

  if (currentHour >= 12 && currentHour < 17) {
    greetingTime = "Good Afternoon";
  } else if (currentHour >= 17 && currentHour < 22) {
    greetingTime = "Good Evening";
  } else if (currentHour >= 22 || currentHour < 5) {
    greetingTime = "Night Owl Time";
  }

  // Contextual smart recommendation logic based on missing logs and time
  if (!weightLog && currentHour < 12) {
    primaryMission =
      "Log today's morning weight to keep predictions accurate!";
    missionAction = "weight";
  } else if (meals.length === 0) {
    primaryMission = "You haven't logged any meals today. Tap + Quick Add!";
    missionAction = "meal";
  } else if (todayWaterMl < targetWater * 0.5 && currentHour >= 12) {
    primaryMission = `Hydration checkpoint: You're at ${Math.round((todayWaterMl / targetWater) * 100)}% of your water target!`;
    missionAction = "water";
  } else if (!workouts.length && currentHour >= 16) {
    primaryMission = "Hit your workout target before the day ends!";
    missionAction = "workout";
  } else if (todaySleepHours === null && currentHour >= 21) {
    primaryMission = "Log last night's sleep duration!";
    missionAction = "sleep";
  } else {
    primaryMission = `You've completed ${scoreBreakdown.filter((b) => b.done).length}/6 daily habits! Keep it up!`;
  }

  const completedCount = scoreBreakdown.filter((b) => b.done).length;

  const todaysMission = {
    greetingTime,
    primaryMission,
    missionAction,
    completedCount,
    totalCount: 6,
    remainingCalories: Math.max(0, targetCalories - todayCalories),
    remainingProtein: Math.max(
      0,
      Math.round((targetProtein - todayProtein) * 10) / 10,
    ),
    remainingWaterMl: Math.max(0, targetWater - todayWaterMl),
  };

  return JSON.parse(
    JSON.stringify({
      needsOnboarding: false,
      date: today,
      profile: {
        name: profile.name,
        goal: profile.goal,
        currentWeight: profile.currentWeight,
        targetWeight: profile.targetWeight,
        dailyCaloriesGoal: targetCalories,
        dailyProteinGoal: targetProtein,
        dailyCarbGoal: targetCarb,
        dailyFatGoal: targetFat,
        dailyFiberGoal: targetFiber,
        waterGoalMl: targetWater,
        workoutDaysPerWeek: profile.workoutDaysPerWeek,
      },
      today: {
        calories: Math.round(todayCalories),
        protein: Math.round(todayProtein * 10) / 10,
        carbs: Math.round(todayCarbs * 10) / 10,
        fat: Math.round(todayFat * 10) / 10,
        fiber: Math.round(todayFiber * 10) / 10,
        weight: weightLog?.weight ?? profile.currentWeight,
        waterMl: todayWaterMl,
        workoutDone: workouts.length > 0,
        workoutCount: workouts.length,
        workoutCalories: todayWorkoutCalories,
        workoutDuration: todayWorkoutDuration,
        sleepHours: todaySleepHours ?? null,
        sleepQuality: todaySleepQuality ?? null,
        mealCount: meals.length,
      },
      meals: mealSlots,
      workouts: todayWorkoutsList,
      todayWorkoutPlan: workoutPlan?.days?.[0] || null,
      water: {
        totalMl: todayWaterMl,
        entries: waterEntries,
      },
      sleep: {
        totalHours: todaySleepHours,
        avgQuality: todaySleepQuality,
        sessions: sleepSessions,
      },
      charts: {
        weeklyCalories: weeklyCaloriesChart,
        weeklyWeight: weeklyWeightChart,
      },
      streak,
      workoutDaysThisWeek,
      todaysMission,
      dailyScore,
      weightPrediction,
    }),
  );
}
