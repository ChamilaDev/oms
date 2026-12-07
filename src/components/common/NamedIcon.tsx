import { createElement } from "react"
import type { LucideProps } from "lucide-react"
import { iconFor } from "@/lib/icons"

/** A lucide icon picked by the string names used in mock data ("truck", "undo-2"…). */
export function NamedIcon({ name, strokeWidth = 1.8, ...props }: LucideProps & { name: string }) {
  return createElement(iconFor(name), { "aria-hidden": true, strokeWidth, ...props })
}
