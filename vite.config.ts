import path from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// Vendor libraries in their own long-lived chunks so screen chunks stay small and cache well.
const vendorGroups: [name: string, test: RegExp][] = [
  ["react", /node_modules[/\\](react|react-dom|react-router|react-router-dom|scheduler)[/\\]/],
  ["radix", /node_modules[/\\](radix-ui|@radix-ui|cmdk|@floating-ui|sonner)[/\\]/],
  ["icons", /node_modules[/\\]lucide-react[/\\]/],
  ["charts", /node_modules[/\\](recharts|d3-[^/\\]+|victory-vendor)[/\\]/],
  ["dnd", /node_modules[/\\]@dnd-kit[/\\]/],
]

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: vendorGroups.map(([name, test]) => ({ name, test })),
        },
      },
    },
  },
})
