"use client";

import { useState } from "react";
import Link from "next/link";
import { compressImage } from "@/lib/compressImage";
import type { FashionAnalysis } from "@/types/fashion";

interface CompareResult {
  image: string;
  analysis: FashionAnalysis;
}

function gradeLabel(score: number) {
  if (score >= 90) return "S";
  if (score >= 80) return "A";
  if (score >= 70) return "B";
  if (score >= 60) return "C";
  return "D";
}

function gradeColor(score: number) {
  if (score >= 90) return "#fbbf24";
  if (score >= 80) return "#e879f9";
  if (score >= 70) return "#7c3aed";
  if (score >= 60) return "#3b82f6";
  return "#6b7280";
}

export default function ComparePage() {
  const [before, setBefore] = useState<CompareResult | null>(null);
  const [after, setAfter] = useState<CompareResult | null>(null);
  const [loading, setLoading] = useState<"before" | "after" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const analyzeImage = async (dataUrl: string, slot: "before" | "after") => {
    setLoading(slot);
    setError(null);
    try {
      const compressed = await compressImage(dataUrl, 800, 0.78);
      const base64 = compressed.split(",")[1];
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: base64, mediaType: "image/jpeg", isPremium: false }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "分析に失敗しました");
      }
      const data: FashionAnalysis = await res.json();
      const result = { image: dataUrl, analysis: data };
      if (slot === "before") setBefore(result);
      else setAfter(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "エラーが発生しました");
    } finally {
      setLoading(null);
    }
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>, slot: "before" | "after") => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (ev.target?.result) analyzeImage(ev.target.result as string, slot);
    };
    reader.readAsDataURL(file);
  };

  const diff = before && after ? after.analysis.overallScore - before.analysis.overallScore : null;

  return (
    <main className="min-h-dvh pb-24" style={{ background: "var(--background)" }}>
      <header className="sticky top-0 z-40 flex items-center gap-3 px-4 py-3"
        style={{ background: "rgba(10,10,10,0.9)", backdropFilter: "blur(12px)", borderBottom: "1px solid var(--card-border)" }}>
        <Link href="/" className="text-sm" style={{ color: "var(--muted)" }}>←</Link>
        <div>
          <p className="font-black text-sm">📊 ビフォーアフター比較</p>
          <p className="text-xs" style={{ color: "var(--muted)" }}>2枚のコーデを並べてスコア比較</p>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-5 flex flex-col gap-4">
        {/* Score diff banner */}
        {diff !== null && (
          <div className="rounded-2xl p-4 text-center"
            style={{
              background: diff > 0 ? "rgba(34,197,94,0.1)" : diff < 0 ? "rgba(239,68,68,0.1)" : "rgba(107,114,128,0.1)",
              border: `1px solid ${diff > 0 ? "rgba(34,197,94,0.3)" : diff < 0 ? "rgba(239,68,68,0.3)" : "rgba(107,114,128,0.3)"}`,
            }}>
            <p className="text-2xl font-black" style={{ color: diff > 0 ? "#22c55e" : diff < 0 ? "#ef4444" : "#6b7280" }}>
              {diff > 0 ? `+${diff}点 UP ✨` : diff < 0 ? `${diff}点 DOWN` : "同じスコア"}
            </p>
            <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
              {diff > 0 ? "アフターのコーデが上回りました！" : diff < 0 ? "ビフォーの方がスコアが高いです" : "どちらも同じスコアでした"}
            </p>
          </div>
        )}

        {error && (
          <div className="rounded-xl p-3 text-center" style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)" }}>
            <p className="text-xs" style={{ color: "#ef4444" }}>{error}</p>
          </div>
        )}

        {/* Side by side cards */}
        <div className="grid grid-cols-2 gap-3">
          {(["before", "after"] as const).map(slot => {
            const result = slot === "before" ? before : after;
            const isLoading = loading === slot;
            return (
              <div key={slot}>
                <p className="text-xs font-bold mb-2 text-center"
                  style={{ color: slot === "before" ? "#6b7280" : "#e879f9" }}>
                  {slot === "before" ? "BEFORE" : "AFTER ✨"}
                </p>
                {result ? (
                  <div className="rounded-xl overflow-hidden"
                    style={{ border: `2px solid ${slot === "after" && diff && diff > 0 ? "#22c55e" : "var(--card-border)"}` }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={result.image} alt={slot} className="w-full aspect-[3/4] object-cover" />
                    <div className="p-2 text-center">
                      <p className="font-black text-lg" style={{ color: gradeColor(result.analysis.overallScore) }}>
                        {gradeLabel(result.analysis.overallScore)}
                      </p>
                      <p className="font-bold text-sm">{result.analysis.overallScore}点</p>
                      <p className="text-xs mt-1 leading-tight" style={{ color: "var(--muted)" }}>
                        {result.analysis.styleKeywords.slice(0, 2).join("·")}
                      </p>
                    </div>
                    <label className="block w-full px-2 pb-2">
                      <span className="block text-center text-xs py-1.5 rounded-lg cursor-pointer"
                        style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)", color: "var(--muted)" }}>
                        撮り直す
                      </span>
                      <input type="file" accept="image/*" className="hidden"
                        onChange={e => handleFile(e, slot)} />
                    </label>
                  </div>
                ) : (
                  <label className="block cursor-pointer">
                    <div className="rounded-xl aspect-[3/4] flex flex-col items-center justify-center gap-2"
                      style={{ background: "var(--card-bg)", border: `2px dashed ${slot === "after" ? "rgba(232,121,249,0.4)" : "var(--card-border)"}` }}>
                      {isLoading ? (
                        <div className="text-center">
                          <div className="animate-spin text-2xl mb-2">⏳</div>
                          <p className="text-xs" style={{ color: "var(--muted)" }}>採点中...</p>
                        </div>
                      ) : (
                        <>
                          <span className="text-2xl">{slot === "before" ? "📷" : "✨"}</span>
                          <p className="text-xs text-center px-2" style={{ color: "var(--muted)" }}>
                            {slot === "before" ? "ビフォーの\n写真を選ぶ" : "アフターの\n写真を選ぶ"}
                          </p>
                        </>
                      )}
                    </div>
                    <input type="file" accept="image/*" className="hidden"
                      onChange={e => handleFile(e, slot)} />
                  </label>
                )}
              </div>
            );
          })}
        </div>

        {/* Category comparison */}
        {before && after && (
          <div className="rounded-xl p-4"
            style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
            <p className="font-bold text-sm mb-3">📊 カテゴリ比較</p>
            {before.analysis.categories.map((cat, i) => {
              const afterCat = after.analysis.categories[i];
              const catDiff = afterCat ? afterCat.score - cat.score : 0;
              return (
                <div key={cat.name} className="mb-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium">{cat.emoji} {cat.name}</span>
                    <span className="text-xs font-bold"
                      style={{ color: catDiff > 0 ? "#22c55e" : catDiff < 0 ? "#ef4444" : "var(--muted)" }}>
                      {catDiff > 0 ? `+${catDiff}` : catDiff}
                    </span>
                  </div>
                  <div className="relative h-4 rounded-full overflow-hidden"
                    style={{ background: "var(--card-border)" }}>
                    <div className="absolute inset-y-0 left-0 rounded-full opacity-40"
                      style={{ width: `${cat.score}%`, background: "#6b7280" }} />
                    {afterCat && (
                      <div className="absolute inset-y-0 left-0 rounded-full"
                        style={{
                          width: `${afterCat.score}%`,
                          background: catDiff >= 0 ? "linear-gradient(90deg,#e879f9,#7c3aed)" : "#ef4444",
                        }} />
                    )}
                  </div>
                  <div className="flex justify-between mt-0.5">
                    <span className="text-xs" style={{ color: "#6b7280" }}>{cat.score}</span>
                    {afterCat && <span className="text-xs" style={{ color: catDiff >= 0 ? "#e879f9" : "#ef4444" }}>{afterCat.score}</span>}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {before && after && (
          <div className="text-center">
            <p className="text-xs mb-2" style={{ color: "var(--muted)" }}>
              比較結果をシェアしよう！
            </p>
            <button
              onClick={() => {
                const text = `ビフォーアフター比較！\nBEFORE: ${gradeLabel(before.analysis.overallScore)} ${before.analysis.overallScore}点 → AFTER: ${gradeLabel(after.analysis.overallScore)} ${after.analysis.overallScore}点\n${diff && diff > 0 ? `✨ +${diff}点アップ！` : ""}\n#STYLSCORE #コーデ改善`;
                if (navigator.share) {
                  navigator.share({ text });
                } else {
                  navigator.clipboard.writeText(text);
                }
              }}
              className="px-6 py-3 rounded-xl font-bold text-sm text-white"
              style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)" }}>
              📤 比較結果をシェア
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
