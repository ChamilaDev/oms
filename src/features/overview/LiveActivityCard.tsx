import { liveActivity } from "@/data/mock-data"
import { asTone } from "@/lib/series"
import { Card, CardBody, CardHeader } from "@/components/common/Card"
import { Feed, FeedItem } from "@/components/common/FeedItem"
import { StatusTag } from "@/components/common/StatusTag"

export function LiveActivityCard() {
  return (
    <Card>
      <CardHeader title="Live activity" description="Team and automations" actions={<StatusTag label="Live" tone="green" />} />
      <CardBody>
        <Feed aria-label="Live activity">
          {liveActivity.map((a) => (
            <FeedItem key={a.text} icon={a.icon} tone={asTone(a.tone)} text={a.text} meta={a.meta} />
          ))}
        </Feed>
      </CardBody>
    </Card>
  )
}
