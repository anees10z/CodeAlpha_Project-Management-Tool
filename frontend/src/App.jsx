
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

function App() {
  return (
    <div className="min-h-screen overflow-hidden bg-slate-50">
      {/* Navbar */}
      <header className="border-b border-slate-200 bg-white">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-8">
          <a href="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Zap size={23} />
            </div>

            <span className="text-2xl font-bold tracking-tight text-slate-900">
              Work<span className="text-indigo-600">Sphere</span>
            </span>
          </a>

          <div className="hidden items-center gap-8 md:flex">
            <a href="#features" className="text-sm font-medium text-slate-600 hover:text-indigo-600">
              Features
            </a>

            <a href="#about" className="text-sm font-medium text-slate-600 hover:text-indigo-600">
              About
            </a>
          </div>

          <div className="flex items-center gap-3">
            <button className="hidden rounded-lg px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 sm:block">
              Login
            </button>

            <button className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700">
              Get Started
              <ArrowRight size={16} />
            </button>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <main>
        <section className="relative px-6 pb-20 pt-20 lg:px-8 lg:pb-28 lg:pt-28">
          <div className="pointer-events-none absolute left-1/2 top-0 -z-0 h-96 w-96 -translate-x-1/2 rounded-full bg-indigo-200/40 blur-3xl" />

          <div className="relative mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-2">
            <div>
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700">
                <Zap size={15} />
                One workspace. Better teamwork.
              </div>

              <h1 className="max-w-2xl text-5xl font-bold leading-tight tracking-tight text-slate-900 sm:text-6xl">
                Manage projects.
                <span className="block text-indigo-600">
                  Achieve more together.
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
                Plan your work, organize tasks and collaborate with your team.
                Everything you need to move your projects forward.
              </p>

              <div className="mt-9 flex flex-wrap gap-4">
                <button className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 font-semibold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-700">
                  Start managing projects
                  <ArrowRight size={18} />
                </button>

                <button className="rounded-xl border border-slate-300 bg-white px-6 py-3.5 font-semibold text-slate-700 transition hover:bg-slate-100">
                  Explore features
                </button>
              </div>

              <div className="mt-9 flex flex-wrap gap-5 text-sm text-slate-500">
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={17} className="text-green-600" />
                  Simple to use
                </span>

                <span className="flex items-center gap-2">
                  <ShieldCheck size={17} className="text-green-600" />
                  Secure workspace
                </span>
              </div>
            </div>

            {/* Dashboard Preview */}
            <div className="relative">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl shadow-slate-200/70 sm:p-7">
                <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                  <div>
                    <p className="text-sm text-slate-500">Workspace</p>
                    <h2 className="mt-1 text-xl font-bold text-slate-900">
                      Design Team
                    </h2>
                  </div>

                  <div className="rounded-lg bg-indigo-50 p-3 text-indigo-600">
                    <LayoutDashboard size={22} />
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-4">
                  <div className="rounded-xl bg-indigo-50 p-4">
                    <p className="text-sm text-indigo-600">Total Tasks</p>
                    <p className="mt-2 text-3xl font-bold text-slate-900">
                      24
                    </p>
                  </div>

                  <div className="rounded-xl bg-green-50 p-4">
                    <p className="text-sm text-green-700">Completed</p>
                    <p className="mt-2 text-3xl font-bold text-slate-900">
                      16
                    </p>
                  </div>
                </div>

                <div className="mt-7">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="font-semibold text-slate-800">
                      Recent Tasks
                    </h3>
                    <span className="text-xs font-medium text-indigo-600">
                      Preview
                    </span>
                  </div>

                  <div className="space-y-3">
                    {[
                      { name: "Design homepage", status: "Completed", color: "green" },
                      { name: "Build authentication", status: "In Progress", color: "indigo" },
                      { name: "Create project board", status: "Pending", color: "amber" },
                    ].map((task) => (
                      <div
                        key={task.name}
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-4"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="h-2.5 w-2.5 shrink-0 rounded-full bg-indigo-500" />
                          <span className="truncate text-sm font-medium text-slate-700">
                            {task.name}
                          </span>
                        </div>

                        <span className="shrink-0 text-xs font-medium text-slate-500">
                          {task.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 rounded-xl bg-slate-50 p-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-700">
                      Project Progress
                    </span>
                    <span className="font-bold text-indigo-600">68%</span>
                  </div>

                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                    <div className="h-full w-[68%] rounded-full bg-indigo-600" />
                  </div>
                </div>
              </div>

              <div className="absolute -bottom-5 -left-5 -z-10 h-32 w-32 rounded-full bg-indigo-200/60 blur-2xl" />
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="border-t border-slate-200 bg-white px-6 py-20 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-bold uppercase tracking-widest text-indigo-600">
                Everything in one place
              </p>

              <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Tools to help your team work smarter
              </h2>

              <p className="mt-4 leading-7 text-slate-500">
                Manage your team's complete workflow without switching between
                multiple tools.
              </p>
            </div>

            <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((feature) => {
                const Icon = feature.icon;

                return (
                  <div
                    key={feature.title}
                    className="rounded-2xl border border-slate-200 bg-slate-50 p-6 transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg"
                  >
                    <div className="inline-flex rounded-xl bg-indigo-100 p-3 text-indigo-600">
                      <Icon size={23} />
                    </div>

                    <h3 className="mt-5 font-bold text-slate-900">
                      {feature.title}
                    </h3>

                    <p className="mt-3 text-sm leading-6 text-slate-500">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer id="about" className="border-t border-slate-200 bg-slate-50 px-6 py-8">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
            <p className="text-sm font-semibold text-slate-700">
              WorkSphere
            </p>

            <p className="text-sm text-slate-500">
              Your team's workspace, all in one place.
            </p>

            <p className="text-xs text-slate-400">
              Built with React and Tailwind CSS.
            </p>
          </div>
        </footer>
      </main>
    </div>
  );
}

export default App;
