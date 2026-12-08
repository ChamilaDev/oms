// Mock sign-in. There is no auth backend: "signed in" is a flag in sessionStorage, so every new
// browser session starts on /login, while reloads and new routes inside the session stay signed in.
const KEY = "conduit-session"

export function isSignedIn(): boolean {
  try {
    return sessionStorage.getItem(KEY) === "1"
  } catch {
    return false
  }
}

export function signIn(): void {
  try {
    sessionStorage.setItem(KEY, "1")
  } catch {
    // Storage blocked (private mode): the session lasts until the next full reload.
  }
}

export function signOut(): void {
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    // Nothing stored, nothing to clear.
  }
}
