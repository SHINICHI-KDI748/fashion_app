import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import type { FashionAnalysis } from "@/types/fashion";

interface Props {
  params: Promise<{ id: string }>;
}

function gradeInfo(score: number) {
  if (score >= 90) return { label: "S", color: "#fbbf24" };
  if (score >= 80) return { label: "A", color: "#e879f9" };
  if (score >= 70) return { label: "B", color: "#7c3aed" };
  if (score >= 60) return { label: "C", color: "#3b82f6" };
  return { label: "D", color: "#6b7280" };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("scores")
    .select("overall_score, analysis")
    .eq("share_id", id)
    .eq("is_public", true)
    .single();

  if (!data) return { title: "STYLSCORE" };

  const a = data.analysis as FashionAnalysis;
  const { label } = gradeInfo(data.overall_score);
  return {
    title: `${label}ランク ${data.overall_score}点 — STYLSCORE`,
    description: a.overallComment,
    openGraph: {
      title: `ファッション採点 ${label}ランク ${data.overall_score}点`,
      description: a.overallComment,
      images: [`/api/og/${id}`],
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function SharePage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("scores")
    .select("overall_score, analysis, created_at, image_url, profiles(username)")
    .eq("share_id", id)
    .eq("is_public", true)
    .single();

  if (!data) notFound();

  const a = data.analysis as FashionAnalysis;
  const { label, color } = gradeInfo(data.overall_score);
  const date = new Date(data.created_at).toLocaleDateString("ja-JP");

  return (
    <main className="min-h-dvh" style={{ background: "var(--background)" }}>
      <header className="sticky top-0 z-40 flex items-center px-4 py-3"
        style={{ background: "rgba(10,10,10,0.9)", backdropFilter: "blur(12px)", borderBottom: "1px solid var(--card-border)" }}>
        <Link href="/" className="font-black tracking-widest text-lg"
          style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          STYLSCORE
        </Link>
      </header>

      <div className="max-w-lg mx-auto px-4 py-8 flex flex-col gap-5">
        <div className="text-center">
          <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>{date}の採点結果</p>
          <div className="flex items-baseline justify-center gap-3">
            <span className="text-6xl font-black" style={{ color }}>{label}</span>
            <span className="text-4xl font-black">{data.overall_score}</span>
            <span style={{ color: "var(--muted)" }}>/ 100</span>
          </div>
        </div>

        <div className="rounded-2xl p-5" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
          <div className="flex flex-wrap gap-2 mb-4">
            {a.styleKeywords.map((kw) => (
              <span key={kw} className="text-sm px-3 py-1 rounded-full"
                style={{ background: "rgba(232,121,249,0.15)", color: "#e879f9", border: "1px solid rgba(232,121,249,0.3)" }}>
                {kw}
              </span>
            ))}
          </div>
          <p style={{ color: "var(--muted)", lineHeight: 1.7 }}>{a.overallComment}</p>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {a.categories.map((cat) => (
            <div key={cat.name} className="rounded-xl p-4"
              style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium">{cat.emoji} {cat.name}</span>
                <span className="font-black text-sm" style={{ color: cat.score >= 70 ? "#e879f9" : "var(--muted)" }}>
                  {cat.score}
                </span>
              </div>
              <div className="h-2 rounded-full overflow-hidden" style={{ background: "var(--card-border)" }}>
                <div className="h-full rounded-full"
                  style={{ width: `${cat.score}%`, background: cat.score >= 80 ? "linear-gradient(90deg,#e879f9,#7c3aed)" : "#7c3aed" }} />
              </div>
            </div>
          ))}
        </div>

        <Link href="/"
          className="block w-full py-4 rounded-xl font-bold text-center text-white"
          style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)" }}>
          自分のコーデも採点する →
        </Link>
      </div>
    </main>
  );
}
