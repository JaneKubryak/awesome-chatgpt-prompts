import { NextRequest, NextResponse } from "next/server";
import { classifyIngredientCategory } from "@/lib/claude";
import {
  Recipe,
  ShoppingList,
  ShoppingItem,
  ShoppingCategory,
  ApiError,
} from "@/lib/types";

const CATEGORY_ORDER: ShoppingCategory[] = [
  "produce",
  "meat_seafood",
  "dairy",
  "grains_bread",
  "canned_goods",
  "spices_seasonings",
  "oils_condiments",
  "frozen",
  "other",
];

export async function buildShoppingList(recipe: Recipe): Promise<ShoppingList> {
  const itemsWithCategories = await Promise.all(
    recipe.ingredients.map(async (ingredient) => {
      const category = await classifyIngredientCategory(ingredient.name);
      return {
        name: ingredient.name,
        quantity: ingredient.quantity,
        unit: ingredient.unit,
        category: (CATEGORY_ORDER.includes(category as ShoppingCategory)
          ? category
          : "other") as ShoppingCategory,
        checked: false,
      };
    })
  );

  const sorted = itemsWithCategories.sort(
    (a, b) =>
      CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category)
  );

  return {
    recipe_ids: recipe.id ? [recipe.id] : [],
    items: sorted,
  };
}

function mergeShoppingItems(items: ShoppingItem[]): ShoppingItem[] {
  const merged = new Map<string, ShoppingItem>();

  for (const item of items) {
    const key = `${item.name.toLowerCase()}|${item.unit.toLowerCase()}`;
    const existing = merged.get(key);

    if (existing) {
      existing.quantity += item.quantity;
    } else {
      merged.set(key, { ...item });
    }
  }

  return Array.from(merged.values());
}

export async function POST(request: NextRequest) {
  try {
    const body: { recipes: Recipe[] } = await request.json();

    if (!body.recipes || !Array.isArray(body.recipes)) {
      return NextResponse.json<ApiError>(
        { error: "An array of recipes is required" },
        { status: 400 }
      );
    }

    const allItems: ShoppingItem[] = [];

    for (const recipe of body.recipes) {
      const list = await buildShoppingList(recipe);
      allItems.push(...list.items);
    }

    const mergedItems = mergeShoppingItems(allItems);

    const sorted = mergedItems.sort(
      (a, b) =>
        CATEGORY_ORDER.indexOf(a.category) -
        CATEGORY_ORDER.indexOf(b.category)
    );

    const shoppingList: ShoppingList = {
      recipe_ids: body.recipes.map((r) => r.id).filter(Boolean) as string[],
      items: sorted,
    };

    return NextResponse.json(shoppingList);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json<ApiError>(
      { error: message },
      { status: 500 }
    );
  }
}
