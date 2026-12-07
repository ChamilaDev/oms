// /fulfillment — reference/Fulfillment.dc.html (LAX-1)
import { useState } from "react"
import { ArrowRight, Info, Plus, Printer } from "lucide-react"
import { toast } from "sonner"
import { fulfillmentKpis, packingStations, pickers, wavePlan, waves, warehouses } from "@/data/mock-data"
import type { AvatarTone } from "@/lib/status"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarStack, type Person } from "@/components/common/Avatar"
import { Card, CardBody, CardHeader, Well } from "@/components/common/Card"
import { KpiCard } from "@/components/common/KpiCard"
import { Meter } from "@/components/common/Meter"
import { RichText } from "@/components/common/RichText"
import { Segmented } from "@/components/common/Segmented"
import { Page, PageHeader } from "@/components/layout/PageHeader"
import { Confidence } from "@/components/scout/Confidence"
import { ConfirmActionCard } from "@/components/scout/ConfirmActionCard"
import { ScoutCard } from "@/components/scout/ScoutCard"
import { FulfillmentBoard } from "@/features/fulfillment/FulfillmentBoard"
import { columnLabels, type ColumnId, type Station } from "@/features/fulfillment/board-model"

type WarehouseCode = (typeof warehouses)[number]["code"]

const k = fulfillmentKpis
const lax = warehouses[0]
const initialColumns = Object.fromEntries(waves.map((w) => [w.id, w.column as ColumnId])) as Record<string, ColumnId>
const initialStations: Station[] = packingStations.map((s) => ({ ...s }))
const onShift: Person[] = [
  ...pickers.map(([initials, name], i) => ({ initials, name, tone: (i + 1) as AvatarTone })),
  ...Array.from({ length: k.onShift - pickers.length }, () => ({ initials: "", tone: 6 as AvatarTone })),
]
const topRate = Math.max(...pickers.map((p) => p[2]))
const scoutWave = waves.find((w) => "scout" in w && w.scout)?.id ?? "W-34"

export default function FulfillmentPage() {
  const [warehouse, setWarehouse] = useState<WarehouseCode>(lax.code)
  const [columns, setColumns] = useState(initialColumns)
  const [stations, setStations] = useState(initialStations)
  const [planStep, setPlanStep] = useState<"idle" | "confirm" | "applied">("idle")
  const [beforePlan, setBeforePlan] = useState<{ columns: Record<string, ColumnId>; stations: Station[] } | null>(null)

  const moveWave = (id: string, to: ColumnId) => {
    const from = columns[id]
    setColumns((prev) => ({ ...prev, [id]: to }))
    toast(`${id} moved to ${columnLabels[to]}`, {
      action: { label: "Undo", onClick: () => setColumns((prev) => ({ ...prev, [id]: from })) },
    })
  }

  const applyPlan = () => {
    setBeforePlan({ columns, stations })
    setColumns((prev) => ({ ...prev, [scoutWave]: "picking" }))
    setStations((prev) =>
      prev.map((s) =>
        s.status === "Idle"
          ? { ...s, status: "Active", who: "Ana N. · W-32", rate: "—", note: "Opened by Scout’s plan" }
          : s.status === "Slow"
            ? { ...s, status: "Active", note: "Label printer swapped" }
            : s,
      ),
    )
    setPlanStep("applied")
  }

  const undoPlan = () => {
    if (beforePlan) {
      setColumns(beforePlan.columns)
      setStations(beforePlan.stations)
    }
    setPlanStep("idle")
  }

  return (
    <Page className="gap-[18px]">
      <PageHeader
        title="Fulfillment"
        description={
          <>
            Waves, picking and packing at{" "}
            <b className="font-bold text-ink">
              {lax.code} · {lax.city}
            </b>
            . Carrier pickup at {lax.pickup}, in {k.pickupIn}.
          </>
        }
        actions={
          <>
            <Segmented<WarehouseCode>
              label="Warehouse"
              value={warehouse}
              onChange={setWarehouse}
              options={warehouses.map((w) => ({ value: w.code, label: <span className="font-mono">{w.code}</span> }))}
            />
            <Button variant="secondary" onClick={() => toast(`Pick lists for ${k.remaining} orders sent to the ${lax.code} printer`)}>
              <Printer aria-hidden strokeWidth={1.8} />
              Print pick lists
            </Button>
            <Button variant="secondary" onClick={() => toast("New wave", { description: "Building waves by hand isn’t part of the demo." })}>
              <Plus aria-hidden strokeWidth={2} />
              New wave
            </Button>
          </>
        }
      />

      {warehouse !== lax.code && (
        <Well className="flex items-start gap-2.5 px-4 py-3 text-[12.5px] text-ink-2">
          <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-ink-3" strokeWidth={1.8} />
          <p>
            The demo only has floor data for <span className="font-mono">{lax.code}</span>, so the board below still shows {lax.city}.{" "}
            <button type="button" className="font-semibold text-brand-text hover:underline" onClick={() => setWarehouse(lax.code)}>
              Back to {lax.code}
            </button>
          </p>
        </Well>
      )}

      <section aria-label="Key figures" className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <KpiCard
          label="To ship before pickup"
          value={k.toShip}
          meter={Math.round((k.done / k.toShip) * 100)}
          hint={`${k.done} done · ${k.remaining} to go`}
        />
        <KpiCard label="Pick rate" value={`${k.pickRate} / h`} delta={{ value: k.pickDelta, direction: "up" }} hint="vs yesterday" />
        <KpiCard label="Pack rate" value={`${k.packRate} / h`} delta={{ value: k.packDelta, direction: "down", good: false }} hint="bottleneck" />
        <KpiCard label="Pick accuracy" value={`${k.accuracy}%`} hint="2 mis-picks caught at packing" />
        <KpiCard label="On shift" value={k.onShift} hint={<AvatarStack people={onShift} size={24} max={4} className="mt-0.5" />} />
      </section>

      <div className="grid items-start gap-[18px] xl:grid-cols-[minmax(0,1fr)_340px]">
        <FulfillmentBoard columns={columns} stations={stations} onMove={moveWave} />

        <aside className="flex min-w-0 flex-col gap-4">
          <ScoutCard title="Scout wave plan" headerRight={<Confidence level={3} />}>
            <p className="text-[13px] leading-5 text-ink-2">
              <RichText
                text={`I grouped the ${wavePlan.orders} orders still to ship into **${wavePlan.waves} waves** by zone and item count, so pickers walk less and the TikTok rush ships first.`}
              />
            </p>
            <div className="mt-3.5 grid grid-cols-2 gap-2.5">
              <Well className="p-3">
                <p className="text-[11.5px] font-semibold text-ink-3">Walking saved</p>
                <p className="num mt-1 text-[20px] leading-6 font-bold text-ink">{wavePlan.walkingSaved}</p>
              </Well>
              <Well className="p-3">
                <p className="text-[11.5px] font-semibold text-ink-3">Finish by</p>
                <p className="num mt-1 text-[20px] leading-6 font-bold text-ink">{wavePlan.finishBy}</p>
                <p className="text-[11.5px] font-semibold text-green">{wavePlan.margin}</p>
              </Well>
            </div>
            <ol className="mt-3.5 flex flex-col gap-2">
              {wavePlan.steps.map((s) => (
                <li key={s} className="flex items-start gap-2 text-[12.5px] leading-[18px] text-ink">
                  <ArrowRight aria-hidden className="mt-0.5 size-3.5 shrink-0 text-brand-text" strokeWidth={2} />
                  {s}
                </li>
              ))}
            </ol>
            {planStep === "idle" && (
              <Button className="mt-4 w-full" onClick={() => setPlanStep("confirm")}>
                Apply plan
              </Button>
            )}
            {planStep === "applied" && <p className="mt-4 text-center text-[12.5px] font-semibold text-green">Plan applied</p>}
            <p className="mt-3 text-[11.5px] leading-4 text-ink-3">Sources: open orders · bin locations · station pack rates</p>
          </ScoutCard>

          {planStep !== "idle" && (
            <ConfirmActionCard
              text={`Release ${scoutWave} to picking, open packing station 4 with Ana N. after W-32, and log a printer swap for station 3.`}
              facts={[
                { label: "Waves released", value: scoutWave },
                { label: "Stations open", value: "4 of 4" },
                { label: "Finish by", value: wavePlan.finishBy, tone: "green" },
              ]}
              confirmLabel="Apply plan"
              successMessage="Wave plan applied"
              onConfirm={applyPlan}
              onUndo={undoPlan}
              onEdit={() => setPlanStep("idle")}
              editLabel="Not now"
              onCancel={() => setPlanStep("idle")}
            />
          )}

          <Card>
            <CardHeader title="Pickers" actions={<span className="text-[11.5px] text-ink-3">units / hour</span>} />
            <CardBody>
              <ol className="flex flex-col gap-3">
                {pickers.map(([initials, name, rate], i) => (
                  <li key={name} className="flex items-center gap-2.5">
                    <Avatar initials={initials} tone={(i + 1) as AvatarTone} size={24} />
                    <span className="min-w-0 flex-1 truncate text-[12.5px] text-ink">{name}</span>
                    <Meter value={rate} max={topRate} label={`${name} pick rate`} valueText={`${rate} units per hour`} className="w-[90px]" />
                    <span className="num w-[30px] text-right text-[12.5px] font-semibold text-ink">{rate}</span>
                  </li>
                ))}
              </ol>
            </CardBody>
          </Card>
        </aside>
      </div>
    </Page>
  )
}
