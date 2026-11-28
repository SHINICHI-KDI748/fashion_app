"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";

export default function PostPage() {
  const router = useRouter();
  const [step, setStep] = useState<"select" | "edit">("select");
  const [preview, setPreview] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [tags, setTags] = useState("");
  const [sharing, setSharing] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setPreview(reader.result as string);
      setStep("edit");
    };
    reader.readAsDataURL(file);
  }

  function handleShare() {
    setSharing(true);
    setTimeout(() => {
      router.push("/feed");
    }, 1500);
  }

  if (step === "edit" && preview) {
    return (
      <div style={{ background: "var(--background)", minHeight: "100dvh", paddingBottom: "80px" }}>
        <header style={{
          position: "sticky", top: 0, zIndex: 40,
          background: "rgba(6,6,6,0.95)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid var(--card-border)",
          padding: "14px 16px",
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <button onClick={() => setStep("select")} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--muted-light)" }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
          <span style={{ fontFamily: "var(--font-serif)", fontSize: "17px", fontWeight: 300, letterSpacing: "0.1em", color: "var(--foreground)" }}>
            新規投稿
          </span>
          <button
            onClick={handleShare}
            disabled={sharing}
            style={{
              background: "var(--accent)",
              border: "none",
              borderRadius: "4px",
              padding: "8px 16px",
              color: "#060606",
              fontSize: "13px",
              fontWeight: 600,
              cursor: sharing ? "default" : "pointer",
              fontFamily: "var(--font-sans)",
              letterSpacing: "0.04em",
              opacity: sharing ? 0.7 : 1,
            }}
          >
            {sharing ? "投稿中..." : "シェア"}
          </button>
        </header>

        {/* Preview */}
        <div style={{ position: "relative" }}>
          <img src={preview} alt="preview" style={{ width: "100%", aspectRatio: "1", objectFit: "cover", display: "block" }} />
        </div>

        {/* Caption */}
        <div style={{ padding: "16px" }}>
          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="キャプションを書く..."
            rows={4}
            style={{
              width: "100%",
              background: "transparent",
              border: "none",
              borderBottom: "1px solid var(--card-border)",
              color: "var(--foreground)",
              fontSize: "14px",
              lineHeight: 1.6,
              resize: "none",
              outline: "none",
              fontFamily: "var(--font-sans)",
              paddingBottom: "16px",
            }}
          />

          <input
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="#タグを追加 (#ミニマル #ストリート ...)"
            style={{
              width: "100%",
              background: "transparent",
              border: "none",
              borderBottom: "1px solid var(--card-border)",
              color: "var(--accent)",
              fontSize: "13px",
              outline: "none",
              fontFamily: "var(--font-sans)",
              padding: "16px 0",
              marginTop: "4px",
            }}
          />

          {/* Options */}
          {[
            { label: "コーデを採点してから投稿", sub: "AIがスコアをつけます" },
            { label: "位置情報を追加", sub: "任意" },
            { label: "フォロワーに通知", sub: "フォロワー全員" },
          ].map((opt) => (
            <div key={opt.label} style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "16px 0",
              borderBottom: "1px solid var(--card-border)",
            }}>
              <div>
                <div style={{ fontSize: "14px", color: "var(--foreground)", fontFamily: "var(--font-sans)" }}>{opt.label}</div>
                <div style={{ fontSize: "12px", color: "var(--muted)", fontFamily: "var(--font-sans)", marginTop: "2px" }}>{opt.sub}</div>
              </div>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6"/>
              </svg>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: "var(--background)", minHeight: "100dvh", paddingBottom: "80px" }}>
      <header style={{
        position: "sticky", top: 0, zIndex: 40,
        background: "rgba(6,6,6,0.95)",
        backdropFilter: "blur(20px)",
        borderBottom: "1px solid var(--card-border)",
        padding: "16px 20px 12px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <span style={{
          fontFamily: "var(--font-serif)",
          fontSize: "18px", fontWeight: 300,
          letterSpacing: "0.1em", color: "var(--foreground)",
          textTransform: "uppercase",
        }}>
          New Post
        </span>
      </header>

      <div style={{ padding: "24px 16px", display: "flex", flexDirection: "column", gap: "16px" }}>
        {/* Upload */}
        <button
          onClick={() => fileRef.current?.click()}
          style={{
            width: "100%",
            aspectRatio: "1",
            background: "var(--card-bg)",
            border: "1px dashed var(--card-border)",
            borderRadius: "var(--radius-md)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "16px",
            cursor: "pointer",
          }}
        >
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
            <circle cx="8.5" cy="8.5" r="1.5"/>
            <polyline points="21 15 16 10 5 21"/>
          </svg>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: "15px", color: "var(--foreground)", fontFamily: "var(--font-sans)", marginBottom: "4px" }}>写真を選択</div>
            <div style={{ fontSize: "12px", color: "var(--muted)", fontFamily: "var(--font-sans)" }}>タップしてライブラリから選択</div>
          </div>
        </button>
        <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} style={{ display: "none" }} />

        {/* Quick actions */}
        <div style={{ display: "flex", gap: "10px" }}>
          {[
            { icon: "📸", label: "カメラで撮影" },
            { icon: "✨", label: "採点して投稿" },
          ].map((act) => (
            <button
              key={act.label}
              onClick={() => fileRef.current?.click()}
              style={{
                flex: 1,
                background: "var(--card-bg)",
                border: "1px solid var(--card-border)",
                borderRadius: "var(--radius-md)",
                padding: "16px 12px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "8px",
                cursor: "pointer",
              }}
            >
              <span style={{ fontSize: "24px" }}>{act.icon}</span>
              <span style={{ fontSize: "12px", color: "var(--muted)", fontFamily: "var(--font-sans)" }}>{act.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
