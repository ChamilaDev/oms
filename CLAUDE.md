# Conduit — project rules for Claude Code

Conduit is a **front-end-only** order management system (OMS) dashboard with a built-in AI assistant called **Scout**. The demo workspace is **Oakline Home**, a homeware brand selling on Shopify, Amazon, TikTok Shop, a wholesale portal and retail stores, shipping from three US warehouses (LAX-1, EWR-2, DFW-1). The signed-in user is **Maya Johnson, Head of Operations**. Today is **Sunday 6 December 2026, Cyber Week day 6**.
There is **no backend**. All data comes from typed mock data in `src/data/`. Do not add APIs, auth, databases or servers. Scout's answers and suggestions are scripted from mock data, not real model calls.

## Read these first
- `DESIGN.md` — the design system. Follow it exactly. Warm neutrals, ONE confident orange, a charcoal icon rail, Plus Jakarta Sans + JetBrains Mono.
- `SCREENS.md` — every screen, its route and its content.
- `design-system/globals.css` — the theme (light + dark). Copy to `src/index.css`.
- `design-system/status.ts` — status tones, channel and avatar styles. Copy to `src/lib/status.ts`.
- `mock-data/mock-data.ts` — all sample data. Copy to `src/data/mock-data.ts`.
- `reference/*.dc.html` — the approved designs as HTML. Open the matching file before building a screen and match its layout, content and copy. They use plain CSS classes from `reference/cd.css`; rebuild them with Tailwind + shadcn, don't paste the HTML.

## Stack
- Vite + React 18+ + TypeScript (strict)
- Tailwind CSS v4 + shadcn/ui (https://ui.shadcn.com/docs/installation/vite)
- React Router
- lucide-react icons (stroke 1.8, size 14–20)
- Recharts (via the shadcn `chart` component)
- @dnd-kit/core + @dnd-kit/sortable (fulfillment board)
- sonner for toasts
- Fonts: Plus Jakarta Sans (400–800) and JetBrains Mono (400/500) from Google Fonts

## Folder structure
```
src/
  components/ui/       shadcn components (restyled to DESIGN.md)
  components/layout/   AppShell, Rail, TopBar (with Ask Scout command bar), PageHeader, DetailPanel
  components/common/   StatusTag, ChannelBadge, Avatar, AvatarStack, ProductThumb, KpiCard, Delta, Card, Meter, StackedBar, Legend,
                       Segmented, UnderlineTabs, FilterChip, Mono, Money, FeedItem, EmptyState, BulkBar
  components/scout/    Spark (AI mark), ScoutCard (orange-bordered AI card with tinted header), Confidence (4-bar meter),
                       InsightCard, RecommendationCard, NLFilterBar, ScoutChat, ConfirmActionCard
  features/<area>/     auth, overview, orders, order-detail, exceptions, fulfillment, shipments, returns, inventory, customers,
                       analytics, automations, scout, settings
  data/                mock-data.ts (+ selectors)
  lib/                 utils.ts, theme.ts, status.ts, format.ts
  routes.tsx
```

## Rules
- Theme tokens only (`bg-surface`, `text-ink-2`, `border-line`, `bg-brand`, `text-brand-text`…). No hex values in components; the only exceptions are channel badge colours and product-thumb tints, which come from `status.ts` / mock data.
- **Orange fills carry dark text** (`text-on-brand`, #1c1917). Never white text on orange: it fails contrast. Orange *text* on light backgrounds uses `text-brand-text` (#c2410c).
- Every screen must look right in **light and dark**. The moon/sun button in the top bar toggles `.dark` on `<html>` (saved in localStorage; default = system). The rail is charcoal in both modes.
- Order IDs, SKUs, bin locations, warehouse codes and tracking numbers always render in JetBrains Mono (`Mono` component). Money uses `Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })`; compact KPIs as `$2.74M`, `$96,420`.
- Statuses render through `StatusTag` (pill, tinted bg, 6px dot) using `toneFor()`. Don't invent colours.
- **Scout is everywhere but always clearly marked:** every AI element uses the `Spark` mark and/or the `ScoutCard` style, shows its confidence or its sources where it makes a claim, and never changes data without a visible confirm step (or a rule the user turned on).
- Shadows: `shadow-xs` on cards/buttons, `shadow-pop` for floating things only (popovers, bulk bar, chart callouts, composer). No gradients except the subtle area-chart fill.
- Accessible: real buttons/links/labels, `aria-label` on icon buttons, `role="switch"` + `aria-checked` on toggles, visible focus rings (2px orange), contrast ≥ 4.5:1.
- Responsive: below 1024px the rail becomes a bottom-sheet menu opened from the top bar; multi-column layouts stack; tables scroll inside their card; side panels become Sheets.
- Interactions are local state only (filters, selection, drag, toggles, resolve/undo). Actions that would reach a server show a toast.
- No `any`. After each screen run `npm run build` and `npm run lint` and fix every error.
