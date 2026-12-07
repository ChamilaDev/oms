// Scout's "type a sentence, get filters" parser. Scripted: keyword rules, no model call.
// "Amazon orders over $200 not shipped within 2 days" → Channel: Amazon · Total > $200 · Unshipped > 48h

const rules: { pattern: RegExp; chip: (m: RegExpMatchArray) => string }[] = [
  { pattern: /\bamazon\b/i, chip: () => "Channel: Amazon" },
  { pattern: /\bshopify\b/i, chip: () => "Channel: Shopify" },
  { pattern: /\btik ?tok\b/i, chip: () => "Channel: TikTok Shop" },
  { pattern: /\bwholesale\b/i, chip: () => "Channel: Wholesale" },
  { pattern: /\b(retail|in-store|store)\b/i, chip: () => "Channel: Retail" },
  { pattern: /\b(lax-?1|ewr-?2|dfw-?1)\b/i, chip: (m) => `Warehouse: ${m[1].toUpperCase().replace(/^([A-Z]{3})-?(\d)$/, "$1-$2")}` },
  { pattern: /\b(?:over|above|more than|greater than)\s*\$\s?([\d,]+)/i, chip: (m) => `Total > $${m[1]}` },
  { pattern: /\b(?:under|below|less than)\s*\$\s?([\d,]+)/i, chip: (m) => `Total < $${m[1]}` },
  {
    pattern: /\b(?:not shipped|unshipped)(?:\s+(?:within|in|after))?\s+(\d+)\s*(day|hour|h)/i,
    chip: (m) => `Unshipped > ${m[2].toLowerCase().startsWith("d") ? Number(m[1]) * 24 : Number(m[1])}h`,
  },
  { pattern: /\bon hold\b/i, chip: () => "Status: On hold" },
  { pattern: /\bready to ship\b/i, chip: () => "Status: Ready to ship" },
  { pattern: /\b(picking|packing)\b/i, chip: (m) => `Status: ${m[1][0].toUpperCase()}${m[1].slice(1).toLowerCase()}` },
  { pattern: /\b(fraud|risky|high[- ]risk)\b/i, chip: () => "Scout risk ≥ 70" },
  { pattern: /\b(late|at risk|miss(?:ing)? (?:their|the) promise)\b/i, chip: () => "Likely to ship late" },
  { pattern: /\bvip\b/i, chip: () => "Customer: VIP" },
]

export function parseFilterSentence(sentence: string): string[] {
  const text = sentence.trim()
  if (!text) return []
  const chips: string[] = []
  for (const rule of rules) {
    const match = text.match(rule.pattern)
    if (match) {
      const chip = rule.chip(match)
      if (!chips.includes(chip)) chips.push(chip)
    }
  }
  return chips.length ? chips : [`Contains: “${text}”`]
}
