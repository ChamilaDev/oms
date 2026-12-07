import { Suspense, useEffect, useState } from "react"
import { Outlet, useLocation } from "react-router-dom"
import { routeMeta } from "@/lib/nav"
import { Rail } from "@/components/layout/Rail"
import { TopBar } from "@/components/layout/TopBar"
import { MobileNav } from "@/components/layout/MobileNav"
import { CommandPalette } from "@/components/layout/CommandPalette"

function PageFallback() {
  return (
    <div role="status" className="flex flex-1 items-center justify-center py-24 text-[12.5px] text-ink-3">
      Loading…
    </div>
  )
}

/** Rail + TopBar around every screen except /login. Owns the mobile menu and the ⌘K palette. */
export function AppShell() {
  const { pathname } = useLocation()
  const meta = routeMeta(pathname)
  const [menuOpen, setMenuOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)

  useEffect(() => {
    document.title = `${meta.title} · Conduit`
  }, [meta.title])

  // New page → start at the top.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  // ⌘K / Ctrl+K toggles the palette from anywhere.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setPaletteOpen((open) => !open)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  return (
    <div className="flex min-h-dvh bg-bg">
      <a
        href="#main"
        className="sr-only z-50 rounded-sm bg-surface px-3 py-2 text-[13px] font-semibold text-ink shadow-pop focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Rail />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar meta={meta} onOpenMenu={() => setMenuOpen(true)} onOpenPalette={() => setPaletteOpen(true)} />
        <main id="main" tabIndex={-1} className="flex min-w-0 flex-1 flex-col outline-none">
          <Suspense fallback={<PageFallback />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
      <MobileNav open={menuOpen} onOpenChange={setMenuOpen} />
      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </div>
  )
}
