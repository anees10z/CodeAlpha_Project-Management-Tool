
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import TaskCard from "./TaskCard";

function DraggableTaskCard({
  task,
  members,
  canEdit,
  canChangeStatus,
  canDelete,
  canDrag,
  onUpdate,
  onDelete,
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task._id,
    disabled: !canDrag,
    data: { type: "task", status: task.status },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.45 : 1,
  };

  return (
    <article
      ref={setNodeRef}
      style={style}
      className="rounded-xl focus-within:ring-2 focus-within:ring-indigo-200"
    >
      <div className="mb-1 flex items-center justify-between px-1">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          {canDrag ? "Drag to move" : "Task"}
        </span>

        <button
          type="button"
          {...attributes}
          {...(canDrag ? listeners : {})}
          disabled={!canDrag}
          aria-label={`Drag task ${task.title}`}
          title={
            canDrag
              ? "Drag task to another status"
              : "You cannot move this task"
          }
          className={`touch-none rounded-md p-1 ${
            canDrag
              ? "cursor-grab text-slate-400 hover:bg-slate-200 hover:text-slate-700 active:cursor-grabbing"
              : "cursor-not-allowed text-slate-200"
          }`}
        >
          <GripVertical size={16} />
        </button>
      </div>

      <TaskCard
        task={task}
        members={members}
        canEdit={canEdit}
        canChangeStatus={canChangeStatus}
        canDelete={canDelete}
        onUpdate={onUpdate}
        onDelete={onDelete}
      />
    </article>
  );
}

export default DraggableTaskCard;
