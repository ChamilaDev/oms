// /exceptions — reference/Exceptions.dc.html
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { CircleCheck, ListChecks, Workflow } from "lucide-react"
import { toast } from "sonner"
import { exceptionKpis } from "@/data/mock-data"
import { usd } from "@/lib/format"
import { DESKTOP_QUERY, useMediaQuery } from "@/lib/use-media-query"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Card } from "@/components/common/Card"
import { EmptyState } from "@/components/common/EmptyState"
import { FilterChip } from "@/components/common/FilterChip"
import { KpiCard } from "@/components/common/KpiCard"
import { Page, PageHeader } from "@/components/layout/PageHeader"
import { ConfirmActionCard, type ConfirmFact } from "@/components/scout/ConfirmActionCard"
import { ExceptionDetail } from "@/features/exceptions/ExceptionDetail"
import { ExceptionQueue } from "@/features/exceptions/ExceptionQueue"
import {
  categories,
  useExceptionQueue,
  type CategoryFilter,
  type ExceptionItem,
} from "@/features/exceptions/use-exception-queue"

const confidenceName = { 1: "Low", 2: "Medium", 3: "High", 4: "Very high" } as const
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`
/** "Resolve all low-risk": lower-severity fixes that aren't fraud calls (address fixes, carrier switches). */
const isLowRisk = (x: ExceptionItem) => x.severity.tone === "amber" && x.category !== "Fraud risk"

type ConfirmRequest = {
  title: string
  text: string
  facts: ConfirmFact[]
  confirmLabel: string
  successMessage: string
  items: ExceptionItem[]
  extra: number
  /** Keys the undo stored on confirm; the toast's Undo (owned by ConfirmActionCard) runs it after the dialog has closed. */
  id: number
}

function Kbd({ children }: { children: string }) {
  return (
    <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] border border-line-2 bg-surface px-1 font-sans text-[10.5px] font-semibold text-ink-3">
      {children}
    </kbd>
  )
}

export default function ExceptionsPage() {
  const navigate = useNavigate()
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const { open, counts, waiting, resolve } = useExceptionQueue()
  const [category, setCategory] = useState<CategoryFilter>("All")
  const [selectedId, setSelectedId] = useState<string | null>(open[0]?.id ?? null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [confirm, setConfirm] = useState<ConfirmRequest | null>(null)
  const confirmUndos = useRef(new Map<number, () => void>())

  const visible = useMemo(() => open.filter((x) => category === "All" || x.category === category), [open, category])
  const current = visible.find((x) => x.id === selectedId) ?? visible[0] ?? null

  const move = useCallback(
    (step: 1 | -1) => {
      if (!visible.length) return
      const i = current ? visible.indexOf(current) : -1
      const next = visible[Math.min(Math.max(i + step, 0), visible.length - 1)]
      setSelectedId(next.id)
    },
    [visible, current],
  )

  /** After `gone` leave the queue, select the row that took the current one's place. */
  const selectAfter = useCallback(
    (gone: ExceptionItem[]) => {
      if (!current || !gone.includes(current)) return
      const i = visible.indexOf(current)
      const rest = visible.filter((x) => !gone.includes(x))
      setSelectedId((rest[i] ?? rest[i - 1] ?? rest[rest.length - 1])?.id ?? null)
    },
    [visible, current],
  )

  const applyCurrent = useCallback(
    (text?: string) => {
      if (!current) return
      const item = current
      const done = text ?? item.recommendation
      selectAfter([item])
      setSheetOpen(false)
      const undo = resolve([item])
      toast.success(`Resolved ${item.ref}`, {
        description: done,
        action: {
          label: "Undo",
          onClick: () => {
            undo()
            setSelectedId(item.id)
          },
        },
      })
    },
    [current, resolve, selectAfter],
  )

  const askResolveSimilar = useCallback(() => {
    if (!current || current.similar === 0) return
    const total = current.similar + 1
    setConfirm({
      title: "Resolve all similar",
      text: `Apply “${current.recommendation}” to ${current.ref} and ${plural(current.similar, "similar open case")} in ${current.category}.`,
      facts: [
        { label: "Cases resolved", value: String(total) },
        { label: "Left to review", value: String(Math.max(counts.All - total, open.length - 1)) },
        { label: "Scout confidence", value: confidenceName[current.confidence], tone: current.confidence >= 3 ? "green" : "amber" },
      ],
      confirmLabel: `Resolve ${total} cases`,
      successMessage: `Resolved ${total} ${current.category.toLowerCase()} cases`,
      items: [current],
      extra: current.similar,
      id: Date.now(),
    })
  }, [current, counts.All, open.length])

  const askResolveLowRisk = () => {
    const items = open.filter(isLowRisk)
    if (!items.length) {
      toast("No low-risk exceptions left")
      return
    }
    setConfirm({
      title: "Resolve all low-risk",
      text: `Apply Scout’s recommendation to ${plural(items.length, "low-risk exception")}: ${items.map((x) => `${x.title.toLowerCase()} (${x.recommendation})`).join("; ")}.`,
      facts: [
        { label: "Cases resolved", value: String(items.length) },
        { label: "Orders released", value: usd(items.reduce((s, x) => s + x.amount, 0), 0) },
        { label: "Fraud calls included", value: "None", tone: "green" },
      ],
      confirmLabel: `Resolve ${items.length} cases`,
      successMessage: `Resolved ${plural(items.length, "low-risk case")}`,
      items,
      extra: 0,
      id: Date.now(),
    })
  }

  // J / K move through the queue, Enter applies Scout's recommendation. Ignored while typing or in a dialog.
  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || confirm) return
      const target = event.target as HTMLElement
      if (target.closest("input, textarea, select, [contenteditable='true'], [role='dialog'], [role='menu']")) return
      const key = event.key.toLowerCase()
      if (key === "j" || key === "k") {
        event.preventDefault()
        move(key === "j" ? 1 : -1)
      } else if (event.key === "Enter" && (target === document.body || target.closest("[data-exception-queue]"))) {
        event.preventDefault()
        applyCurrent()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [move, applyCurrent, confirm])

  const select = (id: string) => {
    setSelectedId(id)
    if (!desktop) setSheetOpen(true)
  }

  const detail = current && <ExceptionDetail key={current.id} item={current} onResolve={applyCurrent} onResolveSimilar={askResolveSimilar} />

  const remainingHere = counts[category]
  const emptyQueue = (
    <EmptyState
      icon={<CircleCheck strokeWidth={1.8} />}
      title={category === "All" ? "Queue cleared" : `${category} cleared`}
      description={
        remainingHere > 0
          ? `${plural(remainingHere, "more case")} ${remainingHere === 1 ? "isn’t" : "aren’t"} loaded in the demo. Undo from the toast to bring one back.`
          : "Nothing here needs a decision. Scout will flag new ones as orders arrive."
      }
      action={
        category !== "All" && (
          <Button variant="secondary" size="sm" onClick={() => setCategory("All")}>
            Show all categories
          </Button>
        )
      }
    />
  )

  return (
    <Page className="gap-[18px]">
      <PageHeader
        title="Exceptions"
        description={
          <>
            Scout checks every order as it arrives. These <b className="font-bold text-ink">{counts.All}</b> need a decision;{" "}
            <b className="font-bold text-ink">{exceptionKpis.autoFixedToday}</b> more were fixed automatically today.
          </>
        }
        actions={
          <>
            <Button variant="secondary" onClick={() => navigate("/automations")}>
              <Workflow aria-hidden strokeWidth={1.8} />
              Auto-resolve rules
            </Button>
            <Button variant="secondary" onClick={askResolveLowRisk}>
              <ListChecks aria-hidden strokeWidth={1.8} />
              Resolve all low-risk
            </Button>
          </>
        }
      />

      <section aria-label="Key figures" className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Open now" value={counts.All} hint={`${usd(waiting, 0)} in orders waiting`} />
        <KpiCard label="Fixed by Scout today" value={exceptionKpis.autoFixedToday} hint="address fixes, merges, reroutes" scout />
        <KpiCard
          label="Median time to resolve"
          value={exceptionKpis.medianResolve}
          delta={{ value: exceptionKpis.resolveDelta, direction: "down", good: true }}
          hint="since Scout"
        />
        <KpiCard
          label="Chargebacks avoided · 30 days"
          value={usd(exceptionKpis.chargebacksAvoided, 0)}
          hint={`${exceptionKpis.cancelled} orders cancelled before shipping`}
        />
      </section>

      <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
        {(["All", ...categories] as CategoryFilter[]).map((c) => (
          <FilterChip key={c} variant={c === category ? "on" : "default"} aria-pressed={c === category} count={counts[c]} onClick={() => setCategory(c)}>
            {c}
          </FilterChip>
        ))}
      </div>

      <div className="grid items-start gap-[18px] lg:grid-cols-[400px_minmax(0,1fr)]">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-line bg-sunken px-4 py-3">
            <span className="text-[12.5px] font-semibold text-ink">Sorted by impact</span>
            <span className="hidden items-center gap-1 text-[11.5px] text-ink-3 lg:inline-flex" aria-hidden>
              <Kbd>J</Kbd>
              <Kbd>K</Kbd>
              <span className="mr-1.5">move</span>
              <Kbd>Enter</Kbd>
              <span>apply</span>
            </span>
            <span className="sr-only">Keyboard: J and K move through the queue, Enter applies Scout’s recommendation.</span>
          </div>
          <ExceptionQueue
            items={visible}
            selectedId={current?.id ?? null}
            onSelect={select}
            onMove={move}
            onApply={() => applyCurrent()}
            empty={emptyQueue}
          />
        </Card>

        {desktop &&
          (detail ?? (
            <Card>
              <EmptyState
                icon={<CircleCheck strokeWidth={1.8} />}
                title={visible.length ? "Nothing selected" : "Nothing to review here"}
                description={visible.length ? "Pick an exception to see Scout’s read and recommendation." : "Pick another category, or undo from the toast."}
              />
            </Card>
          ))}
      </div>

      {!desktop && (
        <Sheet open={sheetOpen && Boolean(current)} onOpenChange={setSheetOpen}>
          <SheetContent side="right" className="w-[94vw] gap-0 bg-bg sm:max-w-lg">
            <SheetHeader className="border-b border-line">
              <SheetTitle>{current?.ref}</SheetTitle>
              <SheetDescription>{current?.category}</SheetDescription>
            </SheetHeader>
            <div className="min-h-0 flex-1 overflow-y-auto p-4">{detail}</div>
          </SheetContent>
        </Sheet>
      )}

      <Dialog open={confirm !== null} onOpenChange={(o) => !o && setConfirm(null)}>
        <DialogContent showCloseButton={false} className="border-0 bg-transparent p-0 shadow-none sm:max-w-lg">
          <DialogTitle className="sr-only">{confirm?.title}</DialogTitle>
          <DialogDescription className="sr-only">{confirm?.text}</DialogDescription>
          {confirm && (
            <ConfirmActionCard
              className="shadow-pop"
              text={confirm.text}
              facts={confirm.facts}
              confirmLabel={confirm.confirmLabel}
              successMessage={confirm.successMessage}
              editLabel="Review one by one"
              onConfirm={() => {
                selectAfter(confirm.items)
                setSheetOpen(false)
                confirmUndos.current.set(confirm.id, resolve(confirm.items, confirm.extra))
                setConfirm(null)
              }}
              onUndo={() => confirmUndos.current.get(confirm.id)?.()}
              onEdit={() => setConfirm(null)}
              onCancel={() => setConfirm(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </Page>
  )
}
