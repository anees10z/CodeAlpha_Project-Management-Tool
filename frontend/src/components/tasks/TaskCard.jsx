
import { useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  CircleDot,
  Clock3,
  Pencil,
  Trash2,
} from "lucide-react";
import TaskForm from "./TaskForm";

const statusLabels = {
  todo: "To Do",
  in_progress: "In Progress",
  done: "Done",
};

const statusStyles = {
  todo: "bg-slate-100 text-slate-700",
  in_progress: "bg-blue-100 text-blue-700",
  done: "bg-green-100 text-green-700",
};

const priorityStyles = {
  low: "bg-slate-100 text-slate-600",
  medium: "bg-amber-100 text-amber-700",
  high: "bg-red-100 text-red-700",
};

function TaskCard({
  task,
  members,
  canEdit,
  canChangeStatus,
  canDelete,
  onUpdate,
  onDelete,
}) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleUpdate = async (data) => {
    try {
      setSaving(true);
      await onUpdate(task._id, data);
      setEditing(false);
    } catch {
      // ProjectDetails already displays the API error.
      // Keep the edit form open so the user can retry.
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    const confirmed = window.confirm(
      `Delete "${task.title}" permanently?`
    );

    if (confirmed) {
      onDelete(task._id);
    }
  };

  const assignee = task.assignedTo;

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md">
      {editing ? (
        <TaskForm
          members={members}
          initialData={task}
          onSubmit={handleUpdate}
          onCancel={() => setEditing(false)}
          submitting={saving}
          statusOnly={!canEdit}
        />
      ) : (
        <>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h3 className="break-words font-semibold text-slate-900">
                {task.title}
              </h3>

              <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-slate-500">
                {task.description || "No description provided."}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              {(canEdit || canChangeStatus) && (
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  title={canEdit ? "Edit task" : "Update status"}
                  className="rounded-lg p-2 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600"
                >
                  <Pencil size={17} />
                </button>
              )}

              {canDelete && (
                <button
                  type="button"
                  onClick={handleDelete}
                  title="Delete task"
                  className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 size={17} />
                </button>
              )}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                statusStyles[task.status] || statusStyles.todo
              }`}
            >
              {statusLabels[task.status] || task.status}
            </span>

            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                priorityStyles[task.priority] ||
                priorityStyles.medium
              }`}
            >
              {task.priority || "medium"} priority
            </span>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
              <span className="flex items-center gap-1.5">
                <CircleDot size={14} />
                {task.createdBy?.name || "Unknown creator"}
              </span>

              {task.dueDate && (
                <span className="flex items-center gap-1.5">
                  <CalendarDays size={14} />
                  {new Date(task.dueDate).toLocaleDateString()}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {assignee ? (
                <>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                    {assignee.name?.charAt(0)?.toUpperCase() || "U"}
                  </span>

                  <span className="max-w-32 truncate text-xs font-medium text-slate-600">
                    {assignee.name}
                  </span>
                </>
              ) : (
                <span className="flex items-center gap-1 text-xs text-slate-400">
                  <Clock3 size={14} />
                  Unassigned
                </span>
              )}
            </div>
          </div>

          {task.status === "done" && (
            <div className="mt-3 flex items-center gap-1.5 text-xs font-medium text-green-600">
              <CheckCircle2 size={14} />
              Task completed
            </div>
          )}
        </>
      )}
    </article>
  );
}

export default TaskCard;
