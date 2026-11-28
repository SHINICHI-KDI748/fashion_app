import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "顔タイプ診断 — STYLSCORE",
  description: "AIがあなたの顔タイプを分析。あなたに似合う服・色・スタイルを提案します。",
};

export default function FaceLayout({ children }: { children: React.ReactNode }) {
  return children;
}
