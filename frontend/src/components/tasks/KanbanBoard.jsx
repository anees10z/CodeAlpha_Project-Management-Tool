
import { useMemo, useState } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  useDroppable,
} from "@dnd-kit/core";

import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";

import {
  CheckCircle2,
  Circle,
  CircleDot,
  ListTodo,
} from "lucide-react";

import DraggableTaskCard from "./DraggableTaskCard";

const columns = [
  {
    id: "todo",
    title: "To Do",
    description: "Tasks waiting to be started",
    icon: Circle,
    header:
      "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200",
    count:
      "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200",
    accent: "bg-slate-400",
  },
  {
    id: "in_progress",
    title: "In Progress",
    description: "Work currently underway",
    icon: CircleDot,
    header:
      "border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-300",
    count:
      "bg-blue-100 text-blue-700 dark:bg-blue-900/60 dark:text-blue-300",
    accent: "bg-blue-500",
  },
  {
    id: "done",
    title: "Done",
    description: "Successfully completed",
    icon: CheckCircle2,
    header:
      "border-green-200 bg-green-50 text-green-800 dark:border-green-900 dark:bg-green-950/50 dark:text-green-300",
    count:
      "bg-green-100 text-green-700 dark:bg-green-900/60 dark:text-green-300",
    accent: "bg-green-500",
  },
];

function KanbanColumn({
  column,
  tasks,
  members,
  user,
  currentRole,
  onUpdate,
  onDelete,
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: { type: "column", status: column.id },
  });

  const Icon = column.icon;

  return (
    <section
      ref={setNodeRef}
      aria-label={`${column.title} tasks`}
      className={`flex min-w-0 flex-col rounded-2xl border p-3 transition-all duration-200 sm:p-4 ${
        isOver
          ? "border-indigo-400 bg-indigo-50/70 ring-2 ring-indigo-200 dark:border-indigo-500 dark:bg-indigo-950/40 dark:ring-indigo-900"
          : "border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-950/40"
      }`}
    >
      {/* Column header */}
      <div
        className={`mb-4 flex items-center justify-between gap-2 rounded-xl border px-3 py-3 ${column.header}`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/70 dark:bg-slate-900/50">
            <Icon size={19} />
          </div>

          <div className="min-w-0">
            <h3 className="text-sm font-bold">{column.title}</h3>
            <p className="hidden text-xs opacity-70 sm:block">
              {column.description}
            </p>
          </div>
        </div>

        <span
          className={`flex h-7 min-w-7 items-center justify-center rounded-full px-2 text-xs font-bold ${column.count}`}
          aria-label={`${tasks.length} tasks`}
        >
          {tasks.length}
        </span>
      </div>

      {/* Sortable tasks */}
      <SortableContext
        items={tasks.map((task) => task._id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="min-h-36 flex-1 space-y-3">
          {tasks.map((task) => {
            const isCreator =
              String(task.createdBy?._id) === String(user?._id);

            const isAssignee =
              String(task.assignedTo?._id) === String(user?._id);

            const canManage = ["owner", "admin"].includes(currentRole);
            const canEdit = canManage || isCreator;
            const canChangeStatus = canEdit || isAssignee;
            const canDelete = canManage || isCreator;

            return (
              <DraggableTaskCard
                key={task._id}
                task={task}
                members={members}
                canEdit={canEdit}
                canChangeStatus={canChangeStatus}
                canDelete={canDelete}
                canDrag={canChangeStatus}
                onUpdate={onUpdate}
                onDelete={onDelete}
              />
            );
          })}

          {tasks.length === 0 && (
            <div
              className={`flex min-h-36 flex-col items-center justify-center rounded-xl border border-dashed px-3 text-center transition ${
                isOver
                  ? "border-indigo-400 bg-indigo-50 dark:border-indigo-500 dark:bg-indigo-950/30"
                  : "border-slate-300 bg-white/70 dark:border-slate-700 dark:bg-slate-900/60"
              }`}
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
                <ListTodo
                  size={22}
                  className="text-slate-400 dark:text-slate-500"
                />
              </div>

              <p className="mt-3 text-xs font-semibold text-slate-600 dark:text-slate-300">
                No tasks here yet
              </p>

              <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
                {isOver ? "Drop task here" : "Drag a task here"}
              </p>
            </div>
          )}
        </div>
      </SortableContext>
    </section>
  );
}

function KanbanBoard({
  tasks,
  members,
  user,
  currentRole,
  onUpdate,
  onDelete,
  onStatusChange,
}) {
  const [draggingTask, setDraggingTask] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const groupedTasks = useMemo(
    () =>
      columns.reduce((groups, column) => {
        groups[column.id] = tasks.filter(
          (task) => task.status === column.id
        );
        return groups;
      }, {}),
    [tasks]
  );

  const handleDragStart = ({ active }) => {
    const task = tasks.find(
      (item) => String(item._id) === String(active.id)
    );

    setDraggingTask(task || null);
  };

  const handleDragEnd = async ({ active, over }) => {
    setDraggingTask(null);

    if (!over) return;

    const task = tasks.find(
      (item) => String(item._id) === String(active.id)
    );

    if (!task) return;

    const targetStatus =
      over.data.current?.status ||
      (columns.some((column) => column.id === over.id)
        ? over.id
        : null);

    if (!targetStatus || targetStatus === task.status) return;

    const isCreator =
      String(task.createdBy?._id) === String(user?._id);

    const isAssignee =
      String(task.assignedTo?._id) === String(user?._id);

    const canManage = ["owner", "admin"].includes(currentRole);

    if (!canManage && !isCreator && !isAssignee) return;

    try {
      await onStatusChange(task._id, targetStatus);
    } catch {
      // Parent page displays the API error.
    }
  };

  const handleDragCancel = () => setDraggingTask(null);

  const totalTasks = tasks.length;

  return (
    <div className="w-full">
      {/* Board information */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
            Project Board
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Drag and drop tasks to update their status.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900">
          <ListTodo
            size={14}
            className="text-indigo-500"
          />
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            {totalTasks} {totalTasks === 1 ? "task" : "tasks"}
          </span>
        </div>
      </div>

      {/* Kanban columns */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {columns.map((column) => (
            <KanbanColumn
              key={column.id}
              column={column}
              tasks={groupedTasks[column.id] || []}
              members={members}
              user={user}
              currentRole={currentRole}
              onUpdate={onUpdate}
              onDelete={onDelete}
            />
          ))}
        </div>

        {draggingTask && (
          <div className="pointer-events-none fixed left-1/2 top-4 z-50 hidden -translate-x-1/2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-xl md:block">
            Moving: {draggingTask.title}
          </div>
        )}
      </DndContext>
    </div>
  );
}

export default KanbanBoard;
