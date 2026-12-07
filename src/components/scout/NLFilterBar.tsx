import { useId, useState, type FormEvent } from "react"
import { CornerDownLeft } from "lucide-react"
import { cn } from "@/lib/utils"
import { parseFilterSentence } from "@/lib/nl-filter"
import { Button } from "@/components/ui/button"
import { FilterChip } from "@/components/common/FilterChip"
import { Spark } from "@/components/scout/Spark"

type NLFilterBarProps = {
  /** Sentence to start with (the Orders screen passes nlFilterDemo.query). */
  initialQuery?: string
  /** Chips for the initial sentence; parsed from it when left out. */
  initialChips?: string[]
  placeholder?: string
  /** Called with the chips when the user presses Apply. */
  onApply?: (chips: string[]) => void
  className?: string
}

/**
 * Orange-edged bar: type a sentence, press Enter, Scout turns it into removable filter chips, then Apply.
 * Parsing is scripted (src/lib/nl-filter.ts). Nothing filters until Apply.
 */
export function NLFilterBar({
  initialQuery = "",
  initialChips,
  placeholder = "Describe the orders you want, e.g. “TikTok orders on hold at LAX-1”",
  onApply,
  className,
}: NLFilterBarProps) {
  const inputId = useId()
  const [query, setQuery] = useState(initialQuery)
  const [chips, setChips] = useState<string[]>(() => initialChips ?? parseFilterSentence(initialQuery))
  const [parsedQuery, setParsedQuery] = useState(initialQuery)

  const parse = (event: FormEvent) => {
    event.preventDefault()
    setChips(parseFilterSentence(query))
    setParsedQuery(query)
  }

  const stale = query.trim() !== parsedQuery.trim()

  return (
    <form
      role="search"
      onSubmit={parse}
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
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        className="h-9 min-w-[12rem] flex-1 bg-transparent text-[14px] text-ink caret-brand outline-none placeholder:text-ink-3 focus-visible:outline-none"
      />
      {stale && query.trim() && (
        <Button type="submit" size="sm" variant="ghost" className="text-ink-3">
          <CornerDownLeft aria-hidden />
          Parse
        </Button>
      )}
      {chips.length > 0 && (
        <ul aria-label="Filters Scout found" className="flex flex-wrap items-center gap-1.5">
          {chips.map((chip) => (
            <li key={chip}>
              <FilterChip size="sm" onRemove={() => setChips((c) => c.filter((x) => x !== chip))} removeLabel={`Remove ${chip}`}>
                {chip}
              </FilterChip>
            </li>
          ))}
        </ul>
      )}
      <Button type="button" size="sm" variant="ink" disabled={chips.length === 0} onClick={() => onApply?.(chips)}>
        Apply
      </Button>
    </form>
  )
}
