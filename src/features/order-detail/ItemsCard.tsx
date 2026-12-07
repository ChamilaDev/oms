import { CreditCard, TriangleAlert } from "lucide-react"
import { orderDetail } from "@/data/mock-data"
import { asTone } from "@/lib/series"
import { usd } from "@/lib/format"
import { Card, CardBody, CardHeader, Well } from "@/components/common/Card"
import { Mono } from "@/components/common/Mono"
import { Money } from "@/components/common/Money"
import { ProductThumb } from "@/components/common/ProductThumb"
import { StatusTag } from "@/components/common/StatusTag"

const { items, totals, picker } = orderDetail
const units = items.reduce((sum, i) => sum + i.qty, 0)

export function ItemsCard() {
  return (
    <Card>
      <CardHeader
        title={
          <span className="flex items-center gap-2.5">
            Items
            <StatusTag label={`${items.length} items · ${units} units`} tone="outline" />
          </span>
        }
        actions={<StatusTag label={`Picker: ${picker}`} tone="blue" />}
      />
      <CardBody className="pt-2">
        <ul>
          {items.map((item) => {
            const tone = asTone(item.tag.tone)
            return (
              <li key={item.sku} className="flex flex-wrap items-center gap-x-3.5 gap-y-2 border-b border-line py-3.5 last:border-b-0">
                <ProductThumb tint={item.tint} icon={item.icon} />
                <div className="min-w-0 flex-1 basis-48">
                  <p className="font-semibold text-ink">{item.name}</p>
                  <p className="text-[11.5px] leading-4 text-ink-3">
                    <Mono>{item.sku}</Mono> · Bin <Mono>{item.bin}</Mono>
                  </p>
                </div>
                <span className="ml-auto flex items-center gap-3.5">
                <StatusTag
                  label={item.tag.label}
                  tone={tone}
                  dot={false}
                  icon={tone === "amber" ? <TriangleAlert aria-hidden className="size-3" strokeWidth={2} /> : undefined}
                />
                <span className="num w-[70px] text-right text-[12.5px] text-ink-2">
                  {item.qty} × {usd(item.price, 0)}
                </span>
                <Money value={item.qty * item.price} className="w-20 text-right font-semibold" />
                </span>
              </li>
            )
          })}
        </ul>

        <Well className="mt-2 flex flex-col gap-2 px-4 py-3.5 text-[12.5px]">
          <div className="flex justify-between gap-3">
            <span className="text-ink-2">Subtotal</span>
            <Money value={totals.subtotal} />
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-ink-2">Shipping · {totals.shippingLabel}</span>
            <Money value={totals.shipping} />
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-ink-2">Tax</span>
            <Money value={totals.tax} />
          </div>
          <hr className="border-line" />
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-[13px] font-semibold text-ink">Total paid</span>
            <Money value={totals.total} className="text-[16px] font-bold text-ink" />
          </div>
          <div className="flex flex-wrap justify-between gap-x-3 gap-y-1 text-[11.5px] text-ink-3">
            <span className="inline-flex items-center gap-1.5">
              <CreditCard aria-hidden className="size-3" strokeWidth={1.8} />
              {totals.card}
            </span>
            <span>Captured {totals.captured}</span>
          </div>
        </Well>
      </CardBody>
    </Card>
  )
}
