import { useId, useState, type FormEvent } from "react"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"
import { parseFilterSentence } from "@/lib/nl-filter"
import { Button } from "@/components/ui/button"
import { FilterChip } from "@/components/common/FilterChip"
import { Spark } from "@/components/scout/Spark"

type NLFilterBarProps = {
  /** Sentence to start with. */
  initialQuery?: string
  /** Chips for the initial sentence; parsed from it when left out. */
  initialChips?: string[]
  /** A sample sentence shown as a clickable "Try" suggestion while the bar is empty. */
  demoQuery?: string
  placeholder?: string
  /** Called every time the chips change (typing, removing a chip, picking the demo, clearing). */
  onChipsChange?: (chips: string[]) => void
  /** Called with the chips when the user presses Apply or Enter. */
  onApply?: (chips: string[]) => void
  className?: string
}

/**
 * Orange-edged bar: type a sentence and Scout turns it into removable filter chips as you type.
 * Parsing is scripted (src/lib/nl-filter.ts), no model call.
 */
export function NLFilterBar({
  initialQuery = "",
  initialChips,
  demoQuery,
  placeholder = "Describe the orders you want, e.g. “TikTok orders on hold at LAX-1”",
  onChipsChange,
  onApply,
  className,
}: NLFilterBarProps) {
  const inputId = useId()
  const [query, setQuery] = useState(initialQuery)
  const [chips, setChips] = useState<string[]>(() => initialChips ?? parseFilterSentence(initialQuery))

  const commit = (next: string[]) => {
    setChips(next)
    onChipsChange?.(next)
  }

  const updateQuery = (next: string) => {
    setQuery(next)
    commit(parseFilterSentence(next))
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (chips.length) onApply?.(chips)
  }

  const showDemo = Boolean(demoQuery) && !query.trim()

  return (
    <form
      role="search"
      onSubmit={submit}
      className={cn(
        "flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border border-brand-line bg-surface py-2 pr-2 pl-3.5 shadow-xs",
        className,
      )}
    >
      <Spark size={24} />
      <label htmlFor={inputId} className="sr-only">
        Ask Scout to filter orders
      </label>
      <input
        id={inputId}
        value={query}
        onChange={(e) => updateQuery(e.target.value)}
        placeholder={showDemo ? "Describe the orders you want…" : placeholder}
        autoComplete="off"
        className="h-9 min-w-48 flex-1 bg-transparent text-[14px] text-ink caret-brand outline-none placeholder:text-ink-3 focus-visible:outline-none"
      />
      {showDemo && demoQuery && (
        <button
          type="button"
          onClick={() => updateQuery(demoQuery)}
          className="inline-flex min-w-0 cursor-pointer items-center gap-1.5 rounded-sm px-2 py-1 text-left text-[12.5px] text-ink-3 hover:bg-hover hover:text-ink"
        >
          <span className="font-semibold text-brand-text">Try:</span>
          <span className="truncate">“{demoQuery}”</span>
        </button>
      )}
      {query && (
        <Button type="button" size="icon-sm" variant="ghost" aria-label="Clear sentence" onClick={() => updateQuery("")}>
          <X strokeWidth={1.8} />
        </Button>
      )}
      {chips.length > 0 && (
        <ul aria-label="Filters Scout found" aria-live="polite" className="flex flex-wrap items-center gap-1.5">
          {chips.map((chip) => (
            <li key={chip}>
              <FilterChip size="sm" onRemove={() => commit(chips.filter((x) => x !== chip))} removeLabel={`Remove ${chip}`}>
                {chip}
              </FilterChip>
            </li>
          ))}
        </ul>
      )}
      {onApply && (
        <Button type="submit" size="sm" variant="ink" disabled={chips.length === 0}>
          Apply
        </Button>
      )}
    </form>
  )
}
