import { useRef, type KeyboardEvent, type ReactNode } from "react"
import { cn } from "@/lib/utils"
import { num } from "@/lib/format"

export type UnderlineTab<T extends string> = { value: T; label: ReactNode; count?: number | null }

type UnderlineTabsProps<T extends string> = {
  tabs: UnderlineTab<T>[]
  value: T
  onChange: (value: T) => void
  label: string
  className?: string
}

/**
 * 13px 600 ink-3 tabs over a hairline; active = ink with a 2px orange underline.
 * Count pills: hover bg / ink-3, active brand-soft / brand-text.
 * Filters a view in place, so it is a tablist without separate panels (aria-controls is optional).
 */
export function UnderlineTabs<T extends string>({ tabs, value, onChange, label, className }: UnderlineTabsProps<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0
    if (!step) return
    event.preventDefault()
    const next = (index + step + tabs.length) % tabs.length
    onChange(tabs[next].value)
    refs.current[next]?.focus()
  }

  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn("flex gap-[22px] overflow-x-auto border-b border-line [scrollbar-width:none]", className)}
    >
      {tabs.map((tab, i) => {
        const active = tab.value === value
        return (
          <button
            key={tab.value}
            ref={(el) => {
              refs.current[i] = el
            }}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(tab.value)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={cn(
              "-mb-px inline-flex shrink-0 cursor-pointer items-center gap-[7px] border-b-2 py-[11px] text-[13px] font-semibold whitespace-nowrap transition-colors",
              active ? "border-brand text-ink" : "border-transparent text-ink-3 hover:text-ink",
            )}
          >
            {tab.label}
            {tab.count != null && (
              <span
                className={cn(
                  "num rounded-full px-[7px] text-[11px] leading-[18px] font-bold",
                  active ? "bg-brand-soft text-brand-text" : "bg-hover text-ink-3",
                )}
              >
                {num(tab.count)}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
