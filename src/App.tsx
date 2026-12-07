// Temporary kit preview so the restyled shadcn components can be checked in light and dark.
// Replaced by routes.tsx + AppShell when the screens are built.
import { useState } from "react"
import { Moon, Sparkles, Sun } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Switch } from "@/components/ui/switch"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useTheme } from "@/lib/theme"
import { usd, usdCompact, signedPct } from "@/lib/format"
import { me, workspace } from "@/data/mock-data"

export default function App() {
  const { resolved, toggleTheme } = useTheme()
  const [checked, setChecked] = useState(true)
  const [autopilot, setAutopilot] = useState(true)

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-5 p-7">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1>Conduit kit</h1>
          <p className="text-ink-2">
            {workspace.name} · signed in as {me.name}, {me.role}
          </p>
        </div>
        <Button
          variant="secondary"
          size="icon"
          onClick={toggleTheme}
          aria-label={resolved === "dark" ? "Switch to light theme" : "Switch to dark theme"}
        >
          {resolved === "dark" ? <Sun strokeWidth={1.8} /> : <Moon strokeWidth={1.8} />}
        </Button>
      </header>

      <section className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-[18px] shadow-xs">
        <h2>Buttons</h2>
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={() => toast.success("Order OK-48213 marked as packed")}>Mark as packed</Button>
          <Button variant="secondary">Export</Button>
          <Button variant="ghost">Cancel</Button>
          <Button variant="ink">Apply</Button>
          <Button variant="soft">
            <Sparkles strokeWidth={1.8} /> Ask Scout
          </Button>
          <Button size="sm">Small primary</Button>
          <Button size="sm" variant="secondary">
            Small secondary
          </Button>
        </div>

        <h2>Fields</h2>
        <div className="flex flex-wrap items-center gap-4">
          <Input className="max-w-xs" placeholder="Search orders, SKUs, customers…" aria-label="Search" />
          <label className="flex items-center gap-2 text-[13px]">
            <Checkbox checked={checked} onCheckedChange={(v) => setChecked(v === true)} /> Select order
          </label>
          <label className="flex items-center gap-2 text-[13px]">
            <Switch checked={autopilot} onCheckedChange={setAutopilot} /> Delay emails
          </label>
        </div>

        <h2>Tabs, badges, meter</h2>
        <Tabs defaultValue="today">
          <TabsList>
            <TabsTrigger value="today">Today</TabsTrigger>
            <TabsTrigger value="7d">7 days</TabsTrigger>
            <TabsTrigger value="30d">30 days</TabsTrigger>
          </TabsList>
        </Tabs>
        <Tabs defaultValue="all">
          <TabsList variant="line">
            <TabsTrigger value="all">
              All <span data-slot="tab-count">1,284</span>
            </TabsTrigger>
            <TabsTrigger value="unfulfilled">
              Unfulfilled <span data-slot="tab-count">312</span>
            </TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex flex-wrap items-center gap-2">
          <Badge>VIP</Badge>
          <Badge variant="outline">Low 4</Badge>
          <Badge variant="destructive">Fraud 87</Badge>
          <span className="num text-ink-2">
            {usdCompact(2_740_000)} · {usdCompact(96_420)} · {usd(248)} · {signedPct(18, 0)} · {signedPct(-3.4)}
          </span>
        </div>
        <Progress value={97.2} aria-label="Shipped on time" />
      </section>
    </main>
  )
}
