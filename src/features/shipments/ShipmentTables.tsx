import { useId, useState } from "react"
import { Link } from "react-router-dom"
import { Search, Sparkles } from "lucide-react"
import { carriers, recentShipments } from "@/data/mock-data"
import { asTone } from "@/lib/series"
import { orderPath } from "@/lib/nav"
import { num, usd } from "@/lib/format"
import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardHeader } from "@/components/common/Card"
import { EmptyState } from "@/components/common/EmptyState"
import { Meter } from "@/components/common/Meter"
import { Mono } from "@/components/common/Mono"
import { StatusTag } from "@/components/common/StatusTag"

const best = {
  onTime: Math.max(...carriers.map((c) => c.onTime)),
  cost: Math.min(...carriers.map((c) => c.cost)),
  claims: Math.max(...carriers.map((c) => c.claims)),
}

export function CarrierScorecard() {
  return (
    <Card className="overflow-hidden">
      <CardHeader
        className="pb-3"
        title="Carrier scorecard"
        description="Last 30 days · Scout score weights on-time, cost and claims"
        actions={
          <StatusTag
            label="Scout suggests shifting 12% of Texas volume to FedEx"
            tone="brand"
            dot={false}
            icon={<Sparkles aria-hidden className="size-3" strokeWidth={2} />}
            className="h-auto min-h-[22px] py-1 whitespace-normal"
          />
        }
      />
      <Table className="min-w-[860px] border-t border-line">
        <TableHeader>
          <TableRow>
            <TableHead>Carrier</TableHead>
            <TableHead className="text-right">Parcels</TableHead>
            <TableHead className="text-right">Share</TableHead>
            <TableHead className="text-right">On time</TableHead>
            <TableHead className="text-right">Avg transit</TableHead>
            <TableHead className="text-right">Avg cost</TableHead>
            <TableHead className="text-right">Claims</TableHead>
            <TableHead className="w-[220px]">
              <span className="inline-flex items-center gap-1">
                <Sparkles aria-hidden className="size-3 text-brand-text" strokeWidth={2} />
                Scout score
              </span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {carriers.map((c) => (
            <TableRow key={c.name}>
              <TableCell className="font-bold">{c.name}</TableCell>
              <TableCell className="num text-right">{num(c.parcels)}</TableCell>
              <TableCell className="num text-right text-ink-2">{c.share}%</TableCell>
              <TableCell className={cn("num text-right", c.onTime === best.onTime && "font-semibold text-green")}>{c.onTime}%</TableCell>
              <TableCell className="num text-right">{c.transit} days</TableCell>
              <TableCell className={cn("num text-right", c.cost === best.cost && "font-semibold text-green")}>{usd(c.cost)}</TableCell>
              <TableCell className={cn("num text-right", c.claims === best.claims && "font-semibold text-red")}>{c.claims}%</TableCell>
              <TableCell>
                <div className="flex items-center gap-2.5">
                  <Meter value={c.score} label={`${c.name} Scout score`} valueText={`${c.score} out of 100`} className="flex-1" />
                  <span className="num w-6 text-right text-[12.5px] font-bold text-ink">{c.score}</span>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  )
}

const steps = ["Picked up", "In transit", "Out for delivery", "Delivered"]

/** 4 segments: filled orange up to the current step, all green once delivered. */
function ProgressTracker({ step, note }: { step: number; note: string }) {
  const delivered = step >= steps.length
  return (
    <div>
      <div role="img" aria-label={`Step ${step} of ${steps.length}: ${steps[step - 1]}`} className="flex h-1.5 gap-[3px]">
        {steps.map((s, i) => (
          <i key={s} className={cn("flex-1 rounded-[3px]", delivered ? "bg-green" : i < step ? "bg-brand" : "bg-line-2")} />
        ))}
      </div>
      <p className="mt-1 text-[11.5px] leading-4 text-ink-3">{note}</p>
    </div>
  )
}

export type ShipmentView = "transit" | "delivered" | "problems"

const shipmentMatches = (s: (typeof recentShipments)[number], view: ShipmentView) =>
  view === "delivered" ? s.step >= steps.length : view === "problems" ? s.scout.tone !== "green" : s.step < steps.length

export function RecentShipments({ view }: { view: ShipmentView }) {
  const searchId = useId()
  const [query, setQuery] = useState("")
  const q = query.trim().toLowerCase().replace(/\s+/g, "")
  const rows = recentShipments.filter(
    (s) => shipmentMatches(s, view) && (!q || s.tracking.replace(/\s+/g, "").toLowerCase().includes(q) || s.order.toLowerCase().includes(q)),
  )

  return (
    <Card className="overflow-hidden">
      <CardHeader
        className="pb-3"
        title="Recent shipments"
        actions={
          <div className="relative w-[260px] max-w-full">
            <Search aria-hidden className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-ink-3" strokeWidth={1.8} />
            <label htmlFor={searchId} className="sr-only">
              Search by tracking number or order
            </label>
            <Input
              id={searchId}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tracking number or order"
              className="h-8 pl-8 text-[12.5px]"
            />
          </div>
        }
      />
      <Table className="min-w-[900px] border-t border-line">
        <TableHeader>
          <TableRow>
            <TableHead>Tracking</TableHead>
            <TableHead>Order</TableHead>
            <TableHead>Destination</TableHead>
            <TableHead>Carrier</TableHead>
            <TableHead className="w-[260px]">Progress</TableHead>
            <TableHead>ETA</TableHead>
            <TableHead>
              <span className="inline-flex items-center gap-1">
                <Sparkles aria-hidden className="size-3 text-brand-text" strokeWidth={2} />
                Scout ETA
              </span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={7} className="h-auto whitespace-normal">
                <EmptyState title="No shipments match" description="Try another tracking number or view." className="py-8" />
              </TableCell>
            </TableRow>
          ) : (
            rows.map((s) => (
              <TableRow key={s.tracking}>
                <TableCell>
                  <Mono className="text-[12.5px]">{s.tracking}</Mono>
                </TableCell>
                <TableCell>
                  <Link to={orderPath(s.order)} className="rounded-[4px] font-semibold text-ink hover:text-brand-text hover:underline">
                    <Mono className="text-[12.5px]">{s.order}</Mono>
                  </Link>
                </TableCell>
                <TableCell className="text-[12.5px]">{s.dest}</TableCell>
                <TableCell className="text-[12.5px] font-bold">{s.carrier}</TableCell>
                <TableCell>
                  <ProgressTracker step={s.step} note={s.note} />
                </TableCell>
                <TableCell className="text-[12.5px]">{s.eta}</TableCell>
                <TableCell>
                  <StatusTag label={s.scout.label} tone={asTone(s.scout.tone)} />
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </Card>
  )
}
