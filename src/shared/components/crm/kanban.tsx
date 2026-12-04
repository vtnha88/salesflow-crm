/**
 * Generic Kanban board built on dnd-kit.
 * Used by the sales pipeline and the task board. Supports dragging
 * between columns and re-ordering within a column (local state),
 * keyboard dragging and touch.
 */
import * as React from "react";
import {
  closestCorners, DndContext, DragOverlay, KeyboardSensor, PointerSensor, TouchSensor, useDroppable, useSensor, useSensors,
  type DragEndEvent, type DragOverEvent, type DragStartEvent,
} from "@dnd-kit/core";
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy, arrayMove } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { cn } from "@/shared/utils/cn";

export interface KanbanColumn {
  id: string;
  title: string;
  color?: string;
}

interface KanbanProps<T extends { id: string }> {
  columns: KanbanColumn[];
  items: T[];
  getColumnId: (item: T) => string;
  onMove: (itemId: string, toColumnId: string) => void;
  renderCard: (item: T, dragging: boolean) => React.ReactNode;
  renderHeader?: (column: KanbanColumn, items: T[]) => React.ReactNode;
  renderFooter?: (column: KanbanColumn) => React.ReactNode;
  columnClassName?: string;
}

function SortableCard({ id, children }: { id: string; children: (dragging: boolean) => React.ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn("touch-manipulation outline-none focus-visible:rounded-lg focus-visible:ring-2 focus-visible:ring-ring/50", isDragging && "opacity-40")}
      {...attributes}
      {...listeners}
    >
      {children(false)}
    </div>
  );
}

function Column({ column, children, count }: { column: KanbanColumn; children: React.ReactNode; count: number }) {
  const { setNodeRef, isOver } = useDroppable({ id: `col:${column.id}` });
  return (
    <div
      ref={setNodeRef}
      className={cn("flex min-h-24 flex-1 flex-col gap-2.5 rounded-lg p-1 transition-colors", isOver && "bg-primary-soft/50")}
      data-count={count}
    >
      {children}
    </div>
  );
}

export function KanbanBoard<T extends { id: string }>({
  columns,
  items,
  getColumnId,
  onMove,
  renderCard,
  renderHeader,
  renderFooter,
  columnClassName,
}: KanbanProps<T>) {
  const byId = React.useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);
  const build = React.useCallback(() => {
    const map: Record<string, string[]> = Object.fromEntries(columns.map((c) => [c.id, []]));
    items.forEach((i) => map[getColumnId(i)]?.push(i.id));
    return map;
  }, [columns, items, getColumnId]);

  const [order, setOrder] = React.useState(build);
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const startCol = React.useRef<string | null>(null);

  // Re-sync when records are added/removed/changed externally (keep local order where possible)
  React.useEffect(() => {
    if (activeId) return;
    const fresh = build();
    setOrder((prev) => {
      const next: Record<string, string[]> = {};
      for (const col of Object.keys(fresh)) {
        const keep = (prev[col] ?? []).filter((id) => fresh[col]!.includes(id));
        next[col] = [...keep, ...fresh[col]!.filter((id) => !keep.includes(id))];
      }
      return next;
    });
  }, [build, activeId]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const findCol = (id: string) => (id.startsWith("col:") ? id.slice(4) : Object.keys(order).find((c) => order[c]!.includes(id)));

  const onDragStart = (e: DragStartEvent) => {
    setActiveId(String(e.active.id));
    startCol.current = findCol(String(e.active.id)) ?? null;
  };

  const onDragOver = ({ active, over }: DragOverEvent) => {
    if (!over) return;
    const from = findCol(String(active.id));
    const to = findCol(String(over.id));
    if (!from || !to || from === to) return;
    setOrder((prev) => {
      const fromItems = prev[from]!.filter((i) => i !== active.id);
      const toItems = [...prev[to]!];
      const overIndex = toItems.indexOf(String(over.id));
      toItems.splice(overIndex >= 0 ? overIndex : toItems.length, 0, String(active.id));
      return { ...prev, [from]: fromItems, [to]: toItems };
    });
  };

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    const id = String(active.id);
    const col = findCol(id);
    if (over && col) {
      const overCol = findCol(String(over.id));
      if (overCol === col) {
        const list = order[col]!;
        const oldIndex = list.indexOf(id);
        const newIndex = list.indexOf(String(over.id));
        if (newIndex >= 0 && oldIndex !== newIndex) setOrder((p) => ({ ...p, [col]: arrayMove(p[col]!, oldIndex, newIndex) }));
      }
      if (col !== startCol.current) onMove(id, col);
    }
    setActiveId(null);
  };

  const active = activeId ? byId.get(activeId) : undefined;

  return (
    <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={onDragStart} onDragOver={onDragOver} onDragEnd={onDragEnd} onDragCancel={() => setActiveId(null)}>
      <div className="-mx-4 relative overflow-x-auto px-4 pb-4 scrollbar-thin md:-mx-6 md:px-6 lg:mx-0 lg:px-0">
        <div className="flex min-w-max gap-3">
          {columns.map((col) => {
            const colItems = (order[col.id] ?? []).map((id) => byId.get(id)).filter(Boolean) as T[];
            return (
              <section key={col.id} className={cn("flex w-[280px] shrink-0 flex-col rounded-xl border bg-surface-muted/60 p-2", columnClassName)} aria-label={col.title}>
                <div className="px-1.5 pb-2 pt-1">{renderHeader ? renderHeader(col, colItems) : <h3 className="text-sm font-semibold">{col.title}</h3>}</div>
                <SortableContext id={col.id} items={order[col.id] ?? []} strategy={verticalListSortingStrategy}>
                  <Column column={col} count={colItems.length}>
                    {colItems.map((item) => (
                      <SortableCard key={item.id} id={item.id}>
                        {(dragging) => renderCard(item, dragging)}
                      </SortableCard>
                    ))}
                    {colItems.length === 0 && (
                      <div className="grid h-20 place-items-center rounded-lg border border-dashed text-xs text-muted-foreground">Drop here</div>
                    )}
                  </Column>
                </SortableContext>
                {renderFooter?.(col)}
              </section>
            );
          })}
        </div>
      </div>
      <DragOverlay dropAnimation={{ duration: 180, easing: "cubic-bezier(0.2, 0, 0, 1)" }}>{active ? <div className="w-[264px]">{renderCard(active, true)}</div> : null}</DragOverlay>
    </DndContext>
  );
}
