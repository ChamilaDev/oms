// /login has no shell. Stand-in until the real sign-in screen (reference/Login.dc.html) is built.
import { Link } from "react-router-dom"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Mono } from "@/components/common/Mono"
import { LogoMark } from "@/components/layout/LogoMark"

export default function LoginPlaceholder() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-bg p-6">
      <div className="flex w-full max-w-sm flex-col items-center gap-4 rounded-lg border border-line bg-surface p-8 text-center shadow-xs">
        <LogoMark />
        <div>
          <h1>Sign in to Conduit</h1>
          <p className="mt-1 text-[12.5px] text-ink-3">
            The sign-in screen is next (<Mono>reference/Login.dc.html</Mono>).
          </p>
        </div>
        <Button asChild className="w-full">
          <Link to="/">
            Explore the demo workspace
            <ArrowRight aria-hidden />
          </Link>
        </Button>
      </div>
    </main>
  )
}
