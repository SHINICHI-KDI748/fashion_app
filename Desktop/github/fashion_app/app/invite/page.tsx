"use client";

import { useState } from "react";
import Link from "next/link";
import { track } from "@/lib/analytics";

const APP_URL = typeof window !== "undefined" ? window.location.origin : "https://stylscore.app";
const SHARE_TEXT = `友達にSTYLSCOREを紹介したら採点回数が増えるよ👗✨\nAIがコーデを100点満点で採点してくれる！無料で試してみて\n#STYLSCORE #ファッション採点`;

export default function InvitePage() {
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    track.shareClick("invite_page");
    if (typeof window === "undefined") return;
    const url = window.location.origin;
    const text = `${SHARE_TEXT}\n${url}`;
    if (navigator.share) {
      await navigator.share({ title: "STYLSCORE — AIファッション採点", text, url });
      track.shareComplete("invite_native");
    } else {
      await navigator.clipboard.writeText(text).catch(() => {});
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
      track.shareComplete("invite_clipboard");
    }
  }

  const platforms = [
    {
      name: "X (Twitter)",
      icon: "𝕏",
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(`${SHARE_TEXT}\n${APP_URL}`)}`,
      color: "#000",
    },
    {
      name: "LINE",
      icon: "💬",
      href: `https://line.me/R/msg/text/?${encodeURIComponent(`${SHARE_TEXT}\n${APP_URL}`)}`,
      color: "#06C755",
    },
    {
      name: "Instagram",
      icon: "📸",
      href: "#",
      color: "#E1306C",
      note: "コピーしてストーリーに貼り付け",
    },
  ];

  return (
    <main className="min-h-dvh pb-24" style={{ background: "var(--background)" }}>
      <header className="sticky top-0 z-40 flex items-center px-4 py-3"
        style={{ background: "rgba(10,10,10,0.9)", backdropFilter: "blur(12px)", borderBottom: "1px solid var(--card-border)" }}>
        <Link href="/" className="font-black tracking-widest text-lg"
          style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          STYLSCORE
        </Link>
      </header>

      <div className="max-w-lg mx-auto px-4 py-6 flex flex-col gap-6">
        {/* Hero */}
        <div className="text-center py-4">
          <div className="text-6xl mb-4">🎁</div>
          <h1 className="text-2xl font-black mb-2">友達を招待して<br />採点回数をゲット！</h1>
          <p className="text-sm" style={{ color: "var(--muted)" }}>
            STYLSCOREをシェアするたびに<br />
            <span className="font-black text-white">+3回/日</span>の無料採点ボーナスをゲット（最大15回）
          </p>
        </div>

        {/* How it works */}
        <div className="rounded-2xl p-5 flex flex-col gap-4"
          style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
          <p className="font-black text-sm">仕組み</p>
          {[
            { step: "1", text: "下のボタンでSTYLSCOREをシェア", icon: "📤" },
            { step: "2", text: "友達がアプリを開く", icon: "👀" },
            { step: "3", text: "あなたの採点回数が+3回増える！", icon: "🎯" },
          ].map(({ step, text, icon }) => (
            <div key={step} className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full flex items-center justify-center font-black text-sm flex-shrink-0 text-white"
                style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)" }}>{step}</span>
              <span className="text-sm">{icon} {text}</span>
            </div>
          ))}
        </div>

        {/* Share button */}
        <button onClick={handleShare}
          className="w-full py-4 rounded-xl font-black text-white text-lg flex items-center justify-center gap-2"
          style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)" }}>
          {copied ? "✓ コピーしました！" : "🎁 今すぐシェアする"}
        </button>

        {/* Platform buttons */}
        <div className="flex flex-col gap-2">
          <p className="text-xs font-bold" style={{ color: "var(--muted)" }}>プラットフォームを選ぶ</p>
          {platforms.map(p => (
            <a key={p.name} href={p.href}
              target={p.href !== "#" ? "_blank" : undefined}
              rel="noopener noreferrer"
              onClick={p.href === "#" ? (e) => { e.preventDefault(); handleShare(); } : undefined}
              className="flex items-center gap-3 px-4 py-3 rounded-xl"
              style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
              <span className="text-xl w-8 text-center">{p.icon}</span>
              <div className="flex-1">
                <p className="font-bold text-sm">{p.name}</p>
                {p.note && <p className="text-xs" style={{ color: "var(--muted)" }}>{p.note}</p>}
              </div>
              <span className="text-xs" style={{ color: "var(--muted)" }}>→</span>
            </a>
          ))}
        </div>

        {/* Upgrade CTA */}
        <div className="rounded-2xl p-5 text-center"
          style={{ background: "linear-gradient(135deg,rgba(232,121,249,0.08),rgba(124,58,237,0.08))", border: "1px solid rgba(232,121,249,0.25)" }}>
          <p className="font-black mb-1">制限なしで採点したい？</p>
          <p className="text-xs mb-3" style={{ color: "var(--muted)" }}>Premiumなら無制限採点・クラウド保存・ランキング参加</p>
          <Link href="/premium" className="inline-block px-6 py-2 rounded-full font-bold text-sm text-white"
            style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)" }}>
            💎 Premium ¥980/月
          </Link>
        </div>
      </div>
    </main>
  );
}
