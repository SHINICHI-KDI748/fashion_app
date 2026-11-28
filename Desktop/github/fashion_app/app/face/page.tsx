"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import BottomNav from "@/components/BottomNav";
import { compressImage } from "@/lib/compressImage";

interface FaceAnalysis {
  faceType: string;
  faceTypeEmoji: string;
  features: string[];
  fashionPersona: string;
  recommendedStyles: string[];
  recommendedColors: string[];
  recommendedNecklines: string[];
  avoidStyles: string[];
  hairSuggestion: string;
  overallAdvice: string;
  celebrities: string[];
  error?: string;
}

const FACE_TYPE_INFO: Record<string, { desc: string; icon: string }> = {
  "卵型": { desc: "どんなスタイルも似合うバランス顔", icon: "🥚" },
  "丸型": { desc: "愛らしさと親しみやすさが魅力", icon: "🌕" },
  "四角型": { desc: "クールでシャープな印象が武器", icon: "🔲" },
  "ベース型": { desc: "存在感抜群のアゴラインが個性", icon: "💎" },
  "逆三角型": { desc: "知的でシャープな印象の持ち主", icon: "🔺" },
  "ダイヤ型": { desc: "彫りが深く華やかな印象", icon: "✨" },
};

export default function FacePage() {
  const [image, setImage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<FaceAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    const reader = new FileReader();
    reader.onload = async (e) => {
      const dataUrl = e.target?.result as string;
      setImage(dataUrl);
      setAnalysis(null);
      setError("");
      setLoading(true);
      try {
        const compressed = await compressImage(dataUrl, 800, 0.8);
        const res = await fetch("/api/face", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ image: compressed }),
        });
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        setAnalysis(data);
      } catch (e) {
        setError(e instanceof Error ? e.message : "分析に失敗しました");
      } finally {
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  }

  return (
    <main className="min-h-dvh pb-24" style={{ background: "var(--background)" }}>
      <header className="sticky top-0 z-40 flex items-center justify-between px-4 py-3"
        style={{ background: "rgba(10,10,10,0.9)", backdropFilter: "blur(12px)", borderBottom: "1px solid var(--card-border)" }}>
        <Link href="/" className="font-black tracking-widest text-lg"
          style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          STYLSCORE
        </Link>
        <span className="text-sm font-bold" style={{ color: "#fb923c" }}>🔮 顔タイプ診断</span>
      </header>

      <div className="max-w-lg mx-auto px-4 py-6">
        {!analysis && !loading && (
          <>
            <div className="text-center mb-8">
              <div className="text-5xl mb-3">🔮</div>
              <h1 className="text-2xl font-black mb-2">顔タイプ診断</h1>
              <p className="text-sm" style={{ color: "var(--muted)" }}>
                AIがあなたの顔タイプを分析して<br />似合うスタイル・色・ネックラインを提案
              </p>
            </div>

            {/* 顔タイプ一覧 */}
            <div className="grid grid-cols-3 gap-2 mb-8">
              {Object.entries(FACE_TYPE_INFO).map(([type, info]) => (
                <div key={type} className="rounded-xl p-3 text-center"
                  style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
                  <div className="text-xl mb-1">{info.icon}</div>
                  <p className="text-xs font-bold">{type}</p>
                  <p className="text-xs mt-0.5" style={{ color: "var(--muted)", lineHeight: 1.3 }}>{info.desc}</p>
                </div>
              ))}
            </div>

            <input ref={fileRef} type="file" accept="image/*" className="hidden"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />

            <button onClick={() => fileRef.current?.click()}
              className="w-full py-5 rounded-2xl font-black text-lg text-white flex flex-col items-center gap-2"
              style={{ background: "linear-gradient(135deg,#fb923c,#e879f9)" }}>
              <span>🤳 顔写真をアップロード</span>
              <span className="text-sm font-normal opacity-80">顔がはっきり写った写真を選んでください</span>
            </button>

            <div className="mt-4 p-4 rounded-xl text-xs" style={{ background: "var(--card-bg)", color: "var(--muted)" }}>
              💡 ヒント：正面を向いた、明るい場所で撮った写真が最も正確です。
              アップロードした写真はサーバーに保存されません。
            </div>
          </>
        )}

        {loading && (
          <div className="text-center py-20">
            <div className="text-6xl mb-4 animate-pulse">🔮</div>
            <p className="font-bold text-lg">顔タイプを分析中...</p>
            <p className="text-sm mt-2" style={{ color: "var(--muted)" }}>AIが骨格・輪郭・パーツを解析しています</p>
          </div>
        )}

        {error && (
          <div className="p-4 rounded-xl text-center" style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)" }}>
            <p className="text-sm font-bold text-red-400">{error}</p>
            <button onClick={() => { setError(""); setImage(null); }} className="mt-3 text-xs underline" style={{ color: "var(--muted)" }}>
              やり直す
            </button>
          </div>
        )}

        {analysis && !error && (
          <div className="space-y-5">
            {/* 顔タイプ結果 */}
            <div className="rounded-2xl p-6 text-center"
              style={{ background: "linear-gradient(135deg,rgba(251,146,60,0.15),rgba(232,121,249,0.15))", border: "1px solid rgba(232,121,249,0.3)" }}>
              <div className="text-5xl mb-2">{analysis.faceTypeEmoji || FACE_TYPE_INFO[analysis.faceType]?.icon || "✨"}</div>
              <h2 className="text-3xl font-black mb-1" style={{ color: "#fb923c" }}>{analysis.faceType}</h2>
              <p className="text-sm" style={{ color: "var(--muted)" }}>{FACE_TYPE_INFO[analysis.faceType]?.desc}</p>
              <div className="mt-3 inline-block px-4 py-1.5 rounded-full text-sm font-bold"
                style={{ background: "rgba(232,121,249,0.2)", color: "#e879f9" }}>
                {analysis.fashionPersona}
              </div>
            </div>

            {/* 顔の特徴 */}
            <div className="rounded-xl p-4" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
              <h3 className="font-bold mb-3">🔍 あなたの顔の特徴</h3>
              <div className="flex flex-wrap gap-2">
                {analysis.features.map((f, i) => (
                  <span key={i} className="px-3 py-1 rounded-full text-xs font-bold"
                    style={{ background: "rgba(251,146,60,0.15)", color: "#fb923c" }}>{f}</span>
                ))}
              </div>
            </div>

            {/* 似合うスタイル */}
            <div className="rounded-xl p-4" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
              <h3 className="font-bold mb-3">✅ 似合うスタイル</h3>
              <div className="grid grid-cols-2 gap-2">
                {analysis.recommendedStyles.map((s, i) => (
                  <div key={i} className="rounded-lg px-3 py-2 text-sm font-bold flex items-center gap-2"
                    style={{ background: "rgba(34,197,94,0.1)", color: "#22c55e" }}>
                    <span>✓</span>{s}
                  </div>
                ))}
              </div>
            </div>

            {/* 似合う色 */}
            <div className="rounded-xl p-4" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
              <h3 className="font-bold mb-3">🎨 パーソナルカラー</h3>
              <div className="flex flex-wrap gap-2">
                {analysis.recommendedColors.map((c, i) => (
                  <span key={i} className="px-3 py-1.5 rounded-full text-xs font-bold"
                    style={{ background: "rgba(124,58,237,0.15)", color: "#a855f7" }}>{c}</span>
                ))}
              </div>
            </div>

            {/* ネックライン */}
            <div className="rounded-xl p-4" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
              <h3 className="font-bold mb-3">👕 似合うネックライン</h3>
              <div className="flex flex-wrap gap-2">
                {analysis.recommendedNecklines.map((n, i) => (
                  <span key={i} className="px-3 py-1.5 rounded-full text-xs font-bold"
                    style={{ background: "rgba(59,130,246,0.1)", color: "#3b82f6" }}>{n}</span>
                ))}
              </div>
            </div>

            {/* 避けるスタイル */}
            {analysis.avoidStyles?.length > 0 && (
              <div className="rounded-xl p-4" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
                <h3 className="font-bold mb-3">⚠️ 注意するスタイル</h3>
                <div className="flex flex-wrap gap-2">
                  {analysis.avoidStyles.map((s, i) => (
                    <span key={i} className="px-3 py-1.5 rounded-full text-xs font-bold"
                      style={{ background: "rgba(239,68,68,0.1)", color: "#ef4444" }}>{s}</span>
                  ))}
                </div>
              </div>
            )}

            {/* ヘアスタイル提案 */}
            {analysis.hairSuggestion && (
              <div className="rounded-xl p-4" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
                <h3 className="font-bold mb-2">💇 ヘアスタイル提案</h3>
                <p className="text-sm" style={{ color: "var(--muted)" }}>{analysis.hairSuggestion}</p>
              </div>
            )}

            {/* 総合アドバイス */}
            <div className="rounded-xl p-4"
              style={{ background: "linear-gradient(135deg,rgba(251,146,60,0.1),rgba(232,121,249,0.1))", border: "1px solid rgba(232,121,249,0.3)" }}>
              <h3 className="font-bold mb-2">💡 スタイリストからのアドバイス</h3>
              <p className="text-sm leading-relaxed">{analysis.overallAdvice}</p>
            </div>

            {/* 似ている芸能人 */}
            {analysis.celebrities?.length > 0 && (
              <div className="rounded-xl p-4" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
                <h3 className="font-bold mb-2">⭐ 顔タイプが近い有名人</h3>
                <div className="flex gap-3">
                  {analysis.celebrities.map((c, i) => (
                    <span key={i} className="px-3 py-1.5 rounded-full text-sm font-bold"
                      style={{ background: "rgba(251,191,36,0.1)", color: "#fbbf24" }}>{c}</span>
                  ))}
                </div>
              </div>
            )}

            {/* リトライ */}
            <button onClick={() => { setAnalysis(null); setImage(null); setError(""); }}
              className="w-full py-4 rounded-xl font-bold text-sm"
              style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
              🔄 別の写真で試す
            </button>
          </div>
        )}
      </div>
      <BottomNav />
    </main>
  );
}
