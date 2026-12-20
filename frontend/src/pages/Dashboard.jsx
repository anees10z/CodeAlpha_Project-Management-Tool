
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { LogOut, LayoutDashboard, User } from "lucide-react";

function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="border-b bg-white px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-2">
            <LayoutDashboard className="text-indigo-600" />
            <h1 className="text-xl font-bold text-slate-900">
              WorkSphere
            </h1>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-100"
          >
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-10">
        <div className="rounded-2xl bg-white p-8 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
              <User size={25} />
            </div>

            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                Welcome, {user?.name || "User"}!
              </h2>

              <p className="mt-1 text-slate-500">
                You are successfully logged in to WorkSphere.
              </p>
            </div>
          </div>

          <div className="mt-8 rounded-xl border border-indigo-100 bg-indigo-50 p-5">
            <h3 className="font-semibold text-indigo-900">
              Authentication Setup Complete
            </h3>

            <p className="mt-2 text-sm text-indigo-800">
              Your account is authenticated. We will build project
              management and task management features in the next phase.
            </p>

            <p className="mt-4 text-sm text-indigo-800">
              Email: {user?.email}
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
