# Conduit: prompts for Claude Code

## Before you start
1. Unzip this pack into `E:\work\PORTFOLIO-PROJECTS\`, then rename the folder from `conduit-handoff` to `conduit`.
2. Make sure `CLAUDE.md` sits directly inside `conduit` (not one folder deeper).
3. Open a terminal there and run `claude`. Claude Code reads `CLAUDE.md` automatically.
4. Paste the prompts **one at a time**, in order. After each one, check it in the browser (`npm run dev`) before pasting the next.
5. Don't rename `design-system`, `mock-data` or `reference`; the prompts look for them by name.

Tip: switch to plan mode (Shift+Tab twice) for prompt 1, approve the plan, then let it run. Run `/clear` between big prompts if the session gets long; CLAUDE.md is re-read automatically.
To see the approved designs yourself, open any `reference/*.dc.html` file in a browser.

---

## Prompt 1: Project setup and theme
```
Read CLAUDE.md, DESIGN.md and SCREENS.md first.

Set up the project in this folder (keep the existing docs and folders):
- Vite + React + TypeScript, following the official shadcn/ui Vite guide (https://ui.shadcn.com/docs/installation/vite) with Tailwind CSS v4 and the "@/" alias.
- Install react-router-dom, lucide-react, recharts, sonner, tw-animate-css, @dnd-kit/core and @dnd-kit/sortable.
- Replace src/index.css with design-system/globals.css.
- Copy design-system/status.ts to src/lib/status.ts and mock-data/mock-data.ts to src/data/mock-data.ts. Fix import paths.
- Add shadcn components: button, input, textarea, select, checkbox, switch, tabs, table, sheet, dialog, dropdown-menu, tooltip, separator, scroll-area, sonner, chart, popover, command, avatar, badge, progress.
- Restyle them to DESIGN.md: buttons radius 10 (sm radius 8); primary = bg-brand with text-on-brand (dark text, never white) and hover bg-brand-hover; secondary = surface with border-line-2; ghost. Inputs radius 10 with an orange focus ring. Checkbox and switch fill orange when on. Popover/dropdown/dialog/command use shadow-pop and radius 16.
- Add src/lib/theme.ts (light/dark on <html>, saved to localStorage, defaults to system) and src/lib/format.ts (usd, compact USD like $2.74M / $96,420, percentages, signed deltas with a real minus sign).

Run npm run build and npm run lint, fix every error, and show me the folder tree.
```

## Prompt 2: Shared components, Scout components and a kit page
```
Build src/components/common per DESIGN.md:
StatusTag (uses toneFor), ChannelBadge (from channels in status.ts), Avatar (tone 1–6, sizes 20/24/32/48), AvatarStack, ProductThumb (tinted square with an icon), Card + CardHeader, KpiCard (label, kpi value, Delta with arrow + hint, or a Meter), Delta, Meter, StackedBar, Legend, Segmented, UnderlineTabs (with count pills), FilterChip (dashed "add", solid, active-with-✕), Mono, Money, FeedItem (tinted icon tile + connector line), BulkBar (floating dark bar, shadow-pop), EmptyState.

Then build src/components/scout:
- Spark: the Scout mark (orange sparkle in a brand-soft tile), sizes 16/20/28.
- ScoutCard: border-brand-line card with a scout-head header strip (Spark + "Scout" + optional tag), body slot, footer actions.
- Confidence: 4-bar meter with a label (Low / Medium / High / Very high) and an accessible text value.
- InsightCard: tone stripe (red/amber/green), tag, confidence, title, text, primary + secondary actions (used by the Overview brief).
- RecommendationCard: "Scout recommends" + action, why, confidence, similar cases, impact, Apply / Alternatives / Dismiss (used by Exceptions).
- NLFilterBar: a search input with Spark that turns a typed sentence into removable filter chips (scripted from nlFilterDemo).
- ConfirmActionCard: what will change, a facts row, Confirm / Edit / Cancel. Nothing happens until Confirm; then a toast with Undo.
- ScoutChat pieces: user bubble, Scout message with a "thinking step" line, sources line and suggestion chips; composer with shadow-pop.

Add a /kit route showing every component, every tone, every channel and every Scout component, with a theme toggle so I can compare light and dark. Tokens only: no hex values in components.
Run build and lint, then fix everything.
```

## Prompt 3: App shell, rail, top bar and Ask Scout
```
Open reference/Main.dc.html and reference/Rail.dc.html. Build src/components/layout:
- Rail: charcoal 64px icon rail (bg-rail in both themes) with the Conduit logo mark, nav icons for every route in SCREENS.md with tooltips, a count badge on Exceptions (23), Scout near the bottom with the Spark, Settings and Maya's avatar at the very bottom. Active item = rail-2 tile with an orange indicator.
- TopBar: page title + breadcrumb on the left; centre "Ask Scout or search orders, SKUs, customers…" command bar with a ⌘K hint; right side theme toggle, notifications, and a primary "Create order" button.
- Ask Scout palette (shadcn Command, opens with ⌘K / Ctrl+K and from the bar): sections "Ask Scout" (suggested questions that navigate to /scout with the question prefilled), "Jump to order" (searches mock order IDs and customers), "Go to" (pages), "Actions" (scripted, toast).
- AppShell with an <Outlet/>, PageHeader, and DetailPanel (right panel on desktop, Sheet on small screens).
- Wire up routes.tsx with every route from SCREENS.md; unbuilt pages show a placeholder with their title.
- Below 1024px the rail becomes a bottom-sheet menu opened from a menu button in the top bar.
Build and lint.
```

## Prompt 4: Login and Overview
```
Open reference/Login.dc.html and reference/Main.dc.html. Build:
1. /login per SCREENS.md: split layout, sign-in form (email, password, "Continue with Google" and SSO buttons as toasts), right side preview panel with a Scout morning-brief teaser. Submitting navigates to / (no real auth).
2. / Overview per SCREENS.md, using overviewKpis, scoutBrief, ordersByHour, channelMix, pipeline and liveActivity:
   - Greeting header ("Good afternoon, Maya") with date + Cyber Week tag and actions.
   - Scout brief: a ScoutCard with the 4 InsightCards in a grid; each primary action shows a toast or navigates (href).
   - KPI row of 5.
   - Orders by hour: Recharts area (today, orange) vs dashed line (last Sunday), with the 2 pm spike callout.
   - Channel mix: stacked bar + table (orders, revenue, the TikTok +340% badge). Totals must equal 1,284 / $96,420.
   - Pipeline: 5 stage cards; Shipped highlighted.
   - Live activity feed.
Match the reference layout, spacing and copy. Check both themes. Build and lint.
```

## Prompt 5: Orders and Order detail
```
Open reference/Orders.dc.html and reference/OrderDetail.dc.html.
1. /orders: PageHeader with count; UnderlineTabs from orderTabs; NLFilterBar (typing or clicking the demo query shows the 3 chips and filters the mock list); Scout smart views (Likely to ship late, High fraud risk, Orders over $500) as toggles; filter chips; table of the 11 orders with checkbox, Mono order ID, time, customer avatar, ChannelBadge, items, Money total, payment, StatusTag, Mono warehouse, promise date (amber "late risk" marker when lateRisk) and fraud risk via riskTag(). Selecting rows shows the BulkBar (Print labels, Change warehouse, Hold, Ask Scout) with toasts. Rows link to /orders/:id. Pagination footer "Showing 11 of 1,284".
2. /orders/:id (build #OK-48213 from orderDetail; other IDs reuse the layout with that order's header data): header with status, actions; items card with ProductThumb, Mono SKU and bin, stock tags; totals; timeline; right column with Scout summary card (fraud score, predicted delivery + confidence, checks), customer card (VIP, 7 orders, $1,420, 0 returns), shipping card with the two carrier options (UPS marked "Scout pick", selectable).
Both themes, build and lint.
```

## Prompt 6: Exceptions
```
Open reference/Exceptions.dc.html. Build /exceptions from exceptions, exceptionCounts, exceptionKpis and exceptionAlternatives:
- KPI strip (23 open, $11,546 waiting, 41 auto-fixed today, median resolve 7 min −62%).
- Category list on the left with counts (All 23, Fraud 11, Address 5, Stock 3, Carrier 2, Payment 2); filtering works.
- Exception queue (list of cards) and a detail pane for the selected one: title, summary, signals list, RecommendationCard (action, why, Confidence, "similar" count, impact) and the alternatives.
- Apply resolves the item (removes it from the queue, decrements counts, toast with Undo that restores it). Keyboard: J/K to move, Enter to apply.
- "Resolve all similar" for items with similar > 0 opens a ConfirmActionCard dialog.
Both themes, build and lint.
```

## Prompt 7: Fulfillment and Shipments
```
Open reference/Fulfillment.dc.html and reference/Shipments.dc.html.
1. /fulfillment (LAX-1): KPI strip from fulfillmentKpis; Kanban board with columns Queued / Picking / Packing / Ready with dnd-kit drag between columns (wave cards from waves; W-34 carries a Scout badge); packingStations list (Slow + Idle states); readyByCarrier pickups; Scout wave plan card (wavePlan) with "Apply plan" behind a ConfirmActionCard; pickers leaderboard.
2. /shipments: KPI strip from shipmentKpis; network map as an inline SVG (960×520 viewBox) from network: warehouse nodes, region bubbles sized by volume, lanes coloured by state (Texas red, Southeast amber); delayPredictions as Scout cards with actions; carrier scorecard table (carriers) with score meters; recent shipments table with a 4-step progress tracker and the Scout ETA tag.
Both themes, build and lint.
```

## Prompt 8: Returns, Inventory and Customers
```
Open reference/Returns.dc.html, reference/Inventory.dc.html and reference/Customers.dc.html.
1. /returns: KPIs from returnKpis; return reasons bar list; Scout "why people return" insights (returnInsights) with actions; tabs from returnTabs; returns table with RMA in Mono, Scout check tag, refund, and the per-row action button (Approve / Review / Send replacement → toast + row status change).
2. /inventory: KPIs; Scout forecast card for LN-DUV-Q-SAG: Recharts chart with actual weeks (solid orange) and the forecast band (forecastLow → forecastHigh, soft fill) plus a "today" marker; reorder panel (184 available, 3 days cover, stockout Dec 9, the two POs and supplier) with "Draft POs" behind a ConfirmActionCard; stock table with per-warehouse counts, per-day sales, cover days via coverTone(), and the Scout tag.
3. /customers: segment cards (segments, selectable); customers table with avatar, channels, orders, LTV, last order, Scout "next order" prediction or "overdue N days", churn tag; win-back ScoutCard (winBack) with "Review email" opening a Sheet showing the drafted email.
Both themes, build and lint.
```

## Prompt 9: Analytics, Automations, Scout and Settings
```
Open reference/Analytics.dc.html, Automations.dc.html, Scout.dc.html and Settings.dc.html.
1. /analytics: date range segmented control; Scout summary card (analyticsSummary) with suggested questions that open /scout; KPI row (analyticsKpis); 30-day revenue chart (revenueDaily, this period vs previous dashed); revenue by channel; top products table; warehouse performance (EWR-2 flagged).
2. /automations: monthly impact strip (automationMonth); rules list (rules) with WHEN / IF / THEN chips, runs, impact, author, and a working on/off Switch (r4 paused); Scout suggested rules (ruleSuggestions) with "Create rule" (adds it to the list, toast) and Dismiss.
3. /scout: left history list (scoutHistory); chat that plays scoutDemo: the question, a thinking step, the answer with the DFW time-to-ship bar chart (Wed onward highlighted), the two reasons, action chips, sources. Sending the follow-up shows the ConfirmActionCard (~128 orders, +$153.60, 94% → 99%); Confirm → toast with Undo. Right side shows scoutPermissions. Accept ?q= from the Ask Scout palette.
4. /settings/channels: settings sub-nav; channel cards (salesChannels) with status tags and stats; Scout autonomy section: 3 radio cards (autonomyLevels), refund limit $100, cancel high-risk toggle with threshold, delay emails toggle, daily summary line. Save shows a toast.
Both themes, build and lint.
```

## Prompt 10: QA pass
```
Do a full QA pass against SCREENS.md and the reference files:
- Visit every route in light and dark at 1440px, 1024px and 390px. Fix overflow, wrapping, clipped tables and contrast problems.
- Check that every orange fill uses dark text, IDs/SKUs/tracking numbers use Mono, and no component has a hard-coded hex colour (except channel badges and product tints).
- Check the numbers match across screens (1,284 orders, $96,420, 23 exceptions, 184 duvet covers available, $2.74M).
- Keyboard: tab through each page, ⌘K palette, J/K on Exceptions, visible focus rings, aria-labels on icon buttons.
- Remove dead code and console logs. Run npm run build and npm run lint with zero warnings.
Give me a short list of what you changed.
```

## Optional: deploy
```
Prepare the project for Vercel: add a vercel.json rewrite so client-side routes work on refresh, make sure npm run build passes, and tell me the exact steps to deploy from GitHub.
```
