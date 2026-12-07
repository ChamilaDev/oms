import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

/** JetBrains Mono for order IDs, SKUs, bins, warehouse codes and tracking numbers. */
export function Mono({ className, ...props }: ComponentProps<"span">) {
  return <span className={cn("mono whitespace-nowrap", className)} {...props} />
}
