// /returns — reference/Returns.dc.html
import { useState } from "react"
import { Link } from "react-router-dom"
import { ChevronDown, CircleCheck, Plus, Sparkles, Undo2 } from "lucide-react"
import { toast } from "sonner"
import { returnInsights, returnKpis, returnReasons, returnTabs, returns } from "@/data/mock-data"
import type { AvatarTone } from "@/lib/status"
import { asTone, type Series } from "@/lib/series"
import { orderPath } from "@/lib/nav"
import { usd } from "@/lib/format"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Avatar } from "@/components/common/Avatar"
import { Card, CardBody, CardHeader } from "@/components/common/Card"
import { EmptyState } from "@/components/common/EmptyState"
import { KpiCard } from "@/components/common/KpiCard"
import { Meter } from "@/components/common/Meter"
import { Mono } from "@/components/common/Mono"
import { Money } from "@/components/common/Money"
import { ProductThumb } from "@/components/common/ProductThumb"
import { StatusTag } from "@/components/common/StatusTag"
import { UnderlineTabs } from "@/components/common/UnderlineTabs"
import { Page, PageHeader } from "@/components/layout/PageHeader"
import { Confidence } from "@/components/scout/Confidence"
import { ScoutCard } from "@/components/scout/ScoutCard"

type Tab = (typeof returnTabs)[number][0]
type ReturnRow = (typeof returns)[number]
type RowStatus = "Needs review" | "Approved" | "Replacement sent" | "Rejected"

const k = returnKpis
const rowTones: AvatarTone[] = [4, 2, 5, 3, 6]
const insightIcons = ["layers", "sun", "gift"]
/** Top three reasons are product problems we can fix (c1); the rest are neutral (c6). */
const reasonSeries = (i: number): Series => (i < 3 ? "c1" : "c6")
const tabFor = (s: RowStatus): Tab => (s === "Replacement sent" ? "Approved" : s)

const insightDone: Record<string, string> = {
  "Draft listing update": "Listing update drafted for review in Shopify",
  "Use double-wall box rule": "Added as a draft rule in Automations",
  "Flag for new photos": "Flagged for the next photo shoot",
}

function ReasonsCard() {
  const total = 812
  return (
    <Card>
      <CardHeader title="Why customers return" description={`${total} returns · last 30 days`} />
      <CardBody className="flex flex-col gap-3 pt-[18px]">
        {returnReasons.map(([reason, pct], i) => (
          <div key={reason}>
            <div className="flex justify-between gap-3 text-[12.5px]">
              <span className="font-semibold text-ink">{reason}</span>
              <span className="num text-ink-2">{pct}%</span>
            </div>
            <Meter value={pct} series={reasonSeries(i)} label={reason} valueText={`${pct}% of returns`} className="mt-1.5 h-2" />
          </div>
        ))}
      </CardBody>
    </Card>
  )
}

function InsightsCard() {
  const [done, setDone] = useState<Record<string, boolean>>({})
  const set = (title: string, v: boolean) => setDone((p) => ({ ...p, [title]: v }))
  return (
    <ScoutCard title="What Scout learned from return notes" headerRight={<Confidence level={3} />} bodyClassName="px-4 pt-1.5 pb-4">
      <ul>
        {returnInsights.map((x, i) => (
          <li key={x.title} className="flex items-start gap-3 border-b border-line py-3 last:border-b-0">
            <ProductThumb tint={x.tint} icon={insightIcons[i]} />
            <div className="min-w-0 flex-1">
              <p className="text-[12.5px] font-semibold text-ink">{x.title}</p>
              <p className="mt-0.5 text-[11.5px] leading-4 text-ink-2">{x.text}</p>
              {done[x.title] ? (
                <div role="status" className="mt-2 flex items-center gap-2 rounded-[10px] bg-green-bg px-2.5 py-1 text-green">
                  <CircleCheck aria-hidden className="size-3.5 shrink-0" strokeWidth={2} />
                  <span className="min-w-0 flex-1 text-[11.5px] font-semibold">{insightDone[x.action] ?? "Done"}</span>
                  <Button size="xs" variant="ghost" className="text-current hover:text-current" onClick={() => set(x.title, false)}>
                    <Undo2 aria-hidden />
                    Undo
                  </Button>
                </div>
              ) : (
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <Button
                    size="sm"
                    variant="soft"
                    onClick={() => {
                      set(x.title, true)
                      toast.success(insightDone[x.action] ?? x.action, { action: { label: "Undo", onClick: () => set(x.title, false) } })
                    }}
                  >
                    {x.action}
                  </Button>
                  {"note" in x && x.note && <span className="text-[11.5px] text-ink-3">{x.note}</span>}
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-1 border-t border-brand-line pt-3 text-[11.5px] leading-4 text-ink-3">
        Sources: 812 return notes · customer photos · carrier damage claims
      </p>
    </ScoutCard>
  )
}

export default function ReturnsPage() {
  const [tab, setTab] = useState<Tab>("Needs review")
  const [status, setStatus] = useState<Record<string, RowStatus>>({})
  // Rows handled while this tab is open stay in view (with Undo) until the tab changes.
  const [handledHere, setHandledHere] = useState<string[]>([])

  const statusOf = (r: ReturnRow): RowStatus => status[r.rma] ?? "Needs review"
  const moved = (to: Tab) => returns.filter((r) => tabFor(statusOf(r)) === to).length - (to === "Needs review" ? returns.length : 0)

  const tabs = returnTabs.map(([label, count]) => ({
    value: label,
    label,
    count: count === null ? null : count + moved(label),
  }))

  const rows = returns.filter((r) => tabFor(statusOf(r)) === tab || handledHere.includes(r.rma))

  const changeTab = (t: Tab) => {
    setTab(t)
    setHandledHere([])
  }

  const act = (r: ReturnRow, to: RowStatus, message: string) => {
    const from = statusOf(r)
    setStatus((p) => ({ ...p, [r.rma]: to }))
    setHandledHere((p) => (p.includes(r.rma) ? p : [...p, r.rma]))
    toast.success(message, {
      description: `${r.rma} · ${r.customer}`,
      action: { label: "Undo", onClick: () => setStatus((p) => ({ ...p, [r.rma]: from })) },
    })
  }

  const undoRow = (r: ReturnRow) => {
    setStatus((p) => ({ ...p, [r.rma]: "Needs review" }))
    setHandledHere((p) => p.filter((x) => x !== r.rma))
  }

  const actionCell = (r: ReturnRow) => {
    const s = statusOf(r)
    if (s !== "Needs review") {
      return (
        <span className="inline-flex items-center gap-1.5">
          <StatusTag label={s} tone={s === "Rejected" ? "red" : "green"} />
          {handledHere.includes(r.rma) && (
            <Button size="icon-xs" variant="ghost" aria-label={`Undo ${s.toLowerCase()} for ${r.rma}`} onClick={() => undoRow(r)}>
              <Undo2 />
            </Button>
          )}
        </span>
      )
    }
    if (r.action === "Approve") {
      return (
        <Button size="sm" onClick={() => act(r, "Approved", `Return approved · ${usd(r.refund)} refund queued`)}>
          Approve
        </Button>
      )
    }
    if (r.action === "Send replacement") {
      return (
        <Button size="sm" variant="secondary" onClick={() => act(r, "Replacement sent", "Replacement order created")}>
          Send replacement
        </Button>
      )
    }
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="sm" variant="secondary">
            Review
            <ChevronDown aria-hidden strokeWidth={1.8} />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60">
          <DropdownMenuItem onSelect={() => act(r, "Approved", "Approved as a goodwill exception")}>Approve as goodwill exception</DropdownMenuItem>
          <DropdownMenuItem variant="destructive" onSelect={() => act(r, "Rejected", "Return rejected · customer emailed the policy")}>
            Reject · outside policy
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    )
  }

  return (
    <Page className="gap-[18px]">
      <PageHeader
        title="Returns"
        description="Return requests from every channel. Scout grades customer photos and approves the easy ones automatically."
        actions={
          <Button variant="secondary" onClick={() => toast("Create return", { description: "Creating returns by hand isn’t part of the demo." })}>
            <Plus aria-hidden strokeWidth={2} />
            Create return
          </Button>
        }
      />

      <section aria-label="Key figures" className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Open returns" value={k.open} hint={`${k.waiting} waiting on you · ${k.inTransit} in transit`} />
        <KpiCard label="Return rate · 30 days" value={`${k.rate}%`} delta={{ value: k.rateDelta, direction: "down", good: true }} hint="vs prior 30 days" />
        <KpiCard label="Refunds pending" value={usd(k.refundsPending, 0)} hint={`${k.refundCount} refunds, oldest 2 days`} />
        <KpiCard label="Auto-approved by Scout" value={`${k.autoApproved}%`} hint="clear photos, within policy" scout />
      </section>

      <div className="grid items-start gap-4 xl:grid-cols-2">
        <ReasonsCard />
        <InsightsCard />
      </div>

      <UnderlineTabs<Tab> label="Return status" tabs={tabs} value={tab} onChange={changeTab} />

      <Card className="overflow-hidden">
        <Table className="min-w-[1040px]">
          <TableHeader>
            <TableRow>
              <TableHead>Return</TableHead>
              <TableHead>Order</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Item</TableHead>
              <TableHead>Reason</TableHead>
              <TableHead>
                <span className="inline-flex items-center gap-1">
                  <Sparkles aria-hidden className="size-3 text-brand-text" strokeWidth={2} />
                  Scout photo check
                </span>
              </TableHead>
              <TableHead className="text-right">Refund</TableHead>
              <TableHead>Requested</TableHead>
              <TableHead className="text-right">
                <span className="sr-only">Action</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={9} className="h-auto whitespace-normal">
                  <EmptyState
                    icon={<CircleCheck strokeWidth={1.8} />}
                    title={tab === "Needs review" ? "Nothing waiting on you" : `No ${tab.toLowerCase()} returns loaded`}
                    description="The demo loads the five most recent requests. Handle one from Needs review to see it here."
                    className="py-10"
                  />
                </TableCell>
              </TableRow>
            ) : (
              rows.map((r) => {
                const i = returns.indexOf(r)
                return (
                  <TableRow key={r.rma}>
                    <TableCell>
                      <Mono className="font-semibold text-ink">{r.rma}</Mono>
                    </TableCell>
                    <TableCell>
                      <Link to={orderPath(r.order)} className="rounded-[4px] text-ink-2 hover:text-brand-text hover:underline">
                        <Mono className="text-[12.5px]">{r.order}</Mono>
                      </Link>
                    </TableCell>
                    <TableCell>
                      <span className="flex items-center gap-2">
                        <Avatar initials={r.initials} tone={rowTones[i % rowTones.length]} size={24} />
                        <span className="text-[12.5px]">{r.customer}</span>
                      </span>
                    </TableCell>
                    <TableCell className="text-[12.5px]">{r.item}</TableCell>
                    <TableCell className="text-[12.5px]">{r.reason}</TableCell>
                    <TableCell>
                      <StatusTag label={r.check.label} tone={asTone(r.check.tone)} />
                    </TableCell>
                    <TableCell className="text-right font-semibold">
                      <Money value={r.refund} />
                    </TableCell>
                    <TableCell className="text-[12.5px] text-ink-2">{r.requested}</TableCell>
                    <TableCell className="text-right">{actionCell(r)}</TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </Card>
    </Page>
  )
}
