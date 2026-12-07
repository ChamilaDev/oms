import type { ComponentProps, ReactNode } from "react"
import { Link } from "react-router-dom"
import { ArrowLeft } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

/** Page body: padding 28px (less on small screens), vertical gap 20px. */
export function Page({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("flex min-w-0 flex-1 flex-col gap-5 p-4 pb-12 sm:p-5 lg:p-7 lg:pb-12", className)} {...props} />
}

type PageHeaderProps = {
  title: ReactNode
  /** One line of ink-2 under the title. */
  description?: ReactNode
  /** Right side: secondary buttons first, then one orange primary. */
  actions?: ReactNode
  /** Back button before the title (order detail). */
  back?: { to: string; label: string }
  /** Tags next to the title (Paid, Picking, Shopify…). */
  tags?: ReactNode
  className?: string
}

/** H1 24/32 700 + one line of ink-2; actions on the right, wrapping under on small screens. */
export function PageHeader({ title, description, actions, back, tags, className }: PageHeaderProps) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-4", className)}>
      <div className="flex min-w-0 items-start gap-3">
        {back && (
          <Button asChild variant="secondary" size="icon" className="mt-0.5">
            <Link to={back.to} aria-label={back.label}>
              <ArrowLeft strokeWidth={1.8} />
            </Link>
          </Button>
        )}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="min-w-0">{title}</h1>
            {tags}
          </div>
          {description && <p className="mt-1 text-ink-2">{description}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}
