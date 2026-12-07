import { useMemo, useState } from "react"
import { Area, CartesianGrid, ComposedChart, Line, ReferenceDot, ReferenceLine, XAxis, YAxis } from "recharts"
import { forecast, stock } from "@/data/mock-data"
import { num } from "@/lib/format"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { Card, CardBody, CardHeader } from "@/components/common/Card"
import { Mono } from "@/components/common/Mono"
import { ProductThumb } from "@/components/common/ProductThumb"
import { Segmented } from "@/components/common/Segmented"
import { StatusTag } from "@/components/common/StatusTag"
import { Spark } from "@/components/scout/Spark"

type Horizon = "4" | "6"

const config = {
  actual: { label: "Actual", color: "var(--brand)" },
  band: { label: "Forecast range (80%)", color: "var(--brand)" },
  mid: { label: "Forecast", color: "var(--brand)" },
} satisfies ChartConfig

const tint = stock.find((s) => s.sku === forecast.sku)?.tint
const lastActual = forecast.actual.length - 1 // the forecast starts at the last actual week
const todayLabel = forecast.labels[lastActual]

/** One row per week: actual units, then Scout's 80% band and its midpoint from the last actual week on. */
function buildRows(weeksAhead: number) {
  return forecast.labels.slice(0, lastActual + 1 + weeksAhead).map((label, i) => {
    const f = i - lastActual
    const low = f >= 0 ? forecast.forecastLow[f] : undefined
    const high = f >= 0 ? forecast.forecastHigh[f] : undefined
    return {
      week: label,
      actual: forecast.actual[i],
      band: low !== undefined && high !== undefined ? [low, high] : undefined,
      mid: low !== undefined && high !== undefined ? Math.round((low + high) / 2) : undefined,
    }
  })
}

export function ForecastCard() {
  const [horizon, setHorizon] = useState<Horizon>("6")
  const rows = useMemo(() => buildRows(Number(horizon)), [horizon])
  const last = rows[rows.length - 1]
  const lastBand = last.band ?? [0, 0]

  return (
    <Card>
      <CardHeader
        icon={<ProductThumb tint={tint} icon="layers" />}
        title={forecast.name}
        description={
          <>
            <Mono>{forecast.sku}</Mono> · units sold per week, with Scout’s forecast
          </>
        }
        actions={
          <Segmented<Horizon>
            label="Forecast horizon"
            size="sm"
            value={horizon}
            onChange={setHorizon}
            options={[
              { value: "4", label: "4 wk" },
              { value: "6", label: "6 wk" },
            ]}
          />
        }
      />
      <CardBody>
        <ChartContainer
          config={config}
          className="aspect-auto h-[260px] w-full"
          role="img"
          aria-label={`Weekly units for ${forecast.name}. Actual sales rose from ${forecast.actual[0]} to a peak of ${Math.max(...forecast.actual)} and were ${forecast.actual[lastActual]} last week. Scout forecasts ${lastBand[0]} to ${lastBand[1]} units in the week of ${last.week}.`}
        >
          <ComposedChart data={rows} margin={{ top: 18, right: 12, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="forecastActualFill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="var(--color-actual)" stopOpacity={0.22} />
                <stop offset="1" stopColor="var(--color-actual)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} strokeDasharray="3 4" stroke="var(--line)" />
            <XAxis dataKey="week" tickLine={false} axisLine={false} interval={1} tickMargin={10} />
            <YAxis tickLine={false} axisLine={false} domain={[0, 600]} ticks={[0, 200, 400, 600]} width={36} />
            <ChartTooltip
              cursor={{ stroke: "var(--line-2)" }}
              content={
                <ChartTooltipContent
                  indicator="line"
                  formatter={(value, name) => (
                    <span className="flex w-full justify-between gap-3">
                      <span className="text-ink-2">{config[name as keyof typeof config]?.label ?? name}</span>
                      <span className="num font-semibold text-ink">
                        {Array.isArray(value) ? `${num(Number(value[0]))}–${num(Number(value[1]))}` : num(Number(value))}
                      </span>
                    </span>
                  )}
                />
              }
            />
            <Area dataKey="band" type="monotone" stroke="none" fill="var(--color-band)" fillOpacity={0.12} isAnimationActive={false} activeDot={false} />
            <Line dataKey="mid" type="monotone" stroke="var(--color-mid)" strokeWidth={2} strokeDasharray="5 5" dot={false} isAnimationActive={false} />
            <Area
              dataKey="actual"
              type="monotone"
              stroke="var(--color-actual)"
              strokeWidth={2.2}
              fill="url(#forecastActualFill)"
              dot={false}
              activeDot={{ r: 4, fill: "var(--color-actual)", stroke: "var(--surface)", strokeWidth: 2 }}
              isAnimationActive={false}
            />
            <ReferenceLine
              x={todayLabel}
              stroke="var(--ink-4)"
              strokeDasharray="2 3"
              label={{ value: "Today", position: "top", fill: "var(--ink-2)", fontSize: 11, fontWeight: 700 }}
            />
            <ReferenceDot x={todayLabel} y={forecast.actual[lastActual]} r={4.5} fill="var(--surface)" stroke="var(--brand)" strokeWidth={2.5} />
          </ComposedChart>
        </ChartContainer>
        <div className="mt-2 flex flex-wrap items-center gap-x-[18px] gap-y-1.5 text-[12px] text-ink-2">
          <span className="inline-flex items-center gap-1.5">
            <i aria-hidden className="size-2 rounded-[3px] bg-brand" />
            Actual
          </span>
          <span className="inline-flex items-center gap-1.5">
            <i aria-hidden className="size-2 rounded-[3px] bg-brand/35" />
            Forecast range (80%)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <i aria-hidden className="w-3.5 border-t-2 border-dashed border-brand" />
            Scout forecast
          </span>
          <span className="inline-flex items-center gap-1.5 text-[11.5px] text-ink-3">
            <Spark size={16} variant="soft" />
            Includes Cyber Week, holiday gifting and last year’s January sale
          </span>
          <StatusTag label="Confidence: 80% range" tone="outline" className="ml-auto" />
        </div>
      </CardBody>
    </Card>
  )
}
