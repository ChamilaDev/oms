import { createElement } from "react"
import { NavLink } from "react-router-dom"
import { cn } from "@/lib/utils"
import { me } from "@/data/mock-data"
import { allNav, scoutNav, type NavItem } from "@/lib/nav"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Avatar } from "@/components/common/Avatar"
import { Spark } from "@/components/scout/Spark"
import { LogoMark } from "@/components/layout/LogoMark"

function MobileNavItem({ item, onNavigate }: { item: NavItem; onNavigate: () => void }) {
  return (
    <li>
      <NavLink
        to={item.to}
        end={item.to === "/"}
        onClick={onNavigate}
        className={({ isActive }) =>
          cn(
            "relative flex h-[76px] flex-col items-center justify-center gap-1.5 rounded-[12px] border text-[11.5px] font-semibold transition-colors",
            isActive ? "border-brand-line bg-brand-soft text-ink" : "border-line bg-sunken text-ink-2 hover:bg-hover hover:text-ink",
          )
        }
      >
        {({ isActive }) => (
          <>
            {item === scoutNav ? (
              <Spark size={20} />
            ) : (
              createElement(item.icon, { "aria-hidden": true, strokeWidth: 1.8, className: cn("size-5", isActive ? "text-brand-text" : "text-ink-3") })
            )}
            {item.title}
            {item.badge !== undefined && (
              <span className="num absolute top-1.5 right-1.5 inline-flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-brand px-1 text-[10px] font-extrabold text-on-brand">
                {item.badge}
                <span className="sr-only"> open</span>
              </span>
            )}
          </>
        )}
      </NavLink>
    </li>
  )
}

/** Below 1024px the rail becomes this bottom-sheet menu, opened from the top bar. */
export function MobileNav({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const close = () => onOpenChange(false)
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="gap-0">
        <SheetHeader className="flex-row items-center gap-3">
          <LogoMark size={32} />
          <div className="min-w-0">
            <SheetTitle>Conduit</SheetTitle>
            <SheetDescription>Oakline Home · {me.name}</SheetDescription>
          </div>
        </SheetHeader>
        <nav aria-label="Main" className="overflow-y-auto px-5 py-4">
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
            {allNav.map((item) => (
              <MobileNavItem key={item.to} item={item} onNavigate={close} />
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-3 border-t border-line px-5 py-3.5">
          <Avatar initials={me.initials} tone={me.tone} name={me.name} size={32} />
          <div className="min-w-0">
            <p className="truncate text-[13px] font-bold">{me.name}</p>
            <p className="truncate text-[11.5px] text-ink-3">{me.role}</p>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
