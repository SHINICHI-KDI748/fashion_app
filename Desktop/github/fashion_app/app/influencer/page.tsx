"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import BottomNav from "@/components/BottomNav";
import ImageUploader from "@/components/ImageUploader";
import LoadingState from "@/components/LoadingState";
import { compressImage } from "@/lib/compressImage";
import { useRateLimit } from "@/hooks/useRateLimit";
import type { FashionAnalysis } from "@/types/fashion";

const PRESET_INFLUENCERS = [
  { id: "streetwear", name: "HIRO", specialty: "ストリート・Y2K", bio: "10万フォロワー。原宿発信のストリートスタイリスト", avatar: "🧢", criteria: "ストリート感・レイヤード・シューズゲーム重視", color: "#f59e0b" },
  { id: "minimal", name: "YUNA", specialty: "ミニマル・フレンチ", bio: "パリ在住セレクトショップオーナー。シンプルの極意", avatar: "🤍", criteria: "素材・フォルム・カラーバランスを重視", color: "#e879f9" },
  { id: "luxury", name: "RENA", specialty: "ラグジュアリー・エレガント", bio: "ブランドコラボ多数。高級感とトレンドを融合", avatar: "💎", criteria: "ブランドバランス・フォーマル度・上品さを重視", color: "#7c3aed" },
  { id: "sustainable", name: "SORA", specialty: "サステナブル・ヴィンテージ", bio: "エシカルファッション発信者。古着コーデの達人", avatar: "🌿", criteria: "素材の良さ・ユニーク感・エコへの意識を重視", color: "#22c55e" },
];

interface CustomInfluencer {
  id: string;
  name: string;
  specialty: string;
  bio: string;
  avatar: string;
  criteria: string;
  color: string;
  votes: number;
  createdAt: string;
}

type Tab = "score" | "create" | "ranking";

const AVATAR_OPTIONS = ["👑", "🔥", "💫", "🌙", "🎀", "⚡", "🌸", "🖤", "🤖", "🦋", "🐆", "🎭"];
const COLOR_OPTIONS = ["#f59e0b", "#e879f9", "#7c3aed", "#22c55e", "#3b82f6", "#ef4444", "#ec4899", "#fb923c"];

function getRankBadge(rank: number) {
  if (rank === 1) return "👑";
  if (rank === 2) return "🥈";
  if (rank === 3) return "🥉";
  return `${rank}`;
}

export default function InfluencerPage() {
  const [tab, setTab] = useState<Tab>("score");
  const [selected, setSelected] = useState<typeof PRESET_INFLUENCERS[0] | CustomInfluencer | null>(null);
  const [image, setImage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<FashionAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isPremium, setIsPremium] = useState(false);
  const { isPremium: checkIsPremium } = useRateLimit();

  // カスタムインフルエンサー管理
  const [customs, setCustoms] = useState<CustomInfluencer[]>([]);
  const [form, setForm] = useState({ name: "", specialty: "", bio: "", criteria: "", avatar: "👑", color: "#e879f9" });
  const [creating, setCreating] = useState(false);
  const [votes, setVotes] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setIsPremium(checkIsPremium());
    try {
      const saved = JSON.parse(localStorage.getItem("stylscore_influencers") || "[]");
      setCustoms(saved);
      const savedVotes = JSON.parse(localStorage.getItem("stylscore_votes") || "{}");
      setVotes(savedVotes);
    } catch {}
  }, []);

  function saveCustoms(list: CustomInfluencer[]) {
    setCustoms(list);
    try { localStorage.setItem("stylscore_influencers", JSON.stringify(list)); } catch {}
  }

  function handleCreateInfluencer() {
    if (!form.name || !form.specialty || !form.bio || !form.criteria) return;
    setCreating(true);
    const newInf: CustomInfluencer = {
      id: `custom_${Date.now()}`,
      name: form.name,
      specialty: form.specialty,
      bio: form.bio,
      criteria: form.criteria,
      avatar: form.avatar,
      color: form.color,
      votes: 0,
      createdAt: new Date().toISOString(),
    };
    saveCustoms([...customs, newInf]);
    setForm({ name: "", specialty: "", bio: "", criteria: "", avatar: "👑", color: "#e879f9" });
    setCreating(false);
    setTab("ranking");
  }

  function handleVote(id: string) {
    if (votes[id]) return;
    const newVotes = { ...votes, [id]: true };
    setVotes(newVotes);
    try { localStorage.setItem("stylscore_votes", JSON.stringify(newVotes)); } catch {}

    const updated = customs.map((c) => c.id === id ? { ...c, votes: c.votes + 1 } : c);
    saveCustoms(updated);
  }

  async function handleImageSelect(dataUrl: string) {
    if (!selected) return;
    setImage(dataUrl);
    setAnalysis(null);
    setError("");
    setLoading(true);
    try {
      const compressed = await compressImage(dataUrl, 800, 0.78);
      const base64 = compressed.split(",")[1];
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image: base64, mediaType: "image/jpeg", isPremium: true,
          persona: `${selected.name}（${selected.specialty}スタイリスト）として採点してください。採点基準: ${selected.criteria}`,
        }),
      });
      if (!res.ok) { const err = await res.json(); throw new Error(err.error || "分析に失敗しました"); }
      setAnalysis(await res.json());
    } catch (e) {
      setError(e instanceof Error ? e.message : "エラーが発生しました");
    } finally {
      setLoading(false);
    }
  }

  // ランキング用のマージリスト（カスタムのみ表示）
  const rankedCustoms = [...customs].sort((a, b) => b.votes - a.votes);

  if (!isPremium) {
    return (
      <main className="min-h-dvh pb-24" style={{ background: "var(--background)" }}>
        <header className="sticky top-0 z-40 flex items-center justify-between px-4 py-3"
          style={{ background: "rgba(10,10,10,0.9)", backdropFilter: "blur(12px)", borderBottom: "1px solid var(--card-border)" }}>
          <Link href="/" className="font-black tracking-widest text-lg"
            style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            STYLSCORE
          </Link>
          <span className="text-sm font-bold" style={{ color: "#e879f9" }}>👑 インフルエンサー</span>
        </header>
        <div className="max-w-lg mx-auto px-4 py-10 text-center">
          <div className="text-6xl mb-4">👑</div>
          <h1 className="text-2xl font-black mb-3">インフルエンサー採点 & AI作成</h1>
          <p className="text-sm mb-8" style={{ color: "var(--muted)" }}>
            人気インフルエンサーに採点してもらったり<br />自分だけのAIインフルエンサーを作れる。Premium限定。
          </p>
          <div className="grid grid-cols-2 gap-3 mb-8">
            {PRESET_INFLUENCERS.map((inf) => (
              <div key={inf.id} className="rounded-xl p-4 text-left"
                style={{ background: "var(--card-bg)", border: `1px solid ${inf.color}40` }}>
                <div className="text-2xl mb-2">{inf.avatar}</div>
                <p className="font-bold text-sm">{inf.name}</p>
                <p className="text-xs" style={{ color: inf.color }}>{inf.specialty}</p>
              </div>
            ))}
          </div>
          <Link href="/premium" className="block w-full py-4 rounded-xl font-black text-center text-white text-lg"
            style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)" }}>
            💎 解放する — ¥980/月
          </Link>
        </div>
        <BottomNav />
      </main>
    );
  }

  return (
    <main className="min-h-dvh pb-24" style={{ background: "var(--background)" }}>
      <header className="sticky top-0 z-40 flex items-center justify-between px-4 py-3"
        style={{ background: "rgba(10,10,10,0.9)", backdropFilter: "blur(12px)", borderBottom: "1px solid var(--card-border)" }}>
        <Link href="/" className="font-black tracking-widest text-lg"
          style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          STYLSCORE
        </Link>
        <span className="text-xs px-2 py-1 rounded-full font-bold"
          style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)", color: "white" }}>💎 PREMIUM</span>
      </header>

      {/* タブ */}
      <div className="flex border-b" style={{ borderColor: "var(--card-border)" }}>
        {([
          { key: "score", label: "👑 採点" },
          { key: "create", label: "✨ AI作成" },
          { key: "ranking", label: "🏆 ランキング" },
        ] as { key: Tab; label: string }[]).map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className="flex-1 py-3 text-sm font-bold transition-all"
            style={{
              color: tab === t.key ? "#e879f9" : "var(--muted)",
              borderBottom: tab === t.key ? "2px solid #e879f9" : "2px solid transparent",
            }}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="max-w-lg mx-auto px-4 py-5">
        {/* === 採点タブ === */}
        {tab === "score" && (
          <div>
            <p className="text-sm mb-4" style={{ color: "var(--muted)" }}>採点してもらうインフルエンサーを選んでください</p>

            <div className="mb-4">
              <p className="text-xs font-bold mb-2" style={{ color: "var(--muted)" }}>公式インフルエンサー</p>
              <div className="grid grid-cols-2 gap-3 mb-4">
                {PRESET_INFLUENCERS.map((inf) => (
                  <button key={inf.id} onClick={() => { setSelected(inf); setAnalysis(null); setImage(null); }}
                    className="rounded-xl p-4 text-left transition-all"
                    style={{
                      background: selected?.id === inf.id ? `${inf.color}20` : "var(--card-bg)",
                      border: `2px solid ${selected?.id === inf.id ? inf.color : "var(--card-border)"}`,
                    }}>
                    <div className="text-2xl mb-2">{inf.avatar}</div>
                    <p className="font-bold text-sm">{inf.name}</p>
                    <p className="text-xs" style={{ color: inf.color }}>{inf.specialty}</p>
                    <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>{inf.bio}</p>
                  </button>
                ))}
              </div>
            </div>

            {customs.length > 0 && (
              <div className="mb-4">
                <p className="text-xs font-bold mb-2" style={{ color: "var(--muted)" }}>ユーザー作成AI</p>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  {customs.map((inf) => (
                    <button key={inf.id} onClick={() => { setSelected(inf); setAnalysis(null); setImage(null); }}
                      className="rounded-xl p-4 text-left transition-all"
                      style={{
                        background: selected?.id === inf.id ? `${inf.color}20` : "var(--card-bg)",
                        border: `2px solid ${selected?.id === inf.id ? inf.color : "var(--card-border)"}`,
                      }}>
                      <div className="text-2xl mb-2">{inf.avatar}</div>
                      <p className="font-bold text-sm">{inf.name}</p>
                      <p className="text-xs" style={{ color: inf.color }}>{inf.specialty}</p>
                      <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>{inf.bio.slice(0, 30)}{inf.bio.length > 30 ? "…" : ""}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {selected && !analysis && !loading && (
              <div className="mt-4">
                <div className="mb-4 p-4 rounded-xl flex items-center gap-3"
                  style={{ background: `${selected.color}15`, border: `1px solid ${selected.color}40` }}>
                  <span className="text-3xl">{selected.avatar}</span>
                  <div>
                    <p className="font-bold">{selected.name}</p>
                    <p className="text-xs" style={{ color: "var(--muted)" }}>{selected.criteria}</p>
                  </div>
                </div>
                <ImageUploader onImageSelect={handleImageSelect} />
              </div>
            )}

            {loading && <LoadingState message={`${selected?.name}が採点中...`} />}
            {error && <p className="text-red-400 text-sm mt-4">{error}</p>}

            {analysis && (
              <div className="mt-4 space-y-4">
                <div className="rounded-2xl p-5 text-center"
                  style={{ background: `${selected?.color}20`, border: `2px solid ${selected?.color}` }}>
                  <span className="text-3xl">{selected?.avatar}</span>
                  <p className="font-bold mt-1">{selected?.name}の採点</p>
                  <div className="text-5xl font-black mt-2" style={{ color: selected?.color }}>
                    {analysis.overallScore}点
                  </div>
                  <p className="text-sm mt-3 leading-relaxed">{analysis.overallComment}</p>
                </div>
                <button onClick={() => { setAnalysis(null); setImage(null); }}
                  className="w-full py-3 rounded-xl font-bold text-sm"
                  style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
                  🔄 別の写真で試す
                </button>
              </div>
            )}
          </div>
        )}

        {/* === AI作成タブ === */}
        {tab === "create" && (
          <div className="space-y-5">
            <div className="text-center">
              <div className="text-4xl mb-2">✨</div>
              <h2 className="text-xl font-black mb-1">AIインフルエンサーを作ろう</h2>
              <p className="text-sm" style={{ color: "var(--muted)" }}>あなただけのファッションAIを作成。ランキングで競おう。</p>
            </div>

            {/* アバター選択 */}
            <div className="rounded-xl p-4" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
              <p className="text-sm font-bold mb-3">アバター</p>
              <div className="flex flex-wrap gap-2">
                {AVATAR_OPTIONS.map((a) => (
                  <button key={a} onClick={() => setForm({ ...form, avatar: a })}
                    className="text-2xl p-2 rounded-lg transition-all"
                    style={{
                      background: form.avatar === a ? "rgba(232,121,249,0.2)" : "transparent",
                      border: form.avatar === a ? "2px solid #e879f9" : "2px solid transparent",
                    }}>
                    {a}
                  </button>
                ))}
              </div>
            </div>

            {/* カラー選択 */}
            <div className="rounded-xl p-4" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
              <p className="text-sm font-bold mb-3">テーマカラー</p>
              <div className="flex gap-3">
                {COLOR_OPTIONS.map((c) => (
                  <button key={c} onClick={() => setForm({ ...form, color: c })}
                    className="w-8 h-8 rounded-full transition-all"
                    style={{
                      background: c,
                      ring: form.color === c ? `3px solid white` : "none",
                      outline: form.color === c ? `3px solid ${c}` : "none",
                      outlineOffset: "2px",
                    }} />
                ))}
              </div>
            </div>

            {/* フォーム */}
            <div className="space-y-3">
              {[
                { key: "name", label: "AIの名前", placeholder: "例: MIKA、KAITO、AI-HARUTO" },
                { key: "specialty", label: "専門スタイル", placeholder: "例: 韓国系ストリート・原宿系ガーリー" },
                { key: "bio", label: "プロフィール", placeholder: "例: SNS総フォロワー50万。Z世代を中心に人気急上昇中" },
                { key: "criteria", label: "採点基準", placeholder: "例: トレンド感・レイヤード・シューズとの相性を重視" },
              ].map(({ key, label, placeholder }) => (
                <div key={key}>
                  <label className="text-xs font-bold mb-1 block" style={{ color: "var(--muted)" }}>{label}</label>
                  <input
                    value={form[key as keyof typeof form] as string}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    placeholder={placeholder}
                    className="w-full px-4 py-3 rounded-xl text-sm"
                    style={{
                      background: "var(--card-bg)", border: "1px solid var(--card-border)",
                      color: "var(--foreground)", outline: "none",
                    }}
                  />
                </div>
              ))}
            </div>

            {/* プレビュー */}
            {form.name && (
              <div className="rounded-xl p-4" style={{ background: `${form.color}15`, border: `1px solid ${form.color}50` }}>
                <p className="text-xs font-bold mb-2" style={{ color: "var(--muted)" }}>プレビュー</p>
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{form.avatar}</span>
                  <div>
                    <p className="font-black">{form.name}</p>
                    <p className="text-sm" style={{ color: form.color }}>{form.specialty}</p>
                    <p className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>{form.bio}</p>
                  </div>
                </div>
              </div>
            )}

            <button
              onClick={handleCreateInfluencer}
              disabled={creating || !form.name || !form.specialty || !form.bio || !form.criteria}
              className="w-full py-4 rounded-xl font-black text-white text-lg transition-opacity"
              style={{
                background: "linear-gradient(135deg,#e879f9,#7c3aed)",
                opacity: (creating || !form.name) ? 0.5 : 1,
              }}>
              {creating ? "✨ 作成中..." : "✨ AIを作成する"}
            </button>
          </div>
        )}

        {/* === ランキングタブ === */}
        {tab === "ranking" && (
          <div className="space-y-5">
            <div className="text-center mb-2">
              <h2 className="text-xl font-black">🏆 AIインフルエンサー投票</h2>
              <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>
                一番「本物っぽい」AIはどれ？ 1位には特別バッジ贈呈
              </p>
            </div>

            {/* 1位特典バナー */}
            <div className="rounded-xl p-4"
              style={{ background: "linear-gradient(135deg,rgba(251,191,36,0.15),rgba(251,146,60,0.15))", border: "1px solid rgba(251,191,36,0.4)" }}>
              <div className="flex items-center gap-3">
                <span className="text-3xl">🏆</span>
                <div>
                  <p className="font-black">ランキング1位の特典</p>
                  <p className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>
                    👑 殿堂入りバッジ · 毎週リセットで競争継続 · STYLSCOREで紹介
                  </p>
                </div>
              </div>
            </div>

            {rankedCustoms.length === 0 ? (
              <div className="text-center py-10">
                <p className="text-4xl mb-3">🤖</p>
                <p className="font-bold">まだAIがいません</p>
                <p className="text-sm mt-1 mb-5" style={{ color: "var(--muted)" }}>「AI作成」タブで最初のAIを作ろう</p>
                <button onClick={() => setTab("create")}
                  className="px-6 py-3 rounded-xl font-bold text-white"
                  style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)" }}>
                  ✨ AI作成へ
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {rankedCustoms.map((inf, idx) => {
                  const rank = idx + 1;
                  const hasVoted = votes[inf.id];
                  return (
                    <div key={inf.id}
                      className="rounded-xl p-4"
                      style={{
                        background: rank === 1 ? "linear-gradient(135deg,rgba(251,191,36,0.1),rgba(251,146,60,0.1))" : "var(--card-bg)",
                        border: rank === 1 ? "2px solid rgba(251,191,36,0.5)" : `1px solid ${inf.color}30`,
                      }}>
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-black text-sm"
                          style={{ background: rank <= 3 ? "rgba(251,191,36,0.2)" : "var(--card-bg)", color: rank <= 3 ? "#fbbf24" : "var(--muted)" }}>
                          {getRankBadge(rank)}
                        </div>
                        <div className="text-2xl">{inf.avatar}</div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-black">{inf.name}</p>
                            {rank === 1 && <span className="text-xs px-2 py-0.5 rounded-full font-bold" style={{ background: "rgba(251,191,36,0.2)", color: "#fbbf24" }}>今週の覇者</span>}
                          </div>
                          <p className="text-xs" style={{ color: inf.color }}>{inf.specialty}</p>
                          <p className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>{inf.bio.slice(0, 40)}{inf.bio.length > 40 ? "…" : ""}</p>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <button
                            onClick={() => handleVote(inf.id)}
                            disabled={hasVoted}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
                            style={{
                              background: hasVoted ? "rgba(232,121,249,0.2)" : "linear-gradient(135deg,#e879f9,#7c3aed)",
                              color: hasVoted ? "#e879f9" : "white",
                              opacity: hasVoted ? 0.7 : 1,
                            }}>
                            {hasVoted ? "✓ 投票済" : "👍 投票"}
                          </button>
                          <p className="text-xs font-black" style={{ color: "#e879f9" }}>{inf.votes} 票</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <button onClick={() => setTab("create")}
              className="w-full py-3 rounded-xl font-bold text-sm"
              style={{ background: "var(--card-bg)", border: "1px dashed var(--card-border)" }}>
              ✨ 新しいAIを作る
            </button>
          </div>
        )}
      </div>
      <BottomNav />
    </main>
  );
}
