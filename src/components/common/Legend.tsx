import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { seriesBg, type Series } from "@/lib/series"

export type LegendItem = { label: ReactNode; color: Series; value?: ReactNode; dashed?: boolean }

/** 8px rounded squares (or a dashed line for "previous period") with 12px ink-2 labels. */
export function Legend({ items, className }: { items: LegendItem[]; className?: string }) {
  return (
    <ul className={cn("flex flex-wrap items-center gap-x-4 gap-y-1.5", className)}>
      {items.map((item, i) => (
        <li key={i} className="inline-flex items-center gap-1.5 text-[12px] leading-4 text-ink-2">
          {item.dashed ? (
            <i aria-hidden className="w-3.5 border-t-2 border-dashed border-ink-4" />
          ) : (
            <i aria-hidden className={cn("size-2 shrink-0 rounded-[3px]", seriesBg[item.color])} />
          )}
          {item.label}
          {item.value !== undefined && <span className="num font-semibold text-ink">{item.value}</span>}
        </li>
      ))}
    </ul>
  )
}
