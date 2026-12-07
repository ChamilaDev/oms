import { useRef, type KeyboardEvent, type ReactNode } from "react"
import { cn } from "@/lib/utils"

export type SegmentedOption<T extends string> = { value: T; label: ReactNode }

type SegmentedProps<T extends string> = {
  options: SegmentedOption<T>[]
  value: T
  onChange: (value: T) => void
  /** Accessible name for the group ("Time range"). */
  label: string
  size?: "sm" | "default"
  className?: string
}

/** Hover track with a line border (radius 11); items h-28 radius 8; active = surface + hairline ring. */
export function Segmented<T extends string>({ options, value, onChange, label, size = "default", className }: SegmentedProps<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])

  // Radio-group keyboard pattern: arrows move and select.
  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0
    if (!step) return
    event.preventDefault()
    const next = (index + step + options.length) % options.length
    onChange(options[next].value)
    refs.current[next]?.focus()
  }

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn("inline-flex shrink-0 gap-0.5 rounded-[11px] border border-line bg-hover p-[3px]", className)}
    >
      {options.map((option, i) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            ref={(el) => {
              refs.current[i] = el
            }}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-sm font-semibold whitespace-nowrap transition-colors [&_svg]:size-3.5",
              size === "sm" ? "h-6 px-2 text-[12px]" : "h-7 px-[11px] text-[12.5px]",
              active
                ? "bg-surface text-ink shadow-xs ring-1 ring-line"
                : "text-ink-2 hover:text-ink",
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
