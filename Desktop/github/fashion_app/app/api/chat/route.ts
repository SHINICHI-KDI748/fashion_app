import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const ipChatLimits = new Map<string, number>();
const FREE_CHAT_LIMIT = 5;
const PREMIUM_CHAT_LIMIT = 50;

function todayKey(ip: string) {
  return `${ip}:${new Date().toISOString().slice(0, 10)}`;
}

function checkChatLimit(ip: string, isPremium: boolean): boolean {
  const key = todayKey(ip);
  const count = ipChatLimits.get(key) ?? 0;
  const limit = isPremium ? PREMIUM_CHAT_LIMIT : FREE_CHAT_LIMIT;
  return count < limit;
}

function incrementChatLimit(ip: string) {
  const key = todayKey(ip);
  ipChatLimits.set(key, (ipChatLimits.get(key) ?? 0) + 1);
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown";
  const { message, isPremium = false, history = [], outfitLog = [] } = await req.json();

  if (!message || typeof message !== "string" || message.length > 500) {
    return NextResponse.json({ error: "Invalid message" }, { status: 400 });
  }

  if (!checkChatLimit(ip, isPremium)) {
    return NextResponse.json({ error: "Chat limit reached" }, { status: 429 });
  }

  try {
    const messages = [
      ...history.slice(-6).map((m: { role: string; content: string }) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
      { role: "user" as const, content: message },
    ];

    const outfitContext = outfitLog.length > 0
      ? `\n\n## ユーザーの過去採点ログ（直近${outfitLog.length}件）\n${outfitLog.map((e: { date: string; score: number; rank: string; keywords?: string[]; strengths?: string[]; improvements?: string[] }) =>
          `- ${e.date.slice(0,10)} ${e.rank}ランク(${e.score}点)${e.keywords ? ` [${e.keywords.join("・")}]` : ""}${e.strengths ? ` 強み:${e.strengths[0]}` : ""}`
        ).join("\n")}\nこのデータを参考にパーソナライズしたアドバイスをする。`
      : "";

    const response = await client.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 400,
      system: `あなたはSTYLSCOREの専属AIスタイリスト。Z世代向けのファッションアドバイザーとして、フレンドリーかつ的確なアドバイスをする。

特徴：
- トレンドに詳しく、韓国系・Y2K・ストリート・ミニマルなど幅広いジャンルをカバー
- 具体的なブランド名・アイテム名・価格帯を提示
- 「〜感」「〜め」「〜系」などZ世代らしい語彙を使う
- 否定的な表現は避け、前向きで建設的なアドバイス
- 返答は150字以内で簡潔に（箇条書き可）
- 採点してほしいと言われたらSTYLSCOREのメイン機能（写真採点）を促す
- 過去の採点ログがある場合はそれを踏まえたパーソナルなアドバイスをする${outfitContext}`,
      messages,
    });

    incrementChatLimit(ip);

    const text = response.content[0].type === "text" ? response.content[0].text : "";
    return NextResponse.json({ reply: text });
  } catch (e) {
    console.error("Chat error:", e);
    return NextResponse.json({ error: "AI response failed" }, { status: 500 });
  }
}
