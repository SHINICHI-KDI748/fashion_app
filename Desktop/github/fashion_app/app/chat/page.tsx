"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRateLimit } from "@/hooks/useRateLimit";
import { useHistory } from "@/hooks/useHistory";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const SUGGESTIONS = [
  "今日何を着ればいい？",
  "デートにオススメのコーデは？",
  "春のトレンドを教えて",
  "オフィスカジュアルのポイントは？",
  "韓国系コーデのやり方は？",
];

const CHAT_LIMIT_KEY = "stylscore_chat";
const FREE_CHAT_LIMIT = 5;
const PREMIUM_CHAT_LIMIT = 50;

function getChatCount(): number {
  try {
    const raw = localStorage.getItem(CHAT_LIMIT_KEY);
    if (!raw) return 0;
    const { date, count } = JSON.parse(raw) as { date: string; count: number };
    const today = new Date().toISOString().slice(0, 10);
    return date === today ? count : 0;
  } catch { return 0; }
}

function incrementChatCount(): number {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const next = getChatCount() + 1;
    localStorage.setItem(CHAT_LIMIT_KEY, JSON.stringify({ date: today, count: next }));
    return next;
  } catch { return 0; }
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [chatCount, setChatCount] = useState(0);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { isPremium } = useRateLimit();
  const premium = isPremium();
  const { history: outfitHistory } = useHistory();
  const freeLimit = FREE_CHAT_LIMIT;

  useEffect(() => {
    // Load persisted chat count
    setChatCount(getChatCount());
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;
    if (!premium && chatCount >= freeLimit) return;

    const userMsg: Message = { role: "user", content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const outfitLog = outfitHistory.slice(0, 10).map((e) => ({
        date: e.date,
        score: e.analysis.overallScore,
        rank: e.analysis.overallScore >= 90 ? "S" : e.analysis.overallScore >= 80 ? "A" : e.analysis.overallScore >= 70 ? "B" : e.analysis.overallScore >= 60 ? "C" : "D",
        keywords: e.analysis.styleKeywords?.slice(0, 3),
        strengths: e.analysis.strengths?.slice(0, 1),
      }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          isPremium: premium,
          history: messages.slice(-6),
          outfitLog,
        }),
      });

      const data = await res.json();
      if (data.reply) {
        setMessages(prev => [...prev, { role: "assistant", content: data.reply }]);
        setChatCount(incrementChatCount());
      }
    } catch {
      setMessages(prev => [...prev, { role: "assistant", content: "通信エラーが発生しました。もう一度試してください。" }]);
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const remaining = premium ? 50 - chatCount : freeLimit - chatCount;
  const isLimitReached = !premium && chatCount >= freeLimit;

  return (
    <main className="min-h-dvh flex flex-col" style={{ background: "var(--background)" }}>
      <header className="sticky top-0 z-40 flex items-center gap-3 px-4 py-3"
        style={{ background: "rgba(10,10,10,0.9)", backdropFilter: "blur(12px)", borderBottom: "1px solid var(--card-border)" }}>
        <Link href="/" className="text-sm" style={{ color: "var(--muted)" }}>←</Link>
        <div className="flex-1">
          <p className="font-black text-sm">🤖 AIスタイリスト相談</p>
          <p className="text-xs" style={{ color: "var(--muted)" }}>
            {premium ? `残り${remaining}回` : `無料${remaining}回残り`}
          </p>
        </div>
        {!premium && (
          <Link href="/premium"
            className="text-xs px-3 py-1.5 rounded-full font-bold"
            style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)", color: "white" }}>
            無制限に
          </Link>
        )}
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3 pb-32">
        {messages.length === 0 && (
          <div className="text-center pt-8">
            <div className="text-5xl mb-3">👗</div>
            <p className="font-bold mb-1">何でも聞いてね！</p>
            <p className="text-sm mb-6" style={{ color: "var(--muted)" }}>
              コーデの悩みをAIスタイリストが解決します
            </p>
            <div className="flex flex-col gap-2">
              {SUGGESTIONS.map(s => (
                <button key={s}
                  onClick={() => sendMessage(s)}
                  className="py-2.5 px-4 rounded-xl text-sm font-medium text-left"
                  style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)", color: "var(--foreground)" }}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            {msg.role === "assistant" && (
              <div className="w-7 h-7 rounded-full flex items-center justify-center text-sm mr-2 flex-shrink-0 self-end mb-1"
                style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)" }}>
                🤖
              </div>
            )}
            <div
              className="max-w-xs px-4 py-3 rounded-2xl text-sm leading-relaxed"
              style={msg.role === "user"
                ? { background: "linear-gradient(135deg,#e879f9,#7c3aed)", color: "white", borderBottomRightRadius: 4 }
                : { background: "var(--card-bg)", border: "1px solid var(--card-border)", borderBottomLeftRadius: 4 }
              }>
              {msg.content}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-sm mr-2 flex-shrink-0"
              style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)" }}>🤖</div>
            <div className="px-4 py-3 rounded-2xl" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
              <div className="flex gap-1">
                {[0, 1, 2].map(d => (
                  <div key={d} className="w-2 h-2 rounded-full"
                    style={{ background: "#e879f9", animation: `bounce 1s ${d * 0.2}s infinite` }} />
                ))}
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {isLimitReached ? (
        <div className="fixed bottom-16 inset-x-0 p-4"
          style={{ background: "rgba(10,10,10,0.95)", borderTop: "1px solid var(--card-border)" }}>
          <div className="max-w-lg mx-auto text-center">
            <p className="text-sm mb-2" style={{ color: "var(--muted)" }}>
              無料の相談回数を使い切りました
            </p>
            <Link href="/premium"
              className="inline-block w-full py-3 rounded-xl font-bold text-white text-sm"
              style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)" }}>
              💎 Premium で無制限に相談する
            </Link>
          </div>
        </div>
      ) : (
        <div className="fixed bottom-16 inset-x-0 p-3"
          style={{ background: "rgba(10,10,10,0.95)", borderTop: "1px solid var(--card-border)" }}>
          <div className="max-w-lg mx-auto flex gap-2">
            <input
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), sendMessage(input))}
              placeholder="コーデの相談を入力..."
              className="flex-1 px-4 py-3 rounded-xl text-sm outline-none"
              style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)", color: "var(--foreground)" }}
              maxLength={300}
              disabled={loading}
            />
            <button
              onClick={() => sendMessage(input)}
              disabled={loading || !input.trim()}
              className="w-12 h-12 rounded-xl flex items-center justify-center font-bold"
              style={{
                background: input.trim() ? "linear-gradient(135deg,#e879f9,#7c3aed)" : "var(--card-bg)",
                border: "1px solid var(--card-border)",
                opacity: loading ? 0.6 : 1,
              }}>
              →
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
      `}</style>
    </main>
  );
}
