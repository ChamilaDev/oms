import { cn } from "@/lib/utils"
import { avatarStyle, type AvatarTone } from "@/lib/status"

export type AvatarSize = 20 | 24 | 28 | 32 | 48

const sizes: Record<AvatarSize, string> = {
  20: "size-5 text-[8.5px]",
  24: "size-6 text-[9.5px]",
  28: "size-7 text-[10.5px]",
  32: "size-8 text-[11.5px]",
  48: "size-12 text-[16px]",
}

export type Person = { initials: string; tone: AvatarTone; name?: string }

type AvatarProps = Person & { size?: AvatarSize; className?: string }

/** Circle with initials in one of six warm tones. */
export function Avatar({ initials, tone, name, size = 28, className }: AvatarProps) {
  return (
    <span
      role="img"
      aria-label={name ?? initials}
      title={name}
      style={avatarStyle(tone)}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full leading-none font-bold tracking-[0.01em] select-none",
        sizes[size],
        className,
      )}
    >
      <span aria-hidden>{initials}</span>
    </span>
  )
}

type AvatarStackProps = { people: Person[]; size?: AvatarSize; max?: number; className?: string }

/** Overlapping avatars (−5px) with a 2px surface ring; extras collapse into "+N". */
export function AvatarStack({ people, size = 28, max = 4, className }: AvatarStackProps) {
  const shown = people.slice(0, max)
  const extra = people.length - shown.length
  return (
    <span
      role="group"
      aria-label={`${people.length} ${people.length === 1 ? "person" : "people"}`}
      className={cn("inline-flex items-center", className)}
    >
      {shown.map((p, i) => (
        <Avatar key={`${p.initials}-${i}`} {...p} size={size} className={cn("ring-2 ring-surface", i > 0 && "-ml-[5px]")} />
      ))}
      {extra > 0 && (
        <span
          className={cn(
            "-ml-[5px] inline-flex shrink-0 items-center justify-center rounded-full bg-hover leading-none font-bold text-ink-2 ring-2 ring-surface",
            sizes[size],
          )}
        >
          +{extra}
        </span>
      )}
    </span>
  )
}
