"use client";

import { useEffect, useState } from "react";
import type { Achievement } from "@/hooks/useAchievements";

interface Props {
  achievements: Achievement[];
  onDone: () => void;
}

export default function AchievementToast({ achievements, onDone }: Props) {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  const current = achievements[index];

  useEffect(() => {
    if (!current) { onDone(); return; }
    setVisible(true);
    const t = setTimeout(() => {
      setVisible(false);
      setTimeout(() => {
        if (index + 1 < achievements.length) setIndex(index + 1);
        else onDone();
      }, 400);
    }, 3000);
    return () => clearTimeout(t);
  }, [index, current]);

  if (!current) return null;

  return (
    <div
      style={{
        position: "fixed", top: "70px", left: "50%",
        transform: visible ? "translateX(-50%) translateY(0)" : "translateX(-50%) translateY(-10px)",
        zIndex: 100, maxWidth: "320px", width: "90%",
        transition: "opacity 0.4s, transform 0.4s",
        opacity: visible ? 1 : 0,
      }}
    >
      <div
        className="rounded-2xl px-4 py-3 flex items-center gap-3 shadow-lg"
        style={{ background: "rgba(20,10,30,0.95)", border: "1px solid rgba(232,121,249,0.5)", backdropFilter: "blur(16px)" }}
      >
        <span style={{ fontSize: "2rem", lineHeight: 1 }}>{current.icon}</span>
        <div>
          <p className="text-xs font-bold" style={{ color: "#e879f9" }}>🏅 実績解除！</p>
          <p className="font-black text-sm">{current.title}</p>
          <p className="text-xs" style={{ color: "var(--muted)" }}>{current.description}</p>
        </div>
      </div>
    </div>
  );
}
