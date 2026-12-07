# Conduit screens

| Route | Screen | Reference |
|---|---|---|
| /login | Sign in (no shell) | Login.dc.html |
| / | Overview | Main.dc.html |
| /orders | Orders | Orders.dc.html |
| /orders/:id | Order detail (built for `OK-48213`; others reuse the template) | OrderDetail.dc.html |
| /exceptions | Exceptions (Scout triage inbox) | Exceptions.dc.html |
| /fulfillment | Fulfillment board (LAX-1 / EWR-2 / DFW-1) | Fulfillment.dc.html |
| /shipments | Shipments | Shipments.dc.html |
| /returns | Returns | Returns.dc.html |
| /inventory | Inventory | Inventory.dc.html |
| /customers | Customers | Customers.dc.html |
| /analytics | Analytics | Analytics.dc.html |
| /automations | Automations | Automations.dc.html |
| /scout | Scout AI chat | Scout.dc.html |
| /settings/channels | Settings → Sales channels (+ Scout autonomy); /settings redirects here | Settings.dc.html |

All screens except /login use the AppShell (Rail + TopBar). Rail: Rail.dc.html. The top bar title/subtitle come from the route (e.g. "Fulfillment · LAX-1 · Los Angeles").

## 1. Sign in
Two columns. Left (surface): logo + "Book a demo", "Sign in to Conduit", the **Explore the demo workspace** card (brand-soft, Spark, → /), divider, work email (focused), password + "Forgot password?", orange Sign in (→ /), Google + SSO buttons, footer with status dot. Right (charcoal): a large orange ring shape top-right, "Meet Scout, your operations co-pilot" tag, headline "Catch problems before your customers do.", paragraph, a sample Scout insight card (46 parcels at risk in Texas, Reroute / Dismiss) and 3 stats.

## 2. Overview
Header "Good afternoon, Maya" + Cyber Week line; Segmented Today/7 days/30 days, Export, Create order.
**Scout brief** (ScoutCard with header "Scout found 4 things that need you today", Refresh, Open exceptions): 4 insight cards in a row from `scoutBrief`.
5 KPI cards (`overviewKpis`). Row 1.7/1: **Orders by hour** area chart (today vs last Sunday, dashed) with a Scout callout on the 2 pm spike · **Channel mix** stacked bar + 5 channel rows (badge, orders, revenue, legend dot; TikTok shows a +340% tag). **Fulfillment pipeline**: 5 stage tiles (New / Picking / Packing / Ready to ship / Shipped) with SLA tags and meters; Shipped tile is brand-soft. Row 1.7/1: **Recent orders** table (Scout risk column) · **Live activity** feed.

## 3. Orders
Header + Import / Export / Create order. Underline tabs with counts (`orderTabs`). **NL filter bar** ("Amazon orders over $200 not shipped within 2 days" → 3 parsed chips + Apply). Smart views row: 3 `ai` chips (Likely to ship late 3, High fraud risk 11, Orders over $500 42) that toggle filters; Channel / Warehouse selects, + Filter, sort. Table columns: checkbox, Order (mono + time), Customer, Channel badge, Items, Total, Payment, Status, Warehouse (mono), Promise (amber "· at risk" when late), Scout risk ("Low 4" outline / "Fraud 87" red / amber 50–69). Selecting rows shows the **bulk bar** (Print labels, Create wave, Move warehouse, Ask Scout, ✕). Pagination footer.

## 4. Order detail (#OK-48213)
Header: back, mono H1, tags (Paid, Picking, Shopify), meta line; prev/next, Print, Refund, More, **Mark as packed**.
Left: **Items** card (3 rows: thumb, name, SKU + bin in mono, stock/picked tag, qty × price, total) + totals well (subtotal $228, shipping $0, tax $20, total $248, card + captured time). **Timeline** with a note composer and 5 events (Scout routing event uses the orange icon).
Right: **Scout summary** ScoutCard (one-paragraph summary, Fraud risk 4/100 Low, Predicted delivery Tue Dec 8 · 94%, 3 check/warn lines, "Draft update to Priya", "Ask about this order"); **Customer** card (VIP, 7 orders, $1,420, 0 returns); **Shipping** card (verified address, carrier options with Scout's pick highlighted in brand-soft).

## 5. Exceptions (signature AI screen)
Header with live open count + "fixed automatically today"; Auto-resolve rules, Resolve all low-risk. 4 KPI cards. Category chips with counts (All 23, Fraud risk 11, Address issues 5, Stock conflicts 3, Carrier delays 2, Payment failed 2).
Two columns: left **list** (400px, sorted by impact; each item: icon, order ref, age, title, severity tag, who · amount; selected = brand-soft + 3px orange inset; resolved = faded + strikethrough). Right: **detail card** (tags, title, summary, "Signals Scout used" list) → **Recommended** ScoutCard (action, why, impact well, primary action + "Apply to N similar" + "Choose another action"; resolved state with Undo) → **Other options** card. Data: `exceptions`.

## 6. Fulfillment
Header with warehouse Segmented (LAX-1/EWR-2/DFW-1), Print pick lists, New wave. 5 KPI cards (to ship before pickup with meter, pick rate, pack rate, accuracy, on shift with AvatarStack). Board with 4 columns (Queued waves · Picking · Packing stations · Ready to ship by carrier) + right column: **Scout wave plan** ScoutCard (walking saved, finish time, 3 steps, Apply plan) and a Pickers leaderboard. Wave cards can be dragged between Queued and Picking (dnd-kit); "Release" moves a wave to Picking.

## 7. Shipments
Header with In transit / Delivered / Problems Segmented. 5 KPIs (Predicted late is a Scout KPI with a Spark). Row: **Shipping network** card (SVG: three orange warehouse pills, region nodes sized by volume, curved lanes; on-time grey, watch amber dashed, delayed red dashed; legend) · **Delay predictions** ScoutCard (3 items with actions). **Carrier scorecard** table with Scout score meters + a Scout suggestion tag. **Recent shipments** table (mono tracking, 4-step progress bars, ETA, Scout tag).

## 8. Returns
4 KPIs. Row: **Why customers return** bar list · **What Scout learned from return notes** (3 product insights with thumbs and soft actions). Tabs (Needs review 62…). Table with RMA (mono), order, customer, item, reason, **Scout photo check** tag, refund, requested, action.

## 9. Inventory
4 KPIs. Row: **forecast chart** for Linen Duvet Cover (weekly units; solid actual + orange dashed forecast with an 80% range band) · **Reorder now** ScoutCard (available 184, 3 days of cover, 9-day lead time, two suggested POs, Create both POs). **Stock by SKU** table (per-warehouse columns, sold/day, days-of-cover meter coloured by risk, Scout action tag).

## 10. Customers
Row of 4 **Scout segment** cards (VIP selected). Search + chips. Table: customer, channel badges, orders, lifetime value, last order, **Scout: next order** (or "Overdue by N days" in amber), churn risk tag, action ("Win back" soft button for at-risk). Bottom ScoutCard: win back 412 VIPs, Preview email / Send to Klaviyo.

## 11. Analytics
**Scout's 30-day summary** ScoutCard (paragraph with bold figures + 3 follow-up question chips). 5 KPIs. Row: Revenue per day area chart (vs previous, dashed) · Revenue by channel bars. Row: Top products table · Fulfillment by warehouse bars + a Scout tip well.

## 12. Automations
Header with active count; NL rule builder bar ("Build rule"). Left: rule cards (icon, name, "Suggested by Scout" tag when applicable, creator · runs · impact, status tag, **switch**; When / If / Then wells, Then in brand-soft). Right: **Scout noticed you repeat these** (3 suggestions, Dismiss / Add rule → added as drafts with a green confirmation) and a "This month" stats card.

## 13. Scout chat
Left (270px): New conversation, history grouped Today / This week, "What Scout can do" permissions well with a Permissions link. Centre: conversation — user bubbles (charcoal), Scout messages with the 32px Spark, a "Looked at…" step line, an answer with an inline bar chart card, numbered reasons, action buttons, sources line; then a **Confirm action** ScoutCard. Composer pinned at the bottom with 3 suggestion chips, attach button, a removable DFW-1 context chip and an orange send button. Sending appends a canned reply after a typing indicator.

## 14. Settings → Sales channels
Settings nav (Workspace / Account groups). 4 channel cards (badge, name, account, sync status tag, 3 stat wells). **How much Scout can do on its own** ScoutCard: 3 selectable autonomy levels (Suggest only / Fix low-risk issues (selected) / Full autopilot), refund limit input ($100), switches for cancelling high-risk orders (≥ 90), delay emails, daily Slack summary.
