// /login — reference/Login.dc.html. No shell, no real auth: submitting goes to the Overview.
import { useEffect, useId, type FormEvent } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { signIn } from "@/lib/session"
import { ArrowRight, KeyRound, Sparkles } from "lucide-react"
import { toast } from "sonner"
import { me, workspace } from "@/data/mock-data"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { StatusTag } from "@/components/common/StatusTag"
import { Spark } from "@/components/scout/Spark"
import { LogoMark } from "@/components/layout/LogoMark"

function GoogleMark() {
  // Monochrome "G" so it follows the text colour (no brand hex in components).
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-4">
      <path
        fill="currentColor"
        d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3ZM12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22Zm-5.6-8c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1a10 10 0 0 0 0 9.2L6.4 14ZM12 5.9c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.4L6.4 10c.8-2.3 3-4.1 5.6-4.1Z"
      />
    </svg>
  )
}

/** Charcoal preview panel. Scoped with .dark so every token inside takes its dark value. */
function ScoutPreview() {
  return (
    <section
      aria-label="About Scout"
      className="dark relative hidden flex-col justify-center overflow-hidden bg-rail-2 p-14 text-ink lg:flex"
    >
      <div aria-hidden className="absolute -top-[120px] -right-[120px] size-[420px] rounded-full border-[60px] border-brand opacity-90" />
      <div className="relative max-w-[560px]">
        <StatusTag label="Meet Scout, your operations co-pilot" tone="brand" dot={false} icon={<Sparkles aria-hidden className="size-3" strokeWidth={2} />} />
        <h2 className="mt-[18px] text-[38px] leading-[46px] font-bold tracking-[-0.035em] text-ink">
          Catch problems before
          <br />
          your customers do.
        </h2>
        <p className="mt-3.5 max-w-[460px] text-[15px] leading-6 text-ink-2">
          Scout checks every order for fraud, address issues, stock conflicts and carrier delays, then suggests the fix. One click, done.
        </p>

        {/* Morning-brief teaser: a sample Scout insight. */}
        <div className="mt-9 rounded-lg border border-line-2 bg-press p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Spark size={24} />
              <p className="font-semibold text-ink">46 parcels at risk in Texas</p>
            </div>
            <StatusTag label="Delay" tone="red" dot={false} />
          </div>
          <p className="mt-2.5 text-[12.5px] leading-[18px] text-ink-2">
            UPS backlog at the Dallas hub. Switching to FedEx keeps all 46 on time for $55.20.
          </p>
          <div className="mt-3 flex gap-1">
            <Button size="sm" tabIndex={-1} aria-hidden className="pointer-events-none">
              Reroute 46 orders
            </Button>
            <Button size="sm" variant="ghost" tabIndex={-1} aria-hidden className="pointer-events-none">
              Dismiss
            </Button>
          </div>
        </div>

        <dl className="mt-9 flex flex-wrap gap-8">
          {[
            ["62%", "faster exception handling"],
            ["$18K", "chargebacks avoided monthly"],
            ["5", "channels, one queue"],
          ].map(([value, label]) => (
            <div key={label} className="flex flex-col-reverse">
              <dt className="text-[12.5px] leading-[18px] text-ink-2">{label}</dt>
              <dd className="kpi text-ink">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const emailId = useId()
  const passwordId = useId()

  useEffect(() => {
    document.title = "Sign in · Conduit"
  }, [])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    signIn()
    // Back to the page that sent us here, or Overview.
    const from = (location.state as { from?: string } | null)?.from
    navigate(from && from !== "/login" ? from : "/", { replace: true })
  }

  return (
    <div className="grid min-h-dvh grid-cols-1 bg-surface lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <main className="flex min-h-dvh flex-col px-6 py-7 sm:px-12 sm:py-9">
        <div className="flex items-center gap-2.5">
          <LogoMark size={36} />
          <span className="text-[19px] font-extrabold tracking-[-0.03em]">Conduit</span>
          <span className="flex-1" />
          <span className="hidden text-[12.5px] text-ink-3 sm:inline">New here?</span>
          <button
            type="button"
            className="cursor-pointer rounded-[4px] text-[12.5px] font-bold text-brand-text hover:underline"
            onClick={() => toast("Thanks. Our team will reach out to book a demo.")}
          >
            Book a demo
          </button>
        </div>

        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-[380px]">
            <h1 className="text-[28px] leading-9">Sign in to Conduit</h1>
            <p className="mt-1.5 text-ink-2">Every order, warehouse and carrier in one place.</p>

            <Link
              to="/"
              onClick={signIn}
              className="mt-7 flex items-center gap-3 rounded-[14px] border border-brand-line bg-brand-soft p-3.5 transition-colors hover:border-brand"
            >
              <Spark size={32} />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-ink">Explore the demo workspace</span>
                <span className="block text-[11.5px] leading-4 text-ink-2">
                  {workspace.name} · 3 warehouses · 5 sales channels
                </span>
              </span>
              <ArrowRight aria-hidden className="size-4 text-brand-text" strokeWidth={1.8} />
            </Link>

            <div className="my-[22px] flex items-center gap-3" aria-hidden>
              <span className="h-px flex-1 bg-line" />
              <span className="text-[11.5px] text-ink-3">or with your account</span>
              <span className="h-px flex-1 bg-line" />
            </div>

            <form onSubmit={submit} className="flex flex-col gap-3.5">
              <div className="flex flex-col gap-1.5">
                <label htmlFor={emailId} className="text-[12.5px] font-semibold">
                  Work email
                </label>
                <Input id={emailId} type="email" autoComplete="username" defaultValue={me.email} required autoFocus className="h-[38px]" />
              </div>
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor={passwordId} className="text-[12.5px] font-semibold">
                    Password
                  </label>
                  <button
                    type="button"
                    className="cursor-pointer rounded-[4px] text-[11.5px] font-bold text-brand-text hover:underline"
                    onClick={() => toast("Password reset link sent", { description: me.email })}
                  >
                    Forgot password?
                  </button>
                </div>
                <Input id={passwordId} type="password" autoComplete="current-password" defaultValue="oakline-demo" required className="h-[38px]" />
              </div>
              <Button type="submit" className="h-[42px] text-[14px]">
                Sign in
              </Button>
              <div className="grid grid-cols-2 gap-2">
                <Button type="button" variant="secondary" className="h-10" onClick={() => toast("Google sign-in isn’t connected in this demo")}>
                  <GoogleMark />
                  Continue with Google
                </Button>
                <Button type="button" variant="secondary" className="h-10" onClick={() => toast("SSO isn’t connected in this demo")}>
                  <KeyRound aria-hidden strokeWidth={1.8} />
                  SSO
                </Button>
              </div>
            </form>
          </div>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 text-[11.5px] text-ink-3">
          <span>© 2026 Conduit Labs</span>
          <span className="flex items-center gap-4">
            <button type="button" className="cursor-pointer hover:text-ink" onClick={() => toast("Privacy policy")}>
              Privacy
            </button>
            <button type="button" className="cursor-pointer hover:text-ink" onClick={() => toast("Terms of service")}>
              Terms
            </button>
            <span className="flex items-center gap-1.5">
              <i aria-hidden className="size-[7px] rounded-full bg-green" />
              All systems normal
            </span>
          </span>
        </footer>
      </main>
      <ScoutPreview />
    </div>
  )
}
