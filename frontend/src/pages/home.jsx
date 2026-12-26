
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  Trophy,
  Radio,
  ArrowUpRight,
  CalendarDays,
  Target,
  Zap,
} from "lucide-react";

import api from "../services/api";
import Navbar from "../components/Navbar";

function MatchCard({ match }) {
  const isLive = match.status === "live";
  const isCompleted = match.status === "completed";

  const teamAScore =
    match.innings === 1
      ? `${match.totalRuns}/${match.wickets}`
      : match.firstInningsRuns != null
        ? match.firstInningsRuns
        : "—";

  const teamBScore =
    match.innings === 2
      ? `${match.totalRuns}/${match.wickets}`
      : "—";

  const overs = `${Math.floor((match.legalBalls || 0) / 6)}.${(match.legalBalls || 0) % 6}`;

  return (
    <Link
      to={`/match/${match._id}`}
      className={`group relative block overflow-hidden rounded-2xl border bg-[#1a263c] p-4 sm:p-5 transition-all duration-300 active:scale-[0.99] hover:-translate-y-1 hover:shadow-xl ${
        isLive
          ? "border-emerald-400/40 shadow-lg shadow-emerald-500/5"
          : "border-white/[0.08] hover:border-emerald-400/40"
      }`}
    >
      {/* Match status */}
      <div className="mb-5 flex items-center justify-between gap-2">
        <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[1.5px] text-gray-500">
          Cricket Match
        </span>

        {isLive ? (
          <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-red-400/20 bg-red-400/10 px-2.5 py-1.5 text-[9px] font-bold tracking-wider text-red-400">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-400" />
            LIVE NOW
          </span>
        ) : isCompleted ? (
          <span className="shrink-0 rounded-full bg-gray-700/50 px-2.5 py-1.5 text-[9px] font-bold tracking-wider text-gray-400">
            COMPLETED
          </span>
        ) : (
          <span className="shrink-0 rounded-full bg-blue-400/10 px-2.5 py-1.5 text-[9px] font-bold tracking-wider text-blue-400">
            UPCOMING
          </span>
        )}
      </div>

      {/* Teams and scores */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <div className="flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl bg-[#202c40] text-xs sm:text-sm font-black text-white">
              {match.teamA?.slice(0, 3).toUpperCase()}
            </div>

            <span className="truncate text-sm sm:text-base font-bold text-white">
              {match.teamA}
            </span>
          </div>

          <span className="shrink-0 text-lg sm:text-xl font-black tabular-nums text-white">
            {teamAScore}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <div className="flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl bg-[#202c40] text-xs sm:text-sm font-black text-white">
              {match.teamB?.slice(0, 3).toUpperCase()}
            </div>

            <span className="truncate text-sm sm:text-base font-bold text-white">
              {match.teamB}
            </span>
          </div>

          <span className="shrink-0 text-lg sm:text-xl font-black tabular-nums text-white">
            {teamBScore}
          </span>
        </div>
      </div>

      {/* Match information */}
      <div className="mt-5 border-t border-white/[0.08] pt-3">
        <p className={`text-xs sm:text-sm leading-relaxed ${
          isCompleted ? "text-emerald-400" : "text-gray-400"
        }`}>
          {isCompleted
            ? match.result || "Match completed"
            : isLive
              ? `Innings ${match.innings} · ${overs} overs`
              : "Match hasn't started yet"}
        </p>
      </div>

      {/* Footer */}
      <div className="mt-4 flex items-center justify-between">
        <span className="text-xs font-semibold text-emerald-400">
          View match centre
        </span>

        <ArrowUpRight
          size={18}
          className="text-gray-500 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-emerald-400"
        />
      </div>
    </Link>
  );
}

function MatchSection({ title, subtitle, matches, icon: Icon, accent }) {
  return (
    <section className="mb-10 sm:mb-12">
      <div className="mb-4 sm:mb-5 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <div className={`shrink-0 rounded-xl p-2 sm:p-2.5 ${accent}`}>
            <Icon size={19} />
          </div>

          <div className="min-w-0">
            <h2 className="text-base sm:text-xl font-bold text-white">
              {title}
            </h2>
            <p className="mt-0.5 text-[10px] sm:text-xs text-gray-500">
              {subtitle}
            </p>
          </div>
        </div>

        <span className="shrink-0 rounded-full border border-white/10 bg-white/5 px-2.5 sm:px-3 py-1 text-[10px] sm:text-xs text-gray-400">
          {matches.length} {matches.length === 1 ? "Match" : "Matches"}
        </span>
      </div>

      {matches.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-[#111a2b]/50 p-6 sm:p-8 text-center">
          <p className="text-xs sm:text-sm text-gray-500">
            No {title.toLowerCase()} matches at the moment.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 sm:gap-5">
          {matches.map((match) => (
            <MatchCard key={match._id} match={match} />
          ))}
        </div>
      )}
    </section>
  );
}

export default function Home() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

 useEffect(() => {
  let active = true;
  let isFirstLoad = true;
  let requestInProgress = false;

  const fetchMatches = async () => {
    if (requestInProgress) return;

    requestInProgress = true;

    try {
      const response = await api.get("/matches");

      if (active) {
        setMatches(response.data.matches || response.data);
        setError("");
      }
    } catch (err) {
      console.error("Matches fetch error:", err);

      if (active && isFirstLoad) {
        setError("Unable to load matches. Please check your connection.");
      }
    } finally {
      requestInProgress = false;

      if (active && isFirstLoad) {
        setLoading(false);
        isFirstLoad = false;
      }
    }
  };

  fetchMatches();

  const interval = setInterval(fetchMatches, 3000);

  return () => {
    active = false;
    clearInterval(interval);
  };
}, []);

  const liveMatches = matches.filter((m) => m.status === "live");
  const upcomingMatches = matches.filter((m) => m.status === "upcoming");
  const completedMatches = matches.filter((m) => m.status === "completed");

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
      icon: Target,
    },
  ];

  return (
    <div className="min-h-[100svh] bg-[#080d18] text-white overflow-x-hidden">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-10 lg:py-12">

        {/* Hero */}
        <section className="relative mb-9 sm:mb-12 overflow-hidden rounded-2xl sm:rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#152a2b] via-[#10202a] to-[#111a2b] px-5 py-8 sm:px-10 sm:py-12 lg:py-14">

          <div className="absolute -right-20 -top-20 h-60 w-60 sm:h-72 sm:w-72 rounded-full bg-emerald-400/10 blur-[80px]" />
          <div className="absolute -bottom-20 left-1/3 h-52 w-52 sm:h-60 sm:w-60 rounded-full bg-emerald-400/10 blur-[80px]" />

          <div className="relative z-10 max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-2">
              <Activity size={14} className="text-emerald-400" />
              <span className="text-[9px] sm:text-[11px] font-bold uppercase tracking-[1.5px] text-emerald-400">
                The ultimate cricket experience
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black leading-tight tracking-tight">
              Cricket is better
              <br />
              when it's <span className="text-emerald-400">LIVE.</span>
            </h1>

            <p className="mt-4 sm:mt-5 max-w-lg text-xs sm:text-base leading-6 sm:leading-7 text-gray-400">
              Follow every ball, experience AI-powered commentary,
              make predictions and compete with cricket fans.
            </p>

            <a
              href="#matches"
              className="mt-6 sm:mt-8 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 sm:px-6 py-3 text-xs sm:text-sm font-bold text-black transition hover:bg-emerald-300 active:scale-[0.98]"
            >
              Explore Matches
              <ArrowUpRight size={17} />
            </a>
          </div>

          <div className="pointer-events-none absolute -bottom-8 right-8 hidden opacity-10 lg:block">
            <Trophy size={230} />
          </div>
        </section>

        {/* Stats */}
        <section className="mb-10 sm:mb-12 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl sm:rounded-2xl border border-white/[0.08] bg-[#111a2b] p-3.5 sm:p-5"
            >
              <div className="mb-3 sm:mb-4 flex items-center justify-between gap-2">
                <span className="text-[10px] sm:text-xs font-medium text-gray-500">
                  {stat.label}
                </span>

                <stat.icon
                  size={17}
                  className="shrink-0 text-emerald-400"
                />
              </div>

              <p className="text-2xl sm:text-3xl font-black tabular-nums text-white">
                {loading ? "—" : stat.value}
              </p>
            </div>
          ))}
        </section>

        {/* Match Centre */}
        <div id="matches" className="scroll-mt-24">
          <div className="mb-6 sm:mb-7 flex items-center gap-2.5 sm:gap-3">
            <Zap className="shrink-0 text-emerald-400" size={21} />
            <h2 className="text-xl sm:text-2xl font-black">
              Match Centre
            </h2>
          </div>

          {loading && (
            <div className="rounded-2xl border border-white/10 bg-[#111a2b] p-8 sm:p-10 text-center">
              <Activity
                className="mx-auto mb-3 animate-pulse text-emerald-400"
                size={30}
              />
              <p className="text-sm text-gray-400">
                Loading cricket matches...
              </p>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-red-400/20 bg-red-400/10 p-4 sm:p-5 text-sm text-red-400">
              {error}
            </div>
          )}

          {!loading && !error && matches.length === 0 && (
            <div className="rounded-2xl border border-dashed border-white/10 p-8 sm:p-12 text-center">
              <Trophy size={35} className="mx-auto mb-4 text-gray-600" />
              <h3 className="font-bold text-white">No matches yet</h3>
              <p className="mt-2 text-xs sm:text-sm text-gray-500">
                Matches will appear here when they're available.
              </p>
            </div>
          )}

          {!loading && !error && matches.length > 0 && (
            <>
              <MatchSection
                title="Live Matches"
                subtitle="Follow the action as it happens"
                matches={liveMatches}
                icon={Radio}
                accent="bg-red-400/10 text-red-400"
              />

              <MatchSection
                title="Upcoming Matches"
                subtitle="Get ready for the action"
                matches={upcomingMatches}
                icon={CalendarDays}
                accent="bg-blue-400/10 text-blue-400"
              />

              <MatchSection
                title="Completed Matches"
                subtitle="Catch up on the results"
                matches={completedMatches}
                icon={Trophy}
                accent="bg-emerald-400/10 text-emerald-400"
              />
            </>
          )}
        </div>

        {/* Footer */}
        <footer className="mt-12 sm:mt-16 border-t border-white/[0.08] py-6 sm:py-7 text-center">
          <p className="text-[9px] sm:text-xs tracking-wider text-gray-600">
            KRICKBUZZ LIVE · YOUR GAME. YOUR COMMUNITY.
          </p>
        </footer>

      </main>
    </div>
  );
}
