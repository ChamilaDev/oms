// /orders/:id — reference/OrderDetail.dc.html
// #OK-48213 is fully built from `orderDetail`. Other orders reuse the layout with their own header
// (status, channel, payment, dates, warehouse) and say plainly that the body is sample content.
import { useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { ArrowLeft, ChevronDown, ChevronUp, Info, MoreHorizontal, Package, Printer, Undo2 } from "lucide-react"
import { toast } from "sonner"
import { orderDetail, orders, type Order } from "@/data/mock-data"
import { channels, type OrderStatus } from "@/lib/status"
import { orderPath } from "@/lib/nav"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Well } from "@/components/common/Card"
import { ChannelBadge } from "@/components/common/ChannelBadge"
import { EmptyState } from "@/components/common/EmptyState"
import { Mono } from "@/components/common/Mono"
import { StatusTag } from "@/components/common/StatusTag"
import { Page, PageHeader } from "@/components/layout/PageHeader"
import { ItemsCard } from "@/features/order-detail/ItemsCard"
import { TimelineCard } from "@/features/order-detail/TimelineCard"
import { CustomerCard, ScoutSummaryCard, ShippingCard } from "@/features/order-detail/SideCards"

/** "Dec 9" → "Wed, Dec 9" (the demo year is 2026). */
function withWeekday(promise: string): string {
  const date = new Date(`${promise}, 2026`)
  if (Number.isNaN(date.getTime())) return promise
  return date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })
}

/** "Today, 3:34 pm" → "today at 3:34 pm" */
const placedLabel = (time: string) => time.replace(/^Today, /, "today at ")

export default function OrderDetailPage() {
  const { id = "" } = useParams()
  const order = orders.find((o) => o.id === `#${id}`)
  if (!order) {
    return (
      <Page>
        <EmptyState
          title={`Order #${id} not found`}
          description="It may be from an earlier day. Only today’s latest orders are loaded in the demo."
          action={
            <Button asChild variant="secondary">
              <Link to="/orders">
                <ArrowLeft aria-hidden strokeWidth={1.8} />
                Back to orders
              </Link>
            </Button>
          }
        />
      </Page>
    )
  }
  // key: reset local status when moving to another order with prev/next.
  return <OrderDetail key={order.id} order={order} />
}

function OrderDetail({ order }: { order: Order }) {
  const navigate = useNavigate()
  const [status, setStatus] = useState<OrderStatus>(order.status)
  const isTemplate = order.id === orderDetail.id
  const index = orders.findIndex((o) => o.id === order.id)
  const prev = orders[index - 1]
  const next = orders[index + 1]

  const changeStatus = (to: OrderStatus, message: string) => {
    const from = status
    setStatus(to)
    toast(message, { action: { label: "Undo", onClick: () => setStatus(from) } })
  }

  const primary = (() => {
    switch (status) {
      case "New":
        return { label: "Release to picking", run: () => changeStatus("Picking", `${order.id} released to picking`) }
      case "Picking":
      case "Packing":
        return { label: "Mark as packed", run: () => changeStatus("Ready to ship", `${order.id} marked as packed`) }
      case "Ready to ship":
        return { label: "Print label", run: () => toast(`Label for ${order.id} sent to the printer`) }
      case "On hold":
        return { label: "Review hold", run: () => navigate("/exceptions") }
      default:
        return { label: "Track shipment", run: () => navigate("/shipments") }
    }
  })()

  const meta = [
    `Placed ${placedLabel(order.time)}`,
    order.promise !== "—" ? `Promise date ${withWeekday(order.promise)}` : null,
  ].filter(Boolean)

  return (
    <Page className="gap-[18px]">
      <PageHeader
        back={{ to: "/orders", label: "Back to orders" }}
        title={<Mono className="text-[24px] leading-8 font-bold tracking-normal">{order.id}</Mono>}
        tags={
          <>
            <StatusTag label={order.payment} tone={order.payment === "Net 30" ? "blue" : undefined} />
            <StatusTag label={status} />
            <StatusTag
              label={channels[order.channel].label.replace(" store", "")}
              tone="outline"
              icon={<ChannelBadge channel={order.channel} size={18} className="-ml-1" />}
            />
          </>
        }
        description={
          <span className="text-[12.5px] text-ink-3">
            {meta.join(" · ")} ·{" "}
            {order.warehouse === "Store" ? (
              "Sold in store"
            ) : (
              <>
                Fulfilled from <Mono>{order.warehouse}</Mono>
              </>
            )}
          </span>
        }
        actions={
          <>
            <div className="flex gap-0.5">
              <Button
                variant="secondary"
                size="icon"
                aria-label={prev ? `Previous order ${prev.id}` : "Previous order"}
                disabled={!prev}
                onClick={() => prev && navigate(orderPath(prev.id))}
              >
                <ChevronUp strokeWidth={1.8} />
              </Button>
              <Button
                variant="secondary"
                size="icon"
                aria-label={next ? `Next order ${next.id}` : "Next order"}
                disabled={!next}
                onClick={() => next && navigate(orderPath(next.id))}
              >
                <ChevronDown strokeWidth={1.8} />
              </Button>
            </div>
            <Button variant="secondary" onClick={() => toast(`Packing slip for ${order.id} sent to the printer`)}>
              <Printer aria-hidden strokeWidth={1.8} />
              Print
            </Button>
            <Button variant="secondary" onClick={() => toast("Refunds open in Shopify Payments", { description: "Refunds aren’t part of the demo." })}>
              <Undo2 aria-hidden strokeWidth={1.8} />
              Refund
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" size="icon" aria-label="More actions">
                  <MoreHorizontal strokeWidth={1.8} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onSelect={() => toast("Link copied")}>Copy link</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => toast(`Duplicated ${order.id} as a draft`)}>Duplicate</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => changeStatus("On hold", `${order.id} put on hold`)} disabled={status === "On hold"}>
                  Put on hold
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onSelect={() => changeStatus("Cancelled", `${order.id} cancelled`)}>
                  Cancel order
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button onClick={primary.run}>
              <Package aria-hidden strokeWidth={1.8} />
              {primary.label}
            </Button>
          </>
        }
      />

      {!isTemplate && (
        <Well className="flex items-start gap-2.5 px-4 py-3 text-[12.5px] text-ink-2">
          <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-ink-3" strokeWidth={1.8} />
          <p>
            Demo data: only <Link to={orderPath(orderDetail.id)} className="font-semibold text-brand-text hover:underline"><Mono>{orderDetail.id}</Mono></Link> has
            full detail. The header above is this order’s; the items, timeline and panels below are sample content from that order.
          </p>
        </Well>
      )}

      <div className="grid items-start gap-[18px] lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-[18px]">
          <ItemsCard />
          <TimelineCard />
        </div>
        <div className="flex min-w-0 flex-col gap-[18px]">
          <ScoutSummaryCard />
          <CustomerCard />
          <ShippingCard />
        </div>
      </div>
    </Page>
  )
}
