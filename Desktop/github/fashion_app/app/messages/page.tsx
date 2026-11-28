"use client";

import { useState } from "react";
import Link from "next/link";

interface Conversation {
  id: string;
  user: string;
  avatar: string;
  lastMessage: string;
  timestamp: number;
  unread: number;
  online: boolean;
}

interface Message {
  id: string;
  from: "me" | "them";
  text: string;
  timestamp: number;
}

const MOCK_CONVOS: Conversation[] = [
  { id: "c1", user: "minimalist.yuki", avatar: "🖤", lastMessage: "そのコーデどこで買ったの？", timestamp: Date.now() - 600000, unread: 2, online: true },
  { id: "c2", user: "mode.rena", avatar: "🤍", lastMessage: "コラボしよ！DMしてね", timestamp: Date.now() - 3600000, unread: 0, online: true },
  { id: "c3", user: "editorial.hiro", avatar: "🔲", lastMessage: "97点おめでとう🎉", timestamp: Date.now() - 7200000, unread: 1, online: false },
  { id: "c4", user: "street.sora", avatar: "⬜", lastMessage: "明日一緒にショッピング行かない？", timestamp: Date.now() - 86400000, unread: 0, online: false },
  { id: "c5", user: "STYLSCORE AI", avatar: "◆", lastMessage: "今週のスタイルアドバイスが届きました", timestamp: Date.now() - 172800000, unread: 1, online: false },
];

const MOCK_MESSAGES: Record<string, Message[]> = {
  c1: [
    { id: "m1", from: "them", text: "こんにちは！先日の投稿見たよ", timestamp: Date.now() - 900000 },
    { id: "m2", from: "me", text: "ありがとう！嬉しいです", timestamp: Date.now() - 800000 },
    { id: "m3", from: "them", text: "そのコーデどこで買ったの？", timestamp: Date.now() - 600000 },
  ],
};

function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60000);
  if (m < 1) return "今";
  if (m < 60) return `${m}分前`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}時間前`;
  return `${Math.floor(h / 24)}日前`;
}

export default function MessagesPage() {
  const [activeConvo, setActiveConvo] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>(MOCK_MESSAGES.c1 || []);
  const [input, setInput] = useState("");

  function openConvo(c: Conversation) {
    setActiveConvo(c);
    setMessages(MOCK_MESSAGES[c.id] || [
      { id: "m0", from: "them", text: "こんにちは！", timestamp: Date.now() - 3600000 },
    ]);
  }

  function sendMessage() {
    if (!input.trim()) return;
    setMessages((prev) => [
      ...prev,
      { id: `m${Date.now()}`, from: "me", text: input.trim(), timestamp: Date.now() },
    ]);
    setInput("");
  }

  if (activeConvo) {
    return (
      <div style={{ background: "var(--background)", minHeight: "100dvh", display: "flex", flexDirection: "column" }}>
        {/* Chat Header */}
        <header style={{
          position: "sticky",
          top: 0,
          zIndex: 40,
          background: "rgba(6,6,6,0.95)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid var(--card-border)",
          padding: "14px 16px",
          display: "flex",
          alignItems: "center",
          gap: "12px",
        }}>
          <button onClick={() => setActiveConvo(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--muted-light)", padding: 0 }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
          </button>
          <div style={{
            width: 36, height: 36, borderRadius: "50%",
            background: "var(--card-bg)",
            border: "1px solid var(--card-border)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "15px", flexShrink: 0, position: "relative",
          }}>
            {activeConvo.avatar}
            {activeConvo.online && (
              <span style={{
                position: "absolute", bottom: 0, right: 0,
                width: "9px", height: "9px",
                background: "var(--success)",
                borderRadius: "50%",
                border: "2px solid var(--background)",
              }} />
            )}
          </div>
          <div>
            <div style={{ fontSize: "14px", fontWeight: 500, color: "var(--foreground)", fontFamily: "var(--font-sans)" }}>{activeConvo.user}</div>
            <div style={{ fontSize: "11px", color: activeConvo.online ? "var(--success)" : "var(--muted)", fontFamily: "var(--font-sans)" }}>
              {activeConvo.online ? "オンライン" : "オフライン"}
            </div>
          </div>
        </header>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: "auto", padding: "16px", display: "flex", flexDirection: "column", gap: "10px" }}>
          {messages.map((msg) => (
            <div key={msg.id} style={{ display: "flex", justifyContent: msg.from === "me" ? "flex-end" : "flex-start" }}>
              <div style={{
                maxWidth: "72%",
                padding: "10px 14px",
                borderRadius: msg.from === "me" ? "14px 14px 4px 14px" : "14px 14px 14px 4px",
                background: msg.from === "me" ? "var(--accent)" : "var(--card-bg)",
                border: msg.from === "me" ? "none" : "1px solid var(--card-border)",
                color: msg.from === "me" ? "#060606" : "var(--foreground)",
              }}>
                <p style={{ margin: 0, fontSize: "13px", lineHeight: 1.5, fontFamily: "var(--font-sans)" }}>{msg.text}</p>
                <p style={{ margin: "4px 0 0", fontSize: "10px", opacity: 0.6, textAlign: "right", fontFamily: "var(--font-sans)" }}>{timeAgo(msg.timestamp)}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Input */}
        <div style={{
          borderTop: "1px solid var(--card-border)",
          padding: "12px 16px",
          paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 80px)",
          display: "flex",
          gap: "10px",
          background: "rgba(6,6,6,0.95)",
          backdropFilter: "blur(20px)",
        }}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="メッセージを入力..."
            style={{
              flex: 1,
              background: "var(--card-bg)",
              border: "1px solid var(--card-border)",
              borderRadius: "24px",
              padding: "10px 16px",
              color: "var(--foreground)",
              fontSize: "14px",
              fontFamily: "var(--font-sans)",
              outline: "none",
            }}
          />
          <button
            onClick={sendMessage}
            disabled={!input.trim()}
            style={{
              background: input.trim() ? "var(--accent)" : "var(--card-bg)",
              border: "1px solid var(--card-border)",
              borderRadius: "50%",
              width: 44, height: 44,
              display: "flex", alignItems: "center", justifyContent: "center",
              cursor: input.trim() ? "pointer" : "default",
              flexShrink: 0,
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={input.trim() ? "#060606" : "var(--muted)"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
            </svg>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: "var(--background)", minHeight: "100dvh", paddingBottom: "80px" }}>
      {/* Header */}
      <header style={{
        position: "sticky",
        top: 0,
        zIndex: 40,
        background: "rgba(6,6,6,0.95)",
        backdropFilter: "blur(20px)",
        borderBottom: "1px solid var(--card-border)",
        padding: "16px 20px 12px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}>
        <span style={{
          fontFamily: "var(--font-serif)",
          fontSize: "18px",
          fontWeight: 300,
          letterSpacing: "0.1em",
          color: "var(--foreground)",
          textTransform: "uppercase",
        }}>
          Messages
        </span>
        <button style={{ background: "none", border: "none", cursor: "pointer", color: "var(--accent)" }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>
          </svg>
        </button>
      </header>

      {/* Request to follow banner */}
      <div style={{
        margin: "12px 16px",
        padding: "12px 16px",
        background: "var(--card-bg)",
        border: "1px solid var(--card-border)",
        borderRadius: "var(--radius-md)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}>
        <div>
          <div style={{ fontSize: "13px", fontWeight: 500, color: "var(--foreground)", fontFamily: "var(--font-sans)" }}>フォローリクエスト</div>
          <div style={{ fontSize: "11px", color: "var(--muted)", marginTop: "2px", fontFamily: "var(--font-sans)" }}>3件の新しいリクエスト</div>
        </div>
        <Link href="/follow-requests" style={{
          fontSize: "12px",
          color: "var(--accent)",
          textDecoration: "none",
          fontFamily: "var(--font-sans)",
          letterSpacing: "0.04em",
        }}>
          確認 →
        </Link>
      </div>

      {/* Conversations */}
      <div>
        {MOCK_CONVOS.map((convo) => (
          <button
            key={convo.id}
            onClick={() => openConvo(convo)}
            style={{
              width: "100%",
              background: "none",
              border: "none",
              cursor: "pointer",
              borderBottom: "1px solid var(--card-border)",
              padding: "14px 16px",
              display: "flex",
              alignItems: "center",
              gap: "12px",
              textAlign: "left",
            }}
          >
            <div style={{
              width: 48, height: 48, borderRadius: "50%",
              background: "var(--card-bg)",
              border: "1px solid var(--card-border)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "20px", flexShrink: 0, position: "relative",
            }}>
              {convo.avatar}
              {convo.online && (
                <span style={{
                  position: "absolute", bottom: 1, right: 1,
                  width: "10px", height: "10px",
                  background: "var(--success)",
                  borderRadius: "50%",
                  border: "2px solid var(--background)",
                }} />
              )}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: "14px", fontWeight: convo.unread > 0 ? 600 : 400, color: "var(--foreground)", fontFamily: "var(--font-sans)" }}>{convo.user}</span>
                <span style={{ fontSize: "11px", color: "var(--muted)", fontFamily: "var(--font-sans)" }}>{timeAgo(convo.timestamp)}</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "3px" }}>
                <span style={{
                  fontSize: "12px",
                  color: convo.unread > 0 ? "var(--foreground)" : "var(--muted)",
                  fontFamily: "var(--font-sans)",
                  overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                  flex: 1,
                }}>{convo.lastMessage}</span>
                {convo.unread > 0 && (
                  <span style={{
                    minWidth: "18px", height: "18px",
                    background: "var(--accent)",
                    borderRadius: "12px",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: "10px",
                    color: "#060606",
                    fontWeight: 700,
                    padding: "0 4px",
                    fontFamily: "var(--font-sans)",
                    marginLeft: "8px",
                    flexShrink: 0,
                  }}>{convo.unread}</span>
                )}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
