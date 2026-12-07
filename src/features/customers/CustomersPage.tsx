// /customers — reference/Customers.dc.html
import { useId, useMemo, useState } from "react"
import { ArrowDownWideNarrow, ChevronDown, CircleCheck, Heart, MoreHorizontal, Search, Sparkles, Store, Undo2, UserPlus } from "lucide-react"
import { toast } from "sonner"
import { customers, segments, winBack } from "@/data/mock-data"
import { channels, toneFor, type Channel } from "@/lib/status"
import { asTone } from "@/lib/series"
import { num } from "@/lib/format"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Avatar } from "@/components/common/Avatar"
import { Card } from "@/components/common/Card"
import { ChannelBadge } from "@/components/common/ChannelBadge"
import { EmptyState } from "@/components/common/EmptyState"
import { FilterChip } from "@/components/common/FilterChip"
import { Money } from "@/components/common/Money"
import { StatusTag } from "@/components/common/StatusTag"
import { Page, PageHeader } from "@/components/layout/PageHeader"
import { Confidence } from "@/components/scout/Confidence"
import { Spark } from "@/components/scout/Spark"
import { WinBackSheet, type WinBackAudience } from "@/features/customers/WinBackSheet"

type Customer = (typeof customers)[number]
type SegmentName = (typeof segments)[number]["name"]
type Sort = "ltv" | "orders"
const ALL = "all"

/**
 * Which loaded customers fall in each Scout segment. The 6 sample customers are all top spenders,
 * so they're all VIPs; the other segments pick from them by churn risk and predicted next order.
 */
const inSegment: Record<SegmentName, (c: Customer) => boolean> = {
  VIP: (c) => c.ltv >= 1200,
  "Likely to churn": (c) => c.churn !== "Low",
  "Ready to reorder": (c) => Boolean(c.next?.startsWith("Dec")),
  "Wholesale accounts": () => false,
}

function NextOrder({ c }: { c: Customer }) {
  if (c.overdue) return <span className="text-[12.5px] font-semibold text-amber">Overdue by {c.overdue} days</span>
  const [when, why] = (c.next ?? "").split(" · ")
  return (
    <span className="text-[12.5px] text-ink">
      {when}
      {why && <span className="text-ink-3"> · {why}</span>}
    </span>
  )
}

export default function CustomersPage() {
  const searchId = useId()
  const [segment, setSegment] = useState<SegmentName | null>(segments.find((s) => "selected" in s && s.selected)?.name ?? null)
  const [query, setQuery] = useState("")
  const [channel, setChannel] = useState<Channel | typeof ALL>(ALL)
  const [sort, setSort] = useState<Sort>("ltv")
  const [sheet, setSheet] = useState<WinBackAudience | null>(null)
  const [sent, setSent] = useState(false)

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return customers
      .filter((c) => (!segment || inSegment[segment](c)) && (channel === ALL || c.channels.includes(channel)) && (!q || c.name.toLowerCase().includes(q) || c.place.toLowerCase().includes(q)))
      .sort((a, b) => (sort === "ltv" ? b.ltv - a.ltv : b.orders - a.orders))
  }, [segment, query, channel, sort])

  const send = (audience: WinBackAudience) => {
    setSheet(null)
    if (audience.kind === "segment") {
      setSent(true)
      toast.success(`Win-back campaign sent to Klaviyo`, {
        description: `${num(audience.count)} VIPs · goes out at 9:00 am local time`,
        action: { label: "Undo", onClick: () => setSent(false) },
      })
    } else {
      toast.success(`Win-back email queued for ${audience.name}`, { description: "Sent through Klaviyo at 9:00 am local time" })
    }
  }

  return (
    <Page className="gap-[18px]">
      <PageHeader
        title="Customers"
        description="48,210 customers across every channel, matched into one profile by email, phone and address."
        actions={
          <Button variant="secondary" onClick={() => toast("Add customer", { description: "Adding customers by hand isn’t part of the demo." })}>
            <UserPlus aria-hidden strokeWidth={1.8} />
            Add customer
          </Button>
        }
      />

      <div className="flex items-center gap-2.5">
        <Spark size={24} />
        <h2 className="text-[13px] font-semibold text-ink">Segments Scout keeps up to date</h2>
      </div>

      <div role="radiogroup" aria-label="Customer segment" className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {segments.map((s) => {
          const on = segment === s.name
          const tag = on ? { tone: "brand", label: "Selected" } : s.name === "VIP" ? null : s.tag
          return (
            <button
              key={s.name}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setSegment(on ? null : s.name)}
              className={cn(
                "flex min-w-0 cursor-pointer flex-col gap-1.5 rounded-lg border px-[18px] py-4 text-left shadow-xs transition-colors",
                on ? "border-brand-line bg-brand-soft" : "border-line bg-surface hover:border-line-2",
              )}
            >
              <span className="flex items-center justify-between gap-2">
                <span className={cn("label-xs truncate", on && "text-brand-text")}>{s.name}</span>
                {tag && <StatusTag label={tag.label} tone={asTone(tag.tone)} />}
              </span>
              <span className="kpi text-ink">{num(s.count)}</span>
              <span className={cn("text-[11.5px] leading-4", on ? "text-ink-2" : "text-ink-3")}>{s.text}</span>
            </button>
          )
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-[280px] max-w-full">
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-ink-3" strokeWidth={1.8} />
          <label htmlFor={searchId} className="sr-only">
            Search customers
          </label>
          <Input id={searchId} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Name or city" className="pl-8" />
        </div>
        {segment && (
          <FilterChip variant="on" onRemove={() => setSegment(null)} removeLabel={`Remove segment ${segment}`}>
            {segment}
          </FilterChip>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <FilterChip variant={channel === ALL ? "default" : "on"} icon={<Store aria-hidden strokeWidth={1.8} />}>
              {channel === ALL ? "Any channel" : channels[channel].label}
              <ChevronDown aria-hidden strokeWidth={1.8} />
            </FilterChip>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-52">
            <DropdownMenuRadioGroup value={channel} onValueChange={(v) => setChannel(v as Channel | typeof ALL)}>
              <DropdownMenuRadioItem value={ALL}>Any channel</DropdownMenuRadioItem>
              {(Object.keys(channels) as Channel[]).map((c) => (
                <DropdownMenuRadioItem key={c} value={c}>
                  {channels[c].label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <span className="grow" />
        <Button variant="ghost" size="sm" onClick={() => setSort(sort === "ltv" ? "orders" : "ltv")} aria-label={`Sorted by ${sort === "ltv" ? "lifetime value" : "orders"}. Change sort`}>
          <ArrowDownWideNarrow aria-hidden strokeWidth={1.8} />
          {sort === "ltv" ? "Lifetime value" : "Orders"}
        </Button>
      </div>

      <Card className="overflow-hidden">
        <Table className="min-w-[980px]">
          <TableHeader>
            <TableRow>
              <TableHead>Customer</TableHead>
              <TableHead>Channels</TableHead>
              <TableHead className="text-right">Orders</TableHead>
              <TableHead className="text-right">Lifetime value</TableHead>
              <TableHead>Last order</TableHead>
              <TableHead>
                <span className="inline-flex items-center gap-1">
                  <Sparkles aria-hidden className="size-3 text-brand-text" strokeWidth={2} />
                  Scout: next order
                </span>
              </TableHead>
              <TableHead>Churn risk</TableHead>
              <TableHead className="text-right">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={8} className="h-auto whitespace-normal">
                  <EmptyState
                    title="No customers match"
                    description={
                      segment === "Wholesale accounts"
                        ? "The demo’s sample customers are all retail shoppers. Pick another segment."
                        : "Clear the search or pick another channel."
                    }
                    className="py-10"
                  />
                </TableCell>
              </TableRow>
            ) : (
              rows.map((c) => (
                <TableRow key={c.name}>
                  <TableCell>
                    <span className="flex items-center gap-2.5">
                      <Avatar initials={c.initials} tone={c.tone} size={32} />
                      <span className="min-w-0">
                        <span className="block font-semibold text-ink">{c.name}</span>
                        <span className="block text-[11.5px] leading-4 text-ink-3">{c.place}</span>
                      </span>
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="flex gap-1">
                      {c.channels.map((ch) => (
                        <ChannelBadge key={ch} channel={ch} />
                      ))}
                    </span>
                  </TableCell>
                  <TableCell className="num text-right">{c.orders}</TableCell>
                  <TableCell className="text-right font-semibold">
                    <Money value={c.ltv} decimals={0} />
                  </TableCell>
                  <TableCell className="text-[12.5px] text-ink-2">{c.last}</TableCell>
                  <TableCell>
                    <NextOrder c={c} />
                  </TableCell>
                  <TableCell>
                    <StatusTag label={c.churn} tone={toneFor(c.churn)} />
                  </TableCell>
                  <TableCell className="text-right">
                    {c.overdue ? (
                      <Button size="sm" variant="soft" onClick={() => setSheet({ kind: "customer", name: c.name })}>
                        <Heart aria-hidden strokeWidth={1.8} />
                        Win back
                      </Button>
                    ) : (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button size="icon-sm" variant="ghost" aria-label={`More actions for ${c.name}`}>
                            <MoreHorizontal strokeWidth={1.8} />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuItem onSelect={() => toast(`Opening ${c.name}’s orders`, { description: "Customer profiles aren’t part of the demo." })}>
                            View orders
                          </DropdownMenuItem>
                          <DropdownMenuItem onSelect={() => toast("Email copied")}>Copy email</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      <section
        aria-label="Scout win-back suggestion"
        className="flex flex-wrap items-center gap-4 rounded-lg border border-brand-line bg-surface px-[18px] py-4 shadow-xs"
      >
        <Spark size={32} />
        <div className="min-w-0 flex-1 basis-72">
          <div className="flex flex-wrap items-center gap-2">
            <h2>Win back {num(winBack.count)} VIPs who stopped ordering</h2>
            <Confidence level={3} />
          </div>
          <p className="mt-0.5 text-[12.5px] leading-[18px] text-ink-2">{winBack.text}</p>
        </div>
        {sent ? (
          <div role="status" className="flex items-center gap-2 rounded-[10px] bg-green-bg px-3 py-2 text-green">
            <CircleCheck aria-hidden className="size-4" strokeWidth={2} />
            <span className="text-[12.5px] font-semibold">Sent to Klaviyo · {num(winBack.count)} recipients</span>
            <Button size="xs" variant="ghost" className="text-current hover:text-current" onClick={() => setSent(false)}>
              <Undo2 aria-hidden />
              Undo
            </Button>
          </div>
        ) : (
          <Button onClick={() => setSheet({ kind: "segment", count: winBack.count })}>Review email</Button>
        )}
      </section>

      <WinBackSheet audience={sheet} onOpenChange={(o) => !o && setSheet(null)} onSend={send} />
    </Page>
  )
}
