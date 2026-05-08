import Anthropic from "@anthropic-ai/sdk";
import { Recipe, Ingredient } from "./types";

const anthropic = new Anthropic();

const EXTRACTION_PROMPT = `You are a recipe extraction assistant. Given the text content from a recipe video or social media post, extract a structured recipe.

Return ONLY valid JSON matching this exact schema (no markdown, no explanation):

{
  "title": "Recipe name",
  "servings": 4,
  "prep_time_minutes": 15,
  "cook_time_minutes": 30,
  "ingredients": [
    {
      "name": "ingredient name (e.g. chicken breast, olive oil)",
      "quantity": 2,
      "unit": "lbs|oz|cups|tbsp|tsp|pieces|cloves|whole|to taste",
      "notes": "optional prep notes like 'diced' or 'room temperature'"
    }
  ],
  "steps": [
    "Step 1 description",
    "Step 2 description"
  ]
}

Rules:
- Convert vague amounts to reasonable estimates ("a splash of oil" → 1 tbsp)
- Use US customary units (cups, tbsp, tsp, oz, lbs)
- Separate compound ingredients ("salt and pepper" → two entries)
- Include ALL ingredients mentioned, even garnishes
- Steps should be concise and actionable`;

export async function extractRecipeFromText(
  text: string,
  sourceUrl: string
): Promise<Recipe> {
  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 2048,
    messages: [
      {
        role: "user",
        content: `Extract the recipe from this content:\n\n${text}`,
      },
    ],
    system: EXTRACTION_PROMPT,
  });

  const responseText =
    message.content[0].type === "text" ? message.content[0].text : "";

  const recipe: Recipe = JSON.parse(responseText);
  recipe.source_url = sourceUrl;

  return recipe;
}

export async function classifyIngredientCategory(
  ingredientName: string
): Promise<string> {
  const message = await anthropic.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 50,
    messages: [
      {
        role: "user",
        content: `Classify "${ingredientName}" into exactly one category: produce, meat_seafood, dairy, grains_bread, canned_goods, spices_seasonings, oils_condiments, frozen, other. Reply with ONLY the category.`,
      },
    ],
  });

  const category =
    message.content[0].type === "text"
      ? message.content[0].text.trim().toLowerCase()
      : "other";

  return category;
}
