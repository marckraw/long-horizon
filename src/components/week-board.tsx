"use client";

import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Dialog } from "radix-ui";
import {
  CalendarPlus,
  Clock3,
  GripVertical,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { weekBlockTone, type WeekDayPlan, type WeekPlanBlock } from "@/data/planning";
import { cn } from "@/lib/utils";

type WeekBoardProps = {
  days: WeekDayPlan[];
  week: {
    label: string;
    capacityHours: number;
    committedHours: number;
    focusHours: number;
  };
};

type DayId = WeekDayPlan["id"];
type BoardState = Record<DayId, WeekPlanBlock[]>;
type BlockStatus = WeekPlanBlock["status"];
type BlockFormState = {
  dayId: DayId;
  title: string;
  area: string;
  hours: string;
  status: BlockStatus;
  note: string;
};
type DialogMode =
  | { type: "create" }
  | { type: "edit"; blockId: string; originalDayId: DayId };

const toBoardState = (days: WeekDayPlan[]): BoardState =>
  days.reduce(
    (state, day) => ({
      ...state,
      [day.id]: day.blocks,
    }),
    {} as BoardState,
  );

export function WeekBoard({ days, week }: WeekBoardProps) {
  const [board, setBoard] = useState<BoardState>(() => toBoardState(days));
  const [activeBlockId, setActiveBlockId] = useState<string | null>(null);
  const [blockDialogOpen, setBlockDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<DialogMode>({ type: "create" });
  const [draft, setDraft] = useState<BlockFormState>(() =>
    createDefaultDraft(days[0]?.id ?? "mon"),
  );
  const dayById = useMemo(
    () => new Map(days.map((day) => [day.id, day])),
    [days],
  );
  const activeBlock = activeBlockId ? findBlock(board, activeBlockId) : null;
  const plannedHours = Object.values(board)
    .flat()
    .reduce((total, block) => total + block.hours, 0);
  const remainingHours = week.capacityHours - plannedHours;
  const loadPercent = Math.round((plannedHours / week.capacityHours) * 100);
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  function handleDragStart(event: DragStartEvent) {
    setActiveBlockId(String(event.active.id));
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;

    if (!over) {
      return;
    }

    const activeId = String(active.id);
    const overId = String(over.id);
    const activeDayId = findDayForBlock(board, activeId);
    const overDayId = dayById.has(overId as DayId)
      ? (overId as DayId)
      : findDayForBlock(board, overId);

    if (!activeDayId || !overDayId || activeDayId === overDayId) {
      return;
    }

    setBoard((current) =>
      moveBlockAcrossDays(current, activeId, activeDayId, overDayId, overId),
    );
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveBlockId(null);

    if (!over) {
      return;
    }

    const activeId = String(active.id);
    const overId = String(over.id);
    const activeDayId = findDayForBlock(board, activeId);
    const overDayId = dayById.has(overId as DayId)
      ? (overId as DayId)
      : findDayForBlock(board, overId);

    if (!activeDayId || !overDayId) {
      return;
    }

    if (activeDayId === overDayId) {
      setBoard((current) => {
        const blocks = current[activeDayId];
        const activeIndex = blocks.findIndex((block) => block.id === activeId);
        const overIndex = blocks.findIndex((block) => block.id === overId);

        if (activeIndex === -1 || overIndex === -1 || activeIndex === overIndex) {
          return current;
        }

        return {
          ...current,
          [activeDayId]: arrayMove(blocks, activeIndex, overIndex),
        };
      });
    }
  }

  function handleDragCancel() {
    setActiveBlockId(null);
  }

  function openAddBlock(dayId: DayId = days[0]?.id ?? "mon") {
    setDialogMode({ type: "create" });
    setDraft(createDefaultDraft(dayId));
    setBlockDialogOpen(true);
  }

  function openEditBlock(blockId: string) {
    const dayId = findDayForBlock(board, blockId);
    const block = findBlock(board, blockId);

    if (!dayId || !block) {
      return;
    }

    setDialogMode({ type: "edit", blockId, originalDayId: dayId });
    setDraft({
      dayId,
      title: block.title,
      area: block.area,
      hours: String(block.hours),
      status: block.status,
      note: block.note,
    });
    setBlockDialogOpen(true);
  }

  function handleDeleteBlock(blockId: string) {
    setBoard((current) => removeBlock(current, blockId));

    if (activeBlockId === blockId) {
      setActiveBlockId(null);
    }
  }

  function handleSaveBlock() {
    const title = draft.title.trim();

    if (!title) {
      return;
    }

    const hours = Number.parseFloat(draft.hours);
    const blockId =
      dialogMode.type === "edit" ? dialogMode.blockId : createBlockId(title);
    const block: WeekPlanBlock = {
      id: blockId,
      title,
      area: draft.area.trim() || "Planning",
      hours: Number.isFinite(hours) && hours > 0 ? hours : 1,
      status: draft.status,
      note: draft.note.trim() || "No note yet.",
    };

    if (dialogMode.type === "create") {
      setBoard((current) => ({
        ...current,
        [draft.dayId]: [...current[draft.dayId], block],
      }));
    } else {
      setBoard((current) =>
        updateBlock(current, {
          block,
          blockId: dialogMode.blockId,
          nextDayId: draft.dayId,
          originalDayId: dialogMode.originalDayId,
        }),
      );
    }

    setBlockDialogOpen(false);
  }

  return (
    <section className="flex min-h-0 flex-1 flex-col rounded-lg border border-slate-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
      <div className="flex shrink-0 flex-col gap-3 border-b border-slate-200 p-3 dark:border-neutral-800 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium text-slate-500 dark:text-neutral-400">
            Week view
          </p>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 className="text-xl font-semibold tracking-normal text-slate-950 dark:text-neutral-50">
              {remainingHours}h open before overload
            </h2>
            <span className="text-sm text-slate-500 dark:text-neutral-400">
              {week.label}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <MetricPill label="Committed" value={`${plannedHours}h`} />
          <MetricPill label="Capacity" value={`${week.capacityHours}h`} />
          <MetricPill label="Focus" value={`${week.focusHours}h`} />
          <div className="hidden h-8 items-center rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-sm text-slate-600 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300 sm:flex">
            <span className="font-semibold text-slate-900 dark:text-neutral-50">
              {loadPercent}%
            </span>
            <span className="ml-1">loaded</span>
          </div>
          <Button variant="outline" size="sm">
            <Clock3 className="size-4" aria-hidden />
            Capacity
          </Button>
          <Button size="sm" onClick={() => openAddBlock()}>
            <CalendarPlus className="size-4" aria-hidden />
            Add block
          </Button>
        </div>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        <div className="min-h-0 flex-1 overflow-x-auto p-3">
          <div className="grid h-full min-w-[1120px] grid-cols-7 gap-3">
            {days.map((day) => (
              <DayColumn
                key={day.id}
                day={day}
                blocks={board[day.id]}
                onAddBlock={openAddBlock}
                onDeleteBlock={handleDeleteBlock}
                onEditBlock={openEditBlock}
              />
            ))}
          </div>
        </div>

        <DragOverlay>
          {activeBlock ? (
            <PlanningBlockCard block={activeBlock} isOverlay />
          ) : null}
        </DragOverlay>
      </DndContext>

      <BlockDialog
        days={days}
        mode={dialogMode.type}
        draft={draft}
        open={blockDialogOpen}
        onSave={handleSaveBlock}
        onDraftChange={setDraft}
        onOpenChange={setBlockDialogOpen}
      />
    </section>
  );
}

function DayColumn({
  day,
  blocks,
  onAddBlock,
  onDeleteBlock,
  onEditBlock,
}: {
  day: WeekDayPlan;
  blocks: WeekPlanBlock[];
  onAddBlock: (dayId: DayId) => void;
  onDeleteBlock: (blockId: string) => void;
  onEditBlock: (blockId: string) => void;
}) {
  const { isOver, setNodeRef } = useDroppable({ id: day.id });
  const plannedHours = blocks.reduce((total, block) => total + block.hours, 0);
  const loadPercent = Math.min(
    100,
    Math.round((plannedHours / day.capacityHours) * 100),
  );
  const overloaded = plannedHours > day.capacityHours;

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex min-h-0 flex-col rounded-lg border border-slate-200 bg-slate-50 transition-colors dark:border-neutral-800 dark:bg-neutral-950",
        isOver &&
          "border-teal-300 bg-teal-50/40 dark:border-neutral-600 dark:bg-neutral-900",
      )}
    >
      <div className="shrink-0 border-b border-slate-200 p-3 dark:border-neutral-800">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold tracking-normal text-slate-950 dark:text-neutral-50">
              {day.day}
            </h3>
            <p className="text-sm text-slate-500 dark:text-neutral-400">
              {day.date}
            </p>
          </div>
          <span
            className={cn(
              "rounded-md border px-2 py-1 text-xs font-medium",
              overloaded
                ? "border-red-200 bg-red-50 text-red-900 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200"
                : "border-slate-200 bg-white text-slate-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300",
            )}
          >
            {plannedHours}/{day.capacityHours}h
          </span>
        </div>

        <div className="mt-3 h-2 rounded-full bg-white dark:bg-neutral-900">
          <div
            className={cn(
              "h-full rounded-full",
              overloaded ? "bg-red-500" : "bg-neutral-700 dark:bg-neutral-400",
            )}
            style={{ width: `${loadPercent}%` }}
          />
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {day.anchors.map((anchor) => (
            <span
              key={anchor}
              className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-500 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400"
            >
              {anchor}
            </span>
          ))}
          <span className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-500 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400">
            {day.energy}
          </span>
        </div>
      </div>

      <SortableContext
        id={day.id}
        items={blocks.map((block) => block.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-2">
          {blocks.map((block) => (
            <SortablePlanningBlock
              key={block.id}
              block={block}
              onDelete={() => onDeleteBlock(block.id)}
              onEdit={() => onEditBlock(block.id)}
            />
          ))}

          <button
            className="mt-auto flex h-10 items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-white text-sm font-medium text-slate-500 transition-colors hover:border-slate-400 hover:text-slate-700 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:border-slate-600 dark:hover:text-slate-200"
            onClick={() => onAddBlock(day.id)}
            type="button"
          >
            <CalendarPlus className="size-4" aria-hidden />
            Add
          </button>
        </div>
      </SortableContext>
    </div>
  );
}

function BlockDialog({
  days,
  draft,
  mode,
  open,
  onDraftChange,
  onOpenChange,
  onSave,
}: {
  days: WeekDayPlan[];
  draft: BlockFormState;
  mode: DialogMode["type"];
  open: boolean;
  onDraftChange: React.Dispatch<React.SetStateAction<BlockFormState>>;
  onOpenChange: (open: boolean) => void;
  onSave: () => void;
}) {
  const isEditing = mode === "edit";

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-slate-950/30" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-lg border border-slate-200 bg-white p-4 shadow-xl dark:border-neutral-800 dark:bg-neutral-900">
          <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-3 dark:border-neutral-800">
            <div>
              <Dialog.Title className="text-lg font-semibold tracking-normal text-slate-950 dark:text-neutral-50">
                {isEditing ? "Edit planning block" : "Add planning block"}
              </Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-slate-500 dark:text-neutral-400">
                {isEditing
                  ? "Update the block details or move it to another day."
                  : "Create a planned block for one day of this week."}
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-neutral-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                aria-label="Close"
              >
                <X className="size-4" aria-hidden />
              </button>
            </Dialog.Close>
          </div>

          <form
            className="mt-4 space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              onSave();
            }}
          >
            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-slate-700 dark:text-neutral-300">
                Title
              </span>
              <input
                autoFocus
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none transition-colors placeholder:text-slate-400 focus:border-slate-400 focus:ring-3 focus:ring-ring/20 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100 dark:placeholder:text-neutral-500 dark:focus:border-neutral-500"
                onChange={(event) =>
                  onDraftChange((current) => ({
                    ...current,
                    title: event.target.value,
                  }))
                }
                placeholder="e.g. Training block"
                value={draft.title}
              />
            </label>

            <div className="grid gap-3 sm:grid-cols-3">
              <label className="block space-y-1.5">
                <span className="text-sm font-medium text-slate-700 dark:text-neutral-300">
                  Day
                </span>
                <select
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none transition-colors focus:border-slate-400 focus:ring-3 focus:ring-ring/20 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100 dark:focus:border-neutral-500"
                  onChange={(event) =>
                    onDraftChange((current) => ({
                      ...current,
                      dayId: event.target.value as DayId,
                    }))
                  }
                  value={draft.dayId}
                >
                  {days.map((day) => (
                    <option key={day.id} value={day.id}>
                      {day.day}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="text-sm font-medium text-slate-700 dark:text-neutral-300">
                  Hours
                </span>
                <input
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none transition-colors focus:border-slate-400 focus:ring-3 focus:ring-ring/20 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100 dark:focus:border-neutral-500"
                  min="0.25"
                  onChange={(event) =>
                    onDraftChange((current) => ({
                      ...current,
                      hours: event.target.value,
                    }))
                  }
                  step="0.25"
                  type="number"
                  value={draft.hours}
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-sm font-medium text-slate-700 dark:text-neutral-300">
                  Status
                </span>
                <select
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm capitalize outline-none transition-colors focus:border-slate-400 focus:ring-3 focus:ring-ring/20 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100 dark:focus:border-neutral-500"
                  onChange={(event) =>
                    onDraftChange((current) => ({
                      ...current,
                      status: event.target.value as BlockStatus,
                    }))
                  }
                  value={draft.status}
                >
                  <option value="planned">Planned</option>
                  <option value="protected">Protected</option>
                  <option value="tentative">Tentative</option>
                </select>
              </label>
            </div>

            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-slate-700 dark:text-neutral-300">
                Area
              </span>
              <input
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none transition-colors placeholder:text-slate-400 focus:border-slate-400 focus:ring-3 focus:ring-ring/20 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100 dark:placeholder:text-neutral-500 dark:focus:border-neutral-500"
                onChange={(event) =>
                  onDraftChange((current) => ({
                    ...current,
                    area: event.target.value,
                  }))
                }
                placeholder="Planning, Health, Work, Home..."
                value={draft.area}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-slate-700 dark:text-neutral-300">
                Note
              </span>
              <textarea
                className="min-h-24 w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition-colors placeholder:text-slate-400 focus:border-slate-400 focus:ring-3 focus:ring-ring/20 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100 dark:placeholder:text-neutral-500 dark:focus:border-neutral-500"
                onChange={(event) =>
                  onDraftChange((current) => ({
                    ...current,
                    note: event.target.value,
                  }))
                }
                placeholder="Why does this belong in the week?"
                value={draft.note}
              />
            </label>

            <div className="flex justify-end gap-2 border-t border-slate-200 pt-3 dark:border-neutral-800">
              <Dialog.Close asChild>
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </Dialog.Close>
              <Button type="submit" disabled={!draft.title.trim()}>
                {isEditing ? "Save changes" : "Create block"}
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function SortablePlanningBlock({
  block,
  onDelete,
  onEdit,
}: {
  block: WeekPlanBlock;
  onDelete: () => void;
  onEdit: () => void;
}) {
  const {
    attributes,
    isDragging,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: block.id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <PlanningBlockCard
      ref={setNodeRef}
      block={block}
      className={isDragging ? "opacity-40" : undefined}
      dragHandleProps={{ ...attributes, ...listeners }}
      onDelete={onDelete}
      onEdit={onEdit}
      style={style}
    />
  );
}

function PlanningBlockCard({
  block,
  className,
  dragHandleProps,
  isOverlay,
  onDelete,
  onEdit,
  ref,
  style,
}: {
  block: WeekPlanBlock;
  className?: string;
  dragHandleProps?: React.HTMLAttributes<HTMLButtonElement>;
  isOverlay?: boolean;
  onDelete?: () => void;
  onEdit?: () => void;
  ref?: React.Ref<HTMLElement>;
  style?: React.CSSProperties;
}) {
  return (
    <article
      ref={ref}
      style={style}
      className={cn(
        "rounded-lg border p-3 shadow-xs",
        weekBlockTone[block.status],
        isOverlay && "rotate-1 shadow-lg",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold leading-5">{block.title}</p>
          <p className="mt-1 text-xs opacity-70">{block.area}</p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {!isOverlay ? (
            <>
              <button
                type="button"
                className="rounded-md p-0.5 opacity-45 outline-none transition-opacity hover:bg-white/60 hover:opacity-80 focus-visible:ring-2 focus-visible:ring-ring dark:hover:bg-slate-800/80"
                aria-label={`Edit ${block.title}`}
                onClick={onEdit}
              >
                <Pencil className="size-3.5" aria-hidden />
              </button>
              <button
                type="button"
                className="rounded-md p-0.5 opacity-45 outline-none transition-opacity hover:bg-white/60 hover:text-red-700 hover:opacity-80 focus-visible:ring-2 focus-visible:ring-ring dark:hover:bg-slate-800/80 dark:hover:text-red-300"
                aria-label={`Delete ${block.title}`}
                onClick={onDelete}
              >
                <Trash2 className="size-3.5" aria-hidden />
              </button>
            </>
          ) : null}
          <button
            type="button"
            className="rounded-md p-0.5 opacity-45 outline-none transition-opacity hover:bg-white/60 hover:opacity-80 focus-visible:ring-2 focus-visible:ring-ring dark:hover:bg-slate-800/80"
            aria-label={`Drag ${block.title}`}
            {...dragHandleProps}
          >
            <GripVertical className="size-4 shrink-0" aria-hidden />
          </button>
        </div>
      </div>
      <p className="mt-3 text-xs leading-5 opacity-75">{block.note}</p>
      <div className="mt-3 flex items-center justify-between text-xs font-medium">
        <span className="capitalize">{block.status}</span>
        <span>{block.hours}h</span>
      </div>
    </article>
  );
}

function MetricPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-sm dark:border-neutral-800 dark:bg-neutral-950">
      <span className="font-semibold text-slate-950 dark:text-neutral-50">
        {value}
      </span>
      <span className="text-slate-500 dark:text-neutral-400">{label}</span>
    </div>
  );
}

function findBlock(board: BoardState, blockId: UniqueIdentifier) {
  return Object.values(board)
    .flat()
    .find((block) => block.id === String(blockId));
}

function findDayForBlock(board: BoardState, blockId: UniqueIdentifier) {
  const id = String(blockId);

  return (Object.keys(board) as DayId[]).find((dayId) =>
    board[dayId].some((block) => block.id === id),
  );
}

function moveBlockAcrossDays(
  board: BoardState,
  activeId: string,
  activeDayId: DayId,
  overDayId: DayId,
  overId: string,
) {
  const activeBlocks = board[activeDayId];
  const overBlocks = board[overDayId];
  const activeIndex = activeBlocks.findIndex((block) => block.id === activeId);
  const activeBlock = activeBlocks[activeIndex];

  if (!activeBlock) {
    return board;
  }

  const overIndex = overBlocks.findIndex((block) => block.id === overId);
  const insertIndex = overIndex >= 0 ? overIndex : overBlocks.length;

  return {
    ...board,
    [activeDayId]: activeBlocks.filter((block) => block.id !== activeId),
    [overDayId]: [
      ...overBlocks.slice(0, insertIndex),
      activeBlock,
      ...overBlocks.slice(insertIndex),
    ],
  };
}

function createDefaultDraft(dayId: DayId): BlockFormState {
  return {
    dayId,
    title: "",
    area: "Planning",
    hours: "1",
    status: "planned",
    note: "",
  };
}

function createBlockId(title: string) {
  const slug =
    title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "block";

  return `${slug}-${Date.now()}`;
}

function removeBlock(board: BoardState, blockId: string) {
  const dayId = findDayForBlock(board, blockId);

  if (!dayId) {
    return board;
  }

  return {
    ...board,
    [dayId]: board[dayId].filter((block) => block.id !== blockId),
  };
}

function updateBlock(
  board: BoardState,
  {
    block,
    blockId,
    nextDayId,
    originalDayId,
  }: {
    block: WeekPlanBlock;
    blockId: string;
    nextDayId: DayId;
    originalDayId: DayId;
  },
) {
  const originalBlocks = board[originalDayId];
  const blockIndex = originalBlocks.findIndex((item) => item.id === blockId);

  if (blockIndex === -1) {
    return board;
  }

  if (originalDayId === nextDayId) {
    return {
      ...board,
      [originalDayId]: originalBlocks.map((item) =>
        item.id === blockId ? block : item,
      ),
    };
  }

  return {
    ...board,
    [originalDayId]: originalBlocks.filter((item) => item.id !== blockId),
    [nextDayId]: [...board[nextDayId], block],
  };
}
