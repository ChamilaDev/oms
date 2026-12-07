import { cn } from "@/lib/utils"

export type ConfidenceLevel = 1 | 2 | 3 | 4

const levelNames: Record<ConfidenceLevel, string> = { 1: "Low", 2: "Medium", 3: "High", 4: "Very high" }

type ConfidenceProps = {
  level: ConfidenceLevel
  /** Also print the level word ("High") after the bars. */
  showLevel?: boolean
  className?: string
}

/** "Confidence" + 4 small bars (4×10, radius 2), filled bars orange. Screen readers hear "Confidence: High, 3 of 4". */
export function Confidence({ level, showLevel = false, className }: ConfidenceProps) {
  const name = levelNames[level]
  return (
    <span
      role="img"
      aria-label={`Confidence: ${name}, ${level} of 4`}
      title={`Confidence: ${name}`}
      className={cn("inline-flex shrink-0 items-center gap-[5px] text-[11px] leading-4 font-bold text-ink-3", className)}
    >
      <span aria-hidden>Confidence</span>
      <span aria-hidden className="inline-flex gap-0.5">
        {[1, 2, 3, 4].map((bar) => (
          <i key={bar} className={cn("h-2.5 w-1 rounded-[2px]", bar <= level ? "bg-brand" : "bg-line-2")} />
        ))}
      </span>
      {showLevel && (
        <span aria-hidden className="text-ink-2">
          {name}
        </span>
      )}
    </span>
  )
}
