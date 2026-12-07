# Conduit design system

**In one line:** warm, calm and decisive — stone-warm neutrals, one confident orange, a charcoal icon rail, and an AI assistant (Scout) that shows up as clearly marked, orange-edged cards.

## 1. Layout
- **Rail** (84px, charcoal `#1c1917`, `#0b0a09` in dark): orange logo tile at the top (42px, radius 13, dark "C" mark), then icon + 10.5px label items (68px wide, radius 12): Overview · Orders · Exceptions (orange count badge) · Fulfil · Shipping · Returns · Stock · Customers · Insights · Automate · Scout; separators after Overview and Customers; Settings and the user avatar at the bottom. Active = lighter charcoal tile, white label, orange icon and a 3px orange bar on the left edge.
- **Top bar** (64px, surface, bottom hairline): page title (16px 700) + subtitle (11.5px ink-3) on the left; the **Ask Scout** command bar centred (40px, radius 12, sunken, sparkle icon, "Ask Scout or search orders, SKUs, customers…", ⌘ K key); right: date button ("Today · Dec 6"), theme toggle, notifications (orange dot), avatar.
- **Page body:** padding 28px, vertical gap 18–20px, warm `bg` behind white cards. Page header: H1 24/32 700 + one line of ink-2; actions on the right (secondary buttons, then one orange primary).

## 2. Colour (tokens in globals.css)
| Token | Light | Dark | Use |
|---|---|---|---|
| bg | #f6f4f0 | #0f0e0d | page background |
| surface | #ffffff | #181614 | cards, top bar, panels |
| sunken | #faf8f5 | #141210 | table headers, wells, command bar |
| hover / press | #f3f0eb / #ebe6df | #201d1a / #2a2622 | hover states, segmented track |
| line / line-2 | #ebe6df / #ddd6cc | #272320 / #35302b | hairlines / borders of inputs and outline buttons |
| ink / ink-2 / ink-3 / ink-4 | #1c1917 / #57534e / #80786f / #b8b0a6 | #f3efe9 / #b3aba1 / #80786f / #544d46 | text levels; ink-4 = disabled, "previous period" chart line |
| brand | #f26b1d | #ff7a2e | primary buttons, active states, charts, Scout |
| on-brand | #1c1917 | #1c1917 | text on orange (5.7:1) |
| brand-soft / brand-line / brand-text | #fff1e7 / #fbcfb0 / #c2410c | orange 12% / 34% / #ff9a5c | Scout card headers and borders, selected rows, orange text |
| green / amber / red / blue / violet / grey | #15803d / #9a6200 / #c0352b / #1d63c9 / #6d43c4 / #57534e | lighter equivalents | status text; each has a `-bg` tint |
| c1…c6 | orange, charcoal, teal #2a9d8f, sky #5aa6e6, gold #e6b34a, sand #d9d2c8 | brighter | chart series / channel mix |
| rail / rail-2 / rail-ink | #1c1917 / #292524 / #a8a29e | #0b0a09 / #1c1917 / #8a837b | the icon rail |

**Channel badges** (22px rounded squares): Shopify `S` on #5e8e3e · Amazon `a` orange on #232f3e · TikTok Shop `T` cyan on #111 · Wholesale `W` on #1d63c9 · Retail `R` on #6d43c4.

## 3. Type
- **Plus Jakarta Sans** everywhere; **JetBrains Mono** for IDs, SKUs, bins, warehouse codes and tracking numbers.
- H1 24/32 700 (−0.022em) · H2 (card titles) 15/22 700 · body 13.5/20 · small 12.5/18 · xs 11.5/16 · label 12/16 600 ink-3 · caps 10.5/16 700 +0.08em uppercase ink-3 · KPI 26/32 700 −0.03em with tabular numbers.

## 4. Components
- **Button** h-36 radius 10, 13px 600. `primary` = orange with dark text and a subtle inner bottom shadow · `secondary` = surface + line-2 border + shadow-xs · `ghost` · `ink` (charcoal, used for "Apply"/"Build rule") · `soft` (brand-soft bg, brand-line border, brand-text) for Scout actions. `sm` = h-30 radius 8.
- **Icon button** 36×36 radius 10; `bordered` variant.
- **Segmented** track hover + line border, radius 11; items h-28 radius 8; active = surface + hairline ring.
- **Underline tabs** 13px 600 ink-3, active ink with a **2px orange** underline; count pills (active pill = brand-soft / brand-text).
- **Card** surface, 1px line, radius 16; header 16px 18px 0; body 14px 18px 18px. **KPI card**: label + icon top row, big number, `Delta` pill (green up / red down, 20px pill) + muted comparison, or a meter.
- **StatusTag** h-22 pill, 11.5px 700, tinted bg + 6px dot. Outline variant for neutral labels ("Low 4", "Picked").
- **Order status tones:** New grey · Picking blue · Packing violet · Ready to ship green · Shipped orange · Delivered green · On hold red · Cancelled grey.
- **FilterChip** h-30 pill: default, `on` (charcoal fill), `dash` (add filter), `ai` (brand-soft, sparkle icon) for Scout smart views.
- **Avatar** circle initials, 6 warm tones; `AvatarStack` overlaps −5px with a 2px surface ring. **ProductThumb** 40px radius 10 tinted tile with a product icon.
- **Table** header 40px sunken 11.5px 700 ink-3; rows 54px with hairlines; hover row = hover; selected row = brand-soft; checkbox 16px radius 5 (orange when checked, dark check).
- **Meter** 6px track hover. **StackedBar** segments with 3px gaps.
- **Bulk bar**: floating at the bottom centre, charcoal (ink) background, surface text, radius 14, shadow-pop; includes an orange "Ask Scout" button.

## 5. Scout (AI) language
- **Spark**: 24px rounded square (radius 8) — charcoal with an orange sparkle in light mode, orange with a dark sparkle in dark mode. 32px variant for chat avatars.
- **ScoutCard**: surface card with a 1px **brand-line** border; optional header strip in brand-soft with a brand-line bottom border, holding the Spark, a title and meta ("Updated 3:38 pm").
- **Confidence**: "Confidence" label + 4 small bars (4×10px, radius 2), filled bars in orange.
- **Insight card**: status tag (e.g. "Stockout in 3 days"), confidence, a bold one-line headline, a short reason with numbers, and 1–2 actions (orange primary + ghost).
- **Recommendation**: what to do (17px bold), why (with evidence), expected impact in a green-icon well, primary action + "Apply to N similar" + "Choose another action"; after resolving, a green confirmation strip with **Undo**.
- **NL filter bar**: ScoutCard row with the typed query, an orange caret, the parsed filters as chips and a charcoal "Apply" button.
- **Chart callouts**: small floating pill with a 20px Spark explaining an anomaly.
- **Confirm action card** (chat): what will change, three facts (orders affected, extra cost, on-time change), "Confirm and apply" / "Make it a rule" / "Cancel". Scout never acts without this unless a rule allows it (see Settings → autonomy).

## 6. Voice
Direct and specific, with numbers: "46 DFW orders may miss their promise date. FedEx Home gets there a day sooner for $1.20 more each." No hype, no exclamation marks.
