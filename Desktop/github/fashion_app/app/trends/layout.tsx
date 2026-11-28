import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "週次トレンドレポート",
  description: "AIが分析した今週のファッショントレンド。旬のスタイル・おすすめアイテム・今週の注目ブランドを毎週月曜更新。",
  openGraph: {
    title: "週次トレンドレポート — STYLSCORE",
    description: "AIが分析した今週のファッショントレンド。毎週月曜更新。",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "週次トレンドレポート — STYLSCORE",
    description: "AIが分析した今週のファッショントレンド。",
  },
};

export default function TrendsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
