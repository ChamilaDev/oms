import { Sparkles } from "lucide-react"
import { exceptionAlternatives } from "@/data/mock-data"
import { usd } from "@/lib/format"
import { Button } from "@/components/ui/button"
import { Card, Well } from "@/components/common/Card"
import { StatusTag } from "@/components/common/StatusTag"
import { RecommendationCard, type Resolution } from "@/components/scout/RecommendationCard"
import { ExceptionRef } from "@/features/exceptions/ExceptionQueue"
import type { ExceptionItem } from "@/features/exceptions/use-exception-queue"

type ExceptionDetailProps = {
  item: ExceptionItem
  /** Apply the recommendation or one of the alternatives (text = what was done). */
  onResolve: (text: string) => void
  onResolveSimilar: () => void
}

export function ExceptionDetail({ item, onResolve, onResolveSimilar }: ExceptionDetailProps) {
  const handle = (r: Resolution) => {
    if (r.kind === "dismiss") onResolve("Dismissed")
    else if (r.kind === "similar") onResolveSimilar()
    else onResolve(r.text)
  }

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Card className="px-[22px] py-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <StatusTag label={item.severity.label} tone={item.severity.tone} />
            <StatusTag label={item.category} tone="outline" />
            <span className="text-[11.5px] text-ink-3">Flagged {item.age} ago</span>
          </div>
          <p className="text-[12.5px]">
            <ExceptionRef value={item.ref} className="font-semibold text-ink" />
            <span className="text-ink-3"> · {usd(item.amount)}</span>
          </p>
        </div>
        <h2 className="mt-3 text-[20px] leading-7">{item.title}</h2>
        <p className="mt-1.5 text-ink-2">{item.summary}</p>
        <h3 className="mt-[18px] text-[11px] font-bold tracking-[0.06em] text-ink-3 uppercase">Signals Scout used</h3>
        <ul className="mt-2.5 flex flex-col gap-2">
          {item.signals.map((s) => (
            <li key={s} className="flex items-start gap-2.5 text-[12.5px] leading-[18px] text-ink">
              <Sparkles aria-hidden className="mt-0.5 size-3.5 shrink-0 text-brand-text" strokeWidth={1.8} />
              {s}
            </li>
          ))}
        </ul>
      </Card>

      <RecommendationCard
        key={item.id}
        recommendation={item.recommendation}
        why={item.why}
        confidence={item.confidence}
        similar={item.similar}
        impact={item.impact}
        similarLabel={`Resolve all similar (${item.similar})`}
        onApplySimilar={onResolveSimilar}
        onResolve={handle}
      />

      <Card className="px-[18px] py-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-[13px] font-semibold text-ink">Other options</h3>
          <span className="text-[11.5px] text-ink-3">Scout’s ranking</span>
        </div>
        <ul className="mt-3 flex flex-col gap-2">
          {exceptionAlternatives.map((alt) => (
            <li key={alt.text}>
              <Well className="flex flex-wrap items-center gap-x-2.5 gap-y-1 px-3 py-2.5">
                <span className="min-w-0 flex-1 basis-48 text-[12.5px] text-ink">{alt.text}</span>
                <span className="text-[11.5px] text-ink-3">{alt.meta}</span>
                <Button size="sm" variant="secondary" onClick={() => onResolve(alt.text)}>
                  Use
                </Button>
              </Well>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}
