// /shipments — reference/Shipments.dc.html
import { useState } from "react"
import { CircleCheck, Download, Undo2 } from "lucide-react"
import { toast } from "sonner"
import { delayPredictions, shipmentKpis } from "@/data/mock-data"
import { asTone } from "@/lib/series"
import { num, usd } from "@/lib/format"
import { Button } from "@/components/ui/button"
import { KpiCard } from "@/components/common/KpiCard"
import { Segmented } from "@/components/common/Segmented"
import { StatusTag } from "@/components/common/StatusTag"
import { Page, PageHeader } from "@/components/layout/PageHeader"
import { ScoutCard } from "@/components/scout/ScoutCard"
import { NetworkMap } from "@/features/shipments/NetworkMap"
import { CarrierScorecard, RecentShipments, type ShipmentView } from "@/features/shipments/ShipmentTables"

const k = shipmentKpis

/** What the primary action did, for the resolved strip ("Switched 46 parcels to FedEx Home"). */
const doneText: Record<string, string> = {
  "Switch to FedEx · +$55.20": "Switched 46 parcels to FedEx Home",
  "Email 9 customers": "Delay email sent to 9 customers",
  "Send corrections": "Corrected addresses sent to the carrier for 2 parcels",
}

function DelayPredictions() {
  const [done, setDone] = useState<Record<string, boolean>>({})
  const set = (lane: string, value: boolean) => setDone((prev) => ({ ...prev, [lane]: value }))

  return (
    <ScoutCard
      title="Delay predictions"
      headerRight={<span className="text-[11.5px] text-ink-3">Updated 3:30 pm</span>}
      bodyClassName="px-4 pt-1.5 pb-4"
    >
      <ul>
        {delayPredictions.map((d) => {
          const resolved = done[d.lane]
          return (
            <li key={d.lane} className="border-b border-line py-3 last:border-b-0">
              <div className="flex items-start justify-between gap-2">
                <span className="text-[12.5px] font-semibold text-ink">{d.lane}</span>
                <StatusTag label={d.tag.label} tone={asTone(d.tag.tone)} />
              </div>
              <p className="mt-1 text-[11.5px] leading-4 text-ink-2">{d.text}</p>
              {resolved ? (
                <div role="status" className="mt-2 flex items-center gap-2 rounded-[10px] bg-green-bg px-2.5 py-1.5 text-green">
                  <CircleCheck aria-hidden className="size-3.5 shrink-0" strokeWidth={2} />
                  <span className="min-w-0 flex-1 text-[11.5px] font-semibold">{doneText[d.primary] ?? "Done"}</span>
                  <Button size="xs" variant="ghost" className="text-current hover:text-current" onClick={() => set(d.lane, false)}>
                    <Undo2 aria-hidden />
                    Undo
                  </Button>
                </div>
              ) : (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <Button
                    size="sm"
                    variant={d.tag.tone === "red" ? "default" : "secondary"}
                    onClick={() => {
                      set(d.lane, true)
                      toast.success(doneText[d.primary] ?? d.primary, { action: { label: "Undo", onClick: () => set(d.lane, false) } })
                    }}
                  >
                    {d.primary}
                  </Button>
                  {d.secondary && (
                    <Button size="sm" variant="ghost" onClick={() => toast(`${d.secondary}: draft ready to review`, { description: d.lane })}>
                      {d.secondary}
                    </Button>
                  )}
                </div>
              )}
            </li>
          )
        })}
      </ul>
      <p className="mt-1 border-t border-brand-line pt-3 text-[11.5px] leading-4 text-ink-3">
        Sources: carrier scan history · UPS service alerts · address validation
      </p>
    </ScoutCard>
  )
}

export default function ShipmentsPage() {
  const [view, setView] = useState<ShipmentView>("transit")

  return (
    <Page className="gap-[18px]">
      <PageHeader
        title="Shipments"
        description="Tracking for every parcel across UPS, FedEx, USPS and DHL. Scout predicts delays before carriers report them."
        actions={
          <>
            <Segmented<ShipmentView>
              label="Shipments shown"
              value={view}
              onChange={setView}
              options={[
                { value: "transit", label: "In transit" },
                { value: "delivered", label: "Delivered" },
                { value: "problems", label: "Problems" },
              ]}
            />
            <Button variant="secondary" onClick={() => toast(`Exporting ${num(k.inTransit)} shipments as CSV`)}>
              <Download aria-hidden strokeWidth={1.8} />
              Export
            </Button>
          </>
        }
      />

      <section aria-label="Key figures" className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <KpiCard label="In transit" value={num(k.inTransit)} hint="across 7 regions" />
        <KpiCard label="Out for delivery" value={num(k.outForDelivery)} hint="expected by 8 pm local" />
        <KpiCard label="Delivered today" value={num(k.deliveredToday)} delta={{ value: k.deliveredDelta, direction: "up" }} hint="vs last Sunday" />
        <KpiCard label="Predicted late" value={k.predictedLate} hint={`${k.predictedLatePct} · 46 in one Texas lane`} scout />
        <KpiCard
          label="Avg cost per parcel"
          value={usd(k.costPerParcel)}
          delta={{ value: k.costDelta, direction: "down", good: true }}
          hint="after carrier mix changes"
        />
      </section>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <NetworkMap />
        <DelayPredictions />
      </div>

      <CarrierScorecard />
      <RecentShipments view={view} />
    </Page>
  )
}
