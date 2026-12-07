// Apple devices use ⌘, everything else Ctrl.
export const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.userAgent)

/** "⌘ K" on Apple devices, "Ctrl K" elsewhere. */
export const paletteShortcut = isMac ? "⌘ K" : "Ctrl K"
