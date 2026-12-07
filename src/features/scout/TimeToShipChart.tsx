import { Bar, BarChart, Cell, LabelList, XAxis } from "recharts"
import { scoutDemo } from "@/data/mock-data"
import { ChartContainer, type ChartConfig } from "@/components/ui/chart"
import { Card } from "@/components/common/Card"

const config = { hours: { label: "Time to ship (h)", color: "var(--brand)" } } satisfies ChartConfig

const rows = scoutDemo.chart.map(([day, hours]) => ({ day, hours }))
/** The slowdown starts on Wednesday: those bars are orange, the normal days before stay neutral. */
const firstSlowDay = rows.findIndex((r) => r.day === "Wed")

export function TimeToShipChart() {
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[13px] font-semibold text-ink">
          Time to ship · <span className="mono">DFW-1</span>
        </p>
        <span className="text-[11.5px] text-ink-3">hours, by day</span>
      </div>
      <ChartContainer
        config={config}
        className="mt-2 aspect-auto h-[150px] w-full"
        role="img"
        aria-label={`Time to ship at DFW-1 by day: ${rows.map((r) => `${r.day} ${r.hours} hours`).join(", ")}. From Wednesday on it is well above Monday and Tuesday.`}
      >
        <BarChart data={rows} margin={{ top: 18, right: 0, left: 0, bottom: 0 }} barCategoryGap="14%">
          <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} />
          <Bar dataKey="hours" radius={6} isAnimationActive={false}>
            {rows.map((r, i) => (
              <Cell key={r.day} fill={i >= firstSlowDay ? "var(--brand)" : "var(--c6)"} />
            ))}
            <LabelList dataKey="hours" position="top" offset={6} className="fill-ink-2 text-[11.5px]" />
          </Bar>
        </BarChart>
      </ChartContainer>
    </Card>
  )
}
