"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { track } from "@/lib/analytics";

const FAQ_ITEMS = [
  { q: "解約はいつでもできますか？", a: "はい。いつでもキャンセル可能。次の請求日前まで全機能が使えます。縛りなし。" },
  { q: "無料プランとどう違う？", a: "採点回数が3回→30回/日に増加。インフルエンサー4人の採点・クラウド保存・ランキング参加・詳細トレンドレポートが解放されます。" },
  { q: "支払い方法は？", a: "クレジットカード・デビットカード対応。Stripeの安全な決済。カード情報はStripeが管理し、当社には保存されません。" },
  { q: "年払いはいつでも月払いに変更できる？", a: "次の更新タイミングでプラン変更が可能です。差額は日割り計算されます。" },
  { q: "Claude（AI）の採点はどれくらい正確？", a: "Claude Opus 5.5（Anthropic最高性能モデル）を使用。プロスタイリストと同水準の分析を提供します。" },
  { q: "スマホのカメラで撮った写真でOK？", a: "はい。スマホで撮影した写真で完全対応。JPEGやPNGを最大4MBまでアップロードできます。" },
];

const INFLUENCERS = [
  { avatar: "🧢", name: "HIRO", specialty: "ストリート・Y2K" },
  { avatar: "🤍", name: "YUNA", specialty: "ミニマル・フレンチ" },
  { avatar: "💎", name: "RENA", specialty: "ラグジュアリー" },
  { avatar: "🌿", name: "SORA", specialty: "サステナブル" },
];

const TESTIMONIALS = [
  { score: 82, comment: "AIなのにめちゃくちゃ的確。次の日コーデ変えたら友達に褒められた", name: "あかり, 23", grade: "A" },
  { score: 91, comment: "ストリート系の採点がすごく細かくて感動。ブランド提案も実際に買った", name: "たくみ, 27", grade: "S" },
  { score: 74, comment: "改善点が具体的すぎて参考になる。毎朝チェックするようになった", name: "みか, 20", grade: "B" },
];

export default function PremiumPage() {
  const [loading, setLoading] = useState(false);
  const [annual, setAnnual] = useState(false);

  useEffect(() => {
    track.pageView("/premium");
  }, []);

  const price = annual ? 7980 : 980;
  const saving = annual ? "2ヶ月分お得" : null;

  const handleUpgrade = async () => {
    track.upgradeClick("premium_page");
    setLoading(true);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: annual ? "yearly" : "monthly" }),
      });
      const { url, error } = await res.json();
      if (error) throw new Error(error);
      window.location.href = url;
    } catch {
      alert("ログインしてから再試行してください。");
      setLoading(false);
    }
  };

  return (
    <main className="min-h-dvh pb-24" style={{ background: "var(--background)" }}>
      <header className="sticky top-0 z-40 flex items-center justify-between px-4 py-3"
        style={{ background: "rgba(10,10,10,0.9)", backdropFilter: "blur(12px)", borderBottom: "1px solid var(--card-border)" }}>
        <Link href="/" className="font-black tracking-widest text-lg"
          style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          STYLSCORE
        </Link>
        <span className="text-sm font-bold" style={{ color: "#e879f9" }}>💎 Premium</span>
      </header>

      <div className="max-w-lg mx-auto px-4 py-6 flex flex-col gap-6">

        {/* Hero */}
        <div className="text-center pt-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full mb-4 text-xs font-bold"
            style={{ background: "rgba(232,121,249,0.15)", color: "#e879f9", border: "1px solid rgba(232,121,249,0.3)" }}>
            ✨ 限定公開中
          </div>
          <h1 className="text-3xl font-black mb-2" style={{ lineHeight: 1.2 }}>
            プロ目線の採点で<br />
            <span style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              本当のスタイルを磨く
            </span>
          </h1>
          <p className="text-sm" style={{ color: "var(--muted)" }}>
            人気インフルエンサー4人の採点基準・クラウド保存・無制限採点
          </p>
        </div>

        {/* Price toggle */}
        <div className="flex rounded-xl p-1" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
          <button onClick={() => setAnnual(false)}
            className="flex-1 py-2 rounded-lg text-sm font-bold transition-all"
            style={!annual ? { background: "linear-gradient(135deg,#e879f9,#7c3aed)", color: "white" } : { color: "var(--muted)" }}>
            月払い
          </button>
          <button onClick={() => setAnnual(true)}
            className="flex-1 py-2 rounded-lg text-sm font-bold transition-all relative"
            style={annual ? { background: "linear-gradient(135deg,#e879f9,#7c3aed)", color: "white" } : { color: "var(--muted)" }}>
            年払い
            {!annual && (
              <span className="absolute -top-2 -right-1 text-xs px-1.5 py-0.5 rounded-full font-black"
                style={{ background: "#fbbf24", color: "#000" }}>お得</span>
            )}
          </button>
        </div>

        {/* Pricing card */}
        <div className="rounded-2xl overflow-hidden"
          style={{ border: "2px solid rgba(232,121,249,0.5)", background: "linear-gradient(135deg,rgba(232,121,249,0.08),rgba(124,58,237,0.08))" }}>
          <div className="p-5">
            <div className="flex items-baseline gap-1 mb-1">
              <span className="text-4xl font-black">¥{price.toLocaleString()}</span>
              <span style={{ color: "var(--muted)" }}>/ {annual ? "年" : "月"}</span>
              {saving && <span className="ml-2 text-xs px-2 py-0.5 rounded-full font-bold" style={{ background: "#fbbf24", color: "#000" }}>{saving}</span>}
            </div>
            <div className="flex items-center gap-3">
              {annual
                ? <p className="text-xs" style={{ color: "#22c55e" }}>✓ 月換算 ¥665（月払いより32%お得）</p>
                : <p className="text-xs" style={{ color: "var(--muted)" }}>1日あたり <span className="font-black text-white">33円</span>。コーヒー1杯以下</p>
              }
            </div>
            <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>✓ いつでもキャンセル可能　✓ 縛りなし</p>
          </div>

          <div className="px-5 pb-2 flex flex-col gap-2.5">
            {[
              { icon: "👑", text: "インフルエンサー4人の採点基準" },
              { icon: "♾️", text: "1日30回採点（Freeは3回）" },
              { icon: "☁️", text: "採点履歴クラウド保存" },
              { icon: "🏆", text: "ランキング参加・シェアページ" },
              { icon: "📊", text: "詳細トレンドレポート" },
              { icon: "🏷️", text: "限定ブランド提案（高級ライン含む）" },
            ].map(({ icon, text }) => (
              <div key={text} className="flex items-center gap-3">
                <span className="text-base">{icon}</span>
                <span className="text-sm font-medium">{text}</span>
              </div>
            ))}
          </div>

          <div className="p-5">
            <button onClick={handleUpgrade} disabled={loading}
              className="w-full py-4 rounded-xl font-black text-white text-lg relative overflow-hidden"
              style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)", opacity: loading ? 0.7 : 1 }}>
              {!loading && <span className="absolute inset-0 bg-white/10 animate-pulse rounded-xl" style={{ animationDuration: "2s" }} />}
              {loading ? "処理中..." : "💎 7日間無料トライアル開始 →"}
            </button>
            <p className="text-xs text-center mt-2" style={{ color: "var(--muted)" }}>
              7日間無料 → その後 ¥{price.toLocaleString()}/{annual ? "年" : "月"} · いつでも解約可
            </p>
            <div className="flex items-center justify-center gap-3 mt-1">
              <p className="text-xs text-center" style={{ color: "var(--muted)" }}>
                🔒 Stripe安全決済　★★★★★ 4.9
              </p>
            </div>
          </div>
        </div>

        {/* Influencer lineup */}
        <div>
          <h2 className="text-base font-black mb-3">👑 採点してくれるインフルエンサー</h2>
          <div className="grid grid-cols-2 gap-3">
            {INFLUENCERS.map((inf) => (
              <div key={inf.name} className="rounded-xl p-4"
                style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
                <div className="text-2xl mb-2">{inf.avatar}</div>
                <p className="font-bold text-sm">{inf.name}</p>
                <p className="text-xs" style={{ color: "#e879f9" }}>{inf.specialty}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Social proof */}
        <div>
          <h2 className="text-base font-black mb-3">💬 ユーザーの声</h2>
          <div className="flex flex-col gap-3">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="rounded-xl p-4"
                style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-black text-lg" style={{ color: t.grade === "S" ? "#fbbf24" : t.grade === "A" ? "#e879f9" : "#7c3aed" }}>
                    {t.grade}
                  </span>
                  <span className="font-bold">{t.score}</span>
                  <span className="text-xs" style={{ color: "var(--muted)" }}>/ 100</span>
                </div>
                <p className="text-sm mb-2">&ldquo;{t.comment}&rdquo;</p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>— {t.name}</p>
              </div>
            ))}
          </div>
        </div>

        {/* FAQ */}
        <div>
          <h2 className="text-base font-black mb-3">❓ よくある質問</h2>
          <div className="flex flex-col gap-3">
            {FAQ_ITEMS.map(({ q, a }) => (
              <div key={q} className="rounded-xl p-4"
                style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
                <p className="text-sm font-bold mb-1">{q}</p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>{a}</p>
              </div>
            ))}
          </div>
        </div>

        <button onClick={handleUpgrade} disabled={loading}
          className="w-full py-4 rounded-xl font-black text-white text-lg"
          style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)", opacity: loading ? 0.7 : 1 }}>
          {loading ? "処理中..." : "💎 Premiumを始める"}
        </button>

        <Link href="/" className="text-center text-sm" style={{ color: "var(--muted)" }}>
          ← Freeプランで続ける
        </Link>
      </div>
    </main>
  );
}
