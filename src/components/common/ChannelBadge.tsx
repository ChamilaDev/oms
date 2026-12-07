import { cn } from "@/lib/utils"
import { channels, type Channel } from "@/lib/status"

type ChannelBadgeProps = {
  channel: Channel
  /** Show the channel name after the badge. */
  showLabel?: boolean
  size?: 18 | 22 | 28 | 40
  className?: string
}

const sizes = { 18: "size-[18px] rounded-[5px] text-[9px]", 22: "size-[22px] rounded-[6px] text-[10px]", 28: "size-7 rounded-[8px] text-[12px]", 40: "size-10 rounded-[12px] text-[16px]" }

/** 22px rounded square in the channel's own colours (the only fixed brand colours allowed, from status.ts). */
export function ChannelBadge({ channel, showLabel = false, size = 22, className }: ChannelBadgeProps) {
  const c = channels[channel]
  const darkTile = channel === "amazon" || channel === "tiktok"
  const badge = (
    <span
      role={showLabel ? undefined : "img"}
      aria-label={showLabel ? undefined : c.label}
      aria-hidden={showLabel || undefined}
      title={showLabel ? undefined : c.label}
      style={{ background: c.bg, color: c.fg }}
      className={cn(
        "inline-flex shrink-0 items-center justify-center leading-none font-extrabold",
        sizes[size],
        darkTile && "dark:ring-1 dark:ring-line-2 dark:ring-inset",
        !showLabel && className,
      )}
    >
      {c.letter}
    </span>
  )
  if (!showLabel) return badge
  return (
    <span className={cn("inline-flex items-center gap-2 text-[13px] text-ink", className)}>
      {badge}
      {c.label}
    </span>
  )
}
