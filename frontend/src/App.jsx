
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  LayoutDashboard,
  MessageSquare,
  ShieldCheck,
  Users,
  Zap,
} from "lucide-react";

import { Link, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import ProtectedRoute from "./components/ProtectedRoute";

const features = [
  {
    icon: LayoutDashboard,
    title: "Project Management",
    description:
      "Organize your projects, track progress and keep your entire team aligned.",
  },
  {
    icon: ClipboardList,
    title: "Task Management",
    description:
      "Create tasks, assign responsibilities and manage deadlines in one place.",
  },
  {
    icon: Users,
    title: "Team Collaboration",
    description:
      "Bring your team together and make collaboration simple and productive.",
  },
  {
    icon: MessageSquare,
    title: "Real-time Communication",
    description:
      "Stay updated with comments, notifications and instant project updates.",
  },
];

function Home() {
  return (
    <div className="min-h-screen overflow-hidden bg-slate-50">
      {/* Navbar */}
      <header className="border-b border-slate-200 bg-white">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-8">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Zap size={23} />
            </div>

            <span className="text-2xl font-bold tracking-tight text-slate-900">
              Work<span className="text-indigo-600">Sphere</span>
            </span>
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            <a
              href="#features"
              className="text-sm font-medium text-slate-600 transition hover:text-indigo-600"
            >
              Features
            </a>

            <a
              href="#about"
              className="text-sm font-medium text-slate-600 transition hover:text-indigo-600"
            >
              About
            </a>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="hidden rounded-lg px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 sm:block"
            >
              Login
            </Link>

            <Link
              to="/register"
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              Get Started
              <ArrowRight size={16} />
            </Link>
          </div>
        </nav>
      </header>

      <main>
        {/* Hero Section */}
        <section className="mx-auto grid max-w-7xl items-center gap-14 px-6 py-20 lg:grid-cols-2 lg:px-8 lg:py-28">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700">
              <Zap size={16} />
              Work smarter. Achieve more.
            </div>

            <h1 className="max-w-2xl text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Bring your team and projects
              <span className="text-indigo-600"> together.</span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
              Plan projects, manage tasks and collaborate with your team.
              Everything you need to keep your work organized in one place.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/register"
                className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 font-semibold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-700"
              >
                Start managing projects
                <ArrowRight size={18} />
              </Link>

              <a
                href="#features"
                className="rounded-xl border border-slate-300 bg-white px-6 py-3.5 font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Explore features
              </a>
            </div>

            <div className="mt-9 flex flex-wrap gap-5 text-sm text-slate-600">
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

          {/* Dashboard Preview */}
          <div className="relative">
            <div className="absolute -inset-5 rounded-3xl bg-indigo-100/70 blur-2xl" />

            <div className="relative rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl shadow-slate-200/70 sm:p-7">
              <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    Workspace
                  </p>
                  <h3 className="mt-1 text-xl font-bold text-slate-900">
                    Project Overview
                  </h3>
                </div>

                <div className="rounded-lg bg-indigo-50 p-3 text-indigo-600">
                  <LayoutDashboard size={22} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 py-6">
                <div className="rounded-xl bg-indigo-50 p-4">
                  <p className="text-sm text-slate-600">Total Projects</p>
                  <p className="mt-2 text-3xl font-bold text-indigo-700">
                    08
                  </p>
                </div>

                <div className="rounded-xl bg-green-50 p-4">
                  <p className="text-sm text-slate-600">Completed Tasks</p>
                  <p className="mt-2 text-3xl font-bold text-green-700">
                    24
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-slate-800">
                    Recent Tasks
                  </h4>
                  <span className="text-xs font-medium text-indigo-600">
                    Preview
                  </span>
                </div>

                {[
                  {
                    title: "Design website dashboard",
                    status: "In Progress",
                    color: "bg-blue-100 text-blue-700",
                  },
                  {
                    title: "Develop authentication",
                    status: "Completed",
                    color: "bg-green-100 text-green-700",
                  },
                  {
                    title: "Team meeting",
                    status: "Pending",
                    color: "bg-amber-100 text-amber-700",
                  },
                ].map((task) => (
                  <div
                    key={task.title}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-slate-100 p-2 text-slate-600">
                        <ClipboardList size={18} />
                      </div>

                      <span className="text-sm font-medium text-slate-800">
                        {task.title}
                      </span>
                    </div>

                    <span
                      className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${task.color}`}
                    >
                      {task.status}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex items-center gap-3 rounded-xl bg-slate-50 p-4">
                <div className="rounded-full bg-indigo-100 p-2 text-indigo-600">
                  <Users size={18} />
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    Team collaboration
                  </p>
                  <p className="text-xs text-slate-500">
                    Work together, stay connected.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="bg-white py-20">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="font-semibold text-indigo-600">
                OUR FEATURES
              </p>

              <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Everything your team needs
              </h2>

              <p className="mt-4 leading-7 text-slate-600">
                Manage your work efficiently with simple and powerful
                collaboration tools.
              </p>
            </div>

            <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((feature) => {
                const Icon = feature.icon;

                return (
                  <div
                    key={feature.title}
                    className="rounded-2xl border border-slate-200 bg-white p-7 transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-100/50"
                  >
                    <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                      <Icon size={24} />
                    </div>

                    <h3 className="text-lg font-bold text-slate-900">
                      {feature.title}
                    </h3>

                    <p className="mt-3 text-sm leading-6 text-slate-600">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* About */}
        <section id="about" className="bg-slate-900 py-16">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 px-6 text-center md:flex-row md:text-left lg:px-8">
            <div>
              <h2 className="text-3xl font-bold text-white">
                Make teamwork simpler with WorkSphere.
              </h2>

              <p className="mt-3 text-slate-300">
                One workspace. Better collaboration. More productivity.
              </p>
            </div>

            <Link
              to="/register"
              className="flex shrink-0 items-center gap-2 rounded-xl bg-indigo-500 px-6 py-3 font-semibold text-white transition hover:bg-indigo-400"
            >
              Get Started
              <ArrowRight size={18} />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 text-sm text-slate-500 sm:flex-row lg:px-8">
          <p>
            © {new Date().getFullYear()} WorkSphere. All rights reserved.
          </p>

          <p>Built for better teamwork.</p>
        </div>
      </footer>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />

      <Route path="/login" element={<Login />} />

      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Dashboard />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
