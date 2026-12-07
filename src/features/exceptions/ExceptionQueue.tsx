import { useEffect, useRef, type KeyboardEvent, type ReactNode } from "react"
import { CreditCard, MapPinOff, PackageX, ShieldAlert, Truck, type LucideIcon } from "lucide-react"
import type { ExceptionCategory } from "@/data/mock-data"
import { usd } from "@/lib/format"
import { cn } from "@/lib/utils"
import { Mono } from "@/components/common/Mono"
import { StatusTag } from "@/components/common/StatusTag"
import type { ExceptionItem } from "@/features/exceptions/use-exception-queue"

const categoryIcon: Record<ExceptionCategory, LucideIcon> = {
  "Fraud risk": ShieldAlert,
  "Address issues": MapPinOff,
  "Stock conflicts": PackageX,
  "Carrier delays": Truck,
  "Payment failed": CreditCard,
}

const categoryTile: Record<ExceptionCategory, string> = {
  "Fraud risk": "bg-red-bg text-red",
  "Address issues": "bg-amber-bg text-amber",
  "Stock conflicts": "bg-red-bg text-red",
  "Carrier delays": "bg-amber-bg text-amber",
  "Payment failed": "bg-red-bg text-red",
}

/** Order IDs are mono; "12 orders" style refs stay in the body font. */
export function ExceptionRef({ value, className }: { value: string; className?: string }) {
  return value.startsWith("#") ? <Mono className={className}>{value}</Mono> : <span className={className}>{value}</span>
}

type ExceptionQueueProps = {
  items: ExceptionItem[]
  selectedId: string | null
  onSelect: (id: string) => void
  /** Move the selection by one (J/K, arrows). */
  onMove: (step: 1 | -1) => void
  onApply: () => void
  empty: ReactNode
}

/**
 * Listbox of open exceptions, sorted by impact. Click selects; when focused, ↑/↓ (and J/K, handled
 * page-wide) move the selection and Enter applies Scout's recommendation.
 */
export function ExceptionQueue({ items, selectedId, onSelect, onMove, onApply, empty }: ExceptionQueueProps) {
  const listRef = useRef<HTMLDivElement>(null)

  // Keep the selected row visible, and keep focus on it when focus is already in the list.
  useEffect(() => {
    const list = listRef.current
    const el = list?.querySelector<HTMLElement>(`[data-id="${selectedId}"]`)
    if (!el) return
    el.scrollIntoView({ block: "nearest" })
    if (list?.contains(document.activeElement)) el.focus()
  }, [selectedId])

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      onMove(event.key === "ArrowDown" ? 1 : -1)
    }
  }

  if (items.length === 0) return <>{empty}</>

  return (
    <div ref={listRef} role="listbox" aria-label="Open exceptions" data-exception-queue onKeyDown={onKeyDown}>
      {items.map((x) => {
        const Icon = categoryIcon[x.category]
        const selected = x.id === selectedId
        return (
          <div
            key={x.id}
            data-id={x.id}
            role="option"
            aria-selected={selected}
            tabIndex={selected || (!selectedId && x === items[0]) ? 0 : -1}
            onClick={() => onSelect(x.id)}
            onDoubleClick={onApply}
            className={cn(
              "flex w-full cursor-pointer gap-3 border-b border-line px-4 py-3.5 text-left outline-none last:border-b-0",
              "focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-inset",
              selected ? "bg-brand-soft shadow-[inset_3px_0_0_var(--brand)]" : "hover:bg-hover",
            )}
          >
            <span aria-hidden className={cn("inline-flex size-[30px] shrink-0 items-center justify-center rounded-full", categoryTile[x.category])}>
              <Icon className="size-3.5" strokeWidth={1.9} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <ExceptionRef value={x.ref} className="text-[11.5px] leading-4 text-ink-2" />
                <span className="shrink-0 text-[11.5px] leading-4 text-ink-3">{x.age}</span>
              </div>
              <p className="mt-[3px] text-[13px] leading-[18px] font-semibold text-ink">{x.title}</p>
              <div className="mt-1.5 flex min-w-0 items-center gap-2">
                <StatusTag label={x.severity.label} tone={x.severity.tone} />
                <span className="truncate text-[11.5px] leading-4 text-ink-3">
                  {x.who} · {usd(x.amount)}
                </span>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
