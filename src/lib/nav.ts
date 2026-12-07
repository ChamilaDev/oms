// Every route in SCREENS.md: rail label, page title, top-bar subtitle and icon.
import {
  ChartNoAxesColumn,
  ClipboardList,
  LayoutDashboard,
  PackageCheck,
  Settings,
  Sparkles,
  TriangleAlert,
  Truck,
  Undo2,
  Users,
  Warehouse,
  Workflow,
  type LucideIcon,
} from "lucide-react"
import { exceptionKpis, orderTabs, rules, shipmentKpis, inventoryKpis, returnKpis, warehouses } from "@/data/mock-data"
import { num } from "@/lib/format"

export type NavItem = {
  /** Route path. */
  to: string
  /** Short rail label (10.5px under the icon). */
  label: string
  /** Full page title (top bar, tooltip, palette). */
  title: string
  /** One line under the title in the top bar. */
  subtitle: string
  icon: LucideIcon
  /** Orange count badge on the rail. */
  badge?: number
  /** Reference design file, shown on placeholder pages. */
  reference: string
  /** Extra words the palette matches on. */
  keywords?: string
}

const totalOrders = orderTabs.find((t) => t.label === "All")?.count ?? 0
const lax = warehouses[0]

export const overviewNav: NavItem = {
  to: "/",
  label: "Overview",
  title: "Overview",
  subtitle: "Sunday, 6 December",
  icon: LayoutDashboard,
  reference: "Main.dc.html",
  keywords: "home dashboard today",
}

/** Rail groups: separators after Overview and after Customers. */
export const railGroups: NavItem[][] = [
  [overviewNav],
  [
    { to: "/orders", label: "Orders", title: "Orders", subtitle: `${num(totalOrders)} today across 5 channels`, icon: ClipboardList, reference: "Orders.dc.html" },
    { to: "/exceptions", label: "Exceptions", title: "Exceptions", subtitle: `${exceptionKpis.open} open · ${exceptionKpis.autoFixedToday} fixed automatically today`, icon: TriangleAlert, badge: exceptionKpis.open, reference: "Exceptions.dc.html", keywords: "fraud address issues triage" },
    { to: "/fulfillment", label: "Fulfil", title: "Fulfillment", subtitle: `${lax.code} · ${lax.city}`, icon: PackageCheck, reference: "Fulfillment.dc.html", keywords: "waves picking packing warehouse board" },
    { to: "/shipments", label: "Shipping", title: "Shipments", subtitle: `${num(shipmentKpis.inTransit)} in transit · ${shipmentKpis.predictedLate} predicted late`, icon: Truck, reference: "Shipments.dc.html", keywords: "carriers tracking delivery" },
    { to: "/returns", label: "Returns", title: "Returns", subtitle: `${returnKpis.open} open · ${returnKpis.waiting} need review`, icon: Undo2, reference: "Returns.dc.html", keywords: "rma refunds" },
    { to: "/inventory", label: "Stock", title: "Inventory", subtitle: `${inventoryKpis.skus} SKUs · 3 warehouses`, icon: Warehouse, reference: "Inventory.dc.html", keywords: "stock skus reorder forecast" },
    { to: "/customers", label: "Customers", title: "Customers", subtitle: "Segments and lifetime value", icon: Users, reference: "Customers.dc.html", keywords: "vip churn segments" },
  ],
  [
    { to: "/analytics", label: "Insights", title: "Analytics", subtitle: "Last 30 days · Nov 7 – Dec 6", icon: ChartNoAxesColumn, reference: "Analytics.dc.html", keywords: "reports revenue insights" },
    { to: "/automations", label: "Automate", title: "Automations", subtitle: `${rules.filter((r) => r.active).length} active rules`, icon: Workflow, reference: "Automations.dc.html", keywords: "rules workflows" },
  ],
]

export const scoutNav: NavItem = {
  to: "/scout",
  label: "Scout",
  title: "Scout",
  subtitle: "Your operations co-pilot",
  icon: Sparkles,
  reference: "Scout.dc.html",
  keywords: "ai assistant chat ask",
}

export const settingsNav: NavItem = {
  to: "/settings/channels",
  label: "Settings",
  title: "Settings",
  subtitle: "Sales channels",
  icon: Settings,
  reference: "Settings.dc.html",
  keywords: "channels autonomy permissions",
}

/** Settings sub-nav. Only Sales channels is built; Scout AI points at the autonomy section on that page. */
export const settingsSections: { group: string; items: { slug: string; label: string }[] }[] = [
  {
    group: "Workspace",
    items: [
      { slug: "channels", label: "Sales channels" },
      { slug: "warehouses", label: "Warehouses" },
      { slug: "carriers", label: "Carriers & rates" },
      { slug: "returns", label: "Return policy" },
      { slug: "scout", label: "Scout AI" },
    ],
  },
  {
    group: "Account",
    items: [
      { slug: "team", label: "Team & roles" },
      { slug: "notifications", label: "Notifications" },
      { slug: "billing", label: "Billing" },
      { slug: "api", label: "API & webhooks" },
    ],
  },
]
export const settingsSection = (slug: string | undefined) => settingsSections.flatMap((g) => g.items).find((i) => i.slug === slug)

/** Every page, in rail order. */
export const allNav: NavItem[] = [...railGroups.flat(), scoutNav, settingsNav]

export type RouteMeta = { title: string; subtitle: string; crumbs: { label: string; to?: string }[]; reference?: string }

/** Title, subtitle and breadcrumb for the top bar, from the current path. */
export function routeMeta(pathname: string): RouteMeta {
  const orderMatch = pathname.match(/^\/orders\/([^/]+)$/)
  if (orderMatch) {
    const id = `#${decodeURIComponent(orderMatch[1])}`
    return {
      title: `Order ${id}`,
      subtitle: "Order detail",
      crumbs: [{ label: "Orders", to: "/orders" }, { label: id }],
      reference: "OrderDetail.dc.html",
    }
  }
  if (pathname.startsWith("/settings")) {
    const section = settingsSection(pathname.split("/")[2])?.label ?? "Sales channels"
    return { title: "Settings", subtitle: section, crumbs: [{ label: "Settings", to: "/settings/channels" }, { label: section }], reference: settingsNav.reference }
  }
  const item = allNav.find((n) => n.to === pathname)
  if (item) return { title: item.title, subtitle: item.subtitle, crumbs: [{ label: item.title }], reference: item.reference }
  return { title: "Page not found", subtitle: "This page doesn’t exist", crumbs: [{ label: "Not found" }] }
}

/** "#OK-48213" → "/orders/OK-48213" */
export const orderPath = (id: string): string => `/orders/${encodeURIComponent(id.replace(/^#/, ""))}`
