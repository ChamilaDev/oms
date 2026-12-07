import { useState, type ReactNode } from "react"
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type DragStartEvent,
  type KeyboardCoordinateGetter,
} from "@dnd-kit/core"
import { GripVertical, Sparkles } from "lucide-react"
import { readyByCarrier, waves } from "@/data/mock-data"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { AvatarStack } from "@/components/common/Avatar"
import { Meter } from "@/components/common/Meter"
import { Mono } from "@/components/common/Mono"
import { StatusTag } from "@/components/common/StatusTag"
import type { AvatarTone } from "@/lib/status"
import { columnLabels, columnOrder, type ColumnId, type Station, type Wave } from "@/features/fulfillment/board-model"

const columnDot: Record<ColumnId, string> = { queued: "bg-ink-4", picking: "bg-blue", packing: "bg-violet", ready: "bg-green" }

const waveCount = (n: number) => `${n} ${n === 1 ? "wave" : "waves"}`
const pickerTone: Record<string, AvatarTone> = { LR: 1, AN: 2, TB: 3, JC: 4 }

/** Arrow keys jump a lifted wave one column left or right (Space/Enter picks up and drops). */
const columnCoordinates: KeyboardCoordinateGetter = (event, { currentCoordinates, context }) => {
  const step = event.code === "ArrowRight" ? 1 : event.code === "ArrowLeft" ? -1 : 0
  if (!step) return undefined
  event.preventDefault()
  const rects = columnOrder
    .map((id) => context.droppableRects.get(id))
    .filter((r): r is NonNullable<typeof r> => Boolean(r))
  if (!rects.length) return undefined
  const x = currentCoordinates.x
  const current = rects.findIndex((r) => x >= r.left - 1 && x < r.left + r.width)
  const next = rects[Math.min(Math.max((current === -1 ? 0 : current) + step, 0), rects.length - 1)]
  return { x: next.left + 10, y: currentCoordinates.y }
}

type BoardProps = {
  columns: Record<string, ColumnId>
  stations: Station[]
  onMove: (waveId: string, to: ColumnId) => void
}

export function FulfillmentBoard({ columns, stations, onMove }: BoardProps) {
  const [activeId, setActiveId] = useState<string | null>(null)
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: columnCoordinates }),
  )

  const columnName = (id: unknown) => (typeof id === "string" && id in columnLabels ? columnLabels[id as ColumnId] : "nowhere")
  const announcements: Announcements = {
    onDragStart: ({ active }) => `Picked up wave ${active.id}. Use the left and right arrows to change column, Space to drop.`,
    onDragOver: ({ active, over }) => (over ? `Wave ${active.id} is over ${columnName(over.id)}.` : `Wave ${active.id} is not over a column.`),
    onDragEnd: ({ active, over }) => (over ? `Wave ${active.id} dropped in ${columnName(over.id)}.` : `Wave ${active.id} dropped. It stays where it was.`),
    onDragCancel: ({ active }) => `Moving wave ${active.id} was cancelled.`,
  }

  const onDragStart = ({ active }: DragStartEvent) => setActiveId(String(active.id))
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    setActiveId(null)
    if (!over) return
    const to = over.id as ColumnId
    if (columns[String(active.id)] !== to) onMove(String(active.id), to)
  }

  const inColumn = (c: ColumnId) => waves.filter((w) => columns[w.id] === c)
  const activeWave = waves.find((w) => w.id === activeId)

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragCancel={() => setActiveId(null)}
      accessibility={{
        announcements,
        screenReaderInstructions: {
          draggable: "To move a wave, press Space or Enter on its handle, use the left and right arrows to pick a column, then press Space again. Escape cancels.",
        },
      }}
    >
      <div className="overflow-x-auto pb-1">
        <div className="grid min-w-[880px] grid-cols-4 items-start gap-3">
          <BoardColumn id="queued" count={waveCount(inColumn("queued").length)}>
            {inColumn("queued").map((w) => (
              <DraggableWave key={w.id} wave={w} column="queued" onRelease={() => onMove(w.id, "picking")} />
            ))}
          </BoardColumn>
          <BoardColumn id="picking" count={waveCount(inColumn("picking").length)}>
            {inColumn("picking").map((w) => (
              <DraggableWave key={w.id} wave={w} column="picking" />
            ))}
          </BoardColumn>
          <BoardColumn id="packing" count="96" extra={<StatusTag label="8 late" tone="amber" />}>
            {inColumn("packing").map((w) => (
              <DraggableWave key={w.id} wave={w} column="packing" />
            ))}
            {stations.map((s) => (
              <StationCard key={s.name} station={s} />
            ))}
          </BoardColumn>
          <BoardColumn id="ready" count={String(readyByCarrier.reduce((sum, c) => sum + c.parcels, 0))}>
            {inColumn("ready").map((w) => (
              <DraggableWave key={w.id} wave={w} column="ready" />
            ))}
            {readyByCarrier.map((c) => (
              <article key={c.carrier} className="flex flex-col gap-2 rounded-[12px] border border-line bg-surface p-3 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12.5px] font-bold text-ink">{c.carrier}</span>
                  <span className="text-[11.5px] text-ink-3">Pickup {c.pickup}</span>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="num text-[20px] leading-6 font-bold text-ink">{c.parcels}</span>
                  <span className="text-[11.5px] text-ink-3">parcels{c.unit && ` · ${c.unit}`}</span>
                </div>
                <Meter value={100} tone="green" label={`${c.carrier} parcels staged`} valueText="All staged" />
              </article>
            ))}
          </BoardColumn>
        </div>
      </div>
      <DragOverlay dropAnimation={{ duration: 150, easing: "ease-out" }}>
        {activeWave ? <WaveCard wave={activeWave} column={columns[activeWave.id]} overlay /> : null}
      </DragOverlay>
    </DndContext>
  )
}

function BoardColumn({ id, count, extra, children }: { id: ColumnId; count: string; extra?: ReactNode; children: ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id })
  return (
    <section
      ref={setNodeRef}
      aria-label={columnLabels[id]}
      className={cn(
        "flex min-h-40 flex-col gap-2 rounded-lg border bg-sunken p-2.5 transition-colors",
        isOver ? "border-brand bg-brand-soft/60" : "border-line",
      )}
    >
      <header className="flex items-center justify-between gap-2 px-1 py-0.5 whitespace-nowrap">
        <div className="flex items-center gap-2">
          <i aria-hidden className={cn("size-2 shrink-0 rounded-full", columnDot[id])} />
          <h3 className="text-[12.5px] font-bold text-ink">{columnLabels[id]}</h3>
          <span className="text-[11.5px] text-ink-3">{count}</span>
        </div>
        {extra}
      </header>
      {children}
    </section>
  )
}

function DraggableWave({ wave, column, onRelease }: { wave: Wave; column: ColumnId; onRelease?: () => void }) {
  const { setNodeRef, setActivatorNodeRef, attributes, listeners, isDragging } = useDraggable({ id: wave.id })
  return (
    <div
      ref={setNodeRef}
      // Pointer drag works from anywhere on the card; the keyboard sensor only starts from the handle
      // (dnd-kit checks the key event's target against the activator node).
      {...listeners}
      className={cn("touch-none", isDragging && "opacity-40")}
    >
      <WaveCard
        wave={wave}
        column={column}
        onRelease={onRelease}
        handle={
          <button
            ref={setActivatorNodeRef}
            type="button"
            {...attributes}
            aria-label={`Move wave ${wave.id}`}
            className="-ml-1 inline-flex size-6 cursor-grab items-center justify-center rounded-sm text-ink-4 hover:bg-hover hover:text-ink-2 active:cursor-grabbing"
          >
            <GripVertical aria-hidden className="size-3.5" strokeWidth={1.8} />
          </button>
        }
      />
    </div>
  )
}

function WaveCard({
  wave,
  column,
  handle,
  onRelease,
  overlay,
}: {
  wave: Wave
  column: ColumnId
  handle?: ReactNode
  onRelease?: () => void
  overlay?: boolean
}) {
  const scout = "scout" in wave && wave.scout
  const pickers = ("pickers" in wave && wave.pickers) || []
  const orders = "orders" in wave ? wave.orders : undefined
  const units = "units" in wave ? wave.units : undefined
  const progress = ("progress" in wave && wave.progress) || 0

  return (
    <article
      className={cn(
        "flex cursor-grab flex-col gap-2 rounded-[12px] border p-3 shadow-xs",
        scout && column === "queued" ? "border-brand-line bg-brand-soft" : "border-line bg-surface",
        overlay && "rotate-1 cursor-grabbing shadow-pop",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1">
          {handle}
          <Mono className="text-[12.5px] font-bold text-ink">{wave.id}</Mono>
        </span>
        {scout ? (
          <StatusTag label="Scout plan" tone="brand" dot={false} icon={<Sparkles aria-hidden className="size-3" strokeWidth={2} />} />
        ) : column === "queued" && "tag" in wave && wave.tag ? (
          <StatusTag label={wave.tag} tone="outline" />
        ) : column === "picking" && pickers.length ? (
          <AvatarStack people={pickers.map((p) => ({ initials: p, tone: pickerTone[p] ?? 5 }))} size={20} />
        ) : column === "packing" ? (
          <StatusTag label="Packing" />
        ) : column === "ready" ? (
          <StatusTag label="Ready to ship" />
        ) : null}
      </div>
      <p className="text-[12.5px] leading-[18px] text-ink">{wave.title}</p>

      {column === "queued" && (
        <>
          <div className="flex justify-between gap-2 text-[11.5px] text-ink-3">
            <span>
              {orders ?? "—"} orders · {units ?? "—"} units
            </span>
            {"zone" in wave && <span>{wave.zone}</span>}
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11.5px] font-semibold text-ink">{"est" in wave ? `Est. ${wave.est}` : ""}</span>
            {onRelease && (
              <Button size="xs" variant={scout ? "default" : "secondary"} onClick={onRelease}>
                Release
              </Button>
            )}
          </div>
        </>
      )}

      {column === "picking" && (
        <>
          <Meter value={progress} tone="blue" label={`${wave.id} picked`} valueText={`${progress}%`} />
          <div className="flex justify-between gap-2 text-[11.5px] text-ink-3">
            <span>{"done" in wave ? wave.done : `0 of ${orders} orders`}</span>
            <span>{"left" in wave ? wave.left : "est" in wave ? `Est. ${wave.est}` : ""}</span>
          </div>
        </>
      )}

      {(column === "packing" || column === "ready") && (
        <p className="text-[11.5px] text-ink-3">
          {orders ? `${orders} orders · ` : "done" in wave ? `${wave.done} · ` : ""}
          {column === "packing" ? "at packing stations" : "waiting for carrier pickup"}
        </p>
      )}
    </article>
  )
}

function StationCard({ station }: { station: Station }) {
  const idle = station.status === "Idle"
  return (
    <article
      className={cn(
        "flex flex-col gap-1.5 rounded-[12px] border p-3",
        idle ? "border-dashed border-line-2 bg-transparent" : "border-line bg-surface shadow-xs",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className={cn("text-[12.5px] font-bold", idle ? "text-ink-3" : "text-ink")}>{station.name}</span>
        <StatusTag label={station.status} />
      </div>
      {station.who && (
        <div className="flex justify-between gap-2 text-[11.5px] text-ink-3">
          <span>{station.who}</span>
          {station.rate && <span className="num">{station.rate}</span>}
        </div>
      )}
      {station.note && (
        <p className={cn("text-[11.5px] leading-4", station.status === "Slow" ? "font-semibold text-amber" : "text-ink-3")}>{station.note}</p>
      )}
    </article>
  )
}
