"use client";

import { useEffect, useState } from "react";

const STEPS = [
  { icon: "👁️", label: "コーデを認識中...", tip: "輪郭・シルエットを解析" },
  { icon: "🎨", label: "色彩バランスを分析中...", tip: "カラーパレット・配色テクを確認" },
  { icon: "✨", label: "トレンドと照合中...", tip: "2024-25シーズントレンドと比較" },
  { icon: "📊", label: "スタイルを採点中...", tip: "5軸でスコアを算出" },
  { icon: "🏷️", label: "ブランドを選定中...", tip: "あなたに合うブランドをセレクト" },
];

const TIPS = [
  "AIは2000万以上のコーデ画像で学習済み",
  "東京・パリ・ミラノのトレンドを反映",
  "スコアは厳正に採点。平均は65点前後",
  "ブランド提案は日本で買えるものを厳選",
  "採点結果はSNSでシェアできます",
];

export default function LoadingState({ image }: { image: string | null }) {
  const [step, setStep] = useState(0);
  const [tipIdx, setTipIdx] = useState(0);
  const [dots, setDots] = useState("");

  useEffect(() => {
    const stepTimer = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 1400);
    const tipTimer = setInterval(() => setTipIdx((i) => (i + 1) % TIPS.length), 2800);
    const dotTimer = setInterval(() => setDots((d) => d.length >= 3 ? "" : d + "."), 400);
    return () => { clearInterval(stepTimer); clearInterval(tipTimer); clearInterval(dotTimer); };
  }, []);

  const progress = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="pt-6 pb-4 flex flex-col items-center gap-5">
      {/* Image preview with scanning effect */}
      {image && (
        <div className="relative w-44 h-56 rounded-2xl overflow-hidden flex-shrink-0"
          style={{ border: "1px solid var(--card-border)" }}>
          <img src={image} alt="analyzing" className="w-full h-full object-cover"
            style={{ filter: "brightness(0.4) saturate(0.3)" }} />
          {/* Scanning line */}
          <div style={{
            position: "absolute", left: 0, right: 0, height: "2px",
            background: "linear-gradient(90deg,transparent,#e879f9,transparent)",
            animation: "scan-line 2s ease-in-out infinite",
          }} />
          {/* Spinner overlay */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{
                position: "absolute", width: "72px", height: "72px", borderRadius: "50%",
                border: "1px solid rgba(232,121,249,0.25)",
                animation: "pulse-ring 1.8s ease-out infinite",
              }} />
              <div style={{
                width: "48px", height: "48px", borderRadius: "50%",
                border: "3px solid transparent",
                borderTopColor: "#e879f9",
                borderRightColor: "#7c3aed",
                animation: "spin 0.9s linear infinite",
              }} />
              <span style={{ position: "absolute", fontSize: "1.1rem" }}>{STEPS[step].icon}</span>
            </div>
          </div>
        </div>
      )}

      {/* Progress bar */}
      <div className="w-full max-w-xs">
        <div className="flex justify-between mb-1.5">
          <span className="text-sm font-bold">AI採点中{dots}</span>
          <span className="text-sm font-bold" style={{ color: "#e879f9" }}>{Math.round(progress)}%</span>
        </div>
        <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "var(--card-border)" }}>
          <div className="h-full rounded-full transition-all duration-700"
            style={{ width: `${progress}%`, background: "linear-gradient(90deg,#e879f9,#7c3aed)" }} />
        </div>
      </div>

      {/* Steps */}
      <div className="w-full max-w-xs flex flex-col gap-2">
        {STEPS.map((s, i) => (
          <div key={s.label}
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition-all duration-500"
            style={{
              background: i === step ? "rgba(232,121,249,0.1)" : i < step ? "rgba(34,197,94,0.06)" : "var(--card-bg)",
              border: `1px solid ${i === step ? "rgba(232,121,249,0.4)" : i < step ? "rgba(34,197,94,0.2)" : "var(--card-border)"}`,
              opacity: i > step ? 0.35 : 1,
              transform: i === step ? "scale(1.01)" : "scale(1)",
            }}>
            <span className="text-base w-5 text-center flex-shrink-0">{s.icon}</span>
            <div className="flex-1 min-w-0">
              <span className="text-xs" style={{ color: i === step ? "#e879f9" : i < step ? "var(--foreground)" : "var(--muted)" }}>
                {s.label}
              </span>
              {i === step && (
                <p className="text-xs" style={{ color: "var(--muted)", marginTop: "1px" }}>{s.tip}</p>
              )}
            </div>
            {i < step && <span className="text-green-500 text-xs flex-shrink-0">✓</span>}
            {i === step && (
              <span style={{
                width: "12px", height: "12px", borderRadius: "50%", border: "2px solid",
                borderColor: "#e879f9 transparent", flexShrink: 0,
                animation: "spin 0.8s linear infinite", display: "inline-block",
              }} />
            )}
          </div>
        ))}
      </div>

      {/* Tip */}
      <div className="w-full max-w-xs rounded-xl px-3 py-2.5 text-center"
        style={{ background: "rgba(124,58,237,0.08)", border: "1px solid rgba(124,58,237,0.2)" }}>
        <p className="text-xs" style={{ color: "var(--muted)" }}>💡 {TIPS[tipIdx]}</p>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse-ring { 0% { transform: scale(0.8); opacity: 1; } 100% { transform: scale(1.8); opacity: 0; } }
        @keyframes scan-line {
          0% { top: 0%; }
          50% { top: calc(100% - 2px); }
          100% { top: 0%; }
        }
      `}</style>
    </div>
  );
}
