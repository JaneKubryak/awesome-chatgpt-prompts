export interface Ingredient {
  name: string;
  quantity: number;
  unit: string;
  notes?: string;
  nutrition?: NutritionInfo;
}

export interface NutritionInfo {
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  fiber_g: number;
  sugar_g: number;
  sodium_mg: number;
}

export interface Recipe {
  id?: string;
  title: string;
  source_url: string;
  servings: number;
  prep_time_minutes?: number;
  cook_time_minutes?: number;
  ingredients: Ingredient[];
  steps: string[];
  total_nutrition?: NutritionInfo;
  per_serving_nutrition?: NutritionInfo;
  created_at?: string;
}

export interface ShoppingItem {
  name: string;
  quantity: number;
  unit: string;
  category: ShoppingCategory;
  checked: boolean;
}

export type ShoppingCategory =
  | "produce"
  | "meat_seafood"
  | "dairy"
  | "grains_bread"
  | "canned_goods"
  | "spices_seasonings"
  | "oils_condiments"
  | "frozen"
  | "other";

export interface ShoppingList {
  id?: string;
  recipe_ids: string[];
  items: ShoppingItem[];
  created_at?: string;
}

export interface ExtractionRequest {
  url: string;
}

export interface ExtractionResponse {
  recipe: Recipe;
  shopping_list: ShoppingList;
}

export interface ApiError {
  error: string;
  details?: string;
}
