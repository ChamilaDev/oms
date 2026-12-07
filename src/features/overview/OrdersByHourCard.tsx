import { Area, CartesianGrid, ComposedChart, Line, ReferenceDot, ReferenceLine, XAxis, YAxis } from "recharts"
import { ordersByHour } from "@/data/mock-data"
import { ordersByHourPeak, ordersByHourRows } from "@/data/selectors"
import { num } from "@/lib/format"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { Card, CardBody, CardHeader } from "@/components/common/Card"
import { Legend } from "@/components/common/Legend"
import { Spark } from "@/components/scout/Spark"

const config = {
  today: { label: "Today", color: "var(--brand)" },
  lastSunday: { label: "Last Sunday", color: "var(--ink-4)" },
} satisfies ChartConfig

const last = ordersByHourRows[ordersByHourRows.length - 1]
const [calloutLead, ...calloutRest] = ordersByHour.callout.text.split(":")

/** Today (orange area) vs last Sunday (dashed), with Scout's callout on the 2 pm spike. */
export function OrdersByHourCard() {
  return (
    <Card>
      <CardHeader
        title="Orders by hour"
        description="Today vs last Sunday"
        actions={
          <Legend
            items={[
              { label: "Today", color: "brand" },
              { label: "Last Sunday", color: "ink-4", dashed: true },
            ]}
          />
        }
      />
      <CardBody className="relative">
        {/* Scout callout: floats over the chart from md up, sits above it on small screens. */}
        <p className="mb-2 flex w-fit max-w-full items-center gap-2 rounded-[10px] border border-brand-line bg-surface py-1.5 pr-2.5 pl-1.5 text-[11.5px] leading-4 text-ink-2 shadow-pop md:absolute md:top-[22px] md:left-[30%] md:z-10 md:mb-0">
          <Spark size={20} />
          <span>
            <b className="font-bold text-ink">{calloutLead}:</b>
            {calloutRest.join(":")}
          </span>
        </p>
        <ChartContainer
          config={config}
          className="aspect-auto h-[250px] w-full"
          role="img"
          aria-label={`Orders by hour. Today ${num(ordersByHourRows.reduce((s, r) => s + r.today, 0))} orders so far, peaking at ${ordersByHourPeak.today} at 2 pm; last Sunday peaked at ${Math.max(...ordersByHour.lastSunday)}.`}
        >
          <ComposedChart data={ordersByHourRows} margin={{ top: 16, right: 10, left: 0, bottom: 0 }}>
            <defs>
              {/* The one gradient DESIGN.md allows: the subtle area-chart fill. */}
              <linearGradient id="ordersTodayFill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="var(--color-today)" stopOpacity={0.22} />
                <stop offset="1" stopColor="var(--color-today)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} strokeDasharray="3 4" stroke="var(--line)" />
            <XAxis dataKey="hour" tickLine={false} axisLine={false} interval={2} tickMargin={10} />
            <YAxis tickLine={false} axisLine={false} domain={[0, 300]} ticks={[0, 100, 200, 300]} width={36} />
            <ChartTooltip cursor={{ stroke: "var(--line-2)" }} content={<ChartTooltipContent indicator="line" />} />
            <Line
              dataKey="lastSunday"
              type="monotone"
              stroke="var(--color-lastSunday)"
              strokeWidth={1.6}
              strokeDasharray="4 4"
              dot={false}
              activeDot={false}
              isAnimationActive={false}
            />
            <Area
              dataKey="today"
              type="monotone"
              stroke="var(--color-today)"
              strokeWidth={2.2}
              fill="url(#ordersTodayFill)"
              dot={false}
              activeDot={{ r: 4, fill: "var(--color-today)", stroke: "var(--surface)", strokeWidth: 2 }}
              isAnimationActive={false}
            />
            <ReferenceLine
              segment={[
                { x: ordersByHourPeak.hour, y: ordersByHourPeak.today },
                { x: ordersByHourPeak.hour, y: 300 },
              ]}
              stroke="var(--ink-4)"
              strokeDasharray="2 3"
            />
            <ReferenceDot x={ordersByHourPeak.hour} y={ordersByHourPeak.today} r={4} fill="var(--brand)" stroke="none" />
            <ReferenceDot x={last.hour} y={last.today} r={4.5} fill="var(--surface)" stroke="var(--brand)" strokeWidth={2.5} />
          </ComposedChart>
        </ChartContainer>
      </CardBody>
    </Card>
  )
}
