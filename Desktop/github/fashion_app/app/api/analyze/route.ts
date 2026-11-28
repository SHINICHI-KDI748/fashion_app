import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";
import type { FashionAnalysis } from "@/types/fashion";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// In-memory rate limit: { "ip:date": count }
const ipLimits = new Map<string, number>();
const FREE_LIMIT = 3;
const PREMIUM_LIMIT = 30;

function todayKey(ip: string) {
  return `${ip}:${new Date().toISOString().slice(0, 10)}`;
}

function checkRateLimit(ip: string, isPremium: boolean): boolean {
  const key = todayKey(ip);
  const count = ipLimits.get(key) ?? 0;
  const limit = isPremium ? PREMIUM_LIMIT : FREE_LIMIT;
  return count < limit;
}

function incrementRateLimit(ip: string) {
  const key = todayKey(ip);
  ipLimits.set(key, (ipLimits.get(key) ?? 0) + 1);
  if (ipLimits.size > 10000) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    for (const k of ipLimits.keys()) {
      if (k.endsWith(`:${yesterday}`)) ipLimits.delete(k);
    }
  }
}

const SYSTEM_PROMPT = `あなたは東京・原宿・渋谷・済州島（韓国）を行き来するZ世代のファッションディレクターです。
TikTok・Instagram Reels・YouTube Shortsで200万フォロワーを持ち、毎週のコーデ診断動画が平均50万再生されます。
韓国ファッション・Y2K・ストリートウェア・ミニマリズム・ヴィンテージの全ジャンルに精通しています。

採点ポリシー（v3 - SNSバズ最適化版）：
- 厳しく正直に。平均的なコーデは45-60点、良いコーデ70-80点、優れたコーデ80-90点、神コーデ90点以上
- 写真で見えるアイテムを具体的に特定して言及する（例：「オーバーサイズの黒パーカー」「テーパードのデニムスラックス」）
- 総合コメントは「これ刺さりすぎる」とスクショ保存したくなる一言。Z世代語を自然に使用（エモい・エグい・やばい・神・沼・バズる・ エモコーデ・テイスト・統一感・抜け感）
- styleKeywordsはTikTok・Instagramで実際に検索されるハッシュタグ（韓国系なら#韓国ファッション#オルチャン、Y2Kなら#Y2Kコーデ#2000年代ファッション等）
- ブランド提案は価格バランスを意識（GU/H&Mから始まり、ZARA→COS→IENA→Theory→高級ブランドの順）
- 改善案は買い物リスト的に具体的（「GUのワイドデニムに替えるだけで〇〇になる」レベル）
- viralCommentは実際にTikTokコメント欄に書かれそうな短い一言（15文字以内）
- 返答はJSONのみ（前後に説明文なし）`;

const ANALYSIS_PROMPT = `このコーディネートを詳細に分析し、以下のJSON形式のみで返答してください。

{
  "overallScore": <0-100の整数（採点基準を厳密に適用。甘くしない）>,
  "overallComment": "<Z世代のスタイリストが「え待って、このコーデ〇〇じゃん」と言うような的確で刺さるコメント（2-3文）。SNSにそのまま貼られるようなシャープさ>",
  "styleKeywords": ["<#付きのInstagramハッシュタグ風キーワード1>", "<キーワード2>", "<キーワード3>", "<キーワード4>"],
  "categories": [
    {"name": "バランス", "score": <0-100>, "comment": "<上下・インナー・アウターのボリューム感と比率について具体的に>", "emoji": "⚖️"},
    {"name": "色彩", "score": <0-100>, "comment": "<使用色の組み合わせと配色テクニックについて具体的に>", "emoji": "🎨"},
    {"name": "トレンド感", "score": <0-100>, "comment": "<2024-2025トレンドとの合致度を具体的に>", "emoji": "✨"},
    {"name": "着こなし", "score": <0-100>, "comment": "<サイズ感・シルエット・ディテールの活かし方を具体的に>", "emoji": "👑"},
    {"name": "TPO適正", "score": <0-100>, "comment": "<このコーデが映えるシーンと合わない場面を具体的に>", "emoji": "🎯"}
  ],
  "strengths": [
    "<具体的な強み1（例：白シャツのタックインでウエストを強調している）>",
    "<具体的な強み2>",
    "<具体的な強み3>"
  ],
  "improvements": [
    "<具体的改善案1（例：ボトムスのテーパードシルエットをワイドに変えるとよりトレンド感が出る）>",
    "<具体的改善案2（追加・変更すべきアイテムや着こなしを明記）>"
  ],
  "brandSuggestions": [
    {"name": "<日本で購入可能なブランド名>", "priceRange": "¥¥¥（高級）", "reason": "<このコーデのスタイルと合う具体的な理由>", "category": "<トップス/ボトムス/シューズ/アウターなど>"},
    {"name": "<ブランド名>", "priceRange": "¥¥（中価格）", "reason": "<理由>", "category": "<カテゴリ>"},
    {"name": "<ブランド名>", "priceRange": "¥（プチプラ）", "reason": "<理由>", "category": "<カテゴリ>"}
  ],
  "itemSuggestions": [
    {"item": "<具体的なアイテム名（例：オーバーサイズのリネンジャケット）>", "description": "<なぜこのコーデに合うか・どう合わせるかを具体的に>", "priority": "high"},
    {"item": "<アイテム名>", "description": "<説明>", "priority": "medium"},
    {"item": "<アイテム名>", "description": "<説明>", "priority": "low"}
  ],
  "viralComment": "<このコーデを見た人がTikTokのコメント欄に書きそうな一言（例：「これ沼りすぎ」「神コーデ認定」「どこで買えるの？」）>",
  "seasonTrend": "<2024-2025シーズンのトレンドとの関連性、このコーデのトレンド寿命を具体的に>",
  "colorPalette": ["<メインカラー（具体的な色名）>", "<サブカラー>", "<アクセントカラー>"]
}`;

const MAX_SIZE_MB = 4;

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? req.headers.get("x-real-ip") ?? "unknown";
    const { image, mediaType, persona, isPremium } = await req.json();

    if (!checkRateLimit(ip, !!isPremium)) {
      return NextResponse.json(
        { error: isPremium ? "本日の上限(30回)に達しました" : "本日の無料枠(3回)を使い切りました。Premiumにアップグレードしてください。" },
        { status: 429 }
      );
    }

    if (!image || !mediaType) {
      return NextResponse.json({ error: "画像データが必要です" }, { status: 400 });
    }

    const validTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
    if (!validTypes.includes(mediaType)) {
      return NextResponse.json({ error: "JPEG、PNG、WebP形式の画像を使用してください" }, { status: 400 });
    }

    const sizeBytes = Buffer.byteLength(image, "base64");
    if (sizeBytes > MAX_SIZE_MB * 1024 * 1024) {
      return NextResponse.json({ error: "画像サイズは4MB以下にしてください" }, { status: 400 });
    }

    const systemPrompt = persona
      ? `${SYSTEM_PROMPT}\n\n採点ペルソナ: ${persona}`
      : SYSTEM_PROMPT;

    const response = await client.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 4096,
      system: systemPrompt,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: mediaType as "image/jpeg" | "image/png" | "image/gif" | "image/webp",
                data: image,
              },
            },
            { type: "text", text: ANALYSIS_PROMPT },
          ],
        },
      ],
    });

    let jsonText = "";
    for (const block of response.content) {
      if (block.type === "text") { jsonText = block.text; break; }
    }

    const jsonMatch = jsonText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("分析結果の解析に失敗しました");

    const analysis: FashionAnalysis = JSON.parse(jsonMatch[0]);
    incrementRateLimit(ip);
    return NextResponse.json(analysis);
  } catch (e) {
    console.error("Analysis error:", e);
    if (e instanceof SyntaxError) {
      return NextResponse.json({ error: "分析結果の解析に失敗しました" }, { status: 500 });
    }
    const msg = e instanceof Error ? e.message : "分析中にエラーが発生しました";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
