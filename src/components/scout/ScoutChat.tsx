import { useId, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react"
import { ArrowUp, Copy, Paperclip, RefreshCw, ScanSearch, Warehouse } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { FilterChip } from "@/components/common/FilterChip"
import { Spark } from "@/components/scout/Spark"

/** Charcoal bubble on the right. */
export function UserBubble({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex justify-end", className)}>
      <p className="max-w-[70%] rounded-[16px_16px_4px_16px] bg-ink px-[15px] py-[11px] text-[13.5px] leading-5 text-surface">
        <span className="sr-only">You: </span>
        {children}
      </p>
    </div>
  )
}

/** "Looked at 4,212 DFW-1 orders, staffing and carrier scans · 3s" */
export function ThinkingStep({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-center gap-1.5 text-[11.5px] leading-4 text-ink-3">
      <ScanSearch aria-hidden className="size-3.5 shrink-0" strokeWidth={1.8} />
      {children}
    </p>
  )
}

/** Copy / regenerate + "Sources: …". Shown under every Scout answer that makes a claim. */
export function SourcesLine({ sources, onRegenerate }: { sources: string; onRegenerate?: () => void }) {
  return (
    <div className="flex flex-wrap items-center gap-0.5 text-ink-3">
      <Button
        size="icon-xs"
        variant="ghost"
        aria-label="Copy answer"
        onClick={() => toast("Copied to clipboard")}
      >
        <Copy strokeWidth={1.8} />
      </Button>
      <Button size="icon-xs" variant="ghost" aria-label="Regenerate answer" onClick={onRegenerate ?? (() => toast("Scout is regenerating the answer"))}>
        <RefreshCw strokeWidth={1.8} />
      </Button>
      <span className="ml-1.5 text-[11.5px] leading-4">Sources: {sources}</span>
    </div>
  )
}

/** Scout's follow-up suggestions as ai chips. */
export function SuggestionChips({
  suggestions,
  onPick,
  className,
}: {
  suggestions: string[]
  onPick: (suggestion: string) => void
  className?: string
}) {
  return (
    <ul aria-label="Suggested questions" className={cn("flex flex-wrap gap-2", className)}>
      {suggestions.map((s) => (
        <li key={s}>
          <FilterChip variant="ai" onClick={() => onPick(s)}>
            {s}
          </FilterChip>
        </li>
      ))}
    </ul>
  )
}

type ScoutMessageProps = {
  /** Thinking step line above the answer. */
  step?: ReactNode
  children: ReactNode
  /** Action buttons under the answer. */
  actions?: ReactNode
  sources?: string
  suggestions?: string[]
  onSuggestion?: (suggestion: string) => void
  className?: string
}

/** 32px Spark avatar + a column: thinking step, answer (14.5/23), actions, sources line, suggestion chips. */
export function ScoutMessage({ step, children, actions, sources, suggestions, onSuggestion, className }: ScoutMessageProps) {
  return (
    <div className={cn("flex items-start gap-3", className)}>
      <Spark size={32} label="Scout" />
      <div className="flex min-w-0 flex-1 flex-col gap-3.5">
        {step && <ThinkingStep>{step}</ThinkingStep>}
        <div className="flex flex-col gap-2.5 text-[14.5px] leading-[23px] text-ink">{children}</div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        {sources && <SourcesLine sources={sources} />}
        {suggestions && suggestions.length > 0 && onSuggestion && <SuggestionChips suggestions={suggestions} onPick={onSuggestion} />}
      </div>
    </div>
  )
}

/** Three bouncing dots while a canned reply is "written". */
export function TypingIndicator() {
  return (
    <div className="flex items-start gap-3" role="status">
      <Spark size={32} label="Scout" />
      <span className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-line bg-surface px-3 py-2.5">
        <span className="sr-only">Scout is typing</span>
        {[0, 150, 300].map((delay) => (
          <i
            key={delay}
            aria-hidden
            className="size-1.5 animate-bounce rounded-full bg-ink-3 motion-reduce:animate-none"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
      </span>
    </div>
  )
}

type ChatComposerProps = {
  onSend: (text: string) => void
  /** Context chips ("DFW-1"), removable. */
  context?: string[]
  onRemoveContext?: (chip: string) => void
  suggestions?: string[]
  placeholder?: string
  disabled?: boolean
  className?: string
}

/** Floating composer (shadow-pop): suggestion chips above, textarea, attach, context chip, orange send. Enter sends. */
export function ChatComposer({
  onSend,
  context = [],
  onRemoveContext,
  suggestions = [],
  placeholder = "Ask about orders, stock, carriers, or tell Scout what to change…",
  disabled,
  className,
}: ChatComposerProps) {
  const id = useId()
  const [text, setText] = useState("")

  const send = (value: string) => {
    const trimmed = value.trim()
    if (!trimmed || disabled) return
    onSend(trimmed)
    setText("")
  }
  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    send(text)
  }
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      send(text)
    }
  }

  return (
    <div className={cn("flex flex-col gap-2.5", className)}>
      {suggestions.length > 0 && <SuggestionChips suggestions={suggestions} onPick={send} />}
      <form
        onSubmit={onSubmit}
        className="rounded-lg border border-line bg-surface py-3 pr-3 pl-4 shadow-pop focus-within:border-brand-line"
      >
        <label htmlFor={id} className="sr-only">
          Message Scout
        </label>
        <textarea
          id={id}
          rows={1}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          className="field-sizing-content max-h-40 min-h-6 w-full resize-none bg-transparent text-[14px] leading-[22px] text-ink caret-brand outline-none placeholder:text-ink-3 focus-visible:outline-none"
        />
        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <Button type="button" variant="secondary" size="icon-sm" aria-label="Attach a file" onClick={() => toast("Attachments arrive with the real backend")}>
              <Paperclip strokeWidth={1.8} />
            </Button>
            {context.map((chip) => (
              <FilterChip
                key={chip}
                icon={<Warehouse aria-hidden strokeWidth={1.8} />}
                onRemove={() => onRemoveContext?.(chip)}
                removeLabel={`Remove ${chip} from context`}
              >
                <span className="mono">{chip}</span>
              </FilterChip>
            ))}
          </div>
          <Button type="submit" size="icon" aria-label="Send" disabled={disabled || !text.trim()}>
            <ArrowUp strokeWidth={2.2} />
          </Button>
        </div>
      </form>
    </div>
  )
}
