import type { ReactNode } from "react"
import { Navigate, useLocation } from "react-router-dom"
import { isSignedIn } from "@/lib/session"

/** Sends anyone who hasn't signed in to /login, remembering where they were going. */
export function RequireSession({ children }: { children: ReactNode }) {
  const location = useLocation()
  if (!isSignedIn()) {
    return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}${location.hash}` }} />
  }
  return children
}
