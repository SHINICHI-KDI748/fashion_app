import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AIスタイリスト相談",
  description: "AIスタイリストにコーデの悩みを直接相談。今日のコーデ提案からブランド情報まで、Z世代スタイリストが丁寧にアドバイス。無料5回/日。",
  openGraph: {
    title: "AIスタイリスト相談 — STYLSCORE",
    description: "AIスタイリストにコーデの悩みを直接相談。Z世代スタイリストが丁寧にアドバイス。",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "AIスタイリスト相談 — STYLSCORE",
    description: "AIスタイリストにコーデの悩みを相談しよう。",
  },
};

export default function ChatLayout({ children }: { children: React.ReactNode }) {
  return children;
}
