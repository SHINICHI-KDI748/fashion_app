"use client";

const KEY = "stylscore_achievements";

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt?: string;
}

const ALL_ACHIEVEMENTS: Achievement[] = [
  { id: "first_score", icon: "🌟", title: "はじめての採点", description: "初めてコーデを採点した" },
  { id: "score_5", icon: "🎯", title: "センスの探求者", description: "5回採点した" },
  { id: "score_20", icon: "💪", title: "ファッションマニア", description: "20回採点した" },
  { id: "score_50", icon: "🏆", title: "スタイリスト候補", description: "50回採点した" },
  { id: "streak_3", icon: "🔥", title: "3日連続", description: "3日連続で採点した" },
  { id: "streak_7", icon: "🔥🔥", title: "1週間継続", description: "7日連続で採点した" },
  { id: "streak_30", icon: "👑", title: "スタイルの達人", description: "30日連続で採点した" },
  { id: "grade_s", icon: "💎", title: "Sランク達成！", description: "90点以上のスコアを獲得" },
  { id: "grade_a", icon: "⭐", title: "Aランク達成！", description: "80点以上のスコアを獲得" },
];

function getSaved(): Record<string, string> {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function useAchievements() {
  function getUnlocked(): Achievement[] {
    const saved = getSaved();
    return ALL_ACHIEVEMENTS.filter((a) => saved[a.id]).map((a) => ({ ...a, unlockedAt: saved[a.id] }));
  }

  function checkAndUnlock(params: {
    totalScores: number;
    currentStreak: number;
    overallScore?: number;
  }): Achievement[] {
    const saved = getSaved();
    const newly: Achievement[] = [];
    const now = new Date().toISOString();

    const checks: Array<[string, boolean]> = [
      ["first_score", params.totalScores >= 1],
      ["score_5", params.totalScores >= 5],
      ["score_20", params.totalScores >= 20],
      ["score_50", params.totalScores >= 50],
      ["streak_3", params.currentStreak >= 3],
      ["streak_7", params.currentStreak >= 7],
      ["streak_30", params.currentStreak >= 30],
      ["grade_s", (params.overallScore ?? 0) >= 90],
      ["grade_a", (params.overallScore ?? 0) >= 80],
    ];

    for (const [id, met] of checks) {
      if (met && !saved[id]) {
        saved[id] = now;
        const achievement = ALL_ACHIEVEMENTS.find((a) => a.id === id);
        if (achievement) newly.push({ ...achievement, unlockedAt: now });
      }
    }

    if (newly.length > 0) {
      try {
        localStorage.setItem(KEY, JSON.stringify(saved));
      } catch {}
    }

    return newly;
  }

  return { getUnlocked, checkAndUnlock, all: ALL_ACHIEVEMENTS };
}
