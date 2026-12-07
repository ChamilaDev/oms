import { cn } from "@/lib/utils"
import type { Tone } from "@/lib/status"
import { toneFill } from "@/lib/series"

type MeterProps = {
  value: number
  max?: number
  tone?: Tone
  /** What is being measured, for screen readers ("Shipped on time"). */
  label: string
  /** Optional human value for screen readers ("97.2%"). */
  valueText?: string
  className?: string
}

/** 6px track in hover with a coloured fill. */
export function Meter({ value, max = 100, tone = "brand", label, valueText, className }: MeterProps) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100))
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={valueText}
      className={cn("h-1.5 w-full overflow-hidden rounded-[3px] bg-hover", className)}
    >
      <div className={cn("h-full rounded-[3px] transition-[width]", toneFill[tone])} style={{ width: `${pct}%` }} />
    </div>
  )
}
