import type { CSSProperties } from "react"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"
import { useTheme } from "@/lib/theme"

// Toasts float, so they use shadow-pop. Follows the app theme from src/lib/theme.ts.
const Toaster = ({ ...props }: ToasterProps) => {
  const { resolved } = useTheme()

  return (
    <Sonner
      theme={resolved}
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-4 text-green" />,
        info: <InfoIcon className="size-4 text-blue" />,
        warning: <TriangleAlertIcon className="size-4 text-amber" />,
        error: <OctagonXIcon className="size-4 text-red" />,
        loading: <Loader2Icon className="size-4 animate-spin text-ink-3" />,
      }}
      style={
        {
          "--normal-bg": "var(--surface)",
          "--normal-text": "var(--ink)",
          "--normal-border": "var(--line)",
          "--border-radius": "14px",
        } as CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "font-sans text-[13px]! shadow-pop!",
          title: "font-semibold",
          description: "text-ink-2!",
          actionButton: "bg-brand! text-on-brand! font-semibold! rounded-sm!",
          cancelButton: "bg-hover! text-ink! rounded-sm!",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
