import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { toneClasses, toneFor, type Tone } from "@/lib/status"

type StatusTagProps = {
  /** The status word. Also picks the tone through toneFor() unless `tone` is given. */
  label: string
  tone?: Tone
  /** 6px dot before the label. Off by default for outline tags ("Low 4", "Picked"). */
  dot?: boolean
  icon?: ReactNode
  className?: string
}

/** Pill h-22, 11.5px/700, tinted background + 6px dot. */
export function StatusTag({ label, tone, dot, icon, className }: StatusTagProps) {
  const t = tone ?? toneFor(label)
  const showDot = dot ?? t !== "outline"
  return (
    <span
      className={cn(
        "inline-flex h-[22px] shrink-0 items-center gap-1.5 rounded-full px-[9px] text-[11.5px] leading-none font-bold whitespace-nowrap",
        toneClasses[t],
        className,
      )}
    >
      {showDot && <i aria-hidden className="size-1.5 shrink-0 rounded-full bg-current" />}
      {icon}
      {label}
    </span>
  )
}
