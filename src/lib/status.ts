// Conduit status tones, channels and avatars (from design-system/status.ts).
// StatusTag = pill h-22, 11.5px/700, tinted bg + 6px dot. Classes map to tokens in globals.css.

export type Tone = "green" | "amber" | "red" | "blue" | "violet" | "brand" | "grey" | "outline";

export const toneClasses: Record<Tone, string> = {
  green: "bg-green-bg text-green",
  amber: "bg-amber-bg text-amber",
  red: "bg-red-bg text-red",
  blue: "bg-blue-bg text-blue",
  violet: "bg-violet-bg text-violet",
  brand: "bg-brand-soft text-brand-text",
  grey: "bg-grey-bg text-grey",
  outline: "border border-line-2 text-ink-2 bg-transparent",
};

export type OrderStatus = "New" | "Picking" | "Packing" | "Ready to ship" | "Shipped" | "Delivered" | "On hold" | "Cancelled";
export const orderStatusTone: Record<OrderStatus, Tone> = {
  New: "grey", Picking: "blue", Packing: "violet", "Ready to ship": "green", Shipped: "brand", Delivered: "green", "On hold": "red", Cancelled: "grey",
};

// Every other status word in the product, so one label always gets one tone.
export const statusTone: Record<string, Tone> = {
  ...orderStatusTone,
  Paid: "green", Authorized: "amber", Refunded: "grey",
  "Low": "green", "Medium": "amber", "High": "red", // churn / severity
  "On time": "green", Early: "green", Watch: "amber", Late: "red", Delayed: "red",
  Active: "green", Slow: "amber", Idle: "grey", Paused: "grey",
  Healthy: "outline", Overstock: "violet",
  "Stockout in 3 days": "red", "Late-delivery risk": "amber", "Fraud risk": "red", Opportunity: "green",
  VIP: "brand", B2B: "blue",
};
export const toneFor = (label: string): Tone => statusTone[label] ?? "grey";

/** Scout fraud score → tag. ≥70 red "Fraud N", 50–69 amber "Fraud N", else outline "Low N". */
export const riskTag = (score: number): { tone: Tone; label: string } =>
  score >= 70 ? { tone: "red", label: `Fraud ${score}` } : score >= 50 ? { tone: "amber", label: `Fraud ${score}` } : { tone: "outline", label: `Low ${score}` };

/** Days of stock cover → meter colour. */
export const coverTone = (days: number): Tone => (days < 7 ? "red" : days < 14 ? "amber" : days > 120 ? "violet" : "green");

export type Channel = "shopify" | "amazon" | "tiktok" | "wholesale" | "retail";
/** Channel badge: 22px rounded square. Brand colours are fixed (the only hex allowed in components). */
export const channels: Record<Channel, { label: string; letter: string; bg: string; fg: string }> = {
  shopify: { label: "Shopify store", letter: "S", bg: "#5e8e3e", fg: "#ffffff" },
  amazon: { label: "Amazon", letter: "a", bg: "#232f3e", fg: "#ff9900" },
  tiktok: { label: "TikTok Shop", letter: "T", bg: "#111111", fg: "#25f4ee" },
  wholesale: { label: "Wholesale", letter: "W", bg: "#1d63c9", fg: "#ffffff" },
  retail: { label: "Retail stores", letter: "R", bg: "#6d43c4", fg: "#ffffff" },
};

export type AvatarTone = 1 | 2 | 3 | 4 | 5 | 6;
export const avatarStyle = (t: AvatarTone) => ({ background: `var(--av-${t}-bg)`, color: `var(--av-${t}-fg)` });
