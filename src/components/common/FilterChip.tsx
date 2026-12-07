import type { ComponentProps, ReactNode } from "react"
import { Plus, Sparkles, X } from "lucide-react"
import { cn } from "@/lib/utils"

export type FilterChipVariant = "default" | "on" | "dash" | "ai"

const variants: Record<FilterChipVariant, string> = {
  default: "border-line-2 bg-surface text-ink-2 hover:bg-hover hover:text-ink",
  on: "border-ink bg-ink text-surface",
  dash: "border-dashed border-line-2 bg-transparent text-ink-2 hover:bg-hover hover:text-ink",
  ai: "border-brand-line bg-brand-soft text-brand-text hover:border-brand",
}

const base =
  "inline-flex h-[30px] shrink-0 items-center gap-1.5 rounded-full border px-[11px] text-[12.5px] font-semibold whitespace-nowrap transition-colors [&_svg]:size-3.5 [&_svg]:shrink-0"

type FilterChipProps = Omit<ComponentProps<"button">, "children"> & {
  variant?: FilterChipVariant
  icon?: ReactNode
  children: ReactNode
  /** Trailing count ("Likely to ship late 3"). */
  count?: ReactNode
  /** Shows a ✕ that removes the chip. The chip becomes a group of two buttons (label + remove). */
  onRemove?: () => void
  /** Accessible name for the ✕ ("Remove Channel: Amazon"). */
  removeLabel?: string
  size?: "sm" | "default"
}

/**
 * h-30 pill. default · on (charcoal, selected) · dash ("+ Filter") · ai (Scout smart view, sparkle).
 * With onRemove it renders a ✕ as its own button, so it is never a button inside a button.
 */
export function FilterChip({
  variant = "default",
  icon,
  children,
  count,
  onRemove,
  removeLabel,
  size = "default",
  className,
  type = "button",
  ...props
}: FilterChipProps) {
  const lead = icon ?? (variant === "ai" ? <Sparkles aria-hidden strokeWidth={1.8} /> : variant === "dash" ? <Plus aria-hidden strokeWidth={2} /> : null)
  const sizing = size === "sm" ? "h-[26px] px-2.5 text-[12px]" : ""
  const content = (
    <>
      {lead}
      {children}
      {count !== undefined && <b className="num font-bold">{count}</b>}
    </>
  )

  if (!onRemove) {
    return (
      <button
        type={type}
        className={cn(base, "cursor-pointer", variants[variant], sizing, className)}
        {...props}
      >
        {content}
      </button>
    )
  }

  const label = removeLabel ?? `Remove ${typeof children === "string" ? children : "filter"}`
  return (
    <span className={cn(base, "pr-1", variants[variant], sizing, className)}>
      {props.onClick ? (
        <button type={type} className="inline-flex cursor-pointer items-center gap-1.5" {...props}>
          {content}
        </button>
      ) : (
        content
      )}
      <button
        type="button"
        onClick={onRemove}
        aria-label={label}
        className="ml-0.5 inline-flex size-[22px] cursor-pointer items-center justify-center rounded-full opacity-70 hover:bg-current/15 hover:opacity-100"
      >
        <X aria-hidden strokeWidth={2.2} className="size-3!" />
      </button>
    </span>
  )
}
