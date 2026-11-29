"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import type { FashionAnalysis } from "@/types/fashion";

interface ScoreEntry {
  id: string;
  date: string;
  score: number;
  rank: string;
  imageData?: string;
  categories?: Record<string, number>;
}

function toRank(score: number): string {
  if (score >= 90) return "S";
  if (score >= 80) return "A";
  if (score >= 70) return "B";
  if (score >= 60) return "C";
  return "D";
}

function getRankColor(rank: string) {
  const map: Record<string, string> = {
    S: "#f59e0b", A: "#10b981", B: "#3b82f6", C: "#8b5cf6", D: "#6b7280",
  };
  return map[rank] || "#6b7280";
}

function getScoreBg(score: number) {
  if (score >= 90) return "rgba(245,158,11,0.15)";
  if (score >= 80) return "rgba(16,185,129,0.15)";
  if (score >= 70) return "rgba(59,130,246,0.15)";
  if (score >= 60) return "rgba(139,92,246,0.15)";
  return "rgba(107,114,128,0.1)";
}

function normalizeEntry(raw: Record<string, unknown>): ScoreEntry {
  // Support both old format {score, rank, imageData} and new {image, analysis}
  if (typeof raw.score === "number") {
    return raw as unknown as ScoreEntry;
  }
  const analysis = raw.analysis as FashionAnalysis | undefined;
  const score = analysis?.overallScore ?? 0;
  const cats: Record<string, number> = {};
  analysis?.categories?.forEach((c) => { cats[c.name] = c.score; });
  return {
    id: raw.id as string,
    date: raw.date as string,
    score,
    rank: toRank(score),
    imageData: (raw.image as string | undefined) ?? (raw.imageData as string | undefined),
    categories: cats,
  };
}

export default function CalendarPage() {
  const [history, setHistory] = useState<ScoreEntry[]>([]);
  const [viewMonth, setViewMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [selected, setSelected] = useState<ScoreEntry | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("stylscore_history");
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, unknown>[];
        setHistory(parsed.map(normalizeEntry));
      }
    } catch {}
  }, []);

  const { year, month } = viewMonth;
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const byDate: Record<string, ScoreEntry[]> = {};
  history.forEach((e) => {
    const d = e.date?.slice(0, 10);
    if (d) {
      if (!byDate[d]) byDate[d] = [];
      byDate[d].push(e);
    }
  });

  const monthName = new Date(year, month).toLocaleDateString("ja-JP", { year: "numeric", month: "long" });
  const totalDays = Object.keys(byDate).filter((d) => d.startsWith(`${year}-${String(month + 1).padStart(2, "0")}`)).length;
  const monthEntries = history.filter((e) => e.date?.startsWith(`${year}-${String(month + 1).padStart(2, "0")}`));
  const avgScore = monthEntries.length ? Math.round(monthEntries.reduce((s, e) => s + e.score, 0) / monthEntries.length) : 0;
  const bestEntry = monthEntries.reduce<ScoreEntry | null>((best, e) => (!best || e.score > best.score ? e : best), null);

  const prevMonth = () => setViewMonth((v) => {
    const d = new Date(v.year, v.month - 1);
    return { year: d.getFullYear(), month: d.getMonth() };
  });
  const nextMonth = () => setViewMonth((v) => {
    const d = new Date(v.year, v.month + 1);
    return { year: d.getFullYear(), month: d.getMonth() };
  });

  const todayStr = new Date().toISOString().slice(0, 10);

  return (
    <main className="min-h-dvh pb-24" style={{ background: "var(--background)" }}>
      <header className="sticky top-0 z-40 flex items-center justify-between px-4 py-3"
        style={{ background: "rgba(10,10,10,0.9)", backdropFilter: "blur(12px)", borderBottom: "1px solid var(--card-border)" }}>
        <Link href="/" className="text-sm" style={{ color: "var(--muted)" }}>← 戻る</Link>
        <span className="font-black tracking-widest text-sm"
          style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          コーデカレンダー
        </span>
        <div style={{ width: 40 }} />
      </header>

      {/* 月ナビ */}
      <div className="flex items-center justify-between px-4 py-4">
        <button onClick={prevMonth} className="p-2 rounded-full" style={{ background: "var(--card)", color: "var(--muted)" }}>‹</button>
        <span className="font-bold text-base">{monthName}</span>
        <button onClick={nextMonth} className="p-2 rounded-full" style={{ background: "var(--card)", color: "var(--muted)" }}>›</button>
      </div>

      {/* 月サマリー */}
      {monthEntries.length > 0 && (
        <div className="mx-4 mb-4 p-4 rounded-2xl grid grid-cols-3 gap-3"
          style={{ background: "var(--card)", border: "1px solid var(--card-border)" }}>
          <div className="text-center">
            <div className="text-2xl font-black" style={{ color: "#e879f9" }}>{totalDays}</div>
            <div className="text-xs mt-1" style={{ color: "var(--muted)" }}>採点日数</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-black" style={{ color: "#10b981" }}>{avgScore}</div>
            <div className="text-xs mt-1" style={{ color: "var(--muted)" }}>平均スコア</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-black" style={{ color: "#f59e0b" }}>{bestEntry?.score ?? "-"}</div>
            <div className="text-xs mt-1" style={{ color: "var(--muted)" }}>最高スコア</div>
          </div>
        </div>
      )}

      {/* カレンダーグリッド */}
      <div className="px-4">
        {/* 曜日ヘッダー */}
        <div className="grid grid-cols-7 mb-1">
          {["日", "月", "火", "水", "木", "金", "土"].map((d, i) => (
            <div key={d} className="text-center text-xs py-1 font-medium"
              style={{ color: i === 0 ? "#f87171" : i === 6 ? "#93c5fd" : "var(--muted)" }}>
              {d}
            </div>
          ))}
        </div>

        {/* 日付セル */}
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: firstDay }).map((_, i) => <div key={`empty-${i}`} />)}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
            const entries = byDate[dateStr] || [];
            const best = entries.reduce<ScoreEntry | null>((b, e) => (!b || e.score > b.score ? e : b), null);
            const isToday = dateStr === todayStr;

            return (
              <button
                key={day}
                onClick={() => best && setSelected(best)}
                className="aspect-square rounded-xl flex flex-col items-center justify-center relative transition-transform"
                style={{
                  background: best ? getScoreBg(best.score) : "var(--card)",
                  border: isToday ? "2px solid #e879f9" : "1px solid var(--card-border)",
                  transform: best ? "scale(1)" : undefined,
                  cursor: best ? "pointer" : "default",
                }}
              >
                <span className="text-xs font-medium" style={{
                  color: isToday ? "#e879f9" : "var(--foreground)",
                  fontSize: "10px",
                }}>{day}</span>
                {best && (
                  <span className="font-black leading-none" style={{
                    color: getRankColor(best.rank),
                    fontSize: "11px",
                  }}>{best.score}</span>
                )}
                {entries.length > 1 && (
                  <span style={{ position: "absolute", top: 2, right: 2, fontSize: "7px", color: "var(--muted)" }}>
                    +{entries.length - 1}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ランク凡例 */}
      <div className="flex gap-3 justify-center mt-4 px-4 flex-wrap">
        {[{ label: "S 90+", color: "#f59e0b" }, { label: "A 80+", color: "#10b981" }, { label: "B 70+", color: "#3b82f6" }, { label: "C 60+", color: "#8b5cf6" }, { label: "D -59", color: "#6b7280" }].map((r) => (
          <div key={r.label} className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full" style={{ background: r.color }} />
            <span className="text-xs" style={{ color: "var(--muted)" }}>{r.label}</span>
          </div>
        ))}
      </div>

      {/* 採点記録なしの場合 */}
      {history.length === 0 && (
        <div className="text-center px-4 py-16">
          <div className="text-5xl mb-4">📅</div>
          <div className="font-bold mb-2">まだ採点記録がありません</div>
          <div className="text-sm mb-6" style={{ color: "var(--muted)" }}>コーデを採点するとカレンダーに記録されます</div>
          <Link href="/" className="inline-block px-6 py-3 rounded-full font-bold text-sm"
            style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)", color: "#fff" }}>
            今すぐ採点する
          </Link>
        </div>
      )}

      {/* 詳細モーダル */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-4"
          style={{ background: "rgba(0,0,0,0.7)" }}
          onClick={() => setSelected(null)}>
          <div className="w-full max-w-sm rounded-3xl p-5 pb-8"
            style={{ background: "var(--card)", border: "1px solid var(--card-border)" }}
            onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-start mb-4">
              <div>
                <div className="text-sm mb-1" style={{ color: "var(--muted)" }}>{selected.date?.slice(0, 10)}</div>
                <div className="text-4xl font-black" style={{ color: getRankColor(selected.rank) }}>
                  {selected.score}<span className="text-lg">点</span>
                </div>
                <div className="text-sm font-bold mt-1" style={{ color: getRankColor(selected.rank) }}>
                  {selected.rank}ランク
                </div>
              </div>
              {selected.imageData && (
                <img src={selected.imageData} alt="" className="w-20 h-20 object-cover rounded-xl" />
              )}
            </div>
            {selected.categories && (
              <div className="space-y-2">
                {Object.entries(selected.categories).map(([k, v]) => (
                  <div key={k} className="flex items-center gap-2">
                    <span className="text-xs w-16 shrink-0" style={{ color: "var(--muted)" }}>{k}</span>
                    <div className="flex-1 h-2 rounded-full" style={{ background: "var(--muted-bg, rgba(255,255,255,0.1))" }}>
                      <div className="h-2 rounded-full" style={{ width: `${v}%`, background: getRankColor(selected.rank) }} />
                    </div>
                    <span className="text-xs font-bold w-8 text-right">{v}</span>
                  </div>
                ))}
              </div>
            )}
            <button onClick={() => setSelected(null)}
              className="w-full mt-5 py-3 rounded-2xl text-sm font-bold"
              style={{ background: "var(--muted-bg, rgba(255,255,255,0.08))", color: "var(--muted)" }}>
              閉じる
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
