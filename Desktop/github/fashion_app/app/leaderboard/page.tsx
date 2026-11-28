import { createClient } from "@/lib/supabase/server";
import type { Metadata } from "next";
import type { FashionAnalysis } from "@/types/fashion";
import Link from "next/link";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ランキング",
  description: "STYLSCOREのファッションランキング。最高スコアのコーデを確認しよう。",
};


function gradeInfo(score: number) {
  if (score >= 90) return { label: "S", color: "#fbbf24" };
  if (score >= 80) return { label: "A", color: "#e879f9" };
  if (score >= 70) return { label: "B", color: "#7c3aed" };
  if (score >= 60) return { label: "C", color: "#3b82f6" };
  return { label: "D", color: "#6b7280" };
}

function medal(rank: number) {
  if (rank === 1) return "🥇";
  if (rank === 2) return "🥈";
  if (rank === 3) return "🥉";
  return `${rank}`;
}

export default async function LeaderboardPage() {
  // Fallback: if Supabase isn't configured, show placeholder
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
  const isConfigured = url.startsWith("https://") && url.includes(".supabase.co") &&
    !url.includes("your_supabase") && !url.includes("your-project") &&
    (key.startsWith("eyJ") || key.startsWith("sb_publishable_") || key.startsWith("sb_secret_")) && key.length >= 20;
  if (!isConfigured) {
    return <PlaceholderLeaderboard />;
  }

  let scores: any[] = [];
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("leaderboard").select("*").limit(50);
    scores = data ?? [];
  } catch {
    return <PlaceholderLeaderboard />;
  }

  return (
    <main className="min-h-dvh" style={{ background: "var(--background)" }}>
      <header className="sticky top-0 z-40 flex items-center justify-between px-4 py-3"
        style={{ background: "rgba(10,10,10,0.9)", backdropFilter: "blur(12px)", borderBottom: "1px solid var(--card-border)" }}>
        <Link href="/" className="font-black tracking-widest text-lg"
          style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          STYLSCORE
        </Link>
        <span className="text-sm font-bold" style={{ color: "var(--muted)" }}>🏆 ランキング</span>
      </header>

      <div className="max-w-lg mx-auto px-4 py-6 flex flex-col gap-3">
        <h1 className="text-xl font-black mb-2">トップコーデランキング</h1>

        {!scores || scores.length === 0 ? (
          <p style={{ color: "var(--muted)" }}>まだランキングがありません。</p>
        ) : (
          scores.map((entry: any, i: number) => {
            const { label, color } = gradeInfo(entry.overall_score);
            const keywords = Array.isArray(entry.style_keywords) ? entry.style_keywords : [];
            return (
              <Link
                key={entry.id}
                href={`/share/${entry.share_id}`}
                className="block rounded-xl p-4"
                style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}
              >
                <div className="flex items-center gap-4">
                  <span className="text-2xl w-10 text-center flex-shrink-0">{medal(i + 1)}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-2 mb-1">
                      <span className="font-black text-xl" style={{ color }}>{label}</span>
                      <span className="font-bold text-lg">{entry.overall_score}</span>
                      <span className="text-xs" style={{ color: "var(--muted)" }}>/ 100</span>
                      {entry.username && (
                        <span className="text-xs ml-auto" style={{ color: "var(--muted)" }}>@{entry.username}</span>
                      )}
                    </div>
                    <div className="flex gap-1 flex-wrap">
                      {keywords.slice(0, 3).map((kw: string) => (
                        <span key={kw} className="text-xs px-1.5 py-0.5 rounded-full"
                          style={{ background: "rgba(232,121,249,0.15)", color: "#e879f9" }}>
                          {kw}
                        </span>
                      ))}
                    </div>
                    {entry.comment && (
                      <p className="text-xs mt-1 truncate" style={{ color: "var(--muted)" }}>{entry.comment}</p>
                    )}
                  </div>
                </div>
              </Link>
            );
          })
        )}

        <Link href="/"
          className="mt-4 block w-full py-4 rounded-xl font-bold text-center text-white"
          style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)" }}>
          自分のコーデを採点してランクイン →
        </Link>
      </div>
    </main>
  );
}

function PlaceholderLeaderboard() {
  const demo = [
    { rank: 1, grade: "S", score: 94, keywords: ["ミニマル", "モノトーン", "エディトリアル"] },
    { rank: 2, grade: "A", score: 87, keywords: ["Y2K", "ストリート", "レイヤード"] },
    { rank: 3, grade: "A", score: 83, keywords: ["フレンチカジュアル", "ニュートラル", "エフォートレス"] },
    { rank: 4, grade: "B", score: 76, keywords: ["クリーンフィット", "スポーティ", "モダン"] },
    { rank: 5, grade: "B", score: 72, keywords: ["ヴィンテージ", "アースカラー", "ボヘミアン"] },
  ];

  return (
    <main className="min-h-dvh" style={{ background: "var(--background)" }}>
      <header className="sticky top-0 z-40 flex items-center justify-between px-4 py-3"
        style={{ background: "rgba(10,10,10,0.9)", backdropFilter: "blur(12px)", borderBottom: "1px solid var(--card-border)" }}>
        <Link href="/" className="font-black tracking-widest text-lg"
          style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          STYLSCORE
        </Link>
        <span className="text-sm font-bold" style={{ color: "var(--muted)" }}>🏆 ランキング</span>
      </header>
      <div className="max-w-lg mx-auto px-4 py-6 flex flex-col gap-3">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-xl font-black">トップコーデランキング</h1>
          <span className="text-xs px-2 py-1 rounded-full" style={{ background: "rgba(232,121,249,0.15)", color: "#e879f9" }}>デモ</span>
        </div>
        <p className="text-xs mb-4" style={{ color: "var(--muted)" }}>
          Supabaseを設定すると実際のランキングが表示されます
        </p>
        {demo.map((item) => {
          const { label, color } = gradeInfo(item.score);
          return (
            <div key={item.rank} className="rounded-xl p-4" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
              <div className="flex items-center gap-4">
                <span className="text-2xl w-10 text-center flex-shrink-0">{medal(item.rank)}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="font-black text-xl" style={{ color }}>{label}</span>
                    <span className="font-bold text-lg">{item.score}</span>
                    <span className="text-xs" style={{ color: "var(--muted)" }}>/ 100</span>
                  </div>
                  <div className="flex gap-1 flex-wrap">
                    {item.keywords.map((kw) => (
                      <span key={kw} className="text-xs px-1.5 py-0.5 rounded-full"
                        style={{ background: "rgba(232,121,249,0.15)", color: "#e879f9" }}>{kw}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        <Link href="/"
          className="mt-4 block w-full py-4 rounded-xl font-bold text-center text-white"
          style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)" }}>
          自分のコーデを採点してランクイン →
        </Link>
      </div>
    </main>
  );
}
