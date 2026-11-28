"use client";

import Link from "next/link";
import { useState } from "react";
import { useReferral } from "@/hooks/useReferral";

interface Props {
  onClose: () => void;
}

export default function LimitModal({ onClose }: Props) {
  const [referralClaimed, setReferralClaimed] = useState(false);
  const [referralMsg, setReferralMsg] = useState("");
  const { claimReferralBonus, canClaimMore, BONUS_PER_REFERRAL } = useReferral();

  async function handleShare() {
    const url = typeof window !== "undefined" ? window.location.origin : "https://stylscore.app";
    const text = `AIがコーデを100点満点で採点！無料で今すぐ試せる👗✨ #STYLSCORE #ファッション採点 #AI`;
    if (navigator.share) {
      try {
        await navigator.share({ title: "STYLSCORE — AIファッション採点", text, url });
        const result = claimReferralBonus();
        if (result.success) {
          setReferralMsg(`🎉 +${result.bonus}回ボーナス獲得！今日あと${result.total}回追加で採点できます`);
          setReferralClaimed(true);
        } else {
          setReferralMsg("最大ボーナスに達しています");
        }
      } catch {}
    } else {
      await navigator.clipboard.writeText(`${text}\n${url}`).catch(() => {});
      const result = claimReferralBonus();
      if (result.success) {
        setReferralMsg(`🎉 +${result.bonus}回ボーナス獲得！リンクをコピーしました`);
        setReferralClaimed(true);
      }
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(8px)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="w-full max-w-lg rounded-t-3xl p-6 pb-10 flex flex-col gap-4"
        style={{ background: "#0f0f1a", border: "1px solid rgba(232,121,249,0.3)", borderBottom: "none" }}
      >
        {/* Handle */}
        <div className="w-10 h-1 rounded-full mx-auto mb-2" style={{ background: "rgba(255,255,255,0.2)" }} />

        <div className="text-center">
          <div className="text-5xl mb-3">🚫</div>
          <h2 className="text-xl font-black mb-1">本日の無料採点上限に達しました</h2>
          <p className="text-sm" style={{ color: "var(--muted)" }}>
            無料プランは1日3回まで。<br />
            シェアすると+{BONUS_PER_REFERRAL}回ボーナス獲得できます。
          </p>
        </div>

        {/* Referral share bonus */}
        {canClaimMore() && !referralClaimed && (
          <button onClick={handleShare}
            className="w-full py-3.5 rounded-xl font-black text-sm flex items-center justify-center gap-2"
            style={{ background: "linear-gradient(135deg,rgba(251,191,36,0.15),rgba(234,179,8,0.15))", border: "2px solid rgba(251,191,36,0.5)", color: "#fbbf24" }}>
            🎁 シェアして+{BONUS_PER_REFERRAL}回無料でゲット
          </button>
        )}
        {referralMsg && (
          <div className="text-center text-sm font-bold py-2 rounded-xl"
            style={{ background: "rgba(251,191,36,0.1)", border: "1px solid rgba(251,191,36,0.3)", color: "#fbbf24" }}>
            {referralMsg}
          </div>
        )}

        {/* Comparison */}
        <div className="grid grid-cols-2 gap-3 mt-2">
          <div className="rounded-xl p-4" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid var(--card-border)" }}>
            <p className="text-xs font-bold mb-3" style={{ color: "var(--muted)" }}>Free</p>
            {["1日3回まで", "基本採点", "localStorage保存"].map((f) => (
              <div key={f} className="flex items-center gap-2 mb-1.5">
                <span className="text-xs" style={{ color: "var(--muted)" }}>✓</span>
                <span className="text-xs" style={{ color: "var(--muted)" }}>{f}</span>
              </div>
            ))}
          </div>
          <div className="rounded-xl p-4"
            style={{ background: "linear-gradient(135deg,rgba(232,121,249,0.1),rgba(124,58,237,0.1))", border: "1px solid rgba(232,121,249,0.4)" }}>
            <p className="text-xs font-black mb-3" style={{ color: "#e879f9" }}>Premium ¥980/月</p>
            {["無制限採点", "クラウド保存", "ランキング参加", "インフルエンサー採点", "詳細アドバイス"].map((f) => (
              <div key={f} className="flex items-center gap-2 mb-1.5">
                <span className="text-xs" style={{ color: "#e879f9" }}>✓</span>
                <span className="text-xs">{f}</span>
              </div>
            ))}
          </div>
        </div>

        <Link href="/premium"
          className="block w-full py-4 rounded-xl font-black text-center text-white text-lg"
          style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)" }}>
          💎 Premiumにアップグレード
        </Link>

        <button onClick={onClose} className="text-sm text-center w-full py-2"
          style={{ color: "var(--muted)" }}>
          明日また無料で試す
        </button>
      </div>
    </div>
  );
}
