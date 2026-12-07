import { useState, type ReactNode } from "react"
import { CircleCheck, Undo2 } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Well } from "@/components/common/Card"
import { ScoutCard } from "@/components/scout/ScoutCard"

export type ConfirmFact = { label: string; value: string; tone?: "green" | "red" | "amber" }

const factTone = { green: "text-green", red: "text-red", amber: "text-amber" }

type ConfirmActionCardProps = {
  /** What will change, in one or two sentences. */
  text: ReactNode
  /** Three facts: orders affected, extra cost, on-time change. */
  facts: ConfirmFact[]
  confirmLabel?: string
  editLabel?: string
  /** Toast text after confirming. */
  successMessage?: string
  onConfirm?: () => void
  onUndo?: () => void
  onEdit?: () => void
  onCancel?: () => void
  className?: string
}

type Phase = "pending" | "applied" | "cancelled"

/**
 * Scout never acts without this step: nothing happens until Confirm.
 * Confirm → applied strip + a toast, both with Undo. Cancel → a quiet note.
 */
export function ConfirmActionCard({
  text,
  facts,
  confirmLabel = "Confirm and apply",
  editLabel = "Edit",
  successMessage = "Change applied",
  onConfirm,
  onUndo,
  onEdit,
  onCancel,
  className,
}: ConfirmActionCardProps) {
  const [phase, setPhase] = useState<Phase>("pending")

  const undo = () => {
    setPhase("pending")
    onUndo?.()
    toast("Undone. Nothing was changed.")
  }

  const confirm = () => {
    setPhase("applied")
    onConfirm?.()
    toast.success(successMessage, { action: { label: "Undo", onClick: undo } })
  }

  const cancel = () => {
    setPhase("cancelled")
    onCancel?.()
  }

  return (
    <ScoutCard
      title="Confirm action"
      tag={phase === "pending" ? "Needs your approval" : undefined}
      className={cn(phase === "cancelled" && "opacity-70", className)}
    >
      <p className={cn("text-[13px] leading-5 text-ink", phase === "cancelled" && "text-ink-3 line-through")}>{text}</p>
      <dl className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
        {facts.map((fact) => (
          <Well key={fact.label} className="px-3 py-2.5">
            <dt className="text-[11.5px] leading-4 text-ink-3">{fact.label}</dt>
            <dd className={cn("num font-semibold text-ink", fact.tone && factTone[fact.tone])}>{fact.value}</dd>
          </Well>
        ))}
      </dl>

      {phase === "pending" && (
        <div className="mt-3.5 flex flex-wrap gap-2">
          <Button onClick={confirm}>{confirmLabel}</Button>
          <Button variant="secondary" onClick={onEdit ?? (() => toast("Editing opens in the composer"))}>
            {editLabel}
          </Button>
          <Button variant="ghost" onClick={cancel}>
            Cancel
          </Button>
        </div>
      )}

      {phase === "applied" && (
        <div role="status" className="mt-3.5 flex items-center gap-2.5 rounded-[12px] bg-green-bg px-3.5 py-2.5 text-green">
          <CircleCheck aria-hidden className="size-4 shrink-0" strokeWidth={1.9} />
          <span className="min-w-0 flex-1 text-[12.5px] font-semibold">{successMessage}.</span>
          <Button size="sm" variant="ghost" onClick={undo} className="text-current hover:text-current">
            <Undo2 aria-hidden />
            Undo
          </Button>
        </div>
      )}

      {phase === "cancelled" && (
        <div role="status" className="mt-3.5 flex items-center gap-2.5 text-[12.5px] text-ink-3">
          Cancelled. Nothing was changed.
          <Button size="sm" variant="ghost" onClick={() => setPhase("pending")}>
            Review again
          </Button>
        </div>
      )}
    </ScoutCard>
  )
}
