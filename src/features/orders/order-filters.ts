// Turns the Orders screen's filters (tab, smart view, selects, Scout's NL chips) into a predicate.
// Everything runs on the 11 mock orders; nothing is fetched.
import { orderDetail, smartViews, type Order } from "@/data/mock-data"
import type { Channel, OrderStatus } from "@/lib/status"

export type OrderTab = "All" | OrderStatus
export type SmartViewId = (typeof smartViews)[number]["id"]
export type SortKey = "newest" | "oldest" | "total" | "risk"

export const sortLabels: Record<SortKey, string> = { newest: "Newest", oldest: "Oldest", total: "Highest total", risk: "Highest Scout risk" }

/** The mock clock: the Scout brief was "Updated 3:38 pm" on Sunday 6 December. */
const NOW_MINUTES = 15 * 60 + 38

/** "Today, 3:36 pm" → minutes since midnight. */
function placedMinutes(time: string): number {
  const m = time.match(/(\d{1,2}):(\d{2})\s*(am|pm)/i)
  if (!m) return NOW_MINUTES
  const hours = (Number(m[1]) % 12) + (m[3].toLowerCase() === "pm" ? 12 : 0)
  return hours * 60 + Number(m[2])
}

export const ageHours = (o: Order) => (NOW_MINUTES - placedMinutes(o.time)) / 60

const chipChannels: Record<string, Channel> = {
  Amazon: "amazon",
  Shopify: "shopify",
  "TikTok Shop": "tiktok",
  Wholesale: "wholesale",
  Retail: "retail",
}

const vipCustomers = new Set(orderDetail.customer.vip ? [orderDetail.customer.name] : [])
const shipped = (o: Order) => o.status === "Shipped" || o.status === "Delivered"
const money = (s: string) => Number(s.replace(/[$,]/g, ""))

/** Does an order pass one of Scout's parsed chips? Chips Scout can't evaluate on this data pass everything. */
export function matchesChip(o: Order, chip: string): boolean {
  const [key, ...rest] = chip.split(": ")
  const value = rest.join(": ")
  if (key === "Channel") return chipChannels[value] === o.channel
  if (key === "Warehouse") return o.warehouse === value
  if (key === "Status") return o.status === value
  if (key === "Customer") return value === "VIP" ? vipCustomers.has(o.customer) : true
  if (key === "Contains") {
    const needle = value.replace(/[“”"]/g, "").toLowerCase()
    return [o.id, o.customer, o.warehouse, o.status].some((field) => field.toLowerCase().includes(needle))
  }

  const total = chip.match(/^Total ([<>]) \$([\d,]+)$/)
  if (total) return total[1] === ">" ? o.total > money(total[2]) : o.total < money(total[2])

  const unshipped = chip.match(/^Unshipped > (\d+)h$/)
  if (unshipped) return !shipped(o) && ageHours(o) > Number(unshipped[1])

  if (chip === "Scout risk ≥ 70") return o.risk >= 70
  if (chip === "Likely to ship late") return o.lateRisk
  return true
}

export function matchesTab(o: Order, tab: OrderTab): boolean {
  if (tab === "All") return true
  // Delivered orders live under Shipped (as in the reference).
  if (tab === "Shipped") return shipped(o)
  return o.status === tab
}

export function sortOrders(list: Order[], sort: SortKey, base: Order[]): Order[] {
  const position = (o: Order) => base.findIndex((b) => b.id === o.id)
  const sorted = [...list]
  if (sort === "newest") sorted.sort((a, b) => position(a) - position(b))
  if (sort === "oldest") sorted.sort((a, b) => position(b) - position(a))
  if (sort === "total") sorted.sort((a, b) => b.total - a.total)
  if (sort === "risk") sorted.sort((a, b) => b.risk - a.risk)
  return sorted
}
