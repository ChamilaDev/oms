// /orders — reference/Orders.dc.html
import { useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import {
  ArrowDownWideNarrow,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Hand,
  Plus,
  Printer,
  SearchX,
  Sparkles,
  Store,
  Upload,
  Warehouse as WarehouseIcon,
} from "lucide-react"
import { toast } from "sonner"
import { nlFilterDemo, orderTabs, orders, smartViews, workspace, type Order, type Warehouse } from "@/data/mock-data"
import { channels, type Channel } from "@/lib/status"
import { num } from "@/lib/format"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Card } from "@/components/common/Card"
import { BulkBar, BulkBarButton } from "@/components/common/BulkBar"
import { EmptyState } from "@/components/common/EmptyState"
import { FilterChip } from "@/components/common/FilterChip"
import { UnderlineTabs } from "@/components/common/UnderlineTabs"
import { Page, PageHeader } from "@/components/layout/PageHeader"
import { NLFilterBar } from "@/components/scout/NLFilterBar"
import { Spark } from "@/components/scout/Spark"
import { OrdersTable } from "@/features/orders/OrdersTable"
import {
  matchesChip,
  matchesTab,
  sortLabels,
  sortOrders,
  type OrderTab,
  type SmartViewId,
  type SortKey,
} from "@/features/orders/order-filters"

const PAGE_SIZE = 25
const ALL = "all"
const warehouseOptions: Warehouse[] = [...workspace.warehouses, "Store"]
const paymentOptions: Order["payment"][] = ["Paid", "Authorized", "Net 30"]
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`

export default function OrdersPage() {
  const navigate = useNavigate()
  const [rows, setRows] = useState<Order[]>(orders)
  const [tab, setTab] = useState<OrderTab>("All")
  const [view, setView] = useState<SmartViewId | null>(null)
  const [nlChips, setNlChips] = useState<string[]>([])
  const [channel, setChannel] = useState<Channel | typeof ALL>(ALL)
  const [warehouse, setWarehouse] = useState<Warehouse | typeof ALL>(ALL)
  const [payment, setPayment] = useState<Order["payment"] | null>(null)
  const [sort, setSort] = useState<SortKey>("newest")
  const [selected, setSelected] = useState<Set<string>>(() => new Set())

  const visible = useMemo(() => {
    const viewMatch = smartViews.find((v) => v.id === view)?.match
    const list = rows.filter(
      (o) =>
        matchesTab(o, tab) &&
        (!viewMatch || viewMatch(o)) &&
        (channel === ALL || o.channel === channel) &&
        (warehouse === ALL || o.warehouse === warehouse) &&
        (!payment || o.payment === payment) &&
        nlChips.every((chip) => matchesChip(o, chip)),
    )
    return sortOrders(list, sort, rows)
  }, [rows, tab, view, channel, warehouse, payment, nlChips, sort])

  const tabTotal = orderTabs.find((t) => t.label === tab)?.count ?? 0
  const filtersOn = view !== null || channel !== ALL || warehouse !== ALL || payment !== null || nlChips.length > 0
  const selectedIds = rows.filter((o) => selected.has(o.id)).map((o) => o.id)

  const clearFilters = () => {
    setView(null)
    setChannel(ALL)
    setWarehouse(ALL)
    setPayment(null)
    setNlChips([])
  }

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const toggleAll = (checked: boolean) =>
    setSelected((prev) => {
      const next = new Set(prev)
      for (const o of visible) {
        if (checked) next.add(o.id)
        else next.delete(o.id)
      }
      return next
    })

  /** Local change to the selected orders, with Undo in the toast. */
  const updateSelected = (change: (o: Order) => Order, message: string) => {
    const before = rows
    const ids = new Set(selectedIds)
    setRows((prev) => prev.map((o) => (ids.has(o.id) ? change(o) : o)))
    toast(message, { action: { label: "Undo", onClick: () => setRows(before) } })
  }

  const n = selectedIds.length

  return (
    <Page>
      <PageHeader
        title="Orders"
        tags={<span className="num rounded-full bg-hover px-2 text-[12px] leading-[22px] font-bold text-ink-2">{num(orderTabs[0].count)}</span>}
        description="Every order from Shopify, Amazon, TikTok Shop, wholesale and your stores, in one queue."
        actions={
          <>
            <Button variant="secondary" onClick={() => toast("Import orders from CSV", { description: "File uploads aren’t part of the demo." })}>
              <Upload aria-hidden strokeWidth={1.8} />
              Import
            </Button>
            <Button variant="secondary" onClick={() => toast(`Exporting ${plural(visible.length, "order")} as CSV`)}>
              <Download aria-hidden strokeWidth={1.8} />
              Export
            </Button>
            <Button onClick={() => toast("New draft order started", { description: "Order creation isn’t part of the demo." })}>
              <Plus aria-hidden strokeWidth={2} />
              Create order
            </Button>
          </>
        }
      />

      <UnderlineTabs<OrderTab>
        label="Order status"
        tabs={orderTabs.map((t) => ({ value: t.label, label: t.label, count: t.count }))}
        value={tab}
        onChange={setTab}
      />

      <NLFilterBar
        demoQuery={nlFilterDemo.query}
        onChipsChange={setNlChips}
        onApply={(chips) =>
          toast(`${plural(visible.length, "order")} match`, { description: `${chips.join(" · ")} · on this page of today’s orders` })
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.06em] text-ink-3 uppercase">
          <Spark size={16} variant="soft" />
          Smart views
        </span>
        {smartViews.map((v) => {
          const on = view === v.id
          return (
            <FilterChip
              key={v.id}
              variant={on ? "on" : "ai"}
              aria-pressed={on}
              count={v.count}
              onClick={() => setView(on ? null : v.id)}
            >
              {v.label}
            </FilterChip>
          )
        })}

        <span className="grow" />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <FilterChip variant={channel === ALL ? "default" : "on"} icon={<Store aria-hidden strokeWidth={1.8} />}>
              {channel === ALL ? "All channels" : channels[channel].label}
              <ChevronDown aria-hidden strokeWidth={1.8} />
            </FilterChip>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuRadioGroup value={channel} onValueChange={(v) => setChannel(v as Channel | typeof ALL)}>
              <DropdownMenuRadioItem value={ALL}>All channels</DropdownMenuRadioItem>
              {(Object.keys(channels) as Channel[]).map((c) => (
                <DropdownMenuRadioItem key={c} value={c}>
                  {channels[c].label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <FilterChip variant={warehouse === ALL ? "default" : "on"} icon={<WarehouseIcon aria-hidden strokeWidth={1.8} />}>
              {warehouse === ALL ? "All warehouses" : warehouse}
              <ChevronDown aria-hidden strokeWidth={1.8} />
            </FilterChip>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuRadioGroup value={warehouse} onValueChange={(v) => setWarehouse(v as Warehouse | typeof ALL)}>
              <DropdownMenuRadioItem value={ALL}>All warehouses</DropdownMenuRadioItem>
              {warehouseOptions.map((w) => (
                <DropdownMenuRadioItem key={w} value={w} className="font-mono">
                  {w}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>

        {payment ? (
          <FilterChip variant="on" onRemove={() => setPayment(null)} removeLabel={`Remove filter Payment: ${payment}`}>
            Payment: {payment}
          </FilterChip>
        ) : (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <FilterChip variant="dash">Filter</FilterChip>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel>Payment</DropdownMenuLabel>
              {paymentOptions.map((p) => (
                <DropdownMenuItem key={p} onSelect={() => setPayment(p)}>
                  {p}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" aria-label={`Sort: ${sortLabels[sort]}`}>
              <ArrowDownWideNarrow aria-hidden strokeWidth={1.8} />
              {sortLabels[sort]}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuRadioGroup value={sort} onValueChange={(v) => setSort(v as SortKey)}>
              {(Object.keys(sortLabels) as SortKey[]).map((k) => (
                <DropdownMenuRadioItem key={k} value={k}>
                  {sortLabels[k]}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Card className="overflow-hidden">
        <OrdersTable
          rows={visible}
          selected={selected}
          onToggle={toggle}
          onToggleAll={toggleAll}
          empty={
            <EmptyState
              icon={<SearchX strokeWidth={1.8} />}
              title="No orders match these filters"
              description="Only today’s latest orders are loaded in the demo. Remove a filter or clear them all."
              action={
                filtersOn && (
                  <Button variant="secondary" size="sm" onClick={clearFilters}>
                    Clear filters
                  </Button>
                )
              }
            />
          }
        />
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-sunken px-[18px] py-3">
          <span className="text-[12.5px] text-ink-3" aria-live="polite">
            Showing {num(visible.length)} of {num(tabTotal)} today
          </span>
          <div className="flex items-center gap-1.5">
            <Button variant="secondary" size="icon-sm" aria-label="Previous page" disabled>
              <ChevronLeft strokeWidth={1.8} />
            </Button>
            <span className="num px-1.5 text-[12.5px] text-ink-2">
              Page 1 of {num(Math.max(1, Math.ceil(tabTotal / PAGE_SIZE)))}
            </span>
            <Button
              variant="secondary"
              size="icon-sm"
              aria-label="Next page"
              disabled={tabTotal <= PAGE_SIZE}
              onClick={() => toast("Only the first page is loaded in the demo")}
            >
              <ChevronRight strokeWidth={1.8} />
            </Button>
          </div>
        </div>
      </Card>

      <BulkBar open={n > 0} label={`${n} selected`} onClear={() => setSelected(new Set())} className="lg:left-[calc(50%+42px)]">
        <BulkBarButton onClick={() => toast(`Sent ${plural(n, "shipping label")} to the printer`)}>
          <Printer aria-hidden strokeWidth={1.8} />
          Print labels
        </BulkBarButton>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <BulkBarButton>
              <WarehouseIcon aria-hidden strokeWidth={1.8} />
              Change warehouse
            </BulkBarButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="center" side="top" className="w-44">
            <DropdownMenuLabel>Fulfil from</DropdownMenuLabel>
            {workspace.warehouses.map((w) => (
              <DropdownMenuItem
                key={w}
                className="font-mono"
                onSelect={() => updateSelected((o) => ({ ...o, warehouse: w }), `Moved ${plural(n, "order")} to ${w}`)}
              >
                {w}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <BulkBarButton onClick={() => updateSelected((o) => ({ ...o, status: "On hold" }), `Put ${plural(n, "order")} on hold`)}>
          <Hand aria-hidden strokeWidth={1.8} />
          Hold
        </BulkBarButton>
        <Button
          size="sm"
          className="ml-1"
          onClick={() => navigate(`/scout?q=${encodeURIComponent(`What should I know about ${selectedIds.join(", ")}?`)}`)}
        >
          <Sparkles aria-hidden strokeWidth={1.8} />
          Ask Scout
        </Button>
      </BulkBar>
    </Page>
  )
}
