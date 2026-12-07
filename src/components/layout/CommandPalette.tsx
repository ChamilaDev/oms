import { createElement, useState } from "react"
import { useNavigate } from "react-router-dom"
import { CornerDownLeft, Download, Moon, PackagePlus, Plus, Printer, ShieldCheck } from "lucide-react"
import { toast } from "sonner"
import { analyticsQuestions, orders, scoutDemo } from "@/data/mock-data"
import { allNav, orderPath, scoutNav } from "@/lib/nav"
import { toggleTheme } from "@/lib/theme"
import { usd } from "@/lib/format"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command"
import { StatusTag } from "@/components/common/StatusTag"
import { ChannelBadge } from "@/components/common/ChannelBadge"
import { Mono } from "@/components/common/Mono"
import { Spark } from "@/components/scout/Spark"

const scoutQuestions = [scoutDemo.question, ...scoutDemo.suggestions, ...analyticsQuestions]

/** Actions are scripted: each one only shows a toast (they would reach a server). */
const actions = [
  { label: "Create order", icon: Plus, message: "New order draft started" },
  { label: "Print pick lists for LAX-1", icon: Printer, message: "Pick lists sent to the LAX-1 printer" },
  { label: "New wave at LAX-1", icon: PackagePlus, message: "Wave W-37 drafted at LAX-1. Add orders from the Fulfillment board." },
  { label: "Export today’s orders as CSV", icon: Download, message: "Export started. 1,284 orders." },
  { label: "Review low-risk exceptions", icon: ShieldCheck, message: "Scout found 9 low-risk exceptions. Open Exceptions to approve them." },
]

type CommandPaletteProps = { open: boolean; onOpenChange: (open: boolean) => void }

/** ⌘K / Ctrl+K palette: Ask Scout · Jump to order · Go to · Actions. */
export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const navigate = useNavigate()
  const [search, setSearch] = useState("")

  const run = (fn: () => void) => {
    onOpenChange(false)
    setSearch("")
    fn()
  }
  const ask = (question: string) => run(() => navigate(`${scoutNav.to}?q=${encodeURIComponent(question)}`))
  const typed = search.trim()

  return (
    <CommandDialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next)
        if (!next) setSearch("")
      }}
      title="Ask Scout or search"
      description="Ask Scout a question, jump to an order, go to a page or run an action."
    >
      <Command loop>
        <CommandInput value={search} onValueChange={setSearch} placeholder="Ask Scout or search orders, SKUs, customers…" />
        <CommandList>
          <CommandEmpty>No matches. Press Enter on “Ask Scout” to ask anyway.</CommandEmpty>

          <CommandGroup heading="Ask Scout">
            {typed && (
              // Always shown while typing, so any sentence can go to Scout.
              <CommandItem forceMount value={`ask-typed ${typed}`} onSelect={() => ask(typed)}>
                <Spark size={20} />
                <span className="min-w-0 flex-1 truncate">
                  Ask Scout: <b className="font-semibold">“{typed}”</b>
                </span>
                <CommandShortcut>
                  <CornerDownLeft className="size-3" />
                </CommandShortcut>
              </CommandItem>
            )}
            {scoutQuestions.map((q) => (
              <CommandItem key={q} value={`ask ${q}`} onSelect={() => ask(q)}>
                <Spark size={20} variant="soft" />
                <span className="min-w-0 flex-1 truncate">{q}</span>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />

          <CommandGroup heading="Jump to order">
            {orders.map((o) => (
              <CommandItem
                key={o.id}
                value={`order ${o.id} ${o.id.replace("#", "")} ${o.customer} ${o.status}`}
                onSelect={() => run(() => navigate(orderPath(o.id)))}
              >
                <ChannelBadge channel={o.channel} size={18} />
                <Mono className="w-[118px] shrink-0 text-ink">{o.id}</Mono>
                <span className="min-w-0 flex-1 truncate text-ink-2">{o.customer}</span>
                <span className="num hidden text-[12px] text-ink-3 sm:inline">{usd(o.total)}</span>
                <StatusTag label={o.status} />
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />

          <CommandGroup heading="Go to">
            {allNav.map((item) => (
              <CommandItem
                key={item.to}
                value={`go ${item.title} ${item.label} ${item.keywords ?? ""}`}
                onSelect={() => run(() => navigate(item.to))}
              >
                {item === scoutNav ? <Spark size={20} variant="soft" /> : createElement(item.icon, { "aria-hidden": true, strokeWidth: 1.8 })}
                <span className="flex-1">{item.title}</span>
                <span className="hidden text-[11.5px] text-ink-3 sm:inline">{item.subtitle}</span>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />

          <CommandGroup heading="Actions">
            {actions.map((a) => (
              <CommandItem key={a.label} value={`action ${a.label}`} onSelect={() => run(() => toast(a.message))}>
                {createElement(a.icon, { "aria-hidden": true, strokeWidth: 1.8 })}
                {a.label}
              </CommandItem>
            ))}
            <CommandItem value="action toggle theme dark light mode" onSelect={() => run(toggleTheme)}>
              <Moon aria-hidden strokeWidth={1.8} />
              Toggle light / dark theme
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  )
}
