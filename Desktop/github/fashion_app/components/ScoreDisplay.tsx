"use client";

import { useState, useEffect, useRef } from "react";
import type { FashionAnalysis } from "@/types/fashion";
import ShareButton from "./ShareButton";
import RadarChart from "./RadarChart";
import Link from "next/link";

function useCountUp(target: number, duration = 1200): number {
  const [value, setValue] = useState(0);
  const rafRef = useRef<number>(0);
  useEffect(() => {
    const start = performance.now();
    const animate = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));
      if (progress < 1) rafRef.current = requestAnimationFrame(animate);
    };
    rafRef.current = requestAnimationFrame(animate);
    if (navigator.vibrate) navigator.vibrate([10, 50, 20]);
    return () => cancelAnimationFrame(rafRef.current);
  }, [target, duration]);
  return value;
}

interface Props {
  analysis: FashionAnalysis;
  image: string;
  onRetry: () => void;
}

type Tab = "score" | "advice" | "brands";

function gradeInfo(score: number) {
  if (score >= 90) return { label: "S", color: "#fbbf24", bg: "rgba(251,191,36,0.1)" };
  if (score >= 80) return { label: "A", color: "#e879f9", bg: "rgba(232,121,249,0.1)" };
  if (score >= 70) return { label: "B", color: "#7c3aed", bg: "rgba(124,58,237,0.1)" };
  if (score >= 60) return { label: "C", color: "#3b82f6", bg: "rgba(59,130,246,0.1)" };
  return { label: "D", color: "#6b7280", bg: "rgba(107,114,128,0.1)" };
}

export default function ScoreDisplay({ analysis, image, onRetry }: Props) {
  const [tab, setTab] = useState<Tab>("score");
  const [expandedCat, setExpandedCat] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    try {
      const favs: string[] = JSON.parse(localStorage.getItem("stylscore_favorites") || "[]");
      const id = `${analysis.overallScore}-${analysis.overallComment?.slice(0, 20)}`;
      setLiked(favs.includes(id));
    } catch {}
  }, [analysis]);

  function toggleFavorite() {
    try {
      const id = `${analysis.overallScore}-${analysis.overallComment?.slice(0, 20)}`;
      const favs: string[] = JSON.parse(localStorage.getItem("stylscore_favorites") || "[]");
      const next = liked ? favs.filter((f) => f !== id) : [...favs, id];
      localStorage.setItem("stylscore_favorites", JSON.stringify(next));
      if (!liked) {
        const col: Array<{ id: string; date: string; score: number; rank: string; imageData: string }> =
          JSON.parse(localStorage.getItem("stylscore_collection") || "[]");
        col.unshift({ id, date: new Date().toISOString(), score: analysis.overallScore, rank: label, imageData: image });
        localStorage.setItem("stylscore_collection", JSON.stringify(col.slice(0, 50)));
      }
      setLiked(!liked);
    } catch {}
  }
  const animatedScore = useCountUp(analysis.overallScore);
  const { label, color, bg } = gradeInfo(analysis.overallScore);

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
  const isSupabaseConfigured = url.startsWith("https://") && url.includes(".supabase.co") &&
    !url.includes("your_supabase") && !url.includes("your-project") &&
    (key.startsWith("eyJ") || key.startsWith("sb_publishable_") || key.startsWith("sb_secret_")) && key.length >= 20;

  async function handleSaveToCloud() {
    setSaving(true);
    try {
      const res = await fetch("/api/scores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ analysis, isPublic: true }),
      });
      if (res.status === 401) {
        window.location.href = "/auth/login";
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setSaved(true);
        if (data.shareId) {
          setShareUrl(`${location.origin}/share/${data.shareId}`);
        }
      }
    } catch {
      // silent fail
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="pt-6 flex flex-col gap-4">
      {/* Hero card */}
      <div
        className="rounded-2xl overflow-hidden"
        style={{ border: "1px solid var(--card-border)", background: "var(--card-bg)" }}
      >
        <div className="flex gap-4 p-4">
          <img src={image} alt="outfit" className="w-24 h-32 object-cover rounded-xl flex-shrink-0" />
          <div className="flex flex-col justify-between flex-1 min-w-0">
            <div>
              <div className="flex items-baseline gap-2 mb-2">
                <span
                  className="text-4xl font-black"
                  style={{ color, textShadow: `0 0 20px ${color}60` }}
                >
                  {label}
                </span>
                <span className="text-2xl font-black">{animatedScore}</span>
                <span className="text-sm" style={{ color: "var(--muted)" }}>/ 100</span>
              </div>
              <div className="flex flex-wrap gap-1 mb-2">
                {analysis.styleKeywords.map((kw) => (
                  <span
                    key={kw}
                    className="text-xs px-2 py-0.5 rounded-full"
                    style={{ background: "rgba(232,121,249,0.15)", color: "#e879f9", border: "1px solid rgba(232,121,249,0.3)" }}
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
              {analysis.overallComment}
            </p>
          </div>
        </div>

        {/* Viral comment */}
        {analysis.viralComment && (
          <div className="mx-4 mb-3 px-3 py-2 rounded-xl text-center"
            style={{ background: "rgba(232,121,249,0.08)", border: "1px solid rgba(232,121,249,0.2)" }}>
            <p className="text-xs" style={{ color: "#e879f9" }}>💬 {analysis.viralComment}</p>
          </div>
        )}

        {/* Score bar overview */}
        <div
          className="px-4 pb-4 grid grid-cols-5 gap-1"
        >
          {analysis.categories.map((cat) => (
            <div key={cat.name} className="flex flex-col items-center gap-1">
              <div className="w-full h-1 rounded-full overflow-hidden" style={{ background: "var(--card-border)" }}>
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${cat.score}%`,
                    background: cat.score >= 80 ? "linear-gradient(90deg,#e879f9,#7c3aed)" : cat.score >= 60 ? "#7c3aed" : "#6b7280",
                    transition: "width 1s ease-out",
                  }}
                />
              </div>
              <span className="text-xs" style={{ color: "var(--muted)", fontSize: "0.6rem" }}>{cat.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Share + Favorite */}
      <div className="flex gap-2">
        <div className="flex-1"><ShareButton image={image} analysis={analysis} /></div>
        <button onClick={toggleFavorite}
          className="flex-shrink-0 w-14 rounded-2xl flex items-center justify-center transition-transform active:scale-90"
          style={{ background: liked ? "rgba(239,68,68,0.15)" : "var(--card-bg)", border: `1px solid ${liked ? "rgba(239,68,68,0.4)" : "var(--card-border)"}` }}>
          <span className="text-2xl">{liked ? "❤️" : "🤍"}</span>
        </button>
      </div>

      {/* Cloud save */}
      {isSupabaseConfigured && (
        <div className="rounded-xl p-3 flex items-center gap-3"
          style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
          {saved ? (
            <>
              <span className="text-green-400 text-lg">✓</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">クラウドに保存しました</p>
                {shareUrl && (
                  <Link href={shareUrl} className="text-xs" style={{ color: "#e879f9" }}>
                    シェアページを見る →
                  </Link>
                )}
              </div>
            </>
          ) : (
            <>
              <span className="text-lg">☁️</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">クラウドに保存</p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>ランキング参加・履歴保存</p>
              </div>
              <button onClick={handleSaveToCloud} disabled={saving}
                className="text-xs px-3 py-1.5 rounded-lg font-bold flex-shrink-0"
                style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)", color: "white", opacity: saving ? 0.6 : 1 }}>
                {saving ? "保存中..." : "保存"}
              </button>
            </>
          )}
        </div>
      )}

      {/* Tabs */}
      <div
        className="flex rounded-xl p-1 gap-1"
        style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}
      >
        {(["score", "advice", "brands"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className="flex-1 py-2 rounded-lg text-sm font-medium transition-all duration-200"
            style={{
              background: tab === t ? "linear-gradient(135deg,#e879f9,#7c3aed)" : "transparent",
              color: tab === t ? "#fff" : "var(--muted)",
            }}
          >
            {t === "score" ? "📊 採点" : t === "advice" ? "💡 アドバイス" : "🏷️ ブランド"}
          </button>
        ))}
      </div>

      {/* Score Tab */}
      {tab === "score" && (
        <div className="flex flex-col gap-3">
          <div
            className="rounded-xl p-4 flex items-center justify-center"
            style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}
          >
            <RadarChart categories={analysis.categories} size={220} />
          </div>

          {analysis.categories.map((cat) => {
            const isExpanded = expandedCat === cat.name;
            const difficulty = cat.score < 60 ? { label: "要改善", color: "#ef4444" }
              : cat.score < 75 ? { label: "もう少し", color: "#f59e0b" }
              : { label: "良い", color: "#22c55e" };
            return (
              <div
                key={cat.name}
                className="rounded-xl overflow-hidden"
                style={{ background: "var(--card-bg)", border: `1px solid ${isExpanded ? "rgba(232,121,249,0.4)" : "var(--card-border)"}` }}
              >
                <button
                  className="w-full p-4 text-left"
                  onClick={() => setExpandedCat(isExpanded ? null : cat.name)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm">{cat.emoji} {cat.name}</span>
                      <span className="text-xs px-1.5 py-0.5 rounded-full font-bold"
                        style={{ background: `${difficulty.color}20`, color: difficulty.color }}>
                        {difficulty.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-black text-sm" style={{ color: cat.score >= 70 ? "#e879f9" : "var(--muted)" }}>
                        {cat.score}
                      </span>
                      <span className="text-xs" style={{ color: "var(--muted)", transform: isExpanded ? "rotate(180deg)" : "none", display: "inline-block", transition: "transform 0.2s" }}>▼</span>
                    </div>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ background: "var(--card-border)" }}>
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${cat.score}%`,
                        background: cat.score >= 80 ? "linear-gradient(90deg,#e879f9,#7c3aed)" : cat.score >= 60 ? "#7c3aed" : "#6b7280",
                        transition: "width 1.2s ease-out",
                      }}
                    />
                  </div>
                </button>
                {isExpanded && (
                  <div className="px-4 pb-4 flex flex-col gap-2"
                    style={{ borderTop: "1px solid var(--card-border)" }}>
                    <p className="text-xs pt-3 leading-relaxed" style={{ color: "var(--muted)" }}>
                      {cat.comment}
                    </p>
                    {cat.score < 75 && (
                      <div className="rounded-lg p-3 mt-1"
                        style={{ background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)" }}>
                        <p className="text-xs font-bold mb-1" style={{ color: "#f59e0b" }}>📈 このカテゴリを上げるには</p>
                        <p className="text-xs" style={{ color: "var(--muted)" }}>
                          {cat.name === "バランス" && "上下のボリューム比（タイトトップ×ワイドボトムなど）を意識しましょう"}
                          {cat.name === "色彩" && "2〜3色に絞り、差し色1色をアクセントに使うと洗練されて見えます"}
                          {cat.name === "トレンド" && "今季のキーワードをSNSで確認し、小物やシューズで取り入れると効果的です"}
                          {cat.name === "個性" && "自分らしいアイテムを1点加えるだけで印象が大きく変わります"}
                          {cat.name === "清潔感" && "シワ・汚れのないアイテム選びと、サイズ感の見直しが効果的です"}
                          {!["バランス","色彩","トレンド","個性","清潔感"].includes(cat.name) && "アドバイスタブの改善ポイントを参考に次回のコーデを組んでみましょう"}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          <div className="rounded-xl p-4" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
            <p className="text-xs font-semibold mb-2" style={{ color: "var(--muted)" }}>🎨 カラーパレット</p>
            <div className="flex flex-wrap gap-2 mb-3">
              {analysis.colorPalette.map((c, i) => (
                <span key={i} className="text-xs px-2 py-1 rounded-lg" style={{ background: "rgba(255,255,255,0.08)" }}>{c}</span>
              ))}
            </div>
            <p className="text-xs leading-relaxed" style={{ color: "var(--muted)" }}>{analysis.seasonTrend}</p>
          </div>
        </div>
      )}

      {/* Advice Tab */}
      {tab === "advice" && (
        <div className="flex flex-col gap-3">
          <div className="rounded-xl p-4" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
            <p className="text-sm font-semibold mb-3" style={{ color: "#22c55e" }}>✅ 強み</p>
            {analysis.strengths.map((s, i) => (
              <div key={i} className="flex items-start gap-2 mb-2">
                <span className="text-green-500 mt-0.5 flex-shrink-0">•</span>
                <p className="text-sm">{s}</p>
              </div>
            ))}
          </div>

          <div className="rounded-xl p-4" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
            <p className="text-sm font-semibold mb-3" style={{ color: "#f59e0b" }}>📈 改善ポイント</p>
            {analysis.improvements.map((s, i) => (
              <div key={i} className="flex items-start gap-2 mb-2">
                <span className="text-amber-500 mt-0.5 flex-shrink-0">→</span>
                <p className="text-sm">{s}</p>
              </div>
            ))}
          </div>

          <div className="rounded-xl p-4" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
            <p className="text-sm font-semibold mb-3" style={{ color: "var(--accent)" }}>🛍️ おすすめアイテム</p>
            {analysis.itemSuggestions.map((item, i) => (
              <div key={i} className="flex items-start gap-3 mb-3">
                <span
                  className="text-xs px-1.5 py-0.5 rounded flex-shrink-0 mt-0.5"
                  style={{
                    background: item.priority === "high" ? "rgba(232,121,249,0.2)" : item.priority === "medium" ? "rgba(124,58,237,0.2)" : "rgba(107,114,128,0.2)",
                    color: item.priority === "high" ? "#e879f9" : item.priority === "medium" ? "#7c3aed" : "#6b7280",
                  }}
                >
                  {item.priority === "high" ? "必須" : item.priority === "medium" ? "推奨" : "任意"}
                </span>
                <div>
                  <p className="text-sm font-medium">{item.item}</p>
                  <p className="text-xs" style={{ color: "var(--muted)" }}>{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Brands Tab */}
      {tab === "brands" && (
        <div className="flex flex-col gap-3">
          {analysis.brandSuggestions.map((brand, i) => (
            <div key={i} className="rounded-xl p-4" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <p className="font-bold">{brand.name}</p>
                  <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: "rgba(124,58,237,0.2)", color: "#a855f7" }}>
                    {brand.category}
                  </span>
                </div>
                <span className="text-xs px-2 py-1 rounded-lg flex-shrink-0" style={{ background: "rgba(255,255,255,0.08)", color: "var(--muted)" }}>
                  {brand.priceRange}
                </span>
              </div>
              <p className="text-sm" style={{ color: "var(--muted)" }}>{brand.reason}</p>
            </div>
          ))}

          <div
            className="rounded-xl p-4 text-center"
            style={{ background: "rgba(232,121,249,0.08)", border: "1px solid rgba(232,121,249,0.2)" }}
          >
            <p className="text-xs mb-2" style={{ color: "var(--muted)" }}>
              💎 有名スタイリストの採点基準で再診断
            </p>
            <button
              className="text-xs px-4 py-1.5 rounded-full font-bold"
              style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)", color: "#fff" }}
            >
              プレミアムにアップグレード
            </button>
          </div>
        </div>
      )}

      <button
        onClick={onRetry}
        className="w-full py-3.5 rounded-xl font-bold mt-1"
        style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)", color: "var(--muted)" }}
      >
        別のコーデを採点する
      </button>
    </div>
  );
}
