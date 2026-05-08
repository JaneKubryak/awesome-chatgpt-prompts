"use client";

import { useState } from "react";
import RecipeInput from "@/components/RecipeInput";
import RecipeCard from "@/components/RecipeCard";
import NutritionTable from "@/components/NutritionTable";
import ShoppingList from "@/components/ShoppingList";
import { ExtractionResponse } from "@/lib/types";

export default function HomePage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ExtractionResponse | null>(null);

  const handleExtract = async (url: string) => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/extract-recipe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong");
        return;
      }

      setResult(data as ExtractionResponse);
    } catch {
      setError("Failed to connect to the server. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main style={{ maxWidth: 960, margin: "0 auto", padding: "40px 20px" }}>
      <header style={{ textAlign: "center", marginBottom: 48 }}>
        <h1
          style={{
            fontSize: 36,
            fontWeight: 800,
            color: "#1e293b",
            marginBottom: 8,
          }}
        >
          Meal Prep AI
        </h1>
        <p style={{ fontSize: 18, color: "#64748b", maxWidth: 500, margin: "0 auto" }}>
          Paste a recipe video link. Get ingredients, macros, and a shopping
          list — instantly.
        </p>
      </header>

      <section style={{ marginBottom: 40 }}>
        <RecipeInput onSubmit={handleExtract} isLoading={isLoading} />
      </section>

      {error && (
        <div
          style={{
            background: "#fef2f2",
            border: "1px solid #fecaca",
            borderRadius: 12,
            padding: 16,
            marginBottom: 24,
            color: "#dc2626",
            fontSize: 14,
            textAlign: "center",
          }}
        >
          {error}
        </div>
      )}

      {result && (
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <RecipeCard recipe={result.recipe} />

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 24,
            }}
          >
            {result.recipe.total_nutrition &&
              result.recipe.per_serving_nutrition && (
                <NutritionTable
                  total={result.recipe.total_nutrition}
                  perServing={result.recipe.per_serving_nutrition}
                  servings={result.recipe.servings}
                />
              )}

            <ShoppingList list={result.shopping_list} />
          </div>
        </div>
      )}
    </main>
  );
}
