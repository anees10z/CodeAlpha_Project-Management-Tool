
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  LayoutDashboard,
  MessageSquare,
  Moon,
  Sun,
  Users,
  Zap,
} from "lucide-react";

import {
  Link,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { useTheme } from "./context/ThemeContext";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import ProjectDetails from "./pages/ProjectDetails";
import ProtectedRoute from "./components/ProtectedRoute";

const features = [
  {
    icon: LayoutDashboard,
    title: "Project Management",
    description:
      "Organize projects, track progress and keep your team aligned.",
  },
  {
    icon: ClipboardList,
    title: "Task Management",
    description:
      "Create tasks, assign responsibilities and manage deadlines.",
  },
  {
    icon: Users,
    title: "Team Collaboration",
    description:
      "Bring your team together and make collaboration simple.",
  },
  {
    icon: MessageSquare,
    title: "Real-time Communication",
    description:
      "Stay updated with comments, notifications and project updates.",
  },
];

function Home() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
        <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-6">
          <Link to="/" className="flex shrink-0 items-center gap-2">
            <div className="rounded-xl bg-indigo-600 p-2 text-white">
              <Zap size={22} />
            </div>
            <span className="text-xl font-bold sm:text-2xl">
              Work<span className="text-indigo-600">Sphere</span>
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/login"
              className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 sm:px-4"
            >
              Login
            </Link>

            <Link
              to="/register"
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 sm:px-4"
            >
              Get Started
              <ArrowRight size={16} />
            </Link>
          </div>
        </nav>
      </header>

      <main>
        <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-6 sm:py-20 lg:grid-cols-2 lg:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
              <Zap size={16} />
              Work smarter. Achieve more.
            </span>

            <h1 className="mt-7 text-4xl font-extrabold leading-tight tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl">
              Bring your team and projects
              <span className="text-indigo-600 dark:text-indigo-400">
                {" "}together.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 dark:text-slate-300 sm:text-lg">
              Plan projects, manage tasks and collaborate with your team.
              Everything you need to keep your work organized in one place.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/register"
                className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 font-semibold text-white transition hover:bg-indigo-700"
              >
                Start managing projects
                <ArrowRight size={18} />
              </Link>

              <a
                href="#features"
                className="rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-center font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Explore features
              </a>
            </div>

            <div className="mt-8 flex flex-wrap gap-x-5 gap-y-3 text-sm text-slate-600 dark:text-slate-300">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-green-600" />
                Easy project tracking
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-green-600" />
                Team collaboration
              </span>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20 sm:p-7">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
                <LayoutDashboard size={25} />
              </div>

              <div>
                <h2 className="font-bold text-slate-900 dark:text-white">
                  Project Workspace
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Everything in one place
                </p>
              </div>
            </div>

            <div className="mt-8 space-y-4">
              {[
                "Plan and organize projects",
                "Assign tasks to team members",
                "Track progress and deadlines",
                "Collaborate with your team",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950"
                >
                  <CheckCircle2
                    size={19}
                    className="shrink-0 text-green-600"
                  />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section
          id="features"
          className="border-y border-slate-100 bg-white py-16 dark:border-slate-800 dark:bg-slate-900 sm:py-20"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-6">
            <div className="text-center">
              <p className="font-semibold text-indigo-600 dark:text-indigo-400">
                OUR FEATURES
              </p>

              <h2 className="mt-3 text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">
                Everything your team needs
              </h2>

              <p className="mt-4 text-slate-600 dark:text-slate-400">
                Simple and powerful collaboration tools.
              </p>
            </div>

            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((feature) => {
                const Icon = feature.icon;

                return (
                  <div
                    key={feature.title}
                    className="rounded-2xl border border-slate-200 bg-white p-6 transition duration-200 hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-950"
                  >
                    <div className="mb-5 inline-flex rounded-xl bg-indigo-50 p-3 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
                      <Icon size={23} />
                    </div>

                    <h3 className="font-bold text-slate-900 dark:text-white">
                      {feature.title}
                    </h3>

                    <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-white py-7 text-center text-sm text-slate-500 dark:bg-slate-950 dark:text-slate-400">
        © {new Date().getFullYear()} WorkSphere. All rights reserved.
      </footer>
    </div>
  );
}

function App() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route
            path="/projects/:projectId"
            element={<ProjectDetails />}
          />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <button
        type="button"
        onClick={toggleTheme}
        className="fixed bottom-5 left-4 z-[80] flex h-11 items-center gap-2 rounded-full border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 shadow-xl transition hover:scale-105 dark:border-slate-700 dark:bg-slate-800 dark:text-white sm:bottom-7 sm:left-7"
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      >
        {isDark ? <Sun size={18} /> : <Moon size={18} />}
        <span>{isDark ? "Light Mode" : "Dark Mode"}</span>
      </button>
    </>
  );
}

export default App;
