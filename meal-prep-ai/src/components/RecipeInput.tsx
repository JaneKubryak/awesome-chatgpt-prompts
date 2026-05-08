"use client";

import { useState } from "react";

interface RecipeInputProps {
  onSubmit: (url: string) => void;
  isLoading: boolean;
}

export default function RecipeInput({ onSubmit, isLoading }: RecipeInputProps) {
  const [url, setUrl] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (url.trim()) {
      onSubmit(url.trim());
    }
  };

  return (
    <form onSubmit={handleSubmit} className="recipe-input">
      <div className="input-group">
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Paste a YouTube recipe link..."
          disabled={isLoading}
          required
        />
        <button type="submit" disabled={isLoading || !url.trim()}>
          {isLoading ? "Extracting..." : "Extract Recipe"}
        </button>
      </div>
      <p className="input-hint">
        Paste a link to a YouTube cooking video to extract ingredients,
        nutrition info, and a shopping list.
      </p>

      <style jsx>{`
        .recipe-input {
          width: 100%;
          max-width: 700px;
          margin: 0 auto;
        }
        .input-group {
          display: flex;
          gap: 8px;
        }
        input {
          flex: 1;
          padding: 14px 18px;
          font-size: 16px;
          border: 2px solid #e2e8f0;
          border-radius: 12px;
          outline: none;
          transition: border-color 0.2s;
        }
        input:focus {
          border-color: #6366f1;
        }
        input:disabled {
          background: #f8fafc;
        }
        button {
          padding: 14px 28px;
          font-size: 16px;
          font-weight: 600;
          background: #6366f1;
          color: white;
          border: none;
          border-radius: 12px;
          cursor: pointer;
          transition: background 0.2s;
          white-space: nowrap;
        }
        button:hover:not(:disabled) {
          background: #4f46e5;
        }
        button:disabled {
          background: #94a3b8;
          cursor: not-allowed;
        }
        .input-hint {
          margin-top: 8px;
          font-size: 14px;
          color: #64748b;
          text-align: center;
        }
      `}</style>
    </form>
  );
}
