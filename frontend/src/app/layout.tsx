import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LearnOS — Explainable AI Learning Platform",
  description: "Every prediction decomposed, narrated, and actionable. LearnOS is a self-interpreting AI learning platform.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
