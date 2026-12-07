// Stand-in for screens that are not built yet. Shows the route's title and its reference design,
// and lets you try the DetailPanel. /scout also shows the question passed from the ⌘K palette.
import { useState } from "react"
import { Link, useLocation, useSearchParams } from "react-router-dom"
import { ArrowRight, Construction, PanelRightOpen } from "lucide-react"
import { routeMeta } from "@/lib/nav"
import { orderDetail } from "@/data/mock-data"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/common/Card"
import { EmptyState } from "@/components/common/EmptyState"
import { Mono } from "@/components/common/Mono"
import { StatusTag } from "@/components/common/StatusTag"
import { Feed, FeedItem } from "@/components/common/FeedItem"
import { asTone } from "@/lib/series"
import { Page, PageHeader } from "@/components/layout/PageHeader"
import { DetailPanel } from "@/components/layout/DetailPanel"
import { ChatComposer, UserBubble } from "@/components/scout/ScoutChat"

export default function PlaceholderPage() {
  const { pathname } = useLocation()
  const [params] = useSearchParams()
  const meta = routeMeta(pathname)
  const [panelOpen, setPanelOpen] = useState(false)
  const notFound = !meta.reference
  const question = pathname === "/scout" ? params.get("q") : null

  return (
    <Page>
      <PageHeader
        title={meta.title}
        description={meta.subtitle}
        actions={
          !notFound && (
            <Button variant="secondary" onClick={() => setPanelOpen((o) => !o)} aria-expanded={panelOpen}>
              <PanelRightOpen aria-hidden strokeWidth={1.8} />
              {panelOpen ? "Hide" : "Preview"} detail panel
            </Button>
          )
        }
      />

      <div className="flex items-start gap-5">
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          {question && (
            <Card className="flex flex-col gap-4 p-5">
              <p className="label-xs">Question from the Ask Scout palette</p>
              <UserBubble>{question}</UserBubble>
              <ChatComposer onSend={() => undefined} disabled placeholder="The Scout chat screen is next. Your question is ready above." />
            </Card>
          )}
          <Card>
            {notFound ? (
              <EmptyState
                title="This page doesn’t exist"
                description={<>Nothing lives at <Mono>{pathname}</Mono>.</>}
                action={
                  <Button asChild>
                    <Link to="/">
                      Go to Overview
                      <ArrowRight aria-hidden />
                    </Link>
                  </Button>
                }
              />
            ) : (
              <EmptyState
                icon={<Construction strokeWidth={1.8} />}
                title={`${meta.title} is next`}
                description={
                  <>
                    This screen will be built from <Mono>reference/{meta.reference}</Mono>. The shell, rail, top bar and ⌘K palette
                    already work.
                  </>
                }
                action={
                  <Button variant="secondary" asChild>
                    <Link to="/kit">Open the component kit</Link>
                  </Button>
                }
              />
            )}
          </Card>
        </div>

        <DetailPanel
          open={panelOpen}
          onOpenChange={setPanelOpen}
          title={<span className="inline-flex items-center gap-2">Order <Mono>{orderDetail.id}</Mono></span>}
          description="DetailPanel: inline on desktop, a Sheet below 1024px"
          footer={
            <>
              <Button size="sm">Mark as packed</Button>
              <Button size="sm" variant="ghost" onClick={() => setPanelOpen(false)}>
                Close
              </Button>
            </>
          }
        >
          <div className="flex flex-wrap gap-2">
            <StatusTag label="Paid" />
            <StatusTag label="Picking" />
          </div>
          <Feed className="mt-4">
            {orderDetail.timeline.map((t) => (
              <FeedItem key={t.text} icon={t.icon} tone={asTone(t.tone)} text={t.text} time={t.time} />
            ))}
          </Feed>
        </DetailPanel>
      </div>
    </Page>
  )
}
