// Mock data names icons with strings ("truck", "undo-2"). This maps them to lucide components.
import {
  Bell,
  Box,
  Check,
  Clock,
  CreditCard,
  DollarSign,
  Gift,
  Layers,
  Mail,
  MessageSquare,
  type LucideIcon,
  Package,
  ShoppingBag,
  Sparkles,
  Sun,
  TriangleAlert,
  Truck,
  Undo2,
} from "lucide-react"

const icons: Record<string, LucideIcon> = {
  bag: ShoppingBag,
  "shopping-bag": ShoppingBag,
  dollar: DollarSign,
  "credit-card": CreditCard,
  clock: Clock,
  truck: Truck,
  package: Package,
  sparkles: Sparkles,
  "undo-2": Undo2,
  "triangle-alert": TriangleAlert,
  check: Check,
  layers: Layers,
  gift: Gift,
  sun: Sun,
  note: MessageSquare,
  "message-square": MessageSquare,
  mail: Mail,
  bell: Bell,
}

/** Unknown names fall back to a box so a typo never crashes a screen. */
export function iconFor(name: string): LucideIcon {
  return icons[name] ?? Box
}
