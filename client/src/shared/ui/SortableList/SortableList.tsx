import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { restrictToParentElement, restrictToVerticalAxis } from "@dnd-kit/modifiers";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

type SortableListProps = {
  /** Ids of the rows, in the order they are shown. */
  ids: string[];
  /** Called when a row is dropped somewhere new. */
  onMove: (activeId: string, overId: string) => void;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
};

/** A vertical list whose rows can be dragged into a new order by their handle. */
export function SortableList({ ids, onMove, disabled, className, children }: SortableListProps) {
  const sensors = useSensors(
    // A small distance so a click on the handle doesn't start a drag.
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (over && active.id !== over.id) onMove(String(active.id), String(over.id));
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[restrictToVerticalAxis, restrictToParentElement]}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={ids} strategy={verticalListSortingStrategy} disabled={disabled}>
        <div className={className}>{children}</div>
      </SortableContext>
    </DndContext>
  );
}

export type DragHandleProps = HTMLAttributes<HTMLElement> & { ref: (element: HTMLElement | null) => void };

type SortableItemProps = {
  id: string;
  children: (props: { handleProps: DragHandleProps; isDragging: boolean }) => ReactNode;
};

/** One draggable row. Spread `handleProps` on the grip button. */
export function SortableItem({ id, children }: SortableItemProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id });

  const style: CSSProperties = {
    transform: CSS.Translate.toString(transform),
    transition,
    position: "relative",
    zIndex: isDragging ? 10 : undefined,
  };

  return (
    <div ref={setNodeRef} style={style}>
      {children({
        handleProps: { ...attributes, ...listeners, ref: setActivatorNodeRef },
        isDragging,
      })}
    </div>
  );
}
