import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// IP-based rate limiting: 2 free diagnoses/day, 10 premium
const diagnoseLimits = new Map<string, number>();
const FREE_DIAGNOSE_LIMIT = 2;
const PREMIUM_DIAGNOSE_LIMIT = 10;

function diagnoseKey(ip: string) {
  return `${ip}:${new Date().toISOString().slice(0, 10)}`;
}

function checkDiagnoseLimit(ip: string, isPremium: boolean): boolean {
  const key = diagnoseKey(ip);
  const count = diagnoseLimits.get(key) ?? 0;
  return count < (isPremium ? PREMIUM_DIAGNOSE_LIMIT : FREE_DIAGNOSE_LIMIT);
}

function incrementDiagnoseLimit(ip: string) {
  const key = diagnoseKey(ip);
  diagnoseLimits.set(key, (diagnoseLimits.get(key) ?? 0) + 1);
}

export interface DiagnoseResult {
  skeletonType: "ストレート" | "ウェーブ" | "ナチュラル";
  skeletonDescription: string;
  personalColor: "スプリング" | "サマー" | "オータム" | "ウィンター";
  personalColorDescription: string;
  faceType: string;
  faceTypeDescription: string;
  bestColors: string[];
  avoidColors: string[];
  recommendedStyles: string[];
  avoidStyles: string[];
  recommendedItems: { item: string; reason: string }[];
  recommendedBrands: string[];
  overallAdvice: string;
  imagePrompt: string;
}

const SYSTEM = `あなたはプロの骨格診断士・パーソナルカラーアナリストです。
写真を見て以下を診断してください。

## 骨格診断（3タイプ）
- **ストレート**: 筋肉質・立体的・上重心。バスト・ウエスト・ヒップのメリハリが強い。
- **ウェーブ**: 曲線的・柔らかい・下重心。鎖骨・肩が薄く、腰の位置が低い。
- **ナチュラル**: フレーム感・骨感・関節が目立つ。肩幅があり直線的。

## パーソナルカラー（4シーズン）
- **スプリング（イエベ春）**: 明るく鮮やか・温かみのある黄みがかった色。コーラル・ライトイエロー・ピーチ。
- **サマー（ブルべ夏）**: 柔らかくくすんだ・涼しげな青みがかった色。ラベンダー・ローズ・ライトブルー。
- **オータム（イエベ秋）**: 深みのある・温かい・マットな黄みがかった色。カーキ・テラコッタ・マスタード。
- **ウィンター（ブルべ冬）**: 鮮やかでクリア・クールな青みがかった色。真っ白・ロイヤルブルー・深いワイン。

## 顔タイプ（例）
フェイスラインの形状（丸・卵・面長・ベース・逆三角形など）から顔タイプを判断。

必ず以下のJSON形式のみで返してください（説明文・マークダウン不要）：
{
  "skeletonType": "ストレート" | "ウェーブ" | "ナチュラル",
  "skeletonDescription": "診断根拠を2〜3文で",
  "personalColor": "スプリング" | "サマー" | "オータム" | "ウィンター",
  "personalColorDescription": "診断根拠を2〜3文で",
  "faceType": "卵形など",
  "faceTypeDescription": "顔の特徴を1〜2文で",
  "bestColors": ["色名1", "色名2", "色名3", "色名4", "色名5"],
  "avoidColors": ["色名1", "色名2", "色名3"],
  "recommendedStyles": ["スタイル1", "スタイル2", "スタイル3", "スタイル4"],
  "avoidStyles": ["スタイル1", "スタイル2"],
  "recommendedItems": [
    {"item": "アイテム名", "reason": "理由1文"},
    {"item": "アイテム名", "reason": "理由1文"},
    {"item": "アイテム名", "reason": "理由1文"},
    {"item": "アイテム名", "reason": "理由1文"}
  ],
  "recommendedBrands": ["ブランド1", "ブランド2", "ブランド3", "ブランド4"],
  "overallAdvice": "総合アドバイスを3〜4文で",
  "imagePrompt": "診断結果に合った理想コーデのMidjourney/DALL-E用英語プロンプト"
}`;

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown";
    const { imageBase64, mimeType = "image/jpeg", mode = "auto", isPremium = false } = await req.json();

    if (!imageBase64) {
      return NextResponse.json({ error: "画像が必要です" }, { status: 400 });
    }

    if (!checkDiagnoseLimit(ip, !!isPremium)) {
      return NextResponse.json(
        { error: isPremium ? "本日の診断上限(10回)に達しました" : "本日の無料診断枠(2回)を使い切りました。Premiumで無制限に診断できます。", limitReached: true },
        { status: 429 }
      );
    }

    incrementDiagnoseLimit(ip);

    const userMessage = mode === "face"
      ? "この写真の顔・フェイスラインを見て、骨格診断・パーソナルカラー・顔タイプを詳しく診断してください。"
      : "この写真の全身・顔・体型を見て、骨格診断・パーソナルカラー・顔タイプを詳しく診断してください。";

    const msg = await client.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 2000,
      system: SYSTEM,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: mimeType as "image/jpeg" | "image/png" | "image/webp" | "image/gif",
                data: imageBase64,
              },
            },
            { type: "text", text: userMessage },
          ],
        },
      ],
    });

    const textBlock = msg.content.find((c) => c.type === "text") as { type: "text"; text: string } | undefined;
    const text = textBlock?.text ?? "";
    const stripped = text.replace(/```(?:json)?\s*/gi, "").trim();
    const jsonMatch = stripped.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("Invalid JSON response from Claude");

    const result: DiagnoseResult = JSON.parse(jsonMatch[0]);
    return NextResponse.json(result);
  } catch (err) {
    console.error("[diagnose] error:", err);
    return NextResponse.json({ error: "診断に失敗しました" }, { status: 500 });
  }
}
