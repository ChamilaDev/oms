import type { ReactNode } from "react"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"
import { DESKTOP_QUERY, useMediaQuery } from "@/lib/use-media-query"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet"

type DetailPanelProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  description?: ReactNode
  children: ReactNode
  footer?: ReactNode
  /** Desktop width in px. */
  width?: number
  className?: string
}

/**
 * Right-hand detail panel. On desktop (≥1024px) it sits inline as a sticky card next to the page content,
 * so put it inside a flex row: `<div className="flex gap-5"><div className="min-w-0 flex-1">…</div><DetailPanel …/></div>`.
 * Below 1024px it becomes a Sheet from the right.
 */
export function DetailPanel({ open, onOpenChange, title, description, children, footer, width = 380, className }: DetailPanelProps) {
  const desktop = useMediaQuery(DESKTOP_QUERY)

  if (!desktop) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="right" className="w-[92vw] gap-0 sm:max-w-md">
          <SheetHeader>
            <SheetTitle>{title}</SheetTitle>
            {description && <SheetDescription>{description}</SheetDescription>}
          </SheetHeader>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>
          {footer && <SheetFooter className="flex-row flex-wrap">{footer}</SheetFooter>}
        </SheetContent>
      </Sheet>
    )
  }

  if (!open) return null
  return (
    <aside
      aria-label={typeof title === "string" ? title : "Details"}
      style={{ width }}
      className={cn(
        "sticky top-[88px] flex max-h-[calc(100dvh-112px)] shrink-0 flex-col self-start overflow-hidden rounded-lg border border-line bg-surface shadow-xs",
        "animate-in fade-in-0 slide-in-from-right-2 duration-150",
        className,
      )}
    >
      <header className="flex items-start justify-between gap-3 border-b border-line px-[18px] py-4">
        <div className="min-w-0">
          <h2 className="truncate">{title}</h2>
          {description && <p className="text-[12.5px] leading-[18px] text-ink-3">{description}</p>}
        </div>
        <Button variant="ghost" size="icon-sm" aria-label="Close panel" onClick={() => onOpenChange(false)} className="-mt-0.5 -mr-1.5">
          <X strokeWidth={1.8} />
        </Button>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-[18px] py-4">{children}</div>
      {footer && <footer className="flex flex-wrap items-center gap-2 border-t border-line px-[18px] py-3">{footer}</footer>}
    </aside>
  )
}
