import { lazy, Suspense } from "react"
import { Navigate, Route, Routes } from "react-router-dom"
import { AppShell } from "@/components/layout/AppShell"
import { RequireSession } from "@/components/layout/RequireSession"

// Every route in SCREENS.md. Each screen is its own chunk; unbuilt ones use the placeholder
// (swap the element for the real page as each screen lands).
const Placeholder = lazy(() => import("@/features/placeholder/PlaceholderPage"))
const LoginPage = lazy(() => import("@/features/auth/LoginPage"))
const OverviewPage = lazy(() => import("@/features/overview/OverviewPage"))
const OrdersPage = lazy(() => import("@/features/orders/OrdersPage"))
const OrderDetailPage = lazy(() => import("@/features/order-detail/OrderDetailPage"))
const ExceptionsPage = lazy(() => import("@/features/exceptions/ExceptionsPage"))
const FulfillmentPage = lazy(() => import("@/features/fulfillment/FulfillmentPage"))
const ShipmentsPage = lazy(() => import("@/features/shipments/ShipmentsPage"))
const ReturnsPage = lazy(() => import("@/features/returns/ReturnsPage"))
const InventoryPage = lazy(() => import("@/features/inventory/InventoryPage"))
const CustomersPage = lazy(() => import("@/features/customers/CustomersPage"))
const AnalyticsPage = lazy(() => import("@/features/analytics/AnalyticsPage"))
const AutomationsPage = lazy(() => import("@/features/automations/AutomationsPage"))
const ScoutPage = lazy(() => import("@/features/scout/ScoutPage"))
const SettingsPage = lazy(() => import("@/features/settings/SettingsPage"))
const KitPage = lazy(() => import("@/features/kit/KitPage"))

function RouteFallback() {
  return (
    <div role="status" className="flex min-h-dvh items-center justify-center text-[12.5px] text-ink-3">
      Loading…
    </div>
  )
}

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        {/* No shell */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/kit" element={<KitPage />} />

        <Route
          element={
            <RequireSession>
              <AppShell />
            </RequireSession>
          }
        >
          <Route index element={<OverviewPage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="orders/:id" element={<OrderDetailPage />} />
          <Route path="exceptions" element={<ExceptionsPage />} />
          <Route path="fulfillment" element={<FulfillmentPage />} />
          <Route path="shipments" element={<ShipmentsPage />} />
          <Route path="returns" element={<ReturnsPage />} />
          <Route path="inventory" element={<InventoryPage />} />
          <Route path="customers" element={<CustomersPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="automations" element={<AutomationsPage />} />
          <Route path="scout" element={<ScoutPage />} />
          <Route path="settings" element={<Navigate to="/settings/channels" replace />} />
          <Route path="settings/:section" element={<SettingsPage />} />
          <Route path="*" element={<Placeholder />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
