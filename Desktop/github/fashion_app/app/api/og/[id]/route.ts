import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { FashionAnalysis } from "@/types/fashion";

function gradeLabel(score: number) {
  if (score >= 90) return { label: "S", color: "#fbbf24" };
  if (score >= 80) return { label: "A", color: "#e879f9" };
  if (score >= 70) return { label: "B", color: "#7c3aed" };
  if (score >= 60) return { label: "C", color: "#3b82f6" };
  return { label: "D", color: "#6b7280" };
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!supabaseUrl || supabaseUrl.includes("your_supabase")) {
    return new NextResponse("Supabase not configured", { status: 503 });
  }

  let score = 75;
  let label = "B";
  let gradeColor = "#7c3aed";
  let keywords: string[] = ["スタイリッシュ", "モダン"];
  let comment = "センスの良いコーディネート";
  let categories: { name: string; score: number; emoji: string }[] = [];

  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("scores")
      .select("overall_score, analysis")
      .eq("share_id", id)
      .eq("is_public", true)
      .single();

    if (data) {
      score = data.overall_score;
      const { label: l, color } = gradeLabel(score);
      label = l;
      gradeColor = color;
      const a = data.analysis as FashionAnalysis;
      keywords = a.styleKeywords?.slice(0, 3) ?? keywords;
      comment = a.overallComment ?? comment;
      categories = a.categories?.slice(0, 5) ?? [];
    }
  } catch {
    // fall through to default values
  }

  const svg = `<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#0a0a0a"/>
      <stop offset="100%" style="stop-color:#1a0a2e"/>
    </linearGradient>
    <linearGradient id="accent" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#e879f9"/>
      <stop offset="100%" style="stop-color:#7c3aed"/>
    </linearGradient>
    <linearGradient id="bar" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#e879f9;stop-opacity:0.8"/>
      <stop offset="100%" style="stop-color:#7c3aed;stop-opacity:0.8"/>
    </linearGradient>
  </defs>

  <!-- Background -->
  <rect width="1200" height="630" fill="url(#bg)"/>

  <!-- Decorative circles -->
  <circle cx="1100" cy="80" r="200" fill="#7c3aed" opacity="0.08"/>
  <circle cx="100" cy="550" r="150" fill="#e879f9" opacity="0.06"/>

  <!-- Top accent line -->
  <rect x="0" y="0" width="1200" height="4" fill="url(#accent)"/>

  <!-- STYLSCORE logo -->
  <text x="60" y="80" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="28" letter-spacing="6" fill="url(#accent)">STYLSCORE</text>

  <!-- Grade badge -->
  <circle cx="200" cy="300" r="120" fill="${gradeColor}" opacity="0.15"/>
  <circle cx="200" cy="300" r="115" fill="none" stroke="${gradeColor}" stroke-width="2" opacity="0.4"/>
  <text x="200" y="340" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="130" fill="${gradeColor}" text-anchor="middle">${label}</text>

  <!-- Score number -->
  <text x="400" y="260" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="96" fill="white">${score}</text>
  <text x="400" y="310" font-family="Arial,sans-serif" font-size="28" fill="#888">/ 100</text>

  <!-- Keywords -->
  ${keywords.map((kw, i) => `
  <rect x="${400 + i * 160}" y="340" width="${Math.min(kw.length * 18 + 24, 150)}" height="36" rx="18" fill="#e879f9" opacity="0.2"/>
  <text x="${400 + i * 160 + Math.min(kw.length * 9 + 12, 75)}" y="364" font-family="Arial,sans-serif" font-size="16" fill="#e879f9" text-anchor="middle">${kw}</text>
  `).join("")}

  <!-- Comment (truncated) -->
  <text x="400" y="430" font-family="Arial,sans-serif" font-size="20" fill="#aaa" xml:space="preserve">${comment.slice(0, 40)}${comment.length > 40 ? "…" : ""}</text>

  <!-- Category bars -->
  ${categories.slice(0, 5).map((cat, i) => {
    const barY = 490 + i * 0;
    const barW = Math.round((cat.score / 100) * 320);
    return `
  <text x="60" y="${470 + i * 32}" font-family="Arial,sans-serif" font-size="14" fill="#888">${cat.emoji} ${cat.name}</text>
  <rect x="220" y="${456 + i * 32}" width="320" height="14" rx="7" fill="#ffffff" opacity="0.08"/>
  <rect x="220" y="${456 + i * 32}" width="${barW}" height="14" rx="7" fill="url(#bar)"/>
  <text x="552" y="${470 + i * 32}" font-family="Arial Black,Arial,sans-serif" font-size="13" font-weight="900" fill="#e879f9">${cat.score}</text>
    `;
  }).join("")}

  <!-- Bottom watermark -->
  <text x="1140" y="615" font-family="Arial,sans-serif" font-size="14" fill="#444" text-anchor="end">stylscore.app</text>
</svg>`;

  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
