import { ArrowDown, ArrowUp } from "lucide-react"
import { cn } from "@/lib/utils"

type DeltaProps = {
  /** Already formatted, without sign: "18%", "1.1 h", "0.6 pts". */
  value: string
  direction: "up" | "down"
  /** Whether the change is good. Defaults to up = good. "Time to ship ↓ 1.1 h" is down and good. */
  good?: boolean
  className?: string
}

/** 20px pill: green when good, red when bad, with an arrow. */
export function Delta({ value, direction, good = direction === "up", className }: DeltaProps) {
  const Arrow = direction === "up" ? ArrowUp : ArrowDown
  return (
    <span
      className={cn(
        "num inline-flex h-5 shrink-0 items-center gap-[3px] rounded-full px-1.5 text-[11.5px] leading-none font-bold",
        good ? "bg-green-bg text-green" : "bg-red-bg text-red",
        className,
      )}
    >
      <Arrow aria-hidden className="size-3" strokeWidth={2.4} />
      <span className="sr-only">{direction === "up" ? "Up" : "Down"} </span>
      {value}
    </span>
  )
}
