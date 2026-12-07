import { useSyncExternalStore } from "react"

/** True while the media query matches. `useMediaQuery("(min-width: 1024px)")` = desktop layout. */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query)
      mql.addEventListener("change", onChange)
      return () => mql.removeEventListener("change", onChange)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}

/** Below 1024px the rail becomes a bottom sheet and side panels become Sheets. */
export const DESKTOP_QUERY = "(min-width: 1024px)"
