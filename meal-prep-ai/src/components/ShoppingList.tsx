"use client";

import { useState } from "react";
import { ShoppingList as ShoppingListType, ShoppingCategory } from "@/lib/types";

interface ShoppingListProps {
  list: ShoppingListType;
}

const CATEGORY_LABELS: Record<ShoppingCategory, string> = {
  produce: "Produce",
  meat_seafood: "Meat & Seafood",
  dairy: "Dairy",
  grains_bread: "Grains & Bread",
  canned_goods: "Canned Goods",
  spices_seasonings: "Spices & Seasonings",
  oils_condiments: "Oils & Condiments",
  frozen: "Frozen",
  other: "Other",
};

export default function ShoppingList({ list }: ShoppingListProps) {
  const [checkedItems, setCheckedItems] = useState<Set<number>>(new Set());

  const toggleItem = (index: number) => {
    setCheckedItems((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  };

  const categories = Array.from(
    new Set(list.items.map((item) => item.category))
  );

  return (
    <div className="shopping-list">
      <h3>Shopping List</h3>
      <p className="item-count">
        {list.items.length} items &middot;{" "}
        {checkedItems.size} checked
      </p>

      {categories.map((category) => (
        <div key={category} className="category-group">
          <h4>{CATEGORY_LABELS[category] || category}</h4>
          <ul>
            {list.items
              .map((item, index) => ({ item, index }))
              .filter(({ item }) => item.category === category)
              .map(({ item, index }) => (
                <li
                  key={index}
                  className={checkedItems.has(index) ? "checked" : ""}
                  onClick={() => toggleItem(index)}
                >
                  <span className="checkbox">
                    {checkedItems.has(index) ? "☑" : "☐"}
                  </span>
                  <span className="item-quantity">
                    {item.quantity} {item.unit}
                  </span>
                  <span className="item-name">{item.name}</span>
                </li>
              ))}
          </ul>
        </div>
      ))}

      <style jsx>{`
        .shopping-list {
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
        .item-count {
          font-size: 14px;
          color: #64748b;
          margin: 0 0 20px 0;
        }
        .category-group {
          margin-bottom: 16px;
        }
        h4 {
          font-size: 13px;
          font-weight: 600;
          color: #6366f1;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin: 0 0 8px 0;
        }
        ul {
          list-style: none;
          padding: 0;
          margin: 0;
        }
        li {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px 12px;
          border-radius: 8px;
          cursor: pointer;
          transition: background 0.15s;
          font-size: 14px;
        }
        li:hover {
          background: #f8fafc;
        }
        li.checked {
          opacity: 0.5;
        }
        li.checked .item-name {
          text-decoration: line-through;
        }
        .checkbox {
          font-size: 18px;
          color: #6366f1;
        }
        .item-quantity {
          font-weight: 600;
          color: #1e293b;
          min-width: 80px;
        }
        .item-name {
          color: #475569;
        }
      `}</style>
    </div>
  );
}
