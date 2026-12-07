import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"

/** Surface card: 1px line, radius 16, shadow-xs. */
export function Card({ className, ...props }: ComponentProps<"section">) {
  return <section className={cn("min-w-0 rounded-lg border border-line bg-surface shadow-xs", className)} {...props} />
}

type CardHeaderProps = {
  title: ReactNode
  description?: ReactNode
  /** Right side: buttons, segmented controls, meta. */
  actions?: ReactNode
  icon?: ReactNode
  className?: string
}

/** Header: padding 16px 18px 0, H2 title + one line of ink-3. */
export function CardHeader({ title, description, actions, icon, className }: CardHeaderProps) {
  return (
    <header className={cn("flex flex-wrap items-center justify-between gap-3 px-[18px] pt-4", className)}>
      <div className="flex min-w-0 items-center gap-2.5">
        {icon}
        <div className="min-w-0">
          <h2 className="truncate">{title}</h2>
          {description && <p className="text-[12.5px] leading-[18px] text-ink-3">{description}</p>}
        </div>
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}

/** Body: padding 14px 18px 18px. */
export function CardBody({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("px-[18px] pt-3.5 pb-[18px]", className)} {...props} />
}

export function CardFooter({ className, ...props }: ComponentProps<"footer">) {
  return (
    <footer
      className={cn("flex flex-wrap items-center gap-2 border-t border-line px-[18px] py-3", className)}
      {...props}
    />
  )
}

/** Sunken well inside a card. */
export function Well({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("rounded-[12px] border border-line bg-sunken", className)} {...props} />
}
