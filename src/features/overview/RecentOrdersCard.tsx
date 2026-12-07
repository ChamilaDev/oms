import { Link } from "react-router-dom"
import { ArrowRight, ShieldCheck } from "lucide-react"
import { recentOrders } from "@/data/selectors"
import type { Order } from "@/data/mock-data"
import { orderPath } from "@/lib/nav"
import { riskTag } from "@/lib/status"
import { usd } from "@/lib/format"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardHeader } from "@/components/common/Card"
import { Avatar } from "@/components/common/Avatar"
import { ChannelBadge } from "@/components/common/ChannelBadge"
import { Mono } from "@/components/common/Mono"
import { StatusTag } from "@/components/common/StatusTag"
import { channels } from "@/lib/status"

/** Scout column: fraud ≥ 50 wins, then late-delivery risk, else "Low risk". */
function ScoutTag({ order }: { order: Order }) {
  if (order.risk >= 50) {
    const r = riskTag(order.risk)
    return <StatusTag label={r.label} tone={r.tone} />
  }
  if (order.lateRisk) return <StatusTag label="Late risk" tone="amber" />
  return <StatusTag label="Low risk" tone="outline" icon={<ShieldCheck aria-hidden className="size-3" strokeWidth={2} />} />
}

export function RecentOrdersCard() {
  return (
    <Card className="overflow-hidden">
      <CardHeader
        className="pb-3"
        title="Recent orders"
        description="Live from all channels"
        actions={
          <Button size="sm" variant="ghost" asChild>
            <Link to="/orders">
              All orders
              <ArrowRight aria-hidden strokeWidth={1.8} />
            </Link>
          </Button>
        }
      />
      <Table className="border-t border-line">
        <TableHeader>
          <TableRow>
            <TableHead>Order</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead>Channel</TableHead>
            <TableHead className="text-right">Total</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Scout</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {recentOrders.map((o) => (
            <TableRow key={o.id}>
              <TableCell>
                <Link to={orderPath(o.id)} className="rounded-[4px] font-semibold text-ink hover:text-brand-text hover:underline">
                  <Mono>{o.id}</Mono>
                </Link>
                <p className="text-[11.5px] leading-4 text-ink-3">
                  {o.time.replace(/^Today, /, "")} · {o.items} {o.items === 1 ? "item" : "items"}
                </p>
              </TableCell>
              <TableCell>
                <span className="flex items-center gap-2">
                  <Avatar initials={o.initials} tone={o.tone} size={24} />
                  <span className="text-[12.5px]">{o.customer}</span>
                </span>
              </TableCell>
              <TableCell>
                <ChannelBadge channel={o.channel} />
                <span className="sr-only">{channels[o.channel].label}</span>
              </TableCell>
              <TableCell className="num text-right font-semibold">{usd(o.total)}</TableCell>
              <TableCell>
                <StatusTag label={o.status} />
              </TableCell>
              <TableCell>
                <ScoutTag order={o} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  )
}
