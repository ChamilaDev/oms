import { useId, useState, type FormEvent } from "react"
import { Mail, MessageSquare } from "lucide-react"
import { me, orderDetail } from "@/data/mock-data"
import { asTone } from "@/lib/series"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar } from "@/components/common/Avatar"
import { Card, CardBody, CardHeader } from "@/components/common/Card"
import { EmptyState } from "@/components/common/EmptyState"
import { Feed, FeedItem } from "@/components/common/FeedItem"
import { Segmented } from "@/components/common/Segmented"

type Filter = "all" | "notes" | "emails"
type Note = { id: number; text: string; time: string }

const nowLabel = () => new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).toLowerCase()

export function TimelineCard() {
  const inputId = useId()
  const [filter, setFilter] = useState<Filter>("all")
  const [draft, setDraft] = useState("")
  const [notes, setNotes] = useState<Note[]>([])

  const post = (event: FormEvent) => {
    event.preventDefault()
    const text = draft.trim()
    if (!text) return
    setNotes((prev) => [{ id: Date.now(), text, time: nowLabel() }, ...prev])
    setDraft("")
  }

  const noteItems = notes.map((n) => (
    <FeedItem key={`note-${n.id}`} icon="note" tone="brand" text={`**${me.name}** added a note`} meta={n.text} time={n.time} />
  ))

  return (
    <Card>
      <CardHeader
        title="Timeline"
        actions={
          <Segmented<Filter>
            label="Timeline filter"
            size="sm"
            value={filter}
            onChange={setFilter}
            options={[
              { value: "all", label: "All" },
              { value: "notes", label: "Notes" },
              { value: "emails", label: "Emails" },
            ]}
          />
        }
      />
      <CardBody>
        <form onSubmit={post} className="mb-[18px] flex items-center gap-2.5">
          <Avatar initials={me.initials} tone={me.tone} size={24} />
          <label htmlFor={inputId} className="sr-only">
            Add a note for the team
          </label>
          <Input
            id={inputId}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Add a note for the team… use @ to mention"
            autoComplete="off"
          />
          <Button type="submit" variant="secondary" size="sm" disabled={!draft.trim()}>
            Post
          </Button>
        </form>

        {filter === "all" && (
          <Feed aria-label="Order timeline">
            {noteItems}
            {orderDetail.timeline.map((e) => (
              <FeedItem key={e.text} icon={e.icon} tone={asTone(e.tone)} text={e.text} meta={e.meta} time={e.time} />
            ))}
          </Feed>
        )}
        {filter === "notes" &&
          (notes.length ? (
            <Feed aria-label="Notes">{noteItems}</Feed>
          ) : (
            <EmptyState
              className="py-8"
              icon={<MessageSquare strokeWidth={1.8} />}
              title="No notes yet"
              description="Notes you post here are only visible to your team."
            />
          ))}
        {filter === "emails" && (
          <EmptyState
            className="py-8"
            icon={<Mail strokeWidth={1.8} />}
            title="No emails for this order"
            description="Order confirmation went through Shopify. Scout can draft an update from the summary panel."
          />
        )}
      </CardBody>
    </Card>
  )
}
