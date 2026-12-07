import { waves } from "@/data/mock-data"

export type ColumnId = "queued" | "picking" | "packing" | "ready"
export type Wave = (typeof waves)[number]
export type Station = { name: string; status: string; who?: string; rate?: string; note?: string }

export const columnLabels: Record<ColumnId, string> = { queued: "Queued", picking: "Picking", packing: "Packing", ready: "Ready to ship" }
export const columnOrder: ColumnId[] = ["queued", "picking", "packing", "ready"]
