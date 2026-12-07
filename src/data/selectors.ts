// Derived figures. Totals are computed from the rows so the screens can never disagree with the data.
import { channelMix, ordersByHour, orders, pipeline } from "@/data/mock-data"

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0)

/** 1,284 orders · $96,420 */
export const channelTotals = {
  orders: sum(channelMix.map((c) => c.orders)),
  revenue: sum(channelMix.map((c) => c.revenue)),
}

/** 1,284 across the five stages. */
export const pipelineTotal = sum(pipeline.map((p) => p.count))

/** One row per hour for the chart, with the peak flagged. */
export const ordersByHourRows = ordersByHour.labels.map((label, i) => ({
  hour: label,
  today: ordersByHour.today[i],
  lastSunday: ordersByHour.lastSunday[i],
}))
export const ordersByHourTotal = sum(ordersByHour.today)
export const ordersByHourPeak = ordersByHourRows[ordersByHour.callout.index]

/** Newest five orders for the Overview table. */
export const recentOrders = orders.slice(0, 5)

if (import.meta.env.DEV) {
  // Guard the "totals are consistent across screens" rule from mock-data.ts.
  const expected = 1284
  for (const [name, value] of [
    ["channel mix", channelTotals.orders],
    ["pipeline", pipelineTotal],
    ["orders by hour", ordersByHourTotal],
  ] as const) {
    if (value !== expected) console.error(`Mock data drift: ${name} totals ${value}, expected ${expected}`)
  }
  if (channelTotals.revenue !== 96420) console.error(`Mock data drift: channel revenue ${channelTotals.revenue}, expected 96420`)
}
