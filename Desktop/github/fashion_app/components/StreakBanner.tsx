"use client";

import { useEffect, useState } from "react";
import { useStreak } from "@/hooks/useStreak";

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

export default function StreakBanner() {
  const { getStreak } = useStreak();
  const [streak, setStreak] = useState<{ currentStreak: number; isActive: boolean; lastScoredDate: string; totalScores: number } | null>(null);

  useEffect(() => {
    const s = getStreak();
    if (s.currentStreak > 0) setStreak(s);
  }, []);

  if (!streak || streak.currentStreak < 2) return null;

  const scoredToday = streak.lastScoredDate === todayStr();
  const inDanger = !scoredToday && streak.currentStreak >= 2;

  if (inDanger) {
    return (
      <div className="mx-4 mt-3 rounded-xl px-4 py-3 flex items-center justify-between"
        style={{ background: "linear-gradient(135deg,rgba(239,68,68,0.15),rgba(251,146,60,0.1))", border: "1px solid rgba(239,68,68,0.4)" }}>
        <div className="flex items-center gap-2">
          <span className="text-xl">⚠️</span>
          <div>
            <p className="text-sm font-black" style={{ color: "#ef4444" }}>
              ストリーク危機！
            </p>
            <p className="text-xs" style={{ color: "var(--muted)" }}>
              {streak.currentStreak}日連続を今日中に守ろう
            </p>
          </div>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-lg">🔥</span>
          <span className="text-xs font-black" style={{ color: "#ef4444" }}>{streak.currentStreak}日</span>
        </div>
      </div>
    );
  }

  const emoji = streak.currentStreak >= 7 ? "🔥🔥🔥" : streak.currentStreak >= 3 ? "🔥🔥" : "🔥";

  return (
    <div className="mx-4 mt-3 rounded-xl px-4 py-2.5 flex items-center justify-between"
      style={{ background: "linear-gradient(135deg,rgba(251,146,60,0.15),rgba(251,191,36,0.1))", border: "1px solid rgba(251,146,60,0.3)" }}>
      <div className="flex items-center gap-2">
        <span>{emoji}</span>
        <div>
          <span className="text-sm font-black" style={{ color: "#fb923c" }}>{streak.currentStreak}日連続</span>
          <span className="text-xs ml-1" style={{ color: "var(--muted)" }}>コーデチェック中！</span>
        </div>
      </div>
      <span className="text-xs" style={{ color: "var(--muted)" }}>計{streak.totalScores}回採点</span>
    </div>
  );
}
