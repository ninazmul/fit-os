"use client";

import { useState, useEffect, useCallback } from "react";
import {
  getMealLogsForDate,
  logMeal,
  deleteMealLog,
  removeMealItem,
} from "@/lib/actions/meal.actions";
import { notifyDataUpdated, useDataUpdateListener } from "@/lib/events";
import {
  getFoods,
  createCustomFood,
  updateCustomFood,
  deleteCustomFood,
} from "@/lib/actions/food.actions";
import { getProfileNutritionTargets } from "@/lib/actions/profile.actions";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  UtensilsCrossed,
  Plus,
  Trash2,
  Pencil,
  Search,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  Apple,
  Bookmark,
  ScanBarcode,
  Sparkles,
  Scale,
  ChefHat,
  Info,
  CheckCircle2,
  Calculator,
  Loader2,
  BookOpen,
} from "lucide-react";
import type {
  MealType,
  IFood,
  IMealItem,
  FoodCategory,
  SavedMealCategory,
  ISavedMeal,
} from "@/types/fitness";
import {
  estimateFoodNutritionWithAI,
  type DetectedIngredient,
  type AIEstimateResult,
  type AIEstimateInput,
} from "@/lib/actions/ai-food.actions";
import {
  extractGramsFromServing,
  calculateNutritionByGrams,
  calculateNutritionByMultiplier,
} from "@/lib/food-portion";
import {
  getSavedMeals,
  createSavedMeal,
  logSavedMeal,
  deleteSavedMeal,
} from "@/lib/actions/saved-meal.actions";
import dynamic from "next/dynamic";
import toast from "react-hot-toast";
import { format, addDays, subDays } from "date-fns";
import PageHeader from "@/components/shared/PageHeader";
import NutritionSummary from "@/components/shared/NutritionSummary";
import { useI18n } from "@/components/shared/I18nProvider";
import { cn } from "@/lib/utils";

const AdUnit = dynamic(() => import("@/components/shared/AdUnit"), {
  ssr: false,
});
const BarcodeScanner = dynamic(
  () => import("@/components/shared/BarcodeScanner"),
  { ssr: false },
);
const DietUserGuideModal = dynamic(
  () => import("@/components/shared/DietUserGuideModal"),
  { ssr: false },
);

const mealTypes: { type: MealType; labelKey: string; icon: typeof Sun }[] = [
  { type: "breakfast", labelKey: "diet.mealType.breakfast", icon: Sun },
  { type: "lunch", labelKey: "diet.mealType.lunch", icon: UtensilsCrossed },
  { type: "dinner", labelKey: "diet.mealType.dinner", icon: Moon },
  { type: "snack", labelKey: "diet.mealType.snack", icon: Apple },
];

/**
 * Best-fit meal slot for a saved template, based on its category.
 * Falls back to the meal the user is currently viewing when the category
 * has no obvious slot (e.g. "custom").
 */
function suggestedMealTypeForCategory(
  category: SavedMealCategory,
  fallback: MealType,
): MealType {
  switch (category) {
    case "breakfast":
      return "breakfast";
    case "lunch":
    case "office_lunch":
      return "lunch";
    case "dinner":
    case "iftar":
      return "dinner";
    case "gym_meal":
    case "cheat_meal":
      return "snack";
    default:
      return fallback;
  }
}

const emptyAIForm = (): AIEstimateInput => ({
  description: "",
  ingredients: "",
  cookingMethod: "",
  cookedPortionTotal: "",
  portionEaten: "",
});

/** Bangladeshi-focused quick-start templates that populate the guided portion form. */
const AI_PRESETS: { labelKey: string; form: AIEstimateInput }[] = [
  {
    labelKey: "diet.preset.chickenCurry",
    form: {
      description:
        "Homemade chicken curry (murgir jhol) with potato, eaten with rice",
      ingredients:
        "500g chicken, 2 potatoes (~150g), 1 onion, 2 tbsp mustard oil, spices",
      cookingMethod: "Pressure-cooked jhol gravy",
      cookedPortionTotal: "750g total after cooking",
      portionEaten: "150g curry with 250g rice",
    },
  },
  {
    labelKey: "diet.preset.dalRiceBhorta",
    form: {
      description: "Masoor dal with rice and alu bhorta",
      ingredients:
        "100g masoor dal, 250g cooked rice, 1 potato (~150g), 1 tsp mustard oil",
      cookingMethod: "Boiled dal and mashed alu bhorta",
      cookedPortionTotal: "",
      portionEaten: "1 full plate (rice + dal + bhorta)",
    },
  },
  {
    labelKey: "diet.preset.ilishBhapa",
    form: {
      description: "Steamed hilsa (ilish) with mustard, eaten with rice",
      ingredients:
        "2 pieces ilish (~250g), 2 tbsp mustard oil, 1 tsp mustard paste, green chili",
      cookingMethod: "Bhapa (steamed)",
      cookedPortionTotal: "400g",
      portionEaten: "1 piece (125g) with 200g rice",
    },
  },
  {
    labelKey: "diet.preset.omeletteParatha",
    form: {
      description: "Two-egg omelette with paratha",
      ingredients: "2 eggs, 1 paratha, 1 tsp oil, onion, green chili",
      cookingMethod: "Pan fried",
      cookedPortionTotal: "",
      portionEaten: "1 paratha + 2 eggs",
    },
  },
  {
    labelKey: "diet.preset.beefBhuna",
    form: {
      description: "Beef bhuna (koshano)",
      ingredients: "600g beef, 2 onions, 3 tbsp oil, spices",
      cookingMethod: "Slow-cooked bhuna",
      cookedPortionTotal: "450g total",
      portionEaten: "150g",
    },
  },
];

export default function DietPage() {
  const { t } = useI18n();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [meals, setMeals] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [profile, setProfile] = useState<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [macros, setMacros] = useState<any>(null);
  const [savedMeals, setSavedMeals] = useState<ISavedMeal[]>([]);
  const [, setLoading] = useState(true);

  // Barcode modal state
  const [barcodeOpen, setBarcodeOpen] = useState(false);
  const [barcodeMounted, setBarcodeMounted] = useState(false);

  // Save template modal state
  const [saveTemplateModalOpen, setSaveTemplateModalOpen] = useState(false);
  const [templateName, setTemplateName] = useState("");
  const [templateCategory, setTemplateCategory] =
    useState<SavedMealCategory>("breakfast");
  const [itemsToSave, setItemsToSave] = useState<IMealItem[]>([]);

  // Add meal modal states
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [activeMealType, setActiveMealType] = useState<MealType>("breakfast");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory] = useState<string>("all");
  const [foodCatalog, setFoodCatalog] = useState<IFood[]>([]);
  const [selectedFood, setSelectedFood] = useState<IFood | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  const [quantityMode, setQuantityMode] = useState<"multiplier" | "grams">(
    "multiplier",
  );
  const [eatenGrams, setEatenGrams] = useState<number>(100);

  // Custom food modal state
  const [customFoodModalOpen, setCustomFoodModalOpen] = useState(false);
  const [customTab, setCustomTab] = useState<"ai" | "manual">("ai");
  const [editingFoodId, setEditingFoodId] = useState<string | null>(null);
  const [customName, setCustomName] = useState("");
  const [customCategory, setCustomCategory] = useState<FoodCategory>("custom");
  const [customServing, setCustomServing] = useState("100g");
  const [customCalories, setCustomCalories] = useState<number>(200);
  const [customProtein, setCustomProtein] = useState<number>(10);
  const [customCarbs, setCustomCarbs] = useState<number>(30);
  const [customFat, setCustomFat] = useState<number>(5);
  const [customFiber, setCustomFiber] = useState<number>(2);

  // AI custom food estimation state (guided portion form)
  const [aiForm, setAiForm] = useState<AIEstimateInput>(emptyAIForm());
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<AIEstimateResult | null>(null);

  // Complete User guide modal state
  const [userGuideOpen, setUserGuideOpen] = useState(false);
  const [userGuideMounted, setUserGuideMounted] = useState(false);

  const handleBarcodeOpenChange = (open: boolean) => {
    if (open) setBarcodeMounted(true);
    setBarcodeOpen(open);
  };
  const handleUserGuideOpenChange = (open: boolean) => {
    if (open) setUserGuideMounted(true);
    setUserGuideOpen(open);
  };

  const dateStr = format(selectedDate, "yyyy-MM-dd");

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [mealsData, nutritionTargets, templates] = await Promise.all([
        getMealLogsForDate(dateStr),
        getProfileNutritionTargets(),
        getSavedMeals(),
      ]);
      setMeals(mealsData);
      setProfile(nutritionTargets?.profile ?? null);
      setMacros(nutritionTargets?.macros ?? null);
      setSavedMeals(templates);
    } catch (err) {
      console.error("Error fetching diet data:", err);
    } finally {
      setLoading(false);
    }
  }, [dateStr]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useDataUpdateListener((category) => {
    if (category === "meal" || category === "all") {
      fetchData();
    }
  });

  // Load foods catalog when search query or category changes
  useEffect(() => {
    if (!addModalOpen) return;
    let active = true;
    const fetchCatalog = async () => {
      try {
        const foods = await getFoods(searchQuery, selectedCategory);
        if (active) setFoodCatalog(foods);
      } catch (err) {
        if (active) console.error("Error loading foods:", err);
      }
    };

    const timer = setTimeout(() => {
      void fetchCatalog();
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [addModalOpen, searchQuery, selectedCategory]);

  // When food is selected, initialize portion grams
  const handleSelectFood = (food: IFood) => {
    setSelectedFood(food);
    const { grams } = extractGramsFromServing(food.servingSize);
    setEatenGrams(grams || 100);
    setQuantity(1);
  };

  // Compute active portion breakdown for currently selected food
  const currentPortionBreakdown = selectedFood
    ? quantityMode === "grams"
      ? calculateNutritionByGrams({
          baseServingSize: selectedFood.servingSize,
          baseCalories: selectedFood.calories,
          baseProtein: selectedFood.protein,
          baseCarbs: selectedFood.carbs,
          baseFat: selectedFood.fat,
          baseFiber: selectedFood.fiber || 0,
          eatenGrams: eatenGrams,
        })
      : calculateNutritionByMultiplier({
          baseServingSize: selectedFood.servingSize,
          baseCalories: selectedFood.calories,
          baseProtein: selectedFood.protein,
          baseCarbs: selectedFood.carbs,
          baseFat: selectedFood.fat,
          baseFiber: selectedFood.fiber || 0,
          quantity: quantity,
        })
    : null;

  const handleAddFoodToMeal = async () => {
    if (!selectedFood || !currentPortionBreakdown) {
      toast.error(t("diet.toast.selectFood"));
      return;
    }

    try {
      const finalQuantity = currentPortionBreakdown.calculatedQuantity;

      const newItem: IMealItem = {
        foodId: selectedFood._id,
        name: selectedFood.name,
        serving:
          quantityMode === "grams"
            ? `${eatenGrams}g (of ${selectedFood.servingSize})`
            : selectedFood.servingSize,
        quantity: finalQuantity,
        calories: selectedFood.calories,
        protein: selectedFood.protein,
        carbs: selectedFood.carbs,
        fat: selectedFood.fat,
        fiber: selectedFood.fiber || 0,
      };

      // Check if meal of this type already exists today
      const existingMeal = meals.find((m) => m.mealType === activeMealType);
      const existingItems = existingMeal ? existingMeal.items : [];
      const updatedItems = [...existingItems, newItem];

      await logMeal({
        date: dateStr,
        mealType: activeMealType,
        items: updatedItems,
      });

      toast.success(
        t("diet.toast.foodAdded", {
          food: selectedFood.name,
          kcal: Math.round(selectedFood.calories * finalQuantity),
          meal: t(`diet.mealType.${activeMealType}`),
        }),
      );
      setAddModalOpen(false);
      setSelectedFood(null);
      setQuantity(1);
      setQuantityMode("multiplier");
      notifyDataUpdated("meal");
      fetchData();
    } catch {
      toast.error(t("diet.toast.addFailed"));
    }
  };

  const resetCustomFoodForm = () => {
    setEditingFoodId(null);
    setCustomName("");
    setCustomCategory("custom");
    setCustomServing("100g");
    setCustomCalories(200);
    setCustomProtein(10);
    setCustomCarbs(30);
    setCustomFat(5);
    setCustomFiber(2);
    setAiForm(emptyAIForm());
    setAiResult(null);
    setCustomTab("ai");
  };

  const handleOpenCreateCustomFood = () => {
    resetCustomFoodForm();
    setCustomFoodModalOpen(true);
  };

  const handleEditCustomFood = (e: React.MouseEvent, food: IFood) => {
    e.stopPropagation();
    if (!food._id) return;
    if (food.isCustom && !food.isOwner) {
      toast.error(t("diet.toast.onlyEditOwn"));
      return;
    }
    setEditingFoodId(food._id);
    setCustomName(food.name);
    setCustomCategory(food.category || "custom");
    setCustomServing(food.servingSize);
    setCustomCalories(food.calories);
    setCustomProtein(food.protein);
    setCustomCarbs(food.carbs);
    setCustomFat(food.fat);
    setCustomFiber(food.fiber || 0);
    setCustomTab("manual");
    setCustomFoodModalOpen(true);
  };

  const handleDeleteCustomFood = async (
    e: React.MouseEvent,
    foodId: string,
    food?: IFood,
  ) => {
    e.stopPropagation();
    if (food && food.isCustom && !food.isOwner) {
      toast.error(t("diet.toast.onlyDeleteOwn"));
      return;
    }
    if (!confirm(t("diet.toast.confirmDelete"))) return;
    try {
      await deleteCustomFood(foodId);
      toast.success(t("diet.toast.customDeleted"));
      if (selectedFood?._id === foodId) {
        setSelectedFood(null);
      }
      const foods = await getFoods(searchQuery, selectedCategory);
      setFoodCatalog(foods);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : t("diet.toast.customDeleteFailed");
      toast.error(msg);
    }
  };

  const handleRunAIEstimate = async () => {
    if (!aiForm.description.trim()) {
      toast.error(t("diet.toast.needDescription"));
      return;
    }

    try {
      setAiLoading(true);
      const result = await estimateFoodNutritionWithAI({
        description: aiForm.description.trim(),
        ingredients: aiForm.ingredients?.trim() || undefined,
        cookingMethod: aiForm.cookingMethod?.trim() || undefined,
        cookedPortionTotal: aiForm.cookedPortionTotal?.trim() || undefined,
        portionEaten: aiForm.portionEaten?.trim() || undefined,
      });

      setAiResult(result);
      setCustomName(result.name);
      setCustomCategory(result.category);
      setCustomServing(result.servingSize);
      setCustomCalories(result.calories);
      setCustomProtein(result.protein);
      setCustomCarbs(result.carbs);
      setCustomFat(result.fat);
      setCustomFiber(result.fiber);

      toast.success(t("diet.toast.aiSuccess"));
    } catch (err) {
      console.error("AI estimation error:", err);
      toast.error(t("diet.toast.aiFailed"));
    } finally {
      setAiLoading(false);
    }
  };

  const handleSaveCustomFood = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        name: customName,
        category: customCategory,
        servingSize: customServing,
        calories: customCalories,
        protein: customProtein,
        carbs: customCarbs,
        fat: customFat,
        fiber: customFiber,
      };

      if (editingFoodId) {
        await updateCustomFood(editingFoodId, payload);
        toast.success(t("diet.toast.customUpdated"));
      } else {
        await createCustomFood(payload);
        toast.success(t("diet.toast.customCreated"));
      }

      setCustomFoodModalOpen(false);
      resetCustomFoodForm();
      // Reload catalog
      const foods = await getFoods(searchQuery, selectedCategory);
      setFoodCatalog(foods);
    } catch {
      toast.error(
        editingFoodId
          ? t("diet.toast.updateFailed")
          : t("diet.toast.createFailed"),
      );
    }
  };

  const handleLogSavedTemplate = async (
    templateId: string,
    mealType: MealType,
  ) => {
    try {
      await logSavedMeal(templateId, dateStr, mealType);
      toast.success(
        t("diet.toast.templateLogged", {
          meal: t(`diet.mealType.${mealType}`),
        }),
      );
      notifyDataUpdated("meal");
      fetchData();
    } catch {
      toast.error(t("diet.toast.templateLogFailed"));
    }
  };

  const handleOpenSaveTemplateModal = (
    items: IMealItem[],
    mealType: MealType,
  ) => {
    setItemsToSave(items);
    setTemplateName(
      t("diet.saveTemplate.defaultName", { meal: mealType.toUpperCase() }),
    );
    setTemplateCategory(mealType as SavedMealCategory);
    setSaveTemplateModalOpen(true);
  };

  const handleCreateTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!templateName.trim() || itemsToSave.length === 0) return;

    try {
      await createSavedMeal({
        name: templateName,
        category: templateCategory,
        items: itemsToSave,
      });
      toast.success(t("diet.toast.templateSaved", { name: templateName }));
      setSaveTemplateModalOpen(false);
      fetchData();
    } catch {
      toast.error(t("diet.toast.templateSaveFailed"));
    }
  };

  const handleDeleteTemplate = async (id: string) => {
    try {
      await deleteSavedMeal(id);
      toast.success(t("diet.toast.templateRemoved"));
      fetchData();
    } catch {
      toast.error(t("diet.toast.templateRemoveFailed"));
    }
  };

  const handleDeleteMeal = async (mealId: string) => {
    try {
      await deleteMealLog(mealId);
      toast.success(t("diet.toast.mealCleared"));
      notifyDataUpdated("meal");
      fetchData();
    } catch {
      toast.error(t("diet.toast.mealDeleteFailed"));
    }
  };

  const handleRemoveItem = async (mealId: string, itemIndex: number) => {
    try {
      await removeMealItem(mealId, itemIndex);
      toast.success(t("diet.toast.itemRemoved"));
      notifyDataUpdated("meal");
      fetchData();
    } catch {
      toast.error(t("diet.toast.itemRemoveFailed"));
    }
  };

  // Daily nutrition aggregates
  const dailyCalories = meals.reduce((s, m) => s + m.totalCalories, 0);
  const dailyProtein = meals.reduce((s, m) => s + m.totalProtein, 0);
  const dailyCarbs = meals.reduce((s, m) => s + m.totalCarbs, 0);
  const dailyFat = meals.reduce((s, m) => s + m.totalFat, 0);
  const dailyFiber = meals.reduce((s, m) => s + m.totalFiber, 0);

  // Targets derived from the same live BMR/TDEE calculation shown on /profile,
  // so the diet page always reflects the current profile values.
  const calGoal =
    macros?.dailyCaloriesGoal || profile?.dailyCaloriesGoal || 2000;
  const proteinGoal =
    macros?.dailyProteinGoal || profile?.dailyProteinGoal || 150;
  const carbGoal = macros?.dailyCarbGoal || profile?.dailyCarbGoal || 200;
  const fatGoal = macros?.dailyFatGoal || profile?.dailyFatGoal || 60;
  const fiberGoal = macros?.dailyFiberGoal || profile?.dailyFiberGoal || 30;

  return (
    <div className="space-y-6">
      {barcodeMounted && (
        <BarcodeScanner
          open={barcodeOpen}
          onOpenChange={handleBarcodeOpenChange}
          dateStr={dateStr}
          onLogged={fetchData}
          onCustomFoodSaved={async () => {
            fetchData();
            try {
              const foods = await getFoods(searchQuery, selectedCategory);
              setFoodCatalog(foods);
            } catch (err) {
              console.error("Error refreshing catalog after barcode scan:", err);
            }
          }}
        />
      )}

      {/* User Guide Modal */}
      {userGuideMounted && (
        <DietUserGuideModal
          open={userGuideOpen}
          onOpenChange={handleUserGuideOpenChange}
          onSelectSamplePrompt={(prompt) => {
            setAiForm({ ...emptyAIForm(), description: prompt });
            setCustomTab("ai");
            setCustomFoodModalOpen(true);
          }}
        />
      )}

      {/* Date Navigation & Title */}
      <PageHeader
        icon={UtensilsCrossed}
        title={t("diet.title")}
        subtitle={t("diet.subtitle")}
        actions={
          <button
            type="button"
            onClick={() => handleUserGuideOpenChange(true)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary/10 text-primary hover:bg-primary/20 transition-colors text-xs font-semibold border border-primary/20 shrink-0 shadow-2xs min-h-[2rem]"
            title={t("diet.guide.open")}
          >
            <BookOpen className="w-3 h-3" />
            <span>{t("diet.guide.button")}</span>
          </button>
        }
      >
        <div className="flex w-full items-center justify-between gap-2 rounded-2xl border border-border/60 bg-card p-1.5">
          <Button
            variant="ghost"
            size="icon"
            aria-label={t("diet.date.prev")}
            onClick={() => setSelectedDate((d) => subDays(d, 1))}
            className="h-9 w-9 rounded-xl"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <div className="flex items-center gap-2 px-3 text-xs font-semibold">
            <Calendar className="w-4 h-4 text-primary" />
            <span>{format(selectedDate, "EEE, MMM d, yyyy")}</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            aria-label={t("diet.date.next")}
            onClick={() => setSelectedDate((d) => addDays(d, 1))}
            className="h-9 w-9 rounded-xl"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </PageHeader>

      {/* Saved Meals & Templates Carousel (⭐⭐⭐⭐⭐ Phase 1) */}
      {savedMeals.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
              <Bookmark className="w-3.5 h-3.5 text-primary" />
              {t("diet.savedMeals.heading", { count: savedMeals.length })}
            </h3>
            <span className="text-[11px] text-muted-foreground">
              {t("diet.savedMeals.tapToLog", {
                date: format(selectedDate, "MMM d"),
              })}
            </span>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {savedMeals.map((template) => (
              <div
                key={template._id}
                className="glass-card p-3 rounded-2xl border border-border/50 shrink-0 w-52 space-y-2 hover:border-primary/40 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[9px] uppercase font-bold px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                      {template.category.replace("_", " ")}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        template._id && handleDeleteTemplate(template._id)
                      }
                      className="text-muted-foreground hover:text-red-500 p-0.5"
                      title={t("diet.savedMeals.delete")}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>

                  <h4 className="text-xs font-bold truncate mt-1.5">
                    {template.name}
                  </h4>
                  <p className="text-[10px] text-muted-foreground truncate">
                    {template.items?.map((i) => i.name).join(", ")}
                  </p>

                  <div className="flex items-center gap-2 text-[10px] font-semibold mt-1">
                    <span className="text-primary">
                      {template.totalCalories} kcal
                    </span>
                    <span>&middot;</span>
                    <span className="text-emerald-600">
                      P: {template.totalProtein}g
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1 pt-1">
                  {mealTypes.map((mt) => {
                    const isSuggested =
                      mt.type ===
                      suggestedMealTypeForCategory(
                        template.category,
                        activeMealType,
                      );
                    const Icon = mt.icon;
                    return (
                      <Button
                        key={mt.type}
                        size="sm"
                        variant={isSuggested ? "default" : "outline"}
                        onClick={() =>
                          template._id &&
                          handleLogSavedTemplate(template._id, mt.type)
                        }
                        title={t("diet.savedMeals.logTo", {
                          meal: t(mt.labelKey),
                        })}
                        className={cn(
                          "h-7 text-[10px] rounded-xl gap-1 px-2",
                          isSuggested
                            ? "font-bold bg-primary hover:bg-primary/90 text-white"
                            : "font-semibold",
                        )}
                      >
                        <Icon className="w-3 h-3 shrink-0" />
                        <span className="truncate">{t(mt.labelKey)}</span>
                      </Button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Daily Nutrition Summary */}
      <NutritionSummary
        calories={{
          key: "calories",
          label: t("diet.nutrition.calories"),
          consumed: Math.round(dailyCalories),
          target: calGoal,
          unit: "kcal",
        }}
        macros={[
          {
            key: "protein",
            label: t("diet.nutrition.protein"),
            consumed: Math.round(dailyProtein),
            target: proteinGoal,
            unit: "g",
          },
          {
            key: "carbs",
            label: t("diet.nutrition.carbs"),
            consumed: Math.round(dailyCarbs),
            target: carbGoal,
            unit: "g",
          },
          {
            key: "fat",
            label: t("diet.nutrition.fat"),
            consumed: Math.round(dailyFat),
            target: fatGoal,
            unit: "g",
          },
          {
            key: "fiber",
            label: t("diet.nutrition.fiber"),
            consumed: Math.round(dailyFiber),
            target: fiberGoal,
            unit: "g",
          },
        ]}
      />

      {/* Meal Types Sections */}
      <div className="space-y-4">
        {/* Barcode Scanner Button */}
        <Button
          variant="outline"
          onClick={() => handleBarcodeOpenChange(true)}
          className="w-full rounded-2xl border-dashed border-2 border-primary/30 hover:bg-primary/5 text-primary font-bold gap-2"
        >
          <ScanBarcode className="w-4 h-4" />
          {t("diet.meal.scanBarcode")}
        </Button>
        {mealTypes.map((mType) => {
          const loggedMeal = meals.find((m) => m.mealType === mType.type);
          const Icon = mType.icon;

          return (
            <div
              key={mType.type}
              className="glass-card p-5 rounded-3xl border border-border/50 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold">{t(mType.labelKey)}</h3>
                    <p className="text-xs text-muted-foreground">
                      {loggedMeal
                        ? t("diet.meal.loggedSummary", {
                            items: t(
                              loggedMeal.items.length === 1
                                ? "diet.meal.itemSingular"
                                : "diet.meal.itemPlural",
                              { count: loggedMeal.items.length },
                            ),
                            kcal: loggedMeal.totalCalories,
                          })
                        : t("diet.meal.noneLogged")}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 ml-auto">
                  {loggedMeal && loggedMeal.items.length > 0 && (
                    <>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          handleOpenSaveTemplateModal(
                            loggedMeal.items,
                            mType.type,
                          )
                        }
                        className="rounded-xl gap-1 text-xs text-primary hover:bg-primary/10 font-bold"
                      >
                        <Bookmark className="w-3.5 h-3.5" />
                        {t("diet.meal.saveTemplate")}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDeleteMeal(loggedMeal._id)}
                        className="rounded-xl gap-1 text-xs text-muted-foreground hover:text-red-500 hover:bg-red-500/10"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        {t("diet.meal.clear")}
                      </Button>
                    </>
                  )}
                  <Button
                    size="sm"
                    onClick={() => {
                      setActiveMealType(mType.type);
                      setAddModalOpen(true);
                    }}
                    className="rounded-xl gap-1 text-xs bg-primary/10 text-primary hover:bg-primary/20"
                  >
                    <Plus className="w-4 h-4" />
                    {t("diet.meal.addFood")}
                  </Button>
                </div>
              </div>

              {/* Items List */}
              {loggedMeal && loggedMeal.items.length > 0 ? (
                <div className="space-y-2 pt-2 border-t border-border/30">
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {loggedMeal.items.map((item: any, idx: number) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3 rounded-2xl bg-muted/30 border border-border/20 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-sm">{item.name}</p>
                        <p className="text-muted-foreground text-[11px]">
                          {item.quantity} &times; {item.serving} &middot; P:{" "}
                          {item.protein}g | C: {item.carbs}g | F: {item.fat}g
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-sm text-primary">
                          {Math.round(item.calories * item.quantity)} kcal
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemoveItem(loggedMeal._id, idx)}
                          className="h-7 w-7 text-muted-foreground hover:text-red-500 rounded-lg"
                          title={t("diet.meal.removeItemTitle")}
                          aria-label={t("diet.meal.removeItemAria", {
                            name: item.name,
                          })}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground text-center py-3 italic">
                  {t("diet.meal.emptyFor", {
                    meal: t(mType.labelKey).toLowerCase(),
                  })}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Add Food Modal */}
      <Dialog open={addModalOpen} onOpenChange={setAddModalOpen}>
        <DialogContent className="w-[calc(100vw-1rem)] sm:w-full sm:max-w-lg rounded-3xl p-0 max-h-[88dvh] flex flex-col overflow-hidden border bg-background shadow-2xl box-border min-w-0">
          <DialogHeader className="p-4 sm:p-5 pb-3 border-b border-border/40 shrink-0 pr-12">
            <DialogTitle className="text-base sm:text-lg font-bold flex items-center gap-2">
              <UtensilsCrossed className="w-5 h-5 text-primary shrink-0" />
              <span>
                {t("diet.addModal.title", {
                  meal: t(`diet.mealType.${activeMealType}`).toUpperCase(),
                })}
              </span>
            </DialogTitle>
            <DialogDescription className="text-xs">
              {t("diet.addModal.description")}
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-3.5 overscroll-contain pb-6">
            {/* Search bar & filter */}
            <div className="flex items-center gap-2">
              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder={t("diet.addModal.searchPlaceholder")}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 rounded-xl text-xs sm:text-sm w-full"
                />
              </div>
              <Button
                variant="outline"
                onClick={handleOpenCreateCustomFood}
                className="rounded-xl text-xs whitespace-nowrap border-primary text-primary shrink-0"
              >
                {t("diet.addModal.customButton")}
              </Button>
            </div>

            {/* Catalog List */}
            <div className="max-h-52 sm:max-h-56 overflow-y-auto space-y-1.5 pr-1">
              {foodCatalog.map((food) => (
                <div
                  key={food._id}
                  onClick={() => handleSelectFood(food)}
                  className={`flex items-center justify-between p-2.5 sm:p-3 rounded-2xl border transition-all cursor-pointer text-xs ${
                    selectedFood?._id === food._id
                      ? "border-primary bg-primary/10 font-medium"
                      : "border-border/40 hover:bg-accent/50"
                  }`}
                >
                  <div className="flex-1 min-w-0 pr-2">
                    <p className="font-semibold text-xs sm:text-sm flex items-center gap-1.5 truncate">
                      <span className="truncate">{food.name}</span>
                      {food.isBangladeshi && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-medium shrink-0">
                          BD
                        </span>
                      )}
                      {food.isCustom &&
                        (food.isOwner ? (
                          <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-purple-500/15 text-purple-700 dark:text-purple-300 font-medium shrink-0">
                            My Custom
                          </span>
                        ) : (
                          <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-sky-500/15 text-sky-700 dark:text-sky-300 font-medium shrink-0">
                            Community
                          </span>
                        ))}
                    </p>
                    <p className="text-muted-foreground text-[10px] sm:text-[11px] truncate mt-0.5">
                      {food.servingSize} &middot; P:{food.protein}g | C:
                      {food.carbs}g | F:{food.fat}g
                    </p>
                  </div>
                  <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
                    <div className="text-right">
                      <span className="font-bold text-xs sm:text-sm text-primary">
                        {food.calories}
                      </span>
                      <span className="text-[9px] sm:text-[10px] text-muted-foreground block">
                        kcal
                      </span>
                    </div>
                    {food.isCustom && food.isOwner && (
                      <div className="flex items-center gap-1 pl-1 border-l border-border/40">
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7 text-muted-foreground hover:text-primary rounded-lg"
                          onClick={(e) => handleEditCustomFood(e, food)}
                          title="Edit my custom food"
                          aria-label={`Edit ${food.name}`}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7 text-muted-foreground hover:text-red-500 rounded-lg"
                          onClick={(e) =>
                            food._id &&
                            handleDeleteCustomFood(e, food._id, food)
                          }
                          title="Delete my custom food"
                          aria-label={`Delete ${food.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Quantity & Portion Selector */}
            {selectedFood && currentPortionBreakdown && (
              <div className="pt-3 border-t border-border/50 space-y-3">
                {/* Mode switch */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1 text-xs font-semibold text-muted-foreground">
                    <Calculator className="w-3.5 h-3.5 text-primary" />
                    <span>{t("diet.portion.title")}</span>
                  </div>
                  <div className="flex p-0.5 bg-muted rounded-xl text-[11px] font-semibold">
                    <button
                      type="button"
                      onClick={() => setQuantityMode("multiplier")}
                      className={`px-2.5 py-1 rounded-lg transition-all ${
                        quantityMode === "multiplier"
                          ? "bg-background text-primary shadow-xs font-bold"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {t("diet.portion.multiplier")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuantityMode("grams")}
                      className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1 ${
                        quantityMode === "grams"
                          ? "bg-background text-primary shadow-xs font-bold"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <Scale className="w-3 h-3" />
                      {t("diet.portion.grams")}
                    </button>
                  </div>
                </div>

                {/* Mode 1: Multiplier */}
                {quantityMode === "multiplier" ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs text-muted-foreground truncate">
                        {t("diet.portion.base")}{" "}
                        <strong className="text-foreground">
                          {selectedFood.servingSize}
                        </strong>
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <Label className="text-xs">
                          {t("diet.portion.qty")}
                        </Label>
                        <Input
                          type="number"
                          step="0.1"
                          min="0.1"
                          value={quantity}
                          onChange={(e) =>
                            setQuantity(Math.max(0.1, Number(e.target.value)))
                          }
                          className="w-20 rounded-xl text-center font-bold text-sm"
                        />
                      </div>
                    </div>
                    <div className="flex gap-1.5 flex-wrap text-xs">
                      {[0.5, 1, 1.5, 2, 3].map((qty) => (
                        <button
                          key={qty}
                          type="button"
                          onClick={() => setQuantity(qty)}
                          className={`px-2 py-1 rounded-lg border text-[11px] font-medium transition-all ${
                            quantity === qty
                              ? "border-primary bg-primary/10 text-primary font-bold"
                              : "border-border/40 text-muted-foreground hover:bg-accent"
                          }`}
                        >
                          {qty}x
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  /* Mode 2: Grams */
                  <div className="space-y-2 p-2.5 rounded-2xl bg-muted/40 border border-border/40">
                    <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
                      <span className="text-muted-foreground text-[11px]">
                        Base:{" "}
                        <strong className="text-foreground">
                          {selectedFood.servingSize}
                        </strong>{" "}
                        ({selectedFood.calories} kcal)
                      </span>
                      <span className="text-primary font-bold text-[11px]">
                        {t("diet.portion.xServing", {
                          count: currentPortionBreakdown.calculatedQuantity,
                        })}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs font-semibold flex items-center gap-1">
                        <Scale className="w-3 h-3 text-primary" />
                        {t("diet.portion.amountLabel")}
                      </Label>
                      <div className="relative">
                        <Input
                          type="number"
                          step="1"
                          min="1"
                          placeholder={t("diet.portion.amountPlaceholder")}
                          value={eatenGrams}
                          onChange={(e) =>
                            setEatenGrams(Math.max(0, Number(e.target.value)))
                          }
                          className="rounded-xl font-bold text-sm pr-8 w-full"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground font-semibold">
                          g
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-1.5 flex-wrap text-xs pt-1">
                      {[
                        { g: 20, label: "20g" },
                        { g: 50, label: "50g" },
                        { g: 100, label: "100g" },
                        { g: 150, label: "150g" },
                        { g: 200, label: "200g" },
                        {
                          g: Math.round(
                            currentPortionBreakdown.baseGrams * 0.25,
                          ),
                          label: "25%",
                        },
                        {
                          g: Math.round(
                            currentPortionBreakdown.baseGrams * 0.5,
                          ),
                          label: "50%",
                        },
                        {
                          g: currentPortionBreakdown.baseGrams,
                          label: `Full (${currentPortionBreakdown.baseGrams}g)`,
                        },
                      ].map((preset, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setEatenGrams(preset.g)}
                          className={`px-2 py-0.5 rounded-lg border text-[10px] font-medium transition-all ${
                            eatenGrams === preset.g
                              ? "border-primary bg-primary text-white font-bold"
                              : "border-border/50 bg-background text-muted-foreground hover:border-primary/40"
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Live Nutrition Preview + Add Button */}
                <div className="p-3 rounded-2xl bg-primary/5 border border-primary/20 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <p className="font-bold text-foreground text-sm">
                      {currentPortionBreakdown.calories} kcal
                    </p>
                    <p className="text-[11px] text-muted-foreground mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                      <span>
                        P:{" "}
                        <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                          {currentPortionBreakdown.protein}g
                        </span>
                      </span>
                      <span>&middot;</span>
                      <span>
                        C:{" "}
                        <span className="font-semibold text-blue-600 dark:text-blue-400">
                          {currentPortionBreakdown.carbs}g
                        </span>
                      </span>
                      <span>&middot;</span>
                      <span>
                        F:{" "}
                        <span className="font-semibold text-purple-600 dark:text-purple-400">
                          {currentPortionBreakdown.fat}g
                        </span>
                      </span>
                      <span>&middot;</span>
                      <span>
                        Fib:{" "}
                        <span className="font-semibold text-amber-600 dark:text-amber-400">
                          {currentPortionBreakdown.fiber}g
                        </span>
                      </span>
                    </p>
                  </div>
                  <Button
                    onClick={handleAddFoodToMeal}
                    className="rounded-xl bg-primary hover:bg-primary/90 text-xs font-bold px-4 py-2.5 w-full sm:w-auto shadow-sm shrink-0"
                  >
                    Add to {activeMealType} &rarr;
                  </Button>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Custom Food Creation / Edit Modal with AI Recipe Estimator */}
      <Dialog
        open={customFoodModalOpen}
        onOpenChange={(open) => {
          setCustomFoodModalOpen(open);
          if (!open) resetCustomFoodForm();
        }}
      >
        <DialogContent className="w-[calc(100vw-1rem)] sm:w-full sm:max-w-xl rounded-3xl p-4 sm:p-6 gap-3.5 sm:gap-4 max-h-[88dvh] sm:max-h-[85vh] overflow-y-auto overflow-x-hidden no-scrollbar overscroll-contain box-border min-w-0">
          <DialogHeader className="space-y-1 pr-7 sm:pr-8">
            <DialogTitle className="text-base sm:text-lg font-bold flex items-center gap-2">
              <ChefHat className="w-5 h-5 text-primary shrink-0" />
              <span className="truncate">
                {editingFoodId
                  ? "Edit Custom Food ✏️"
                  : "Custom Food & AI Recipe 🍳"}
              </span>
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Describe your food in one field — AI will calculate macros and
              fill all required fields automatically.
            </DialogDescription>
          </DialogHeader>

          {/* Mode Switcher: AI Auto-Fill vs Manual Entry */}
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-muted/70 rounded-2xl text-xs font-semibold">
            <button
              type="button"
              onClick={() => setCustomTab("ai")}
              className={`flex items-center justify-center gap-1.5 py-2 sm:py-2.5 px-1.5 sm:px-2 rounded-xl text-center transition-all min-w-0 ${
                customTab === "ai"
                  ? "bg-primary text-white shadow-sm font-bold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate text-[11px] sm:text-xs">
                AI Auto-Fill
              </span>
            </button>
            <button
              type="button"
              onClick={() => setCustomTab("manual")}
              className={`flex items-center justify-center gap-1.5 py-2 sm:py-2.5 px-1.5 sm:px-2 rounded-xl text-center transition-all min-w-0 ${
                customTab === "manual"
                  ? "bg-background text-primary shadow-sm font-bold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Pencil className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate text-[11px] sm:text-xs">
                Manual Entry
              </span>
            </button>
          </div>

          {/* AI Guided Portion Form */}
          {customTab === "ai" && (
            <div className="space-y-3 text-xs w-full max-w-full overflow-hidden min-w-0">
              {/* Guidance */}
              <p className="text-[11px] text-muted-foreground leading-relaxed flex items-start gap-1.5">
                <Info className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                <span>
                  Fill in what you know — the more detail, the more accurate the
                  result. Tuned for Bangladeshi home cooking (katori/bati,
                  thala, jhol, bhuna, bhorta).
                </span>
              </p>

              {/* Quick Start Presets */}
              <div className="w-full max-w-full overflow-hidden">
                <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-primary shrink-0" />
                  Quick Start:
                </p>
                <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar text-[10px] scrollbar-none [&::-webkit-scrollbar]:hidden w-full">
                  {AI_PRESETS.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        setAiForm({ ...emptyAIForm(), ...preset.form })
                      }
                      className="px-2.5 py-1.5 rounded-xl bg-muted/60 hover:bg-primary/10 hover:text-primary border border-border/40 whitespace-nowrap transition-colors shrink-0 font-medium"
                    >
                      {t(preset.labelKey)}
                    </button>
                  ))}
                </div>
              </div>

              {/* 1. Dish / Recipe (required) */}
              <div className="space-y-1.5">
                <Label className="font-semibold flex items-center gap-1.5 text-xs">
                  <span className="flex items-center justify-center w-4 h-4 rounded-full bg-primary/15 text-primary text-[10px] font-bold shrink-0">
                    1
                  </span>
                  Dish / Recipe
                  <span className="text-primary">*</span>
                </Label>
                <textarea
                  rows={2}
                  value={aiForm.description}
                  onChange={(e) =>
                    setAiForm((f) => ({ ...f, description: e.target.value }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                      e.preventDefault();
                      handleRunAIEstimate();
                    }
                  }}
                  placeholder="e.g. Homemade chicken curry (murgir jhol) with potato, eaten with white rice"
                  className="w-full min-w-0 rounded-2xl p-3 bg-muted/40 border border-border/50 focus:border-primary focus:ring-1 focus:ring-primary text-xs outline-none transition-all resize-none box-border leading-relaxed"
                />
              </div>

              {/* 2. Ingredients & Quantities */}
              <div className="space-y-1.5">
                <Label className="font-semibold flex items-center gap-1.5 text-xs">
                  <span className="flex items-center justify-center w-4 h-4 rounded-full bg-primary/15 text-primary text-[10px] font-bold shrink-0">
                    2
                  </span>
                  {t("diet.ai.field2")}
                  <span className="text-[10px] text-muted-foreground font-normal">
                    {t("diet.customFood.optional")}
                  </span>
                </Label>
                <textarea
                  rows={2}
                  value={aiForm.ingredients}
                  onChange={(e) =>
                    setAiForm((f) => ({ ...f, ingredients: e.target.value }))
                  }
                  placeholder={t("diet.ai.field2Placeholder")}
                  className="w-full min-w-0 rounded-2xl p-3 bg-muted/40 border border-border/50 focus:border-primary focus:ring-1 focus:ring-primary text-xs outline-none transition-all resize-none box-border leading-relaxed"
                />
              </div>

              {/* 3. Cooking Method */}
              <div className="space-y-1.5">
                <Label className="font-semibold flex items-center gap-1.5 text-xs">
                  <span className="flex items-center justify-center w-4 h-4 rounded-full bg-primary/15 text-primary text-[10px] font-bold shrink-0">
                    3
                  </span>
                  {t("diet.ai.field3")}
                  <span className="text-[10px] text-muted-foreground font-normal">
                    {t("diet.customFood.optional")}
                  </span>
                </Label>
                <Input
                  value={aiForm.cookingMethod}
                  onChange={(e) =>
                    setAiForm((f) => ({ ...f, cookingMethod: e.target.value }))
                  }
                  placeholder={t("diet.ai.field3Placeholder")}
                  className="rounded-2xl h-10 w-full"
                />
              </div>

              {/* 4 & 5. Batch and Portion */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="space-y-1.5 min-w-0">
                  <Label className="font-semibold flex items-center gap-1.5 text-xs">
                    <span className="flex items-center justify-center w-4 h-4 rounded-full bg-primary/15 text-primary text-[10px] font-bold shrink-0">
                      4
                    </span>
                    {t("diet.ai.field4")}
                    <span className="text-[10px] text-muted-foreground font-normal">
                      {t("diet.customFood.optional")}
                    </span>
                  </Label>
                  <Input
                    value={aiForm.cookedPortionTotal}
                    onChange={(e) =>
                      setAiForm((f) => ({
                        ...f,
                        cookedPortionTotal: e.target.value,
                      }))
                    }
                    placeholder={t("diet.ai.field4Placeholder")}
                    className="rounded-2xl h-10 w-full"
                  />
                </div>
                <div className="space-y-1.5 min-w-0">
                  <Label className="font-semibold flex items-center gap-1.5 text-xs">
                    <span className="flex items-center justify-center w-4 h-4 rounded-full bg-primary/15 text-primary text-[10px] font-bold shrink-0">
                      5
                    </span>
                    {t("diet.ai.field5")}
                    <span className="text-[10px] text-muted-foreground font-normal">
                      {t("diet.customFood.optional")}
                    </span>
                  </Label>
                  <Input
                    value={aiForm.portionEaten}
                    onChange={(e) =>
                      setAiForm((f) => ({ ...f, portionEaten: e.target.value }))
                    }
                    placeholder={t("diet.ai.field5Placeholder")}
                    className="rounded-2xl h-10 w-full"
                  />
                </div>
              </div>

              <p className="text-[10px] text-muted-foreground px-1">
                {t("diet.ai.tipBefore")}{" "}
                <kbd className="px-1.5 py-0.5 rounded bg-muted text-[10px] font-mono border border-border/50">
                  ⌘ Enter
                </kbd>{" "}
                {t("diet.ai.tipAfter")}
              </p>

              {/* AI Calculate & Fill Button */}
              <Button
                type="button"
                disabled={aiLoading || !aiForm.description.trim()}
                onClick={handleRunAIEstimate}
                className="w-full rounded-2xl py-3.5 sm:py-4 bg-linear-to-r from-primary to-emerald-600 hover:from-primary/90 hover:to-emerald-700 text-white font-bold text-xs sm:text-sm gap-2 shadow-md hover:shadow-lg transition-all"
              >
                {aiLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 shrink-0 animate-spin" />
                    <span>{t("diet.ai.analyzing")}</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>{t("diet.ai.analyzeButton")}</span>
                  </>
                )}
              </Button>

              {/* AI Result Card */}
              {aiResult && (
                <div className="p-3.5 sm:p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-2.5 animate-in fade-in">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      Required Fields Filled Below ✨
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-800 dark:text-emerald-200 shrink-0">
                      {Math.round((aiResult.portionEatenRatio || 1) * 100)}%
                      portion
                    </span>
                  </div>

                  <p className="text-[11px] text-muted-foreground leading-relaxed wrap-break-word">
                    {aiResult.explanation}
                  </p>

                  {aiResult.detectedIngredients &&
                    aiResult.detectedIngredients.length > 0 && (
                      <div className="pt-2 border-t border-emerald-500/20">
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1.5">
                          Detected Ingredients & Raw Values:
                        </p>
                        <div className="flex gap-1.5 flex-wrap">
                          {aiResult.detectedIngredients.map(
                            (ing: DetectedIngredient, i: number) => (
                              <span
                                key={i}
                                className="text-[10px] px-2 py-0.5 rounded-lg bg-background/80 border border-border/40 font-medium"
                              >
                                {ing.name} ({ing.amount}) &middot;{" "}
                                {ing.calories} kcal
                              </span>
                            ),
                          )}
                        </div>
                      </div>
                    )}

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2 pt-2 text-center text-xs font-bold border-t border-emerald-500/20">
                    <div className="p-2 rounded-xl bg-background/70 border border-border/30 min-w-0">
                      <span className="text-[10px] text-muted-foreground block font-medium truncate">
                        Calories
                      </span>
                      <span className="text-primary text-xs sm:text-sm font-black truncate block">
                        {aiResult.calories} kcal
                      </span>
                    </div>
                    <div className="p-2 rounded-xl bg-background/70 border border-border/30 min-w-0">
                      <span className="text-[10px] text-muted-foreground block font-medium truncate">
                        Protein
                      </span>
                      <span className="text-emerald-600 text-xs sm:text-sm font-black truncate block">
                        {aiResult.protein}g
                      </span>
                    </div>
                    <div className="p-2 rounded-xl bg-background/70 border border-border/30 min-w-0">
                      <span className="text-[10px] text-muted-foreground block font-medium truncate">
                        Carbs
                      </span>
                      <span className="text-blue-600 text-xs sm:text-sm font-black truncate block">
                        {aiResult.carbs}g
                      </span>
                    </div>
                    <div className="p-2 rounded-xl bg-background/70 border border-border/30 min-w-0">
                      <span className="text-[10px] text-muted-foreground block font-medium truncate">
                        Fat
                      </span>
                      <span className="text-purple-600 text-xs sm:text-sm font-black truncate block">
                        {aiResult.fat}g
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Form for saving / editing the custom food (populated by AI or manual) */}
          <form
            onSubmit={handleSaveCustomFood}
            className="space-y-3 sm:space-y-3.5 text-xs pt-2 border-t border-border/40"
          >
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <Label className="font-bold text-xs">
                {customTab === "ai"
                  ? "Review & Finalize Food Entry:"
                  : "Custom Food Details:"}
              </Label>
              {customCategory && (
                <span className="text-[10px] uppercase font-bold text-primary px-2.5 py-0.5 rounded-full bg-primary/10 shrink-0">
                  {customCategory.replace("_", " ")}
                </span>
              )}
            </div>

            <div className="space-y-1">
              <Label className="font-semibold text-xs">
                {t("diet.customFood.foodName")}
              </Label>
              <Input
                placeholder={t("diet.customFood.foodNamePlaceholder")}
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                required
                className="rounded-xl font-semibold h-10 w-full"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
              <div className="space-y-1 min-w-0">
                <Label className="font-semibold text-xs">
                  {t("diet.customFood.servingSize")}
                </Label>
                <Input
                  placeholder={t("diet.customFood.servingPlaceholder")}
                  value={customServing}
                  onChange={(e) => setCustomServing(e.target.value)}
                  required
                  className="rounded-xl h-10 w-full"
                />
              </div>

              <div className="space-y-1 min-w-0">
                <Label className="font-semibold text-xs">
                  {t("diet.customFood.calories")}
                </Label>
                <Input
                  type="number"
                  value={customCalories}
                  onChange={(e) => setCustomCalories(Number(e.target.value))}
                  required
                  className="rounded-xl font-bold text-primary h-10 w-full"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5 pt-1">
              <div className="space-y-1 min-w-0">
                <Label className="font-semibold text-[11px] text-emerald-700 dark:text-emerald-400 truncate block">
                  {t("diet.customFood.proteinG")}
                </Label>
                <Input
                  type="number"
                  step="0.1"
                  value={customProtein}
                  onChange={(e) => setCustomProtein(Number(e.target.value))}
                  className="rounded-xl h-10 font-bold w-full"
                />
              </div>
              <div className="space-y-1 min-w-0">
                <Label className="font-semibold text-[11px] text-blue-700 dark:text-blue-400 truncate block">
                  {t("diet.customFood.carbsG")}
                </Label>
                <Input
                  type="number"
                  step="0.1"
                  value={customCarbs}
                  onChange={(e) => setCustomCarbs(Number(e.target.value))}
                  className="rounded-xl h-10 font-bold w-full"
                />
              </div>
              <div className="space-y-1 min-w-0">
                <Label className="font-semibold text-[11px] text-purple-700 dark:text-purple-400 truncate block">
                  {t("diet.customFood.fatG")}
                </Label>
                <Input
                  type="number"
                  step="0.1"
                  value={customFat}
                  onChange={(e) => setCustomFat(Number(e.target.value))}
                  className="rounded-xl h-10 font-bold w-full"
                />
              </div>
              <div className="space-y-1 min-w-0">
                <Label className="font-semibold text-[11px] text-amber-700 dark:text-amber-400 truncate block">
                  {t("diet.customFood.fiberG")}
                </Label>
                <Input
                  type="number"
                  step="0.1"
                  value={customFiber}
                  onChange={(e) => setCustomFiber(Number(e.target.value))}
                  className="rounded-xl h-10 font-bold w-full"
                />
              </div>
            </div>

            {/* Portion Test Calculator inside Custom Food Creator */}
            <div className="p-3 rounded-2xl bg-muted/40 border border-border/40 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2 text-[11px]">
              <span className="text-muted-foreground flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-primary shrink-0" />
                <span>
                  If eaten portion is <strong>20g</strong>:
                </span>
              </span>
              <span className="font-bold text-primary text-xs sm:text-[11px] self-end sm:self-auto">
                {Math.round(
                  (customCalories * 20) /
                    (extractGramsFromServing(customServing).grams || 100),
                )}{" "}
                kcal &middot;{" "}
                {Math.round(
                  ((customProtein * 20) /
                    (extractGramsFromServing(customServing).grams || 100)) *
                    10,
                ) / 10}
                g Protein
              </span>
            </div>

            <Button
              type="submit"
              className="w-full rounded-2xl py-3.5 sm:py-4 mt-2 sm:mt-3 bg-primary hover:bg-primary/90 text-white font-bold text-xs sm:text-sm shadow-md"
            >
              {editingFoodId ? "Update Custom Food" : "Save Custom Food 🍳"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Save Meal Template Dialog */}
      <Dialog
        open={saveTemplateModalOpen}
        onOpenChange={setSaveTemplateModalOpen}
      >
        <DialogContent className="w-[calc(100vw-1rem)] sm:w-full sm:max-w-md rounded-3xl p-4 sm:p-6 gap-3.5 sm:gap-4 max-h-[88dvh] sm:max-h-[85vh] overflow-y-auto overflow-x-hidden no-scrollbar overscroll-contain box-border min-w-0">
          <DialogHeader className="pr-7 sm:pr-8">
            <DialogTitle className="text-base sm:text-lg font-bold flex items-center gap-2">
              <Bookmark className="w-5 h-5 text-primary shrink-0" />
              <span>{t("diet.saveTemplate.title")}</span>
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleCreateTemplate} className="space-y-4 text-xs">
            <div className="space-y-1">
              <Label htmlFor="template-name">
                {t("diet.saveTemplate.nameLabel")}
              </Label>
              <Input
                id="template-name"
                placeholder={t("diet.saveTemplate.namePlaceholder")}
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                required
                className="rounded-xl text-sm font-semibold w-full"
              />
            </div>

            <div className="space-y-1">
              <Label>{t("diet.saveTemplate.category")}</Label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 pt-1">
                {[
                  {
                    id: "breakfast",
                    labelKey: "diet.saveTemplate.catBreakfast",
                  },
                  { id: "lunch", labelKey: "diet.saveTemplate.catLunch" },
                  { id: "dinner", labelKey: "diet.saveTemplate.catDinner" },
                  { id: "iftar", labelKey: "diet.saveTemplate.catIftar" },
                  { id: "gym_meal", labelKey: "diet.saveTemplate.catGymMeal" },
                  {
                    id: "office_lunch",
                    labelKey: "diet.saveTemplate.catOfficeLunch",
                  },
                  {
                    id: "cheat_meal",
                    labelKey: "diet.saveTemplate.catCheatMeal",
                  },
                  { id: "custom", labelKey: "diet.saveTemplate.catCustom" },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() =>
                      setTemplateCategory(cat.id as SavedMealCategory)
                    }
                    className={`p-2 rounded-xl text-xs font-bold text-left transition-all border min-w-0 truncate ${
                      templateCategory === cat.id
                        ? "bg-primary/10 border-primary text-primary"
                        : "bg-muted/40 border-border/40 text-muted-foreground"
                    }`}
                  >
                    {t(cat.labelKey)}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-muted/40 border border-border/40 space-y-1 min-w-0">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                {t("diet.saveTemplate.itemsHeading", {
                  count: itemsToSave.length,
                })}
              </p>
              <p className="text-xs font-medium text-foreground line-clamp-2 wrap-break-word">
                {itemsToSave.map((i) => i.name).join(", ")}
              </p>
            </div>

            <Button
              type="submit"
              className="w-full rounded-xl py-3.5 bg-primary hover:bg-primary/90 font-bold text-xs sm:text-sm"
            >
              Save Template 🔖
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Footer Ad Slot */}
      <AdUnit size="auto" maxWidth="970px" />
    </div>
  );
}
