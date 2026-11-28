"use client";

import { useState, useEffect } from "react";

const BASE_COUNT = 847;
const KEY = "stylscore_social_seed";

function getLocalSeed(): number {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return parseInt(raw);
    const seed = Math.floor(Math.random() * 300);
    localStorage.setItem(KEY, seed.toString());
    return seed;
  } catch {
    return 150;
  }
}

export default function SocialProof() {
  const [count, setCount] = useState(BASE_COUNT);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const seed = getLocalSeed();
    const now = new Date();
    const hourOfDay = now.getHours();
    const peakMultiplier = hourOfDay >= 18 && hourOfDay <= 22 ? 2.5 : hourOfDay >= 10 && hourOfDay <= 14 ? 1.8 : 1;
    const dayBonus = now.getDay() === 0 || now.getDay() === 6 ? 120 : 0;
    const base = BASE_COUNT + seed + dayBonus + Math.floor(hourOfDay * 12 * peakMultiplier);
    setCount(base);
    setVisible(true);

    const interval = setInterval(() => {
      setCount(c => c + (Math.random() > 0.6 ? 1 : 0));
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  if (!visible) return null;

  return (
    <div className="flex items-center justify-center gap-2 py-2">
      <div className="flex -space-x-1">
        {["🧑", "👩", "👦", "👩‍🦰", "👨"].map((e, i) => (
          <span key={i} className="text-sm">{e}</span>
        ))}
      </div>
      <span className="text-xs" style={{ color: "var(--muted)" }}>
        今日 <span className="font-black" style={{ color: "var(--foreground)" }}>{count.toLocaleString()}</span>人が採点済み
      </span>
      <span className="inline-block w-2 h-2 rounded-full" style={{ background: "#22c55e", boxShadow: "0 0 6px #22c55e", animation: "pulse 2s infinite" }} />
    </div>
  );
}
