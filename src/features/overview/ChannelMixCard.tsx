import { useNavigate } from "react-router-dom"
import { ChartNoAxesColumn, Download, Ellipsis } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { channelMix } from "@/data/mock-data"
import { channelTotals } from "@/data/selectors"
import { channels } from "@/lib/status"
import { num, usd } from "@/lib/format"
import { seriesBg, type Series } from "@/lib/series"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Card, CardBody, CardHeader } from "@/components/common/Card"
import { ChannelBadge } from "@/components/common/ChannelBadge"
import { StackedBar } from "@/components/common/StackedBar"
import { StatusTag } from "@/components/common/StatusTag"

const series: Series[] = ["c1", "c2", "c3", "c4", "c5"]

/** Stacked bar + one row per channel. The totals row is summed from the rows (1,284 · $96,420). */
export function ChannelMixCard() {
  const navigate = useNavigate()
  return (
    <Card>
      <CardHeader
        title="Channel mix"
        description={`${num(channelTotals.orders)} orders today`}
        actions={
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Channel mix options">
                <Ellipsis strokeWidth={1.8} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={() => navigate("/analytics")}>
                <ChartNoAxesColumn />
                Open in Analytics
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => toast("Export started", { description: "Channel mix for today as CSV." })}>
                <Download />
                Export CSV
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        }
      />
      <CardBody className="flex flex-col gap-3.5">
        <StackedBar
          label="Orders by channel today"
          height={12}
          segments={channelMix.map((c, i) => ({ label: channels[c.channel].label, value: c.orders, color: series[i] }))}
        />
        <table className="w-full text-[12.5px] leading-[18px]">
          <caption className="sr-only">Orders and revenue by channel today</caption>
          <thead className="sr-only">
            <tr>
              <th scope="col">Channel</th>
              <th scope="col">Orders</th>
              <th scope="col">Revenue</th>
              <th scope="col">Colour</th>
            </tr>
          </thead>
          <tbody>
            {channelMix.map((c, i) => (
              <tr key={c.channel}>
                <th scope="row" className="py-[5px] text-left font-semibold">
                  <span className="flex items-center gap-3">
                    <ChannelBadge channel={c.channel} />
                    {channels[c.channel].label}
                    {c.badge && <StatusTag label={c.badge} tone="green" dot={false} className="h-[18px] px-1.5 text-[10.5px]" />}
                  </span>
                </th>
                <td className="num w-12 py-[5px] text-right text-ink-2">{num(c.orders)}</td>
                <td className="num w-[76px] py-[5px] text-right font-semibold">{usd(c.revenue, 0)}</td>
                <td className="w-[26px] py-[5px] pl-3">
                  <i aria-hidden className={cn("block size-2 rounded-[3px]", seriesBg[series[i]])} />
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t border-line">
            <tr>
              <th scope="row" className="pt-2.5 text-left font-semibold text-ink-3">
                Total
              </th>
              <td className="num pt-2.5 text-right font-semibold">{num(channelTotals.orders)}</td>
              <td className="num pt-2.5 text-right font-bold">{usd(channelTotals.revenue, 0)}</td>
              <td />
            </tr>
          </tfoot>
        </table>
      </CardBody>
    </Card>
  )
}
