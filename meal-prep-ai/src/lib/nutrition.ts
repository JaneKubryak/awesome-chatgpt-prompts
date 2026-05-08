import { Ingredient, NutritionInfo, Recipe } from "./types";

const USDA_API_BASE = "https://api.nal.usda.gov/fdc/v1";
const USDA_API_KEY = "DEMO_KEY";

interface UsdaFoodNutrient {
  nutrientName: string;
  value: number;
}

interface UsdaSearchResult {
  foods: Array<{
    fdcId: number;
    description: string;
    foodNutrients: UsdaFoodNutrient[];
  }>;
}

const UNIT_TO_GRAMS: Record<string, number> = {
  cups: 240,
  cup: 240,
  tbsp: 15,
  tsp: 5,
  oz: 28.35,
  lbs: 453.6,
  lb: 453.6,
  pieces: 100,
  piece: 100,
  whole: 100,
  cloves: 5,
  clove: 5,
  "to taste": 1,
};

function estimateGrams(quantity: number, unit: string): number {
  const normalized = unit.toLowerCase().trim();
  const multiplier = UNIT_TO_GRAMS[normalized] ?? 100;
  return quantity * multiplier;
}

export async function lookupNutrition(
  ingredient: Ingredient
): Promise<NutritionInfo> {
  const searchUrl = `${USDA_API_BASE}/foods/search?api_key=${USDA_API_KEY}&query=${encodeURIComponent(ingredient.name)}&pageSize=1`;

  const res = await fetch(searchUrl);

  if (!res.ok) {
    return emptyNutrition();
  }

  const data: UsdaSearchResult = await res.json();
  const food = data.foods?.[0];

  if (!food) {
    return emptyNutrition();
  }

  const grams = estimateGrams(ingredient.quantity, ingredient.unit);
  const scale = grams / 100;

  return {
    calories: getNutrientValue(food.foodNutrients, "Energy") * scale,
    protein_g: getNutrientValue(food.foodNutrients, "Protein") * scale,
    carbs_g:
      getNutrientValue(food.foodNutrients, "Carbohydrate, by difference") *
      scale,
    fat_g: getNutrientValue(food.foodNutrients, "Total lipid (fat)") * scale,
    fiber_g:
      getNutrientValue(food.foodNutrients, "Fiber, total dietary") * scale,
    sugar_g:
      getNutrientValue(food.foodNutrients, "Sugars, total including NLEA") *
      scale,
    sodium_mg: getNutrientValue(food.foodNutrients, "Sodium, Na") * scale,
  };
}

function getNutrientValue(
  nutrients: UsdaFoodNutrient[],
  name: string
): number {
  const nutrient = nutrients.find((n) => n.nutrientName === name);
  return nutrient?.value ?? 0;
}

export function sumNutrition(items: NutritionInfo[]): NutritionInfo {
  return items.reduce(
    (acc, item) => ({
      calories: acc.calories + item.calories,
      protein_g: acc.protein_g + item.protein_g,
      carbs_g: acc.carbs_g + item.carbs_g,
      fat_g: acc.fat_g + item.fat_g,
      fiber_g: acc.fiber_g + item.fiber_g,
      sugar_g: acc.sugar_g + item.sugar_g,
      sodium_mg: acc.sodium_mg + item.sodium_mg,
    }),
    emptyNutrition()
  );
}

export function divideNutrition(
  total: NutritionInfo,
  servings: number
): NutritionInfo {
  return {
    calories: total.calories / servings,
    protein_g: total.protein_g / servings,
    carbs_g: total.carbs_g / servings,
    fat_g: total.fat_g / servings,
    fiber_g: total.fiber_g / servings,
    sugar_g: total.sugar_g / servings,
    sodium_mg: total.sodium_mg / servings,
  };
}

export async function enrichRecipeWithNutrition(
  recipe: Recipe
): Promise<Recipe> {
  const enrichedIngredients = await Promise.all(
    recipe.ingredients.map(async (ingredient) => ({
      ...ingredient,
      nutrition: await lookupNutrition(ingredient),
    }))
  );

  const nutritionValues = enrichedIngredients
    .map((i) => i.nutrition)
    .filter((n): n is NutritionInfo => n !== undefined);

  const totalNutrition = sumNutrition(nutritionValues);
  const perServing = divideNutrition(totalNutrition, recipe.servings);

  return {
    ...recipe,
    ingredients: enrichedIngredients,
    total_nutrition: roundNutrition(totalNutrition),
    per_serving_nutrition: roundNutrition(perServing),
  };
}

function roundNutrition(n: NutritionInfo): NutritionInfo {
  return {
    calories: Math.round(n.calories),
    protein_g: Math.round(n.protein_g * 10) / 10,
    carbs_g: Math.round(n.carbs_g * 10) / 10,
    fat_g: Math.round(n.fat_g * 10) / 10,
    fiber_g: Math.round(n.fiber_g * 10) / 10,
    sugar_g: Math.round(n.sugar_g * 10) / 10,
    sodium_mg: Math.round(n.sodium_mg),
  };
}

function emptyNutrition(): NutritionInfo {
  return {
    calories: 0,
    protein_g: 0,
    carbs_g: 0,
    fat_g: 0,
    fiber_g: 0,
    sugar_g: 0,
    sodium_mg: 0,
  };
}
