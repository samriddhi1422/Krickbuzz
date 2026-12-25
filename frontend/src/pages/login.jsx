
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Activity, ArrowRight } from "lucide-react";
import api from "../services/api";

export default function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { data } = await api.post("/auth/login", form);

      const { token, user } = data;

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      if (user.role === "admin") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
      }
    } catch (err) {
      console.error("Login error:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100svh] bg-[#080d18] flex items-center justify-center px-4 py-8 sm:px-6 sm:py-12 relative overflow-hidden">

      {/* Background glows */}
      <div className="absolute w-64 h-64 sm:w-96 sm:h-96 bg-green-500/10 blur-[100px] sm:blur-[120px] rounded-full -top-24 -left-24 pointer-events-none" />
      <div className="absolute w-64 h-64 sm:w-96 sm:h-96 bg-green-500/10 blur-[100px] sm:blur-[120px] rounded-full -bottom-24 -right-24 pointer-events-none" />

      <div className="w-full max-w-md relative z-10">

        {/* Logo */}
        <Link
          to="/"
          className="flex items-center justify-center gap-2 mb-7 sm:mb-9"
        >
          <div className="bg-green-400 p-2 rounded-xl shrink-0">
            <Activity className="text-black" size={23} />
          </div>

          <span className="text-xl sm:text-2xl font-black text-white tracking-tight">
            KRICK<span className="text-green-400">BUZZ</span>
          </span>
        </Link>

        {/* Login Card */}
        <div className="bg-[#111a2b] border border-white/10 rounded-2xl sm:rounded-3xl p-5 sm:p-8 md:p-9 shadow-2xl">

          {/* Heading */}
          <div className="mb-7 sm:mb-8">
            <p className="text-green-400 text-[10px] sm:text-xs font-bold tracking-[3px] uppercase mb-3">
              Welcome Back
            </p>

            <h1 className="text-2xl sm:text-3xl font-bold text-white leading-tight">
              Login to your account
            </h1>

            <p className="text-gray-400 text-sm mt-2 leading-relaxed">
              Get closer to every moment of the game.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="text-gray-300 text-sm font-medium"
              >
                Email Address
              </label>

              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) =>
                  setForm({ ...form, email: e.target.value })
                }
                className="w-full mt-2 bg-[#080f1e] border border-gray-700 rounded-xl px-4 py-3.5 text-base text-white outline-none focus:border-green-400 focus:ring-2 focus:ring-green-400/10 transition placeholder:text-gray-600"
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="text-gray-300 text-sm font-medium"
              >
                Password
              </label>

              <div className="relative mt-2">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  className="w-full bg-[#080f1e] border border-gray-700 rounded-xl px-4 py-3.5 pr-12 text-base text-white outline-none focus:border-green-400 focus:ring-2 focus:ring-green-400/10 transition placeholder:text-gray-600"
                />

                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-green-400 p-2 transition"
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <p
                role="alert"
                className="text-red-400 text-sm bg-red-400/10 border border-red-400/20 p-3 rounded-xl break-words"
              >
                {error}
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-12 flex items-center justify-center gap-2 bg-green-400 hover:bg-green-300 active:scale-[0.99] text-black font-bold py-3.5 px-4 rounded-xl transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Logging in..." : "Login"}
              {!loading && <ArrowRight size={19} />}
            </button>

          </form>

          {/* Register Link */}
          <div className="text-center mt-7 text-sm text-gray-400">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="text-green-400 font-semibold hover:underline"
            >
              Create account
            </Link>
          </div>

        </div>

        {/* Footer */}
        <p className="text-center text-gray-600 text-[10px] sm:text-xs tracking-wider mt-6 sm:mt-7">
          YOUR GAME. YOUR COMMUNITY. YOUR KRICKBUZZ.
        </p>

      </div>
    </div>
  );
}
