import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "スタイル性格診断 — STYLSCORE",
  description: "10問の質問であなたのファッション性格を診断。あなたにぴったりのスタイルを提案します。",
};

export default function PersonalityLayout({ children }: { children: React.ReactNode }) {
  return children;
}
