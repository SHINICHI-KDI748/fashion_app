import { NextRequest, NextResponse } from "next/server";

// ============================================================
// Meta (Instagram) Graph API – Content Publishing API
// 必要な環境変数:
//   INSTAGRAM_BUSINESS_ACCOUNT_ID  例: "17841400455970"
//   META_ACCESS_TOKEN              長期トークン（60日間有効）
//
// 取得手順:
//   1. https://developers.facebook.com でアプリを作成
//   2. Instagram Basic Display API を有効化
//   3. Instagram Professional Account を接続
//   4. アクセストークンを生成
// ============================================================
async function postToInstagram(
  imageUrl: string,
  caption: string
): Promise<{ success: boolean; postId?: string; error?: string }> {
  const accountId = process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID;
  const token = process.env.META_ACCESS_TOKEN;

  if (!accountId || !token) {
    return { success: false, error: "META credentials not configured" };
  }

  try {
    // Step 1: Create media container
    const containerRes = await fetch(
      `https://graph.facebook.com/v19.0/${accountId}/media`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image_url: imageUrl,
          caption,
          access_token: token,
        }),
      }
    );
    const container = await containerRes.json();
    if (!container.id) throw new Error(container.error?.message || "Container creation failed");

    // Step 2: Wait for processing then publish
    await new Promise((r) => setTimeout(r, 3000));

    const publishRes = await fetch(
      `https://graph.facebook.com/v19.0/${accountId}/media_publish`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          creation_id: container.id,
          access_token: token,
        }),
      }
    );
    const published = await publishRes.json();
    return { success: true, postId: published.id };
  } catch (err) {
    return { success: false, error: String(err) };
  }
}

// ============================================================
// TikTok Content Posting API
// 必要な環境変数:
//   TIKTOK_CLIENT_KEY    例: "awjv..."
//   TIKTOK_CLIENT_SECRET
//   TIKTOK_ACCESS_TOKEN  ユーザーアクセストークン
//
// 取得手順:
//   1. https://developers.tiktok.com でアプリを作成
//   2. Content Posting API の審査を申請（通常1-2週間）
//   3. OAuth 2.0 でユーザートークンを取得
// ============================================================
async function postToTikTok(
  videoUrl: string,
  caption: string
): Promise<{ success: boolean; postId?: string; error?: string }> {
  const accessToken = process.env.TIKTOK_ACCESS_TOKEN;

  if (!accessToken) {
    return { success: false, error: "TikTok credentials not configured" };
  }

  try {
    const res = await fetch("https://open.tiktokapis.com/v2/post/publish/video/init/", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json; charset=UTF-8",
      },
      body: JSON.stringify({
        post_info: {
          title: caption,
          privacy_level: "PUBLIC_TO_EVERYONE",
          disable_duet: false,
          disable_comment: false,
          disable_stitch: false,
        },
        source_info: {
          source: "PULL_FROM_URL",
          video_url: videoUrl,
        },
      }),
    });
    const data = await res.json();
    if (data.error?.code !== "ok") throw new Error(data.error?.message);
    return { success: true, postId: data.data?.publish_id };
  } catch (err) {
    return { success: false, error: String(err) };
  }
}

export async function POST(req: NextRequest) {
  // Basic auth check – internal cron or admin only
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { platform, imageUrl, videoUrl, caption } = await req.json();

  if (platform === "instagram") {
    if (!imageUrl) return NextResponse.json({ error: "imageUrl required" }, { status: 400 });
    const result = await postToInstagram(imageUrl, caption);
    return NextResponse.json(result);
  }

  if (platform === "tiktok") {
    if (!videoUrl) return NextResponse.json({ error: "videoUrl required" }, { status: 400 });
    const result = await postToTikTok(videoUrl, caption);
    return NextResponse.json(result);
  }

  return NextResponse.json({ error: "platform must be instagram or tiktok" }, { status: 400 });
}
