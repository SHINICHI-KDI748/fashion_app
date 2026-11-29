"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import type { DiagnoseResult } from "@/app/api/diagnose/route";
import { useRateLimit } from "@/hooks/useRateLimit";

const DIAGNOSE_KEY = "stylscore_diagnose";
const FREE_DIAGNOSE_LIMIT = 2;

function getDiagnoseCount(): number {
  try {
    const raw = localStorage.getItem(DIAGNOSE_KEY);
    if (!raw) return 0;
    const { date, count } = JSON.parse(raw) as { date: string; count: number };
    return date === new Date().toISOString().slice(0, 10) ? count : 0;
  } catch { return 0; }
}

function incrementDiagnoseCount(): number {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const next = getDiagnoseCount() + 1;
    localStorage.setItem(DIAGNOSE_KEY, JSON.stringify({ date: today, count: next }));
    return next;
  } catch { return 0; }
}

// ---- Icons ----------------------------------------------------------------

const UploadIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
    <polyline points="17 8 12 3 7 8"/>
    <line x1="12" y1="3" x2="12" y2="15"/>
  </svg>
);

const FaceIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <path d="M8 14s1.5 2 4 2 4-2 4-2"/>
    <line x1="9" y1="9" x2="9.01" y2="9"/>
    <line x1="15" y1="9" x2="15.01" y2="9"/>
  </svg>
);

const BodyIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="5" r="2"/>
    <path d="M12 7v5"/>
    <path d="M8 10l4 2 4-2"/>
    <path d="M10 17v5"/>
    <path d="M14 17v5"/>
    <path d="M12 12v5"/>
  </svg>
);

// ---- Color chip -----------------------------------------------------------

const SKELETON_COLORS: Record<string, string> = {
  "ストレート": "#C4A882",
  "ウェーブ": "#A8C4C4",
  "ナチュラル": "#B8C4A8",
};

const SEASON_COLORS: Record<string, string> = {
  "スプリング": "#F4A460",
  "サマー": "#B0C4DE",
  "オータム": "#CD853F",
  "ウィンター": "#6A5ACD",
};

const SEASON_EN: Record<string, string> = {
  "スプリング": "SPRING",
  "サマー": "SUMMER",
  "オータム": "AUTUMN",
  "ウィンター": "WINTER",
};

// ---- Section card ---------------------------------------------------------

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{
      background: "var(--card-bg)",
      border: "1px solid var(--card-border)",
      borderRadius: "var(--radius-lg)",
      overflow: "hidden",
      marginBottom: "12px",
    }}>
      <div style={{
        padding: "10px 16px",
        borderBottom: "1px solid var(--card-border)",
        fontSize: "10px",
        color: "var(--accent)",
        letterSpacing: "0.12em",
        textTransform: "uppercase",
        fontFamily: "var(--font-sans)",
      }}>{label}</div>
      <div style={{ padding: "14px 16px" }}>{children}</div>
    </div>
  );
}

function Tag({ children, gold }: { children: React.ReactNode; gold?: boolean }) {
  return (
    <span style={{
      display: "inline-block",
      padding: "4px 10px",
      borderRadius: "20px",
      fontSize: "12px",
      fontFamily: "var(--font-sans)",
      background: gold ? "rgba(196,168,130,0.12)" : "var(--background)",
      border: `1px solid ${gold ? "rgba(196,168,130,0.4)" : "var(--card-border)"}`,
      color: gold ? "var(--accent)" : "var(--foreground)",
      margin: "3px",
    }}>{children}</span>
  );
}

// ---- Main page ------------------------------------------------------------

export default function DiagnosePage() {
  const [mode, setMode] = useState<"face" | "body">("body");
  const [image, setImage] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string>("");
  const [mimeType, setMimeType] = useState<string>("image/jpeg");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DiagnoseResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [diagnoseCount, setDiagnoseCount] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);
  const { isPremium } = useRateLimit();
  const premium = isPremium();

  useEffect(() => {
    setDiagnoseCount(getDiagnoseCount());
  }, []);

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const mime = file.type || "image/jpeg";
    setMimeType(mime);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      setImage(dataUrl);
      // strip data:image/xxx;base64, prefix
      setImageBase64(dataUrl.split(",")[1] ?? "");
      setResult(null);
      setError(null);
    };
    reader.readAsDataURL(file);
  }

  async function diagnose() {
    if (!imageBase64) return;
    if (!premium && diagnoseCount >= FREE_DIAGNOSE_LIMIT) {
      setError("本日の無料診断枠(2回)を使い切りました。Premiumで無制限に診断できます。");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64, mimeType, mode, isPremium: premium }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        if (res.status === 429) {
          setError(body.error ?? "本日の診断上限に達しました。Premiumで無制限に診断できます。");
          return;
        }
        throw new Error("診断に失敗しました");
      }
      const data = await res.json();
      setResult(data);
      setDiagnoseCount(incrementDiagnoseCount());
    } catch (err) {
      setError(String(err));
    } finally {
      setLoading(false);
    }
  }

  const skeletonColor = result ? SKELETON_COLORS[result.skeletonType] ?? "var(--accent)" : "var(--accent)";
  const seasonColor = result ? SEASON_COLORS[result.personalColor] ?? "var(--accent)" : "var(--accent)";

  return (
    <div style={{ background: "var(--background)", minHeight: "100dvh", paddingBottom: "90px" }}>
      {/* Header */}
      <header style={{
        position: "sticky", top: 0, zIndex: 40,
        background: "rgba(6,6,6,0.95)",
        backdropFilter: "blur(20px)",
        borderBottom: "1px solid var(--card-border)",
        padding: "16px 20px 12px",
      }}>
        <div>
          <span style={{
            fontFamily: "var(--font-serif)",
            fontSize: "18px",
            fontWeight: 300,
            letterSpacing: "0.1em",
            color: "var(--foreground)",
            textTransform: "uppercase",
          }}>Diagnosis</span>
          <div style={{
            fontSize: "11px",
            color: "var(--muted)",
            letterSpacing: "0.06em",
            marginTop: "2px",
            textTransform: "uppercase",
            fontFamily: "var(--font-sans)",
          }}>骨格 · パーソナルカラー · 顔タイプ</div>
        </div>
      </header>

      <div style={{ padding: "16px" }}>

        {/* Mode toggle */}
        <div style={{
          display: "flex",
          background: "var(--card-bg)",
          border: "1px solid var(--card-border)",
          borderRadius: "var(--radius-md)",
          padding: "4px",
          marginBottom: "16px",
          gap: "4px",
        }}>
          {([
            { key: "body", icon: <BodyIcon />, label: "全身診断" },
            { key: "face", icon: <FaceIcon />, label: "顔診断" },
          ] as const).map(({ key, icon, label }) => (
            <button
              key={key}
              onClick={() => setMode(key)}
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "6px",
                padding: "10px",
                borderRadius: "var(--radius-sm)",
                border: "none",
                background: mode === key ? "var(--accent)" : "transparent",
                color: mode === key ? "#060606" : "var(--muted)",
                fontSize: "13px",
                fontWeight: mode === key ? 600 : 400,
                fontFamily: "var(--font-sans)",
                cursor: "pointer",
                letterSpacing: "0.04em",
                transition: "all 0.2s",
              }}
            >
              {icon}
              {label}
            </button>
          ))}
        </div>

        {/* Upload area */}
        <div
          onClick={() => fileRef.current?.click()}
          style={{
            position: "relative",
            width: "100%",
            aspectRatio: mode === "face" ? "3/4" : "9/16",
            maxHeight: "460px",
            borderRadius: "var(--radius-lg)",
            border: image ? "1px solid var(--card-border)" : "2px dashed rgba(196,168,130,0.3)",
            background: image ? "transparent" : "var(--card-bg)",
            cursor: "pointer",
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: "16px",
          }}
        >
          {image ? (
            <>
              <img
                src={image}
                alt="診断用写真"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
              <div style={{
                position: "absolute",
                inset: 0,
                background: "linear-gradient(to top, rgba(6,6,6,0.6) 0%, transparent 50%)",
              }} />
              <div style={{
                position: "absolute",
                bottom: "12px",
                left: "50%",
                transform: "translateX(-50%)",
                fontSize: "11px",
                color: "rgba(240,237,232,0.7)",
                fontFamily: "var(--font-sans)",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                whiteSpace: "nowrap",
              }}>タップして変更</div>
            </>
          ) : (
            <div style={{ textAlign: "center", color: "var(--muted)" }}>
              <div style={{ marginBottom: "12px", color: "var(--accent)" }}>
                <UploadIcon />
              </div>
              <div style={{
                fontSize: "14px",
                fontFamily: "var(--font-sans)",
                color: "var(--foreground)",
                marginBottom: "6px",
              }}>
                {mode === "face" ? "顔写真をアップロード" : "全身写真をアップロード"}
              </div>
              <div style={{
                fontSize: "11px",
                color: "var(--muted)",
                fontFamily: "var(--font-sans)",
                letterSpacing: "0.04em",
              }}>
                {mode === "face"
                  ? "正面・自然光で撮影すると精度が上がります"
                  : "全身が写った写真で骨格・色味を診断します"}
              </div>
            </div>
          )}
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          style={{ display: "none" }}
          onChange={handleFile}
        />

        {/* Diagnose button */}
        {image && !loading && (
          <button
            onClick={diagnose}
            style={{
              width: "100%",
              background: "var(--accent)",
              border: "none",
              borderRadius: "var(--radius-sm)",
              padding: "14px",
              color: "#060606",
              fontSize: "14px",
              fontWeight: 600,
              fontFamily: "var(--font-sans)",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              cursor: "pointer",
              marginBottom: "20px",
            }}
          >
            ✦ 骨格 &amp; カラー診断
          </button>
        )}

        {/* Loading */}
        {loading && (
          <div style={{
            textAlign: "center",
            padding: "32px 0",
            color: "var(--muted)",
            fontFamily: "var(--font-sans)",
          }}>
            <div style={{
              width: "40px",
              height: "40px",
              borderRadius: "50%",
              border: "2px solid var(--card-border)",
              borderTopColor: "var(--accent)",
              animation: "spin 1s linear infinite",
              margin: "0 auto 16px",
            }} />
            <div style={{ fontSize: "13px", color: "var(--foreground)", marginBottom: "4px" }}>
              Claude が診断中...
            </div>
            <div style={{ fontSize: "11px", letterSpacing: "0.06em", textTransform: "uppercase" }}>
              骨格 · パーソナルカラー · 顔タイプを分析しています
            </div>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        )}

        {/* Free usage indicator */}
        {!premium && (
          <div style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "10px 14px",
            background: "rgba(196,168,130,0.06)",
            border: "1px solid rgba(196,168,130,0.2)",
            borderRadius: "var(--radius-md)",
            marginBottom: "12px",
            fontSize: "12px",
            fontFamily: "var(--font-sans)",
          }}>
            <span style={{ color: "var(--muted)" }}>
              本日の診断残り: <strong style={{ color: "var(--accent)" }}>{Math.max(0, FREE_DIAGNOSE_LIMIT - diagnoseCount)}回</strong>
            </span>
            <Link href="/premium" style={{
              color: "var(--accent)",
              fontSize: "11px",
              textDecoration: "none",
              letterSpacing: "0.06em",
            }}>
              💎 Premium →
            </Link>
          </div>
        )}

        {/* Error / limit reached */}
        {error && (
          <div style={{
            padding: "16px",
            background: error.includes("上限") || error.includes("使い切") ? "rgba(196,168,130,0.08)" : "rgba(239,68,68,0.08)",
            border: `1px solid ${error.includes("上限") || error.includes("使い切") ? "rgba(196,168,130,0.3)" : "rgba(239,68,68,0.3)"}`,
            borderRadius: "var(--radius-md)",
            marginBottom: "16px",
          }}>
            <div style={{ fontSize: "13px", fontFamily: "var(--font-sans)", color: error.includes("上限") || error.includes("使い切") ? "var(--accent)" : "#ef4444", marginBottom: "8px" }}>
              {error}
            </div>
            {(error.includes("上限") || error.includes("使い切")) && (
              <Link href="/premium" style={{
                display: "block",
                width: "100%",
                padding: "10px",
                background: "var(--accent)",
                color: "#060606",
                borderRadius: "var(--radius-sm)",
                textAlign: "center",
                textDecoration: "none",
                fontSize: "13px",
                fontWeight: 600,
                fontFamily: "var(--font-sans)",
              }}>
                💎 Premiumで無制限診断
              </Link>
            )}
          </div>
        )}

        {/* Results */}
        {result && !loading && (
          <div>
            {/* Type badges */}
            <div style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "10px",
              marginBottom: "12px",
            }}>
              {/* Skeleton */}
              <div style={{
                background: `${skeletonColor}14`,
                border: `1px solid ${skeletonColor}44`,
                borderRadius: "var(--radius-lg)",
                padding: "16px 14px",
                textAlign: "center",
              }}>
                <div style={{
                  fontSize: "10px",
                  color: "var(--muted)",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  fontFamily: "var(--font-sans)",
                  marginBottom: "6px",
                }}>骨格タイプ</div>
                <div style={{
                  fontSize: "22px",
                  fontFamily: "var(--font-serif)",
                  fontWeight: 300,
                  color: skeletonColor,
                  letterSpacing: "0.06em",
                  marginBottom: "4px",
                }}>{result.skeletonType}</div>
                <div style={{
                  fontSize: "10px",
                  color: "var(--muted)",
                  fontFamily: "var(--font-sans)",
                }}>SKELETON TYPE</div>
              </div>

              {/* Personal color */}
              <div style={{
                background: `${seasonColor}14`,
                border: `1px solid ${seasonColor}44`,
                borderRadius: "var(--radius-lg)",
                padding: "16px 14px",
                textAlign: "center",
              }}>
                <div style={{
                  fontSize: "10px",
                  color: "var(--muted)",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  fontFamily: "var(--font-sans)",
                  marginBottom: "6px",
                }}>パーソナルカラー</div>
                <div style={{
                  fontSize: "22px",
                  fontFamily: "var(--font-serif)",
                  fontWeight: 300,
                  color: seasonColor,
                  letterSpacing: "0.06em",
                  marginBottom: "4px",
                }}>{result.personalColor}</div>
                <div style={{
                  fontSize: "10px",
                  color: "var(--muted)",
                  fontFamily: "var(--font-sans)",
                }}>{SEASON_EN[result.personalColor] ?? result.personalColor}</div>
              </div>
            </div>

            {/* Face type */}
            <div style={{
              background: "var(--card-bg)",
              border: "1px solid var(--card-border)",
              borderRadius: "var(--radius-lg)",
              padding: "14px 16px",
              marginBottom: "12px",
              display: "flex",
              alignItems: "center",
              gap: "12px",
            }}>
              <div style={{
                width: "40px",
                height: "40px",
                borderRadius: "50%",
                background: "rgba(196,168,130,0.12)",
                border: "1px solid rgba(196,168,130,0.3)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}>
                <FaceIcon />
              </div>
              <div>
                <div style={{
                  fontSize: "10px",
                  color: "var(--muted)",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  fontFamily: "var(--font-sans)",
                  marginBottom: "2px",
                }}>顔タイプ</div>
                <div style={{
                  fontSize: "15px",
                  fontFamily: "var(--font-serif)",
                  fontWeight: 300,
                  color: "var(--accent)",
                  letterSpacing: "0.06em",
                }}>{result.faceType}</div>
                <div style={{
                  fontSize: "12px",
                  color: "var(--muted)",
                  fontFamily: "var(--font-sans)",
                  marginTop: "2px",
                  lineHeight: 1.5,
                }}>{result.faceTypeDescription}</div>
              </div>
            </div>

            {/* Skeleton description */}
            <Section label="骨格タイプの特徴">
              <p style={{ fontSize: "13px", lineHeight: 1.7, color: "var(--foreground)", fontFamily: "var(--font-sans)", margin: 0 }}>
                {result.skeletonDescription}
              </p>
            </Section>

            {/* Personal color description */}
            <Section label="パーソナルカラーの特徴">
              <p style={{ fontSize: "13px", lineHeight: 1.7, color: "var(--foreground)", fontFamily: "var(--font-sans)", margin: 0 }}>
                {result.personalColorDescription}
              </p>
            </Section>

            {/* Colors */}
            <Section label="似合う色 · 避ける色">
              <div style={{ marginBottom: "12px" }}>
                <div style={{
                  fontSize: "11px",
                  color: "var(--accent)",
                  letterSpacing: "0.08em",
                  fontFamily: "var(--font-sans)",
                  textTransform: "uppercase",
                  marginBottom: "8px",
                }}>◎ BEST COLORS</div>
                <div>{result.bestColors.map((c) => <Tag key={c} gold>{c}</Tag>)}</div>
              </div>
              <div>
                <div style={{
                  fontSize: "11px",
                  color: "var(--muted)",
                  letterSpacing: "0.08em",
                  fontFamily: "var(--font-sans)",
                  textTransform: "uppercase",
                  marginBottom: "8px",
                }}>△ AVOID</div>
                <div>{result.avoidColors.map((c) => <Tag key={c}>{c}</Tag>)}</div>
              </div>
            </Section>

            {/* Styles */}
            <Section label="おすすめスタイル">
              <div style={{ marginBottom: "12px" }}>
                <div style={{
                  fontSize: "11px",
                  color: "var(--accent)",
                  letterSpacing: "0.08em",
                  fontFamily: "var(--font-sans)",
                  textTransform: "uppercase",
                  marginBottom: "8px",
                }}>◎ RECOMMENDED</div>
                <div>{result.recommendedStyles.map((s) => <Tag key={s} gold>{s}</Tag>)}</div>
              </div>
              <div>
                <div style={{
                  fontSize: "11px",
                  color: "var(--muted)",
                  letterSpacing: "0.08em",
                  fontFamily: "var(--font-sans)",
                  textTransform: "uppercase",
                  marginBottom: "8px",
                }}>△ AVOID</div>
                <div>{result.avoidStyles.map((s) => <Tag key={s}>{s}</Tag>)}</div>
              </div>
            </Section>

            {/* Recommended items */}
            <Section label="取り入れたいアイテム">
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {result.recommendedItems.map((item, i) => (
                  <div key={i} style={{
                    display: "flex",
                    gap: "10px",
                    alignItems: "flex-start",
                  }}>
                    <div style={{
                      width: "24px",
                      height: "24px",
                      borderRadius: "50%",
                      background: "rgba(196,168,130,0.12)",
                      border: "1px solid rgba(196,168,130,0.3)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      fontSize: "11px",
                      color: "var(--accent)",
                      fontFamily: "var(--font-sans)",
                      fontWeight: 600,
                    }}>{i + 1}</div>
                    <div>
                      <div style={{
                        fontSize: "13px",
                        fontFamily: "var(--font-sans)",
                        color: "var(--foreground)",
                        fontWeight: 500,
                        marginBottom: "2px",
                      }}>{item.item}</div>
                      <div style={{
                        fontSize: "12px",
                        color: "var(--muted)",
                        fontFamily: "var(--font-sans)",
                        lineHeight: 1.5,
                      }}>{item.reason}</div>
                    </div>
                  </div>
                ))}
              </div>
            </Section>

            {/* Brands */}
            <Section label="おすすめブランド">
              <div>{result.recommendedBrands.map((b) => <Tag key={b} gold>{b}</Tag>)}</div>
            </Section>

            {/* Overall advice */}
            <Section label="総合アドバイス">
              <p style={{
                fontSize: "13px",
                lineHeight: 1.8,
                color: "var(--foreground)",
                fontFamily: "var(--font-sans)",
                margin: 0,
              }}>{result.overallAdvice}</p>
            </Section>

            {/* Retry */}
            <button
              onClick={() => { setResult(null); setImage(null); setImageBase64(""); }}
              style={{
                width: "100%",
                background: "transparent",
                border: "1px solid var(--card-border)",
                borderRadius: "var(--radius-sm)",
                padding: "12px",
                color: "var(--muted)",
                fontSize: "13px",
                fontFamily: "var(--font-sans)",
                cursor: "pointer",
                letterSpacing: "0.04em",
              }}
            >
              別の写真で診断する
            </button>
          </div>
        )}
      </div>

    </div>
  );
}
