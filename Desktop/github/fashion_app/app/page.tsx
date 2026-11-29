"use client";

import { useState, useCallback, useEffect } from "react";
import Link from "next/link";
import ImageUploader from "@/components/ImageUploader";
import ScoreDisplay from "@/components/ScoreDisplay";
import LoadingState from "@/components/LoadingState";
import HistoryDrawer from "@/components/HistoryDrawer";
import LimitModal from "@/components/LimitModal";
import StreakBanner from "@/components/StreakBanner";
import AchievementToast from "@/components/AchievementToast";
import SocialProof from "@/components/SocialProof";
import DailyChallenge, { markChallengeComplete } from "@/components/DailyChallenge";
import { track } from "@/lib/analytics";
import { useHistory } from "@/hooks/useHistory";
import { useRateLimit } from "@/hooks/useRateLimit";
import { useStreak } from "@/hooks/useStreak";
import { useAchievements } from "@/hooks/useAchievements";
import type { Achievement } from "@/hooks/useAchievements";
import { compressImage } from "@/lib/compressImage";
import type { FashionAnalysis } from "@/types/fashion";
import HighScoreUpsell from "@/components/HighScoreUpsell";

export default function Home() {
  const [image, setImage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<FashionAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showLimit, setShowLimit] = useState(false);
  const [newAchievements, setNewAchievements] = useState<Achievement[]>([]);
  const [showUpgradedBanner, setShowUpgradedBanner] = useState(false);
  const [showHighScoreUpsell, setShowHighScoreUpsell] = useState(false);
  const { history, save, remove } = useHistory();
  const { canScore, incrementUsage, remainingToday, isPremium, setPremium } = useRateLimit();

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.search.includes("upgraded=1")) {
      setPremium(true);
      setShowUpgradedBanner(true);
      window.history.replaceState({}, "", "/");
      setTimeout(() => setShowUpgradedBanner(false), 5000);
    }
  }, []);
  const { recordScore, getStreak } = useStreak();
  const { checkAndUnlock } = useAchievements();

  const handleImageSelect = useCallback(async (dataUrl: string) => {
    if (!canScore()) {
      setShowLimit(true);
      track.limitReached();
      return;
    }
    track.scoreStart();

    setImage(dataUrl);
    setAnalysis(null);
    setError(null);
    setLoading(true);

    try {
      const compressed = await compressImage(dataUrl, 800, 0.78);
      const base64 = compressed.split(",")[1];
      const mediaType = "image/jpeg";

      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: base64, mediaType, isPremium: isPremium() }),
      });

      if (!res.ok) {
        const err = await res.json();
        if (res.status === 429) {
          setShowLimit(true);
          setImage(null);
          setLoading(false);
          return;
        }
        throw new Error(err.error || "分析に失敗しました");
      }

      const data: FashionAnalysis = await res.json();
      setAnalysis(data);
      save(dataUrl, data);
      incrementUsage();
      recordScore();
      track.scoreComplete(data.overallScore, data.overallScore >= 90 ? "S" : data.overallScore >= 80 ? "A" : data.overallScore >= 70 ? "B" : data.overallScore >= 60 ? "C" : "D", isPremium());
      const streak = getStreak();
      const unlocked = checkAndUnlock({
        totalScores: streak.totalScores,
        currentStreak: streak.currentStreak,
        overallScore: data.overallScore,
      });
      if (unlocked.length > 0) {
        setNewAchievements(unlocked);
        unlocked.forEach(a => track.achievementUnlocked(a.id));
      }
      markChallengeComplete(data.overallScore);
      // Show upsell for S/A rank scores (non-premium users)
      if (data.overallScore >= 80 && !isPremium()) {
        setTimeout(() => setShowHighScoreUpsell(true), 2500);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "エラーが発生しました");
    } finally {
      setLoading(false);
    }
  }, [save, canScore, incrementUsage]);

  const handleReset = () => {
    setImage(null);
    setAnalysis(null);
    setError(null);
  };

  const handleHistorySelect = (entry: { image: string; analysis: FashionAnalysis }) => {
    setImage(entry.image);
    setAnalysis(entry.analysis);
    setError(null);
    setLoading(false);
  };

  const handleShare = async () => {
    if (!analysis) return;
    const url = typeof window !== "undefined" ? window.location.origin : "";
    const rank = analysis.overallScore >= 90 ? "S" : analysis.overallScore >= 80 ? "A" : "B";
    const text = `STYLSCOREで${rank}ランク${analysis.overallScore}点獲得！AIファッション採点無料で試せる👗✨ #STYLSCORE`;
    if (navigator.share) {
      await navigator.share({ title: "STYLSCORE", text, url }).catch(() => {});
    } else {
      await navigator.clipboard.writeText(`${text}\n${url}`).catch(() => {});
    }
  };

  return (
    <main className="min-h-dvh" style={{ background: "var(--background)" }}>
      {showLimit && <LimitModal onClose={() => setShowLimit(false)} />}
      {showHighScoreUpsell && analysis && analysis.overallScore >= 80 && (
        <HighScoreUpsell
          score={analysis.overallScore}
          rank={analysis.overallScore >= 90 ? "S" : "A"}
          onDismiss={() => setShowHighScoreUpsell(false)}
          onShare={handleShare}
        />
      )}
      {newAchievements.length > 0 && (
        <AchievementToast achievements={newAchievements} onDone={() => setNewAchievements([])} />
      )}
      {showUpgradedBanner && (
        <div style={{
          position: "fixed", top: "70px", left: "50%", transform: "translateX(-50%)",
          zIndex: 100, maxWidth: "320px", width: "90%",
        }}>
          <div className="rounded-2xl px-4 py-3 text-center shadow-lg"
            style={{ background: "linear-gradient(135deg,rgba(196,168,130,0.95),rgba(139,115,85,0.95))", backdropFilter: "blur(16px)" }}>
            <p className="font-black text-white">🎉 Premiumへようこそ！</p>
            <p className="text-xs text-white/80 mt-1">無制限でコーデを採点できます</p>
          </div>
        </div>
      )}
      <header
        className="sticky top-0 z-40 flex items-center justify-between px-4 py-3"
        style={{ background: "rgba(6,6,6,0.95)", backdropFilter: "blur(20px)", borderBottom: "1px solid var(--card-border)" }}
      >
        <div className="flex items-center gap-2">
          <span
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: "20px",
              fontWeight: 300,
              letterSpacing: "0.14em",
              color: "var(--foreground)",
            }}
          >
            STYLSCORE
          </span>
        </div>
        <div className="flex items-center gap-2">
          {remainingToday() < 3 && remainingToday() > 0 && (
            <span className="text-xs px-2 py-0.5 rounded-full"
              style={{ background: "rgba(251,191,36,0.15)", color: "#fbbf24", border: "1px solid rgba(251,191,36,0.3)" }}>
              残り{remainingToday()}回
            </span>
          )}
          <HistoryDrawer history={history} onSelect={handleHistorySelect} onDelete={remove} />
          {(image || analysis) && (
            <button
              onClick={handleReset}
              className="text-sm px-3 py-1.5 rounded-full"
              style={{ border: "1px solid var(--card-border)", color: "var(--muted)" }}
            >
              リセット
            </button>
          )}
        </div>
      </header>

      <StreakBanner />
      <div className="max-w-lg mx-auto px-4 pb-16">
        {!image && !loading && !analysis && (
          <div className="pt-8">
            <div className="text-center mb-8">
              <h1 style={{ lineHeight: 1.3, marginBottom: "8px", fontFamily: "var(--font-serif)", fontWeight: 300, fontSize: "clamp(28px, 8vw, 36px)", letterSpacing: "0.02em" }}>
                今日のコーデ、<br />
                <span style={{ color: "var(--accent)" }}>
                  AIが採点します
                </span>
              </h1>
              <p style={{ color: "var(--muted)", fontSize: "0.9rem" }}>
                写真を撮るだけ。バランス・色彩・トレンドを多角的に分析
              </p>
            </div>

            <ImageUploader onImageSelect={handleImageSelect} />

            <SocialProof />

            <DailyChallenge />

            <div className="mt-8 grid grid-cols-3 gap-3">
              {[
                { icon: "🎯", label: "総合採点" },
                { icon: "👗", label: "スタイル分析" },
                { icon: "🏷️", label: "ブランド提案" },
              ].map((f) => (
                <div
                  key={f.label}
                  className="rounded-xl p-3 text-center"
                  style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}
                >
                  <div className="text-2xl mb-1">{f.icon}</div>
                  <div className="text-xs" style={{ color: "var(--muted)" }}>{f.label}</div>
                </div>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3">
              {[
                { href: "/chat", icon: "💬", label: "AI相談", badge: "新機能" },
                { href: "/compare", icon: "📊", label: "比較", badge: null },
                { href: "/trends", icon: "📈", label: "トレンド", badge: null },
              ].map(f => (
                <Link key={f.href} href={f.href}
                  className="rounded-xl p-3 text-center relative"
                  style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
                  {f.badge && (
                    <span className="absolute -top-2 -right-1 text-xs px-1 py-0.5 rounded font-black"
                      style={{ background: "var(--accent)", color: "#060606", fontSize: "0.5rem" }}>
                      {f.badge}
                    </span>
                  )}
                  <div className="text-2xl mb-1">{f.icon}</div>
                  <div className="text-xs" style={{ color: "var(--muted)" }}>{f.label}</div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {loading && <LoadingState image={image} />}

        {error && (
          <div className="mt-8 p-4 rounded-xl text-center" style={{ background: "#1a0a0a", border: "1px solid #3a1a1a" }}>
            {error.includes("fetch") || error.includes("network") || error.includes("Failed") ? (
              <>
                <p className="text-2xl mb-2">📡</p>
                <p className="text-red-400 font-bold mb-1">通信エラーが発生しました</p>
                <p className="text-xs mb-3" style={{ color: "var(--muted)" }}>
                  電波の良い場所で再試行してください
                </p>
              </>
            ) : (
              <p className="text-red-400 mb-3">{error}</p>
            )}
            <div className="flex gap-2 justify-center">
              {image && (
                <button
                  onClick={() => { setError(null); handleImageSelect(image); }}
                  className="text-sm px-4 py-2 rounded-full font-bold text-white"
                  style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)" }}
                >
                  🔄 再試行
                </button>
              )}
              <button
                onClick={handleReset}
                className="text-sm px-4 py-2 rounded-full"
                style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)", color: "var(--muted)" }}
              >
                戻る
              </button>
            </div>
          </div>
        )}

        {analysis && image && !loading && (
          <ScoreDisplay analysis={analysis} image={image} onRetry={handleReset} />
        )}
      </div>
    </main>
  );
}
