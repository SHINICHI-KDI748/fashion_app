"use client";

const KEY = "stylscore_streak";

interface StreakData {
  currentStreak: number;
  longestStreak: number;
  lastScoredDate: string;
  totalScores: number;
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function yesterdayStr() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

export function useStreak() {
  function getData(): StreakData {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return { currentStreak: 0, longestStreak: 0, lastScoredDate: "", totalScores: 0 };
      return JSON.parse(raw) as StreakData;
    } catch {
      return { currentStreak: 0, longestStreak: 0, lastScoredDate: "", totalScores: 0 };
    }
  }

  function recordScore(): void {
    const data = getData();
    const today = todayStr();
    if (data.lastScoredDate === today) {
      // Already scored today — just increment total
      try {
        localStorage.setItem(KEY, JSON.stringify({ ...data, totalScores: data.totalScores + 1 }));
      } catch {}
      return;
    }

    const newStreak = data.lastScoredDate === yesterdayStr()
      ? data.currentStreak + 1
      : 1;

    const updated: StreakData = {
      currentStreak: newStreak,
      longestStreak: Math.max(data.longestStreak, newStreak),
      lastScoredDate: today,
      totalScores: data.totalScores + 1,
    };
    try {
      localStorage.setItem(KEY, JSON.stringify(updated));
    } catch {}
  }

  function getStreak(): StreakData & { isActive: boolean } {
    const data = getData();
    const isActive = data.lastScoredDate === todayStr() || data.lastScoredDate === yesterdayStr();
    return { ...data, isActive };
  }

  return { recordScore, getStreak };
}
