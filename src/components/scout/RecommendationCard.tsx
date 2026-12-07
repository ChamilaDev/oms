import { useState } from "react"
import { Check, CircleCheck, CopyCheck, TrendingUp, Undo2, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Well } from "@/components/common/Card"
import { ScoutCard } from "@/components/scout/ScoutCard"
import { Confidence, type ConfidenceLevel } from "@/components/scout/Confidence"

export type Resolution =
  | { kind: "apply"; text: string }
  | { kind: "similar"; text: string; count: number }
  | { kind: "alternative"; text: string }
  | { kind: "dismiss" }

type RecommendationCardProps = {
  /** What to do (17px bold): "Cancel and refund". */
  recommendation: string
  /** Why, with evidence. */
  why: string
  confidence: ConfidenceLevel
  /** Other open exceptions this also applies to (0 hides "Apply to N similar"). */
  similar: number
  /** Expected impact, shown in a well with a green icon. */
  impact: string
  /** "Choose another action" options. */
  alternatives?: { text: string; meta?: string }[]
  onResolve?: (resolution: Resolution) => void
  /** When given, the "similar" button calls this (e.g. to open a confirm dialog) instead of resolving in place. */
  onApplySimilar?: () => void
  /** Label for the "similar" button. Defaults to "Apply to N similar". */
  similarLabel?: string
  onUndo?: () => void
  className?: string
}

/**
 * "Scout recommends": action, why, confidence, similar cases, impact; Apply / Apply to N similar / Choose another / Dismiss.
 * The buttons are the visible confirm step. Afterwards a strip confirms what happened with Undo.
 * Give it a `key` per exception so the state resets when the selection changes.
 */
export function RecommendationCard({
  recommendation,
  why,
  confidence,
  similar,
  impact,
  alternatives = [],
  onResolve,
  onApplySimilar,
  similarLabel,
  onUndo,
  className,
}: RecommendationCardProps) {
  const [resolution, setResolution] = useState<Resolution | null>(null)
  const [showAlternatives, setShowAlternatives] = useState(false)

  const resolve = (r: Resolution) => {
    setResolution(r)
    setShowAlternatives(false)
    onResolve?.(r)
  }
  const undo = () => {
    setResolution(null)
    onUndo?.()
  }

  const done = resolution !== null
  const doneText =
    resolution?.kind === "dismiss"
      ? "Dismissed. Scout won’t suggest this again for this case."
      : resolution?.kind === "similar"
        ? `Applied to this and ${resolution.count} similar. Scout logged the decision and will learn from it.`
        : "Resolved. Scout logged the decision and will learn from it."

  return (
    <ScoutCard title="Scout recommends" headerRight={<Confidence level={confidence} showLevel />} className={className} bodyClassName="p-[18px]">
      <p className={cn("text-[17px] leading-6 font-bold text-ink", resolution?.kind === "dismiss" && "text-ink-3 line-through")}>
        {recommendation}
      </p>
      <p className="mt-1 text-[12.5px] leading-[18px] text-ink-2">{why}</p>
      {similar > 0 && (
        <p className="mt-2 inline-flex items-center gap-1.5 text-[11.5px] leading-4 font-semibold text-ink-3">
          <CopyCheck aria-hidden className="size-3.5" strokeWidth={1.8} />
          Also fits {similar} similar open {similar === 1 ? "case" : "cases"}
        </p>
      )}
      <Well className="mt-3.5 flex items-center gap-2.5 px-3 py-2.5">
        <TrendingUp aria-hidden className="size-4 shrink-0 text-green" strokeWidth={1.8} />
        <span className="text-[12.5px] leading-[18px] text-ink">{impact}</span>
      </Well>

      {!done && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Button onClick={() => resolve({ kind: "apply", text: recommendation })}>
            <Check aria-hidden strokeWidth={2.2} />
            {recommendation}
          </Button>
          {similar > 0 && (
            <Button
              variant="secondary"
              onClick={onApplySimilar ?? (() => resolve({ kind: "similar", text: recommendation, count: similar }))}
            >
              {similarLabel ?? `Apply to ${similar} similar`}
            </Button>
          )}
          {alternatives.length > 0 && (
            <Button variant="ghost" aria-expanded={showAlternatives} onClick={() => setShowAlternatives((v) => !v)}>
              Choose another action
            </Button>
          )}
          <Button variant="ghost" onClick={() => resolve({ kind: "dismiss" })}>
            <X aria-hidden />
            Dismiss
          </Button>
        </div>
      )}

      {!done && showAlternatives && (
        <ul className="mt-3 flex flex-col gap-2" aria-label="Other actions">
          {alternatives.map((alt) => (
            <li key={alt.text}>
              <Well className="flex items-center gap-2.5 px-3 py-2">
                <span className="min-w-0 flex-1 text-[12.5px] text-ink">{alt.text}</span>
                {alt.meta && <span className="shrink-0 text-[11.5px] text-ink-3">{alt.meta}</span>}
                <Button size="sm" variant="secondary" onClick={() => resolve({ kind: "alternative", text: alt.text })}>
                  Use
                </Button>
              </Well>
            </li>
          ))}
        </ul>
      )}

      {done && (
        <div
          role="status"
          className={cn(
            "mt-4 flex items-center gap-2.5 rounded-[12px] px-3.5 py-2.5",
            resolution.kind === "dismiss" ? "bg-grey-bg text-grey" : "bg-green-bg text-green",
          )}
        >
          <CircleCheck aria-hidden className="size-4 shrink-0" strokeWidth={1.9} />
          <span className="min-w-0 flex-1 text-[12.5px] leading-[18px] font-semibold">
            {resolution.kind === "alternative" ? `${resolution.text}. ` : ""}
            {doneText}
          </span>
          <Button size="sm" variant="ghost" onClick={undo} className="text-current hover:text-current">
            <Undo2 aria-hidden />
            Undo
          </Button>
        </div>
      )}
    </ScoutCard>
  )
}
