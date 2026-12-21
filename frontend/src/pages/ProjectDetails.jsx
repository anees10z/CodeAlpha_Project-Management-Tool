
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  FolderKanban,
  Users,
  UserPlus,
  Trash2,
  Save,
  Loader2,
  Mail,
  ShieldCheck,
  ClipboardList,
  Plus,
} from "lucide-react";

import api from "../lib/api";
import { useAuth } from "../context/AuthContext";
import TaskForm from "../components/tasks/TaskForm";
import KanbanBoard from "../components/tasks/KanbanBoard";

function ProjectDetails() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { user, socket } = useAuth();

  const [project, setProject] = useState(null);
  const [members, setMembers] = useState([]);
  const [tasks, setTasks] = useState([]);

  const [loading, setLoading] = useState(true);
  const [tasksLoading, setTasksLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [email, setEmail] = useState("");
  const [addingMember, setAddingMember] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [showTaskForm, setShowTaskForm] = useState(false);
  const [creatingTask, setCreatingTask] = useState(false);

  const [editData, setEditData] = useState({
    name: "",
    description: "",
  });

  const fetchProjectData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [projectResponse, membersResponse, tasksResponse] =
        await Promise.all([
          api.get(`/projects/${projectId}`),
          api.get(`/projects/${projectId}/members`),
          api.get(`/projects/${projectId}/tasks`),
        ]);

      const projectData = projectResponse.data.project;

      setProject(projectData);
      setEditData({
        name: projectData.name,
        description: projectData.description || "",
      });

      setMembers(membersResponse.data.members || []);
      setTasks(tasksResponse.data.tasks || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load project details."
      );
    } finally {
      setLoading(false);
      setTasksLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    fetchProjectData();
  }, [fetchProjectData]);

  // Real-time task updates for this project.
  useEffect(() => {
    if (!socket || !projectId) return;

    const belongsToThisProject = (payload) =>
      String(payload?.projectId) === String(projectId);

    const handleTaskCreated = (payload) => {
      if (!belongsToThisProject(payload) || !payload.task?._id) {
        return;
      }

      setTasks((previous) => {
        const alreadyExists = previous.some(
          (task) =>
            String(task._id) === String(payload.task._id)
        );

        if (alreadyExists) return previous;

        return [payload.task, ...previous];
      });
    };

    const handleTaskUpdated = (payload) => {
      if (!belongsToThisProject(payload) || !payload.task?._id) {
        return;
      }

      setTasks((previous) => {
        const exists = previous.some(
          (task) =>
            String(task._id) === String(payload.task._id)
        );

        if (!exists) return [payload.task, ...previous];

        return previous.map((task) =>
          String(task._id) === String(payload.task._id)
            ? payload.task
            : task
        );
      });
    };

    const handleTaskDeleted = (payload) => {
      if (!belongsToThisProject(payload)) return;

      const deletedTaskId = payload.taskId || payload.task?._id;

      if (!deletedTaskId) return;

      setTasks((previous) =>
        previous.filter(
          (task) => String(task._id) !== String(deletedTaskId)
        )
      );
    };

    socket.on("task:created", handleTaskCreated);
    socket.on("task:updated", handleTaskUpdated);
    socket.on("task:deleted", handleTaskDeleted);

    return () => {
      socket.off("task:created", handleTaskCreated);
      socket.off("task:updated", handleTaskUpdated);
      socket.off("task:deleted", handleTaskDeleted);
    };
  }, [socket, projectId]);

  const currentMembership = members.find(
    (member) => String(member.user?._id) === String(user?._id)
  );

  const currentRole = currentMembership?.role || "member";

  const canManage = ["owner", "admin"].includes(currentRole);
  const isOwner = currentRole === "owner";

  const showMessage = (message) => {
    setSuccess(message);
    window.setTimeout(() => setSuccess(""), 3000);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const response = await api.patch(
        `/projects/${projectId}`,
        editData
      );

      setProject(response.data.project);
      showMessage("Project updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update project."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();

    try {
      setAddingMember(true);
      setError("");

      await api.post(`/projects/${projectId}/members`, {
        email,
      });

      setEmail("");
      await fetchProjectData();
      showMessage("Team member added successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to add team member."
      );
    } finally {
      setAddingMember(false);
    }
  };

  const handleRemoveMember = async (memberUserId) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this member?"
    );

    if (!confirmed) return;

    try {
      setError("");

      await api.delete(
        `/projects/${projectId}/members/${memberUserId}`
      );

      await fetchProjectData();
      showMessage("Team member removed successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to remove member."
      );
    }
  };

  const handleDeleteProject = async () => {
    const confirmed = window.confirm(
      "Delete this project permanently? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setDeleting(true);
      setError("");

      await api.delete(`/projects/${projectId}`);

      navigate("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete project."
      );
      setDeleting(false);
    }
  };

  const handleCreateTask = async (data) => {
    try {
      setCreatingTask(true);
      setError("");

      const response = await api.post(
        `/projects/${projectId}/tasks`,
        data
      );

      setTasks((previous) => {
        const exists = previous.some(
          (task) =>
            String(task._id) === String(response.data.task._id)
        );

        return exists
          ? previous
          : [response.data.task, ...previous];
      });

      setShowTaskForm(false);
      showMessage("Task created successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to create task."
      );
    } finally {
      setCreatingTask(false);
    }
  };

  const handleUpdateTask = async (taskId, data) => {
    try {
      setError("");

      const response = await api.patch(
        `/tasks/${taskId}`,
        data
      );

      setTasks((previous) =>
        previous.map((task) =>
          String(task._id) === String(taskId)
            ? response.data.task
            : task
        )
      );

      showMessage("Task updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update task."
      );
      throw err;
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      setError("");

      await api.delete(`/tasks/${taskId}`);

      setTasks((previous) =>
        previous.filter(
          (task) => String(task._id) !== String(taskId)
        )
      );

      showMessage("Task deleted successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete task."
      );
      throw err;
    }
  };

  const todoCount = tasks.filter(
    (task) => task.status === "todo"
  ).length;

  const progressCount = tasks.filter(
    (task) => task.status === "in_progress"
  ).length;

  const doneCount = tasks.filter(
    (task) => task.status === "done"
  ).length;

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Loader2
          className="animate-spin text-indigo-600"
          size={32}
        />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-5">
        <h2 className="text-xl font-bold text-slate-900">
          Project not available
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          {error || "The project could not be found."}
        </p>

        <Link
          to="/dashboard"
          className="mt-5 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <Link
            to="/dashboard"
            className="flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-indigo-600"
          >
            <ArrowLeft size={18} />
            Back to Projects
          </Link>

          <div className="flex items-center gap-2">
            <FolderKanban
              className="text-indigo-600"
              size={22}
            />
            <span className="font-bold text-slate-900">
              WorkSphere
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-10 lg:px-8">
        {/* Project heading */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold uppercase text-indigo-700">
                Project Workspace
              </span>

              <h1 className="mt-4 text-3xl font-bold text-slate-900">
                {project.name}
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                {project.description || "No project description."}
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-xl bg-indigo-50 px-4 py-3 text-indigo-700">
              <Users size={20} />
              <span className="text-sm font-semibold">
                {members.length} Members
              </span>
            </div>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-5">
            <p className="text-xs text-slate-500">Created by</p>
            <p className="mt-1 text-sm font-semibold text-slate-800">
              {project.owner?.name || "Project owner"}
            </p>
          </div>
        </div>

        {/* Feedback */}
        {error && (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mt-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {success}
          </div>
        )}

        {/* Task Management */}
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <ClipboardList size={21} />
              </div>

              <div>
                <h2 className="font-bold text-slate-900">
                  Project Tasks
                </h2>
                <p className="text-sm text-slate-500">
                  Create, assign and track your team's work.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowTaskForm((value) => !value)}
              className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              <Plus size={18} />
              {showTaskForm ? "Close Form" : "Create Task"}
            </button>
          </div>

          {/* Task creation form */}
          {showTaskForm && (
            <div className="mt-6 rounded-xl border border-indigo-100 bg-indigo-50/40 p-5">
              <h3 className="mb-4 font-semibold text-slate-900">
                Create a New Task
              </h3>

              <TaskForm
                members={members}
                onSubmit={handleCreateTask}
                onCancel={() => setShowTaskForm(false)}
                submitting={creatingTask}
              />
            </div>
          )}

          {/* Task summary */}
          <div className="mt-6 grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-slate-50 p-3 text-center">
              <p className="text-2xl font-bold text-slate-800">
                {todoCount}
              </p>
              <p className="mt-1 text-xs font-medium text-slate-500">
                To Do
              </p>
            </div>

            <div className="rounded-xl bg-blue-50 p-3 text-center">
              <p className="text-2xl font-bold text-blue-700">
                {progressCount}
              </p>
              <p className="mt-1 text-xs font-medium text-blue-600">
                In Progress
              </p>
            </div>

            <div className="rounded-xl bg-green-50 p-3 text-center">
              <p className="text-2xl font-bold text-green-700">
                {doneCount}
              </p>
              <p className="mt-1 text-xs font-medium text-green-600">
                Completed
              </p>
            </div>
          </div>

          {/* Kanban Board */}
          <div className="mt-6">
            {tasksLoading ? (
              <div className="flex justify-center py-10">
                <Loader2
                  className="animate-spin text-indigo-600"
                  size={28}
                />
              </div>
            ) : (
              <KanbanBoard
                tasks={tasks}
                members={members}
                user={user}
                currentRole={currentRole}
                onUpdate={handleUpdateTask}
                onDelete={handleDeleteTask}
                onStatusChange={(taskId, status) =>
                  handleUpdateTask(taskId, { status })
                }
              />
            )}
          </div>
        </section>

        {/* Edit project */}
        {canManage && (
          <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <FolderKanban size={21} />
              </div>

              <div>
                <h2 className="font-bold text-slate-900">
                  Project Settings
                </h2>
                <p className="text-sm text-slate-500">
                  Update your project information.
                </p>
              </div>
            </div>

            <form onSubmit={handleUpdate} className="mt-6 space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Project Name
                </label>

                <input
                  required
                  minLength={2}
                  maxLength={100}
                  value={editData.name}
                  onChange={(e) =>
                    setEditData({
                      ...editData,
                      name: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Description
                </label>

                <textarea
                  rows={3}
                  maxLength={1000}
                  value={editData.description}
                  onChange={(e) =>
                    setEditData({
                      ...editData,
                      description: e.target.value,
                    })
                  }
                  className="w-full resize-none rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Save size={17} />
                )}
                Save Changes
              </button>
            </form>
          </section>
        )}

        {/* Team Members */}
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-green-50 p-3 text-green-600">
              <Users size={21} />
            </div>

            <div>
              <h2 className="font-bold text-slate-900">
                Team Members
              </h2>
              <p className="text-sm text-slate-500">
                People collaborating on this project.
              </p>
            </div>
          </div>

          {/* Add member */}
          {canManage && (
            <form
              onSubmit={handleAddMember}
              className="mt-6 flex flex-col gap-3 sm:flex-row"
            >
              <div className="relative flex-1">
                <Mail
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter registered user's email"
                  className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-4 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <button
                type="submit"
                disabled={addingMember}
                className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {addingMember ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <UserPlus size={17} />
                )}
                Add Member
              </button>
            </form>
          )}

          {/* Members list */}
          <div className="mt-6 divide-y divide-slate-100">
            {members.map((member) => {
              const memberUser = member.user;
              const isCurrentUser =
                String(memberUser?._id) === String(user?._id);

              const canRemove =
                canManage &&
                member.role !== "owner" &&
                !(
                  currentRole === "admin" &&
                  member.role === "admin"
                );

              return (
                <div
                  key={member._id}
                  className="flex items-center justify-between gap-3 py-4"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
                      {memberUser?.name
                        ?.charAt(0)
                        ?.toUpperCase() || "U"}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {memberUser?.name || "Unknown User"}
                        {isCurrentUser && (
                          <span className="ml-2 text-xs font-normal text-slate-500">
                            (You)
                          </span>
                        )}
                      </p>

                      <p className="truncate text-xs text-slate-500">
                        {memberUser?.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <span className="flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold capitalize text-slate-700">
                      {member.role === "owner" && (
                        <ShieldCheck size={13} />
                      )}
                      {member.role}
                    </span>

                    {canRemove && (
                      <button
                        type="button"
                        onClick={() =>
                          handleRemoveMember(memberUser._id)
                        }
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                        title="Remove member"
                      >
                        <Trash2 size={17} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            {members.length === 0 && (
              <p className="py-8 text-center text-sm text-slate-500">
                No team members found.
              </p>
            )}
          </div>
        </section>

        {/* Delete Project */}
        {isOwner && (
          <section className="mt-8 rounded-2xl border border-red-200 bg-white p-6 shadow-sm">
            <h2 className="font-bold text-red-700">Danger Zone</h2>

            <p className="mt-2 text-sm text-slate-500">
              Deleting this project will permanently remove its
              project and membership records.
            </p>

            <button
              type="button"
              onClick={handleDeleteProject}
              disabled={deleting}
              className="mt-5 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-100 disabled:opacity-60"
            >
              {deleting ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Trash2 size={17} />
              )}
              Delete Project
            </button>
          </section>
        )}
      </main>
    </div>
  );
}

export default ProjectDetails;
