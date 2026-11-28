import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "コーデ比較",
  description: "2枚のコーデ写真をAIが並べて採点・比較。Before/Afterでスタイルの改善を数値で確認。どちらが高得点か一目瞭然。",
  openGraph: {
    title: "コーデ比較 — STYLSCORE",
    description: "2枚のコーデをAIが採点・比較。Before/Afterでスタイルの改善を確認。",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "コーデ比較 — STYLSCORE",
    description: "2枚のコーデをAIが採点・比較。",
  },
};

export default function CompareLayout({ children }: { children: React.ReactNode }) {
  return children;
}
