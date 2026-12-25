
import {
  Activity,
  LogOut,
  UserCircle,
  ShieldCheck,
} from "lucide-react";

import { useNavigate, Link } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isAdmin = user.role === "admin";

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/", { replace: true });
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-gray-800 bg-[#0b1220]/95 backdrop-blur-xl px-3 sm:px-6 lg:px-8 py-3 sm:py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">

        {/* Logo */}
        <Link
          to={isAdmin ? "/admin" : "/dashboard"}
          className="flex min-w-0 items-center gap-2"
        >
          <div className="shrink-0 bg-green-400 p-2 rounded-lg">
            <Activity className="text-black" size={20} />
          </div>

          <span className="text-lg sm:text-xl font-black text-white tracking-tight">
            KRICK<span className="text-green-400">BUZZ</span>
          </span>
        </Link>

        {/* Right Section */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-4">

          {/* Admin Panel */}
          {isAdmin && (
            <Link
              to="/admin"
              className="flex items-center gap-1.5 sm:gap-2 rounded-lg bg-purple-500/10 px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-semibold text-purple-400 hover:bg-purple-500/20 transition"
            >
              <ShieldCheck size={16} />
              <span className="hidden min-[380px]:inline">
                Admin
              </span>
              <span className="hidden sm:inline">
                Panel
              </span>
            </Link>
          )}

          {/* User Info */}
          <div className="flex min-w-0 items-center gap-2 text-gray-300">
            <UserCircle
              size={20}
              className="shrink-0 text-green-400"
            />

            <span className="hidden sm:block max-w-32 truncate text-sm">
              {user.name || "Cricket Fan"}
            </span>
          </div>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="flex min-h-10 items-center justify-center gap-1.5 sm:gap-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-medium transition active:scale-95"
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>

        </div>
      </div>
    </nav>
  );
}
