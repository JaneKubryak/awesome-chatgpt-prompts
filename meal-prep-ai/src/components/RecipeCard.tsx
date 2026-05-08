"use client";

import { Recipe } from "@/lib/types";

interface RecipeCardProps {
  recipe: Recipe;
}

export default function RecipeCard({ recipe }: RecipeCardProps) {
  return (
    <div className="recipe-card">
      <div className="recipe-header">
        <h2>{recipe.title}</h2>
        <div className="recipe-meta">
          <span>{recipe.servings} servings</span>
          {recipe.prep_time_minutes && (
            <span>Prep: {recipe.prep_time_minutes}min</span>
          )}
          {recipe.cook_time_minutes && (
            <span>Cook: {recipe.cook_time_minutes}min</span>
          )}
        </div>
        <a
          href={recipe.source_url}
          target="_blank"
          rel="noopener noreferrer"
          className="source-link"
        >
          View original video
        </a>
      </div>

      <div className="recipe-sections">
        <div className="ingredients-section">
          <h3>Ingredients</h3>
          <ul>
            {recipe.ingredients.map((ing, i) => (
              <li key={i}>
                <span className="quantity">
                  {ing.quantity} {ing.unit}
                </span>{" "}
                {ing.name}
                {ing.notes && <span className="notes"> ({ing.notes})</span>}
              </li>
            ))}
          </ul>
        </div>

        <div className="steps-section">
          <h3>Instructions</h3>
          <ol>
            {recipe.steps.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </div>
      </div>

      <style jsx>{`
        .recipe-card {
          background: white;
          border-radius: 16px;
          padding: 28px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          border: 1px solid #e2e8f0;
        }
        .recipe-header {
          margin-bottom: 24px;
        }
        h2 {
          font-size: 24px;
          font-weight: 700;
          color: #1e293b;
          margin: 0 0 8px 0;
        }
        .recipe-meta {
          display: flex;
          gap: 16px;
          font-size: 14px;
          color: #64748b;
          margin-bottom: 8px;
        }
        .source-link {
          font-size: 14px;
          color: #6366f1;
          text-decoration: none;
        }
        .source-link:hover {
          text-decoration: underline;
        }
        .recipe-sections {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
        }
        h3 {
          font-size: 16px;
          font-weight: 600;
          color: #334155;
          margin: 0 0 12px 0;
        }
        ul, ol {
          padding-left: 20px;
          margin: 0;
        }
        li {
          margin-bottom: 6px;
          font-size: 14px;
          color: #475569;
          line-height: 1.5;
        }
        .quantity {
          font-weight: 600;
          color: #1e293b;
        }
        .notes {
          color: #94a3b8;
          font-style: italic;
        }
        @media (max-width: 640px) {
          .recipe-sections {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
