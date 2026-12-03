import { NextResponse } from "next/server";

// Vercel Cron Job – runs daily at 09:00 JST (00:00 UTC)
// vercel.json に以下を追加済み:
// { "crons": [{ "path": "/api/cron/social-post", "schedule": "0 0 * * *" }] }

const THEMES = [
  "今日のコーデ採点特集",
  "ミニマルスタイル",
  "モードコーデ",
  "韓国ファッション",
  "オールブラックコーデ",
  "トレンドカラー診断",
  "顔タイプ別おすすめコーデ",
  "ユーザー高得点コーデ紹介",
];

const TRENDING = [
  "#今日のコーデ",
  "#ファッション好きと繋がりたい",
  "#韓国ファッション",
  "#トレンド2026",
  "#ミニマルコーデ",
];

export async function GET(req: Request) {
  // Vercel Cron からのリクエストを認証
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://stylscore.vercel.app";
  const theme = THEMES[new Date().getDay() % THEMES.length];
  const trending = TRENDING[Math.floor(Math.random() * TRENDING.length)];

  try {
    // Step 1: Claude でコンテンツを生成
    const genRes = await fetch(`${baseUrl}/api/social/generate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.CRON_SECRET}`,
      },
      body: JSON.stringify({ theme, trending, score: Math.floor(Math.random() * 15) + 85 }),
    });

    if (!genRes.ok) throw new Error("Content generation failed");
    const content = await genRes.json();

    const results: Record<string, unknown> = { theme, generated: content };

    // Step 2: Instagram 投稿（APIキー設定済みの場合のみ実行）
    if (process.env.META_ACCESS_TOKEN && process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID) {
      const igCaption = `${content.instagram.caption}\n\n${content.instagram.hashtags.join(" ")}`;
      const igScore = Math.floor(Math.random() * 15) + 85;
      const igImageUrl = `${baseUrl}/api/og/daily?theme=${encodeURIComponent(theme)}&score=${igScore}`;
      const igRes = await fetch(`${baseUrl}/api/social/post`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.CRON_SECRET}`,
        },
        body: JSON.stringify({ platform: "instagram", imageUrl: igImageUrl, caption: igCaption }),
      });
      results.instagram = await igRes.json();
    } else {
      results.instagram = { skipped: true, reason: "META credentials not set" };
    }

    // Step 3: TikTok 投稿（APIキー設定済みの場合のみ実行）
    if (process.env.TIKTOK_ACCESS_TOKEN) {
      const ttCaption = `${content.tiktok.caption} ${content.tiktok.hashtags.join(" ")}`;
      // TikTokは動画が必要（静止画から動画を生成する場合は別途実装）
      results.tiktok = { skipped: true, reason: "Video URL required for TikTok" };
    } else {
      results.tiktok = { skipped: true, reason: "TikTok credentials not set" };
    }

    console.log("[cron/social-post] Done:", JSON.stringify(results, null, 2));
    return NextResponse.json({ success: true, ...results });
  } catch (err) {
    console.error("[cron/social-post] Error:", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
