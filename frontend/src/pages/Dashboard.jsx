
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  FolderKanban,
  Users,
  LogOut,
  ArrowRight,
  Loader2,
  X,
  CalendarDays,
  LayoutDashboard,
  RefreshCw,
  FolderPlus,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Moon,
  Sun,
} from "lucide-react";

import api from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

function Dashboard() {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });

  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/projects");
      setProjects(response.data.projects || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load projects. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleCreateProject = async (e) => {
    e.preventDefault();

    try {
      setCreating(true);
      setError("");
      setSuccessMessage("");

      await api.post("/projects", formData);

      setFormData({ name: "", description: "" });
      setShowForm(false);
      setSuccessMessage("Your project has been created successfully.");

      await fetchProjects();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to create project. Please try again."
      );
    } finally {
      setCreating(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      console.error("Logout failed:", err);
      setError("Unable to logout. Please try again.");
    }
  };

  const firstName = user?.name?.split(" ")[0] || "User";

  return (
    <div className="ws-dashboard">
      <header className="ws-navbar">
        <div className="ws-container flex min-h-[72px] items-center justify-between gap-3">
          <Link to="/dashboard" className="flex shrink-0 items-center gap-2">
            <div className="rounded-xl bg-indigo-600 p-2.5 text-white shadow-sm">
              <FolderKanban size={21} />
            </div>

            <span className="text-xl font-extrabold tracking-tight">
              Work<span className="text-indigo-500">Sphere</span>
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden text-right md:block">
              <p className="text-sm font-semibold">{user?.name}</p>
              <p className="ws-muted text-xs">{user?.email}</p>
            </div>

            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
              {firstName.charAt(0).toUpperCase()}
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              className="ws-theme-button"
              title={isDark ? "Switch to light mode" : "Switch to dark mode"}
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            >
              {isDark ? <Sun size={17} /> : <Moon size={17} />}
              <span className="hidden text-sm font-medium sm:inline">
                {isDark ? "Light Mode" : "Dark Mode"}
              </span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="ws-theme-button"
              title="Logout"
            >
              <LogOut size={17} />
              <span className="hidden text-sm font-medium sm:inline">
                Logout
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="ws-container py-8 sm:py-10">
        <section className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <div
              className="mb-3 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold uppercase tracking-wider"
              style={{
                background: "var(--ws-primary-soft)",
                color: "var(--ws-primary)",
              }}
            >
              <Sparkles size={14} />
              Workspace overview
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Welcome back, {firstName}!
            </h1>

            <p className="ws-muted mt-2 text-sm sm:text-base">
              Here's what's happening with your projects today.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setError("");
              setShowForm(true);
            }}
            className="ws-primary inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold shadow-sm"
          >
            <Plus size={19} />
            Create Project
          </button>
        </section>

        {error && (
          <div
            role="alert"
            className="mt-6 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
          >
            <div className="flex items-start gap-2">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>

            <button
              type="button"
              onClick={() => setError("")}
              aria-label="Dismiss error"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {successMessage && (
          <div
            role="status"
            className="mt-6 flex items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700 dark:border-green-900 dark:bg-green-950/40 dark:text-green-300"
          >
            <span className="flex items-center gap-2">
              <CheckCircle2 size={18} />
              {successMessage}
            </span>

            <button
              type="button"
              onClick={() => setSuccessMessage("")}
              aria-label="Dismiss message"
            >
              <X size={17} />
            </button>
          </div>
        )}

        <section className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="ws-surface flex items-center justify-between p-5 sm:p-6">
            <div>
              <p className="ws-muted text-sm font-medium">My Projects</p>
              <p className="mt-2 text-3xl font-extrabold">
                {loading ? "—" : projects.length}
              </p>
              <p className="ws-muted mt-1 text-xs">
                Projects you own or collaborate on
              </p>
            </div>

            <div
              className="rounded-2xl p-3"
              style={{
                background: "var(--ws-primary-soft)",
                color: "var(--ws-primary)",
              }}
            >
              <FolderKanban size={26} />
            </div>
          </div>

          <div className="ws-surface flex items-center justify-between p-5 sm:p-6">
            <div>
              <p className="ws-muted text-sm font-medium">Workspace</p>
              <p className="mt-2 text-xl font-extrabold">
                Team Collaboration
              </p>
              <p className="ws-muted mt-1 text-xs">
                Plan, organize and work together
              </p>
            </div>

            <div className="rounded-2xl bg-green-100 p-3 text-green-700 dark:bg-green-950 dark:text-green-300">
              <Users size={26} />
            </div>
          </div>
        </section>

        <section className="mt-10">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-xl font-bold">
                <LayoutDashboard size={21} />
                Your Projects
              </h2>
              <p className="ws-muted mt-1 text-sm">
                All your projects in one place.
              </p>
            </div>

            <div className="flex items-center gap-2">
              {!loading && (
                <span
                  className="rounded-full px-3 py-1.5 text-xs font-bold"
                  style={{
                    background: "var(--ws-primary-soft)",
                    color: "var(--ws-primary)",
                  }}
                >
                  {projects.length}{" "}
                  {projects.length === 1 ? "Project" : "Projects"}
                </span>
              )}

              <button
                type="button"
                onClick={fetchProjects}
                disabled={loading}
                className="ws-theme-button"
                title="Refresh projects"
                aria-label="Refresh projects"
              >
                <RefreshCw
                  size={16}
                  className={loading ? "animate-spin" : ""}
                />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div key={item} className="ws-surface p-6">
                  <div className="ws-skeleton h-11 w-11 rounded-xl" />
                  <div className="ws-skeleton mt-6 h-5 w-3/4" />
                  <div className="ws-skeleton mt-3 h-3 w-full" />
                  <div className="ws-skeleton mt-2 h-3 w-2/3" />
                  <div className="ws-skeleton mt-7 h-8 w-full" />
                </div>
              ))}
            </div>
          ) : error && projects.length === 0 ? (
            <div className="ws-surface px-5 py-14 text-center">
              <AlertCircle size={34} className="mx-auto text-red-500" />

              <h3 className="mt-4 text-lg font-bold">
                Couldn't load your projects
              </h3>

              <p className="ws-muted mt-2 text-sm">
                Check your connection and try again.
              </p>

              <button
                type="button"
                onClick={fetchProjects}
                className="ws-primary mt-5 inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold"
              >
                <RefreshCw size={16} />
                Try again
              </button>
            </div>
          ) : projects.length === 0 ? (
            <div className="ws-surface px-5 py-14 text-center sm:py-16">
              <div
                className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl"
                style={{
                  background: "var(--ws-primary-soft)",
                  color: "var(--ws-primary)",
                }}
              >
                <FolderPlus size={30} />
              </div>

              <h3 className="mt-5 text-lg font-bold">
                Your workspace is waiting!
              </h3>

              <p className="ws-muted mx-auto mt-2 max-w-sm text-sm leading-6">
                You haven't created any projects yet. Start your first project
                and invite your team to collaborate.
              </p>

              <button
                type="button"
                onClick={() => setShowForm(true)}
                className="ws-primary mt-6 inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
              >
                <Plus size={17} />
                Create your first project
              </button>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {projects.map((project) => (
                <Link
                  key={project._id}
                  to={`/projects/${project._id}`}
                  className="ws-project-card group"
                >
                  <div className="flex items-start justify-between">
                    <div
                      className="rounded-xl p-3"
                      style={{
                        background: "var(--ws-primary-soft)",
                        color: "var(--ws-primary)",
                      }}
                    >
                      <FolderKanban size={23} />
                    </div>

                    <ArrowRight
                      size={19}
                      className="ws-muted transition group-hover:translate-x-1 group-hover:text-indigo-500"
                    />
                  </div>

                  <h3 className="mt-5 break-words text-lg font-bold">
                    {project.name}
                  </h3>

                  <p className="ws-muted mt-2 min-h-[48px] break-words text-sm leading-6">
                    {project.description || "No description provided."}
                  </p>

                  <div
                    className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-4"
                    style={{ borderColor: "var(--ws-border)" }}
                  >
                    <span className="ws-muted flex items-center gap-2 text-xs">
                      <CalendarDays size={14} />
                      {project.createdAt
                        ? new Date(project.createdAt).toLocaleDateString()
                        : "Date unavailable"}
                    </span>

                    <span
                      className="rounded-full px-3 py-1 text-xs font-bold capitalize"
                      style={{
                        background: "var(--ws-primary-soft)",
                        color: "var(--ws-primary)",
                      }}
                    >
                      {project.myRole || "member"}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>

      {showForm && (
        <div
          className="ws-modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !creating) {
              setShowForm(false);
            }
          }}
        >
          <div
            className="ws-modal p-6 sm:p-7"
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-project-title"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p
                  className="text-xs font-bold uppercase tracking-wider"
                  style={{ color: "var(--ws-primary)" }}
                >
                  New workspace
                </p>
                <h2 id="create-project-title" className="mt-1 text-xl font-bold">
                  Create a project
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                disabled={creating}
                className="ws-theme-button !min-h-9 !w-9 !p-0"
                aria-label="Close dialog"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleCreateProject} className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="project-name"
                  className="mb-2 block text-sm font-semibold"
                >
                  Project name
                </label>

                <input
                  id="project-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="e.g. WorkSphere Development"
                  className="ws-input px-4 py-3 text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="project-description"
                  className="mb-2 block text-sm font-semibold"
                >
                  Description
                </label>

                <textarea
                  id="project-description"
                  rows={4}
                  maxLength={1000}
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="What is this project about?"
                  className="ws-input resize-none px-4 py-3 text-sm"
                />

                <p className="ws-muted mt-1 text-right text-xs">
                  {formData.description.length}/1000
                </p>
              </div>

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  disabled={creating}
                  className="ws-theme-button justify-center px-5 text-sm font-semibold"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={creating || formData.name.trim().length < 2}
                  className="ws-primary inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold disabled:opacity-60"
                >
                  {creating ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Plus size={17} />
                      Create Project
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
