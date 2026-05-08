import { NextRequest, NextResponse } from "next/server";
import { extractRecipeFromText } from "@/lib/claude";
import {
  extractVideoId,
  detectPlatform,
  fetchYouTubeContent,
  buildRecipeText,
} from "@/lib/youtube";
import { enrichRecipeWithNutrition } from "@/lib/nutrition";
import { ExtractionRequest, ApiError, ExtractionResponse } from "@/lib/types";
import { buildShoppingList } from "../shopping-list/route";

export async function POST(request: NextRequest) {
  try {
    const body: ExtractionRequest = await request.json();

    if (!body.url || typeof body.url !== "string") {
      return NextResponse.json<ApiError>(
        { error: "A valid URL is required" },
        { status: 400 }
      );
    }

    const url = body.url.trim();
    const platform = detectPlatform(url);

    let recipeText: string;

    if (platform === "youtube") {
      const videoId = extractVideoId(url);
      if (!videoId) {
        return NextResponse.json<ApiError>(
          { error: "Could not parse YouTube video ID from URL" },
          { status: 400 }
        );
      }
      const metadata = await fetchYouTubeContent(videoId);
      recipeText = buildRecipeText(metadata);
    } else if (platform === "instagram" || platform === "tiktok") {
      return NextResponse.json<ApiError>(
        {
          error: `${platform} support is coming soon. For now, please use YouTube URLs.`,
        },
        { status: 400 }
      );
    } else {
      return NextResponse.json<ApiError>(
        {
          error:
            "Unsupported URL. Please paste a YouTube, Instagram, or TikTok link.",
        },
        { status: 400 }
      );
    }

    const rawRecipe = await extractRecipeFromText(recipeText, url);
    const recipe = await enrichRecipeWithNutrition(rawRecipe);
    const shoppingList = await buildShoppingList(recipe);

    const response: ExtractionResponse = {
      recipe,
      shopping_list: shoppingList,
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
