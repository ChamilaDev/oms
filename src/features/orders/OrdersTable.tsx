import type { MouseEvent, ReactNode } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Sparkles, TriangleAlert } from "lucide-react"
import type { Order } from "@/data/mock-data"
import { orderPath } from "@/lib/nav"
import { riskTag } from "@/lib/status"
import { cn } from "@/lib/utils"
import { Checkbox } from "@/components/ui/checkbox"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Avatar } from "@/components/common/Avatar"
import { ChannelBadge } from "@/components/common/ChannelBadge"
import { Mono } from "@/components/common/Mono"
import { Money } from "@/components/common/Money"
import { StatusTag } from "@/components/common/StatusTag"

type OrdersTableProps = {
  rows: Order[]
  selected: Set<string>
  onToggle: (id: string) => void
  onToggleAll: (checked: boolean) => void
  /** Shown in place of the rows when nothing matches. */
  empty?: ReactNode
}

/** Clicks on these keep their own behaviour instead of opening the order. */
const INTERACTIVE = "a, button, input, label, [role=checkbox]"

export function OrdersTable({ rows, selected, onToggle, onToggleAll, empty }: OrdersTableProps) {
  const navigate = useNavigate()
  const selectedHere = rows.filter((o) => selected.has(o.id)).length
  const allState = rows.length > 0 && selectedHere === rows.length ? true : selectedHere > 0 ? "indeterminate" : false

  const openRow = (event: MouseEvent, id: string) => {
    if ((event.target as HTMLElement).closest(INTERACTIVE)) return
    navigate(orderPath(id))
  }

  return (
    <Table className="min-w-[1080px]">
      <TableHeader>
        <TableRow>
          <TableHead className="w-11">
            <Checkbox
              checked={allState}
              onCheckedChange={(checked) => onToggleAll(checked === true)}
              aria-label={allState === true ? "Deselect all orders" : "Select all orders on this page"}
              disabled={rows.length === 0}
            />
          </TableHead>
          <TableHead>Order</TableHead>
          <TableHead>Customer</TableHead>
          <TableHead>Channel</TableHead>
          <TableHead className="text-right">Items</TableHead>
          <TableHead className="text-right">Total</TableHead>
          <TableHead>Payment</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Warehouse</TableHead>
          <TableHead>Promise</TableHead>
          <TableHead>
            <span className="inline-flex items-center gap-1">
              <Sparkles aria-hidden className="size-3 text-brand-text" strokeWidth={2} />
              Scout risk
            </span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.length === 0 ? (
          <TableRow className="hover:bg-transparent">
            <TableCell colSpan={11} className="h-auto whitespace-normal">
              {empty}
            </TableCell>
          </TableRow>
        ) : (
          rows.map((o) => {
            const isSelected = selected.has(o.id)
            const risk = riskTag(o.risk)
            return (
              <TableRow
                key={o.id}
                data-state={isSelected ? "selected" : undefined}
                onClick={(e) => openRow(e, o.id)}
                className="cursor-pointer"
              >
                <TableCell>
                  <Checkbox checked={isSelected} onCheckedChange={() => onToggle(o.id)} aria-label={`Select order ${o.id}`} />
                </TableCell>
                <TableCell>
                  <Link to={orderPath(o.id)} className="rounded-[4px] font-semibold text-ink hover:text-brand-text hover:underline">
                    <Mono>{o.id}</Mono>
                  </Link>
                  <p className="text-[11.5px] leading-4 text-ink-3">{o.time}</p>
                </TableCell>
                <TableCell>
                  <span className="flex items-center gap-2">
                    <Avatar initials={o.initials} tone={o.tone} size={24} />
                    <span className="max-w-40 truncate text-[12.5px]">{o.customer}</span>
                  </span>
                </TableCell>
                <TableCell>
                  <ChannelBadge channel={o.channel} />
                </TableCell>
                <TableCell className="num text-right text-[12.5px]">{o.items}</TableCell>
                <TableCell className="text-right font-semibold">
                  <Money value={o.total} />
                </TableCell>
                <TableCell className="text-[12.5px] text-ink-2">{o.payment}</TableCell>
                <TableCell>
                  <StatusTag label={o.status} />
                </TableCell>
                <TableCell>
                  <Mono className="text-[12.5px] text-ink-2">{o.warehouse}</Mono>
                </TableCell>
                <TableCell className={cn("text-[12.5px]", o.lateRisk ? "font-semibold text-amber" : "text-ink-2")}>
                  {o.lateRisk ? (
                    <span className="inline-flex items-center gap-1">
                      <TriangleAlert aria-hidden className="size-3" strokeWidth={2} />
                      {o.promise} · late risk
                    </span>
                  ) : (
                    o.promise
                  )}
                </TableCell>
                <TableCell>
                  <StatusTag label={risk.label} tone={risk.tone} />
                </TableCell>
              </TableRow>
            )
          })
        )}
      </TableBody>
    </Table>
  )
}
