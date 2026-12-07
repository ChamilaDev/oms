// Conduit mock data. Copy to src/data/mock-data.ts.
// Fictional workspace: Oakline Home (homeware). Today: Sunday 6 Dec 2026, Cyber Week day 6, 3:40 pm PT. USD.
// Totals are consistent across screens — keep them that way:
//   1,284 orders today = channel mix total = pipeline stages total · revenue $96,420 · AOV $75.09
//   Linen Duvet Cover (LN-DUV-Q-SAG): LAX-1 9 · EWR-2 31 · DFW-1 144 = 184 available · 61/day · 3 days cover
//   23 open exceptions = 11 fraud + 5 address + 3 stock + 2 carrier + 2 payment

import type { AvatarTone, Channel, OrderStatus } from "@/lib/status";

export const me = { name: "Maya Johnson", initials: "MJ", tone: 2 as AvatarTone, role: "Head of Operations", email: "maya@oaklinehome.com" };
export const workspace = { name: "Oakline Home", warehouses: ["LAX-1", "EWR-2", "DFW-1"] as const, channels: 5 };
export type Warehouse = (typeof workspace.warehouses)[number] | "Store";

export const warehouses = [
  { code: "LAX-1", city: "Los Angeles", pickup: "5:00 pm" },
  { code: "EWR-2", city: "Newark", pickup: "5:30 pm" },
  { code: "DFW-1", city: "Dallas", pickup: "4:00 pm" },
];

// ───────── Overview ─────────
export const overviewKpis = [
  { label: "Orders today", value: "1,284", delta: "18%", up: true, hint: "vs last Sunday", icon: "bag" },
  { label: "Revenue", value: "$96,420", delta: "22%", up: true, hint: "vs last Sunday", icon: "dollar" },
  { label: "Average order", value: "$75.09", delta: "3.4%", up: true, hint: "vs 30-day avg", icon: "credit-card" },
  { label: "Time to ship", value: "6.4 h", delta: "1.1 h", up: true, down: true, hint: "faster than last week", icon: "clock" },
  { label: "Shipped on time", value: "97.2%", meter: 97.2, icon: "truck" },
];
export type InsightTone = "red" | "amber" | "green";
export const scoutBrief: { tone: InsightTone; tag: string; confidence: 1 | 2 | 3 | 4; title: string; text: string; primary: string; secondary: string; href?: string }[] = [
  { tone: "red", tag: "Stockout in 3 days", confidence: 4, title: "Linen Duvet Cover, Queen · Sage", text: "142 open orders and selling 61/day. Supplier lead time is 9 days, so reorder now.", primary: "Draft PO · 600 units", secondary: "Details", href: "/inventory" },
  { tone: "amber", tag: "Late-delivery risk", confidence: 3, title: "UPS Ground delays in Texas", text: "46 DFW orders may miss their promise date. FedEx Home gets there a day sooner for $1.20 more each.", primary: "Reroute 46 orders", secondary: "Compare", href: "/shipments" },
  { tone: "red", tag: "Fraud risk", confidence: 3, title: "11 orders held · $4,830", text: "Mismatched billing and shipping, 3 from one IP, new accounts ordering high-value candles in bulk.", primary: "Review 11", secondary: "Why flagged?", href: "/exceptions" },
  { tone: "green", tag: "Opportunity", confidence: 2, title: "TikTok Shop up 340% since 1 pm", text: "A creator video featuring the Ember candle set. LAX-1 needs 2 more packers on the evening shift.", primary: "Notify LAX-1 lead", secondary: "Dismiss" },
];
export const ordersByHour = {
  labels: ["12a", "1a", "2a", "3a", "4a", "5a", "6a", "7a", "8a", "9a", "10a", "11a", "12p", "1p", "2p", "3p"],
  today: [24, 15, 10, 8, 9, 16, 34, 57, 81, 96, 104, 111, 120, 128, 257, 214], // sums to 1,284
  lastSunday: [18, 12, 8, 7, 7, 12, 26, 44, 63, 74, 82, 86, 92, 97, 101, 96],
  callout: { index: 14, text: "2 pm spike: TikTok Shop creator video, 257 orders in one hour" },
};
export const channelMix: { channel: Channel; orders: number; revenue: number; badge?: string }[] = [
  { channel: "shopify", orders: 512, revenue: 41280 },
  { channel: "amazon", orders: 388, revenue: 26910 },
  { channel: "tiktok", orders: 231, revenue: 12705, badge: "+340%" },
  { channel: "wholesale", orders: 89, revenue: 11125 },
  { channel: "retail", orders: 64, revenue: 4400 },
]; // 1,284 orders · $96,420
export const pipeline = [
  { stage: "New", count: 214, tag: "SLA 2h", note: "oldest 48 min" },
  { stage: "Picking", count: 168, tag: "SLA 3h", note: "12 pickers active" },
  { stage: "Packing", count: 96, tag: "8 over SLA", tagTone: "amber", note: "LAX-1 is the bottleneck" },
  { stage: "Ready to ship", count: 132, tag: "Pickup 5 pm", note: "UPS, FedEx, USPS" },
  { stage: "Shipped", count: 674, tag: "On track", tagTone: "green", note: "52% of today’s orders", highlight: true },
]; // 1,284
export const liveActivity = [
  { icon: "sparkles", tone: "brand", text: "**Scout** auto-merged 2 orders for the same address in Austin", meta: "3:37 pm · saved $8.40 in shipping" },
  { icon: "truck", tone: "green", text: "**UPS** picked up 186 parcels from EWR-2", meta: "3:30 pm" },
  { icon: "package", tone: "blue", text: "**Luis R.** finished wave W-31 · 42 orders", meta: "3:24 pm · LAX-1" },
  { icon: "undo-2", tone: "amber", text: "**Return approved** for #OK-47860 by rule “Damaged in transit”", meta: "3:18 pm" },
  { icon: "triangle-alert", tone: "red", text: "**Address issue** on #OK-48177: apartment number missing", meta: "3:12 pm · Scout emailed the customer" },
];

// ───────── Orders ─────────
export type Order = {
  id: string; time: string; customer: string; initials: string; tone: AvatarTone; channel: Channel; items: number; total: number;
  payment: "Paid" | "Authorized" | "Net 30"; status: OrderStatus; warehouse: Warehouse; promise: string; risk: number; lateRisk: boolean;
};
export const orders: Order[] = [
  { id: "#OK-48213", time: "Today, 3:36 pm", customer: "Priya Shah", initials: "PS", tone: 3, channel: "shopify", items: 3, total: 248, payment: "Paid", status: "Picking", warehouse: "LAX-1", promise: "Dec 9", risk: 4, lateRisk: false },
  { id: "#OK-48212", time: "Today, 3:35 pm", customer: "Jordan Taylor", initials: "JT", tone: 4, channel: "tiktok", items: 1, total: 55, payment: "Paid", status: "New", warehouse: "LAX-1", promise: "Dec 10", risk: 6, lateRisk: false },
  { id: "#OK-48210", time: "Today, 3:34 pm", customer: "K. Williams", initials: "KW", tone: 5, channel: "shopify", items: 6, total: 1190, payment: "Authorized", status: "On hold", warehouse: "EWR-2", promise: "Dec 9", risk: 87, lateRisk: false },
  { id: "#AMZ-112-4471", time: "Today, 3:33 pm", customer: "David Moore", initials: "DM", tone: 2, channel: "amazon", items: 2, total: 96.4, payment: "Paid", status: "Packing", warehouse: "DFW-1", promise: "Dec 8", risk: 9, lateRisk: true },
  { id: "#WH-2093", time: "Today, 3:31 pm", customer: "Greenleaf Market", initials: "GM", tone: 6, channel: "wholesale", items: 48, total: 3240, payment: "Net 30", status: "Ready to ship", warehouse: "EWR-2", promise: "Dec 11", risk: 2, lateRisk: false },
  { id: "#OK-48207", time: "Today, 3:28 pm", customer: "Emma Lopez", initials: "EL", tone: 1, channel: "shopify", items: 2, total: 132, payment: "Paid", status: "Packing", warehouse: "DFW-1", promise: "Dec 8", risk: 11, lateRisk: true },
  { id: "#TT-90311", time: "Today, 3:26 pm", customer: "Aaliyah Brooks", initials: "AB", tone: 4, channel: "tiktok", items: 2, total: 92, payment: "Paid", status: "New", warehouse: "LAX-1", promise: "Dec 10", risk: 7, lateRisk: false },
  { id: "#OK-48201", time: "Today, 3:19 pm", customer: "Noah Kim", initials: "NK", tone: 2, channel: "shopify", items: 4, total: 412.5, payment: "Paid", status: "Shipped", warehouse: "LAX-1", promise: "Dec 9", risk: 3, lateRisk: false },
  { id: "#OK-48196", time: "Today, 3:11 pm", customer: "Samir Haddad", initials: "SH", tone: 3, channel: "shopify", items: 5, total: 860, payment: "Authorized", status: "On hold", warehouse: "LAX-1", promise: "Dec 9", risk: 74, lateRisk: false },
  { id: "#POS-7731", time: "Today, 2:58 pm", customer: "Walk-in · SoHo", initials: "WI", tone: 6, channel: "retail", items: 1, total: 68, payment: "Paid", status: "Delivered", warehouse: "Store", promise: "—", risk: 0, lateRisk: false },
  { id: "#AMZ-112-4402", time: "Today, 2:44 pm", customer: "Chris Allen", initials: "CA", tone: 5, channel: "amazon", items: 1, total: 64, payment: "Paid", status: "Shipped", warehouse: "DFW-1", promise: "Dec 9", risk: 5, lateRisk: true },
];
export const orderTabs: { label: "All" | OrderStatus; count: number }[] = [
  { label: "All", count: 1284 }, { label: "New", count: 214 }, { label: "Picking", count: 168 }, { label: "Packing", count: 96 },
  { label: "Ready to ship", count: 132 }, { label: "Shipped", count: 674 }, { label: "On hold", count: 23 },
];
export const smartViews = [
  { id: "late", label: "Likely to ship late", count: 3, match: (o: Order) => o.lateRisk },
  { id: "risk", label: "High fraud risk", count: 11, match: (o: Order) => o.risk >= 50 },
  { id: "big", label: "Orders over $500", count: 42, match: (o: Order) => o.total >= 500 },
];
export const nlFilterDemo = { query: "Amazon orders over $200 not shipped within 2 days", chips: ["Channel: Amazon", "Total > $200", "Unshipped > 48h"] };

// ───────── Order detail #OK-48213 ─────────
export const orderDetail = {
  id: "#OK-48213", placed: "Today at 3:36 pm", promise: "Wed, Dec 9", warehouse: "LAX-1", picker: "Luis R. · wave W-32",
  items: [
    { name: "Linen Duvet Cover · Queen · Sage", sku: "LN-DUV-Q-SAG", bin: "A-14-03", qty: 1, price: 148, tag: { label: "9 left", tone: "amber" }, tint: "#c9d6c4", icon: "layers" },
    { name: "Stoneware Mug Set of 4 · Oat", sku: "ST-MUG4-OAT", bin: "C-02-11", qty: 1, price: 54, tag: { label: "Picked", tone: "outline" }, tint: "#e7dccb", icon: "gift" },
    { name: "Ember Soy Candle · 300 g", sku: "EM-CDL-300", bin: "D-07-02", qty: 1, price: 26, tag: { label: "Picked", tone: "outline" }, tint: "#f1cfb5", icon: "sun" },
  ],
  totals: { subtotal: 228, shipping: 0, shippingLabel: "Standard (free over $150)", tax: 20, total: 248, card: "Visa ending 4417 · Shopify Payments", captured: "3:36 pm" },
  timeline: [
    { icon: "package", tone: "blue", text: "**Luis R.** started picking · wave W-32", meta: "2 of 3 items picked · LAX-1 zone A", time: "3:41 pm" },
    { icon: "sparkles", tone: "brand", text: "**Scout** routed to LAX-1 and chose UPS Ground", meta: "Closest warehouse with all 3 items in stock · 2-day transit to Pasadena", time: "3:37 pm" },
    { icon: "check", tone: "green", text: "**Address verified** · 1420 Maple Ave, Apt 3B", time: "3:36 pm" },
    { icon: "credit-card", tone: "green", text: "**Payment captured** · $248.00", time: "3:36 pm" },
    { icon: "shopping-bag", tone: "grey", text: "**Order placed** on Shopify · discount code none", time: "3:36 pm" },
  ],
  scout: {
    summary: "Returning customer (7th order). Low fraud risk, everything in stock at the closest warehouse, and on track to arrive a day early.",
    fraud: 4, predicted: "Tue, Dec 8", confidence: 94,
    checks: [{ ok: true, text: "Billing and shipping address match" }, { ok: true, text: "Card used on 6 previous orders" }, { ok: false, text: "Duvet cover will be low stock after this order (8 left)" }],
  },
  customer: { name: "Priya Shah", initials: "PS", email: "priya.shah@fastmail.com", phone: "(626) 555-0148", vip: true, orders: 7, lifetime: 1420, returns: 0 },
  shipping: { address: ["Priya Shah", "1420 Maple Ave, Apt 3B", "Pasadena, CA 91106, United States"], package: "Box M · 3.2 lb",
    options: [{ carrier: "UPS", service: "Ground · 2 days", note: "Scout pick: cheapest that meets the promise", price: 7.84, picked: true }, { carrier: "USPS", service: "Ground Advantage · 3 days", note: "Arrives on promise date", price: 7.1 }] },
};

// ───────── Exceptions ─────────
export type ExceptionCategory = "Fraud risk" | "Address issues" | "Stock conflicts" | "Carrier delays" | "Payment failed";
export const exceptionCounts: Record<"All" | ExceptionCategory, number> = { All: 23, "Fraud risk": 11, "Address issues": 5, "Stock conflicts": 3, "Carrier delays": 2, "Payment failed": 2 };
export const exceptionKpis = { open: 23, waiting: 11546, autoFixedToday: 41, medianResolve: "7 min", resolveDelta: "62%", chargebacksAvoided: 18240, cancelled: 24 };
export const exceptions: {
  id: string; category: ExceptionCategory; ref: string; who: string; amount: number; age: string; severity: { tone: "red" | "amber"; label: string };
  title: string; summary: string; signals: string[]; recommendation: string; why: string; confidence: 1 | 2 | 3 | 4; similar: number; impact: string;
}[] = [
  { id: "x1", category: "Fraud risk", ref: "#OK-48210", who: "K. Williams", amount: 1190, age: "4 min", severity: { tone: "red", label: "Fraud 87" },
    title: "High-value order from a brand-new account", summary: "Six Ember candle gift sets shipped to a freight forwarder in Miami, paid with a card issued in another country. Billing ZIP does not match.",
    signals: ["Account created 6 minutes before ordering", "Shipping address is a known freight forwarder", "Card country (BR) differs from billing country (US)", "3 orders from the same IP in 20 minutes"],
    recommendation: "Cancel and refund", why: "9 of the last 10 orders matching this pattern led to chargebacks.", confidence: 4, similar: 3, impact: "Avoids a likely $1,190 chargeback + $15 fee" },
  { id: "x2", category: "Address issues", ref: "#OK-48177", who: "Marcus Lee", amount: 84, age: "28 min", severity: { tone: "amber", label: "Address" },
    title: "Apartment number missing", summary: "The address resolves to a 120-unit building in Brooklyn. Without a unit number, UPS will likely return the parcel.",
    signals: ["Address is a multi-unit building", "Customer’s previous order used “Apt 4C”", "No delivery instructions given"],
    recommendation: "Use “Apt 4C” from the previous order", why: "Same customer, same street address, 5 weeks ago, delivered successfully.", confidence: 3, similar: 4, impact: "Prevents a $12 return-to-sender and a 6-day delay" },
  { id: "x3", category: "Stock conflicts", ref: "12 orders", who: "Linen Duvet Cover · Queen · Sage", amount: 1776, age: "1 h", severity: { tone: "red", label: "Stock" },
    title: "Oversold by 12 units at LAX-1", summary: "Shopify and TikTok Shop sold the last units at the same time during the 2 pm spike. EWR-2 has 31 units.",
    signals: ["LAX-1 on hand: 9 · allocated: 21", "EWR-2 on hand: 31 · allocated: 4", "Transit EWR-2 → West Coast adds 2 days"],
    recommendation: "Fulfil the 12 orders from EWR-2", why: "10 of 12 still arrive by their promise date; 2 will be one day late.", confidence: 4, similar: 0, impact: "Ships today instead of waiting 9 days for restock" },
  { id: "x4", category: "Carrier delays", ref: "46 orders", who: "UPS Ground · Texas", amount: 4210, age: "2 h", severity: { tone: "amber", label: "Delay" },
    title: "UPS weather delay in the Dallas hub", summary: "UPS has flagged a 1–2 day delay for Ground parcels through DFW. 46 of today’s orders ship from DFW-1 to Texas addresses.",
    signals: ["UPS service alert issued 1:12 pm", "FedEx Home Delivery unaffected", "All 46 orders still in packing or ready to ship"],
    recommendation: "Switch the 46 orders to FedEx Home", why: "Arrives on promise for all 46. Costs $55.20 more in total.", confidence: 3, similar: 0, impact: "Keeps on-time rate above 97% for the week" },
  { id: "x5", category: "Payment failed", ref: "#WH-2088", who: "Harbor Goods Co.", amount: 2480, age: "3 h", severity: { tone: "red", label: "Payment" },
    title: "Wholesale card declined", summary: "The card on file for Harbor Goods Co. was declined (insufficient funds). They usually pay by invoice on Net 30.",
    signals: ["Customer since 2023 · 14 orders · never late", "Card was added last month", "Credit limit available: $6,000"],
    recommendation: "Switch to Net 30 invoice and release", why: "Account in good standing with available credit.", confidence: 4, similar: 1, impact: "Ships today; invoice due Jan 5" },
  { id: "x6", category: "Fraud risk", ref: "#OK-48196", who: "Samir Haddad", amount: 860, age: "25 min", severity: { tone: "amber", label: "Fraud 74" },
    title: "Billing and shipping in different states", summary: "Gift order to Seattle billed to Chicago. First order from this customer, but email and phone have a long history.",
    signals: ["Gift message included", "Email address is 9 years old", "Phone number matches billing"],
    recommendation: "Approve and ship", why: "Looks like a genuine gift. Similar orders had a 0.4% chargeback rate.", confidence: 3, similar: 7, impact: "$860 order released" },
];
export const exceptionAlternatives = [
  { text: "Hold and email the customer for confirmation", meta: "resolves in ~1 day" },
  { text: "Approve anyway and add signature on delivery", meta: "higher risk" },
];

// ───────── Fulfillment (LAX-1) ─────────
export const fulfillmentKpis = { toShip: 296, done: 181, remaining: 115, pickRate: 94, pickDelta: "12%", packRate: 71, packDelta: "8%", accuracy: 99.6, onShift: 14, pickupIn: "1 h 20 min" };
export const waves = [
  { id: "W-34", column: "queued", title: "TikTok Shop rush · Ember candle sets", orders: 52, units: 64, zone: "Zone D", est: "38 min", scout: true },
  { id: "W-35", column: "queued", title: "Shopify · single-unit orders", orders: 41, units: 41, zone: "Zones A–C", est: "34 min", tag: "Single-item" },
  { id: "W-36", column: "queued", title: "Mixed channels · 2+ items", orders: 22, units: 71, zone: "All zones", est: "46 min", tag: "Multi-item" },
  { id: "W-32", column: "picking", title: "Shopify + Amazon · zone A", progress: 72, done: "31 of 43 orders", left: "12 min left", pickers: ["LR", "AN"] },
  { id: "W-33", column: "picking", title: "Wholesale · Greenleaf, Harbor Goods", progress: 35, done: "3 of 8 orders · 112 units", left: "28 min left", pickers: ["TB"] },
]; // queued orders 52 + 41 + 22 = 115 remaining
export const packingStations = [
  { name: "Station 1", status: "Active", who: "Jade C. · W-31", rate: "18 / h" },
  { name: "Station 2", status: "Active", who: "Omar F. · W-31", rate: "21 / h" },
  { name: "Station 3", status: "Slow", who: "Ben K. · W-30", rate: "11 / h", note: "Label printer jammed twice" },
  { name: "Station 4", status: "Idle", note: "Open it to clear the backlog by 4:40 pm" },
];
export const readyByCarrier = [{ carrier: "UPS", pickup: "5:00 pm", parcels: 74, unit: "3 pallets" }, { carrier: "USPS", pickup: "4:30 pm", parcels: 41, unit: "2 sacks" }, { carrier: "FedEx", pickup: "5:30 pm", parcels: 17, unit: "" }]; // 132
export const wavePlan = { orders: 115, waves: 3, walkingSaved: "1 h 40 m", finishBy: "4:46 pm", margin: "14 min before pickup",
  steps: ["Release W-34 now; it holds the oldest TikTok orders", "Open packing station 4 and move Ana there after W-32", "Swap station 3’s label printer (2 jams in 30 min)"] };
export const pickers = [["LR", "Luis R.", 118], ["AN", "Ana N.", 107], ["TB", "Tyrone B.", 89], ["JC", "Jin C.", 78]] as const;

// ───────── Shipments ─────────
export const shipmentKpis = { inTransit: 3880, outForDelivery: 612, deliveredToday: 1038, deliveredDelta: "9%", predictedLate: 58, predictedLatePct: "1.5%", costPerParcel: 8.12, costDelta: "$0.34" };
export const network = {
  warehouses: { "LAX-1": [150, 300], "DFW-1": [470, 350], "EWR-2": [800, 170] },
  regions: [
    { name: "Pacific NW", x: 150, y: 90, volume: 410, state: "ok" }, { name: "California", x: 90, y: 400, volume: 880, state: "ok" },
    { name: "Mountain", x: 310, y: 190, volume: 260, state: "ok" }, { name: "Midwest", x: 580, y: 150, volume: 520, state: "ok" },
    { name: "Texas", x: 420, y: 450, volume: 610, state: "delayed" }, { name: "Southeast", x: 700, y: 400, volume: 480, state: "watch" },
    { name: "Northeast", x: 880, y: 90, volume: 720, state: "ok" },
  ], // volumes sum to 3,880 in transit · coordinates are for a 960×520 SVG
  lanes: [["LAX-1", "Pacific NW"], ["LAX-1", "California"], ["LAX-1", "Mountain"], ["DFW-1", "Texas"], ["DFW-1", "Southeast"], ["DFW-1", "Midwest"], ["EWR-2", "Northeast"], ["EWR-2", "Midwest"], ["EWR-2", "Southeast"]],
};
export const delayPredictions = [
  { lane: "DFW-1 → Texas · UPS Ground", tag: { tone: "red", label: "46 parcels" }, text: "Weather backlog at the Dallas hub. 1–2 days late. FedEx Home is unaffected.", primary: "Switch to FedEx · +$55.20", secondary: "Notify customers" },
  { lane: "EWR-2 → Southeast · USPS", tag: { tone: "amber", label: "9 parcels" }, text: "Scans stalled 30+ hours in Atlanta. Likely 1 day late.", primary: "Email 9 customers", secondary: "Open claim" },
  { lane: "Address risk · 3 parcels", tag: { tone: "amber", label: "Return likely" }, text: "Carrier flagged “insufficient address”. Scout found corrected addresses for 2.", primary: "Send corrections" },
];
export const carriers = [
  { name: "UPS", parcels: 18420, share: 47, onTime: 96.1, transit: 2.4, cost: 8.4, claims: 0.3, score: 82 },
  { name: "FedEx", parcels: 9860, share: 25, onTime: 98.4, transit: 2.1, cost: 9.1, claims: 0.2, score: 88 },
  { name: "USPS", parcels: 8740, share: 22, onTime: 93.8, transit: 3.2, cost: 6.2, claims: 0.9, score: 71 },
  { name: "DHL eCommerce", parcels: 2210, share: 6, onTime: 91.2, transit: 4.6, cost: 5.8, claims: 0.6, score: 64 },
];
export const recentShipments = [
  { tracking: "1Z 84F 2W0 31 4471 8820", order: "#OK-48102", dest: "Austin, TX", carrier: "UPS", step: 2, note: "At Dallas hub · 31 h", eta: "Dec 8", scout: { tone: "red", label: "Late · Dec 10" } },
  { tracking: "7749 1180 3372", order: "#OK-48090", dest: "Denver, CO", carrier: "FedEx", step: 3, note: "Out for delivery", eta: "Today", scout: { tone: "green", label: "On time" } },
  { tracking: "9400 1118 9922 3948 2201", order: "#TT-90244", dest: "Atlanta, GA", carrier: "USPS", step: 2, note: "No scan for 30 h", eta: "Dec 8", scout: { tone: "amber", label: "Watch" } },
  { tracking: "1Z 84F 2W0 31 4469 1032", order: "#WH-2081", dest: "Portland, OR", carrier: "UPS", step: 4, note: "Delivered 11:42 am · signed", eta: "Delivered", scout: { tone: "green", label: "Early" } },
];

// ───────── Returns ─────────
export const returnKpis = { open: 184, waiting: 62, inTransit: 122, rate: 4.8, rateDelta: "0.6 pts", refundsPending: 6920, refundCount: 41, autoApproved: 71 };
export const returnReasons = [["Wrong size or fit", 31], ["Colour different from photos", 22], ["Damaged in transit", 18], ["Changed mind", 17], ["Wrong item sent", 7], ["Other", 5]] as const; // 812 returns
export const returnInsights = [
  { title: "Linen Duvet Cover runs small", text: "34% of its returns mention it “doesn’t fit a standard queen insert”. Adding the exact size to the listing could prevent ~40 returns a month.", action: "Draft listing update", note: "saves ≈ $5,900 / month", tint: "#c9d6c4" },
  { title: "Candle jars cracking in USPS parcels", text: "22 of 26 damage claims for the Ember candle shipped USPS from EWR-2 in single-wall boxes.", action: "Use double-wall box rule", tint: "#f1cfb5" },
  { title: "“Oat” mugs look grey on screen", text: "Photos were shot under cool light. Customers expected a warmer colour.", action: "Flag for new photos", tint: "#e7dccb" },
];
export const returnTabs = [["Needs review", 62], ["Approved", 87], ["Received", 35], ["Refunded", null], ["Rejected", null]] as const;
export const returns = [
  { rma: "RMA-5521", order: "#OK-47860", customer: "Lena Hart", initials: "LH", item: "Ember Soy Candle · 300 g", reason: "Damaged in transit", check: { tone: "green", label: "Damage confirmed" }, refund: 26, requested: "Today", action: "Approve" },
  { rma: "RMA-5519", order: "#OK-47712", customer: "Tom Okafor", initials: "TO", item: "Linen Duvet Cover · Queen", reason: "Wrong size", check: { tone: "outline", label: "Unused, tags on" }, refund: 148, requested: "Today", action: "Approve" },
  { rma: "RMA-5514", order: "#AMZ-112-3920", customer: "Rita Gomez", initials: "RG", item: "Stoneware Mug Set · Oat", reason: "Colour different", check: { tone: "amber", label: "Used, outside policy" }, refund: 54, requested: "Yesterday", action: "Review" },
  { rma: "RMA-5508", order: "#OK-47544", customer: "Ben Wu", initials: "BW", item: "Wool Throw · Rust", reason: "Changed mind", check: { tone: "outline", label: "No photo needed" }, refund: 89, requested: "Yesterday", action: "Approve" },
  { rma: "RMA-5503", order: "#OK-47390", customer: "Sara Malik", initials: "SM", item: "Linen Napkins · Set of 6", reason: "Wrong item sent", check: { tone: "red", label: "Mis-pick at EWR-2" }, refund: 38, requested: "Dec 4", action: "Send replacement" },
];

// ───────── Inventory ─────────
export const inventoryKpis = { skus: 412, products: 38, stockValue: 1840000, lowStock: 18, overstock: 9, overstockValue: 46000 };
export const forecast = {
  sku: "LN-DUV-Q-SAG", name: "Linen Duvet Cover · Queen · Sage",
  labels: ["Oct 12", "Oct 19", "Oct 26", "Nov 2", "Nov 9", "Nov 16", "Nov 23", "Nov 30", "Dec 7", "Dec 14", "Dec 21", "Dec 28", "Jan 4", "Jan 11"],
  actual: [254, 268, 282, 291, 322, 378, 460, 428], // weekly units
  forecastLow: [428, 392, 366, 350, 372, 384, 402], forecastHigh: [428, 470, 452, 434, 470, 496, 520], // starts at the last actual week
  reorder: { available: 184, coverDays: 3, leadTime: "9 days", stockout: "Dec 9", demand6w: 2600,
    pos: [{ label: "PO 1 · 600 units · air", cost: 12600 }, { label: "PO 2 · 2,000 units · sea", cost: 36000 }], supplier: "Linum Textiles · Guimarães, PT" },
};
export const stock = [
  { name: "Linen Duvet Cover · Queen · Sage", sku: "LN-DUV-Q-SAG", tint: "#c9d6c4", lax: 9, ewr: 31, dfw: 144, perDay: 61, cover: 3, scout: { tone: "red", label: "Reorder 600" } },
  { name: "Ember Soy Candle · 300 g", sku: "EM-CDL-300", tint: "#f1cfb5", lax: 184, ewr: 402, dfw: 96, perDay: 88, cover: 8, scout: { tone: "amber", label: "Move 150 to LAX-1" } },
  { name: "Stoneware Mug Set of 4 · Oat", sku: "ST-MUG4-OAT", tint: "#e7dccb", lax: 220, ewr: 310, dfw: 145, perDay: 24, cover: 28, scout: { tone: "outline", label: "Healthy" } },
  { name: "Wool Throw · Rust", sku: "WL-THR-RST", tint: "#d9b8a3", lax: 340, ewr: 512, dfw: 298, perDay: 6, cover: 190, scout: { tone: "violet", label: "Overstock · run promo" } },
  { name: "Linen Napkins · Set of 6 · Natural", sku: "LN-NAP6-NAT", tint: "#dfe3da", lax: 96, ewr: 140, dfw: 72, perDay: 14, cover: 22, scout: { tone: "outline", label: "Healthy" } },
];

// ───────── Customers ─────────
export const segments = [
  { name: "VIP", count: 1240, text: "Top 3% by spend · 31% of revenue", tag: { tone: "brand", label: "Selected" }, selected: true },
  { name: "Likely to churn", count: 3860, text: "Usually reorder every 60 days, now at 90+", tag: { tone: "red", label: "+140 this week" } },
  { name: "Ready to reorder", count: 2115, text: "Candle buyers due a refill within 14 days", tag: { tone: "green", label: "Opportunity" } },
  { name: "Wholesale accounts", count: 86, text: "$412K this year · 4 overdue invoices", tag: { tone: "blue", label: "B2B" } },
];
export const customers = [
  { name: "Priya Shah", initials: "PS", tone: 3 as AvatarTone, place: "Pasadena, CA · since 2023", channels: ["shopify", "retail"] as Channel[], orders: 7, ltv: 1420, last: "Today", next: "Late Feb · bedding refresh", churn: "Low" },
  { name: "Ethan Cole", initials: "EC", tone: 2 as AvatarTone, place: "Brooklyn, NY · since 2022", channels: ["shopify", "amazon"] as Channel[], orders: 14, ltv: 2860, last: "Nov 18", next: "Dec 12 · candle refill", churn: "Low" },
  { name: "Grace Morgan", initials: "GM", tone: 4 as AvatarTone, place: "Austin, TX · since 2021", channels: ["shopify"] as Channel[], orders: 11, ltv: 2190, last: "Aug 30", overdue: 38, churn: "High" },
  { name: "Daniel Reyes", initials: "DR", tone: 5 as AvatarTone, place: "Seattle, WA · since 2024", channels: ["tiktok", "shopify"] as Channel[], orders: 6, ltv: 1310, last: "Dec 2", next: "Jan 8 · throws", churn: "Low" },
  { name: "Hannah Novak", initials: "HN", tone: 6 as AvatarTone, place: "Chicago, IL · since 2022", channels: ["amazon"] as Channel[], orders: 9, ltv: 1280, last: "Sep 14", overdue: 21, churn: "Medium" },
  { name: "Mei Sato", initials: "MS", tone: 1 as AvatarTone, place: "San Jose, CA · since 2023", channels: ["shopify", "retail"] as Channel[], orders: 8, ltv: 1205, last: "Nov 29", next: "Jan 20 · tableware", churn: "Low" },
];
export const winBack = { count: 412, text: "Scout drafted a personal email with a 15% code and their most-bought item back in stock. Similar campaigns brought back 18% within 30 days." };

// ───────── Analytics (Nov 7 – Dec 6) ─────────
export const analyticsSummary = "Revenue grew 33% to $2.74M, almost all of it from Black Friday through Cyber Monday. TikTok Shop is now your fastest-growing channel (+212%) but has the highest return rate (7.9%). Fulfillment held up: time to ship fell to 6.4 hours even at triple volume. The one weak spot is EWR-2 damage claims, mostly candles in USPS parcels.";
export const analyticsQuestions = ["Why did AOV drop on Cyber Monday?", "Which SKUs drove TikTok growth?", "Forecast January revenue"];
export const analyticsKpis = [["Revenue", "$2.74M", "33%", true], ["Orders", "36,480", "29%", true], ["Average order", "$75.11", "3.1%", true], ["Return rate", "4.8%", "0.6 pts", true], ["Shipping cost / order", "$8.12", "4%", true]] as const; // all improvements
export const revenueDaily = {
  thisPeriod: [62, 58, 64, 61, 66, 70, 74, 68, 65, 71, 76, 79, 83, 80, 77, 85, 88, 92, 96, 104, 131, 148, 126, 118, 112, 109, 115, 121, 118, 124], // $K, sums to 2,741
  previous: [54, 52, 55, 57, 56, 60, 61, 59, 58, 62, 64, 63, 66, 65, 64, 67, 69, 70, 72, 74, 88, 95, 86, 80, 77, 76, 78, 79, 81, 82],
  firstDay: "Nov 7",
};
export const revenueByChannel: { channel: Channel; revenue: string; share: number; growth: string; down?: boolean }[] = [
  { channel: "shopify", revenue: "$1.15M", share: 42, growth: "+24%" }, { channel: "amazon", revenue: "$795K", share: 29, growth: "+18%" },
  { channel: "tiktok", revenue: "$384K", share: 14, growth: "+212%" }, { channel: "wholesale", revenue: "$274K", share: 10, growth: "+9%" },
  { channel: "retail", revenue: "$137K", share: 5, growth: "−3%", down: true },
];
export const topProducts = [
  { name: "Linen Duvet Cover · Queen", units: 3120, revenue: 461760, returnRate: 9.4, trend: "+41%" },
  { name: "Ember Soy Candle · 300 g", units: 11840, revenue: 307840, returnRate: 3.1, trend: "+188%" },
  { name: "Stoneware Mug Set of 4", units: 4060, revenue: 219240, returnRate: 4.2, trend: "+12%" },
  { name: "Wool Throw · Rust", units: 1180, revenue: 105020, returnRate: 2.6, trend: "−8%" },
];
export const warehousePerf = [{ code: "LAX-1", hours: 5.8, accuracy: 99.6 }, { code: "EWR-2", hours: 7.1, accuracy: 98.9, flag: true }, { code: "DFW-1", hours: 6.2, accuracy: 99.4 }];

// ───────── Automations ─────────
export const rules = [
  { id: "r1", name: "Hold high-risk orders", when: "Order created", if: "Scout fraud score ≥ 70", then: "Hold order · notify #ops-alerts", runs: "1,284", impact: "$18,240 chargebacks avoided", by: "Scout", active: true },
  { id: "r2", name: "Route to the closest warehouse with stock", when: "Order paid", if: "All items in stock at one warehouse", then: "Assign that warehouse · choose cheapest on-time carrier", runs: "36,102", impact: "1.2 days faster delivery", by: "Maya J.", active: true },
  { id: "r3", name: "Merge orders to the same address", when: "Order paid", if: "Another open order to the same address within 2 h", then: "Merge shipments", runs: "612", impact: "$5,140 shipping saved", by: "Scout", active: true },
  { id: "r4", name: "Switch carrier when a delay is predicted", when: "Scout predicts late delivery", if: "Order not yet shipped · alternative costs < $3 more", then: "Change carrier · email customer", runs: "0", impact: "Paused while testing", by: "Maya J.", active: false },
  { id: "r5", name: "Auto-approve damaged-item returns", when: "Return requested", if: "Reason “damaged” · photo confirms damage · under $100", then: "Approve · send replacement", runs: "420", impact: "3.1 h of review per week", by: "Andre N.", active: true },
];
export const ruleSuggestions = [
  { id: "s1", title: "Add double-wall boxes for candles shipped USPS", why: "You marked 22 damage claims this month for the same SKU, carrier and box.", estimate: "Prevents ~20 claims a month" },
  { id: "s2", title: "Tag TikTok orders with a creator code as “Creator rush”", why: "You manually moved 38 of these into a priority wave this week.", estimate: "Saves ~2 h a week" },
  { id: "s3", title: "Ask for a unit number when the address is a multi-unit building", why: "41 address fixes this week, 29 were missing apartment numbers.", estimate: "Fewer returned parcels" },
];
export const automationMonth = [["38,418", "automated actions"], ["96 h", "of manual work saved"], ["$23.4K", "saved or protected"], ["0.2%", "actions undone by the team"]];

// ───────── Scout chat ─────────
export const scoutHistory = { today: ["Why is DFW shipping slower?", "Duvet stock for January", "Fraud pattern from Miami"], week: ["Cyber Monday recap", "TikTok return reasons", "Wholesale overdue invoices"] };
export const scoutPermissions = [{ ok: true, text: "Read orders, stock, shipments, returns" }, { ok: true, text: "Change carriers and warehouses" }, { ok: true, text: "Draft emails and purchase orders" }, { ok: false, text: "Refunds over $100 need approval" }];
export const scoutDemo = {
  question: "Why are DFW orders shipping slower this week?",
  step: "Looked at 4,212 DFW-1 orders, staffing and carrier scans · 3s",
  intro: "Time to ship at DFW-1 rose from 5.6 h to 8.9 h since Wednesday. Two things explain almost all of it:",
  chart: [["Mon", 5.4], ["Tue", 5.6], ["Wed", 7.8], ["Thu", 9.6], ["Fri", 9.1], ["Sat", 8.9]] as const, // highlight Wed onward
  reasons: [
    "Two packers are out sick since Wednesday, so packing capacity dropped from 6 stations to 4 while volume was 2.4× normal.",
    "UPS moved the DFW pickup from 6 pm to 4 pm on Thursday. Parcels packed after 4 pm now wait until the next day, adding about 14 hours to 31% of orders.",
  ],
  actions: ["Request 2 temp packers", "Ask UPS for a second pickup", "Send Texas orders via FedEx"],
  sources: "DFW-1 orders · staffing roster · UPS pickup log",
  followUp: "Send tomorrow’s Texas orders via FedEx.",
  confirm: { text: "Change the carrier for orders shipping from DFW-1 to Texas addresses on Mon, Dec 7, from UPS Ground to FedEx Home Delivery.", facts: [["Orders affected", "~128"], ["Extra cost", "+$153.60"], ["On-time", "94% → 99%"]] },
  suggestions: ["Which orders will miss their promise date?", "Draft a delay email for Texas customers", "Compare DFW-1 with LAX-1"],
};

// ───────── Settings ─────────
export const salesChannels: { channel: Channel; name: string; account: string; status: { tone: "green" | "amber"; label: string }; stats: [string, string][] }[] = [
  { channel: "shopify", name: "Shopify", account: "oaklinehome.myshopify.com", status: { tone: "green", label: "Synced 12 s ago" }, stats: [["Orders today", "512"], ["Products", "38"], ["Stock sync", "On"]] },
  { channel: "amazon", name: "Amazon · US", account: "Seller Central · Merchant fulfilled", status: { tone: "green", label: "Synced 41 s ago" }, stats: [["Orders today", "388"], ["Listings", "112"], ["Stock sync", "On"]] },
  { channel: "tiktok", name: "TikTok Shop", account: "@oaklinehome", status: { tone: "amber", label: "Rate limited · retrying" }, stats: [["Orders today", "231"], ["Products", "24"], ["Stock sync", "Every 5 min"]] },
  { channel: "wholesale", name: "Wholesale portal", account: "trade.oaklinehome.com · 86 accounts", status: { tone: "green", label: "Synced 2 m ago" }, stats: [["Orders today", "89"], ["Price lists", "4"], ["Terms", "Net 30"]] },
];
export const autonomyLevels = [
  { id: "suggest", title: "Suggest only", text: "Scout recommends; a person approves every change." },
  { id: "low-risk", title: "Fix low-risk issues", text: "Address fixes, merges and reroutes under $5 happen automatically.", selected: true },
  { id: "autopilot", title: "Full autopilot", text: "Everything except refunds and cancellations over the limits below." },
];
export const autonomySettings = { refundLimit: 100, cancelHighRisk: false, cancelThreshold: 90, delayEmails: true, dailySummary: "Sent to #ops in Slack at 8:00 am PT" };
