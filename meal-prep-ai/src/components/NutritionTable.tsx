"use client";

import { NutritionInfo } from "@/lib/types";

interface NutritionTableProps {
  total: NutritionInfo;
  perServing: NutritionInfo;
  servings: number;
}

export default function NutritionTable({
  total,
  perServing,
  servings,
}: NutritionTableProps) {
  const rows = [
    { label: "Calories", total: `${total.calories}`, perServing: `${perServing.calories}`, unit: "kcal" },
    { label: "Protein", total: `${total.protein_g}`, perServing: `${perServing.protein_g}`, unit: "g" },
    { label: "Carbs", total: `${total.carbs_g}`, perServing: `${perServing.carbs_g}`, unit: "g" },
    { label: "Fat", total: `${total.fat_g}`, perServing: `${perServing.fat_g}`, unit: "g" },
    { label: "Fiber", total: `${total.fiber_g}`, perServing: `${perServing.fiber_g}`, unit: "g" },
    { label: "Sugar", total: `${total.sugar_g}`, perServing: `${perServing.sugar_g}`, unit: "g" },
    { label: "Sodium", total: `${total.sodium_mg}`, perServing: `${perServing.sodium_mg}`, unit: "mg" },
  ];

  return (
    <div className="nutrition-table">
      <h3>Nutrition Facts</h3>
      <p className="serving-info">{servings} servings per recipe</p>

      <table>
        <thead>
          <tr>
            <th>Nutrient</th>
            <th>Total Recipe</th>
            <th>Per Serving</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className={row.label === "Calories" ? "highlight" : ""}>
              <td>{row.label}</td>
              <td>
                {row.total} {row.unit}
              </td>
              <td>
                {row.perServing} {row.unit}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <style jsx>{`
        .nutrition-table {
          background: white;
          border-radius: 16px;
          padding: 28px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          border: 1px solid #e2e8f0;
        }
        h3 {
          font-size: 18px;
          font-weight: 700;
          color: #1e293b;
          margin: 0 0 4px 0;
        }
        .serving-info {
          font-size: 14px;
          color: #64748b;
          margin: 0 0 16px 0;
        }
        table {
          width: 100%;
          border-collapse: collapse;
        }
        th {
          text-align: left;
          font-size: 12px;
          font-weight: 600;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          padding: 8px 12px;
          border-bottom: 2px solid #e2e8f0;
        }
        td {
          padding: 10px 12px;
          font-size: 14px;
          color: #475569;
          border-bottom: 1px solid #f1f5f9;
        }
        tr.highlight td {
          font-weight: 700;
          color: #1e293b;
          font-size: 16px;
        }
      `}</style>
    </div>
  );
}
