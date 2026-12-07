// Scout's scripted replies. There is no model: each question maps to an answer built from mock data.
import { scoutDemo } from "@/data/mock-data"

export type ReplyKind = "demo" | "confirm" | "late" | "compare" | "delay-email" | "fallback"

/** The history list says "Why is DFW shipping slower?"; it opens the full demo conversation. */
export const demoHistoryTitle = "Why is DFW shipping slower?"

const normalise = (text: string) => text.toLowerCase().replace(/[’']/g, "'").trim()

export function replyFor(text: string): ReplyKind {
  const q = normalise(text)
  if (q === normalise(scoutDemo.question) || q === normalise(demoHistoryTitle) || (q.includes("dfw") && q.includes("slow"))) return "demo"
  if (q.includes("fedex")) return "confirm"
  if (q.includes("miss") && q.includes("promise")) return "late"
  if (q.includes("compare") && q.includes("dfw")) return "compare"
  if (q.includes("delay email")) return "delay-email"
  return "fallback"
}

/** The "thinking" line shown above each answer. */
export const stepFor: Record<ReplyKind, string | undefined> = {
  demo: scoutDemo.step,
  confirm: "Priced FedEx Home Delivery for tomorrow’s DFW-1 orders to Texas · 2s",
  late: "Checked open orders against promise dates and carrier scans · 2s",
  compare: "Compared 30 days of LAX-1 and DFW-1 fulfillment · 2s",
  "delay-email": "Used your brand voice and the delay template · 2s",
  fallback: undefined,
}

/** Questions Scout can answer in full here, offered when it has no script for one. */
export const answerable = [scoutDemo.question, ...scoutDemo.suggestions]
