"use client";

import { useState, useEffect } from "react";

const ONBOARDING_KEY = "stylscore_onboarded";

const STEPS = [
  {
    emoji: "📸",
    title: "写真を撮るだけ",
    desc: "今日のコーデをカメラで撮影するか、ギャラリーから選ぶだけでOK。AIが瞬時に分析します。",
  },
  {
    emoji: "🎯",
    title: "5軸でスコアリング",
    desc: "バランス・色彩・トレンド・着こなし・TPOの5軸でプロ目線の採点。100点満点で診断！",
  },
  {
    emoji: "💎",
    title: "毎日スタイルアップ",
    desc: "AIのアドバイスとブランド提案で着実に上達。ストリークを維持してランキング上位を目指そう！",
  },
];

export default function OnboardingModal() {
  const [show, setShow] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    try {
      if (!localStorage.getItem(ONBOARDING_KEY)) setShow(true);
    } catch {}
  }, []);

  function finish() {
    try {
      localStorage.setItem(ONBOARDING_KEY, "1");
    } catch {}
    setShow(false);
  }

  if (!show) return null;

  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center px-4"
      style={{ background: "rgba(0,0,0,0.85)", backdropFilter: "blur(12px)" }}>
      <div className="w-full max-w-sm rounded-3xl overflow-hidden"
        style={{ background: "linear-gradient(180deg,#0f0f1a 0%,#0a0a14 100%)", border: "1px solid rgba(232,121,249,0.3)", boxShadow: "0 24px 64px rgba(0,0,0,0.6)" }}>

        {/* Progress dots */}
        <div className="flex justify-center gap-2 pt-5">
          {STEPS.map((_, i) => (
            <div key={i} className="rounded-full transition-all duration-300"
              style={{
                width: i === step ? "24px" : "8px",
                height: "8px",
                background: i === step ? "linear-gradient(90deg,#e879f9,#7c3aed)" : "rgba(255,255,255,0.15)",
              }} />
          ))}
        </div>

        {/* Content */}
        <div className="p-8 text-center" key={step}
          style={{ animation: "float-up 0.3s ease-out" }}>
          <div className="text-7xl mb-6">{current.emoji}</div>
          <h2 className="text-2xl font-black mb-3">{current.title}</h2>
          <p className="text-sm leading-relaxed" style={{ color: "var(--muted)" }}>{current.desc}</p>
        </div>

        {/* Actions */}
        <div className="px-6 pb-8 flex flex-col gap-3">
          <button
            onClick={() => isLast ? finish() : setStep(s => s + 1)}
            className="w-full py-4 rounded-xl font-black text-white text-lg"
            style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)" }}>
            {isLast ? "はじめる 🚀" : "次へ"}
          </button>
          <button onClick={finish} className="text-xs text-center"
            style={{ color: "var(--muted)" }}>
            スキップ
          </button>
        </div>
      </div>
    </div>
  );
}
