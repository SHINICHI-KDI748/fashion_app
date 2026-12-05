interface ProgressBarProps {
  current: number
  total: number
  labels?: Record<number, string>
}

export function ProgressBar({ current, total, labels }: ProgressBarProps) {
  const pct = Math.round(((current - 1) / total) * 100)

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-1.5">
        <span className="text-xs text-[#666]">
          {labels?.[current] || `Step ${current}`}
        </span>
        <span className="text-xs text-[#666]">{current} / {total}</span>
      </div>
      <div className="h-0.5 bg-[#2a2a2a] rounded-full overflow-hidden">
        <div
          className="h-full bg-[#4ade80] rounded-full transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}
