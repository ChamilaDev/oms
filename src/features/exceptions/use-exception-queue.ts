// Local state for the Exceptions screen. Each resolution is a record that can be undone on its own,
// so counts and the queue are always derived: base mock numbers minus what is currently resolved.
import { useCallback, useMemo, useState } from "react"
import { exceptionCounts, exceptionKpis, exceptions, type ExceptionCategory } from "@/data/mock-data"

export type ExceptionItem = (typeof exceptions)[number]
export type CategoryFilter = "All" | ExceptionCategory

export const categories = (Object.keys(exceptionCounts) as CategoryFilter[]).filter((c): c is ExceptionCategory => c !== "All")

type ResolutionRecord = {
  key: number
  /** Queue items this resolution took off the list. */
  ids: string[]
  /** Exceptions resolved per category, including similar ones that aren't loaded in the demo. */
  byCategory: Partial<Record<ExceptionCategory, number>>
}

export function useExceptionQueue() {
  const [records, setRecords] = useState<ResolutionRecord[]>([])

  const resolvedIds = useMemo(() => new Set(records.flatMap((r) => r.ids)), [records])
  const open = useMemo(() => exceptions.filter((x) => !resolvedIds.has(x.id)), [resolvedIds])

  const counts = useMemo(() => {
    const byCategory = {} as Record<ExceptionCategory, number>
    for (const c of categories) {
      const resolved = records.reduce((sum, r) => sum + (r.byCategory[c] ?? 0), 0)
      const loaded = open.filter((x) => x.category === c).length
      // Never show fewer than the items still visible in the queue.
      byCategory[c] = Math.max(exceptionCounts[c] - resolved, loaded, 0)
    }
    const all = categories.reduce((sum, c) => sum + byCategory[c], 0)
    return { ...byCategory, All: all } as Record<CategoryFilter, number>
  }, [records, open])

  const waiting = useMemo(() => {
    const resolvedValue = exceptions.filter((x) => resolvedIds.has(x.id)).reduce((sum, x) => sum + x.amount, 0)
    return Math.max(exceptionKpis.waiting - resolvedValue, 0)
  }, [resolvedIds])

  /** Resolve queue items (plus `extra` similar cases per item's category). Returns an undo function. */
  const resolve = useCallback((items: ExceptionItem[], extra = 0) => {
    const key = Date.now() + Math.random()
    const byCategory: ResolutionRecord["byCategory"] = {}
    for (const x of items) byCategory[x.category] = (byCategory[x.category] ?? 0) + 1
    if (extra && items[0]) byCategory[items[0].category] = (byCategory[items[0].category] ?? 0) + extra
    setRecords((prev) => [...prev, { key, ids: items.map((x) => x.id), byCategory }])
    return () => setRecords((prev) => prev.filter((r) => r.key !== key))
  }, [])

  return { open, counts, waiting, resolve }
}
