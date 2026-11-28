import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const PROMPT = `あなたはプロの顔タイプ診断士兼ファッションスタイリストです。
送られてきた顔写真を分析し、以下のJSON形式のみで返答してください（説明文なし）。

{
  "faceType": "<卵型|丸型|四角型|ベース型|逆三角型|ダイヤ型 のいずれか>",
  "faceTypeEmoji": "<顔タイプを表す絵文字1文字>",
  "features": ["<顔の特徴1>", "<特徴2>", "<特徴3>"],
  "fashionPersona": "<あなたは〇〇タイプ、で始まる20字以内の一言>",
  "recommendedStyles": ["<似合うスタイル1>", "<スタイル2>", "<スタイル3>", "<スタイル4>"],
  "recommendedColors": ["<似合う色1>", "<色2>", "<色3>", "<色4>"],
  "recommendedNecklines": ["<似合うネックライン1>", "<ネックライン2>", "<ネックライン3>"],
  "avoidStyles": ["<避けるべきスタイル1>", "<スタイル2>"],
  "hairSuggestion": "<似合うヘアスタイルの提案（1文）>",
  "overallAdvice": "<あなたの顔タイプに最も似合うコーデのポイント（2-3文、Z世代語で）>",
  "celebrities": ["<顔タイプが近い芸能人/モデル1>", "<2>"]
}

顔が写っていない場合や判定困難な場合はerrorフィールドにメッセージを返してください。`;

export async function POST(req: NextRequest) {
  try {
    const { image, mediaType = "image/jpeg" } = await req.json();
    if (!image) return NextResponse.json({ error: "画像が必要です" }, { status: 400 });

    const base64 = image.startsWith("data:") ? image.split(",")[1] : image;

    const msg = await client.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 1024,
      messages: [{
        role: "user",
        content: [
          { type: "image", source: { type: "base64", media_type: mediaType as "image/jpeg" | "image/png" | "image/webp", data: base64 } },
          { type: "text", text: PROMPT },
        ],
      }],
    });

    const text = (msg.content[0] as { type: string; text: string }).text.trim();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return NextResponse.json({ error: "解析に失敗しました" }, { status: 500 });
    return NextResponse.json(JSON.parse(jsonMatch[0]));
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "エラーが発生しました" }, { status: 500 });
  }
}
