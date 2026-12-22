
import { useEffect, useState } from "react";
import { Loader2, Save, X } from "lucide-react";

const emptyForm = {
  title: "",
  description: "",
  assignedTo: "",
  status: "todo",
  priority: "medium",
  dueDate: "",
};

function getLocalDateValue(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function TaskForm({
  members = [],
  initialData = null,
  onSubmit,
  onCancel,
  submitting = false,
  isSubmitting = false,
  statusOnly = false,
}) {
  const [form, setForm] = useState(emptyForm);
  const [validationError, setValidationError] = useState("");

  const isBusy = submitting || isSubmitting;

  useEffect(() => {
    if (initialData) {
      setForm({
        title: initialData.title || "",
        description: initialData.description || "",
        assignedTo:
          initialData.assignedTo?._id ||
          initialData.assignedTo ||
          "",
        status: initialData.status || "todo",
        priority: initialData.priority || "medium",
        dueDate: getLocalDateValue(initialData.dueDate),
      });
    } else {
      setForm(emptyForm);
    }

    setValidationError("");
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (validationError) {
      setValidationError("");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (isBusy) return;

    if (statusOnly) {
      onSubmit({ status: form.status });
      return;
    }

    const title = form.title.trim();

    if (title.length < 2) {
      setValidationError("Task title must contain at least 2 characters.");
      return;
    }

    if (title.length > 150) {
      setValidationError("Task title cannot exceed 150 characters.");
      return;
    }

    setValidationError("");

    onSubmit({
      title,
      description: form.description.trim(),
      assignedTo: form.assignedTo || null,
      status: form.status,
      priority: form.priority,
      dueDate: form.dueDate || null,
    });
  };

  const fieldClass =
    "w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:hover:border-slate-600 dark:focus:ring-indigo-950";

  const labelClass =
    "mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {!statusOnly && (
        <>
          {/* Task title */}
          <div>
            <label htmlFor="task-title" className={labelClass}>
              Task Title <span className="text-red-500">*</span>
            </label>

            <input
              id="task-title"
              name="title"
              type="text"
              value={form.title}
              onChange={handleChange}
              required
              minLength={2}
              maxLength={150}
              placeholder="e.g. Build login page"
              className={fieldClass}
            />
          </div>

          {/* Description */}
          <div>
            <label htmlFor="task-description" className={labelClass}>
              Description
            </label>

            <textarea
              id="task-description"
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={3}
              maxLength={1000}
              placeholder="Describe what needs to be done..."
              className={`${fieldClass} resize-y`}
            />

            <p className="mt-1 text-right text-[10px] text-slate-400 dark:text-slate-500">
              {form.description.length}/1000
            </p>
          </div>

          {/* Assignee and due date */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="task-assignee" className={labelClass}>
                Assign To
              </label>

              <select
                id="task-assignee"
                name="assignedTo"
                value={form.assignedTo}
                onChange={handleChange}
                className={fieldClass}
              >
                <option value="">Unassigned</option>

                {members.map((member) => {
                  const memberUser = member.user || member;
                  const memberId = memberUser?._id;

                  if (!memberId) return null;

                  return (
                    <option key={memberId} value={memberId}>
                      {memberUser.name || "Unknown User"}
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label htmlFor="task-due-date" className={labelClass}>
                Due Date
              </label>

              <input
                id="task-due-date"
                type="date"
                name="dueDate"
                value={form.dueDate}
                onChange={handleChange}
                className={fieldClass}
              />
            </div>
          </div>

          {/* Priority */}
          <div>
            <label htmlFor="task-priority" className={labelClass}>
              Priority
            </label>

            <select
              id="task-priority"
              name="priority"
              value={form.priority}
              onChange={handleChange}
              className={fieldClass}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
        </>
      )}

      {/* Status */}
      <div>
        <label htmlFor="task-status" className={labelClass}>
          Status
        </label>

        <select
          id="task-status"
          name="status"
          value={form.status}
          onChange={handleChange}
          className={fieldClass}
        >
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="done">Done</option>
        </select>
      </div>

      {/* Validation feedback */}
      {validationError && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
        >
          {validationError}
        </p>
      )}

      {/* Form actions */}
      <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
        <button
          type="submit"
          disabled={isBusy}
          className="flex min-w-[130px] items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:focus-visible:ring-offset-slate-900"
        >
          {isBusy ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <Save size={16} />
          )}

          {isBusy
            ? "Saving..."
            : initialData
              ? "Save Changes"
              : "Create Task"}
        </button>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isBusy}
            className="flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <X size={16} />
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default TaskForm;
