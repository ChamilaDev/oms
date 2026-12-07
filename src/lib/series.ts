// Token → class maps for things that fill with a colour (meters, stacked bars, legend dots, icon tiles).
// Static strings so Tailwind can see every class.
import type { Tone } from "@/lib/status"

export type Series = "c1" | "c2" | "c3" | "c4" | "c5" | "c6" | "brand" | "ink-4"

export const seriesBg: Record<Series, string> = {
  c1: "bg-c1",
  c2: "bg-c2",
  c3: "bg-c3",
  c4: "bg-c4",
  c5: "bg-c5",
  c6: "bg-c6",
  brand: "bg-brand",
  "ink-4": "bg-ink-4",
}

/** Solid fill for a tone (meter bars, stripes). */
export const toneFill: Record<Tone, string> = {
  green: "bg-green",
  amber: "bg-amber",
  red: "bg-red",
  blue: "bg-blue",
  violet: "bg-violet",
  brand: "bg-brand",
  grey: "bg-ink-4",
  outline: "bg-ink-4",
}

/** Text colour for a tone (icons, figures). */
export const toneText: Record<Tone, string> = {
  green: "text-green",
  amber: "text-amber",
  red: "text-red",
  blue: "text-blue",
  violet: "text-violet",
  brand: "text-brand-text",
  grey: "text-ink-2",
  outline: "text-ink-2",
}

/** Mock data stores tones as plain strings; this narrows them (unknown → grey). */
export const asTone = (value: string | undefined): Tone =>
  value !== undefined && value in toneFill ? (value as Tone) : "grey"
