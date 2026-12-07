// / Overview — reference/Main.dc.html
import { useState } from "react"
import { Link } from "react-router-dom"
import { ArrowRight, Download, Info, Plus } from "lucide-react"
import { toast } from "sonner"
import { me, overviewKpis } from "@/data/mock-data"
import { channelTotals } from "@/data/selectors"
import { num } from "@/lib/format"
import { Button } from "@/components/ui/button"
import { KpiCard } from "@/components/common/KpiCard"
import { Segmented } from "@/components/common/Segmented"
import { StatusTag } from "@/components/common/StatusTag"
import { Page, PageHeader } from "@/components/layout/PageHeader"
import { ScoutBrief } from "@/features/overview/ScoutBrief"
import { OrdersByHourCard } from "@/features/overview/OrdersByHourCard"
import { ChannelMixCard } from "@/features/overview/ChannelMixCard"
import { PipelineCard } from "@/features/overview/PipelineCard"
import { RecentOrdersCard } from "@/features/overview/RecentOrdersCard"
import { LiveActivityCard } from "@/features/overview/LiveActivityCard"

type Range = "today" | "7d" | "30d"

export default function OverviewPage() {
  const [range, setRange] = useState<Range>("today")
  const firstName = me.name.split(" ")[0]

  return (
    <Page>
      <PageHeader
        title={`Good afternoon, ${firstName}`}
        tags={<StatusTag label="Cyber Week · day 6" tone="brand" />}
        description={
          <>
            Sunday, 6 December. <b className="font-semibold text-ink">{num(channelTotals.orders)} orders</b> so far today, 18% ahead of
            last Sunday.
          </>
        }
        actions={
          <>
            <Segmented<Range>
              label="Time range"
              value={range}
              onChange={setRange}
              options={[
                { value: "today", label: "Today" },
                { value: "7d", label: "7 days" },
                { value: "30d", label: "30 days" },
              ]}
            />
            <Button variant="secondary" onClick={() => toast("Export started", { description: "Today’s overview as CSV." })}>
              <Download aria-hidden strokeWidth={1.8} />
              Export
            </Button>
            <Button onClick={() => toast.success("New order draft started", { description: "Order creation is scripted in this demo." })}>
              <Plus aria-hidden strokeWidth={2} />
              Create order
            </Button>
          </>
        }
      />

      {range !== "today" && (
        <p role="status" className="flex flex-wrap items-center gap-2 rounded-[12px] border border-line bg-sunken px-3.5 py-2.5 text-[12.5px] text-ink-2">
          <Info aria-hidden className="size-4 text-ink-3" strokeWidth={1.8} />
          The Overview shows today’s live figures. Trends for the last {range === "7d" ? "7" : "30"} days are in Analytics.
          <Link to="/analytics" className="inline-flex items-center gap-1 font-semibold text-brand-text hover:underline">
            Open Analytics
            <ArrowRight aria-hidden className="size-3.5" />
          </Link>
        </p>
      )}

      <ScoutBrief />

      <section aria-label="Key figures" className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {overviewKpis.map((k) => (
          <KpiCard
            key={k.label}
            label={k.label}
            value={k.value}
            icon={k.icon}
            hint={k.hint}
            meter={k.meter}
            meterTone="green"
            delta={k.delta ? { value: k.delta, direction: k.down ? "down" : "up", good: k.up } : undefined}
          />
        ))}
      </section>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <OrdersByHourCard />
        <ChannelMixCard />
      </div>

      <PipelineCard />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <RecentOrdersCard />
        <LiveActivityCard />
      </div>
    </Page>
  )
}
