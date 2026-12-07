// /settings/channels — reference/Settings.dc.html. Other sections show the sub-nav and a short note.
import { useEffect, useState, type ReactNode } from "react"
import { Link, useLocation, useParams } from "react-router-dom"
import { Plus, Settings2 } from "lucide-react"
import { toast } from "sonner"
import { autonomyLevels, autonomySettings, salesChannels } from "@/data/mock-data"
import { settingsSection, settingsSections } from "@/lib/nav"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Card, Well } from "@/components/common/Card"
import { ChannelBadge } from "@/components/common/ChannelBadge"
import { EmptyState } from "@/components/common/EmptyState"
import { StatusTag } from "@/components/common/StatusTag"
import { PageHeader } from "@/components/layout/PageHeader"
import { ScoutCard } from "@/components/scout/ScoutCard"

type AutonomyId = (typeof autonomyLevels)[number]["id"]
type Autonomy = {
  level: AutonomyId
  refundLimit: number
  cancelHighRisk: boolean
  cancelThreshold: number
  delayEmails: boolean
  dailySummary: boolean
}

const initialAutonomy: Autonomy = {
  level: autonomyLevels.find((l) => "selected" in l && l.selected)?.id ?? "suggest",
  refundLimit: autonomySettings.refundLimit,
  cancelHighRisk: autonomySettings.cancelHighRisk,
  cancelThreshold: autonomySettings.cancelThreshold,
  delayEmails: autonomySettings.delayEmails,
  dailySummary: true,
}

const sameSettings = (a: Autonomy, b: Autonomy) => (Object.keys(a) as (keyof Autonomy)[]).every((k) => a[k] === b[k])

/** Section links: Scout AI jumps to the autonomy card on the channels page. */
const sectionHref = (slug: string) => (slug === "scout" ? "/settings/channels#scout-autonomy" : `/settings/${slug}`)

function SettingsNav({ current }: { current: string }) {
  return (
    <nav
      aria-label="Settings"
      className="flex gap-1 overflow-x-auto border-b border-line bg-surface px-3 py-2 lg:sticky lg:top-16 lg:h-[calc(100dvh-64px)] lg:w-60 lg:shrink-0 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:border-r lg:border-b-0 lg:px-3 lg:py-[22px]"
    >
      {settingsSections.map((group, gi) => (
        <div key={group.group} className="flex gap-1 lg:flex-col lg:gap-0.5">
          <h2 className={cn("label-xs hidden px-2.5 pb-2 uppercase tracking-[0.06em] lg:block", gi > 0 ? "pt-4" : "pt-1")}>{group.group}</h2>
          {group.items.map((item) => {
            const active = item.slug === current
            return (
              <Link
                key={item.slug}
                to={sectionHref(item.slug)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-9 shrink-0 items-center rounded-[10px] px-2.5 text-[13px] whitespace-nowrap",
                  active ? "bg-brand-soft font-bold text-brand-text" : "font-semibold text-ink-2 hover:bg-hover hover:text-ink",
                )}
              >
                {item.label}
              </Link>
            )
          })}
        </div>
      ))}
    </nav>
  )
}

function ChannelCard({ c }: { c: (typeof salesChannels)[number] }) {
  return (
    <Card className="p-[18px]">
      <div className="flex items-start gap-3">
        <ChannelBadge channel={c.channel} size={40} />
        <div className="min-w-0 flex-1">
          <h3 className="text-[14px] leading-5 font-semibold text-ink">{c.name}</h3>
          <p className="truncate text-[11.5px] leading-4 text-ink-3">{c.account}</p>
        </div>
        <StatusTag label={c.status.label} tone={c.status.tone} dot className="shrink-0" />
      </div>
      <dl className="mt-3.5 grid grid-cols-3 gap-2">
        {c.stats.map(([label, value]) => (
          <Well key={label} className="px-3 py-2.5">
            <dt className="truncate text-[11.5px] leading-4 text-ink-3">{label}</dt>
            <dd className={cn("truncate font-semibold text-ink", /^\d/.test(value) && "num")}>{value}</dd>
          </Well>
        ))}
      </dl>
    </Card>
  )
}

function SettingRow({ id, title, description, children }: { id: string; title: string; description: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-3 border-t border-line py-3 sm:flex-nowrap">
      <div className="min-w-0 flex-1">
        <p id={`${id}-label`} className="text-[13px] font-semibold text-ink">
          {title}
        </p>
        <p id={`${id}-desc`} className="text-[11.5px] leading-4 text-ink-3">
          {description}
        </p>
      </div>
      {children}
    </div>
  )
}

function AutonomyCard() {
  const [saved, setSaved] = useState<Autonomy>(initialAutonomy)
  const [draft, setDraft] = useState<Autonomy>(initialAutonomy)
  const dirty = !sameSettings(saved, draft)
  const set = <K extends keyof Autonomy>(key: K, value: Autonomy[K]) => setDraft((d) => ({ ...d, [key]: value }))

  const save = () => {
    const previous = saved
    setSaved(draft)
    toast.success("Scout settings saved", {
      description: `${autonomyLevels.find((l) => l.id === draft.level)?.title} · refunds up to $${draft.refundLimit} without approval.`,
      action: {
        label: "Undo",
        onClick: () => {
          setSaved(previous)
          setDraft(previous)
        },
      },
    })
  }

  return (
    <div id="scout-autonomy" className="scroll-mt-24">
      <ScoutCard
        title="How much Scout can do on its own"
        headerRight={<span className="text-[11.5px] text-ink-3">Applies to the whole workspace</span>}
        bodyClassName="flex flex-col gap-3.5 p-[18px]"
        footer={
          <>
            <span className="mr-auto text-[12px] text-ink-3" role="status">
              {dirty ? "You have unsaved changes" : "All changes saved"}
            </span>
            <Button variant="ghost" disabled={!dirty} onClick={() => setDraft(saved)}>
              Discard
            </Button>
            <Button disabled={!dirty} onClick={save}>
              Save changes
            </Button>
          </>
        }
      >
        <fieldset>
          <legend className="sr-only">Autonomy level</legend>
          <div className="grid gap-2.5 md:grid-cols-3">
            {autonomyLevels.map((level) => {
              const checked = draft.level === level.id
              return (
                <label
                  key={level.id}
                  className={cn(
                    "cursor-pointer rounded-[12px] border p-3.5 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand",
                    checked ? "border-brand bg-surface ring-3 ring-brand-soft" : "border-line bg-sunken hover:border-line-2",
                  )}
                >
                  <input
                    type="radio"
                    name="autonomy"
                    value={level.id}
                    checked={checked}
                    onChange={() => set("level", level.id)}
                    className="sr-only"
                  />
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-semibold text-ink">{level.title}</span>
                    <span
                      aria-hidden
                      className={cn("size-[18px] shrink-0 rounded-full border-2", checked ? "border-[5px] border-brand" : "border-line-2")}
                    />
                  </span>
                  <span className="mt-1.5 block text-[11.5px] leading-4 text-ink-3">{level.text}</span>
                </label>
              )
            })}
          </div>
        </fieldset>

        <div>
          <SettingRow id="refund" title="Refunds without approval" description="Scout can refund damaged or lost items up to this amount">
            <span className="flex h-[34px] w-[120px] items-center gap-1.5 rounded-sm border border-line-2 bg-surface px-3 focus-within:border-brand focus-within:ring-3 focus-within:ring-brand-soft">
              <span aria-hidden className="text-ink-3">
                $
              </span>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                max={1000}
                step={10}
                value={draft.refundLimit}
                onChange={(e) => set("refundLimit", Math.max(0, Number(e.target.value) || 0))}
                aria-labelledby="refund-label"
                aria-describedby="refund-desc"
                className="num w-full min-w-0 bg-transparent text-[13px] text-ink outline-none focus-visible:outline-none"
              />
            </span>
          </SettingRow>

          <SettingRow
            id="cancel"
            title="Cancel high-risk orders"
            description={`Only when fraud score is ${draft.cancelThreshold} or above`}
          >
            {draft.cancelHighRisk && (
              <label className="flex items-center gap-2 text-[12px] text-ink-2">
                Threshold
                <input
                  type="number"
                  min={50}
                  max={99}
                  value={draft.cancelThreshold}
                  onChange={(e) => set("cancelThreshold", Math.min(99, Math.max(50, Number(e.target.value) || 50)))}
                  className="num h-[30px] w-16 rounded-sm border border-line-2 bg-surface px-2 text-[13px] text-ink outline-none focus:border-brand focus:ring-3 focus:ring-brand-soft"
                />
              </label>
            )}
            <Switch
              checked={draft.cancelHighRisk}
              onCheckedChange={(v) => set("cancelHighRisk", v)}
              aria-labelledby="cancel-label"
              aria-describedby="cancel-desc"
            />
          </SettingRow>

          <SettingRow id="delay" title="Email customers about delays" description="Uses your brand voice and templates">
            <Switch checked={draft.delayEmails} onCheckedChange={(v) => set("delayEmails", v)} aria-labelledby="delay-label" aria-describedby="delay-desc" />
          </SettingRow>

          <SettingRow id="summary" title="Daily summary" description={autonomySettings.dailySummary}>
            <Switch
              checked={draft.dailySummary}
              onCheckedChange={(v) => set("dailySummary", v)}
              aria-labelledby="summary-label"
              aria-describedby="summary-desc"
            />
          </SettingRow>
        </div>
      </ScoutCard>
    </div>
  )
}

export default function SettingsPage() {
  const { section = "channels" } = useParams()
  const { hash } = useLocation()
  const current = hash === "#scout-autonomy" ? "scout" : section
  const known = settingsSection(section)

  // Follow #scout-autonomy links from Scout's permissions box.
  useEffect(() => {
    if (!hash) return
    const el = document.getElementById(hash.slice(1))
    if (!el) return
    el.scrollIntoView({ block: "start" })
  }, [hash])

  return (
    <div className="flex min-w-0 flex-1 flex-col lg:flex-row">
      <SettingsNav current={current} />
      <div className="flex min-w-0 max-w-[1060px] flex-1 flex-col gap-5 p-4 pb-12 sm:p-5 lg:p-7 lg:pb-12">
        {section === "channels" ? (
          <>
            <PageHeader
              title="Sales channels"
              description="Orders from these channels flow into Conduit within seconds. Stock levels sync back every 60 seconds."
              actions={
                <Button onClick={() => toast("Channel connections need the real backend", { description: "In this demo the four channels below are already connected." })}>
                  <Plus aria-hidden />
                  Connect a channel
                </Button>
              }
            />
            <section aria-label="Connected channels" className="grid gap-3.5 md:grid-cols-2">
              {salesChannels.map((c) => (
                <ChannelCard key={c.channel} c={c} />
              ))}
            </section>
            <AutonomyCard />
          </>
        ) : (
          <>
            <PageHeader title={known?.label ?? "Settings"} />
            <Card>
              <EmptyState
                icon={<Settings2 aria-hidden strokeWidth={1.8} />}
                title={known ? `${known.label} isn’t part of this demo` : "This settings page doesn’t exist"}
                description="Sales channels and Scout’s autonomy settings are fully built."
                action={
                  <Button asChild variant="secondary">
                    <Link to="/settings/channels">Open Sales channels</Link>
                  </Button>
                }
                className="py-16"
              />
            </Card>
          </>
        )}
      </div>
    </div>
  )
}
