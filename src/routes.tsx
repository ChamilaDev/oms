import { lazy, Suspense } from "react"
import { Navigate, Route, Routes } from "react-router-dom"

// Each screen is its own chunk. Screens are added here as they are built (see SCREENS.md);
// until then everything lands on the kit.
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
        <Route path="/kit" element={<KitPage />} />
        <Route path="*" element={<Navigate to="/kit" replace />} />
      </Routes>
    </Suspense>
  )
}
