"use client";

import { useMemo } from "react";
import type { FashionAnalysis } from "@/types/fashion";

interface HistoryEntry {
  image: string;
  analysis: FashionAnalysis;
  timestamp?: number;
  date?: string;
}

interface Props {
  history: HistoryEntry[];
}

function gradeColor(score: number): string {
  if (score >= 90) return "#fbbf24";
  if (score >= 80) return "#e879f9";
  if (score >= 70) return "#7c3aed";
  if (score >= 60) return "#3b82f6";
  return "#6b7280";
}

export default function ScoreHistoryChart({ history }: Props) {
  const data = useMemo(() => {
    return [...history].reverse().slice(0, 10);
  }, [history]);

  if (data.length < 2) return null;

  const scores = data.map(h => h.analysis.overallScore);
  const minScore = Math.max(0, Math.min(...scores) - 10);
  const maxScore = Math.min(100, Math.max(...scores) + 10);
  const range = maxScore - minScore || 1;

  const W = 300;
  const H = 80;
  const PAD = 8;
  const innerW = W - PAD * 2;
  const innerH = H - PAD * 2;

  const points = scores.map((s, i) => {
    const x = PAD + (i / (scores.length - 1)) * innerW;
    const y = PAD + (1 - (s - minScore) / range) * innerH;
    return { x, y, score: s };
  });

  const pathD = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  const areaD = `${pathD} L ${points[points.length - 1].x} ${H} L ${points[0].x} ${H} Z`;

  const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  const trend = scores[scores.length - 1] - scores[0];

  return (
    <div className="rounded-2xl p-4"
      style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="text-xs font-bold" style={{ color: "var(--muted)" }}>スコア推移</p>
          <p className="text-xs" style={{ color: "var(--muted)" }}>直近{data.length}回</p>
        </div>
        <div className="flex gap-3 text-right">
          <div>
            <p className="text-xs" style={{ color: "var(--muted)" }}>平均</p>
            <p className="font-black text-sm" style={{ color: gradeColor(avg) }}>{avg}</p>
          </div>
          <div>
            <p className="text-xs" style={{ color: "var(--muted)" }}>推移</p>
            <p className="font-black text-sm" style={{ color: trend > 0 ? "#22c55e" : trend < 0 ? "#ef4444" : "var(--muted)" }}>
              {trend > 0 ? `+${trend}` : trend === 0 ? "→" : trend}
            </p>
          </div>
        </div>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: "80px" }}>
        <defs>
          <linearGradient id="chart-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e879f9" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#e879f9" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Area fill */}
        <path d={areaD} fill="url(#chart-grad)" />
        {/* Line */}
        <path d={pathD} fill="none" stroke="#e879f9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        {/* Points */}
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="4" fill={gradeColor(p.score)} stroke="#0a0a0a" strokeWidth="1.5" />
          </g>
        ))}
        {/* Latest score label */}
        <text x={points[points.length - 1].x} y={points[points.length - 1].y - 8}
          textAnchor="middle" fill={gradeColor(points[points.length - 1].score)}
          fontSize="10" fontWeight="bold">
          {points[points.length - 1].score}
        </text>
      </svg>
    </div>
  );
}
