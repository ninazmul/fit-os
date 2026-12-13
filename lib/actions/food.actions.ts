"use server";

import { connectToDatabase } from "@/lib/database";
import Food from "@/lib/database/models/food.model";
import { currentUser } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { foodSchema, type FoodFormValues } from "@/validations/fitness";
import { foods as defaultFoods, type FoodItem } from "@/public/foods";

type FoodListItem = FoodItem & {
  _id?: string;
  isCustom?: boolean;
  clerkId?: string;
  isOwner?: boolean;
};

export async function getFoods(query?: string, category?: string) {
  await connectToDatabase();
  const user = await currentUser();
  if (!user) throw new Error("Unauthorized");

  // Allow all users to access both standard foods and community custom foods
  const conditions: Record<string, unknown>[] = [];

  if (query && query.trim()) {
    conditions.push({
      name: { $regex: query.trim(), $options: "i" },
    });
  }

  if (category && category !== "all") {
    if (category === "custom") {
      conditions.push({ isCustom: true });
    } else {
      conditions.push({
        $or: [{ category }, { displayCategory: category }],
      });
    }
  }

  const filter =
    conditions.length === 0
      ? {}
      : conditions.length === 1
        ? conditions[0]
        : { $and: conditions };

  const dbFoods = (await Food.find(filter)
    .select(
      "name category displayCategory servingSize calories protein carbs fat fiber isBangladeshi isCustom clerkId"
    )
    .sort({ isCustom: -1, name: 1 })
    .limit(100)
    .lean()) as unknown as FoodListItem[];

  const normalizedQuery = query?.trim().toLowerCase();
  const matchingDefaults =
    category === "custom"
      ? []
      : defaultFoods.filter((food) => {
          const matchesCategory =
            !category ||
            category === "all" ||
            food.category === category ||
            food.displayCategory === category;
          const matchesQuery =
            !normalizedQuery ||
            food.name.toLowerCase().includes(normalizedQuery);
          return matchesCategory && matchesQuery;
        });

  const seenFoods = new Set(
    dbFoods.map(
      (food) =>
        `${food.name.trim().toLowerCase()}\u0000${food.servingSize.trim().toLowerCase()}`,
    ),
  );
  const foods = [...dbFoods];
  for (const food of matchingDefaults) {
    const key = `${food.name.trim().toLowerCase()}\u0000${food.servingSize.trim().toLowerCase()}`;
    if (seenFoods.has(key)) continue;
    seenFoods.add(key);
    foods.push({ ...food, isCustom: false });
  }

  // Set isOwner to true only if food is custom and was created by current user
  const foodsWithOwnership = foods.slice(0, 100).map((f) => ({
    ...f,
    _id: f._id ? String(f._id) : undefined,
    isOwner: Boolean(f.isCustom && f.clerkId && f.clerkId === user.id),
  }));

  return JSON.parse(JSON.stringify(foodsWithOwnership));
}

export async function createCustomFood(formData: FoodFormValues) {
  await connectToDatabase();
  const user = await currentUser();
  if (!user) throw new Error("Unauthorized");

  const validated = foodSchema.parse(formData);
  const food = await Food.create({
    ...validated,
    isCustom: true,
    isBangladeshi: false,
    clerkId: user.id,
  });

  revalidatePath("/diet");
  const result = JSON.parse(JSON.stringify(food));
  return { ...result, isOwner: true };
}

export async function updateCustomFood(
  foodId: string,
  formData: FoodFormValues
) {
  await connectToDatabase();
  const user = await currentUser();
  if (!user) throw new Error("Unauthorized");

  const existingFood = await Food.findById(foodId);
  if (!existingFood) {
    throw new Error("Food not found");
  }

  // Only the original creator can edit their custom food
  if (!existingFood.isCustom || existingFood.clerkId !== user.id) {
    throw new Error(
      "Unauthorized: You can only edit custom foods that you created."
    );
  }

  const validated = foodSchema.parse(formData);
  const updatedFood = await Food.findByIdAndUpdate(
    foodId,
    { ...validated },
    { returnDocument: "after" }
  );

  revalidatePath("/diet");
  return JSON.parse(JSON.stringify(updatedFood));
}

export async function deleteCustomFood(foodId: string) {
  await connectToDatabase();
  const user = await currentUser();
  if (!user) throw new Error("Unauthorized");

  const existingFood = await Food.findById(foodId);
  if (!existingFood) {
    throw new Error("Food not found");
  }

  // Only the original creator can delete their custom food
  if (!existingFood.isCustom || existingFood.clerkId !== user.id) {
    throw new Error(
      "Unauthorized: You can only delete custom foods that you created."
    );
  }

  await Food.findByIdAndDelete(foodId);
  revalidatePath("/diet");
}

export async function seedFoods() {
  await connectToDatabase();
  // Server actions are reachable as HTTP endpoints — require an authenticated
  // caller so this bulk-write path can't be invoked anonymously.
  const user = await currentUser();
  if (!user) return { message: "Unauthorized", count: 0 };

  const existingCount = await Food.countDocuments({ isCustom: false });
  if (existingCount >= defaultFoods.length) {
    return { message: "Foods already seeded", count: existingCount };
  }

  const bulkOps = defaultFoods.map((f) => ({
    updateOne: {
      filter: { name: f.name, servingSize: f.servingSize, isCustom: false },
      update: { $setOnInsert: { ...f, isCustom: false } },
      upsert: true,
    },
  }));

  await Food.bulkWrite(bulkOps);
  const totalCount = await Food.countDocuments({ isCustom: false });

  return { message: "Foods seeded successfully", count: totalCount };
}
