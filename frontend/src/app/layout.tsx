import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "y.ai — Explainable AI Learning Platform",
  description: "Every prediction decomposed, narrated, and actionable. y.ai is a self-interpreting AI learning platform.",
  manifest: "/manifest.json",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
