import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";

export const runtime = "nodejs";

const THEMES = [
  "今日のコーデ採点特集",
  "ミニマルスタイル",
  "モードコーデ",
  "韓国ファッション",
  "オールブラックコーデ",
  "トレンドカラー診断",
  "顔タイプ別コーデ",
  "ユーザー高得点紹介",
];

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const theme = searchParams.get("theme") || THEMES[new Date().getDay() % THEMES.length];
  const score = parseInt(searchParams.get("score") || "92");

  const grade =
    score >= 90 ? "S" : score >= 80 ? "A" : score >= 70 ? "B" : score >= 60 ? "C" : "D";

  const gradeColor =
    grade === "S" ? "#fbbf24" :
    grade === "A" ? "#e879f9" :
    grade === "B" ? "#7c3aed" :
    grade === "C" ? "#3b82f6" : "#6b7280";

  return new ImageResponse(
    (
      <div
        style={{
          width: 1080,
          height: 1080,
          background: "linear-gradient(135deg, #060606 0%, #120a1f 50%, #060606 100%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "Arial Black, Arial, sans-serif",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Decorative circles */}
        <div style={{ position: "absolute", top: -100, right: -100, width: 500, height: 500, borderRadius: "50%", background: "#7c3aed", opacity: 0.08, display: "flex" }} />
        <div style={{ position: "absolute", bottom: -80, left: -80, width: 400, height: 400, borderRadius: "50%", background: "#e879f9", opacity: 0.06, display: "flex" }} />

        {/* Top accent line */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 6, background: "linear-gradient(90deg, #e879f9, #7c3aed)", display: "flex" }} />

        {/* Logo */}
        <div style={{
          position: "absolute",
          top: 60,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          fontSize: 36,
          fontWeight: 900,
          letterSpacing: 10,
          background: "linear-gradient(90deg, #e879f9, #7c3aed)",
          backgroundClip: "text",
          color: "transparent",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}>
          STYLSCORE
        </div>

        {/* Theme label */}
        <div style={{
          position: "absolute",
          top: 120,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          fontSize: 20,
          color: "#888",
          letterSpacing: 4,
        }}>
          {theme.toUpperCase()}
        </div>

        {/* Grade badge */}
        <div style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 220,
          height: 220,
          borderRadius: "50%",
          border: `4px solid ${gradeColor}`,
          background: `${gradeColor}22`,
          fontSize: 160,
          fontWeight: 900,
          color: gradeColor,
          marginBottom: 40,
          lineHeight: 1,
        }}>
          {grade}
        </div>

        {/* Score */}
        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 20 }}>
          <span style={{ fontSize: 100, fontWeight: 900, color: "white", lineHeight: 1 }}>{score}</span>
          <span style={{ fontSize: 32, color: "#666" }}>/ 100</span>
        </div>

        {/* Tagline */}
        <div style={{
          fontSize: 24,
          color: "#aaa",
          letterSpacing: 2,
          marginBottom: 50,
        }}>
          AI Fashion Scoring
        </div>

        {/* CTA */}
        <div style={{
          padding: "16px 48px",
          background: "linear-gradient(90deg, #e879f9, #7c3aed)",
          borderRadius: 50,
          fontSize: 22,
          fontWeight: 700,
          color: "white",
          letterSpacing: 2,
        }}>
          コーデを採点する →
        </div>

        {/* Bottom URL */}
        <div style={{
          position: "absolute",
          bottom: 40,
          right: 60,
          fontSize: 18,
          color: "#444",
        }}>
          stylscore.app
        </div>
      </div>
    ),
    {
      width: 1080,
      height: 1080,
    }
  );
}
