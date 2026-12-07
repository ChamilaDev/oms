// /scout — reference/Scout.dc.html. Plays the scripted DFW conversation, or the question passed as ?q= from the Ask Scout palette.
import { useCallback, useEffect, useRef, useState } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { Check, History, Lock, Plus } from "lucide-react"
import { toast } from "sonner"
import { scoutDemo, scoutHistory, scoutPermissions } from "@/data/mock-data"
import { cn } from "@/lib/utils"
import { useMediaQuery } from "@/lib/use-media-query"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Well } from "@/components/common/Card"
import { RichText } from "@/components/common/RichText"
import { ChatComposer, SuggestionChips, ThinkingStep, UserBubble } from "@/components/scout/ScoutChat"
import { ConfirmActionCard } from "@/components/scout/ConfirmActionCard"
import { Spark } from "@/components/scout/Spark"
import { answerable, demoHistoryTitle, replyFor, stepFor, type ReplyKind } from "./scout-script"
import { CompareAnswer, DelayEmailAnswer, DemoAnswer, FallbackAnswer, LateOrdersAnswer } from "./ScoutReplies"

type Message =
  | { id: number; kind: "user"; text: string }
  | { id: number; kind: "thinking"; step?: string }
  | { id: number; kind: "reply"; reply: ReplyKind; question: string }

const THINK_MS = 1100

// ───────── History + permissions ─────────

function HistoryNav({ active, onPick, onNew }: { active: string | null; onPick: (q: string) => void; onNew: () => void }) {
  const item = (title: string) => {
    const current = active === title
    return (
      <li key={title}>
        <button
          type="button"
          onClick={() => onPick(title)}
          aria-current={current ? "page" : undefined}
          className={cn(
            "flex h-9 w-full cursor-pointer items-center rounded-[10px] px-2.5 text-left text-[13px]",
            current ? "bg-brand-soft font-semibold text-ink" : "text-ink-2 hover:bg-hover hover:text-ink",
          )}
        >
          <span className="truncate">{title}</span>
        </button>
      </li>
    )
  }
  return (
    <nav aria-label="Conversations" className="flex flex-col gap-1">
      <Button className="mb-3 justify-start" onClick={onNew}>
        <Plus aria-hidden />
        New conversation
      </Button>
      <h2 className="label-xs px-2.5 py-1.5 uppercase tracking-[0.06em]">Today</h2>
      <ul className="flex flex-col gap-0.5">{scoutHistory.today.map(item)}</ul>
      <h2 className="label-xs px-2.5 pt-3.5 pb-1.5 uppercase tracking-[0.06em]">This week</h2>
      <ul className="flex flex-col gap-0.5">{scoutHistory.week.map(item)}</ul>
    </nav>
  )
}

function Permissions() {
  return (
    <Well className="p-3.5">
      <h2 className="text-[13px] font-semibold text-ink">What Scout can do</h2>
      <ul className="mt-2.5 flex flex-col gap-[7px]">
        {scoutPermissions.map((p) => (
          <li key={p.text} className={cn("flex items-start gap-2 text-[12px] leading-4", p.ok ? "text-ink-2" : "text-ink-3")}>
            {p.ok ? (
              <Check aria-label="Allowed" className="mt-px size-3.5 shrink-0 text-green" strokeWidth={2.2} />
            ) : (
              <Lock aria-label="Needs approval" className="mt-px size-3.5 shrink-0 text-amber" strokeWidth={2} />
            )}
            {p.text}
          </li>
        ))}
      </ul>
      <Link to="/settings/channels#scout-autonomy" className="mt-2.5 inline-block text-[12px] font-bold text-brand-text hover:underline">
        Permissions
      </Link>
    </Well>
  )
}

// ───────── Conversation ─────────

function Conversation({ initial }: { initial: string | null }) {
  const navigate = useNavigate()
  const [messages, setMessages] = useState<Message[]>([])
  const nextId = useRef(0)
  const timers = useRef(new Set<number>())
  const endRef = useRef<HTMLDivElement>(null)
  const busy = messages.some((m) => m.kind === "thinking")

  const later = useCallback((fn: () => void, ms: number) => {
    const t = window.setTimeout(() => {
      timers.current.delete(t)
      fn()
    }, ms)
    timers.current.add(t)
  }, [])

  const send = useCallback(
    (text: string) => {
      const reply = replyFor(text)
      const userId = ++nextId.current
      const thinkId = ++nextId.current
      setMessages((list) => [...list, { id: userId, kind: "user", text }, { id: thinkId, kind: "thinking", step: stepFor[reply] }])
      later(() => {
        setMessages((list) => list.map((m) => (m.id === thinkId ? { id: thinkId, kind: "reply", reply, question: text } : m)))
      }, THINK_MS)
    },
    [later],
  )

  // Start the conversation once; StrictMode's second run gets a clean slate.
  useEffect(() => {
    const pending = timers.current
    if (initial) later(() => send(initial), 250)
    return () => {
      pending.forEach((t) => window.clearTimeout(t))
      pending.clear()
      setMessages([])
    }
  }, [initial, later, send])

  // Keep the newest message in view.
  useEffect(() => {
    if (messages.length === 0) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    endRef.current?.scrollIntoView({ block: "end", behavior: reduce ? "auto" : "smooth" })
  }, [messages])

  const asked = new Set(messages.filter((m) => m.kind === "user").map((m) => m.text))
  const openSuggestions = scoutDemo.suggestions.filter((s) => !asked.has(s))
  const remaining = answerable.filter((q) => !asked.has(q))

  const renderReply = (m: Extract<Message, { kind: "reply" }>) => {
    switch (m.reply) {
      case "demo":
        return <DemoAnswer onSend={send} />
      case "late":
        return <LateOrdersAnswer />
      case "compare":
        return <CompareAnswer />
      case "delay-email":
        return <DelayEmailAnswer />
      case "fallback":
        return <FallbackAnswer question={m.question} suggestions={remaining} onSend={send} />
      case "confirm":
        return (
          <div className="flex items-start gap-3">
            <Spark size={32} label="Scout" />
            <div className="flex min-w-0 flex-1 flex-col gap-3">
              <ThinkingStep>{stepFor.confirm}</ThinkingStep>
              <ConfirmActionCard
                text={<RichText text={scoutDemo.confirm.text.replace("Mon, Dec 7", "**Mon, Dec 7**")} />}
                facts={scoutDemo.confirm.facts.map(([label, value]) => ({ label, value, tone: label === "On-time" ? "green" : undefined }))}
                successMessage="FedEx Home Delivery set for ~128 Texas orders"
                editLabel="Make it a rule"
                onEdit={() =>
                  toast("A rule already covers this", {
                    description: "“Switch carrier when a delay is predicted” is paused in Automations. Turn it on to do this every time.",
                    action: { label: "Open", onClick: () => navigate("/automations") },
                  })
                }
              />
            </div>
          </div>
        )
    }
  }

  return (
    <section aria-label="Conversation with Scout" className="relative flex min-w-0 flex-1 flex-col bg-bg">
      <div aria-live="polite" className="mx-auto flex w-full max-w-[920px] flex-1 flex-col gap-[22px] px-4 pt-7 pb-10 sm:px-8 lg:px-12">
        {messages.length === 0 && !initial && (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 py-16 text-center">
            <Spark size={32} />
            <div>
              <h2 className="text-[18px] leading-7">What can Scout look into?</h2>
              <p className="mt-1 text-ink-2">Ask about orders, stock, carriers, or tell Scout what to change. It always asks before acting.</p>
            </div>
            <SuggestionChips suggestions={answerable} onPick={send} className="justify-center" />
          </div>
        )}
        {messages.map((m) =>
          m.kind === "user" ? (
            <UserBubble key={m.id}>{m.text}</UserBubble>
          ) : m.kind === "thinking" ? (
            <div key={m.id} className="flex items-start gap-3" role="status">
              <Spark size={32} label="Scout" />
              <div className="mt-2 flex flex-col gap-2">
                {m.step && <ThinkingStep>{m.step.replace(/ · \d+s$/, "…")}</ThinkingStep>}
                <span className="inline-flex w-fit items-center gap-1 rounded-full border border-line bg-surface px-3 py-2.5">
                  <span className="sr-only">Scout is thinking</span>
                  {[0, 150, 300].map((delay) => (
                    <i key={delay} aria-hidden className="size-1.5 animate-bounce rounded-full bg-ink-3 motion-reduce:animate-none" style={{ animationDelay: `${delay}ms` }} />
                  ))}
                </span>
              </div>
            </div>
          ) : (
            <div key={m.id}>{renderReply(m)}</div>
          ),
        )}
        <div ref={endRef} className="scroll-mb-48" />
      </div>

      <div className="sticky bottom-0 z-10 border-t border-line bg-bg/95 px-4 pt-3 pb-4 backdrop-blur-sm sm:px-8 lg:px-12">
        <ChatComposer
          className="mx-auto max-w-[824px]"
          onSend={send}
          disabled={busy}
          suggestions={messages.length > 0 ? openSuggestions : []}
        />
      </div>
    </section>
  )
}

// ───────── Page ─────────

export default function ScoutPage() {
  const [params, setParams] = useSearchParams()
  const isDesktop = useMediaQuery("(min-width: 1024px)")
  const [historyOpen, setHistoryOpen] = useState(false)

  // No ?q → the DFW demo. ?q=… → that question. ?q= (empty) → a new, empty conversation.
  const q = params.get("q")
  const initial = q === null ? scoutDemo.question : q.trim() || null
  const activeTitle = initial && replyFor(initial) === "demo" ? demoHistoryTitle : initial

  const pick = (question: string) => {
    setParams({ q: question })
    setHistoryOpen(false)
  }
  const startNew = () => {
    setParams({ q: "" })
    setHistoryOpen(false)
  }

  const sidebar = (
    <>
      <HistoryNav active={activeTitle} onPick={pick} onNew={startNew} />
      <div className="min-h-6 flex-1" />
      <Permissions />
    </>
  )

  return (
    <div className="flex min-w-0 flex-1">
      {isDesktop ? (
        <aside className="sticky top-16 flex h-[calc(100dvh-64px)] w-[270px] shrink-0 flex-col overflow-y-auto border-r border-line bg-surface px-3 py-4">
          {sidebar}
        </aside>
      ) : (
        <Sheet open={historyOpen} onOpenChange={setHistoryOpen}>
          <SheetContent side="left" className="w-[300px] gap-0 p-0">
            <SheetHeader className="border-b border-line">
              <SheetTitle>Scout</SheetTitle>
              <SheetDescription>Conversations and what Scout is allowed to do</SheetDescription>
            </SheetHeader>
            <div className="flex flex-1 flex-col overflow-y-auto px-3 py-4">{sidebar}</div>
          </SheetContent>
        </Sheet>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {!isDesktop && (
          <div className="flex items-center justify-between gap-2 border-b border-line bg-surface px-4 py-2">
            <Button size="sm" variant="secondary" onClick={() => setHistoryOpen(true)}>
              <History aria-hidden />
              Conversations
            </Button>
            <Button size="sm" variant="ghost" onClick={startNew}>
              <Plus aria-hidden />
              New
            </Button>
          </div>
        )}
        <Conversation key={q ?? "demo"} initial={initial} />
      </div>
    </div>
  )
}
