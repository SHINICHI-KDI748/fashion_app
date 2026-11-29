"use client";

import Link from "next/link";

interface Props {
  score: number;
  rank: "S" | "A";
  onDismiss: () => void;
  onShare?: () => void;
}

const RANK_STYLE: Record<string, { color: string; bg: string; label: string; emoji: string }> = {
  S: { color: "#f59e0b", bg: "rgba(245,158,11,0.12)", label: "神コーデ", emoji: "🏆" },
  A: { color: "#10b981", bg: "rgba(16,185,129,0.12)", label: "高評価", emoji: "✨" },
};

export default function HighScoreUpsell({ score, rank, onDismiss, onShare }: Props) {
  const style = RANK_STYLE[rank];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      style={{ background: "rgba(0,0,0,0.8)", backdropFilter: "blur(10px)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onDismiss(); }}
    >
      <div
        className="w-full max-w-lg rounded-t-3xl p-6 pb-10 flex flex-col gap-4"
        style={{ background: "#0a0a0f", border: `1px solid ${style.color}40`, borderBottom: "none" }}
      >
        <div className="w-10 h-1 rounded-full mx-auto" style={{ background: "rgba(255,255,255,0.15)" }} />

        {/* Header */}
        <div className="text-center">
          <div className="text-5xl mb-2">{style.emoji}</div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full mb-3"
            style={{ background: style.bg, border: `1px solid ${style.color}60` }}>
            <span className="font-black text-sm" style={{ color: style.color }}>{rank}ランク {score}点</span>
            <span className="text-xs" style={{ color: style.color }}>{style.label}達成！</span>
          </div>
          <h2 className="text-xl font-black mb-2">このコーデ、バズる可能性大</h2>
          <p className="text-sm" style={{ color: "var(--muted)" }}>
            Premiumで無制限採点 + インフルエンサー4人の採点基準で<br />
            さらに深く分析できます
          </p>
        </div>

        {/* Value props */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { icon: "∞", label: "無制限採点" },
            { icon: "👑", label: "インフルエンサー採点" },
            { icon: "☁️", label: "クラウド保存" },
          ].map((item) => (
            <div key={item.label} className="rounded-xl p-3 text-center"
              style={{ background: style.bg, border: `1px solid ${style.color}30` }}>
              <div className="text-2xl mb-1">{item.icon}</div>
              <p className="text-xs font-bold" style={{ color: style.color }}>{item.label}</p>
            </div>
          ))}
        </div>

        {/* Price */}
        <div className="rounded-xl p-4 text-center"
          style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}>
          <p className="text-xs mb-1" style={{ color: "var(--muted)" }}>7日間無料トライアル後</p>
          <p className="text-2xl font-black">¥980<span className="text-sm font-normal">/月</span></p>
          <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>いつでも解約可能 · クレカ不要で開始</p>
        </div>

        {/* CTAs */}
        <div className="flex flex-col gap-2">
          {onShare && (
            <button
              onClick={onShare}
              className="w-full py-3.5 rounded-xl font-black text-sm flex items-center justify-center gap-2"
              style={{ background: "linear-gradient(135deg,rgba(251,191,36,0.15),rgba(234,179,8,0.15))", border: "2px solid rgba(251,191,36,0.4)", color: "#fbbf24" }}>
              📤 このスコアをシェア
            </button>
          )}
          <Link
            href="/premium"
            className="block w-full py-4 rounded-xl font-black text-center text-white text-base"
            style={{ background: `linear-gradient(135deg, ${style.color}, #7c3aed)` }}
          >
            💎 7日間無料で試す
          </Link>
          <button onClick={onDismiss} className="text-sm text-center w-full py-2"
            style={{ color: "var(--muted)" }}>
            今はスキップ
          </button>
        </div>
      </div>
    </div>
  );
}
