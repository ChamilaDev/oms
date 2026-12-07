// Light / dark theme on <html>. The user's choice is saved in localStorage;
// with nothing saved we follow the system setting (and keep following it live).
import { useSyncExternalStore } from "react"

export type ThemePreference = "light" | "dark" | "system"
export type ResolvedTheme = "light" | "dark"

export const THEME_STORAGE_KEY = "conduit-theme"

const listeners = new Set<() => void>()
const darkQuery = () => window.matchMedia("(prefers-color-scheme: dark)")

export function getThemePreference(): ThemePreference {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY)
    return saved === "light" || saved === "dark" ? saved : "system"
  } catch {
    return "system"
  }
}

export function resolveTheme(preference: ThemePreference = getThemePreference()): ResolvedTheme {
  if (preference !== "system") return preference
  return darkQuery().matches ? "dark" : "light"
}

/** Puts the resolved theme on <html>: the `.dark` class plus `color-scheme` for native controls. */
export function applyTheme(): void {
  const resolved = resolveTheme()
  const root = document.documentElement
  root.classList.toggle("dark", resolved === "dark")
  root.style.colorScheme = resolved
}

function notify(): void {
  applyTheme()
  listeners.forEach((listener) => listener())
}

/** Saves a preference. "system" clears the saved value so the OS setting wins again. */
export function setTheme(preference: ThemePreference): void {
  try {
    if (preference === "system") window.localStorage.removeItem(THEME_STORAGE_KEY)
    else window.localStorage.setItem(THEME_STORAGE_KEY, preference)
  } catch {
    // Storage can be unavailable (private mode); the theme still applies for this visit.
  }
  notify()
}

/** The moon/sun button: flips whatever is showing now and saves it. */
export function toggleTheme(): void {
  setTheme(resolveTheme() === "dark" ? "light" : "dark")
}

let initialised = false

/** Call once before the first render. Applies the theme and follows OS and other-tab changes. */
export function initTheme(): void {
  applyTheme()
  if (initialised) return
  initialised = true
  darkQuery().addEventListener("change", () => {
    if (getThemePreference() === "system") notify()
  })
  window.addEventListener("storage", (event) => {
    if (event.key === THEME_STORAGE_KEY) notify()
  })
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

const snapshot = (): string => `${getThemePreference()}:${resolveTheme()}`

export function useTheme(): {
  preference: ThemePreference
  resolved: ResolvedTheme
  setTheme: (preference: ThemePreference) => void
  toggleTheme: () => void
} {
  const [preference, resolved] = useSyncExternalStore(subscribe, snapshot, () => "system:light").split(":") as [
    ThemePreference,
    ResolvedTheme,
  ]
  return { preference, resolved, setTheme, toggleTheme }
}
