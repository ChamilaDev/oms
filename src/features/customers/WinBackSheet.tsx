import { useId } from "react"
import { Send } from "lucide-react"
import { stock, winBack } from "@/data/mock-data"
import { num } from "@/lib/format"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Well } from "@/components/common/Card"
import { Mono } from "@/components/common/Mono"
import { ProductThumb } from "@/components/common/ProductThumb"
import { StatusTag } from "@/components/common/StatusTag"
import { Confidence } from "@/components/scout/Confidence"
import { Spark } from "@/components/scout/Spark"

/** Who the draft goes to: the whole VIP segment, or one customer from a table row. */
export type WinBackAudience = { kind: "segment"; count: number } | { kind: "customer"; name: string }

type WinBackSheetProps = {
  audience: WinBackAudience | null
  onOpenChange: (open: boolean) => void
  /** The send button in the sheet is the confirm step: nothing goes to Klaviyo before it. */
  onSend: (audience: WinBackAudience) => void
}

const sample = stock[0]
const CODE = "COMEBACK15"

/** Personalisation token: shows the merge field, with the sample value for one customer. */
function Token({ field, value }: { field: string; value?: string }) {
  return value ? (
    <b className="font-semibold text-ink">{value}</b>
  ) : (
    <span className="rounded-[5px] border border-brand-line bg-brand-soft px-1 font-mono text-[11.5px] text-brand-text">{`{{${field}}}`}</span>
  )
}

export function WinBackSheet({ audience, onOpenChange, onSend }: WinBackSheetProps) {
  const subjectId = useId()
  const first = audience?.kind === "customer" ? audience.name.split(" ")[0] : undefined
  const recipients = audience?.kind === "customer" ? audience.name : audience ? `${num(audience.count)} VIP customers` : ""

  return (
    <Sheet open={audience !== null} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-[94vw] gap-0 sm:max-w-lg">
        <SheetHeader className="border-b border-line">
          <SheetTitle className="flex items-center gap-2">
            <Spark size={20} />
            Win-back email draft
          </SheetTitle>
          <SheetDescription>Drafted by Scout · review before it goes to Klaviyo</SheetDescription>
        </SheetHeader>

        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-5">
          <dl className="grid grid-cols-[88px_minmax(0,1fr)] gap-x-3 gap-y-2 text-[12.5px]">
            <dt className="text-ink-3">To</dt>
            <dd className="font-semibold text-ink">{recipients}</dd>
            <dt className="text-ink-3">From</dt>
            <dd className="text-ink">Oakline Home · hello@oaklinehome.com</dd>
            <dt id={subjectId} className="text-ink-3">
              Subject
            </dt>
            <dd aria-labelledby={subjectId} className="font-semibold text-ink">
              {first ? `${first}, we saved something for you` : "We saved something for you"}
            </dd>
            <dt className="text-ink-3">Preview</dt>
            <dd className="text-ink-2">15% off your next order, and your favourite is back in stock.</dd>
          </dl>

          <Well className="flex flex-col gap-3 bg-surface p-4 text-[13px] leading-5 text-ink-2">
            <p>
              Hi <Token field="first_name" value={first} />,
            </p>
            <p>
              It’s been a while since your last order, and we wanted to say thank you for being one of our best customers. Your favourite,{" "}
              <Token field="most_bought_item" value={first ? sample.name : undefined} />, is back in stock in time for the holidays.
            </p>
            <div className="flex items-center gap-3 rounded-[12px] border border-line p-3">
              <ProductThumb tint={sample.tint} icon="layers" size={48} />
              <div className="min-w-0">
                <p className="font-semibold text-ink">{first ? sample.name : "Their most-bought item"}</p>
                <p className="text-[11.5px] text-ink-3">Back in stock · ships in 1–2 days</p>
              </div>
            </div>
            <p>
              Here’s <b className="font-semibold text-ink">15% off</b> anything in the shop for the next 14 days:
            </p>
            <p className="self-start rounded-[10px] border border-dashed border-brand bg-brand-soft px-3 py-1.5">
              <Mono className="text-[14px] font-bold text-brand-text">{CODE}</Mono>
            </p>
            <p>Warmly,<br />The Oakline Home team</p>
          </Well>

          <Well className="flex flex-col gap-2 px-3.5 py-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[12px] font-semibold text-ink">Why Scout wrote it this way</span>
              <Confidence level={3} />
            </div>
            <p className="text-[12px] leading-[18px] text-ink-2">{winBack.text}</p>
            <div className="flex flex-wrap gap-1.5">
              <StatusTag label="Code expires in 14 days" tone="outline" />
              <StatusTag label="Excludes wholesale" tone="outline" />
            </div>
            <p className="text-[11.5px] text-ink-3">Sources: order history · 3 past win-back campaigns</p>
          </Well>
        </div>

        <SheetFooter className="flex-row flex-wrap justify-end gap-2 border-t border-line">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Keep as draft
          </Button>
          <Button onClick={() => audience && onSend(audience)}>
            <Send aria-hidden strokeWidth={1.8} />
            Send to Klaviyo
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
