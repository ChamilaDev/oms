import { network } from "@/data/mock-data"
import { num } from "@/lib/format"
import { Card, CardBody, CardHeader } from "@/components/common/Card"

type LaneState = "ok" | "watch" | "delayed"
type Point = readonly [number, number]

const laneStyle: Record<LaneState, { stroke: string; dash?: string; label: string }> = {
  ok: { stroke: "var(--ink-4)", label: "On time" },
  watch: { stroke: "var(--amber)", dash: "6 6", label: "Watch" },
  delayed: { stroke: "var(--red)", dash: "6 6", label: "Delayed" },
}

const regionStyle: Record<LaneState, { fill: string; stroke: string }> = {
  ok: { fill: "var(--surface)", stroke: "var(--line-2)" },
  watch: { fill: "var(--amber-bg)", stroke: "var(--amber)" },
  delayed: { fill: "var(--red-bg)", stroke: "var(--red)" },
}

const warehouses: Record<string, Point> = Object.fromEntries(
  Object.entries(network.warehouses).map(([code, [x, y]]) => [code, [x, y] as const]),
)
const regions = network.regions.map((r) => ({ ...r, state: r.state as LaneState }))

/** Bubble radius and lane width grow with parcels in transit. */
const radius = (volume: number) => 6 + volume / 125
const laneWidth = (volume: number) => 1.5 + volume / 250

/** Quadratic curve that bows upward, perpendicular to the straight line. */
function lanePath([x1, y1]: Point, [x2, y2]: Point): string {
  const dx = x2 - x1
  const dy = y2 - y1
  const len = Math.hypot(dx, dy) || 1
  let nx = dy / len
  let ny = -dx / len
  if (ny > 0) {
    nx = -nx
    ny = -ny
  }
  const bow = len * 0.18
  const cx = (x1 + x2) / 2 + nx * bow
  const cy = (y1 + y2) / 2 + ny * bow
  return `M${x1},${y1} Q${cx.toFixed(1)},${cy.toFixed(1)} ${x2},${y2}`
}

const lanes = network.lanes.flatMap(([from, to]) => {
  const start = warehouses[from]
  const region = regions.find((r) => r.name === to)
  return start && region ? [{ from, to, start, end: [region.x, region.y] as Point, region }] : []
})

const legend: LaneState[] = ["ok", "watch", "delayed"]

export function NetworkMap() {
  return (
    <Card>
      <CardHeader
        title="Shipping network"
        description="Parcels in transit by lane · last 72 hours"
        actions={
          <ul className="flex flex-wrap items-center gap-x-4 gap-y-1" aria-label="Lane states">
            {legend.map((s) => (
              <li key={s} className="inline-flex items-center gap-1.5 text-[12px] text-ink-2">
                <svg aria-hidden width="16" height="4" className="shrink-0">
                  <line x1="1" y1="2" x2="15" y2="2" stroke={laneStyle[s].stroke} strokeWidth="3" strokeLinecap="round" strokeDasharray={s === "ok" ? undefined : "3 3"} />
                </svg>
                {laneStyle[s].label}
              </li>
            ))}
          </ul>
        }
      />
      <CardBody>
        <svg viewBox="0 0 960 520" className="block h-auto w-full" role="img" aria-labelledby="network-title network-desc">
          <title id="network-title">Shipping network</title>
          <desc id="network-desc">
            {`Lanes from three warehouses to seven regions. ${regions
              .map((r) => `${r.name}: ${num(r.volume)} parcels, ${laneStyle[r.state].label.toLowerCase()}`)
              .join("; ")}.`}
          </desc>
          <defs>
            <pattern id="network-dots" width="16" height="16" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.2" fill="var(--line-2)" />
            </pattern>
          </defs>
          <rect width="960" height="520" rx="12" fill="url(#network-dots)" />

          {lanes.map((l) => (
            <path
              key={`${l.from}-${l.to}`}
              d={lanePath(l.start, l.end)}
              fill="none"
              stroke={laneStyle[l.region.state].stroke}
              strokeDasharray={laneStyle[l.region.state].dash}
              strokeWidth={laneWidth(l.region.volume)}
              strokeLinecap="round"
              opacity={0.85}
            />
          ))}

          {regions.map((r) => {
            const rr = radius(r.volume)
            return (
              <g key={r.name}>
                <title>{`${r.name}: ${num(r.volume)} parcels in transit · ${laneStyle[r.state].label}`}</title>
                <circle cx={r.x} cy={r.y} r={rr} fill={regionStyle[r.state].fill} stroke={regionStyle[r.state].stroke} strokeWidth={1.5} />
                <text x={r.x} y={r.y + rr + 17} textAnchor="middle" fontSize={14} fontWeight={600} fill="var(--ink-2)" fontFamily="inherit" stroke="var(--surface)" strokeWidth={5} strokeLinejoin="round" paintOrder="stroke">
                  {r.name} · {num(r.volume)}
                </text>
              </g>
            )
          })}

          {Object.entries(warehouses).map(([code, [x, y]]) => (
            <g key={code}>
              <rect x={x - 38} y={y - 15} width={76} height={30} rx={10} fill="var(--brand)" />
              <text x={x} y={y + 5} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="var(--on-brand)" fontFamily="var(--font-mono)">
                {code}
              </text>
            </g>
          ))}
        </svg>
      </CardBody>
    </Card>
  )
}
