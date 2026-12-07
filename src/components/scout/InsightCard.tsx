import { cn } from "@/lib/utils"
import { StatusTag } from "@/components/common/StatusTag"
import { Button } from "@/components/ui/button"
import { Confidence, type ConfidenceLevel } from "@/components/scout/Confidence"

export type InsightTone = "red" | "amber" | "green"

const stripe: Record<InsightTone, string> = { red: "before:bg-red", amber: "before:bg-amber", green: "before:bg-green" }

type InsightCardProps = {
  tone: InsightTone
  tag: string
  confidence: ConfidenceLevel
  title: string
  text: string
  primary: string
  secondary?: string
  onPrimary?: () => void
  onSecondary?: () => void
  /**
   * bare: no border of its own, for a row of insights inside one ScoutCard (the Overview brief).
   * card: stands alone with its own orange-edged border.
   */
  variant?: "card" | "bare"
  className?: string
}

/** Tone stripe, tag + confidence, a bold headline, a reason with numbers, then orange primary + ghost actions. */
export function InsightCard({
  tone,
  tag,
  confidence,
  title,
  text,
  primary,
  secondary,
  onPrimary,
  onSecondary,
  variant = "card",
  className,
}: InsightCardProps) {
  return (
    <article
      className={cn(
        "relative flex min-w-0 flex-col py-4 pr-[18px] pl-5",
        "before:absolute before:top-4 before:bottom-4 before:left-0 before:w-[3px] before:rounded-r-[3px]",
        stripe[tone],
        variant === "card" && "rounded-lg border border-brand-line bg-surface shadow-xs before:top-3.5 before:bottom-3.5",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <StatusTag label={tag} tone={tone} />
        <Confidence level={confidence} />
      </div>
      <h3 className="mt-2.5 font-semibold text-ink">{title}</h3>
      <p className="mt-1 text-[12.5px] leading-[18px] text-ink-2">{text}</p>
      <div className="mt-auto flex flex-wrap items-center gap-1 pt-3">
        <Button size="sm" onClick={onPrimary}>
          {primary}
        </Button>
        {secondary && (
          <Button size="sm" variant="ghost" onClick={onSecondary}>
            {secondary}
          </Button>
        )}
      </div>
    </article>
  )
}
