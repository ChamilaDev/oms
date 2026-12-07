import type { ReactNode } from "react"
import { Inbox } from "lucide-react"
import { cn } from "@/lib/utils"

type EmptyStateProps = {
  icon?: ReactNode
  title: string
  description?: ReactNode
  /** Buttons. */
  action?: ReactNode
  className?: string
}

/** Centred icon tile, title, one line of help and an optional action. */
export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-1 px-6 py-12 text-center", className)}>
      <span
        aria-hidden
        className="mb-2 inline-flex size-11 items-center justify-center rounded-[12px] border border-line bg-sunken text-ink-3 [&_svg]:size-5"
      >
        {icon ?? <Inbox strokeWidth={1.8} />}
      </span>
      <h3 className="text-ink">{title}</h3>
      {description && <p className="max-w-sm text-[12.5px] leading-[18px] text-ink-3">{description}</p>}
      {action && <div className="mt-3 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  )
}
