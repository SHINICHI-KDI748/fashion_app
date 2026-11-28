"use client";

import { useState } from "react";
import Link from "next/link";
import BottomNav from "@/components/BottomNav";

const QUESTIONS = [
  {
    id: 1,
    text: "週末の過ごし方は？",
    options: [
      { label: "カフェでゆっくり読書", types: { minimal: 2, natural: 1 } },
      { label: "友達と遊んでインスタ投稿", types: { feminine: 2, street: 1 } },
      { label: "古着屋・美術館めぐり", types: { mode: 2, natural: 1 } },
      { label: "スポーツ・アウトドア", types: { street: 2, casual: 1 } },
    ],
  },
  {
    id: 2,
    text: "好きな色は？",
    options: [
      { label: "白・黒・グレー", types: { minimal: 2, mode: 1 } },
      { label: "ピンク・ラベンダー・ベージュ", types: { feminine: 2 } },
      { label: "アースカラー・カーキ・ブラウン", types: { natural: 2, street: 1 } },
      { label: "ビビッド・蛍光・柄物", types: { mode: 2, street: 1 } },
    ],
  },
  {
    id: 3,
    text: "ショッピングで最初に向かうのは？",
    options: [
      { label: "セレクトショップ", types: { minimal: 1, mode: 1 } },
      { label: "古着屋・リサイクルショップ", types: { natural: 2, street: 1 } },
      { label: "ファストファッション（ZARA・H&M）", types: { feminine: 1, casual: 2 } },
      { label: "ブランド・百貨店", types: { minimal: 1, feminine: 1 } },
    ],
  },
  {
    id: 4,
    text: "ファッションで一番大切にすること？",
    options: [
      { label: "トレンドを押さえること", types: { feminine: 2, street: 1 } },
      { label: "自分らしさ・個性", types: { mode: 2, natural: 1 } },
      { label: "着心地・快適さ", types: { casual: 2, natural: 1 } },
      { label: "素材・品質・シルエット", types: { minimal: 2, mode: 1 } },
    ],
  },
  {
    id: 5,
    text: "好きなインスタアカウントは？",
    options: [
      { label: "韓国ファッション・オルチャン", types: { feminine: 2, street: 1 } },
      { label: "ミニマルライフ・インテリア", types: { minimal: 2 } },
      { label: "ヴィンテージ・古着", types: { natural: 2, street: 1 } },
      { label: "アバンギャルド・アート系", types: { mode: 2 } },
    ],
  },
  {
    id: 6,
    text: "普段のボトムスは？",
    options: [
      { label: "デニム（ワイドやテーパード）", types: { casual: 2, street: 1 } },
      { label: "スカート・ワンピース", types: { feminine: 2, natural: 1 } },
      { label: "スラックス・テーパードパンツ", types: { minimal: 2, mode: 1 } },
      { label: "ハーフパンツ・カーゴ", types: { street: 2, casual: 1 } },
    ],
  },
  {
    id: 7,
    text: "憧れる雰囲気は？",
    options: [
      { label: "パリジェンヌ・シック", types: { minimal: 2, feminine: 1 } },
      { label: "韓国アイドル・清楚系", types: { feminine: 2 } },
      { label: "フリーランサー・アーティスト", types: { mode: 2, natural: 1 } },
      { label: "スケーター・ストリート", types: { street: 2, casual: 1 } },
    ],
  },
  {
    id: 8,
    text: "バッグを選ぶとしたら？",
    options: [
      { label: "トートバッグ・エコバッグ", types: { natural: 2, casual: 1 } },
      { label: "ミニバッグ・チェーンバッグ", types: { feminine: 2 } },
      { label: "リュック・バックパック", types: { street: 2, casual: 1 } },
      { label: "構造的なフォルムのバッグ", types: { minimal: 1, mode: 2 } },
    ],
  },
];

type StyleType = "minimal" | "feminine" | "natural" | "mode" | "street" | "casual";

const RESULTS: Record<StyleType, {
  title: string;
  emoji: string;
  desc: string;
  keywords: string[];
  brands: string[];
  colors: string[];
  styles: string[];
  advice: string;
  gradient: string;
}> = {
  minimal: {
    title: "ミニマルクール",
    emoji: "⚪",
    desc: "シンプルの中に宿る知性とエレガンス。余白の美学を知る大人スタイル。",
    keywords: ["#ミニマルコーデ", "#シンプルコーデ", "#フレンチシック", "#モノトーン"],
    brands: ["UNIQLO", "COS", "Theory", "IENA", "TODAYFUL"],
    colors: ["オフホワイト", "ブラック", "グレージュ", "ネイビー"],
    styles: ["タックパンツ×白シャツ", "マキシスカート×クロップトップ", "ニット×テーパードパンツ"],
    advice: "あなたはシルエットと素材で勝負するタイプ。柄や装飾より「形」を意識してみて。バッグはシンプルな構造的フォルム、靴はローファーやフラットシューズが軸になる。",
    gradient: "linear-gradient(135deg,#374151,#9ca3af)",
  },
  feminine: {
    title: "フェミニンガーリー",
    emoji: "🌸",
    desc: "かわいさを武器にするトレンドセッター。SNS映えも完璧。",
    keywords: ["#フェミニンコーデ", "#韓国ファッション", "#ガーリーコーデ", "#オルチャン"],
    brands: ["Snidel", "Lily Brown", "ZARA", "SHEIN", "H&M"],
    colors: ["ベビーピンク", "ラベンダー", "ベージュ", "ホワイト"],
    styles: ["ミニスカ×ニット", "コルセットトップ×ワイドデニム", "ミルクマンコート×チェック"],
    advice: "あなたのセンスは韓国・Y2Kトレンドとの相性バツグン。チェックやフリルなど柄・装飾を積極的に取り入れて。ヘアアレンジとの総合コーデ感も意識してみよう。",
    gradient: "linear-gradient(135deg,#ec4899,#f9a8d4)",
  },
  natural: {
    title: "ナチュラルヴィンテージ",
    emoji: "🌿",
    desc: "古着と自然素材が似合う、唯一無二のオリジナルスタイル。",
    keywords: ["#ナチュラルコーデ", "#古着コーデ", "#ヴィンテージ", "#サステナブルファッション"],
    brands: ["BEAMS", "united arrows", "YAECA", "Margaret Howell", "古着屋"],
    colors: ["カーキ", "テラコッタ", "マスタード", "オリーブ"],
    styles: ["チェックシャツ×ゆるデニム", "リネンシャツ×ワイドパンツ", "古着Tシャツ×マキシスカート"],
    advice: "あなたの強みは他人と被らない唯一無二のコーデ力。素材感（リネン・コットン・ウール）を意識してアイテムを選ぼう。小物は革・木・布など天然素材でまとめると世界観が完成。",
    gradient: "linear-gradient(135deg,#4ade80,#86efac)",
  },
  mode: {
    title: "モードアバンギャルド",
    emoji: "🖤",
    desc: "ファッションをアートに昇華する先鋭的なスタイリスト。",
    keywords: ["#モードコーデ", "#アバンギャルド", "#ストリートモード", "#ユニークコーデ"],
    brands: ["Yohji Yamamoto", "COMME des GARÇONS", "マルジェラ", "ACNE STUDIOS"],
    colors: ["オールブラック", "ディープパープル", "バーガンディ", "オフホワイト"],
    styles: ["オーバーサイズブラック×ロングスカート", "解体系レイヤード", "構造的シルエット×プリント"],
    advice: "あなたはシルエットの破壊と再構築が得意なタイプ。ビッグシルエット・非対称・テクスチャーミックスを恐れずに実験を。コーデを'作品'として考えるとさらに深みが増す。",
    gradient: "linear-gradient(135deg,#1f2937,#7c3aed)",
  },
  street: {
    title: "ストリートY2K",
    emoji: "🧢",
    desc: "TikTokから生まれたリアルスタイル。トレンドを我が物にする。",
    keywords: ["#ストリートコーデ", "#Y2Kコーデ", "#スケーター", "#ストリートファッション"],
    brands: ["Supreme", "Nike", "Carhartt", "Champion", "BEAMS T"],
    colors: ["ブラック×ホワイト", "コバルトブルー", "ネオンカラー", "グラフィック"],
    styles: ["カーゴパンツ×グラフィックT", "バギーデニム×パーカー", "バスケジャージ×スリムシルエット"],
    advice: "あなたはスニーカーゲームとシューズ選びが勝負の分かれ目。レイヤードとオーバーサイズを駆使して。バッグは大きめのボストンやバックパック、キャップやビーニーで完成度UP。",
    gradient: "linear-gradient(135deg,#f59e0b,#ef4444)",
  },
  casual: {
    title: "カジュアルベーシック",
    emoji: "😊",
    desc: "着心地と使いやすさを追求。どんな日も安定したおしゃれ。",
    keywords: ["#カジュアルコーデ", "#ベーシックコーデ", "#きれいめカジュアル", "#デイリーコーデ"],
    brands: ["UNIQLO", "GU", "GAP", "無印良品", "niko and..."],
    colors: ["ネイビー", "ホワイト", "ライトグレー", "デニムブルー"],
    styles: ["白T×デニム", "パーカー×チノパン", "ボーダーニット×スラックス"],
    advice: "あなたはベーシックを極めると一気に洗練されるタイプ。鍵は'素材'と'フィット感'。同じデニムでもウォッシュ感・太さで印象が変わる。小物を一点こだわるだけでグッと垢抜ける。",
    gradient: "linear-gradient(135deg,#3b82f6,#60a5fa)",
  },
};

export default function PersonalityPage() {
  const [currentQ, setCurrentQ] = useState(0);
  const [scores, setScores] = useState<Record<StyleType, number>>({
    minimal: 0, feminine: 0, natural: 0, mode: 0, street: 0, casual: 0,
  });
  const [result, setResult] = useState<StyleType | null>(null);
  const [answered, setAnswered] = useState<number[]>([]);

  function handleAnswer(optionTypes: Partial<Record<StyleType, number>>) {
    const newScores = { ...scores };
    for (const [type, pts] of Object.entries(optionTypes)) {
      newScores[type as StyleType] = (newScores[type as StyleType] ?? 0) + (pts ?? 0);
    }
    setScores(newScores);
    setAnswered([...answered, currentQ]);

    if (currentQ + 1 >= QUESTIONS.length) {
      const top = (Object.entries(newScores) as [StyleType, number][])
        .sort(([, a], [, b]) => b - a)[0][0];
      setResult(top);
    } else {
      setCurrentQ(currentQ + 1);
    }
  }

  function reset() {
    setCurrentQ(0);
    setScores({ minimal: 0, feminine: 0, natural: 0, mode: 0, street: 0, casual: 0 });
    setResult(null);
    setAnswered([]);
  }

  const progress = (answered.length / QUESTIONS.length) * 100;

  return (
    <main className="min-h-dvh pb-24" style={{ background: "var(--background)" }}>
      <header className="sticky top-0 z-40 flex items-center justify-between px-4 py-3"
        style={{ background: "rgba(10,10,10,0.9)", backdropFilter: "blur(12px)", borderBottom: "1px solid var(--card-border)" }}>
        <Link href="/" className="font-black tracking-widest text-lg"
          style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          STYLSCORE
        </Link>
        <span className="text-sm font-bold" style={{ color: "#a855f7" }}>🧬 スタイル診断</span>
      </header>

      <div className="max-w-lg mx-auto px-4 py-6">
        {!result ? (
          <>
            {currentQ === 0 && answered.length === 0 && (
              <div className="text-center mb-8">
                <div className="text-5xl mb-3">🧬</div>
                <h1 className="text-2xl font-black mb-2">スタイル性格診断</h1>
                <p className="text-sm" style={{ color: "var(--muted)" }}>
                  8問の質問であなたのファッション性格を診断<br />あなたにぴったりのスタイルを発見しよう
                </p>
              </div>
            )}

            {/* プログレスバー */}
            <div className="mb-6">
              <div className="flex justify-between text-xs mb-2" style={{ color: "var(--muted)" }}>
                <span>Q{currentQ + 1} / {QUESTIONS.length}</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <div className="h-2 rounded-full" style={{ background: "var(--card-bg)" }}>
                <div className="h-2 rounded-full transition-all duration-500"
                  style={{ width: `${progress}%`, background: "linear-gradient(90deg,#a855f7,#e879f9)" }} />
              </div>
            </div>

            {/* 質問 */}
            <div className="rounded-2xl p-6 mb-6"
              style={{ background: "linear-gradient(135deg,rgba(168,85,247,0.1),rgba(232,121,249,0.1))", border: "1px solid rgba(168,85,247,0.3)" }}>
              <p className="text-lg font-black">{QUESTIONS[currentQ].text}</p>
            </div>

            {/* 選択肢 */}
            <div className="space-y-3">
              {QUESTIONS[currentQ].options.map((opt, i) => (
                <button key={i} onClick={() => handleAnswer(opt.types)}
                  className="w-full text-left p-4 rounded-xl font-bold transition-all"
                  style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
                  <span className="mr-3" style={{ color: "var(--muted)" }}>
                    {["A", "B", "C", "D"][i]}
                  </span>
                  {opt.label}
                </button>
              ))}
            </div>
          </>
        ) : (
          /* 結果表示 */
          (() => {
            const r = RESULTS[result];
            return (
              <div className="space-y-5">
                <div className="rounded-2xl p-6 text-center"
                  style={{ background: r.gradient, border: "none" }}>
                  <div className="text-6xl mb-3">{r.emoji}</div>
                  <h2 className="text-2xl font-black text-white mb-1">{r.title}</h2>
                  <p className="text-sm text-white/80">{r.desc}</p>
                </div>

                <div className="rounded-xl p-4" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
                  <h3 className="font-bold mb-3">🏷️ あなたのスタイルキーワード</h3>
                  <div className="flex flex-wrap gap-2">
                    {r.keywords.map((k, i) => (
                      <span key={i} className="px-3 py-1 rounded-full text-xs font-bold"
                        style={{ background: "rgba(168,85,247,0.15)", color: "#a855f7" }}>{k}</span>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl p-4" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
                  <h3 className="font-bold mb-3">🛍️ おすすめブランド</h3>
                  <div className="flex flex-wrap gap-2">
                    {r.brands.map((b, i) => (
                      <span key={i} className="px-3 py-1 rounded-full text-xs font-bold"
                        style={{ background: "rgba(59,130,246,0.1)", color: "#3b82f6" }}>{b}</span>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl p-4" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
                  <h3 className="font-bold mb-3">🎨 あなたに似合う色</h3>
                  <div className="flex flex-wrap gap-2">
                    {r.colors.map((c, i) => (
                      <span key={i} className="px-3 py-1 rounded-full text-xs font-bold"
                        style={{ background: "rgba(34,197,94,0.1)", color: "#22c55e" }}>{c}</span>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl p-4" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
                  <h3 className="font-bold mb-3">👗 おすすめコーデパターン</h3>
                  <div className="space-y-2">
                    {r.styles.map((s, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm">
                        <span>✓</span><span>{s}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl p-4"
                  style={{ background: "linear-gradient(135deg,rgba(168,85,247,0.1),rgba(232,121,249,0.1))", border: "1px solid rgba(232,121,249,0.3)" }}>
                  <h3 className="font-bold mb-2">💡 スタイリストアドバイス</h3>
                  <p className="text-sm leading-relaxed">{r.advice}</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button onClick={reset}
                    className="py-4 rounded-xl font-bold text-sm"
                    style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
                    🔄 再診断
                  </button>
                  <Link href="/" className="py-4 rounded-xl font-black text-sm text-center text-white"
                    style={{ background: "linear-gradient(135deg,#a855f7,#e879f9)" }}>
                    📸 コーデを採点
                  </Link>
                </div>
              </div>
            );
          })()
        )}
      </div>
      <BottomNav />
    </main>
  );
}
