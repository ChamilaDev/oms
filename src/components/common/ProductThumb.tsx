import { cn } from "@/lib/utils"
import { NamedIcon } from "@/components/common/NamedIcon"

type ProductThumbProps = {
  /** Tint from mock data (product-thumb tints are the one allowed hex besides channel badges). */
  tint?: string
  /** Icon name from mock data ("layers", "gift", "sun"…). */
  icon?: string
  size?: 32 | 40 | 48
  /** Product name for screen readers. Leave out when the name is printed next to the thumb. */
  label?: string
  className?: string
}

const sizes = { 32: "size-8 rounded-sm [&_svg]:size-4", 40: "size-10 rounded-md [&_svg]:size-[18px]", 48: "size-12 rounded-[12px] [&_svg]:size-5" }

/** Tinted square with a product icon. Slightly dimmed in dark mode so pale tints don't glow. */
export function ProductThumb({ tint, icon = "package", size = 40, label, className }: ProductThumbProps) {
  return (
    <span
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={tint ? { background: tint } : undefined}
      className={cn(
        "inline-flex shrink-0 items-center justify-center bg-c6 text-rail/45 dark:brightness-[0.82]",
        sizes[size],
        className,
      )}
    >
      <NamedIcon name={icon} />
    </span>
  )
}
