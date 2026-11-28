"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { track } from "@/lib/analytics";

const KEY = "stylscore_exit_shown";

export default function ExitIntentModal() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const last = localStorage.getItem(KEY);
      if (last && Date.now() - parseInt(last) < 3 * 86400000) return;
    } catch {}

    let triggered = false;

    const handleMouseLeave = (e: MouseEvent) => {
      if (triggered || e.clientY > 50) return;
      triggered = true;
      setShow(true);
      track.upgradeClick("exit_intent");
      try {
        localStorage.setItem(KEY, Date.now().toString());
      } catch {}
    };

    setTimeout(() => {
      document.addEventListener("mouseleave", handleMouseLeave);
    }, 10000);

    return () => document.removeEventListener("mouseleave", handleMouseLeave);
  }, []);

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center px-4"
      style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(8px)" }}
      onClick={() => setShow(false)}>
      <div className="w-full max-w-sm rounded-3xl p-6 flex flex-col gap-4"
        onClick={e => e.stopPropagation()}
        style={{ background: "#0f0f1a", border: "1px solid rgba(232,121,249,0.4)", boxShadow: "0 24px 64px rgba(0,0,0,0.6)" }}>
        <div className="text-center">
          <div className="text-5xl mb-3">💎</div>
          <h2 className="text-xl font-black mb-2">ちょっと待って！</h2>
          <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>
            今なら<span className="font-black text-white">30日間無料</span>でPremiumをお試しできます
          </p>
          <p className="text-xs" style={{ color: "var(--muted)" }}>無制限採点・クラウド保存・ランキング参加</p>
        </div>

        <div className="rounded-xl p-3 text-center"
          style={{ background: "linear-gradient(135deg,rgba(232,121,249,0.1),rgba(124,58,237,0.1))", border: "1px solid rgba(232,121,249,0.3)" }}>
          <p className="text-2xl font-black" style={{ color: "#e879f9" }}>¥980 <span className="text-sm font-normal">/月</span></p>
          <p className="text-xs" style={{ color: "var(--muted)" }}>いつでもキャンセル可能</p>
        </div>

        <Link href="/premium" onClick={() => setShow(false)}
          className="block w-full py-4 rounded-xl font-black text-center text-white"
          style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)" }}>
          無料で試してみる →
        </Link>
        <button onClick={() => setShow(false)} className="text-xs text-center"
          style={{ color: "var(--muted)" }}>
          いいです、無料のままで
        </button>
      </div>
    </div>
  );
}
