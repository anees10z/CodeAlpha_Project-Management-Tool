
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  LayoutDashboard,
  MessageSquare,
  Users,
  Zap,
} from "lucide-react";

import {
  Link,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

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
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link to="/" className="flex items-center gap-2">
            <div className="rounded-xl bg-indigo-600 p-2 text-white">
              <Zap size={22} />
            </div>

            <span className="text-2xl font-bold text-slate-900">
              Work<span className="text-indigo-600">Sphere</span>
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              Login
            </Link>

            <Link
              to="/register"
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Get Started
              <ArrowRight size={16} />
            </Link>
          </div>
        </nav>
      </header>

      <main>
        <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-24 lg:grid-cols-2">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700">
              <Zap size={16} />
              Work smarter. Achieve more.
            </span>

            <h1 className="mt-7 text-4xl font-extrabold leading-tight text-slate-900 sm:text-6xl">
              Bring your team and projects
              <span className="text-indigo-600"> together.</span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
              Plan projects, manage tasks and collaborate with your team.
              Everything you need to keep your work organized in one place.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/register"
                className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 font-semibold text-white hover:bg-indigo-700"
              >
                Start managing projects
                <ArrowRight size={18} />
              </Link>

              <a
                href="#features"
                className="rounded-xl border border-slate-300 bg-white px-6 py-3.5 font-semibold text-slate-700 hover:bg-slate-100"
              >
                Explore features
              </a>
            </div>

            <div className="mt-8 flex flex-wrap gap-5 text-sm text-slate-600">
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

          <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <LayoutDashboard size={25} />
              </div>

              <div>
                <h2 className="font-bold text-slate-900">
                  Project Workspace
                </h2>
                <p className="text-sm text-slate-500">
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
                  className="flex items-center gap-3 rounded-xl border border-slate-100 p-4"
                >
                  <CheckCircle2
                    size={19}
                    className="shrink-0 text-green-600"
                  />
                  <span className="text-sm font-medium text-slate-700">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="features" className="bg-white py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="text-center">
              <p className="font-semibold text-indigo-600">OUR FEATURES</p>

              <h2 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl">
                Everything your team needs
              </h2>

              <p className="mt-4 text-slate-600">
                Simple and powerful collaboration tools.
              </p>
            </div>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((feature) => {
                const Icon = feature.icon;

                return (
                  <div
                    key={feature.title}
                    className="rounded-2xl border border-slate-200 p-6 transition hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div className="mb-5 inline-flex rounded-xl bg-indigo-50 p-3 text-indigo-600">
                      <Icon size={23} />
                    </div>

                    <h3 className="font-bold text-slate-900">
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
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} WorkSphere. All rights reserved.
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
        <Route
          path="/projects/:projectId"
          element={<ProjectDetails />}
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
