import { cn } from "@/lib/utils"
import { seriesBg, type Series } from "@/lib/series"

export type BarSegment = { label: string; value: number; color: Series }

type StackedBarProps = {
  segments: BarSegment[]
  /** What the bar shows, for screen readers ("Orders by channel"). */
  label: string
  height?: number
  className?: string
}

/** Segments sized by value with 3px gaps. */
export function StackedBar({ segments, label, height = 10, className }: StackedBarProps) {
  const total = segments.reduce((sum, s) => sum + s.value, 0) || 1
  const summary = segments.map((s) => `${s.label} ${Math.round((s.value / total) * 100)}%`).join(", ")
  return (
    <div role="img" aria-label={`${label}: ${summary}`} className={cn("flex w-full gap-[3px]", className)} style={{ height }}>
      {segments.map((s) => (
        <span
          key={s.label}
          title={`${s.label} · ${Math.round((s.value / total) * 100)}%`}
          className={cn("block h-full min-w-[3px] rounded-[3px]", seriesBg[s.color])}
          style={{ flexGrow: s.value, flexBasis: 0 }}
        />
      ))}
    </div>
  )
}
