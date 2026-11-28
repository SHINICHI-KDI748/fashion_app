"use client";

import { useEffect, useState } from "react";

type Platform = "ios" | "android" | "none";

function detectPlatform(): Platform {
  if (typeof window === "undefined") return "none";
  const ua = navigator.userAgent;
  if (/iphone|ipad|ipod/i.test(ua) && !(window as any).MSStream) return "ios";
  if (/android/i.test(ua)) return "android";
  return "none";
}

function isStandalone(): boolean {
  if (typeof window === "undefined") return false;
  return (window.navigator as any).standalone === true ||
    window.matchMedia("(display-mode: standalone)").matches;
}

const DISMISSED_KEY = "stylscore_install_dismissed";

export default function InstallPrompt() {
  const [show, setShow] = useState(false);
  const [platform, setPlatform] = useState<Platform>("none");
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showIosGuide, setShowIosGuide] = useState(false);

  useEffect(() => {
    if (isStandalone()) return;
    const dismissed = localStorage.getItem(DISMISSED_KEY);
    if (dismissed && Date.now() - parseInt(dismissed) < 7 * 86400000) return;

    const p = detectPlatform();
    setPlatform(p);

    if (p === "android") {
      const handler = (e: Event) => {
        e.preventDefault();
        setDeferredPrompt(e);
        setTimeout(() => setShow(true), 3000);
      };
      window.addEventListener("beforeinstallprompt", handler as any);
      return () => window.removeEventListener("beforeinstallprompt", handler as any);
    } else if (p === "ios") {
      setTimeout(() => setShow(true), 5000);
    }
  }, []);

  function dismiss() {
    localStorage.setItem(DISMISSED_KEY, Date.now().toString());
    setShow(false);
    setShowIosGuide(false);
  }

  async function handleInstall() {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") dismiss();
    } else if (platform === "ios") {
      setShowIosGuide(true);
    }
  }

  if (!show) return null;

  return (
    <>
      {/* Install banner */}
      <div
        style={{
          position: "fixed", bottom: "calc(env(safe-area-inset-bottom, 0px) + 72px)",
          left: "16px", right: "16px", zIndex: 90,
          animation: "float-up 0.4s ease-out both",
        }}
      >
        <div className="rounded-2xl p-4 flex items-center gap-3"
          style={{ background: "rgba(15,10,25,0.98)", border: "1px solid rgba(232,121,249,0.4)", backdropFilter: "blur(20px)", boxShadow: "0 8px 32px rgba(0,0,0,0.4)" }}>
          <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)" }}>
            <span className="text-xl">S</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-black text-sm">ホーム画面に追加</p>
            <p className="text-xs" style={{ color: "var(--muted)" }}>オフラインでもすぐ起動できます</p>
          </div>
          <div className="flex gap-2 flex-shrink-0">
            <button onClick={dismiss} className="text-xs px-2 py-1 rounded-lg" style={{ color: "var(--muted)" }}>後で</button>
            <button onClick={handleInstall}
              className="text-xs px-3 py-1.5 rounded-xl font-bold"
              style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)", color: "white" }}>
              追加
            </button>
          </div>
        </div>
      </div>

      {/* iOS guide modal */}
      {showIosGuide && (
        <div className="fixed inset-0 z-[200] flex items-end justify-center px-4 pb-6"
          style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)" }}
          onClick={dismiss}>
          <div className="w-full max-w-sm rounded-2xl p-6" onClick={(e) => e.stopPropagation()}
            style={{ background: "#111", border: "1px solid rgba(232,121,249,0.4)" }}>
            <p className="font-black text-lg mb-4 text-center">ホーム画面に追加する方法</p>
            <div className="flex flex-col gap-3">
              {[
                { step: "1", text: "Safari下部の「シェア」ボタン（□↑）をタップ" },
                { step: "2", text: "「ホーム画面に追加」を選択" },
                { step: "3", text: "「追加」をタップして完了！" },
              ].map(({ step, text }) => (
                <div key={step} className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full flex items-center justify-center font-black text-sm flex-shrink-0"
                    style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)" }}>{step}</span>
                  <p className="text-sm">{text}</p>
                </div>
              ))}
            </div>
            <button onClick={dismiss} className="w-full mt-5 py-3 rounded-xl font-bold text-sm"
              style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)", color: "var(--muted)" }}>
              閉じる
            </button>
          </div>
        </div>
      )}
    </>
  );
}
