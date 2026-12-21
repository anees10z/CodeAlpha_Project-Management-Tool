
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
import { useMemo, useState } from "react";
import { CheckCircle2, Circle, CircleDot, ListTodo } from "lucide-react";
import DraggableTaskCard from "./DraggableTaskCard";

const columns = [
  {
    id: "todo",
    title: "To Do",
    description: "Tasks waiting to be started",
    icon: Circle,
    header: "border-slate-200 bg-slate-50",
    count: "bg-slate-200 text-slate-700",
  },
  {
    id: "in_progress",
    title: "In Progress",
    description: "Work currently underway",
    icon: CircleDot,
    header: "border-blue-200 bg-blue-50",
    count: "bg-blue-100 text-blue-700",
  },
  {
    id: "done",
    title: "Done",
    description: "Successfully completed",
    icon: CheckCircle2,
    header: "border-green-200 bg-green-50",
    count: "bg-green-100 text-green-700",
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
      className={`min-w-0 rounded-2xl border p-3 transition ${
        isOver
          ? "border-indigo-400 bg-indigo-50/60 ring-2 ring-indigo-100"
          : "border-slate-200 bg-slate-50/70"
      }`}
    >
      <div
        className={`mb-4 flex items-center justify-between rounded-xl border px-3 py-3 ${column.header}`}
      >
        <div className="flex min-w-0 items-center gap-2">
          <Icon size={18} />
          <div className="min-w-0">
            <h3 className="font-bold text-slate-800">{column.title}</h3>
            <p className="hidden text-xs text-slate-500 sm:block">
              {column.description}
            </p>
          </div>
        </div>
        <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${column.count}`}>
          {tasks.length}
        </span>
      </div>

      <SortableContext
        items={tasks.map((task) => task._id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="min-h-32 space-y-3">
          {tasks.map((task) => {
            const isCreator = task.createdBy?._id === user?._id;
            const isAssignee = task.assignedTo?._id === user?._id;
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
            <div className="flex min-h-28 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white/70 px-3 text-center">
              <ListTodo size={22} className="text-slate-300" />
              <p className="mt-2 text-xs font-medium text-slate-500">
                Drop tasks here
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
    const task = tasks.find((item) => item._id === active.id);
    setDraggingTask(task || null);
  };

  const handleDragEnd = async ({ active, over }) => {
    setDraggingTask(null);
    if (!over) return;

    const task = tasks.find((item) => item._id === active.id);
    if (!task) return;

    const targetStatus =
      over.data.current?.status ||
      (columns.some((column) => column.id === over.id) ? over.id : null);

    if (!targetStatus || targetStatus === task.status) return;

    const isCreator = task.createdBy?._id === user?._id;
    const isAssignee = task.assignedTo?._id === user?._id;
    const canManage = ["owner", "admin"].includes(currentRole);

    if (!canManage && !isCreator && !isAssignee) return;

    try {
      await onStatusChange(task._id, targetStatus);
    } catch {
      // Parent page displays the API error.
      // Server-confirmed task state remains unchanged on failure.
    }
  };

  const handleDragCancel = () => setDraggingTask(null);

  return (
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
        <div className="pointer-events-none fixed left-1/2 top-4 z-50 hidden -translate-x-1/2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-xl md:block">
          Moving: {draggingTask.title}
        </div>
      )}
    </DndContext>
  );
}

export default KanbanBoard;
