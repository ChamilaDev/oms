// /automations — reference/Automations.dc.html
import { useState, type FormEvent } from "react"
import { Package, Plus, Route, Sparkles, TriangleAlert, Truck, Undo2, type LucideIcon } from "lucide-react"
import { toast } from "sonner"
import { automationMonth, ruleSuggestions, rules as seedRules } from "@/data/mock-data"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Card, Well } from "@/components/common/Card"
import { EmptyState } from "@/components/common/EmptyState"
import { StatusTag } from "@/components/common/StatusTag"
import { Page, PageHeader } from "@/components/layout/PageHeader"
import { ScoutCard } from "@/components/scout/ScoutCard"
import { Spark } from "@/components/scout/Spark"

type Rule = {
  id: string
  name: string
  when: string
  if: string
  then: string
  runs: string
  impact: string
  by: string
  active: boolean
  draft?: boolean
}
type Suggestion = (typeof ruleSuggestions)[number]

const ruleIcons: Record<string, LucideIcon> = { r1: TriangleAlert, r2: Route, r3: Package, r4: Truck, r5: Undo2 }

/** What each suggestion turns into when it becomes a rule. */
const suggestionRules: Record<string, Pick<Rule, "when" | "if" | "then">> = {
  s1: { when: "Label created", if: "SKU EM-CDL-300 · carrier USPS", then: "Pack in a double-wall box" },
  s2: { when: "Order created", if: "TikTok Shop order with a creator code", then: "Tag “Creator rush” · add to the priority wave" },
  s3: { when: "Order created", if: "Multi-unit building · no unit number", then: "Email the customer for a unit number · hold 4 h" },
}

const toRule = (s: Suggestion): Rule => ({
  id: `rule-${s.id}`,
  name: s.title,
  ...suggestionRules[s.id],
  runs: "0",
  impact: s.estimate,
  by: "Scout",
  active: false,
  draft: true,
})

const ruleExample = "e.g. “When a wholesale order is over $5,000, require approval from Andre before it ships”"

function RuleCard({ rule, onToggle }: { rule: Rule; onToggle: (active: boolean) => void }) {
  const Icon = ruleIcons[rule.id] ?? Sparkles
  const status = rule.active ? { label: "Active", tone: "green" as const } : rule.draft ? { label: "Draft", tone: "blue" as const } : { label: "Paused", tone: "grey" as const }
  const switchId = `switch-${rule.id}`

  return (
    <Card className={cn("px-[18px] py-4", rule.draft && "border-brand-line")}>
      <div className="flex items-start gap-3">
        <span className="inline-flex size-[34px] shrink-0 items-center justify-center rounded-[10px] border border-line bg-surface text-ink-2">
          <Icon aria-hidden className="size-4" strokeWidth={1.8} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 id={`${rule.id}-name`} className="text-[14px] leading-5 font-semibold text-ink">
              {rule.name}
            </h3>
            {rule.by === "Scout" && (
              <StatusTag
                label="Suggested by Scout"
                tone="brand"
                dot={false}
                icon={<Sparkles aria-hidden className="size-3" strokeWidth={2} />}
              />
            )}
          </div>
          <p className="mt-0.5 text-[11.5px] leading-4 text-ink-3">
            {rule.draft ? "Drafted by Scout just now" : `Created by ${rule.by}`} · <span className="num">{rule.runs}</span> runs · {rule.impact}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <StatusTag label={status.label} tone={status.tone} className="hidden sm:inline-flex" />
          <Switch
            id={switchId}
            checked={rule.active}
            onCheckedChange={onToggle}
            aria-labelledby={`${rule.id}-name`}
            aria-describedby={`${rule.id}-state`}
          />
          <span id={`${rule.id}-state`} className="sr-only">
            {status.label}
          </span>
        </div>
      </div>
      <dl className="mt-3.5 grid gap-2 sm:grid-cols-3">
        <Well className="px-3 py-2.5">
          <dt className="label-xs uppercase tracking-[0.06em]">When</dt>
          <dd className="mt-0.5 text-[12.5px] leading-[18px] text-ink">{rule.when}</dd>
        </Well>
        <Well className="px-3 py-2.5">
          <dt className="label-xs uppercase tracking-[0.06em]">If</dt>
          <dd className="mt-0.5 text-[12.5px] leading-[18px] text-ink">{rule.if}</dd>
        </Well>
        <Well className="border-brand-line bg-brand-soft px-3 py-2.5">
          <dt className="label-xs text-brand-text uppercase tracking-[0.06em]">Then</dt>
          <dd className="mt-0.5 text-[12.5px] leading-[18px] text-ink">{rule.then}</dd>
        </Well>
      </dl>
    </Card>
  )
}

function RuleBuilder() {
  const [text, setText] = useState("")
  const submit = (event: FormEvent) => {
    event.preventDefault()
    const value = text.trim()
    if (!value) return
    toast("Scout is drafting your rule", { description: `“${value}” will appear as a draft for you to review before it runs.` })
    setText("")
  }
  return (
    <form
      onSubmit={submit}
      className="flex items-center gap-3 rounded-lg border border-brand-line bg-surface py-2.5 pr-2.5 pl-4 shadow-xs focus-within:border-brand"
    >
      <Spark size={24} />
      <label htmlFor="rule-builder" className="sr-only">
        Describe a rule in plain English
      </label>
      <input
        id="rule-builder"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={ruleExample}
        className="min-w-0 flex-1 bg-transparent text-[14px] text-ink caret-brand outline-none placeholder:text-ink-3 focus-visible:outline-none"
      />
      <Button type="submit" size="sm" variant="ink" disabled={!text.trim()}>
        Build rule
      </Button>
    </form>
  )
}

export default function AutomationsPage() {
  const [rules, setRules] = useState<Rule[]>(() => seedRules.map((r) => ({ ...r })))
  const [suggestions, setSuggestions] = useState<Suggestion[]>(() => [...ruleSuggestions])
  const activeCount = rules.filter((r) => r.active).length

  const toggle = (id: string, active: boolean) => {
    const rule = rules.find((r) => r.id === id)
    if (!rule) return
    const setActive = (value: boolean) => setRules((list) => list.map((r) => (r.id === id ? { ...r, active: value, draft: value ? false : r.draft } : r)))
    setActive(active)
    toast.success(active ? `“${rule.name}” is on` : `“${rule.name}” is paused`, {
      description: active ? "It runs on new events from now on." : "Nothing runs until you turn it back on.",
      action: { label: "Undo", onClick: () => setRules((list) => list.map((r) => (r.id === id ? rule : r))) },
    })
  }

  const create = (s: Suggestion) => {
    const rule = toRule(s)
    setRules((list) => [rule, ...list])
    setSuggestions((list) => list.filter((x) => x.id !== s.id))
    toast.success("Rule added as a draft", {
      description: "It stays off until you turn it on.",
      action: {
        label: "Undo",
        onClick: () => {
          setRules((list) => list.filter((r) => r.id !== rule.id))
          setSuggestions((list) => (list.some((x) => x.id === s.id) ? list : restoreOrder([...list, s])))
        },
      },
    })
  }

  const dismiss = (s: Suggestion) => {
    setSuggestions((list) => list.filter((x) => x.id !== s.id))
    toast("Suggestion dismissed", {
      description: "Scout won’t suggest it again this month.",
      action: { label: "Undo", onClick: () => setSuggestions((list) => restoreOrder([...list, s])) },
    })
  }

  return (
    <Page className="gap-[18px]">
      <PageHeader
        title="Automations"
        description={
          <>
            <b className="font-bold text-ink">{activeCount} rules</b> running. Describe a rule in plain English and Scout builds it, or start from a suggestion.
          </>
        }
        actions={
          <Button variant="secondary" onClick={() => document.getElementById("rule-builder")?.focus()}>
            <Plus aria-hidden />
            New rule
          </Button>
        }
      />

      <RuleBuilder />

      <div className="grid items-start gap-[18px] xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <section aria-label="Rules" className="flex flex-col gap-3">
          {rules.map((rule) => (
            <RuleCard key={rule.id} rule={rule} onToggle={(active) => toggle(rule.id, active)} />
          ))}
        </section>

        <aside className="flex flex-col gap-4">
          <ScoutCard title="Scout noticed you repeat these" bodyClassName="px-4 pt-1 pb-3">
            {suggestions.length === 0 ? (
              <EmptyState title="All caught up" description="Scout will suggest new rules as it spots repeated work." className="py-6" />
            ) : (
              <ul>
                {suggestions.map((s) => (
                  <li key={s.id} className="border-b border-line py-3.5 last:border-b-0">
                    <p className="text-[13px] leading-5 font-semibold text-ink">{s.title}</p>
                    <p className="mt-1 text-[12px] leading-[18px] text-ink-2">{s.why}</p>
                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[12px] font-semibold text-green">{s.estimate}</span>
                      <div className="flex gap-1.5">
                        <Button size="sm" variant="ghost" onClick={() => dismiss(s)}>
                          Dismiss
                        </Button>
                        <Button size="sm" onClick={() => create(s)}>
                          Create rule
                        </Button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <p className="pt-2 text-[11.5px] text-ink-3">Sources: your manual actions over the last 30 days</p>
          </ScoutCard>

          <Card className="px-[18px] py-4">
            <h2>This month</h2>
            <dl className="mt-3 grid grid-cols-2 gap-3">
              {automationMonth.map(([value, label]) => (
                <div key={label} className="flex flex-col-reverse">
                  <dt className="text-[11.5px] leading-4 text-ink-3">{label}</dt>
                  <dd className="num text-[22px] leading-7 font-bold tracking-[-0.02em] text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          </Card>
        </aside>
      </div>
    </Page>
  )
}

/** Keep suggestions in their original order after an undo. */
function restoreOrder(list: Suggestion[]): Suggestion[] {
  const order = ruleSuggestions.map((s) => s.id)
  return [...list].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))
}
