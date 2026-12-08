import { createElement, Fragment } from "react"
import { Link, useMatch, useNavigate } from "react-router-dom"
import { LogOut, Settings, UserRound } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { signOut } from "@/lib/session"
import { me } from "@/data/mock-data"
import { railGroups, scoutNav, settingsNav, type NavItem } from "@/lib/nav"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar } from "@/components/common/Avatar"
import { Spark } from "@/components/scout/Spark"
import { LogoMark } from "@/components/layout/LogoMark"

/** Overview is only active on "/" exactly. (/settings redirects to /settings/channels.) */
const isEnd = (item: NavItem) => item.to === "/"

function NavIcon({ item, active }: { item: NavItem; active: boolean }) {
  if (item === scoutNav) {
    // The Spark on charcoal: orange tile with a dark sparkle in both themes so it reads on the rail.
    return <Spark size={20} className="bg-brand text-on-brand" />
  }
  return createElement(item.icon, {
    "aria-hidden": true,
    strokeWidth: 1.8,
    className: cn("size-5", active && "text-brand"),
  })
}

function RailItem({ item }: { item: NavItem }) {
  // Active state from useMatch, not NavLink’s className function: TooltipTrigger (Slot) merges
  // className as a string and would drop a function.
  const isActive = useMatch({ path: item.to, end: isEnd(item) }) !== null
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Link
          to={item.to}
          aria-current={isActive ? "page" : undefined}
          className={cn(
            "relative flex w-[68px] shrink-0 flex-col items-center gap-1 rounded-[12px] pt-2 pb-[7px] text-[10.5px] leading-[13px] font-semibold tracking-[0.01em] transition-colors focus-visible:outline-offset-0",
            isActive
              ? "bg-rail-2 text-sidebar-accent-foreground before:absolute before:top-3 before:bottom-3 before:-left-2 before:w-[3px] before:rounded-r-[3px] before:bg-brand"
              : "text-rail-ink hover:bg-rail-2 hover:text-sidebar-accent-foreground",
          )}
        >
          <NavIcon item={item} active={isActive} />
          <span>{item.label}</span>
          {item.badge !== undefined && (
            <span className="num absolute top-1 right-2.5 inline-flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-brand px-1 text-[10px] font-extrabold text-on-brand">
              {item.badge}
              <span className="sr-only"> open</span>
            </span>
          )}
        </Link>
      </TooltipTrigger>
      <TooltipContent side="right" sideOffset={10}>
        {item.title}
        {item.badge !== undefined && ` · ${item.badge} open`}
      </TooltipContent>
    </Tooltip>
  )
}

function Separator() {
  return <span aria-hidden className="my-1.5 h-px w-9 shrink-0 bg-rail-2" />
}

/** Maya's avatar with a small account menu. */
export function AccountMenu({ align = "start", side = "right" }: { align?: "start" | "end"; side?: "right" | "top" | "bottom" }) {
  const navigate = useNavigate()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Account: ${me.name}`}
        className="shrink-0 cursor-pointer rounded-full focus-visible:outline-offset-2"
      >
        <Avatar initials={me.initials} tone={me.tone} name={me.name} size={32} className="ring-2 ring-rail-2" />
      </DropdownMenuTrigger>
      <DropdownMenuContent side={side} align={align} sideOffset={10} className="w-56">
        <DropdownMenuLabel className="normal-case tracking-normal">
          <span className="block text-[13px] font-bold text-ink">{me.name}</span>
          <span className="block text-[11.5px] font-medium text-ink-3">{me.role}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => toast("Profile settings come with the real backend")}>
          <UserRound />
          Profile
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => navigate("/settings/channels")}>
          <Settings />
          Settings
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={() => {
            signOut()
            navigate("/login")
          }}
        >
          <LogOut />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** 84px charcoal icon rail (charcoal in both themes). Desktop only; below 1024px see MobileNav. */
export function Rail() {
  return (
    <nav
      aria-label="Main"
      className="sticky top-0 hidden h-dvh w-[84px] shrink-0 flex-col items-center bg-rail pt-4 pb-3.5 lg:flex"
    >
      <Link to="/" aria-label="Conduit home" className="mb-3.5 shrink-0 rounded-[13px] focus-visible:outline-offset-2">
        <LogoMark />
      </Link>
      <div className="flex min-h-0 w-full flex-1 flex-col items-center gap-1 overflow-y-auto pl-2 pr-2 [scrollbar-width:none]">
        {railGroups.map((group, i) => (
          <Fragment key={i}>
            {i > 0 && <Separator />}
            {group.map((item) => (
              <RailItem key={item.to} item={item} />
            ))}
          </Fragment>
        ))}
        <span aria-hidden className="min-h-3 flex-1" />
        <RailItem item={scoutNav} />
        <RailItem item={settingsNav} />
      </div>
      <div className="mt-2 shrink-0">
        <AccountMenu />
      </div>
    </nav>
  )
}
