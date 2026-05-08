import { NextRequest, NextResponse } from "next/server";
import { lookupNutrition, sumNutrition, divideNutrition } from "@/lib/nutrition";
import { Ingredient, NutritionInfo, ApiError } from "@/lib/types";

interface NutritionRequest {
  ingredients: Ingredient[];
  servings: number;
}

interface NutritionResponse {
  ingredients: (Ingredient & { nutrition: NutritionInfo })[];
  total: NutritionInfo;
  per_serving: NutritionInfo;
}

export async function POST(request: NextRequest) {
  try {
    const body: NutritionRequest = await request.json();

    if (!body.ingredients || !Array.isArray(body.ingredients)) {
      return NextResponse.json<ApiError>(
        { error: "An array of ingredients is required" },
        { status: 400 }
      );
    }

    const servings = body.servings || 1;

    const enriched = await Promise.all(
      body.ingredients.map(async (ingredient) => ({
        ...ingredient,
        nutrition: await lookupNutrition(ingredient),
      }))
    );

    const total = sumNutrition(enriched.map((i) => i.nutrition));
    const perServing = divideNutrition(total, servings);

    const response: NutritionResponse = {
      ingredients: enriched,
      total,
      per_serving: perServing,
    };

    return NextResponse.json(response);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json<ApiError>(
      { error: message },
      { status: 500 }
    );
  }
}
