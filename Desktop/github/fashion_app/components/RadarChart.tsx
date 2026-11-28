"use client";

import type { ScoreCategory } from "@/types/fashion";

interface Props {
  categories: ScoreCategory[];
  size?: number;
}

export default function RadarChart({ categories, size = 200 }: Props) {
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.38;
  const n = categories.length;

  const angleOf = (i: number) => (Math.PI * 2 * i) / n - Math.PI / 2;

  const point = (i: number, ratio: number) => {
    const a = angleOf(i);
    return { x: cx + r * ratio * Math.cos(a), y: cy + r * ratio * Math.sin(a) };
  };

  const gridLevels = [0.25, 0.5, 0.75, 1];
  const scorePoints = categories.map((c, i) => point(i, c.score / 100));
  const scorePath = scorePoints.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ") + " Z";

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {/* Grid */}
      {gridLevels.map((lv) => {
        const pts = categories.map((_, i) => point(i, lv));
        const d = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ") + " Z";
        return <path key={lv} d={d} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={1} />;
      })}

      {/* Axes */}
      {categories.map((_, i) => {
        const p = point(i, 1);
        return <line key={i} x1={cx} y1={cy} x2={p.x.toFixed(1)} y2={p.y.toFixed(1)} stroke="rgba(255,255,255,0.1)" strokeWidth={1} />;
      })}

      {/* Score area */}
      <path d={scorePath} fill="rgba(232,121,249,0.15)" stroke="url(#radarGrad)" strokeWidth={2} />

      {/* Score dots */}
      {scorePoints.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={4} fill="#e879f9" />
      ))}

      {/* Labels */}
      {categories.map((cat, i) => {
        const a = angleOf(i);
        const lp = { x: cx + (r + 22) * Math.cos(a), y: cy + (r + 22) * Math.sin(a) };
        const anchor = Math.abs(Math.cos(a)) < 0.1 ? "middle" : Math.cos(a) > 0 ? "start" : "end";
        return (
          <g key={i}>
            <text
              x={lp.x}
              y={lp.y - 6}
              textAnchor={anchor}
              fontSize={9}
              fill="rgba(255,255,255,0.5)"
            >
              {cat.emoji}
            </text>
            <text
              x={lp.x}
              y={lp.y + 6}
              textAnchor={anchor}
              fontSize={9}
              fill="rgba(255,255,255,0.5)"
            >
              {cat.name}
            </text>
          </g>
        );
      })}

      <defs>
        <linearGradient id="radarGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e879f9" />
          <stop offset="100%" stopColor="#7c3aed" />
        </linearGradient>
      </defs>
    </svg>
  );
}
