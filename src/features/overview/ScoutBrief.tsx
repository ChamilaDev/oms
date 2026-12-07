import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { ArrowRight, RefreshCw } from "lucide-react"
import { toast } from "sonner"
import { scoutBrief } from "@/data/mock-data"
import { Button } from "@/components/ui/button"
import { ScoutCard } from "@/components/scout/ScoutCard"
import { InsightCard } from "@/components/scout/InsightCard"

type Insight = (typeof scoutBrief)[number]

/** "Scout found 4 things that need you today": four insights in one orange-edged card. */
export function ScoutBrief() {
  const navigate = useNavigate()
  const [dismissed, setDismissed] = useState<string[]>([])
  const [updated, setUpdated] = useState("3:38 pm")
  const visible = scoutBrief.filter((i) => !dismissed.includes(i.title))

  const dismiss = (insight: Insight) => {
    setDismissed((d) => [...d, insight.title])
    toast("Insight dismissed", {
      description: insight.title,
      action: { label: "Undo", onClick: () => setDismissed((d) => d.filter((t) => t !== insight.title)) },
    })
  }

  const primary = (insight: Insight) => {
    // Primary actions open the screen where the change is confirmed; none change data from here.
    if (insight.href) navigate(insight.href)
    else toast.success("Message sent to the LAX-1 shift lead", { description: "“TikTok rush: please add 2 packers to the evening shift.”" })
  }

  const secondary = (insight: Insight) => {
    if (insight.secondary === "Dismiss") dismiss(insight)
    else if (insight.href) navigate(insight.href)
  }

  const count = visible.length
  const title =
    count === 0 ? "You’re all caught up" : `Scout found ${count} ${count === 1 ? "thing" : "things"} that need you today`

  return (
    <ScoutCard
      title={title}
      tag={`Updated ${updated}`}
      headerRight={
        <>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setUpdated("3:40 pm")
              toast("Brief refreshed", { description: "Nothing new since 3:38 pm." })
            }}
          >
            <RefreshCw aria-hidden strokeWidth={1.8} />
            Refresh
          </Button>
          <Button size="sm" variant="ghost" asChild>
            <Link to="/exceptions">
              Open exceptions
              <ArrowRight aria-hidden strokeWidth={1.8} />
            </Link>
          </Button>
        </>
      }
      bodyClassName="p-0"
    >
      {count === 0 ? (
        <p className="px-[18px] py-6 text-[13px] text-ink-2">
          Scout will add new items here as orders come in.{" "}
          <button type="button" className="cursor-pointer font-semibold text-brand-text hover:underline" onClick={() => setDismissed([])}>
            Show dismissed
          </button>
        </p>
      ) : (
        // gap-px over a line-coloured background draws the hairlines between cells at every breakpoint.
        <div className="grid grid-cols-1 gap-px bg-line sm:grid-cols-2 xl:grid-cols-4">
          {visible.map((insight) => (
            <InsightCard
              key={insight.title}
              variant="bare"
              className="bg-surface"
              tone={insight.tone}
              tag={insight.tag}
              confidence={insight.confidence}
              title={insight.title}
              text={insight.text}
              primary={insight.primary}
              secondary={insight.secondary}
              onPrimary={() => primary(insight)}
              onSecondary={() => secondary(insight)}
            />
          ))}
        </div>
      )}
    </ScoutCard>
  )
}
