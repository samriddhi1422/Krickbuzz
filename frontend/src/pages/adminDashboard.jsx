
import { useEffect, useState } from "react";
import {
  Plus,
  Play,
  RefreshCw,
  Trophy,
  Radio,
  CalendarDays,
  ShieldCheck,
  Loader2,
  ArrowUpRight,
} from "lucide-react";

import Navbar from "../components/Navbar.jsx";
import api from "../services/api";

export default function AdminDashboard() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [startingId, setStartingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    teamA: "",
    teamB: "",
    oversLimit: 20,
  });

  const fetchMatches = async () => {
    try {
      const response = await api.get("/matches");
      setMatches(response.data.matches || []);
      setError("");
    } catch (err) {
      setError("Unable to load matches.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMatches();

    const interval = setInterval(fetchMatches, 5000);

    return () => clearInterval(interval);
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();

    setCreating(true);
    setError("");
    setSuccess("");

    try {
      await api.post("/matches", {
        teamA: form.teamA.trim(),
        teamB: form.teamB.trim(),
        oversLimit: Number(form.oversLimit),
      });

      setForm({
        teamA: "",
        teamB: "",
        oversLimit: 20,
      });

      setSuccess("Match created successfully!");
      await fetchMatches();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to create match."
      );
    } finally {
      setCreating(false);
    }
  };

  const handleStart = async (matchId) => {
    if (!window.confirm("Are you sure you want to start this match?")) {
      return;
    }

    setStartingId(matchId);
    setError("");
    setSuccess("");

    try {
      await api.post(`/matches/${matchId}/simulate`);

      setSuccess("Match started successfully!");
      await fetchMatches();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to start match."
      );
    } finally {
      setStartingId(null);
    }
  };

  const liveMatches = matches.filter(
    (match) => match.status === "live"
  );

  const upcomingMatches = matches.filter(
    (match) => match.status === "upcoming"
  );

  const completedMatches = matches.filter(
    (match) => match.status === "completed"
  );

  const stats = [
    {
      label: "Total Matches",
      value: matches.length,
      icon: Trophy,
    },
    {
      label: "Live Matches",
      value: liveMatches.length,
      icon: Radio,
    },
    {
      label: "Upcoming",
      value: upcomingMatches.length,
      icon: CalendarDays,
    },
    {
      label: "Completed",
      value: completedMatches.length,
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="min-h-[100svh] bg-[#080d18] text-white overflow-x-hidden">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">

        {/* Header */}
        <div className="mb-7 sm:mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-2 text-purple-400">
              <ShieldCheck size={17} />
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em]">
                Administration
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black">
              Admin Dashboard
            </h1>

            <p className="mt-2 text-xs sm:text-sm text-gray-400">
              Manage matches and monitor live cricket activity.
            </p>
          </div>

          <button
            onClick={fetchMatches}
            className="flex min-h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-gray-700 px-4 py-3 text-sm font-medium hover:border-green-400 transition active:scale-[0.98]"
          >
            <RefreshCw size={16} />
            Refresh Matches
          </button>
        </div>

        {/* Notifications */}
        {error && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-red-500/20 bg-red-500/10 p-3 sm:p-4 text-xs sm:text-sm text-red-400 break-words"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-4 rounded-xl border border-green-500/20 bg-green-500/10 p-3 sm:p-4 text-xs sm:text-sm text-green-400"
          >
            {success}
          </div>
        )}

        {/* Statistics */}
        <section className="mb-8 sm:mb-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {stats.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="rounded-xl sm:rounded-2xl border border-white/10 bg-[#131d30] p-3.5 sm:p-5"
              >
                <div className="mb-3 sm:mb-4 flex items-center justify-between gap-2">
                  <span className="text-[10px] sm:text-xs text-gray-400">
                    {item.label}
                  </span>

                  <Icon
                    className="shrink-0 text-green-400"
                    size={18}
                  />
                </div>

                <p className="text-2xl sm:text-3xl font-black tabular-nums">
                  {loading ? "—" : item.value}
                </p>
              </div>
            );
          })}
        </section>

        {/* Create Match */}
        <section className="mb-9 sm:mb-10 rounded-2xl border border-white/10 bg-[#131d30] p-4 sm:p-6">

          <div className="mb-5 sm:mb-6 flex items-center gap-3">
            <div className="shrink-0 rounded-xl bg-green-500/10 p-2.5 sm:p-3">
              <Plus className="text-green-400" size={21} />
            </div>

            <div>
              <h2 className="text-lg sm:text-xl font-bold">
                Create New Match
              </h2>
              <p className="text-xs sm:text-sm text-gray-400">
                Add a new fixture to Krickbuzz Live.
              </p>
            </div>
          </div>

          <form onSubmit={handleCreate}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

              {/* Team A */}
              <div>
                <label
                  htmlFor="teamA"
                  className="mb-2 block text-xs sm:text-sm text-gray-400"
                >
                  Team A
                </label>

                <input
                  id="teamA"
                  required
                  value={form.teamA}
                  onChange={(e) =>
                    setForm({ ...form, teamA: e.target.value })
                  }
                  placeholder="e.g. India"
                  className="w-full min-h-12 rounded-xl border border-gray-700 bg-[#0b1322] px-4 py-3 text-base outline-none focus:border-green-400 transition placeholder:text-gray-600"
                />
              </div>

              {/* Team B */}
              <div>
                <label
                  htmlFor="teamB"
                  className="mb-2 block text-xs sm:text-sm text-gray-400"
                >
                  Team B
                </label>

                <input
                  id="teamB"
                  required
                  value={form.teamB}
                  onChange={(e) =>
                    setForm({ ...form, teamB: e.target.value })
                  }
                  placeholder="e.g. Australia"
                  className="w-full min-h-12 rounded-xl border border-gray-700 bg-[#0b1322] px-4 py-3 text-base outline-none focus:border-green-400 transition placeholder:text-gray-600"
                />
              </div>

              {/* Overs */}
              <div>
                <label
                  htmlFor="oversLimit"
                  className="mb-2 block text-xs sm:text-sm text-gray-400"
                >
                  Overs Limit
                </label>

                <select
                  id="oversLimit"
                  value={form.oversLimit}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      oversLimit: Number(e.target.value),
                    })
                  }
                  className="w-full min-h-12 rounded-xl border border-gray-700 bg-[#0b1322] px-4 py-3 text-base outline-none focus:border-green-400"
                >
                  {[5, 10, 20, 50].map((overs) => (
                    <option key={overs} value={overs}>
                      {overs} Overs
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={creating}
              className="mt-5 flex min-h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-green-400 px-6 py-3 text-sm font-bold text-black transition hover:bg-green-300 active:scale-[0.98] disabled:opacity-50"
            >
              {creating ? (
                <Loader2 className="animate-spin" size={18} />
              ) : (
                <Plus size={18} />
              )}

              {creating ? "Creating..." : "Create Match"}
            </button>
          </form>
        </section>

        {/* Match Management */}
        <section>
          <div className="mb-5">
            <h2 className="text-xl sm:text-2xl font-bold">
              Match Management
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-gray-400">
              Start upcoming matches and monitor ongoing fixtures.
            </p>
          </div>

          {loading ? (
            <div className="py-12 text-center text-gray-400">
              <Loader2 className="mx-auto mb-3 animate-spin" />
              <p className="text-sm">Loading matches...</p>
            </div>
          ) : matches.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#131d30] p-8 sm:p-10 text-center text-sm text-gray-400">
              No matches created yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">

              {matches.map((match) => (
                <div
                  key={match._id}
                  className="min-w-0 rounded-2xl border border-white/10 bg-[#131d30] p-4 sm:p-5"
                >

                  {/* Match Header */}
                  <div className="mb-4 sm:mb-5 flex items-center justify-between gap-2">
                    <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-gray-500">
                      {match.oversLimit} Overs Match
                    </span>

                    <span
                      className={`shrink-0 rounded-full px-2.5 sm:px-3 py-1 text-[10px] sm:text-xs font-bold ${
                        match.status === "live"
                          ? "bg-red-500/10 text-red-400"
                          : match.status === "completed"
                            ? "bg-gray-500/10 text-gray-400"
                            : "bg-yellow-500/10 text-yellow-400"
                      }`}
                    >
                      {match.status.toUpperCase()}
                    </span>
                  </div>

                  {/* Teams */}
                  <div className="grid grid-cols-2 gap-2 sm:gap-3">

                    <div className="min-w-0 rounded-xl bg-[#0b1322] p-3 sm:p-4">
                      <p className="text-[10px] text-gray-500">
                        TEAM A
                      </p>

                      <h3 className="mt-2 truncate text-sm sm:text-lg font-bold">
                        {match.teamA}
                      </h3>

                      <p className="mt-2 text-sm sm:text-base font-semibold text-gray-300 tabular-nums">
                        {match.innings === 1 || match.status === "live"
                          ? `${match.totalRuns}/${match.wickets}`
                          : match.firstInningsRuns != null
                            ? `${match.firstInningsRuns}/${match.firstInningsWickets ?? 0}`
                            : "—"}
                      </p>
                    </div>

                    <div className="min-w-0 rounded-xl bg-[#0b1322] p-3 sm:p-4">
                      <p className="text-[10px] text-gray-500">
                        TEAM B
                      </p>

                      <h3 className="mt-2 truncate text-sm sm:text-lg font-bold">
                        {match.teamB}
                      </h3>

                      <p className="mt-2 text-sm sm:text-base font-semibold text-gray-300 tabular-nums">
                        {match.innings === 2 || match.status === "completed"
                          ? `${match.totalRuns}/${match.wickets}`
                          : "Yet to bat"}
                      </p>
                    </div>

                  </div>

                  {/* Match Details */}
                  {match.status === "live" && (
                    <p className="mt-4 text-xs sm:text-sm text-green-400">
                      Innings {match.innings} · {Math.floor(match.legalBalls / 6)}.{match.legalBalls % 6} overs
                    </p>
                  )}

                  {match.status === "completed" && match.result && (
                    <p className="mt-4 text-xs sm:text-sm text-emerald-400 leading-relaxed">
                      {match.result}
                    </p>
                  )}

                  {/* Actions */}
                  <div className="mt-5 flex flex-col min-[380px]:flex-row gap-2.5">

                    {match.status === "upcoming" && (
                      <button
                        onClick={() => handleStart(match._id)}
                        disabled={startingId === match._id}
                        className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-green-400 px-4 py-2.5 text-xs sm:text-sm font-bold text-black transition hover:bg-green-300 disabled:opacity-50"
                      >
                        {startingId === match._id ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <Play size={16} />
                        )}

                        {startingId === match._id ? "Starting..." : "Start Match"}
                      </button>
                    )}

                    <button
                      onClick={() =>
                        window.location.assign(`/match/${match._id}`)
                      }
                      className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-gray-700 px-4 py-2.5 text-xs sm:text-sm text-gray-300 transition hover:border-green-400 hover:text-white"
                    >
                      View Match
                      <ArrowUpRight size={15} />
                    </button>

                  </div>

                </div>
              ))}

            </div>
          )}
        </section>

        {/* Footer */}
        <footer className="mt-12 border-t border-white/10 py-6 text-center">
          <p className="text-[10px] sm:text-xs tracking-wider text-gray-600">
            KRICKBUZZ LIVE · ADMIN CONTROL PANEL
          </p>
        </footer>

      </main>
    </div>
  );
}
