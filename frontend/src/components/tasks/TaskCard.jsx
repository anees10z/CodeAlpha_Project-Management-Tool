import { useState } from "react";
import {
  CalendarDays,
  UserRound,
  Pencil,
  Trash2,
  Loader2,
  Flag,
} from "lucide-react";

import TaskForm from "./TaskForm";
import TaskComments from "./TaskComments";

const statusStyles = {
  todo: "bg-slate-100 text-slate-600",
  in_progress: "bg-blue-100 text-blue-700",
  done: "bg-emerald-100 text-emerald-700",
};

const statusLabels = {
  todo: "To Do",
  in_progress: "In Progress",
  done: "Done",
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
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const assignedMember = members?.find((member) => {
    const memberUser = member.user || member;
    const assignedId =
      task.assignedTo?._id || task.assignedTo;

    return memberUser?._id === assignedId;
  });

  const assignedUser = assignedMember?.user || assignedMember;

  const handleUpdate = async (formData) => {
    try {
      setSaving(true);
      setError("");

      await onUpdate(task._id, formData);
      setIsEditing(false);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to update task."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm(
      `Delete task "${task.title}"?`
    );

    if (!confirmed) return;

    try {
      setDeleting(true);
      setError("");
      await onDelete(task._id);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to delete task."
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleStatusChange = async (e) => {
    try {
      setError("");
      await onUpdate(task._id, { status: e.target.value });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to update task status."
      );
    }
  };

  if (isEditing) {
    return (
      <div className="rounded-2xl border border-indigo-200 bg-white p-4 shadow-sm">
        <TaskForm
          initialData={task}
          members={members}
          onSubmit={handleUpdate}
          onCancel={() => setIsEditing(false)}
          isSubmitting={saving}
        />

        {error && (
          <p className="mt-2 text-xs text-red-600">{error}</p>
        )}
      </div>
    );
  }

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-indigo-200 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="break-words text-sm font-semibold text-slate-800">
            {task.title}
          </h3>

          {task.description && (
            <p className="mt-1 whitespace-pre-wrap break-words text-xs leading-5 text-slate-500">
              {task.description}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {canEdit && (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="rounded-lg p-2 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
              title="Edit task"
            >
              <Pencil size={15} />
            </button>
          )}

          {canDelete && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
              title="Delete task"
            >
              {deleting ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <Trash2 size={15} />
              )}
            </button>
          )}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span
          className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
            statusStyles[task.status] || statusStyles.todo
          }`}
        >
          {statusLabels[task.status] || "To Do"}
        </span>

        <span
          className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
            priorityStyles[task.priority] || priorityStyles.medium
          }`}
        >
          <Flag size={10} />
          {task.priority || "medium"}
        </span>
      </div>

      {canChangeStatus && (
        <div className="mt-3">
          <label className="mb-1 block text-[10px] font-medium text-slate-500">
            Update status
          </label>

          <select
            value={task.status}
            onChange={handleStatusChange}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none focus:border-indigo-400"
          >
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="done">Done</option>
          </select>
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-slate-500">
        {assignedUser && (
          <span className="flex items-center gap-1.5">
            <UserRound size={13} />
            {assignedUser.name || "Assigned"}
          </span>
        )}

        {task.dueDate && (
          <span className="flex items-center gap-1.5">
            <CalendarDays size={13} />
            {new Date(task.dueDate).toLocaleDateString()}
          </span>
        )}

        {task.createdBy?.name && (
          <span className="text-slate-400">
            Created by {task.createdBy.name}
          </span>
        )}
      </div>

      {error && (
        <p className="mt-2 text-xs text-red-600">{error}</p>
      )}

      <TaskComments task={task} />
    </article>
  );
}

export default TaskCard;