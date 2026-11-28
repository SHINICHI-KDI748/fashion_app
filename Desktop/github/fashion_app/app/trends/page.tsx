"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import type { TrendReport } from "@/app/api/cron/weekly-trend/route";

function TrendSkeleton() {
  return (
    <div className="animate-pulse flex flex-col gap-4">
      {[1,2,3].map(i => (
        <div key={i} className="rounded-xl p-4 h-28" style={{ background: "var(--card-bg)" }} />
      ))}
    </div>
  );
}

export default function TrendsPage() {
  const [trend, setTrend] = useState<TrendReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    // Try to load from localStorage cache first
    try {
      const cached = localStorage.getItem("stylscore_trend_cache");
      if (cached) {
        const { data, ts } = JSON.parse(cached);
        if (Date.now() - ts < 6 * 60 * 60 * 1000) {
          setTrend(data);
          setLoading(false);
          return;
        }
      }
    } catch {}

    fetch("/api/cron/weekly-trend")
      .then(r => r.json())
      .then(data => {
        if (data.error) throw new Error(data.error);
        setTrend(data);
        try {
          localStorage.setItem("stylscore_trend_cache", JSON.stringify({ data, ts: Date.now() }));
        } catch {}
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="min-h-dvh pb-24" style={{ background: "var(--background)" }}>
      <header className="sticky top-0 z-40 flex items-center gap-3 px-4 py-3"
        style={{ background: "rgba(10,10,10,0.9)", backdropFilter: "blur(12px)", borderBottom: "1px solid var(--card-border)" }}>
        <Link href="/" className="text-sm" style={{ color: "var(--muted)" }}>←</Link>
        <div>
          <p className="font-black text-sm">📈 トレンドレポート</p>
          {trend && <p className="text-xs" style={{ color: "var(--muted)" }}>{trend.week}</p>}
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-5 flex flex-col gap-4">
        {loading && <TrendSkeleton />}

        {error && !loading && (
          <div className="text-center pt-16">
            <p className="text-4xl mb-3">📡</p>
            <p className="font-bold">レポートを取得できませんでした</p>
            <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>
              しばらくしてから再試行してください
            </p>
          </div>
        )}

        {trend && (
          <>
            {/* Headline */}
            <div className="rounded-2xl p-5 text-center"
              style={{ background: "linear-gradient(135deg,rgba(232,121,249,0.15),rgba(124,58,237,0.15))", border: "1px solid rgba(232,121,249,0.3)" }}>
              <p className="text-xs mb-1" style={{ color: "#e879f9" }}>今週のキャッチフレーズ</p>
              <h1 className="text-xl font-black">{trend.headline}</h1>
            </div>

            {/* Color trend */}
            <div className="rounded-xl p-4"
              style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
              <p className="font-bold text-sm mb-2">🎨 今週のカラートレンド</p>
              <p className="font-black text-lg mb-1">{trend.colorTrend.name}</p>
              <div className="flex gap-2 flex-wrap mb-2">
                {trend.colorTrend.palette.map(c => (
                  <span key={c} className="text-xs px-2 py-1 rounded-lg"
                    style={{ background: "rgba(255,255,255,0.08)" }}>{c}</span>
                ))}
              </div>
              <p className="text-xs" style={{ color: "var(--muted)" }}>{trend.colorTrend.desc}</p>
            </div>

            {/* Top trends */}
            <div>
              <p className="font-bold text-sm mb-3">🔥 今週のトレンド TOP3</p>
              <div className="flex flex-col gap-3">
                {trend.topTrends.map((t, i) => (
                  <div key={t.name} className="rounded-xl p-4"
                    style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
                    <div className="flex items-start gap-3">
                      <span className="font-black text-2xl"
                        style={{ color: i === 0 ? "#fbbf24" : i === 1 ? "#9ca3af" : "#b45309", lineHeight: 1 }}>
                        {i + 1}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="font-black">{t.name}</p>
                        <p className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>{t.desc}</p>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {t.keywords.map(kw => (
                            <span key={kw} className="text-xs px-2 py-0.5 rounded-full"
                              style={{ background: "rgba(232,121,249,0.15)", color: "#e879f9", border: "1px solid rgba(232,121,249,0.3)" }}>
                              #{kw}
                            </span>
                          ))}
                        </div>
                        {t.hotBrands.length > 0 && (
                          <p className="text-xs mt-2" style={{ color: "var(--muted)" }}>
                            注目ブランド: {t.hotBrands.join(" · ")}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Tips */}
            <div className="rounded-xl p-4"
              style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
              <p className="font-bold text-sm mb-3">💡 今週の実践アドバイス</p>
              {trend.tips.map((tip, i) => (
                <div key={i} className="flex items-start gap-2 mb-2">
                  <span style={{ color: "#e879f9" }} className="font-bold text-sm flex-shrink-0">{i + 1}.</span>
                  <p className="text-sm">{tip}</p>
                </div>
              ))}
            </div>

            {/* CTA */}
            <Link href="/"
              className="rounded-xl p-4 text-center block"
              style={{ background: "linear-gradient(135deg,rgba(232,121,249,0.15),rgba(124,58,237,0.15))", border: "1px solid rgba(232,121,249,0.3)" }}>
              <p className="font-black mb-1">今すぐトレンドコーデを採点する</p>
              <p className="text-xs" style={{ color: "#e879f9" }}>→ AIが今週のトレンドを踏まえて採点します</p>
            </Link>
          </>
        )}
      </div>
    </main>
  );
}
