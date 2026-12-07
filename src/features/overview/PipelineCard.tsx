import { Link } from "react-router-dom"
import { ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { pipeline } from "@/data/mock-data"
import { pipelineTotal } from "@/data/selectors"
import { num } from "@/lib/format"
import { asTone, type Series } from "@/lib/series"
import { Button } from "@/components/ui/button"
import { Card, CardBody, CardHeader } from "@/components/common/Card"
import { Meter } from "@/components/common/Meter"
import { StatusTag } from "@/components/common/StatusTag"

const stageSeries: Series[] = ["c6", "c4", "c5", "c3", "brand"]

/** Five stage wells (New → Shipped) with SLA tags and share-of-day meters. Shipped is highlighted. */
export function PipelineCard() {
  return (
    <Card>
      <CardHeader
        title="Fulfillment pipeline"
        description={`Today’s ${num(pipelineTotal)} orders across 3 warehouses`}
        actions={
          <Button size="sm" variant="ghost" asChild>
            <Link to="/fulfillment">
              Open fulfillment
              <ArrowRight aria-hidden strokeWidth={1.8} />
            </Link>
          </Button>
        }
      />
      <CardBody>
        <ol className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-5">
          {pipeline.map((stage, i) => {
            const share = (stage.count / pipelineTotal) * 100
            return (
              <li
                key={stage.stage}
                className={cn(
                  "flex min-w-0 flex-col rounded-[12px] border p-3.5",
                  stage.highlight ? "border-brand-line bg-brand-soft" : "border-line bg-sunken",
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <h3 className="text-[12.5px] leading-[18px] font-semibold">{stage.stage}</h3>
                  <StatusTag label={stage.tag} tone={stage.tagTone ? asTone(stage.tagTone) : "outline"} />
                </div>
                <p className="kpi mt-2">{num(stage.count)}</p>
                <p className="truncate text-[11.5px] leading-4 text-ink-3">{stage.note}</p>
                <Meter
                  value={share}
                  series={stageSeries[i]}
                  label={`${stage.stage}: share of today’s orders`}
                  valueText={`${Math.round(share)}%`}
                  className="mt-2.5"
                  trackClassName={stage.highlight ? "bg-surface/50" : undefined}
                />
              </li>
            )
          })}
        </ol>
      </CardBody>
    </Card>
  )
}
