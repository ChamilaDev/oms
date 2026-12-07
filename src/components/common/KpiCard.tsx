import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { NamedIcon } from "@/components/common/NamedIcon"
import type { Tone } from "@/lib/status"
import { Delta } from "@/components/common/Delta"
import { Meter } from "@/components/common/Meter"
import { Spark } from "@/components/scout/Spark"

type KpiCardProps = {
  label: string
  value: ReactNode
  /** Icon name from mock data or a node. */
  icon?: string | ReactNode
  delta?: { value: string; direction: "up" | "down"; good?: boolean }
  /** Muted comparison after the delta ("vs last Sunday"). */
  hint?: ReactNode
  /** 0–100: shows a Meter instead of a delta. */
  meter?: number
  meterTone?: Tone
  /** A Scout-made figure ("Predicted late"): Spark next to the label and an orange-edged card. */
  scout?: boolean
  className?: string
}

/** Label + icon, a big tabular number, then a Delta + hint or a Meter. */
export function KpiCard({ label, value, icon, delta, hint, meter, meterTone = "brand", scout, className }: KpiCardProps) {
  return (
    <section
      className={cn(
        "flex min-w-0 flex-col gap-1.5 rounded-lg border bg-surface px-[18px] py-4 shadow-xs",
        scout ? "border-brand-line" : "border-line",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="label-xs flex items-center gap-1.5 truncate">
          {scout && <Spark size={16} />}
          {label}
        </h3>
        {typeof icon === "string" ? <NamedIcon name={icon} className="size-4 shrink-0 text-ink-3" /> : icon}
      </div>
      <p className="kpi truncate text-ink">{value}</p>
      {meter !== undefined ? (
        <Meter value={meter} tone={meterTone} label={label} valueText={`${meter}%`} className="mt-1.5" />
      ) : (
        (delta || hint) && (
          <p className="flex min-w-0 items-center gap-1.5 text-[11.5px] leading-4 text-ink-3">
            {delta && <Delta {...delta} />}
            {hint && <span className="truncate">{hint}</span>}
          </p>
        )
      )}
    </section>
  )
}
