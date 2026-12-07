import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { StatusTag } from "@/components/common/StatusTag"
import { Spark } from "@/components/scout/Spark"

type ScoutCardProps = {
  /** Header title. Defaults to "Scout". Pass null to drop the header strip. */
  title?: ReactNode | null
  /** Small brand tag after the title ("Updated 3:38 pm", "Needs your approval"). */
  tag?: string
  /** Right side of the header: confidence, ghost buttons… */
  headerRight?: ReactNode
  /** Footer actions, separated by a brand-line hairline. */
  footer?: ReactNode
  children?: ReactNode
  className?: string
  bodyClassName?: string
  /** Accessible name for the region when the title is not plain text. */
  ariaLabel?: string
}

/** Surface card with a 1px brand-line edge; header strip in brand-soft holding the Spark, a title and meta. */
export function ScoutCard({ title = "Scout", tag, headerRight, footer, children, className, bodyClassName, ariaLabel }: ScoutCardProps) {
  return (
    <section
      aria-label={ariaLabel ?? (typeof title === "string" ? title : undefined)}
      className={cn("min-w-0 overflow-hidden rounded-lg border border-brand-line bg-surface shadow-xs", className)}
    >
      {title !== null && (
        <header className="scout-head flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <Spark size={24} />
            <h2 className="truncate">{title}</h2>
            {tag && <StatusTag label={tag} tone="brand" dot={false} />}
          </div>
          {headerRight && <div className="flex shrink-0 flex-wrap items-center gap-2">{headerRight}</div>}
        </header>
      )}
      {children !== undefined && <div className={cn("p-4", bodyClassName)}>{children}</div>}
      {footer && <footer className="flex flex-wrap items-center gap-2 border-t border-brand-line px-4 py-3">{footer}</footer>}
    </section>
  )
}
