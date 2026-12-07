import * as React from "react"
import { cn } from "@/lib/utils"

/** Shared field look: radius 10, line-2 border, orange 2px focus ring. Used by Input, Textarea, SelectTrigger. */
export const fieldClasses =
  "rounded-md border border-line-2 bg-surface text-[13.5px] text-ink shadow-xs transition-[border-color,box-shadow] outline-none placeholder:text-ink-3 focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:bg-sunken disabled:opacity-60 aria-invalid:border-red aria-invalid:ring-2 aria-invalid:ring-red/25"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        fieldClasses,
        "h-9 w-full min-w-0 px-3 py-1 file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-[13px] file:font-semibold file:text-ink",
        className
      )}
      {...props}
    />
  )
}

export { Input }
