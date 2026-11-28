"use client";

import { useState } from "react";
import type { HistoryEntry } from "@/hooks/useHistory";
import type { FashionAnalysis } from "@/types/fashion";

interface Props {
  history: HistoryEntry[];
  onSelect: (entry: HistoryEntry) => void;
  onDelete: (id: string) => void;
}

function gradeColor(score: number) {
  if (score >= 90) return "#fbbf24";
  if (score >= 80) return "#e879f9";
  if (score >= 70) return "#7c3aed";
  if (score >= 60) return "#3b82f6";
  return "#6b7280";
}

function gradeLabel(score: number) {
  if (score >= 90) return "S";
  if (score >= 80) return "A";
  if (score >= 70) return "B";
  if (score >= 60) return "C";
  return "D";
}

export default function HistoryDrawer({ history, onSelect, onDelete }: Props) {
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  if (history.length === 0) return null;

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-full"
        style={{ border: "1px solid var(--card-border)", color: "var(--muted)" }}
      >
        🕐 {history.length}件
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setOpen(false)}
            style={{ backdropFilter: "blur(4px)" }}
          />
          <div
            className="relative rounded-t-3xl flex flex-col max-h-[85dvh]"
            style={{ background: "#111", border: "1px solid var(--card-border)" }}
          >
            <div className="flex items-center justify-between px-5 py-4">
              <span className="font-bold">採点履歴</span>
              <button onClick={() => setOpen(false)} style={{ color: "var(--muted)" }}>✕</button>
            </div>
            <div className="overflow-y-auto px-4 pb-8 flex flex-col gap-3">
              {history.map((entry) => {
                const d = new Date(entry.date);
                const dateStr = `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;
                const color = gradeColor(entry.analysis.overallScore);
                const grade = gradeLabel(entry.analysis.overallScore);

                return (
                  <div
                    key={entry.id}
                    className="rounded-xl overflow-hidden flex gap-3 p-3 items-center"
                    style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}
                  >
                    <button className="flex-1 flex gap-3 items-center min-w-0 text-left" onClick={() => { onSelect(entry); setOpen(false); }}>
                      <img
                        src={entry.image}
                        alt=""
                        className="w-14 h-14 object-cover rounded-lg flex-shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-black text-lg" style={{ color }}>{grade}</span>
                          <span className="font-bold">{entry.analysis.overallScore}</span>
                          <span className="text-xs" style={{ color: "var(--muted)" }}>/ 100</span>
                        </div>
                        <div className="flex gap-1 flex-wrap">
                          {entry.analysis.styleKeywords.slice(0, 2).map((kw) => (
                            <span key={kw} className="text-xs px-1.5 py-0.5 rounded-full" style={{ background: "rgba(232,121,249,0.15)", color: "#e879f9" }}>{kw}</span>
                          ))}
                        </div>
                        <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>{dateStr}</p>
                      </div>
                    </button>
                    <button
                      onClick={() => {
                        setDeleting(entry.id);
                        setTimeout(() => { onDelete(entry.id); setDeleting(null); }, 300);
                      }}
                      className="flex-shrink-0 p-2 rounded-lg"
                      style={{ color: "var(--muted)", opacity: deleting === entry.id ? 0.3 : 1, transition: "opacity 0.3s" }}
                    >
                      🗑
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
