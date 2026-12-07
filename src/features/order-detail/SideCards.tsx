import { useId, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Check, MapPin, MessageSquare, RefreshCw, Sparkles, TriangleAlert } from "lucide-react"
import { toast } from "sonner"
import { orderDetail, orders } from "@/data/mock-data"
import { cn } from "@/lib/utils"
import { usd } from "@/lib/format"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Avatar } from "@/components/common/Avatar"
import { Card, CardBody, CardHeader, Well } from "@/components/common/Card"
import { Money } from "@/components/common/Money"
import { RichText } from "@/components/common/RichText"
import { StatusTag } from "@/components/common/StatusTag"
import { Confidence } from "@/components/scout/Confidence"
import { ScoutCard } from "@/components/scout/ScoutCard"

const { scout, customer, shipping, promise } = orderDetail
const firstName = customer.name.split(" ")[0]
const customerTone = orders.find((o) => o.customer === customer.name)?.tone ?? 3
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const shortPromise = promise.replace(/^\w+, /, "")

const draftEmail = `Hi ${firstName}, good news: your order ${orderDetail.id} is being packed at our Los Angeles warehouse and should arrive ${scout.predicted}, a day earlier than promised. We’ll send tracking as soon as it ships. Thanks for shopping with Oakline Home again!`

/** Scout's read on the order: claims come with a score, a confidence and sources. */
export function ScoutSummaryCard() {
  const navigate = useNavigate()
  const draftId = useId()
  const [draft, setDraft] = useState<string | null>(null)

  return (
    <ScoutCard
      title="Scout summary"
      headerRight={
        <Button variant="ghost" size="icon-sm" aria-label="Refresh summary" onClick={() => toast("Scout refreshed the summary", { description: "Nothing changed since 3:41 pm." })}>
          <RefreshCw strokeWidth={1.8} />
        </Button>
      }
    >
      <p className="text-[13px] leading-5 text-ink-2">
        <RichText text={scout.summary.replace("a day early", "**a day early**")} />
      </p>

      <div className="mt-3.5 grid grid-cols-2 gap-2.5">
        <Well className="p-3">
          <p className="text-[11.5px] font-semibold text-ink-3">Fraud risk</p>
          <div className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5">
            <span className="num text-[22px] leading-7 font-bold text-ink">{scout.fraud}</span>
            <span className="text-[11.5px] text-ink-3">/ 100</span>
            <StatusTag label="Low" className="ml-auto self-center" />
          </div>
        </Well>
        <Well className="p-3">
          <p className="text-[11.5px] font-semibold text-ink-3">Predicted delivery</p>
          <p className="mt-1.5 font-semibold text-ink">{scout.predicted}</p>
          <p className="text-[11.5px] leading-4 text-ink-3">
            {scout.confidence}% confidence · promise {shortPromise}
          </p>
        </Well>
      </div>

      <ul className="mt-3.5 flex flex-col gap-2" aria-label="Checks Scout ran">
        {scout.checks.map((c) => (
          <li key={c.text} className="flex items-start gap-2 text-[12.5px] leading-[18px] text-ink-2">
            {c.ok ? (
              <Check aria-label="Passed" className="mt-px size-3.5 shrink-0 text-green" strokeWidth={2.2} />
            ) : (
              <TriangleAlert aria-label="Warning" className="mt-px size-3.5 shrink-0 text-amber" strokeWidth={2} />
            )}
            {c.text}
          </li>
        ))}
      </ul>

      {draft !== null ? (
        <Well className="mt-3.5 p-3">
          <label htmlFor={draftId} className="text-[11.5px] font-semibold text-ink-3">
            Draft to {customer.email}
          </label>
          <Textarea id={draftId} value={draft} onChange={(e) => setDraft(e.target.value)} rows={5} className="mt-1.5 bg-surface text-[12.5px]" />
          <div className="mt-2 flex flex-wrap gap-2">
            <Button
              size="sm"
              onClick={() => {
                setDraft(null)
                toast(`Update sent to ${firstName}`, { description: customer.email })
              }}
            >
              Send email
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setDraft(null)}>
              Discard
            </Button>
          </div>
        </Well>
      ) : (
        <div className="mt-3.5 flex flex-wrap gap-2">
          <Button size="sm" variant="soft" onClick={() => setDraft(draftEmail)}>
            <MessageSquare aria-hidden strokeWidth={1.8} />
            Draft update to {firstName}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => navigate(`/scout?q=${encodeURIComponent(`Tell me about order ${orderDetail.id}`)}`)}
          >
            Ask about this order
          </Button>
        </div>
      )}

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-brand-line pt-3">
        <span className="text-[11.5px] leading-4 text-ink-3">Sources: payment history · LAX-1 stock · UPS transit times</span>
        <Confidence level={4} />
      </div>
    </ScoutCard>
  )
}

export function CustomerCard() {
  return (
    <Card>
      <CardHeader
        title="Customer"
        actions={
          <Button asChild variant="ghost" size="sm">
            <Link to="/customers">View profile</Link>
          </Button>
        }
      />
      <CardBody className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <Avatar initials={customer.initials} tone={customerTone} size={32} />
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-ink">{customer.name}</p>
            <p className="truncate text-[11.5px] leading-4 text-ink-3">
              {customer.email} · {customer.phone}
            </p>
          </div>
          {customer.vip && <StatusTag label="VIP" />}
        </div>
        <dl className="grid grid-cols-3 gap-2">
          {[
            ["Orders", String(customer.orders)],
            ["Lifetime", usd(customer.lifetime, 0)],
            ["Returns", String(customer.returns)],
          ].map(([label, value]) => (
            <Well key={label} className="px-3 py-2.5">
              <dt className="text-[11.5px] text-ink-3">{label}</dt>
              <dd className="num font-semibold text-ink">{value}</dd>
            </Well>
          ))}
        </dl>
      </CardBody>
    </Card>
  )
}

export function ShippingCard() {
  const labelId = useId()
  const scoutPick = shipping.options.find((o) => o.picked)?.carrier ?? shipping.options[0].carrier
  const [carrier, setCarrier] = useState(scoutPick)

  const choose = (next: string) => {
    if (next === carrier) return
    const previous = carrier
    const option = shipping.options.find((o) => o.carrier === next)
    setCarrier(next)
    toast(`Carrier changed to ${next}`, {
      description: option ? `${option.service} · ${usd(option.price)}` : undefined,
      action: { label: "Undo", onClick: () => setCarrier(previous) },
    })
  }

  return (
    <Card>
      <CardHeader title="Shipping" actions={<StatusTag label="Verified" tone="green" dot={false} icon={<Check aria-hidden className="size-3" strokeWidth={2.4} />} />} />
      <CardBody className="flex flex-col gap-3">
        <div className="flex items-start gap-2.5">
          <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-ink-3" strokeWidth={1.8} />
          <address className="text-[12.5px] leading-[19px] text-ink-2 not-italic">
            {shipping.address.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </address>
        </div>
        <hr className="border-line" />
        <p id={labelId} className="text-[11px] font-bold tracking-[0.06em] text-ink-3 uppercase">
          Carrier
        </p>
        <div role="radiogroup" aria-labelledby={labelId} className="flex flex-col gap-2">
          {shipping.options.map((o) => {
            const checked = o.carrier === carrier
            return (
              <button
                key={o.carrier}
                type="button"
                role="radio"
                aria-checked={checked}
                onClick={() => choose(o.carrier)}
                className={cn(
                  "flex cursor-pointer items-center gap-2.5 rounded-[12px] border px-3 py-2.5 text-left transition-colors",
                  checked ? "border-brand bg-brand-soft" : "border-line bg-sunken hover:border-line-2",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "inline-flex size-4 shrink-0 items-center justify-center rounded-full border",
                    checked ? "border-brand bg-brand" : "border-line-2 bg-surface",
                  )}
                >
                  {checked && <i className="size-1.5 rounded-full bg-on-brand" />}
                </span>
                <span className="w-10 shrink-0 font-bold text-ink">{o.carrier}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[12.5px] font-semibold text-ink">{o.service}</span>
                    {o.picked && (
                      <StatusTag label="Scout pick" tone="brand" dot={false} icon={<Sparkles aria-hidden className="size-3" strokeWidth={2} />} />
                    )}
                  </span>
                  <span className="block text-[11.5px] leading-4 text-ink-3">{capitalize(o.note.replace(/^Scout pick: /, ""))}</span>
                </span>
                <Money value={o.price} className={cn("font-semibold", checked ? "text-ink" : "text-ink-2")} />
              </button>
            )
          })}
        </div>
        <div className="flex flex-wrap justify-between gap-2 text-[11.5px] text-ink-3">
          <span>Package: {shipping.package}</span>
          <span>Label prints at packing</span>
        </div>
      </CardBody>
    </Card>
  )
}
