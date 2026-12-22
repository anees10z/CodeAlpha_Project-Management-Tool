
import { useState } from "react";
import {
  CalendarDays,
  UserRound,
  Pencil,
  Trash2,
  Loader2,
  Flag,
  Clock3,
} from "lucide-react";

import TaskForm from "./TaskForm";
import TaskComments from "./TaskComments";

const statusStyles = {
  todo: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
  in_progress:
    "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  done: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
};

const statusLabels = {
  todo: "To Do",
  in_progress: "In Progress",
  done: "Done",
};

const priorityStyles = {
  low: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
  medium:
    "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  high: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
};

function formatDueDate(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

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
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [error, setError] = useState("");

  const assignedMember = members?.find((member) => {
    const memberUser = member.user || member;
    const assignedId = task.assignedTo?._id || task.assignedTo;

    return String(memberUser?._id) === String(assignedId);
  });

  const assignedUser = assignedMember?.user || assignedMember;
  const dueDate = formatDueDate(task.dueDate);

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
    if (!window.confirm(`Delete task "${task.title}"?`)) return;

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
    const newStatus = e.target.value;

    try {
      setUpdatingStatus(true);
      setError("");
      await onUpdate(task._id, { status: newStatus });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to update task status."
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (isEditing) {
    return (
      <div className="rounded-2xl border border-indigo-200 bg-white p-4 shadow-sm dark:border-indigo-900 dark:bg-slate-900 sm:p-5">
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
            Edit Task
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Update the task details below.
          </p>
        </div>

        <TaskForm
          initialData={task}
          members={members}
          onSubmit={handleUpdate}
          onCancel={() => setIsEditing(false)}
          submitting={saving}
        />

        {error && (
          <p
            role="alert"
            className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
          >
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <article className="group rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-800 sm:p-5">
      {/* Task heading and actions */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="break-words text-sm font-semibold leading-6 text-slate-800 dark:text-slate-100">
            {task.title}
          </h3>

          {task.description && (
            <p className="mt-1 whitespace-pre-wrap break-words text-xs leading-5 text-slate-500 dark:text-slate-400">
              {task.description}
            </p>
          )}
        </div>

        {(canEdit || canDelete) && (
          <div className="flex shrink-0 items-center gap-1">
            {canEdit && (
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setIsEditing(true);
                }}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:hover:bg-indigo-950 dark:hover:text-indigo-300"
                title="Edit task"
                aria-label="Edit task"
              >
                <Pencil size={15} />
              </button>
            )}

            {canDelete && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-red-950 dark:hover:text-red-300"
                title="Delete task"
                aria-label="Delete task"
              >
                {deleting ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <Trash2 size={15} />
                )}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Status and priority */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span
          className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
            statusStyles[task.status] || statusStyles.todo
          }`}
        >
          {statusLabels[task.status] || "To Do"}
        </span>

        <span
          className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize ${
            priorityStyles[task.priority] || priorityStyles.medium
          }`}
        >
          <Flag size={10} />
          {task.priority || "medium"}
        </span>
      </div>

      {/* Status update */}
      {canChangeStatus && (
        <div className="mt-4">
          <label className="mb-1.5 block text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Update status
          </label>

          <div className="relative">
            <select
              value={task.status}
              onChange={handleStatusChange}
              disabled={updatingStatus}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 disabled:cursor-wait disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:focus:ring-indigo-950"
            >
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="done">Done</option>
            </select>

            {updatingStatus && (
              <Loader2
                size={14}
                className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-indigo-500"
              />
            )}
          </div>
        </div>
      )}

      {/* Assignment and due date */}
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-3 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
        {assignedUser && (
          <span className="flex min-w-0 items-center gap-1.5">
            <UserRound size={13} className="shrink-0" />
            <span className="truncate">
              {assignedUser.name || "Assigned"}
            </span>
          </span>
        )}

        {dueDate && (
          <span className="flex items-center gap-1.5">
            <CalendarDays size={13} />
            {dueDate}
          </span>
        )}

        {task.createdBy?.name && (
          <span className="flex items-center gap-1.5 text-slate-400 dark:text-slate-500">
            <Clock3 size={13} />
            Created by {task.createdBy.name}
          </span>
        )}
      </div>

      {/* Error feedback */}
      {error && (
        <p
          role="alert"
          className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
        >
          {error}
        </p>
      )}

      {/* Comments */}
      <div className="mt-3">
        <TaskComments task={task} />
      </div>
    </article>
  );
}

export default TaskCard;
