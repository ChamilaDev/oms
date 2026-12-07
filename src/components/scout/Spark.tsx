import { Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"

export type SparkSize = 16 | 20 | 24 | 28 | 32

const sizes: Record<SparkSize, string> = {
  16: "size-4 rounded-[5px] [&_svg]:size-2.5",
  20: "size-5 rounded-[6px] [&_svg]:size-3",
  24: "size-6 rounded-sm [&_svg]:size-3.5",
  28: "size-7 rounded-[9px] [&_svg]:size-4",
  32: "size-8 rounded-md [&_svg]:size-[18px]",
}

type SparkProps = {
  size?: SparkSize
  /**
   * solid (default, DESIGN.md): charcoal tile + orange sparkle in light, orange tile + dark sparkle in dark.
   * soft: brand-soft tile with a brand-line edge and an orange sparkle, for quieter places.
   */
  variant?: "solid" | "soft"
  /** Give it a name only when it stands alone; next to the word "Scout" it stays decorative. */
  label?: string
  className?: string
}

/** The Scout mark. Every AI element carries it. */
export function Spark({ size = 24, variant = "solid", label, className }: SparkProps) {
  return (
    <span
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(
        "inline-flex shrink-0 items-center justify-center",
        sizes[size],
        variant === "solid"
          ? "bg-ink text-brand dark:bg-brand dark:text-on-brand"
          : "border border-brand-line bg-brand-soft text-brand-text",
        className,
      )}
    >
      <Sparkles strokeWidth={2} fill="currentColor" />
    </span>
  )
}
