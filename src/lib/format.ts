// Number formatting for Conduit. All money is USD.
// Negative numbers and down-deltas use a real minus sign (U+2212), never a hyphen.

export const MINUS = "−"

const usdFormatters = new Map<number, Intl.NumberFormat>()
function usdFormatter(decimals: number): Intl.NumberFormat {
  let formatter = usdFormatters.get(decimals)
  if (!formatter) {
    formatter = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })
    usdFormatters.set(decimals, formatter)
  }
  return formatter
}

const withMinus = (text: string): string => text.replace("-", MINUS)

/** $1,420.00 · usd(96420, 0) → $96,420 · usd(-12.5) → −$12.50 */
export function usd(value: number, decimals = 2): string {
  return withMinus(usdFormatter(decimals).format(value))
}

/**
 * Compact money for KPIs: $2.74M, $1.2B, and whole dollars below a million ($96,420, $4,830).
 */
export function usdCompact(value: number): string {
  const abs = Math.abs(value)
  const sign = value < 0 ? MINUS : ""
  if (abs >= 1e9) return `${sign}$${trimZeros((abs / 1e9).toFixed(2))}B`
  if (abs >= 1e6) return `${sign}$${trimZeros((abs / 1e6).toFixed(2))}M`
  return `${sign}${usdFormatter(0).format(abs)}`
}

/** "2.70" → "2.7", "3.00" → "3" */
function trimZeros(text: string): string {
  return text.includes(".") ? text.replace(/\.?0+$/, "") : text
}

const intFormatter = new Intl.NumberFormat("en-US")

/** 1284 → 1,284 */
export function num(value: number, decimals?: number): string {
  if (decimals === undefined) return withMinus(intFormatter.format(value))
  return withMinus(
    value.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }),
  )
}

/** Percentage points in, label out: pct(97.2) → 97.2%, pct(18, 0) → 18% */
export function pct(value: number, decimals = 1): string {
  return `${num(value, decimals)}%`
}

/** Fraction in, label out: pctOf(0.972) → 97.2% */
export function pctOf(fraction: number, decimals = 1): string {
  return pct(fraction * 100, decimals)
}

/**
 * Signed number with a real minus: signed(18) → +18, signed(-3.4, 1) → −3.4, signed(1.1, 1, " h") → +1.1 h.
 * Zero has no sign.
 */
export function signed(value: number, decimals = 0, suffix = ""): string {
  const sign = value > 0 ? "+" : value < 0 ? MINUS : ""
  return `${sign}${num(Math.abs(value), decimals)}${suffix}`
}

/** signedPct(18, 0) → +18% · signedPct(-3.4) → −3.4% */
export function signedPct(value: number, decimals = 1): string {
  return signed(value, decimals, "%")
}

/** signedUsd(1.2) → +$1.20 · signedUsd(-4830, 0) → −$4,830 */
export function signedUsd(value: number, decimals = 2): string {
  const sign = value > 0 ? "+" : value < 0 ? MINUS : ""
  return `${sign}${usd(Math.abs(value), decimals)}`
}
