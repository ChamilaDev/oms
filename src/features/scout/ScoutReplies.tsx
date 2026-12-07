import { Link } from "react-router-dom"
import { toast } from "sonner"
import { orders, scoutDemo, warehousePerf } from "@/data/mock-data"
import { orderPath } from "@/lib/nav"
import { Button } from "@/components/ui/button"
import { Well } from "@/components/common/Card"
import { Mono } from "@/components/common/Mono"
import { Money } from "@/components/common/Money"
import { RichText } from "@/components/common/RichText"
import { StatusTag } from "@/components/common/StatusTag"
import { ScoutMessage } from "@/components/scout/ScoutChat"
import { stepFor } from "./scout-script"
import { TimeToShipChart } from "./TimeToShipChart"

const fedexAction = scoutDemo.actions.find((a) => a.toLowerCase().includes("fedex")) ?? scoutDemo.actions[0]

/** "Two packers are out sick since Wednesday, …" → bold lead-in up to the first "since"/"from". */
function reasonText(reason: string) {
  const cut = reason.search(/ (since|from) /)
  return cut > 0 ? `**${reason.slice(0, cut)}**${reason.slice(cut)}` : reason
}

export function DemoAnswer({ onSend }: { onSend: (text: string) => void }) {
  const draft = (action: string) =>
    toast(`Draft ready: ${action}`, { description: "Scout drafted the request. Nothing is sent until you approve it in your inbox." })
  return (
    <ScoutMessage
      step={stepFor.demo}
      sources={scoutDemo.sources}
      actions={scoutDemo.actions.map((action) => (
        <Button key={action} size="sm" variant="secondary" onClick={() => (action === fedexAction ? onSend(scoutDemo.followUp) : draft(action))}>
          {action}
        </Button>
      ))}
    >
      <p>
        <RichText text={scoutDemo.intro.replace("5.6 h to 8.9 h", "**5.6 h to 8.9 h**")} />
      </p>
      <TimeToShipChart />
      <ol className="flex flex-col gap-2.5">
        {scoutDemo.reasons.map((reason, i) => (
          <li key={reason}>
            <b className="font-bold">{i + 1}. </b>
            <RichText text={reasonText(reason)} />
          </li>
        ))}
      </ol>
    </ScoutMessage>
  )
}

export function LateOrdersAnswer() {
  const late = orders.filter((o) => o.lateRisk)
  return (
    <ScoutMessage step={stepFor.late} sources="open orders · promise dates · carrier scans">
      <p>
        <b>{late.length} of today’s orders</b> are likely to miss their promise date. All of them ship from <Mono>DFW-1</Mono>, where time to ship is up this week.
      </p>
      <Well className="divide-y divide-line px-3.5 py-1">
        {late.map((o) => (
          <div key={o.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2 text-[13px]">
            <Link to={orderPath(o.id)} className="font-semibold text-ink underline-offset-2 hover:underline">
              <Mono>{o.id}</Mono>
            </Link>
            <span className="min-w-0 flex-1 truncate text-ink-2">{o.customer}</span>
            <Mono className="text-ink-2">{o.warehouse}</Mono>
            <span className="text-ink-2">Promised {o.promise}</span>
            <Money value={o.total} className="font-semibold" />
          </div>
        ))}
      </Well>
    </ScoutMessage>
  )
}

export function CompareAnswer() {
  const lax = warehousePerf.find((w) => w.code === "LAX-1")
  const dfw = warehousePerf.find((w) => w.code === "DFW-1")
  const thisWeek = scoutDemo.chart[scoutDemo.chart.length - 1][1]
  if (!lax || !dfw) return null
  return (
    <ScoutMessage step={stepFor.compare} sources="30-day fulfillment report · DFW-1 daily scans">
      <p>
        Over 30 days the two are close: <Mono>LAX-1</Mono> ships in <b>{lax.hours} h</b> at <b>{lax.accuracy}%</b> pick accuracy, <Mono>DFW-1</Mono> in <b>{dfw.hours} h</b> at <b>{dfw.accuracy}%</b>. The gap is this week: <Mono>DFW-1</Mono> was at <b>{thisWeek} h</b> on Saturday because of the staffing and UPS pickup changes.
      </p>
    </ScoutMessage>
  )
}

export function DelayEmailAnswer() {
  return (
    <ScoutMessage step={stepFor["delay-email"]} sources="brand voice guide · delay template · DFW-1 orders to Texas">
      <p>Here’s a draft for the ~128 Texas customers. Nothing is sent until you approve it.</p>
      <Well className="p-3.5 text-[13px] leading-5">
        <p className="font-semibold text-ink">Subject: Your Oakline order is running a day behind</p>
        <p className="mt-2 text-ink-2">
          Hi {"{first_name}"}, we’re a little slower than usual this week, so your order will arrive about a day later than we promised. It’s packed with care and on its way soon. Thanks for your patience.
        </p>
      </Well>
      <div className="flex flex-wrap items-center gap-2">
        <StatusTag label="Draft" tone="blue" />
        <span className="text-[12px] text-ink-3">Send it from Customers, or ask Scout to change the tone.</span>
      </div>
    </ScoutMessage>
  )
}

export function FallbackAnswer({ question, suggestions, onSend }: { question: string; suggestions: string[]; onSend: (text: string) => void }) {
  return (
    <ScoutMessage suggestions={suggestions} onSuggestion={onSend}>
      <p>
        I don’t have a scripted answer for “{question}” in this demo workspace. These questions have full answers built from Oakline’s data:
      </p>
    </ScoutMessage>
  )
}
