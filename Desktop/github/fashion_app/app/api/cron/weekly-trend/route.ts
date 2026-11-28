import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

let cachedTrend: { data: TrendReport; generatedAt: number } | null = null;
const CACHE_TTL = 7 * 24 * 60 * 60 * 1000; // 1 week

export interface TrendReport {
  week: string;
  headline: string;
  topTrends: { name: string; desc: string; keywords: string[]; hotBrands: string[] }[];
  colorTrend: { name: string; palette: string[]; desc: string };
  tips: string[];
  generatedAt: string;
}

function getWeekLabel(): string {
  const now = new Date();
  const year = now.getFullYear();
  const startOfYear = new Date(year, 0, 1);
  const week = Math.ceil(((now.getTime() - startOfYear.getTime()) / 86400000 + startOfYear.getDay() + 1) / 7);
  return `${year}年 第${week}週`;
}

export async function GET(req: NextRequest) {
  const secret = req.headers.get("authorization");
  const isCron = secret === `Bearer ${process.env.CRON_SECRET}`;
  const isForced = req.nextUrl.searchParams.get("force") === "1";

  // Return cached if still valid (unless forced)
  if (!isForced && cachedTrend && Date.now() - cachedTrend.generatedAt < CACHE_TTL) {
    return NextResponse.json(cachedTrend.data);
  }

  // Only allow cron or force refresh
  if (!isCron && !isForced) {
    if (cachedTrend) return NextResponse.json(cachedTrend.data);
    return NextResponse.json({ error: "No trend data yet" }, { status: 404 });
  }

  try {
    const response = await client.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 1200,
      system: "あなたはZ世代向けファッションメディアの編集長。日本のSNSトレンドに精通している。",
      messages: [{
        role: "user",
        content: `今週（${getWeekLabel()}）のファッショントレンドレポートをJSON形式で生成してください。

以下の形式で返してください：
{
  "week": "${getWeekLabel()}",
  "headline": "今週のキャッチコピー（20字以内）",
  "topTrends": [
    {
      "name": "トレンド名",
      "desc": "説明（50字以内）",
      "keywords": ["キーワード1", "キーワード2", "キーワード3"],
      "hotBrands": ["ブランド1", "ブランド2"]
    }
  ],
  "colorTrend": {
    "name": "今週のカラートレンド名",
    "palette": ["色1", "色2", "色3"],
    "desc": "説明（40字以内）"
  },
  "tips": ["実践的なアドバイス1", "アドバイス2", "アドバイス3"],
  "generatedAt": "${new Date().toISOString()}"
}

topTrendsは3つ、tipsは3つ。JSONのみ返してください。`,
      }],
    });

    const text = response.content[0].type === "text" ? response.content[0].text : "";
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("Invalid JSON response");

    const data: TrendReport = JSON.parse(jsonMatch[0]);
    cachedTrend = { data, generatedAt: Date.now() };

    return NextResponse.json(data);
  } catch (e) {
    console.error("Trend generation error:", e);
    return NextResponse.json({ error: "Failed to generate trend" }, { status: 500 });
  }
}
