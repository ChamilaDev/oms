import { cn } from "@/lib/utils"
import { usd, usdCompact } from "@/lib/format"

type MoneyProps = {
  value: number
  /** $2.74M / $96,420 style for KPIs. */
  compact?: boolean
  /** Decimal places for the full format (default 2). */
  decimals?: number
  className?: string
}

/** USD with tabular figures. Negative values use a real minus sign. */
export function Money({ value, compact = false, decimals = 2, className }: MoneyProps) {
  return <span className={cn("num whitespace-nowrap", className)}>{compact ? usdCompact(value) : usd(value, decimals)}</span>
}
