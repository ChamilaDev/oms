import type { ComponentProps, ReactNode } from "react"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"

type BulkBarProps = {
  open: boolean
  /** "3 orders selected" */
  label: ReactNode
  onClear: () => void
  children: ReactNode
  /** fixed = floats over the page (default); absolute = inside a positioned container. */
  position?: "fixed" | "absolute"
  className?: string
}

/** Floating charcoal bar at the bottom centre: selection label, actions, ✕. */
export function BulkBar({ open, label, onClear, children, position = "fixed", className }: BulkBarProps) {
  if (!open) return null
  return (
    <div
      role="toolbar"
      aria-label="Bulk actions"
      className={cn(
        position,
        "bottom-7 left-1/2 z-40 flex max-w-[calc(100%-2rem)] -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-[14px] bg-ink py-1.5 pr-1.5 pl-4 text-surface shadow-pop",
        "animate-in fade-in-0 slide-in-from-bottom-2 duration-150",
        className,
      )}
    >
      <span aria-live="polite" className="mr-2.5 shrink-0 text-[12.5px] font-bold whitespace-nowrap">
        {label}
      </span>
      {children}
      <BulkBarButton onClick={onClear} aria-label="Clear selection" className="px-2">
        <X aria-hidden strokeWidth={2} />
      </BulkBarButton>
    </div>
  )
}

/** Transparent action on the dark bar. Use the regular orange <Button size="sm"> for "Ask Scout". */
export function BulkBarButton({ className, type = "button", ...props }: ComponentProps<"button">) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex h-[30px] shrink-0 cursor-pointer items-center gap-1.5 rounded-sm px-2.5 text-[12.5px] font-semibold whitespace-nowrap transition-colors hover:bg-surface/10 [&_svg]:size-3.5",
        className,
      )}
      {...props}
    />
  )
}
