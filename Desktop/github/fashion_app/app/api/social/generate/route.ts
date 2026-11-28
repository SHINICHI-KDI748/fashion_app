import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export interface SocialContent {
  platform: "instagram" | "tiktok";
  caption: string;
  hashtags: string[];
  hookLine: string;        // 最初の1文（TikTokの冒頭テキスト用）
  cta: string;             // Call to action
  scheduledAt?: string;
  imagePrompt?: string;    // 画像生成のためのプロンプトヒント
}

const PROMPT = `あなたはSTYLSCORE（AIファッション採点アプリ）のSNSマーケター。
日本人Z世代向けにTikTokとInstagramの投稿コンテンツを自動生成します。

以下のコンテキストに基づいて投稿コンテンツを生成してください。

ルール：
- TikTok: 冒頭フック3秒で引き込む、テンポ感、タメ語OK
- Instagram: おしゃれ感、エディトリアル、共感・保存狙い
- ハッシュタグ: Instagram 10〜15個、TikTok 5〜8個
- CTAは必ずSTYLSCOREのダウンロード/利用誘導
- バイラル性を意識（トレンドワード使用可）

以下のJSON形式で返してください（他のテキストなし）：
{
  "instagram": {
    "platform": "instagram",
    "caption": "...",
    "hashtags": ["...", "..."],
    "hookLine": "...",
    "cta": "...",
    "imagePrompt": "..."
  },
  "tiktok": {
    "platform": "tiktok",
    "caption": "...",
    "hashtags": ["...", "..."],
    "hookLine": "...",
    "cta": "...",
    "imagePrompt": "..."
  }
}`;

export async function POST(req: NextRequest) {
  try {
    const { theme, score, style, trending } = await req.json();

    const context = [
      theme ? `テーマ: ${theme}` : "テーマ: 今日のコーデ採点",
      score ? `スコア例: ${score}点` : "",
      style ? `スタイル: ${style}` : "",
      trending ? `トレンドキーワード: ${trending}` : "",
      `今日の日付: ${new Date().toLocaleDateString("ja-JP")}`,
    ].filter(Boolean).join("\n");

    const msg = await client.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 1500,
      system: "You are a JSON-only responder. Always output valid JSON with no markdown, no code blocks, no explanations. Only raw JSON.",
      messages: [
        {
          role: "user",
          content: `${PROMPT}\n\nコンテキスト:\n${context}`,
        },
      ],
    });

    // Find the text block (may come after a thinking block)
    const textBlock = msg.content.find((c) => c.type === "text") as { type: "text"; text: string } | undefined;
    const text = textBlock?.text ?? "";
    // Strip markdown code blocks if present
    const stripped = text.replace(/```(?:json)?\s*/gi, "").trim();
    // Try to find JSON object
    const jsonMatch = stripped.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.error("[social/generate] No JSON found in:", text);
      throw new Error("Invalid JSON response");
    }

    const result = JSON.parse(jsonMatch[0]);
    return NextResponse.json(result);
  } catch (err) {
    console.error("Social generate error:", err);
    return NextResponse.json({ error: "生成に失敗しました" }, { status: 500 });
  }
}
