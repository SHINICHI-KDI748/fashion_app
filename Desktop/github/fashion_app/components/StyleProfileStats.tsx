"use client";

import { useMemo } from "react";
import type { FashionAnalysis } from "@/types/fashion";

interface HistoryEntry {
  image: string;
  analysis: FashionAnalysis;
  timestamp?: number;
  date?: string;
}

interface Props {
  history: HistoryEntry[];
}

const CATEGORY_ORDER = ["バランス", "色彩", "トレンド感", "着こなし", "TPO適正"];

export default function StyleProfileStats({ history }: Props) {
  const stats = useMemo(() => {
    if (history.length === 0) return null;

    const totals: Record<string, number[]> = {};
    let totalOverall = 0;
    let bestScore = 0;

    history.forEach(h => {
      totalOverall += h.analysis.overallScore;
      bestScore = Math.max(bestScore, h.analysis.overallScore);
      h.analysis.categories.forEach(cat => {
        if (!totals[cat.name]) totals[cat.name] = [];
        totals[cat.name].push(cat.score);
      });
    });

    const categoryAvgs = Object.entries(totals).map(([name, scores]) => ({
      name,
      avg: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
    })).sort((a, b) => {
      const orderA = CATEGORY_ORDER.indexOf(a.name);
      const orderB = CATEGORY_ORDER.indexOf(b.name);
      return (orderA === -1 ? 99 : orderA) - (orderB === -1 ? 99 : orderB);
    });

    const sorted = [...categoryAvgs].sort((a, b) => b.avg - a.avg);
    const strength = sorted[0];
    const weakness = sorted[sorted.length - 1];

    return {
      avgOverall: Math.round(totalOverall / history.length),
      bestScore,
      totalScores: history.length,
      categoryAvgs,
      strength,
      weakness,
    };
  }, [history]);

  if (!stats || history.length < 1) return null;

  function barColor(score: number) {
    if (score >= 80) return "linear-gradient(90deg,#fbbf24,#f59e0b)";
    if (score >= 65) return "linear-gradient(90deg,#e879f9,#7c3aed)";
    return "linear-gradient(90deg,#3b82f6,#1d4ed8)";
  }

  return (
    <div className="rounded-2xl p-4 flex flex-col gap-4"
      style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
      <div className="flex items-center justify-between">
        <p className="font-black text-sm">スタイルプロフィール</p>
        <p className="text-xs" style={{ color: "var(--muted)" }}>{stats.totalScores}回の採点から</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { label: "平均スコア", value: stats.avgOverall, color: "#e879f9" },
          { label: "ベスト", value: stats.bestScore, color: "#fbbf24" },
          { label: "採点数", value: stats.totalScores, color: "#7c3aed" },
        ].map(s => (
          <div key={s.label} className="rounded-xl p-3 text-center"
            style={{ background: "rgba(255,255,255,0.03)", border: "1px solid var(--card-border)" }}>
            <p className="font-black text-lg" style={{ color: s.color }}>{s.value}</p>
            <p className="text-xs" style={{ color: "var(--muted)" }}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Category bars */}
      <div className="flex flex-col gap-2">
        {stats.categoryAvgs.map(cat => (
          <div key={cat.name} className="flex items-center gap-2">
            <span className="text-xs w-16 flex-shrink-0" style={{ color: "var(--muted)" }}>{cat.name}</span>
            <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: "var(--card-border)" }}>
              <div className="h-full rounded-full transition-all duration-700"
                style={{ width: `${cat.avg}%`, background: barColor(cat.avg) }} />
            </div>
            <span className="text-xs font-bold w-7 text-right">{cat.avg}</span>
          </div>
        ))}
      </div>

      {/* Strength / Weakness */}
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-xl p-3" style={{ background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.25)" }}>
          <p className="text-xs" style={{ color: "#22c55e" }}>💪 得意</p>
          <p className="font-black text-sm">{stats.strength.name}</p>
          <p className="text-xs" style={{ color: "var(--muted)" }}>avg {stats.strength.avg}pt</p>
        </div>
        <div className="rounded-xl p-3" style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)" }}>
          <p className="text-xs" style={{ color: "#ef4444" }}>📈 伸びしろ</p>
          <p className="font-black text-sm">{stats.weakness.name}</p>
          <p className="text-xs" style={{ color: "var(--muted)" }}>avg {stats.weakness.avg}pt</p>
        </div>
      </div>
    </div>
  );
}
