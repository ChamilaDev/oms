import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Slot } from "radix-ui"

// DESIGN.md §4 Button: h-36 radius 10, 13px 600. sm = h-30 radius 8.
// Orange fills always carry dark text (text-on-brand). Focus = the global 2px orange outline.
const buttonVariants = cva(
  "group/button inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-transparent text-[13px] leading-none font-semibold whitespace-nowrap transition-colors select-none active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-red [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        /** primary: orange with dark text and a subtle inner bottom shadow */
        default:
          "bg-brand text-on-brand shadow-[inset_0_-1px_0_rgb(28_25_23/0.16)] hover:bg-brand-hover aria-expanded:bg-brand-hover",
        /** secondary: surface + line-2 border + shadow-xs */
        secondary:
          "border-line-2 bg-surface text-ink shadow-xs hover:bg-hover aria-expanded:bg-hover",
        /** alias of secondary, kept because shadcn internals ask for "outline" */
        outline:
          "border-line-2 bg-surface text-ink shadow-xs hover:bg-hover aria-expanded:bg-hover",
        ghost: "text-ink-2 hover:bg-hover hover:text-ink aria-expanded:bg-hover aria-expanded:text-ink",
        /** charcoal, for "Apply" / "Build rule" */
        ink: "bg-ink text-surface hover:bg-ink/85",
        /** Scout actions */
        soft: "border-brand-line bg-brand-soft text-brand-text hover:border-brand",
        destructive: "bg-red-bg text-red hover:border-red/40",
        link: "h-auto! px-0! text-brand-text underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-3.5 has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        xs: "h-6 gap-1 rounded-sm px-2 text-[11.5px] [&_svg:not([class*='size-'])]:size-3",
        sm: "h-[30px] gap-1 rounded-sm px-2.5 text-[12.5px] has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-10 px-4 text-[13.5px]",
        icon: "size-9",
        "icon-xs": "size-6 rounded-sm [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-[30px] rounded-sm [&_svg:not([class*='size-'])]:size-3.5",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
