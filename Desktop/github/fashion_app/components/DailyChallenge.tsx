"use client";

import { useState, useEffect } from "react";

const KEY = "stylscore_daily_challenge";

const CHALLENGES = [
  { id: "monochrome", title: "モノトーンコーデ", desc: "白・黒・グレーでまとめたコーデを採点しよう", icon: "⚫" },
  { id: "colorful", title: "カラフルコーデ", desc: "3色以上使ったビビッドなコーデに挑戦", icon: "🌈" },
  { id: "streetwear", title: "ストリート系", desc: "スニーカー必須のストリートスタイルで勝負", icon: "🧢" },
  { id: "casual", title: "カジュアル最高点", desc: "普段着でどこまでスコアを上げられるか", icon: "👕" },
  { id: "minimal", title: "ミニマルスタイル", desc: "シンプルイズベスト。引き算のオシャレで高得点を", icon: "🤍" },
  { id: "trendy", title: "トレンドフルコーデ", desc: "今シーズンの流行りアイテムを取り入れて", icon: "✨" },
  { id: "formal", title: "オフィスカジュアル", desc: "仕事でも使えるスマートカジュアルを採点", icon: "👔" },
];

interface ChallengeData {
  challengeId: string;
  date: string;
  completed: boolean;
  score?: number;
}

function getTodayChallenge() {
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
  return CHALLENGES[dayOfYear % CHALLENGES.length];
}

function getProgress(): ChallengeData | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as ChallengeData;
    if (data.date !== new Date().toISOString().slice(0, 10)) return null;
    return data;
  } catch {
    return null;
  }
}

export function markChallengeComplete(score: number) {
  const today = getTodayChallenge();
  try {
    localStorage.setItem(KEY, JSON.stringify({
      challengeId: today.id,
      date: new Date().toISOString().slice(0, 10),
      completed: true,
      score,
    }));
  } catch {}
}

export default function DailyChallenge() {
  const [progress, setProgress] = useState<ChallengeData | null>(null);
  const [show, setShow] = useState(true);
  const challenge = getTodayChallenge();

  useEffect(() => {
    setProgress(getProgress());
  }, []);

  if (!show) return null;

  return (
    <div className="rounded-2xl p-4 flex items-center gap-3"
      style={{ background: progress?.completed ? "rgba(34,197,94,0.08)" : "rgba(232,121,249,0.06)", border: `1px solid ${progress?.completed ? "rgba(34,197,94,0.3)" : "rgba(232,121,249,0.25)"}` }}>
      <span className="text-3xl flex-shrink-0">{challenge.icon}</span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="text-xs font-bold px-1.5 py-0.5 rounded"
            style={{ background: "rgba(232,121,249,0.15)", color: "#e879f9", fontSize: "0.6rem" }}>
            TODAY&apos;S CHALLENGE
          </span>
          {progress?.completed && (
            <span className="text-xs font-bold" style={{ color: "#22c55e" }}>✓ クリア！ {progress.score}点</span>
          )}
        </div>
        <p className="font-black text-sm">{challenge.title}</p>
        <p className="text-xs" style={{ color: "var(--muted)" }}>{challenge.desc}</p>
      </div>
      {!progress?.completed && (
        <button onClick={() => setShow(false)} className="text-lg flex-shrink-0" style={{ color: "var(--muted)" }}>×</button>
      )}
    </div>
  );
}
