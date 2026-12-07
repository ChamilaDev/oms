// /analytics — reference/Analytics.dc.html
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Download, Plus, RefreshCw } from "lucide-react"
import { toast } from "sonner"
import {
  analyticsKpis,
  analyticsQuestions,
  analyticsSummary,
  revenueByChannel,
  revenueDaily,
  stock,
  topProducts,
  warehousePerf,
} from "@/data/mock-data"
import { channels } from "@/lib/status"
import type { Series } from "@/lib/series"
import { num, usd } from "@/lib/format"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardBody, CardHeader, Well } from "@/components/common/Card"
import { ChannelBadge } from "@/components/common/ChannelBadge"
import { KpiCard } from "@/components/common/KpiCard"
import { Meter } from "@/components/common/Meter"
import { Mono } from "@/components/common/Mono"
import { ProductThumb } from "@/components/common/ProductThumb"
import { RichText } from "@/components/common/RichText"
import { Segmented } from "@/components/common/Segmented"
import { StatusTag } from "@/components/common/StatusTag"
import { Page, PageHeader } from "@/components/layout/PageHeader"
import { Confidence } from "@/components/scout/Confidence"
import { SuggestionChips } from "@/components/scout/ScoutChat"
import { ScoutCard } from "@/components/scout/ScoutCard"
import { Spark } from "@/components/scout/Spark"
import { RevenueChart } from "./RevenueChart"

type Range = "7" | "14" | "30"
const rangeLabel: Record<Range, string> = { "7": "Last 7 days", "14": "Last 14 days", "30": "Last 30 days" }

/** Bold the figures in Scout's summary. */
const summaryBold = ["33%", "$2.74M", "+212%", "7.9%", "6.4 hours", "EWR-2 damage claims"]
const summaryText = summaryBold.reduce((text, phrase) => text.replace(phrase, `**${phrase}**`), analyticsSummary)

/** Return rate and shipping cost improve by going down. */
const goesDown = new Set(["Return rate", "Shipping cost / order"])

const channelSeries: Series[] = ["c1", "c2", "c3", "c4", "c5"]
const productIcon: Record<string, string> = { Linen: "layers", Ember: "sun", Stoneware: "gift", Wool: "layers" }
const thumbFor = (name: string) => ({
  tint: stock.find((s) => s.name.startsWith(name))?.tint,
  icon: productIcon[name.split(" ")[0]] ?? "package",
})

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0)

/** Revenue and growth for the last `days` days of the period, from revenueDaily ($K). */
function revenueFor(days: number) {
  const now = sum(revenueDaily.thisPeriod.slice(-days))
  const before = sum(revenueDaily.previous.slice(-days))
  return { value: now >= 1000 ? `$${(now / 1000).toFixed(2)}M` : `$${num(now)}K`, growth: `${Math.round((now / before - 1) * 100)}%` }
}

const hoursMax = 10

export default function AnalyticsPage() {
  const navigate = useNavigate()
  const [range, setRange] = useState<Range>("30")
  const days = Number(range)
  // The full 30 days use the reported KPI; shorter ranges are worked out from the daily series.
  const revenue = range === "30" ? { value: analyticsKpis[0][1], growth: analyticsKpis[0][2] } : revenueFor(days)
  const ask = (question: string) => navigate(`/scout?q=${encodeURIComponent(question)}`)

  return (
    <Page className="gap-[18px]">
      <PageHeader
        title="Analytics"
        description="Sales, fulfillment and returns for Nov 7 – Dec 6, compared with the 30 days before."
        actions={
          <>
            <Segmented<Range>
              label="Date range"
              value={range}
              onChange={setRange}
              options={[
                { value: "7", label: "7 days" },
                { value: "14", label: "14 days" },
                { value: "30", label: "30 days" },
              ]}
            />
            <Button variant="secondary" onClick={() => toast("Export started", { description: "A CSV of this report will be emailed to you." })}>
              <Download aria-hidden />
              Export
            </Button>
            <Button onClick={() => toast("Report builder is coming soon")}>
              <Plus aria-hidden />
              New report
            </Button>
          </>
        }
      />

      <ScoutCard
        title="Scout’s 30-day summary"
        headerRight={
          <>
            <Confidence level={4} />
            <Button size="sm" variant="ghost" onClick={() => toast("Scout is rewriting the summary")}>
              <RefreshCw aria-hidden />
              Regenerate
            </Button>
          </>
        }
        bodyClassName="px-5 py-4"
      >
        <p className="text-[15px] leading-6 text-ink">
          <RichText text={summaryText} />
        </p>
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
          <SuggestionChips suggestions={[...analyticsQuestions]} onPick={ask} />
          <span className="text-[11.5px] text-ink-3">Sources: orders · returns · carrier scans · Nov 7 – Dec 6</span>
        </div>
      </ScoutCard>

      <section aria-label="Key figures" className="grid grid-cols-2 gap-3.5 md:grid-cols-3 xl:grid-cols-5">
        {analyticsKpis.map(([label, value, delta]) => {
          const isRevenue = label === "Revenue"
          return (
            <KpiCard
              key={label}
              label={label}
              value={isRevenue ? revenue.value : value}
              delta={{ value: isRevenue ? revenue.growth : delta, direction: goesDown.has(label) ? "down" : "up", good: true }}
              hint={isRevenue ? (range === "30" ? undefined : rangeLabel[range].toLowerCase()) : range === "30" ? undefined : "30-day figure"}
            />
          )
        })}
      </section>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader
            title="Revenue per day"
            description={`${rangeLabel[range]} vs the same days of the previous period`}
            actions={
              <div className="flex items-center gap-3.5 text-[12px] text-ink-2">
                <span className="inline-flex items-center gap-1.5">
                  <i aria-hidden className="size-2 rounded-[3px] bg-brand" />
                  This period
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <i aria-hidden className="w-3.5 border-t-2 border-dashed border-ink-4" />
                  Previous
                </span>
              </div>
            }
          />
          <CardBody>
            <RevenueChart days={days} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Revenue by channel" actions={<span className="text-[11.5px] text-ink-3">share · growth</span>} />
          <CardBody className="pt-[18px]">
            <ul className="flex flex-col gap-3.5">
              {revenueByChannel.map((c, i) => (
                <li key={c.channel}>
                  <div className="flex items-center justify-between gap-3 text-[13px]">
                    <span className="flex items-center gap-2 font-semibold text-ink">
                      <ChannelBadge channel={c.channel} size={18} />
                      {c.channel === "retail" ? "Retail stores" : channels[c.channel].label.replace(" store", "")}
                    </span>
                    <span className="num text-ink-2">
                      {c.revenue} · <b className={cn("font-semibold", c.down ? "text-red" : "text-green")}>{c.growth}</b>
                    </span>
                  </div>
                  <Meter
                    value={c.share}
                    series={channelSeries[i]}
                    label={`${channels[c.channel].label} share of revenue`}
                    valueText={`${c.share}%`}
                    className="mt-1.5 h-2"
                  />
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Card className="overflow-hidden">
          <CardHeader title="Top products" actions={<span className="text-[11.5px] text-ink-3">by revenue · 30 days</span>} className="pb-3" />
          <div className="overflow-x-auto">
            <Table className="min-w-[560px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead className="text-right">Units</TableHead>
                  <TableHead className="text-right">Revenue</TableHead>
                  <TableHead className="text-right">Return rate</TableHead>
                  <TableHead className="text-right">Trend</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {topProducts.map((p) => {
                  const thumb = thumbFor(p.name)
                  const down = p.trend.startsWith("−")
                  return (
                    <TableRow key={p.name}>
                      <TableCell>
                        <span className="flex items-center gap-2.5">
                          <ProductThumb tint={thumb.tint} icon={thumb.icon} size={32} />
                          <span className="text-[13px] font-semibold text-ink">{p.name}</span>
                        </span>
                      </TableCell>
                      <TableCell className="num text-right">{num(p.units)}</TableCell>
                      <TableCell className="num text-right font-semibold text-ink">{usd(p.revenue, 0)}</TableCell>
                      <TableCell className={cn("num text-right", p.returnRate > 7 && "font-semibold text-red")}>{p.returnRate}%</TableCell>
                      <TableCell className="text-right">
                        <StatusTag label={p.trend} tone={down ? "red" : "green"} dot={false} />
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </Card>

        <Card>
          <CardHeader title="Fulfillment by warehouse" actions={<span className="text-[11.5px] text-ink-3">time to ship · pick accuracy</span>} />
          <CardBody>
            <ul>
              {warehousePerf.map((w) => {
                const flagged = "flag" in w && w.flag
                return (
                  <li key={w.code} className="flex items-center gap-3 border-b border-line py-3 last:border-b-0">
                    <Mono className="w-14 shrink-0 text-[13px] font-bold">{w.code}</Mono>
                    <Meter
                      value={w.hours}
                      max={hoursMax}
                      tone="brand"
                      label={`${w.code} time to ship`}
                      valueText={`${w.hours} hours`}
                      className="h-2 flex-1"
                    />
                    <span className="num w-12 shrink-0 text-right text-[13px] text-ink">{w.hours} h</span>
                    <span className={cn("num w-14 shrink-0 text-right text-[13px]", flagged ? "font-semibold text-red" : "text-ink-2")}>
                      {w.accuracy}%
                    </span>
                    {flagged ? <StatusTag label="Flagged" tone="red" className="hidden sm:inline-flex" /> : <span aria-hidden className="hidden w-[68px] sm:block" />}
                  </li>
                )
              })}
            </ul>
            <Well className="mt-2 flex items-start gap-2.5 p-3">
              <Spark size={20} />
              <p className="flex-1 text-[12px] leading-[18px] text-ink-2">
                <Mono>EWR-2</Mono> mis-picks cluster in aisle C after 6 pm. Scout suggests a second scan check at packing for that shift.
                <span className="mt-1 block text-[11.5px] text-ink-3">Sources: pick scans · packing audits · 30 days</span>
              </p>
            </Well>
          </CardBody>
        </Card>
      </div>
    </Page>
  )
}
