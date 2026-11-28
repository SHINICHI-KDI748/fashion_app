"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

interface Story {
  id: string;
  user: string;
  avatar: string;
  seen: boolean;
  expiresAt: number;
}

interface Post {
  id: string;
  user: string;
  avatar: string;
  image?: string;
  caption: string;
  score?: number;
  likes: number;
  liked: boolean;
  comments: number;
  timestamp: number;
  tags: string[];
}

const MOCK_STORIES: Story[] = [
  { id: "s1", user: "YUKI", avatar: "🖤", seen: false, expiresAt: Date.now() + 23 * 3600000 },
  { id: "s2", user: "RENA", avatar: "🤍", seen: false, expiresAt: Date.now() + 20 * 3600000 },
  { id: "s3", user: "HIRO", avatar: "🔲", seen: true, expiresAt: Date.now() + 18 * 3600000 },
  { id: "s4", user: "SORA", avatar: "⬜", seen: false, expiresAt: Date.now() + 15 * 3600000 },
  { id: "s5", user: "AI", avatar: "◆", seen: true, expiresAt: Date.now() + 12 * 3600000 },
];

const MOCK_POSTS: Post[] = [
  {
    id: "p1",
    user: "minimalist.yuki",
    avatar: "🖤",
    caption: "今日のオールブラック。ミニマルこそ最強。",
    score: 94,
    likes: 847,
    liked: false,
    comments: 23,
    timestamp: Date.now() - 2 * 3600000,
    tags: ["#ミニマル", "#モノトーン", "#STYLSCOREで94点"],
  },
  {
    id: "p2",
    user: "mode.rena",
    avatar: "🤍",
    caption: "オーバーサイズブレザー × インナーレス。エッジが大事。",
    score: 88,
    likes: 612,
    liked: false,
    comments: 41,
    timestamp: Date.now() - 5 * 3600000,
    tags: ["#モード", "#ブレザー", "#STYLSCOREで88点"],
  },
  {
    id: "p3",
    user: "editorial.hiro",
    avatar: "🔲",
    caption: "WALES BONNERインスパイア。クラフトマンシップ感じる一枚。",
    score: 97,
    likes: 2341,
    liked: false,
    comments: 89,
    timestamp: Date.now() - 8 * 3600000,
    tags: ["#エディトリアル", "#ウェールズボナー", "#STYLSCOREで97点"],
  },
  {
    id: "p4",
    user: "street.sora",
    avatar: "⬜",
    caption: "渋谷ストリートの定番。でもちゃんと自分らしく。",
    score: 79,
    likes: 334,
    liked: false,
    comments: 17,
    timestamp: Date.now() - 12 * 3600000,
    tags: ["#ストリート", "#渋谷", "#STYLSCOREで79点"],
  },
];

function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const h = Math.floor(diff / 3600000);
  if (h < 1) return "たった今";
  if (h < 24) return `${h}時間前`;
  return `${Math.floor(h / 24)}日前`;
}

function storyTimeLeft(exp: number): string {
  const h = Math.floor((exp - Date.now()) / 3600000);
  if (h <= 0) return "終了";
  return `${h}h`;
}

export default function FeedPage() {
  const [posts, setPosts] = useState<Post[]>(MOCK_POSTS);
  const [stories, setStories] = useState<Story[]>(MOCK_STORIES);
  const [viewStory, setViewStory] = useState<Story | null>(null);
  const [storyTimer, setStoryTimer] = useState(100);

  useEffect(() => {
    if (!viewStory) return;
    setStoryTimer(100);
    const interval = setInterval(() => {
      setStoryTimer((t) => {
        if (t <= 0) {
          clearInterval(interval);
          setViewStory(null);
          return 0;
        }
        return t - 2;
      });
    }, 100);
    return () => clearInterval(interval);
  }, [viewStory]);

  function handleLike(id: string) {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 }
          : p
      )
    );
  }

  function openStory(s: Story) {
    setStories((prev) =>
      prev.map((x) => (x.id === s.id ? { ...x, seen: true } : x))
    );
    setViewStory(s);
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
          fontSize: "22px",
          fontWeight: 300,
          letterSpacing: "0.12em",
          color: "var(--foreground)",
        }}>
          STYLSCORE
        </span>
        <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
          <Link href="/messages" style={{ color: "var(--muted-light)", display: "flex" }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
          </Link>
        </div>
      </header>

      {/* Stories Bar */}
      <div style={{
        display: "flex",
        gap: "14px",
        padding: "16px 16px",
        overflowX: "auto",
        scrollbarWidth: "none",
        borderBottom: "1px solid var(--card-border)",
      }}>
        {/* Add story */}
        <Link href="/post" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", flexShrink: 0, textDecoration: "none" }}>
          <div style={{
            width: 60, height: 60,
            borderRadius: "50%",
            border: "1px dashed var(--card-border)",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "var(--accent)",
            fontSize: "24px",
          }}>+</div>
          <span style={{ fontSize: "10px", color: "var(--muted)", letterSpacing: "0.04em", fontFamily: "var(--font-sans)", whiteSpace: "nowrap" }}>追加</span>
        </Link>
        {stories.map((s) => (
          <button
            key={s.id}
            onClick={() => openStory(s)}
            style={{
              display: "flex", flexDirection: "column", alignItems: "center", gap: "6px",
              background: "none", border: "none", cursor: "pointer", padding: 0, flexShrink: 0,
            }}
          >
            <div style={{
              width: 60, height: 60,
              borderRadius: "50%",
              border: s.seen ? "2px solid var(--card-border)" : "2px solid var(--accent)",
              padding: "2px",
              position: "relative",
            }}>
              <div style={{
                width: "100%", height: "100%", borderRadius: "50%",
                background: "var(--card-bg)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "22px",
                opacity: s.seen ? 0.5 : 1,
              }}>{s.avatar}</div>
              <span style={{
                position: "absolute", bottom: "-1px", right: "-1px",
                background: "var(--background)",
                fontSize: "8px",
                color: s.seen ? "var(--muted)" : "var(--accent)",
                padding: "1px 3px",
                borderRadius: "4px",
                border: "1px solid var(--card-border)",
                lineHeight: 1,
              }}>{storyTimeLeft(s.expiresAt)}</span>
            </div>
            <span style={{ fontSize: "10px", color: s.seen ? "var(--muted)" : "var(--foreground)", letterSpacing: "0.04em", fontFamily: "var(--font-sans)", whiteSpace: "nowrap" }}>{s.user}</span>
          </button>
        ))}
      </div>

      {/* Post Feed */}
      <div>
        {posts.map((post) => (
          <article key={post.id} style={{ borderBottom: "1px solid var(--card-border)" }}>
            {/* Post Header */}
            <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "14px 16px 10px" }}>
              <div style={{
                width: 38, height: 38, borderRadius: "50%",
                background: "var(--card-bg)",
                border: "1px solid var(--card-border)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "16px", flexShrink: 0,
              }}>{post.avatar}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: "13px", fontWeight: 500, color: "var(--foreground)", letterSpacing: "0.02em", fontFamily: "var(--font-sans)" }}>{post.user}</div>
                <div style={{ fontSize: "11px", color: "var(--muted)", marginTop: "1px" }}>{timeAgo(post.timestamp)}</div>
              </div>
              {post.score && (
                <div style={{
                  background: "transparent",
                  border: "1px solid var(--accent)",
                  borderRadius: "4px",
                  padding: "3px 8px",
                  display: "flex", alignItems: "center", gap: "4px",
                }}>
                  <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--accent)", fontFamily: "var(--font-sans)" }}>{post.score}</span>
                  <span style={{ fontSize: "10px", color: "var(--muted)", fontFamily: "var(--font-sans)" }}>pt</span>
                </div>
              )}
            </div>

            {/* Score visualization (placeholder for image) */}
            <div style={{
              height: 320,
              background: "var(--card-bg)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
            }}>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: "72px", marginBottom: "8px" }}>{post.avatar}</div>
                {post.score && (
                  <div style={{
                    fontFamily: "var(--font-serif)",
                    fontSize: "56px",
                    fontWeight: 300,
                    color: "var(--accent)",
                    letterSpacing: "0.04em",
                  }}>{post.score}</div>
                )}
              </div>
            </div>

            {/* Actions */}
            <div style={{ display: "flex", alignItems: "center", gap: "16px", padding: "12px 16px 4px" }}>
              <button
                onClick={() => handleLike(post.id)}
                style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: "5px", padding: 0 }}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill={post.liked ? "var(--accent)" : "none"} stroke={post.liked ? "var(--accent)" : "var(--muted-light)"} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                </svg>
                <span style={{ fontSize: "12px", color: post.liked ? "var(--accent)" : "var(--muted-light)", fontFamily: "var(--font-sans)" }}>{post.likes}</span>
              </button>
              <button style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: "5px", padding: 0 }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--muted-light)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                </svg>
                <span style={{ fontSize: "12px", color: "var(--muted-light)", fontFamily: "var(--font-sans)" }}>{post.comments}</span>
              </button>
              <button style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", padding: 0 }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--muted-light)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
                </svg>
              </button>
              <div style={{ flex: 1 }} />
              <button style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", padding: 0 }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--muted-light)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="19 21 12 16 5 21 5 3 19 3"/>
                </svg>
              </button>
            </div>

            {/* Caption */}
            <div style={{ padding: "4px 16px 12px" }}>
              <p style={{ fontSize: "13px", color: "var(--foreground)", lineHeight: 1.6, fontFamily: "var(--font-sans)", margin: 0 }}>
                <span style={{ fontWeight: 500 }}>{post.user}</span>{" "}
                {post.caption}
              </p>
              <p style={{ fontSize: "12px", color: "var(--accent)", marginTop: "6px", letterSpacing: "0.02em", fontFamily: "var(--font-sans)" }}>
                {post.tags.join(" ")}
              </p>
            </div>
          </article>
        ))}
      </div>

      {/* Story Overlay */}
      {viewStory && (
        <div
          onClick={() => setViewStory(null)}
          style={{
            position: "fixed", inset: 0, zIndex: 100,
            background: "rgba(0,0,0,0.95)",
            display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center",
          }}
        >
          {/* Progress bar */}
          <div style={{
            position: "absolute", top: "env(safe-area-inset-top, 12px)",
            left: "16px", right: "16px",
            height: "2px",
            background: "rgba(255,255,255,0.15)",
            borderRadius: "2px",
          }}>
            <div style={{
              height: "100%",
              width: `${storyTimer}%`,
              background: "var(--accent)",
              borderRadius: "2px",
              transition: "width 0.1s linear",
            }} />
          </div>

          {/* Story content */}
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: "80px", marginBottom: "16px" }}>{viewStory.avatar}</div>
            <div style={{
              fontFamily: "var(--font-serif)",
              fontSize: "24px",
              fontWeight: 300,
              color: "var(--foreground)",
              letterSpacing: "0.1em",
              marginBottom: "8px",
            }}>{viewStory.user}</div>
            <div style={{ fontSize: "12px", color: "var(--muted)", letterSpacing: "0.08em", textTransform: "uppercase" }}>
              {storyTimeLeft(viewStory.expiresAt)} 残り
            </div>
          </div>

          <div style={{ position: "absolute", bottom: "calc(env(safe-area-inset-bottom, 24px) + 24px)", left: 0, right: 0, textAlign: "center" }}>
            <span style={{ fontSize: "12px", color: "var(--muted)", letterSpacing: "0.08em", textTransform: "uppercase" }}>
              タップして閉じる
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
