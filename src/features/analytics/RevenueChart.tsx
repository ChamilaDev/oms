import { useMemo } from "react"
import { Area, CartesianGrid, ComposedChart, Line, XAxis, YAxis } from "recharts"
import { revenueDaily } from "@/data/mock-data"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"

const config = {
  current: { label: "This period", color: "var(--brand)" },
  previous: { label: "Previous", color: "var(--ink-4)" },
} satisfies ChartConfig

const first = new Date(2026, 10, 7) // revenueDaily.firstDay, Nov 7
const dayLabel = (i: number) => {
  const d = new Date(first)
  d.setDate(first.getDate() + i)
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" })
}

/** Daily revenue in $K for the last `days` days, with the matching days of the previous period dashed. */
export function RevenueChart({ days }: { days: number }) {
  const rows = useMemo(() => {
    const start = revenueDaily.thisPeriod.length - days
    return revenueDaily.thisPeriod.slice(start).map((current, i) => ({
      day: dayLabel(start + i),
      current,
      previous: revenueDaily.previous[start + i],
    }))
  }, [days])

  const peak = rows.reduce((a, b) => (b.current > a.current ? b : a))
  const tickEvery = days <= 7 ? 0 : days <= 14 ? 1 : 6

  return (
    <ChartContainer
      config={config}
      className="aspect-auto h-[260px] w-full"
      role="img"
      aria-label={`Revenue per day from ${rows[0].day} to ${rows[rows.length - 1].day}. Peak $${peak.current}K on ${peak.day}. The previous period is shown dashed for comparison.`}
    >
      <ComposedChart data={rows} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="revenueFill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="var(--color-current)" stopOpacity={0.22} />
            <stop offset="1" stopColor="var(--color-current)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} strokeDasharray="3 4" stroke="var(--line)" />
        <XAxis dataKey="day" tickLine={false} axisLine={false} interval={tickEvery} tickMargin={10} />
        <YAxis
          tickLine={false}
          axisLine={false}
          domain={[0, 160]}
          ticks={[0, 40, 80, 120, 160]}
          tickFormatter={(v: number) => `$${v}K`}
          width={48}
        />
        <ChartTooltip
          cursor={{ stroke: "var(--line-2)" }}
          content={
            <ChartTooltipContent
              indicator="line"
              formatter={(value, name) => (
                <span className="flex w-full justify-between gap-3">
                  <span className="text-ink-2">{config[name as keyof typeof config]?.label ?? name}</span>
                  <span className="num font-semibold text-ink">${String(value)}K</span>
                </span>
              )}
            />
          }
        />
        <Line
          dataKey="previous"
          type="monotone"
          stroke="var(--color-previous)"
          strokeWidth={1.8}
          strokeDasharray="4 4"
          dot={false}
          activeDot={false}
          isAnimationActive={false}
        />
        <Area
          dataKey="current"
          type="monotone"
          stroke="var(--color-current)"
          strokeWidth={2.2}
          fill="url(#revenueFill)"
          dot={false}
          activeDot={{ r: 4, fill: "var(--color-current)", stroke: "var(--surface)", strokeWidth: 2 }}
          isAnimationActive={false}
        />
      </ComposedChart>
    </ChartContainer>
  )
}
