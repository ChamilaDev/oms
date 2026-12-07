// /kit — every common and Scout component, every tone and every channel, for checking light and dark side by side.
import { useEffect, useRef, useState, type ReactNode } from "react"
import { ArrowRight, Download, Monitor, Moon, PackagePlus, Printer, RefreshCw, Sparkles, Sun, Truck } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { useTheme, type ThemePreference } from "@/lib/theme"
import { channels, orderStatusTone, riskTag, statusTone, toneClasses, coverTone, type Channel, type Tone } from "@/lib/status"
import { asTone, type Series } from "@/lib/series"
import {
  channelMix,
  exceptionAlternatives,
  exceptions,
  liveActivity,
  nlFilterDemo,
  orderDetail,
  orderTabs,
  overviewKpis,
  pickers,
  scoutBrief,
  scoutDemo,
  smartViews,
  stock,
} from "@/data/mock-data"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { StatusTag } from "@/components/common/StatusTag"
import { ChannelBadge } from "@/components/common/ChannelBadge"
import { Avatar, AvatarStack, type AvatarSize } from "@/components/common/Avatar"
import { ProductThumb } from "@/components/common/ProductThumb"
import { Card, CardBody, CardFooter, CardHeader, Well } from "@/components/common/Card"
import { KpiCard } from "@/components/common/KpiCard"
import { Delta } from "@/components/common/Delta"
import { Meter } from "@/components/common/Meter"
import { StackedBar } from "@/components/common/StackedBar"
import { Legend } from "@/components/common/Legend"
import { Segmented } from "@/components/common/Segmented"
import { UnderlineTabs } from "@/components/common/UnderlineTabs"
import { FilterChip } from "@/components/common/FilterChip"
import { Mono } from "@/components/common/Mono"
import { Money } from "@/components/common/Money"
import { Feed, FeedItem } from "@/components/common/FeedItem"
import { BulkBar, BulkBarButton } from "@/components/common/BulkBar"
import { EmptyState } from "@/components/common/EmptyState"
import { Spark, type SparkSize } from "@/components/scout/Spark"
import { Confidence, type ConfidenceLevel } from "@/components/scout/Confidence"
import { ScoutCard } from "@/components/scout/ScoutCard"
import { InsightCard } from "@/components/scout/InsightCard"
import { RecommendationCard } from "@/components/scout/RecommendationCard"
import { NLFilterBar } from "@/components/scout/NLFilterBar"
import { ConfirmActionCard } from "@/components/scout/ConfirmActionCard"
import { ChatComposer, ScoutMessage, TypingIndicator, UserBubble } from "@/components/scout/ScoutChat"

const sections = [
  ["foundations", "Foundations"],
  ["status", "Status tags"],
  ["channels", "Channels"],
  ["people", "Avatars & thumbs"],
  ["cards", "Cards & KPIs"],
  ["data", "Meters & bars"],
  ["navigation", "Tabs & chips"],
  ["feed", "Feed, bulk bar, empty"],
  ["scout", "Scout marks"],
  ["scout-cards", "Scout cards"],
  ["scout-chat", "Scout chat"],
] as const

function KitSection({ id, title, description, children }: { id: string; title: string; description?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-32">
      <div className="mb-3">
        <p className="caps">Kit</p>
        <h2 id={`${id}-title`} className="text-[18px] leading-[26px]">
          {title}
        </h2>
        {description && <p className="text-[12.5px] leading-[18px] text-ink-3">{description}</p>}
      </div>
      <div className="flex flex-col gap-4">{children}</div>
    </section>
  )
}

function Specimen({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <Card className={cn("p-[18px]", className)}>
      <p className="label-xs mb-3">{label}</p>
      {children}
    </Card>
  )
}

const channelSeries: Series[] = ["c1", "c2", "c3", "c4", "c5"]
const avatarSizes: AvatarSize[] = [20, 24, 28, 32, 48]
const sparkSizes: SparkSize[] = [16, 20, 24, 28, 32]
const allTones = Object.keys(toneClasses) as Tone[]
const otherStatusLabels = Object.keys(statusTone).filter((label) => !(label in orderStatusTone))

type ChatEntry = { id: number; role: "user" | "scout"; text: string }

export default function KitPage() {
  const { preference, setTheme } = useTheme()

  // Navigation demos
  const [range, setRange] = useState<"today" | "7d" | "30d">("today")
  const [tab, setTab] = useState<string>("All")
  const [view, setView] = useState<string | null>("late")
  const [filters, setFilters] = useState(["Channel: Amazon", "Warehouse: DFW-1"])

  // Bulk bar demo
  const [selected, setSelected] = useState<string[]>([])

  // Recommendation demo
  const [exceptionId, setExceptionId] = useState(exceptions[0].id)
  const exception = exceptions.find((x) => x.id === exceptionId) ?? exceptions[0]

  // Chat demo: canned replies after a typing indicator
  const [chat, setChat] = useState<ChatEntry[]>([])
  const [typing, setTyping] = useState(false)
  const [context, setContext] = useState(["DFW-1"])
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const send = (text: string) => {
    setChat((c) => [...c, { id: Date.now(), role: "user", text }])
    setTyping(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      setTyping(false)
      setChat((c) => [
        ...c,
        {
          id: Date.now(),
          role: "scout",
          text: "46 DFW-1 orders to Texas may miss their promise date because of the UPS Ground backlog in Dallas. FedEx Home gets all 46 there on time for $55.20 more in total.",
        },
      ])
    }, 1200)
  }

  const kitOrders = ["#OK-48213", "#OK-48212", "#AMZ-112-4471"]
  const chartMax = Math.max(...scoutDemo.chart.map(([, v]) => v))

  return (
    <div className="min-h-dvh bg-bg">
      <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur supports-[backdrop-filter]:bg-surface/85">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-5 md:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <span aria-hidden className="inline-flex size-9 shrink-0 items-center justify-center rounded-[11px] bg-brand text-[17px] font-extrabold text-on-brand">
              C
            </span>
            <div className="min-w-0">
              <h1 className="truncate text-[16px] leading-6">Conduit kit</h1>
              <p className="truncate text-[11.5px] leading-4 text-ink-3">Every component, tone and channel · DESIGN.md</p>
            </div>
          </div>
          <Segmented<ThemePreference>
            label="Theme"
            value={preference}
            onChange={setTheme}
            options={[
              { value: "light", label: <><Sun aria-hidden strokeWidth={1.8} />Light</> },
              { value: "dark", label: <><Moon aria-hidden strokeWidth={1.8} />Dark</> },
              { value: "system", label: <><Monitor aria-hidden strokeWidth={1.8} />System</> },
            ]}
          />
        </div>
        <nav aria-label="Kit sections" className="mx-auto max-w-[1200px] overflow-x-auto px-5 pb-2.5 md:px-7 [scrollbar-width:none]">
          <ul className="flex gap-1.5">
            {sections.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} className="inline-flex h-7 items-center rounded-full px-2.5 text-[12px] font-semibold whitespace-nowrap text-ink-3 hover:bg-hover hover:text-ink">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main className="mx-auto flex max-w-[1200px] flex-col gap-12 px-5 py-8 pb-32 md:px-7">
        {/* ───────── Foundations ───────── */}
        <KitSection id="foundations" title="Foundations" description="shadcn components restyled: buttons, fields, mono and money.">
          <Specimen label="Buttons · default h-36 r-10 · sm h-30 r-8">
            <div className="flex flex-wrap items-center gap-2">
              <Button onClick={() => toast.success("Order OK-48213 marked as packed")}>Mark as packed</Button>
              <Button variant="secondary">
                <Download aria-hidden />
                Export
              </Button>
              <Button variant="ghost">Cancel</Button>
              <Button variant="ink">Apply</Button>
              <Button variant="soft">
                <Sparkles aria-hidden />
                Ask Scout
              </Button>
              <Button variant="destructive">Cancel order</Button>
              <Button variant="link">View all</Button>
              <Button disabled>Disabled</Button>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Button size="sm">Draft PO · 600 units</Button>
              <Button size="sm" variant="secondary">Compare</Button>
              <Button size="sm" variant="ghost">Details</Button>
              <Button size="icon" variant="secondary" aria-label="Print">
                <Printer strokeWidth={1.8} />
              </Button>
              <Button size="icon" variant="ghost" aria-label="Refresh">
                <RefreshCw strokeWidth={1.8} />
              </Button>
            </div>
          </Specimen>
          <div className="grid gap-4 md:grid-cols-2">
            <Specimen label="Fields · orange focus ring">
              <div className="flex flex-col gap-3">
                <Input placeholder="Search orders, SKUs, customers…" aria-label="Search" />
                <Select defaultValue="LAX-1">
                  <SelectTrigger className="w-48" aria-label="Warehouse">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["LAX-1", "EWR-2", "DFW-1"].map((w) => (
                      <SelectItem key={w} value={w}>
                        <Mono>{w}</Mono>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="flex flex-wrap items-center gap-5">
                  <label className="flex items-center gap-2 text-[13px]">
                    <Checkbox defaultChecked /> Checked
                  </label>
                  <label className="flex items-center gap-2 text-[13px]">
                    <Checkbox /> Unchecked
                  </label>
                  <label className="flex items-center gap-2 text-[13px]">
                    <Switch defaultChecked /> Delay emails
                  </label>
                  <label className="flex items-center gap-2 text-[13px]">
                    <Switch /> Daily summary
                  </label>
                </div>
              </div>
            </Specimen>
            <Specimen label="Mono & Money">
              <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-[13px]">
                <dt className="text-ink-3">Order</dt>
                <dd><Mono>#OK-48213</Mono></dd>
                <dt className="text-ink-3">SKU · bin</dt>
                <dd><Mono>LN-DUV-Q-SAG</Mono> · <Mono>A-14-03</Mono></dd>
                <dt className="text-ink-3">Tracking</dt>
                <dd><Mono>1Z 84F 2W0 31 4471 8820</Mono></dd>
                <dt className="text-ink-3">Money</dt>
                <dd><Money value={248} /> · <Money value={-12.5} /> · <Money value={96420} compact /> · <Money value={2740000} compact /></dd>
              </dl>
            </Specimen>
          </div>
        </KitSection>

        {/* ───────── Status ───────── */}
        <KitSection id="status" title="Status tags" description="Pill h-22, tinted background + 6px dot. Tone comes from toneFor(label).">
          <Specimen label="Every tone">
            <div className="flex flex-wrap gap-2">
              {allTones.map((t) => (
                <StatusTag key={t} label={t} tone={t} />
              ))}
            </div>
          </Specimen>
          <Specimen label="Order statuses">
            <div className="flex flex-wrap gap-2">
              {Object.keys(orderStatusTone).map((s) => (
                <StatusTag key={s} label={s} />
              ))}
            </div>
          </Specimen>
          <Specimen label="Every other status word">
            <div className="flex flex-wrap gap-2">
              {otherStatusLabels.map((s) => (
                <StatusTag key={s} label={s} />
              ))}
            </div>
          </Specimen>
          <Specimen label="Scout risk (riskTag) · stock cover (coverTone)">
            <div className="flex flex-wrap gap-2">
              {[4, 55, 74, 87].map((score) => {
                const r = riskTag(score)
                return <StatusTag key={score} label={r.label} tone={r.tone} />
              })}
              {[3, 8, 28, 190].map((days) => (
                <StatusTag key={days} label={`${days} days cover`} tone={coverTone(days)} />
              ))}
            </div>
          </Specimen>
        </KitSection>

        {/* ───────── Channels ───────── */}
        <KitSection id="channels" title="Channels" description="22px rounded squares in each channel’s own colours.">
          <Specimen label="Every channel · sizes 18 / 22 / 28 · with label">
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {(Object.keys(channels) as Channel[]).map((c) => (
                <li key={c} className="flex flex-col gap-2 rounded-[12px] border border-line bg-sunken p-3">
                  <div className="flex items-center gap-2">
                    <ChannelBadge channel={c} size={18} />
                    <ChannelBadge channel={c} />
                    <ChannelBadge channel={c} size={28} />
                  </div>
                  <ChannelBadge channel={c} showLabel />
                </li>
              ))}
            </ul>
          </Specimen>
        </KitSection>

        {/* ───────── People & products ───────── */}
        <KitSection id="people" title="Avatars & product thumbs">
          <Specimen label="Avatar · tones 1–6 × sizes 20 / 24 / 28 / 32 / 48">
            <div className="flex flex-col gap-3">
              {([1, 2, 3, 4, 5, 6] as const).map((tone) => (
                <div key={tone} className="flex items-center gap-3">
                  <span className="label-xs w-12">Tone {tone}</span>
                  {avatarSizes.map((size) => (
                    <Avatar key={size} initials="MJ" tone={tone} size={size} name={`Tone ${tone}, ${size}px`} />
                  ))}
                </div>
              ))}
            </div>
          </Specimen>
          <div className="grid gap-4 md:grid-cols-2">
            <Specimen label="AvatarStack · pickers on shift">
              <div className="flex flex-wrap items-center gap-6">
                <AvatarStack people={pickers.map(([initials, name], i) => ({ initials, name, tone: ((i % 6) + 1) as 1 | 2 | 3 | 4 }))} />
                <AvatarStack
                  size={24}
                  max={5}
                  people={[...pickers, ...pickers, ...pickers].map(([initials, name], i) => ({ initials, name, tone: ((i % 6) + 1) as 1 | 2 | 3 | 4 | 5 | 6 }))}
                />
              </div>
            </Specimen>
            <Specimen label="ProductThumb · tints from mock data">
              <div className="flex flex-wrap items-center gap-3">
                {orderDetail.items.map((item) => (
                  <ProductThumb key={item.sku} tint={item.tint} icon={item.icon} label={item.name} />
                ))}
                {stock.slice(3).map((s) => (
                  <ProductThumb key={s.sku} tint={s.tint} icon="layers" label={s.name} />
                ))}
                <ProductThumb tint={stock[0].tint} icon="layers" size={32} label="32px" />
                <ProductThumb tint={stock[1].tint} icon="sun" size={48} label="48px" />
              </div>
            </Specimen>
          </div>
        </KitSection>

        {/* ───────── Cards & KPIs ───────── */}
        <KitSection id="cards" title="Cards & KPIs">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {overviewKpis.map((k) => (
              <KpiCard
                key={k.label}
                label={k.label}
                value={k.value}
                icon={k.icon}
                hint={k.hint}
                meter={k.meter}
                delta={k.delta ? { value: k.delta, direction: k.down ? "down" : "up", good: k.up } : undefined}
              />
            ))}
          </div>
          <div className="grid gap-4 md:grid-cols-[1fr_1fr_2fr]">
            <KpiCard scout label="Predicted late" value="58" icon={<Truck aria-hidden className="size-4 text-ink-3" strokeWidth={1.8} />} delta={{ value: "1.5%", direction: "up", good: false }} hint="of parcels in transit" />
            <KpiCard label="Pick accuracy" value="99.6%" icon="check" meter={99.6} meterTone="green" />
            <Card>
              <CardHeader
                title="Card + CardHeader"
                description="Header 16px 18px 0 · body 14px 18px 18px"
                actions={<Button size="sm" variant="secondary">Action</Button>}
              />
              <CardBody>
                <Well className="px-3 py-2.5 text-[12.5px] text-ink-2">A sunken well inside the body.</Well>
              </CardBody>
              <CardFooter>
                <Button size="sm">Primary</Button>
                <Button size="sm" variant="ghost">Ghost</Button>
              </CardFooter>
            </Card>
          </div>
        </KitSection>

        {/* ───────── Meters & bars ───────── */}
        <KitSection id="data" title="Delta, Meter, StackedBar, Legend">
          <div className="grid gap-4 md:grid-cols-2">
            <Specimen label="Delta · good is green, bad is red">
              <div className="flex flex-wrap items-center gap-2">
                <Delta value="18%" direction="up" />
                <Delta value="1.1 h" direction="down" good />
                <Delta value="3.4%" direction="down" />
                <Delta value="$0.34" direction="up" good={false} />
              </div>
            </Specimen>
            <Specimen label="Meter · every tone">
              <div className="flex flex-col gap-2.5">
                {allTones.map((t, i) => (
                  <div key={t} className="flex items-center gap-3">
                    <span className="label-xs w-14">{t}</span>
                    <Meter value={30 + i * 9} tone={t} label={`${t} meter`} />
                  </div>
                ))}
              </div>
            </Specimen>
          </div>
          <Specimen label="StackedBar + Legend · channel mix (1,284 orders)">
            <StackedBar
              label="Orders by channel"
              segments={channelMix.map((c, i) => ({ label: channels[c.channel].label, value: c.orders, color: channelSeries[i] }))}
            />
            <Legend
              className="mt-3"
              items={channelMix.map((c, i) => ({ label: channels[c.channel].label, color: channelSeries[i], value: c.orders.toLocaleString("en-US") }))}
            />
            <Legend
              className="mt-3"
              items={[
                { label: "Today", color: "brand" },
                { label: "Last Sunday", color: "ink-4", dashed: true },
                { label: "c6 · sand", color: "c6" },
              ]}
            />
          </Specimen>
        </KitSection>

        {/* ───────── Tabs & chips ───────── */}
        <KitSection id="navigation" title="Segmented, UnderlineTabs, FilterChip">
          <Specimen label="Segmented · arrow keys move">
            <div className="flex flex-wrap items-center gap-4">
              <Segmented
                label="Time range"
                value={range}
                onChange={setRange}
                options={[
                  { value: "today", label: "Today" },
                  { value: "7d", label: "7 days" },
                  { value: "30d", label: "30 days" },
                ]}
              />
              <Segmented
                label="Time range, small"
                size="sm"
                value={range}
                onChange={setRange}
                options={[
                  { value: "today", label: "Today" },
                  { value: "7d", label: "7 days" },
                  { value: "30d", label: "30 days" },
                ]}
              />
            </div>
          </Specimen>
          <Specimen label="UnderlineTabs · count pills">
            <UnderlineTabs label="Order status" value={tab} onChange={setTab} tabs={orderTabs.map((t) => ({ value: t.label, label: t.label, count: t.count }))} />
          </Specimen>
          <Specimen label="FilterChip · default · on · dash · ai (smart views toggle) · removable">
            <div className="flex flex-wrap items-center gap-2">
              <span className="caps mr-1">Smart views</span>
              {smartViews.map((v) => (
                <FilterChip
                  key={v.id}
                  variant={view === v.id ? "on" : "ai"}
                  aria-pressed={view === v.id}
                  count={v.count}
                  icon={<Sparkles aria-hidden strokeWidth={1.8} />}
                  onClick={() => setView((cur) => (cur === v.id ? null : v.id))}
                >
                  {v.label}
                </FilterChip>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <FilterChip>All warehouses</FilterChip>
              {filters.map((f) => (
                <FilterChip key={f} variant="on" onRemove={() => setFilters((fs) => fs.filter((x) => x !== f))}>
                  {f}
                </FilterChip>
              ))}
              <FilterChip variant="dash" onClick={() => setFilters((fs) => (fs.includes("Status: On hold") ? fs : [...fs, "Status: On hold"]))}>
                Filter
              </FilterChip>
            </div>
          </Specimen>
        </KitSection>

        {/* ───────── Feed, bulk, empty ───────── */}
        <KitSection id="feed" title="FeedItem, BulkBar, EmptyState">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader title="Live activity" description="Every tone, connector line between items" />
              <CardBody>
                <Feed>
                  {liveActivity.map((a) => (
                    <FeedItem key={a.text} icon={a.icon} tone={asTone(a.tone)} text={a.text} meta={a.meta} />
                  ))}
                  <FeedItem icon="check" tone="violet" text="**Violet** tone for completeness" meta="3:05 pm" />
                </Feed>
              </CardBody>
            </Card>
            <Card>
              <CardHeader title="Timeline" description="FeedItem with a time column" />
              <CardBody>
                <Feed>
                  {orderDetail.timeline.map((t) => (
                    <FeedItem key={t.text} icon={t.icon} tone={asTone(t.tone)} text={t.text} meta={t.meta} time={t.time} />
                  ))}
                </Feed>
              </CardBody>
            </Card>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Specimen label="BulkBar · select orders to show it">
              <ul className="flex flex-col gap-2">
                {kitOrders.map((id) => (
                  <li key={id}>
                    <label className="flex items-center gap-3 rounded-[10px] px-2 py-1.5 text-[13px] hover:bg-hover has-[[data-state=checked]]:bg-brand-soft">
                      <Checkbox
                        checked={selected.includes(id)}
                        onCheckedChange={(v) => setSelected((s) => (v === true ? [...s, id] : s.filter((x) => x !== id)))}
                      />
                      <Mono>{id}</Mono>
                    </label>
                  </li>
                ))}
              </ul>
            </Specimen>
            <Card>
              <EmptyState
                title="No orders match these filters"
                description="Try removing a filter, or ask Scout to find what you’re looking for."
                action={
                  <>
                    <Button size="sm" variant="secondary">Clear filters</Button>
                    <Button size="sm" variant="soft">
                      <Sparkles aria-hidden />
                      Ask Scout
                    </Button>
                  </>
                }
              />
            </Card>
          </div>
        </KitSection>

        {/* ───────── Scout marks ───────── */}
        <KitSection id="scout" title="Spark & Confidence" description="Every AI element carries the Spark; claims carry confidence or sources.">
          <div className="grid gap-4 md:grid-cols-2">
            <Specimen label="Spark · solid (DESIGN.md) and soft · 16 / 20 / 24 / 28 / 32">
              <div className="flex flex-col gap-3">
                {(["solid", "soft"] as const).map((variant) => (
                  <div key={variant} className="flex items-center gap-3">
                    <span className="label-xs w-12">{variant}</span>
                    {sparkSizes.map((size) => (
                      <Spark key={size} size={size} variant={variant} label={`Scout, ${variant}, ${size}px`} />
                    ))}
                  </div>
                ))}
              </div>
            </Specimen>
            <Specimen label="Confidence · 1–4 with level words">
              <div className="flex flex-col gap-2.5">
                {([1, 2, 3, 4] as ConfidenceLevel[]).map((level) => (
                  <Confidence key={level} level={level} showLevel />
                ))}
              </div>
            </Specimen>
          </div>
        </KitSection>

        {/* ───────── Scout cards ───────── */}
        <KitSection id="scout-cards" title="Scout cards">
          <ScoutCard
            title="Scout found 4 things that need you today"
            tag="Updated 3:38 pm"
            headerRight={
              <>
                <Button size="sm" variant="ghost" onClick={() => toast("Scout refreshed the brief")}>
                  <RefreshCw aria-hidden />
                  Refresh
                </Button>
                <Button size="sm" variant="ghost">
                  Open exceptions
                  <ArrowRight aria-hidden />
                </Button>
              </>
            }
            bodyClassName="p-0"
          >
            <div className="grid grid-cols-1 divide-y divide-line sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
              {scoutBrief.map((insight) => (
                <InsightCard
                  key={insight.title}
                  variant="bare"
                  {...insight}
                  onPrimary={() => toast(`${insight.primary}: Scout will ask you to confirm first`)}
                />
              ))}
            </div>
          </ScoutCard>

          <div className="grid gap-4 md:grid-cols-3">
            {scoutBrief.slice(0, 3).map((insight) => (
              <InsightCard key={insight.title} {...insight} tone={insight.tone} />
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="flex flex-col gap-3">
              <Segmented
                label="Exception"
                value={exceptionId}
                onChange={setExceptionId}
                options={exceptions.slice(0, 4).map((x) => ({ value: x.id, label: x.category }))}
                className="max-w-full overflow-x-auto"
              />
              <RecommendationCard
                key={exception.id}
                recommendation={exception.recommendation}
                why={exception.why}
                confidence={exception.confidence}
                similar={exception.similar}
                impact={exception.impact}
                alternatives={exceptionAlternatives}
                onResolve={(r) => toast.success(r.kind === "dismiss" ? "Recommendation dismissed" : `${exception.ref} resolved`)}
              />
            </div>
            <div className="flex flex-col gap-4">
              <NLFilterBar initialQuery={nlFilterDemo.query} initialChips={nlFilterDemo.chips} onApply={(chips) => toast(`Applied ${chips.length} filters`, { description: chips.join(" · ") })} />
              <NLFilterBar onApply={(chips) => toast(`Applied ${chips.length} filters`, { description: chips.join(" · ") })} />
              <ConfirmActionCard
                text={scoutDemo.confirm.text}
                facts={scoutDemo.confirm.facts.map(([label, value]) => ({ label, value, tone: label === "On-time" ? "green" : undefined }))}
                successMessage="Carrier switched to FedEx Home for ~128 orders"
              />
            </div>
          </div>
        </KitSection>

        {/* ───────── Scout chat ───────── */}
        <KitSection id="scout-chat" title="Scout chat" description="Type in the composer: a canned reply follows a typing indicator.">
          <div className="flex flex-col gap-[22px] rounded-lg border border-line bg-bg p-5 md:p-8">
            <UserBubble>{scoutDemo.question}</UserBubble>
            <ScoutMessage
              step={scoutDemo.step}
              sources={scoutDemo.sources}
              actions={scoutDemo.actions.map((a) => (
                <Button key={a} size="sm" variant="secondary" onClick={() => toast(`${a}: Scout will ask you to confirm`)}>
                  {a}
                </Button>
              ))}
            >
              <p>{scoutDemo.intro}</p>
              <Card className="p-4">
                <div className="flex items-center justify-between">
                  <p className="text-[12.5px] font-semibold">
                    Time to ship · <Mono>DFW-1</Mono>
                  </p>
                  <span className="text-[11.5px] text-ink-3">hours, by day</span>
                </div>
                <div className="mt-3 flex h-[130px] items-end gap-2.5" role="img" aria-label={`Time to ship by day: ${scoutDemo.chart.map(([d, v]) => `${d} ${v} h`).join(", ")}`}>
                  {scoutDemo.chart.map(([day, hours], i) => (
                    <div key={day} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5" aria-hidden>
                      <span className="num text-[11.5px] text-ink-2">{hours}</span>
                      <div className={cn("w-full rounded-[6px]", i >= 2 ? "bg-brand" : "bg-c6")} style={{ height: `${(hours / chartMax) * 100}px` }} />
                      <span className="text-[11.5px] text-ink-3">{day}</span>
                    </div>
                  ))}
                </div>
              </Card>
              <ol className="flex flex-col gap-2.5">
                {scoutDemo.reasons.map((reason, i) => (
                  <li key={reason}>
                    <b>{i + 1}.</b> {reason}
                  </li>
                ))}
              </ol>
            </ScoutMessage>
            <UserBubble>{scoutDemo.followUp}</UserBubble>
            <div className="flex items-start gap-3">
              <Spark size={32} label="Scout" />
              <ConfirmActionCard
                className="flex-1"
                text={scoutDemo.confirm.text}
                facts={scoutDemo.confirm.facts.map(([label, value]) => ({ label, value, tone: label === "On-time" ? "green" : undefined }))}
                editLabel="Make it a rule"
                onEdit={() => toast("Rule draft opened in Automations")}
                successMessage="Carrier switched to FedEx Home for ~128 orders"
              />
            </div>
            {chat.map((entry) =>
              entry.role === "user" ? (
                <UserBubble key={entry.id}>{entry.text}</UserBubble>
              ) : (
                <ScoutMessage key={entry.id} step="Looked at 46 DFW-1 orders and UPS service alerts · 2s" sources="DFW-1 orders · UPS service alerts">
                  <p>{entry.text}</p>
                </ScoutMessage>
              ),
            )}
            {typing && <TypingIndicator />}
            <ChatComposer
              className="sticky bottom-4"
              onSend={send}
              disabled={typing}
              suggestions={scoutDemo.suggestions}
              context={context}
              onRemoveContext={(chip) => setContext((c) => c.filter((x) => x !== chip))}
            />
          </div>
        </KitSection>
      </main>

      <BulkBar open={selected.length > 0} label={`${selected.length} ${selected.length === 1 ? "order" : "orders"} selected`} onClear={() => setSelected([])}>
        <BulkBarButton onClick={() => toast("Printing labels")}>
          <Printer aria-hidden strokeWidth={1.8} />
          Print labels
        </BulkBarButton>
        <BulkBarButton onClick={() => toast("Wave created")}>
          <PackagePlus aria-hidden strokeWidth={1.8} />
          Create wave
        </BulkBarButton>
        <Button size="sm">
          <Sparkles aria-hidden />
          Ask Scout
        </Button>
      </BulkBar>
    </div>
  )
}
