"use client";

import { useEffect, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { FashionAnalysis } from "@/types/fashion";
import { useStreak } from "@/hooks/useStreak";
import { useAchievements } from "@/hooks/useAchievements";
import { useHistory } from "@/hooks/useHistory";
import ScoreHistoryChart from "@/components/ScoreHistoryChart";
import StyleProfileStats from "@/components/StyleProfileStats";

interface ScoreEntry {
  id: string;
  overall_score: number;
  analysis: FashionAnalysis;
  created_at: string;
  share_id: string;
  is_public: boolean;
}

import type { Achievement } from "@/hooks/useAchievements";

type StreakFn = ReturnType<typeof useStreak>["getStreak"];
type UnlockedFn = ReturnType<typeof useAchievements>["getUnlocked"];

function StreakAchievementsSection({ getStreak, getUnlocked }: { getStreak: StreakFn; getUnlocked: UnlockedFn }) {
  const streak = getStreak();
  const unlocked = getUnlocked();

  return (
    <>
      {streak.currentStreak > 0 && (
        <div className="rounded-xl p-4 flex items-center gap-4"
          style={{ background: "rgba(251,191,36,0.08)", border: "1px solid rgba(251,191,36,0.2)" }}>
          <span className="text-3xl">🔥</span>
          <div>
            <p className="font-black">{streak.currentStreak}日連続スコア中</p>
            <p className="text-xs" style={{ color: "var(--muted)" }}>
              最長 {streak.longestStreak}日 · 合計 {streak.totalScores}回
            </p>
          </div>
        </div>
      )}

      {unlocked.length > 0 && (
        <div>
          <h2 className="text-base font-black mb-3">🏅 実績</h2>
          <div className="grid grid-cols-3 gap-2">
            {unlocked.map((a) => (
              <div key={a.id} className="rounded-xl p-3 text-center"
                style={{ background: "var(--card-bg)", border: "1px solid rgba(232,121,249,0.2)" }}>
                <div className="text-2xl mb-1">{a.icon}</div>
                <p className="text-xs font-bold leading-tight">{a.title}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

function LocalScoreChart() {
  const { history } = useHistory();
  if (history.length < 2) return null;
  return (
    <div className="flex flex-col gap-3">
      <ScoreHistoryChart history={history} />
      <StyleProfileStats history={history} />
    </div>
  );
}

function CollectionSection() {
  const [col, setCol] = useState<Array<{ id: string; date: string; score: number; rank: string; imageData?: string }>>([]);
  useEffect(() => {
    try { setCol(JSON.parse(localStorage.getItem("stylscore_collection") || "[]")); } catch {}
  }, []);
  if (col.length === 0) return (
    <div className="rounded-xl p-6 text-center" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
      <div className="text-3xl mb-2">🤍</div>
      <p className="text-sm" style={{ color: "var(--muted)" }}>採点後にハートを押してコレクションに保存できます</p>
    </div>
  );
  return (
    <div className="grid grid-cols-3 gap-2">
      {col.map((item) => (
        <div key={item.id} className="relative rounded-xl overflow-hidden aspect-[3/4]"
          style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
          {item.imageData
            ? <img src={item.imageData} alt="" className="w-full h-full object-cover" />
            : <div className="w-full h-full flex items-center justify-center text-3xl">👗</div>}
          <div className="absolute bottom-0 left-0 right-0 p-1 text-center"
            style={{ background: "rgba(0,0,0,0.6)" }}>
            <span className="text-xs font-black text-white">{item.score}点</span>
          </div>
        </div>
      ))}
    </div>
  );
}

const RANK_COLOR: Record<string, string> = {
  S: "#f59e0b", A: "#10b981", B: "#3b82f6", C: "#8b5cf6", D: "#6b7280",
};

function OutfitLogSection() {
  const { history } = useHistory();
  if (history.length === 0) return (
    <div className="rounded-xl p-6 text-center" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
      <div className="text-3xl mb-2">📋</div>
      <p className="text-sm" style={{ color: "var(--muted)" }}>コーデを採点するとログが記録されます</p>
    </div>
  );

  const sorted = [...history].sort((a, b) => b.analysis.overallScore - a.analysis.overallScore);
  const best = sorted.slice(0, 3);
  const recent = history.slice(0, 7);

  return (
    <div className="flex flex-col gap-4">
      {/* ベストコーデ */}
      <div>
        <p className="text-xs font-bold mb-2 tracking-wider" style={{ color: "var(--muted)" }}>🏆 ベストコーデ TOP3</p>
        <div className="grid grid-cols-3 gap-2">
          {best.map((entry, i) => {
            const score = entry.analysis.overallScore;
            const rank = score >= 90 ? "S" : score >= 80 ? "A" : score >= 70 ? "B" : score >= 60 ? "C" : "D";
            return (
              <div key={entry.id} className="relative rounded-xl overflow-hidden aspect-[3/4]"
                style={{ background: "var(--card-bg)", border: `1px solid ${RANK_COLOR[rank]}40` }}>
                {entry.image
                  ? <img src={entry.image} alt="" className="w-full h-full object-cover" />
                  : <div className="w-full h-full flex items-center justify-center text-3xl">👗</div>}
                <div className="absolute top-1 left-1 w-5 h-5 rounded-full flex items-center justify-center text-xs font-black"
                  style={{ background: i === 0 ? "#f59e0b" : i === 1 ? "#9ca3af" : "#cd7c2f", color: "#000" }}>
                  {i + 1}
                </div>
                <div className="absolute bottom-0 left-0 right-0 px-1.5 py-1"
                  style={{ background: "rgba(0,0,0,0.75)" }}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black" style={{ color: RANK_COLOR[rank] }}>{rank}</span>
                    <span className="text-xs font-black text-white">{score}点</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 直近のログ */}
      <div>
        <p className="text-xs font-bold mb-2 tracking-wider" style={{ color: "var(--muted)" }}>📅 最近のコーデ</p>
        <div className="flex flex-col gap-2">
          {recent.map((entry) => {
            const score = entry.analysis.overallScore;
            const rank = score >= 90 ? "S" : score >= 80 ? "A" : score >= 70 ? "B" : score >= 60 ? "C" : "D";
            const keywords = entry.analysis.styleKeywords?.slice(0, 2) ?? [];
            return (
              <div key={entry.id} className="flex items-center gap-3 rounded-xl p-3"
                style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
                <div className="w-12 h-14 rounded-lg overflow-hidden shrink-0"
                  style={{ background: "rgba(255,255,255,0.05)" }}>
                  {entry.image
                    ? <img src={entry.image} alt="" className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center text-xl">👗</div>}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-sm font-black" style={{ color: RANK_COLOR[rank] }}>{rank}</span>
                    <span className="text-sm font-bold">{score}点</span>
                    <span className="text-xs" style={{ color: "var(--muted)" }}>{entry.date.slice(0,10)}</span>
                  </div>
                  {keywords.length > 0 && (
                    <div className="flex gap-1 flex-wrap">
                      {keywords.map((kw) => (
                        <span key={kw} className="text-xs px-1.5 py-0.5 rounded-full"
                          style={{ background: "rgba(232,121,249,0.1)", color: "#e879f9", border: "1px solid rgba(232,121,249,0.2)" }}>
                          {kw}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function LocalProfile({ getStreak, getUnlocked }: { getStreak: StreakFn; getUnlocked: UnlockedFn }) {
  const streak = getStreak();
  const unlocked = getUnlocked();
  const [profileTab, setProfileTab] = useState<"stats" | "log" | "collection">("stats");
  return (
    <main className="min-h-dvh pb-24" style={{ background: "var(--background)" }}>
      <header className="sticky top-0 z-40 flex items-center px-4 py-3"
        style={{ background: "rgba(10,10,10,0.9)", backdropFilter: "blur(12px)", borderBottom: "1px solid var(--card-border)" }}>
        <Link href="/" className="font-black tracking-widest text-lg"
          style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          STYLSCORE
        </Link>
      </header>
      <div className="max-w-lg mx-auto px-4 py-6 flex flex-col gap-5">
        <div className="rounded-2xl p-5" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full flex items-center justify-center text-2xl"
              style={{ background: "linear-gradient(135deg,rgba(232,121,249,0.2),rgba(124,58,237,0.2))", border: "2px solid rgba(232,121,249,0.3)" }}>
              🎭
            </div>
            <div>
              <p className="font-bold">ゲストユーザー</p>
              <p className="text-xs" style={{ color: "var(--muted)" }}>ログインして採点を保存する</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl p-4 text-center" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
            <p className="font-black text-2xl">{streak.totalScores}</p>
            <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>合計採点数</p>
          </div>
          <div className="rounded-xl p-4 text-center" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
            <p className="font-black text-2xl" style={{ color: "#fbbf24" }}>{streak.longestStreak}</p>
            <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>最長ストリーク</p>
          </div>
        </div>

        <StreakAchievementsSection getStreak={getStreak} getUnlocked={getUnlocked} />

        {/* タブ切り替え */}
        <div className="flex rounded-xl overflow-hidden" style={{ border: "1px solid var(--card-border)" }}>
          {(["stats", "log", "collection"] as const).map((t) => (
            <button key={t} onClick={() => setProfileTab(t)}
              className="flex-1 py-2.5 text-xs font-bold transition-colors"
              style={{ background: profileTab === t ? "linear-gradient(135deg,rgba(232,121,249,0.2),rgba(124,58,237,0.2))" : "var(--card-bg)", color: profileTab === t ? "#e879f9" : "var(--muted)" }}>
              {t === "stats" ? "📊 スタッツ" : t === "log" ? "📋 コーデログ" : "❤️ コレクション"}
            </button>
          ))}
        </div>

        {profileTab === "stats" ? <LocalScoreChart /> : profileTab === "log" ? <OutfitLogSection /> : <CollectionSection />}

        <Link href="/auth/login" className="block w-full py-4 rounded-xl font-bold text-center text-white"
          style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)" }}>
          ログインして記録を保存する
        </Link>
        <Link href="/premium" className="block w-full py-3 rounded-xl font-bold text-center text-sm"
          style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)", color: "#e879f9" }}>
          💎 Premiumにアップグレード
        </Link>
      </div>
    </main>
  );
}

function gradeInfo(score: number) {
  if (score >= 90) return { label: "S", color: "#fbbf24" };
  if (score >= 80) return { label: "A", color: "#e879f9" };
  if (score >= 70) return { label: "B", color: "#7c3aed" };
  if (score >= 60) return { label: "C", color: "#3b82f6" };
  return { label: "D", color: "#6b7280" };
}

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<{ id: string; email: string } | null>(null);
  const [scores, setScores] = useState<ScoreEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [avgScore, setAvgScore] = useState(0);
  const { getStreak } = useStreak();
  const { getUnlocked } = useAchievements();

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
  const isConfigured = url.startsWith("https://") && url.includes(".supabase.co") &&
    !url.includes("your_supabase") && !url.includes("your-project") &&
    (key.startsWith("eyJ") || key.startsWith("sb_publishable_") || key.startsWith("sb_secret_")) && key.length >= 20;

  useEffect(() => {
    if (!isConfigured) { setLoading(false); return; }

    const supabase = createBrowserClient(url, key);

    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) { router.push("/auth/login"); return; }
      setUser({ id: user.id, email: user.email! });

      supabase
        .from("scores")
        .select("id, overall_score, analysis, created_at, share_id, is_public")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(50)
        .then(({ data }) => {
          const entries = (data ?? []) as ScoreEntry[];
          setScores(entries);
          if (entries.length > 0) {
            setAvgScore(Math.round(entries.reduce((s, e) => s + e.overall_score, 0) / entries.length));
          }
          setLoading(false);
        });
    });
  }, [isConfigured, router]);

  async function handleSignOut() {
    const supabase = createBrowserClient(url, key);
    await supabase.auth.signOut();
    router.push("/");
  }

  if (!isConfigured) {
    return <LocalProfile getStreak={getStreak} getUnlocked={getUnlocked} />;
  }

  if (loading) {
    return (
      <main className="min-h-dvh flex items-center justify-center" style={{ background: "var(--background)" }}>
        <div className="text-center">
          <div className="text-4xl mb-3 animate-spin">⚙️</div>
          <p style={{ color: "var(--muted)" }}>読み込み中...</p>
        </div>
      </main>
    );
  }

  const best = scores.reduce((b, s) => s.overall_score > (b?.overall_score ?? 0) ? s : b, scores[0]);
  const { label: bestLabel, color: bestColor } = best ? gradeInfo(best.overall_score) : { label: "—", color: "#888" };

  return (
    <main className="min-h-dvh pb-24" style={{ background: "var(--background)" }}>
      <header className="sticky top-0 z-40 flex items-center justify-between px-4 py-3"
        style={{ background: "rgba(10,10,10,0.9)", backdropFilter: "blur(12px)", borderBottom: "1px solid var(--card-border)" }}>
        <Link href="/" className="font-black tracking-widest text-lg"
          style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          STYLSCORE
        </Link>
        <button onClick={handleSignOut} className="text-xs px-3 py-1.5 rounded-lg"
          style={{ color: "var(--muted)", border: "1px solid var(--card-border)" }}>
          ログアウト
        </button>
      </header>

      <div className="max-w-lg mx-auto px-4 py-6 flex flex-col gap-4">
        {/* User info */}
        <div className="rounded-2xl p-5" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full flex items-center justify-center text-2xl"
              style={{ background: "linear-gradient(135deg,rgba(232,121,249,0.2),rgba(124,58,237,0.2))", border: "2px solid rgba(232,121,249,0.3)" }}>
              👤
            </div>
            <div>
              <p className="font-bold">{user?.email?.split("@")[0]}</p>
              <p className="text-xs" style={{ color: "var(--muted)" }}>{user?.email}</p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "採点数", value: scores.length.toString() },
            { label: "平均スコア", value: scores.length ? avgScore.toString() : "—" },
            { label: "最高ランク", value: bestLabel, color: bestColor },
          ].map(({ label, value, color }) => (
            <div key={label} className="rounded-xl p-4 text-center"
              style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
              <p className="font-black text-2xl" style={{ color: color ?? "white" }}>{value}</p>
              <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>{label}</p>
            </div>
          ))}
        </div>

        {/* Streak & Achievements */}
        <StreakAchievementsSection getStreak={getStreak} getUnlocked={getUnlocked} />

        {/* Score history */}
        <h2 className="text-base font-black mt-2">採点履歴</h2>
        {scores.length === 0 ? (
          <div className="rounded-xl p-8 text-center" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
            <p className="text-3xl mb-3">📸</p>
            <p className="font-bold mb-1">まだ採点がありません</p>
            <p className="text-sm mb-4" style={{ color: "var(--muted)" }}>コーデを採点してみましょう</p>
            <Link href="/" className="inline-block py-2 px-5 rounded-xl font-bold text-sm text-white"
              style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)" }}>
              採点する →
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {scores.map((entry) => {
              const { label, color } = gradeInfo(entry.overall_score);
              const kws = entry.analysis?.styleKeywords?.slice(0, 2) ?? [];
              const date = new Date(entry.created_at).toLocaleDateString("ja-JP", { month: "numeric", day: "numeric" });
              return (
                <Link key={entry.id} href={entry.is_public ? `/share/${entry.share_id}` : "#"}
                  className="block rounded-xl p-4"
                  style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
                  <div className="flex items-center gap-4">
                    <div className="text-center w-12 flex-shrink-0">
                      <span className="font-black text-2xl" style={{ color }}>{label}</span>
                      <p className="text-xs font-bold">{entry.overall_score}</p>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex gap-1 flex-wrap mb-1">
                        {kws.map((kw) => (
                          <span key={kw} className="text-xs px-2 py-0.5 rounded-full"
                            style={{ background: "rgba(232,121,249,0.15)", color: "#e879f9" }}>{kw}</span>
                        ))}
                      </div>
                      <p className="text-xs truncate" style={{ color: "var(--muted)" }}>
                        {entry.analysis?.overallComment}
                      </p>
                    </div>
                    <span className="text-xs flex-shrink-0" style={{ color: "var(--muted)" }}>{date}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        <Link href="/premium"
          className="mt-2 block w-full py-4 rounded-xl font-bold text-center text-white"
          style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)" }}>
          💎 Premiumにアップグレード
        </Link>
      </div>
    </main>
  );
}
