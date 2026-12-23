/** Dashboard page (app/(root)/page.tsx) dictionary. */

export const dashboardEn: Record<string, string> = {
  // Onboarding gate
  "dashboard.onboarding.welcome": "Welcome to {app}",
  "dashboard.onboarding.description":
    "Please complete your profile onboarding to access your dashboard.",
  "dashboard.onboarding.start": "Start Onboarding",
  // Dashboard loading
  "dashboard.loadError.title": "Couldn't load your dashboard",
  "dashboard.loadError.description":
    "Check your connection and try loading your dashboard again.",
  "dashboard.loadError.retry": "Try Again",
  // Page header
  "dashboard.header.titleToday": "Today's Nutrition",
  "dashboard.header.titleOther": "Nutrition · {day}",
  "dashboard.header.prevDay": "Previous day",
  "dashboard.header.nextDay": "Next day",
  "dashboard.header.today": "Today",
  // Nutrition summary
  "dashboard.nutrition.calories": "Calories",
  "dashboard.nutrition.protein": "Protein",
  "dashboard.nutrition.carbs": "Carbs",
  "dashboard.nutrition.fat": "Fat",
  "dashboard.nutrition.fiber": "Fiber",
  // Meal slots
  "dashboard.meal.breakfast": "Breakfast",
  "dashboard.meal.lunch": "Lunch",
  "dashboard.meal.dinner": "Dinner",
  "dashboard.meal.snacks": "Snacks",
  // Empty state
  "dashboard.empty.noFoodToday": "You haven't logged any food today",
  "dashboard.empty.noFoodDay": "No food logged on this day",
  "dashboard.empty.description":
    "Start tracking your meals to understand your daily nutrition.",
  "dashboard.empty.addFirstFood": "+ Add Your First Food",
  // Quick actions
  "dashboard.quickActions.aria": "Quick actions",
  "dashboard.quickActions.addFood": "Add Food",
  "dashboard.quickActions.addWater": "Add Water",
  "dashboard.quickActions.workout": "Workout",
  "dashboard.quickActions.sleep": "Sleep",
  "dashboard.quickActions.weight": "Weight",
  // Meals section
  "dashboard.meals.aria": "Today's meals",
  "dashboard.meals.titleToday": "Today's Meals",
  "dashboard.meals.title": "Meals",
  "dashboard.meals.add": "Add",
  "dashboard.meals.nothingLogged": "Nothing logged yet.",
  "dashboard.meals.addFoodTo": "Add food to {slot}",
  "dashboard.meals.defaultServing": "1 serving",
  "dashboard.meals.macroInline": "P{protein}g C{carbs}g F{fat}g",
  "dashboard.meals.removeItem": "Remove {name}",
  "dashboard.meals.showDetails": "Show meals",
  "dashboard.meals.hideDetails": "Hide meals",
  // Workout card
  "dashboard.habit.complete": "Complete",
  // Toasts
  "dashboard.toast.itemRemoved": "Item removed",
  "dashboard.toast.removeItemFailed": "Failed to remove item",
  "dashboard.toast.workoutPlanCompleted": "{title} completed",
  "dashboard.toast.completeWorkoutFailed": "Failed to complete workout plan",
};

export const dashboardBn: Record<string, string> = {
  // Onboarding gate
  "dashboard.onboarding.welcome": "{app}-এ স্বাগতম",
  "dashboard.onboarding.description":
    "আপনার ড্যাশবোর্ড ব্যবহার করতে অনুগ্রহ করে প্রোফাইল অনবোর্ডিং সম্পন্ন করুন।",
  "dashboard.onboarding.start": "অনবোর্ডিং শুরু করুন",
  // Dashboard loading
  "dashboard.loadError.title": "ড্যাশবোর্ড লোড করা যায়নি",
  "dashboard.loadError.description":
    "আপনার ইন্টারনেট সংযোগ পরীক্ষা করে আবার ড্যাশবোর্ড লোড করুন।",
  "dashboard.loadError.retry": "আবার চেষ্টা করুন",
  // Page header
  "dashboard.header.titleToday": "আজকের পুষ্টি",
  "dashboard.header.titleOther": "পুষ্টি · {day}",
  "dashboard.header.prevDay": "আগের দিন",
  "dashboard.header.nextDay": "পরের দিন",
  "dashboard.header.today": "আজ",
  // Nutrition summary
  "dashboard.nutrition.calories": "ক্যালোরি",
  "dashboard.nutrition.protein": "প্রোটিন",
  "dashboard.nutrition.carbs": "কার্বস",
  "dashboard.nutrition.fat": "ফ্যাট",
  "dashboard.nutrition.fiber": "ফাইবার",
  // Meal slots
  "dashboard.meal.breakfast": "সকালের নাশতা",
  "dashboard.meal.lunch": "দুপুরের খাবার",
  "dashboard.meal.dinner": "রাতের খাবার",
  "dashboard.meal.snacks": "স্ন্যাকস",
  // Empty state
  "dashboard.empty.noFoodToday": "আপনি আজ কোনো খাবার লগ করেননি",
  "dashboard.empty.noFoodDay": "এই দিনে কোনো খাবার লগ করা হয়নি",
  "dashboard.empty.description":
    "আপনার দৈনিক পুষ্টি বুঝতে খাবার ট্র্যাক করা শুরু করুন।",
  "dashboard.empty.addFirstFood": "+ প্রথম খাবার যোগ করুন",
  // Quick actions
  "dashboard.quickActions.aria": "দ্রুত কাজ",
  "dashboard.quickActions.addFood": "খাবার যোগ করুন",
  "dashboard.quickActions.addWater": "পানি যোগ করুন",
  "dashboard.quickActions.workout": "ওয়ার্কআউট",
  "dashboard.quickActions.sleep": "ঘুম",
  "dashboard.quickActions.weight": "ওজন",
  // Meals section
  "dashboard.meals.aria": "আজকের খাবার",
  "dashboard.meals.titleToday": "আজকের খাবার",
  "dashboard.meals.title": "খাবার",
  "dashboard.meals.add": "যোগ করুন",
  "dashboard.meals.nothingLogged": "এখনো কিছু লগ করা হয়নি।",
  "dashboard.meals.addFoodTo": "{slot}-এ খাবার যোগ করুন",
  "dashboard.meals.defaultServing": "১ সার্ভিং",
  "dashboard.meals.macroInline": "প্রো{protein}g কার্ব{carbs}g চর্বি{fat}g",
  "dashboard.meals.removeItem": "{name} মুছুন",
  "dashboard.meals.showDetails": "খাবার দেখুন",
  "dashboard.meals.hideDetails": "খাবার লুকান",
  // Workout card
  "dashboard.habit.complete": "সম্পন্ন করুন",
  // Toasts
  "dashboard.toast.itemRemoved": "আইটেম মুছে ফেলা হয়েছে",
  "dashboard.toast.removeItemFailed": "আইটেম মুছতে ব্যর্থ হয়েছে",
  "dashboard.toast.workoutPlanCompleted": "{title} সম্পন্ন হয়েছে",
  "dashboard.toast.completeWorkoutFailed":
    "ওয়ার্কআউট প্ল্যান সম্পন্ন করতে ব্যর্থ হয়েছে",
};
