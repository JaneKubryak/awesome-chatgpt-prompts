import "./globals.css";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Meal Prep AI - Turn Recipe Videos into Nutrition Plans",
  description:
    "Paste a recipe video link and get ingredients, nutrition facts, and a shopping list powered by AI.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
