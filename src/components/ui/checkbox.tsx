import * as React from "react"
import { cn } from "@/lib/utils"
import { Checkbox as CheckboxPrimitive } from "radix-ui"
import { CheckIcon, MinusIcon } from "lucide-react"

// 16px, radius 5. Checked = orange fill with a dark check (never white on orange).
function Checkbox({
  className,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer group/checkbox relative flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-[5px] border border-line-2 bg-surface text-on-brand shadow-xs transition-colors after:absolute after:-inset-x-3 after:-inset-y-2 hover:border-ink-4 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-red data-checked:border-brand data-checked:bg-brand data-[state=indeterminate]:border-brand data-[state=indeterminate]:bg-brand",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center text-current transition-none [&>svg]:size-3"
      >
        <CheckIcon strokeWidth={3.25} className="group-data-[state=indeterminate]/checkbox:hidden" />
        <MinusIcon strokeWidth={3.25} className="hidden group-data-[state=indeterminate]/checkbox:block" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
