// /inventory — reference/Inventory.dc.html
import { useId, useMemo, useState } from "react"
import { FileText, Search, Sparkles } from "lucide-react"
import { toast } from "sonner"
import { forecast, inventoryKpis, stock } from "@/data/mock-data"
import { coverTone } from "@/lib/status"
import { asTone, toneText } from "@/lib/series"
import { num, usd, usdCompact } from "@/lib/format"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardHeader, Well } from "@/components/common/Card"
import { EmptyState } from "@/components/common/EmptyState"
import { KpiCard } from "@/components/common/KpiCard"
import { Meter } from "@/components/common/Meter"
import { Mono } from "@/components/common/Mono"
import { ProductThumb } from "@/components/common/ProductThumb"
import { RichText } from "@/components/common/RichText"
import { StatusTag } from "@/components/common/StatusTag"
import { Page, PageHeader } from "@/components/layout/PageHeader"
import { Confidence } from "@/components/scout/Confidence"
import { ConfirmActionCard } from "@/components/scout/ConfirmActionCard"
import { ScoutCard } from "@/components/scout/ScoutCard"
import { ForecastCard } from "@/features/inventory/ForecastCard"

const k = inventoryKpis
const r = forecast.reorder
const poTotal = r.pos.reduce((s, p) => s + p.cost, 0)
/** Cover meter is full at 45 days; anything above reads as plenty (or overstock, in violet). */
const COVER_SCALE = 45
const iconFor = (sku: string) => (sku.startsWith("LN-DUV") ? "layers" : sku.startsWith("EM-") ? "sun" : sku.startsWith("ST-") ? "gift" : "package")

function ReorderCard({ drafted, onDraft, onUndo }: { drafted: boolean; onDraft: () => void; onUndo: () => void }) {
  const [confirming, setConfirming] = useState(false)
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <ScoutCard
        title="Reorder now"
        headerRight={
          <>
            <Confidence level={3} />
            <StatusTag label={`Stockout ${r.stockout}`} tone="red" />
          </>
        }
      >
        <dl className="grid grid-cols-3 gap-2">
          {[
            ["Available", num(r.available), ""],
            ["Days of cover", String(r.coverDays), "text-red"],
            ["Lead time", r.leadTime, ""],
          ].map(([label, value, cls]) => (
            <Well key={label} className="px-3 py-2.5">
              <dt className="text-[11.5px] text-ink-3">{label}</dt>
              <dd className={cn("num font-semibold text-ink", cls)}>{value}</dd>
            </Well>
          ))}
        </dl>
        <p className="mt-3.5 text-[13px] leading-5 text-ink-2">
          <RichText
            text={`Expect about **${num(r.demand6w)} units** of demand over the next 6 weeks. Order **600 now** by air for Dec 15, then **2,000** by sea for mid-January.`}
          />
        </p>
        <ul className="mt-3 flex flex-col gap-2">
          {r.pos.map((po) => (
            <li key={po.label}>
              <Well className="flex items-center gap-2.5 px-3 py-2.5">
                <FileText aria-hidden className="size-4 shrink-0 text-ink-3" strokeWidth={1.8} />
                <span className="min-w-0 flex-1 text-[12.5px] font-semibold text-ink">{po.label}</span>
                <span className="num text-[12.5px] text-ink">{usd(po.cost, 0)}</span>
              </Well>
            </li>
          ))}
        </ul>
        {drafted ? (
          <p className="mt-3.5 text-[12.5px] font-semibold text-green">Both POs drafted, waiting for supplier confirmation</p>
        ) : (
          !confirming && (
            <div className="mt-3.5 flex flex-wrap gap-2">
              <Button onClick={() => setConfirming(true)}>Draft POs</Button>
              <Button variant="ghost" onClick={() => toast("Adjust quantities", { description: "Editing PO lines isn’t part of the demo." })}>
                Adjust
              </Button>
            </div>
          )
        )}
        <p className="mt-2.5 text-[11.5px] leading-4 text-ink-3">Supplier: {r.supplier}</p>
        <p className="text-[11.5px] leading-4 text-ink-3">Sources: 8 weeks of sales on every channel · supplier lead times</p>
      </ScoutCard>

      {(confirming || drafted) && (
        <ConfirmActionCard
          text={`Draft two purchase orders to ${r.supplier.split(" · ")[0]} for ${forecast.name}: 600 units by air and 2,000 by sea. They’re sent only after you approve them in Purchasing.`}
          facts={[
            { label: "Units", value: num(2600) },
            { label: "Total cost", value: usd(poTotal, 0) },
            { label: "First stock in", value: "Dec 15", tone: "green" },
          ]}
          confirmLabel="Draft both POs"
          successMessage="2 purchase orders drafted"
          editLabel="Adjust"
          onConfirm={onDraft}
          onUndo={() => {
            onUndo()
            setConfirming(false)
          }}
          onEdit={() => setConfirming(false)}
          onCancel={() => setConfirming(false)}
        />
      )}
    </div>
  )
}

function StockTable({ drafted }: { drafted: boolean }) {
  const searchId = useId()
  const [query, setQuery] = useState("")
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return [...stock]
      .sort((a, b) => a.cover - b.cover)
      .filter((s) => !q || s.name.toLowerCase().includes(q) || s.sku.toLowerCase().includes(q))
  }, [query])

  return (
    <Card className="overflow-hidden">
      <CardHeader
        className="pb-3"
        title="Stock by SKU"
        description="Sorted by stockout risk"
        actions={
          <div className="relative w-[220px] max-w-full">
            <Search aria-hidden className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-ink-3" strokeWidth={1.8} />
            <label htmlFor={searchId} className="sr-only">
              Search products or SKUs
            </label>
            <Input id={searchId} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Product or SKU" className="h-8 pl-8 text-[12.5px]" />
          </div>
        }
      />
      <Table className="min-w-[960px] border-t border-line">
        <TableHeader>
          <TableRow>
            <TableHead>Product</TableHead>
            <TableHead className="text-right">
              <Mono>LAX-1</Mono>
            </TableHead>
            <TableHead className="text-right">
              <Mono>EWR-2</Mono>
            </TableHead>
            <TableHead className="text-right">
              <Mono>DFW-1</Mono>
            </TableHead>
            <TableHead className="text-right">Available</TableHead>
            <TableHead className="text-right">Sold / day</TableHead>
            <TableHead className="w-[180px]">Days of cover</TableHead>
            <TableHead>
              <span className="inline-flex items-center gap-1">
                <Sparkles aria-hidden className="size-3 text-brand-text" strokeWidth={2} />
                Scout
              </span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={8} className="h-auto whitespace-normal">
                <EmptyState title="No products match" description="Try a product name or a SKU like LN-DUV." className="py-8" />
              </TableCell>
            </TableRow>
          ) : (
            rows.map((s) => {
              const tone = coverTone(s.cover)
              const scout = drafted && s.sku === forecast.sku ? { tone: "blue", label: "POs drafted" } : s.scout
              return (
                <TableRow key={s.sku}>
                  <TableCell>
                    <span className="flex items-center gap-2.5">
                      <ProductThumb tint={s.tint} icon={iconFor(s.sku)} size={32} />
                      <span className="min-w-0">
                        <span className="block text-[12.5px] font-semibold text-ink">{s.name}</span>
                        <Mono className="block text-[11.5px] text-ink-3">{s.sku}</Mono>
                      </span>
                    </span>
                  </TableCell>
                  <TableCell className="num text-right">{num(s.lax)}</TableCell>
                  <TableCell className="num text-right">{num(s.ewr)}</TableCell>
                  <TableCell className="num text-right">{num(s.dfw)}</TableCell>
                  <TableCell className="num text-right font-semibold">{num(s.lax + s.ewr + s.dfw)}</TableCell>
                  <TableCell className="num text-right">{s.perDay}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <Meter value={Math.min(s.cover, COVER_SCALE)} max={COVER_SCALE} tone={tone} label={`${s.name} days of cover`} valueText={`${s.cover} days`} className="flex-1" />
                      <span className={cn("num w-12 text-right text-[12.5px] font-semibold", tone === "red" || tone === "amber" ? toneText[tone] : "text-ink")}>
                        {s.cover} d
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <StatusTag label={scout.label} tone={asTone(scout.tone)} />
                  </TableCell>
                </TableRow>
              )
            })
          )}
        </TableBody>
      </Table>
    </Card>
  )
}

export default function InventoryPage() {
  const [drafted, setDrafted] = useState(false)

  return (
    <Page className="gap-[18px]">
      <PageHeader
        title="Inventory"
        description="Stock across LAX-1, EWR-2, DFW-1 and 3 stores. Forecasts update nightly from sales on every channel."
        actions={
          <Button variant="secondary" onClick={() => toast("New purchase order", { description: "Building POs by hand isn’t part of the demo." })}>
            <FileText aria-hidden strokeWidth={1.8} />
            Purchase order
          </Button>
        }
      />

      <section aria-label="Key figures" className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Active SKUs" value={k.skus} hint={`across ${k.products} products`} />
        <KpiCard label="Stock value" value={usdCompact(k.stockValue)} hint="at cost" />
        <KpiCard label="Low stock" value={<span className="text-red">{k.lowStock}</span>} hint="under 14 days of cover" />
        <KpiCard label="Overstock" value={<span className="text-amber">{k.overstock}</span>} hint={`$${k.overstockValue / 1000}K tied up over 120 days`} />
      </section>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <ForecastCard />
        <ReorderCard
          drafted={drafted}
          onDraft={() => setDrafted(true)}
          onUndo={() => setDrafted(false)}
        />
      </div>

      <StockTable drafted={drafted} />
    </Page>
  )
}
