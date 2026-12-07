import { cn } from "@/lib/utils"

/** Orange tile with the dark "C" mark (42px, radius 13 on the rail). */
export function LogoMark({ size = 42, className }: { size?: 32 | 36 | 42; className?: string }) {
  const tile = { 32: "size-8 rounded-[10px]", 36: "size-9 rounded-[11px]", 42: "size-[42px] rounded-[13px]" }[size]
  return (
    <span aria-hidden className={cn("inline-flex shrink-0 items-center justify-center bg-brand text-on-brand", tile, className)}>
      <svg viewBox="0 0 42 42" className="size-full" fill="none">
        <path d="M27.5 15.2a8 8 0 1 0 0 11.6" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" />
      </svg>
    </span>
  )
}
