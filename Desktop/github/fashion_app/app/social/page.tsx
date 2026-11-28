"use client";

import { useState } from "react";

interface GeneratedContent {
  instagram: {
    caption: string;
    hashtags: string[];
    hookLine: string;
    cta: string;
    imagePrompt: string;
  };
  tiktok: {
    caption: string;
    hashtags: string[];
    hookLine: string;
    cta: string;
    imagePrompt: string;
  };
}

const THEMES = [
  "今日のコーデ採点特集",
  "ミニマルスタイル高得点の秘訣",
  "モードコーデで90点超え",
  "韓国ファッション×STYLSCOREで診断",
  "オールブラックコーデ最強説",
  "顔タイプ別おすすめコーデ",
  "ユーザー高得点ランキング",
];

const STATUS_CONFIG = {
  instagram: {
    color: "#E1306C",
    icon: "📸",
    setup: !!(typeof process !== "undefined"),
  },
  tiktok: {
    color: "#010101",
    icon: "🎵",
  },
};

export default function SocialPage() {
  const [theme, setTheme] = useState(THEMES[0]);
  const [score, setScore] = useState("92");
  const [style, setStyle] = useState("");
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState<GeneratedContent | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"instagram" | "tiktok">("instagram");

  async function generate() {
    setLoading(true);
    setContent(null);
    try {
      const res = await fetch("/api/social/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme, score: parseInt(score) || undefined, style }),
      });
      if (!res.ok) throw new Error("生成エラー");
      const data = await res.json();
      setContent(data);
    } catch (err) {
      alert("コンテンツ生成に失敗しました: " + err);
    } finally {
      setLoading(false);
    }
  }

  function copyText(text: string, key: string) {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(key);
      setTimeout(() => setCopied(null), 2000);
    });
  }

  const current = content?.[activeTab];

  return (
    <div style={{ background: "var(--background)", minHeight: "100dvh", paddingBottom: "80px" }}>
      {/* Header */}
      <header style={{
        position: "sticky", top: 0, zIndex: 40,
        background: "rgba(6,6,6,0.95)",
        backdropFilter: "blur(20px)",
        borderBottom: "1px solid var(--card-border)",
        padding: "16px 20px 12px",
      }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <span style={{ fontFamily: "var(--font-serif)", fontSize: "18px", fontWeight: 300, letterSpacing: "0.1em", color: "var(--foreground)", textTransform: "uppercase" }}>
              Social Autopilot
            </span>
            <div style={{ fontSize: "11px", color: "var(--muted)", letterSpacing: "0.06em", marginTop: "2px", textTransform: "uppercase" }}>
              毎日 09:00 JST 自動投稿
            </div>
          </div>
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "5px", padding: "4px 10px", borderRadius: "20px", border: "1px solid var(--card-border)", background: "var(--card-bg)" }}>
              <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "var(--success)", display: "block" }} />
              <span style={{ fontSize: "11px", color: "var(--muted-light)", fontFamily: "var(--font-sans)" }}>Cron active</span>
            </div>
          </div>
        </div>
      </header>

      {/* API Status */}
      <div style={{ padding: "16px 16px 0" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
          {[
            { label: "Instagram API", key: "META_ACCESS_TOKEN", platform: "instagram" },
            { label: "TikTok API", key: "TIKTOK_ACCESS_TOKEN", platform: "tiktok" },
          ].map((item) => (
            <div key={item.key} style={{
              background: "var(--card-bg)",
              border: "1px solid var(--card-border)",
              borderRadius: "var(--radius-md)",
              padding: "12px",
              display: "flex", alignItems: "center", gap: "8px",
            }}>
              <span style={{ fontSize: "18px" }}>{item.platform === "instagram" ? "📸" : "🎵"}</span>
              <div>
                <div style={{ fontSize: "12px", fontWeight: 500, color: "var(--foreground)", fontFamily: "var(--font-sans)" }}>{item.label}</div>
                <div style={{ fontSize: "10px", color: "var(--warning)", fontFamily: "var(--font-sans)", marginTop: "2px", letterSpacing: "0.04em" }}>
                  APIキー未設定
                </div>
              </div>
            </div>
          ))}
        </div>

        <div style={{
          marginTop: "12px",
          padding: "12px 14px",
          background: "rgba(196,168,130,0.06)",
          border: "1px solid rgba(196,168,130,0.2)",
          borderRadius: "var(--radius-md)",
          fontSize: "12px",
          color: "var(--muted-light)",
          lineHeight: 1.6,
          fontFamily: "var(--font-sans)",
        }}>
          <strong style={{ color: "var(--accent)" }}>APIキー取得後</strong>、Vercelの環境変数に追加するだけで自動投稿が開始されます。<br />
          それまではコンテンツ生成 → 手動コピーでSNS運用できます。
        </div>
      </div>

      {/* Content Generator */}
      <div style={{ padding: "16px" }}>
        <div style={{
          background: "var(--card-bg)",
          border: "1px solid var(--card-border)",
          borderRadius: "var(--radius-md)",
          overflow: "hidden",
        }}>
          <div style={{ padding: "14px 16px", borderBottom: "1px solid var(--card-border)" }}>
            <span style={{ fontSize: "12px", color: "var(--accent)", letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: "var(--font-sans)" }}>
              Content Generator
            </span>
          </div>
          <div style={{ padding: "16px", display: "flex", flexDirection: "column", gap: "12px" }}>
            {/* Theme */}
            <div>
              <label style={{ fontSize: "11px", color: "var(--muted)", letterSpacing: "0.08em", textTransform: "uppercase", fontFamily: "var(--font-sans)", display: "block", marginBottom: "6px" }}>
                テーマ
              </label>
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                style={{
                  width: "100%",
                  background: "var(--background)",
                  border: "1px solid var(--card-border)",
                  borderRadius: "var(--radius-sm)",
                  padding: "10px 12px",
                  color: "var(--foreground)",
                  fontSize: "13px",
                  fontFamily: "var(--font-sans)",
                  outline: "none",
                }}
              >
                {THEMES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              <div>
                <label style={{ fontSize: "11px", color: "var(--muted)", letterSpacing: "0.08em", textTransform: "uppercase", fontFamily: "var(--font-sans)", display: "block", marginBottom: "6px" }}>
                  スコア例
                </label>
                <input
                  type="number"
                  value={score}
                  onChange={(e) => setScore(e.target.value)}
                  min="1" max="100"
                  style={{
                    width: "100%",
                    background: "var(--background)",
                    border: "1px solid var(--card-border)",
                    borderRadius: "var(--radius-sm)",
                    padding: "10px 12px",
                    color: "var(--foreground)",
                    fontSize: "13px",
                    fontFamily: "var(--font-sans)",
                    outline: "none",
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: "11px", color: "var(--muted)", letterSpacing: "0.08em", textTransform: "uppercase", fontFamily: "var(--font-sans)", display: "block", marginBottom: "6px" }}>
                  スタイル
                </label>
                <input
                  type="text"
                  value={style}
                  onChange={(e) => setStyle(e.target.value)}
                  placeholder="例: ミニマル"
                  style={{
                    width: "100%",
                    background: "var(--background)",
                    border: "1px solid var(--card-border)",
                    borderRadius: "var(--radius-sm)",
                    padding: "10px 12px",
                    color: "var(--foreground)",
                    fontSize: "13px",
                    fontFamily: "var(--font-sans)",
                    outline: "none",
                  }}
                />
              </div>
            </div>

            <button
              onClick={generate}
              disabled={loading}
              style={{
                width: "100%",
                background: loading ? "var(--card-bg-hover)" : "var(--accent)",
                border: "none",
                borderRadius: "var(--radius-sm)",
                padding: "14px",
                color: loading ? "var(--muted)" : "#060606",
                fontSize: "14px",
                fontWeight: 600,
                cursor: loading ? "default" : "pointer",
                fontFamily: "var(--font-sans)",
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
              }}
            >
              {loading ? (
                <>
                  <span className="animate-spin" style={{ display: "inline-block", width: "14px", height: "14px", border: "2px solid var(--muted)", borderTopColor: "transparent", borderRadius: "50%" }} />
                  Claude が生成中...
                </>
              ) : "✦ コンテンツを生成"}
            </button>
          </div>
        </div>

        {/* Generated Content */}
        {content && (
          <div style={{ marginTop: "16px" }}>
            {/* Platform tabs */}
            <div style={{ display: "flex", borderBottom: "1px solid var(--card-border)", marginBottom: "16px" }}>
              {(["instagram", "tiktok"] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setActiveTab(p)}
                  style={{
                    flex: 1,
                    background: "none",
                    border: "none",
                    borderBottom: activeTab === p ? "2px solid var(--accent)" : "2px solid transparent",
                    padding: "10px",
                    color: activeTab === p ? "var(--foreground)" : "var(--muted)",
                    fontSize: "13px",
                    fontWeight: activeTab === p ? 600 : 400,
                    cursor: "pointer",
                    fontFamily: "var(--font-sans)",
                    letterSpacing: "0.04em",
                    textTransform: "uppercase",
                    marginBottom: "-1px",
                  }}
                >
                  {p === "instagram" ? "📸 Instagram" : "🎵 TikTok"}
                </button>
              ))}
            </div>

            {current && (
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {/* Hook */}
                <ContentCard
                  label="フック（冒頭テキスト）"
                  text={current.hookLine}
                  onCopy={() => copyText(current.hookLine, "hook")}
                  copied={copied === "hook"}
                />

                {/* Caption */}
                <ContentCard
                  label="キャプション"
                  text={current.caption}
                  onCopy={() => copyText(current.caption, "caption")}
                  copied={copied === "caption"}
                  multiline
                />

                {/* Hashtags */}
                <ContentCard
                  label="ハッシュタグ"
                  text={current.hashtags.join(" ")}
                  onCopy={() => copyText(current.hashtags.join(" "), "tags")}
                  copied={copied === "tags"}
                />

                {/* CTA */}
                <ContentCard
                  label="CTA（行動喚起）"
                  text={current.cta}
                  onCopy={() => copyText(current.cta, "cta")}
                  copied={copied === "cta"}
                />

                {/* Image prompt */}
                {current.imagePrompt && (
                  <ContentCard
                    label="画像プロンプト（DALL-E / Midjourney用）"
                    text={current.imagePrompt}
                    onCopy={() => copyText(current.imagePrompt, "img")}
                    copied={copied === "img"}
                  />
                )}

                {/* Copy all */}
                <button
                  onClick={() => copyText(
                    `${current.hookLine}\n\n${current.caption}\n\n${current.cta}\n\n${current.hashtags.join(" ")}`,
                    "all"
                  )}
                  style={{
                    width: "100%",
                    background: "transparent",
                    border: "1px solid var(--accent)",
                    borderRadius: "var(--radius-sm)",
                    padding: "12px",
                    color: "var(--accent)",
                    fontSize: "13px",
                    fontWeight: 500,
                    cursor: "pointer",
                    fontFamily: "var(--font-sans)",
                    letterSpacing: "0.04em",
                  }}
                >
                  {copied === "all" ? "✓ コピーしました" : "全文をコピー"}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function ContentCard({
  label,
  text,
  onCopy,
  copied,
  multiline,
}: {
  label: string;
  text: string;
  onCopy: () => void;
  copied: boolean;
  multiline?: boolean;
}) {
  return (
    <div style={{
      background: "var(--card-bg)",
      border: "1px solid var(--card-border)",
      borderRadius: "var(--radius-md)",
      overflow: "hidden",
    }}>
      <div style={{ padding: "10px 14px", borderBottom: "1px solid var(--card-border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: "10px", color: "var(--muted)", letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: "var(--font-sans)" }}>{label}</span>
        <button
          onClick={onCopy}
          style={{ background: "none", border: "none", cursor: "pointer", fontSize: "11px", color: copied ? "var(--success)" : "var(--accent)", fontFamily: "var(--font-sans)", letterSpacing: "0.04em" }}
        >
          {copied ? "✓ コピー済み" : "コピー"}
        </button>
      </div>
      <div style={{ padding: "12px 14px" }}>
        <p style={{
          margin: 0,
          fontSize: "13px",
          color: "var(--foreground)",
          lineHeight: multiline ? 1.7 : 1.4,
          fontFamily: "var(--font-sans)",
          whiteSpace: multiline ? "pre-wrap" : "normal",
        }}>{text}</p>
      </div>
    </div>
  );
}
