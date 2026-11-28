"use client";

import { useState } from "react";
import type { FashionAnalysis } from "@/types/fashion";
import { generateShareImage } from "@/lib/generateShareImage";
import { track } from "@/lib/analytics";

interface Props {
  image: string;
  analysis: FashionAnalysis;
}

function gradeLabel(score: number) {
  if (score >= 90) return "S";
  if (score >= 80) return "A";
  if (score >= 70) return "B";
  if (score >= 60) return "C";
  return "D";
}

export default function ShareButton({ image, analysis }: Props) {
  const [state, setState] = useState<"idle" | "generating" | "done">("idle");

  const grade = gradeLabel(analysis.overallScore);
  const appUrl = typeof window !== "undefined" ? window.location.origin : "https://stylscore.app";
  const viralHook = analysis.viralComment ? `"${analysis.viralComment}"` : `${grade}ランク${analysis.overallScore}点だった😳`;
  const shareText = `AIにコーデ採点してもらったら${grade}ランク${analysis.overallScore}点だった😳\n${viralHook}\n${analysis.styleKeywords.slice(0, 3).join(" · ")}\n\n#STYLSCORE #ファッション採点 #AIスタイリスト\n${appUrl}`;
  const twitterText = encodeURIComponent(`AIにコーデ採点してもらったら${grade}ランク${analysis.overallScore}点だった😳\n${viralHook}\n${analysis.styleKeywords.slice(0, 2).join(" · ")}\n\n#STYLSCORE #ファッション採点`);
  const lineText = encodeURIComponent(shareText);

  const handleShare = async () => {
    setState("generating");
    track.shareClick("native");
    try {
      if (navigator.share) {
        try {
          const blob = await generateShareImage(image, analysis);
          const file = new File([blob], "stylscore.png", { type: "image/png" });
          await navigator.share({ title: "STYLSCORE", text: shareText, files: [file] });
          track.shareComplete("native_image");
        } catch {
          await navigator.share({ title: "STYLSCORE", text: shareText });
          track.shareComplete("native_text");
        }
      } else {
        await navigator.clipboard.writeText(shareText).catch(() => {});
        track.shareComplete("clipboard");
        setState("done");
        setTimeout(() => setState("idle"), 2500);
        return;
      }
    } catch {
      // cancel is fine
    } finally {
      if (state !== "done") setState("idle");
    }
  };

  const handleDownload = async () => {
    setState("generating");
    try {
      const blob = await generateShareImage(image, analysis);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `stylscore_${grade}${analysis.overallScore}pt.png`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setState("idle");
    }
  };

  return (
    <div className="flex flex-col gap-2">
      {/* Main share */}
      <div className="flex gap-2">
        <button
          onClick={handleShare}
          disabled={state === "generating"}
          className="flex-1 py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2"
          style={{
            background: "linear-gradient(135deg, #e879f9, #7c3aed)",
            color: "#fff",
            opacity: state === "generating" ? 0.7 : 1,
          }}
        >
          {state === "generating" ? (
            <><span className="animate-spin">⏳</span> 生成中...</>
          ) : state === "done" ? (
            <>✅ コピー完了!</>
          ) : (
            <>📤 シェアする</>
          )}
        </button>
        <button
          onClick={handleDownload}
          disabled={state === "generating"}
          className="py-3.5 px-4 rounded-xl"
          style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)", color: "var(--muted)" }}
          title="画像を保存"
        >
          💾
        </button>
      </div>

      {/* Quick social buttons */}
      <div className="flex gap-2">
        <a
          href={`https://twitter.com/intent/tweet?text=${twitterText}&url=${encodeURIComponent(appUrl)}`}
          target="_blank" rel="noopener noreferrer"
          className="flex-1 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
          style={{ background: "rgba(29,161,242,0.12)", color: "#1da1f2", border: "1px solid rgba(29,161,242,0.25)" }}
        >
          𝕏 ポスト
        </a>
        <a
          href={`https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(appUrl)}&text=${lineText}`}
          target="_blank" rel="noopener noreferrer"
          className="flex-1 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
          style={{ background: "rgba(0,185,0,0.12)", color: "#00b900", border: "1px solid rgba(0,185,0,0.25)" }}
        >
          LINE シェア
        </a>
        <a
          href={`https://www.instagram.com/`}
          target="_blank" rel="noopener noreferrer"
          className="flex-1 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
          style={{ background: "rgba(225,48,108,0.12)", color: "#e1306c", border: "1px solid rgba(225,48,108,0.25)" }}
          title="画像を保存してInstagramでシェア"
        >
          📸 Insta
        </a>
      </div>
    </div>
  );
}
