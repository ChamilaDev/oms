import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"
import { NamedIcon } from "@/components/common/NamedIcon"
import type { Tone } from "@/lib/status"
import { RichText } from "@/components/common/RichText"

const tileTones: Record<Tone, string> = {
  green: "bg-green-bg text-green",
  amber: "bg-amber-bg text-amber",
  red: "bg-red-bg text-red",
  blue: "bg-blue-bg text-blue",
  violet: "bg-violet-bg text-violet",
  // Scout events: solid orange with a dark icon.
  brand: "bg-brand text-on-brand",
  grey: "bg-hover text-ink-2",
  outline: "bg-hover text-ink-2",
}

/** List wrapper so the connector line stops at the last item. */
export function Feed({ className, ...props }: ComponentProps<"ol">) {
  return <ol className={cn("flex flex-col", className)} {...props} />
}

type FeedItemProps = {
  /** Icon name from mock data. */
  icon: string
  tone?: Tone
  /** Text with **bold** markers, or any node. */
  text: string | ReactNode
  meta?: ReactNode
  time?: ReactNode
  className?: string
}

/** 30px tinted icon tile + a 2px connector line down to the next item. */
export function FeedItem({ icon, tone = "grey", text, meta, time, className }: FeedItemProps) {
  return (
    <li
      className={cn(
        "relative flex gap-3 pb-4 last:pb-0",
        "before:absolute before:top-8 before:bottom-0.5 before:left-[14px] before:w-0.5 before:rounded-[1px] before:bg-line last:before:hidden",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "inline-flex size-[30px] shrink-0 items-center justify-center rounded-full border-2 border-surface",
          tone === "brand" ? "" : "ring-1 ring-line",
          tileTones[tone],
        )}
      >
        <NamedIcon name={icon} className="size-3.5" strokeWidth={1.9} />
      </span>
      <div className="min-w-0 flex-1 pt-[5px]">
        <div className="flex items-start justify-between gap-3">
          <p className="text-[13px] leading-[19px] text-ink-2">{typeof text === "string" ? <RichText text={text} /> : text}</p>
          {time && <span className="num shrink-0 text-[11.5px] leading-[19px] text-ink-3">{time}</span>}
        </div>
        {meta && <p className="mt-0.5 text-[11.5px] leading-4 text-ink-3">{meta}</p>}
      </div>
    </li>
  )
}
