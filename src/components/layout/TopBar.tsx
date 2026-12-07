import { Fragment, useState } from "react"
import { Link } from "react-router-dom"
import { Bell, CalendarDays, ChevronDown, ChevronRight, Menu, Moon, Plus, Search, Sun } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { isMac, paletteShortcut } from "@/lib/platform"
import { useTheme } from "@/lib/theme"
import type { RouteMeta } from "@/lib/nav"
import { liveActivity, workspace } from "@/data/mock-data"
import { asTone } from "@/lib/series"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { Feed, FeedItem } from "@/components/common/FeedItem"
import { Spark } from "@/components/scout/Spark"


function Breadcrumb({ meta }: { meta: RouteMeta }) {
  const parents = meta.crumbs.slice(0, -1)
  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex min-w-0 items-center gap-1 truncate text-[11.5px] leading-4 text-ink-3">
        <li className="shrink-0">
          <Link to="/" className="rounded-[4px] hover:text-ink">
            {workspace.name}
          </Link>
        </li>
        {parents.map((crumb) => (
          <Fragment key={crumb.label}>
            <ChevronRight aria-hidden className="size-3 shrink-0" />
            <li className="shrink-0">
              {crumb.to ? (
                <Link to={crumb.to} className="rounded-[4px] hover:text-ink">
                  {crumb.label}
                </Link>
              ) : (
                crumb.label
              )}
            </li>
          </Fragment>
        ))}
        <li aria-hidden className="shrink-0">·</li>
        <li className="truncate">{meta.subtitle}</li>
      </ol>
    </nav>
  )
}

function Notifications() {
  const [unread, setUnread] = useState(true)
  return (
    <Popover>
      <Tooltip>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" aria-label={unread ? "Notifications, 5 unread" : "Notifications"} className="relative">
              <Bell strokeWidth={1.8} />
              {unread && <span aria-hidden className="absolute top-[7px] right-[7px] size-2 rounded-full bg-brand ring-2 ring-surface" />}
            </Button>
          </PopoverTrigger>
        </TooltipTrigger>
        <TooltipContent>Notifications</TooltipContent>
      </Tooltip>
      <PopoverContent align="end" className="w-[min(380px,calc(100vw-2rem))] gap-0 p-0">
        <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
          <p className="text-[14px] font-bold">Live activity</p>
          <Button size="xs" variant="ghost" disabled={!unread} onClick={() => setUnread(false)}>
            Mark all as read
          </Button>
        </div>
        <Feed className="max-h-[60vh] overflow-y-auto p-4">
          {liveActivity.map((a) => (
            <FeedItem key={a.text} icon={a.icon} tone={asTone(a.tone)} text={a.text} meta={a.meta} />
          ))}
        </Feed>
      </PopoverContent>
    </Popover>
  )
}

type TopBarProps = {
  meta: RouteMeta
  onOpenMenu: () => void
  onOpenPalette: () => void
}

/** 64px surface bar: menu (small screens), title + breadcrumb, Ask Scout command bar, date, theme, notifications, Create order. */
export function TopBar({ meta, onOpenMenu, onOpenPalette }: TopBarProps) {
  const { resolved, toggleTheme } = useTheme()
  const dark = resolved === "dark"

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b border-line bg-surface px-3 sm:gap-3.5 sm:px-5 lg:px-7">
      <Button variant="ghost" size="icon" aria-label="Open menu" onClick={onOpenMenu} className="lg:hidden">
        <Menu strokeWidth={1.8} />
      </Button>

      <div className="flex min-w-0 flex-1 flex-col md:flex-none md:basis-[260px] xl:basis-[300px]">
        <p className="truncate text-[16px] leading-[22px] font-bold tracking-[-0.02em] text-ink">{meta.title}</p>
        <Breadcrumb meta={meta} />
      </div>

      {/* Ask Scout command bar. Opens the palette; below md it collapses to an icon button. */}
      <div className="hidden flex-1 justify-center md:flex">
        <button
          type="button"
          onClick={onOpenPalette}
          aria-keyshortcuts={isMac ? "Meta+K" : "Control+K"}
          className="flex h-10 w-full max-w-[460px] cursor-pointer items-center gap-2.5 rounded-[12px] border border-line bg-sunken pr-1.5 pl-3 text-left text-[13px] text-ink-3 transition-colors hover:border-line-2 hover:bg-hover"
        >
          <Spark size={20} />
          <span className="min-w-0 flex-1 truncate">Ask Scout or search orders, SKUs, customers…</span>
          <kbd className="inline-flex h-[22px] shrink-0 items-center rounded-[6px] border border-line-2 bg-surface px-1.5 font-sans text-[11px] font-semibold text-ink-3">
            {paletteShortcut}
          </kbd>
        </button>
      </div>

      <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
        <Button variant="ghost" size="icon" aria-label="Ask Scout or search" onClick={onOpenPalette} className="md:hidden">
          <Search strokeWidth={1.8} />
        </Button>
        <Button variant="secondary" size="sm" className="hidden xl:inline-flex" onClick={() => toast("Date range picker arrives with the Overview screen")}>
          <CalendarDays aria-hidden strokeWidth={1.8} />
          Today<span className="font-medium text-ink-3">· Dec 6</span>
          <ChevronDown aria-hidden strokeWidth={1.8} />
        </Button>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
            >
              {dark ? <Sun strokeWidth={1.8} /> : <Moon strokeWidth={1.8} />}
            </Button>
          </TooltipTrigger>
          <TooltipContent>{dark ? "Light theme" : "Dark theme"}</TooltipContent>
        </Tooltip>
        <Notifications />
        <Button
          className={cn("ml-1")}
          onClick={() => toast.success("New order draft started", { description: "Order creation is scripted in this demo." })}
          aria-label="Create order"
        >
          <Plus aria-hidden strokeWidth={2} />
          <span className="hidden sm:inline">Create order</span>
        </Button>
      </div>
    </header>
  )
}
