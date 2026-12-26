
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Radio,
  Activity,
  Trophy,
  Sparkles,
  Wifi,
  WifiOff
} from "lucide-react";

import FanChat from "../components/fanChat";
import api from "../services/api";
import { connectMatchSocket } from "../services/socket";
import PredictionPanel from "./PredictionPanel";
import AskMatch from "../components/askmatch";

const getDeliveryLabel = (ball) => {
  if (ball.wicket) return "WICKET";
  if (ball.extraType === "wide") return "WIDE";
  if (ball.extraType === "noBall") return "NO BALL";
  if (ball.runs === 4) return "FOUR";
  if (ball.runs === 6) return "SIX";
  if (ball.totalRuns === 0) return "DOT";

  return `+${ball.totalRuns}`;
};

const getDeliveryStyle = (ball) => {
  if (ball.wicket)
    return "bg-red-500/15 text-red-400 border-red-500/30";

  if (ball.runs === 6)
    return "bg-purple-500/15 text-purple-300 border-purple-500/30";

  if (ball.runs === 4)
    return "bg-emerald-500/15 text-emerald-300 border-emerald-500/30";

  if (ball.extraType && ball.extraType !== "none")
    return "bg-yellow-500/15 text-yellow-300 border-yellow-500/30";

  if (ball.totalRuns === 0)
    return "bg-gray-500/15 text-gray-400 border-gray-500/30";

  return "bg-blue-500/15 text-blue-300 border-blue-500/30";
};

const getFallbackCommentary = (ball) => {
  if (ball.wicket) {
    return `WICKET! ${ball.batterName} has been dismissed${
      ball.dismissalType ? ` (${ball.dismissalType})` : ""
    }.`;
  }

  if (ball.extraType === "wide") {
    return `${ball.bowlerName} bowls a wide. ${ball.totalRuns} extra run(s) added.`;
  }

  if (ball.extraType === "noBall") {
    return `No-ball from ${ball.bowlerName}. ${ball.totalRuns} run(s) added.`;
  }

  if (ball.extraType === "bye" || ball.extraType === "legBye") {
    return `${ball.totalRuns} ${
      ball.extraType === "bye" ? "bye" : "leg-bye"
    } run(s) added.`;
  }

  if (ball.runs === 6) {
    return `SIX! ${ball.batterName} adds six runs to the scoreboard.`;
  }

  if (ball.runs === 4) {
    return `FOUR! ${ball.batterName} scores a boundary.`;
  }

  if (ball.totalRuns === 0) {
    return `Dot ball. ${ball.bowlerName} keeps the batter quiet.`;
  }

  return `${ball.batterName} scores ${ball.totalRuns} run(s) off ${ball.bowlerName}.`;
};

export default function MatchDetails() {
  const { id } = useParams();

  const [scorecard, setScorecard] = useState(null);
  const [balls, setBalls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [connected, setConnected] = useState(false);
  const [leaderboardRefresh, setLeaderboardRefresh] = useState(0);



  useEffect(() => {
  let isMounted = true;
  let socket;
  let currentCycleId = null;
  let scorecardRequestInProgress = false;
  let scorecardRefreshQueued = false;

  const loadMatch = async () => {
    if (scorecardRequestInProgress) {
      scorecardRefreshQueued = true;
      return;
    }

    scorecardRequestInProgress = true;

    try {
      const response = await api.get(`/matches/${id}/scorecard`);
      const latestScorecard = response.data.scorecard;

if (isMounted && latestScorecard) {
  const newCycleId = latestScorecard.match?.cycleId ?? null;

  // Detect a new demo cycle
  if (
    currentCycleId !== null &&
    newCycleId !== null &&
    String(currentCycleId) !== String(newCycleId)
  ) {
    console.log("NEW MATCH CYCLE:", newCycleId);

    // Clear old commentary immediately
    setBalls([]);
  }

  currentCycleId = newCycleId;

  setScorecard(latestScorecard);
  setError("");
}
    } catch (err) {
      console.error("Scorecard error:", err.response?.data || err.message);

      if (isMounted) {
        setError("Unable to load match details.");
      }
    } finally {
      scorecardRequestInProgress = false;

      if (scorecardRefreshQueued && isMounted) {
        scorecardRefreshQueued = false;
        loadMatch();
      }

      if (isMounted) {
        setLoading(false);
      }
    }
  };

  const loadBalls = async () => {
    try {
      const response = await api.get(`/matches/${id}/balls`);
      if (!isMounted) return;

      const history = response.data.balls || [];

      // Only show deliveries belonging to the current cycle.
      const currentCycle = history.filter((ball) => {
        if (currentCycleId == null || ball.cycleId == null) {
          return true;
        }

        return String(ball.cycleId) === String(currentCycleId);
      });

      const sortedBalls = [...currentCycle].sort(
        (a, b) => b.seq - a.seq
      );

      setBalls(sortedBalls.slice(0, 20));
    } catch (err) {
      console.error("Commentary history error:", err);
    }
  };

  const handleSocketMessage = (data) => {
    if (!isMounted) return;

    if (data.type === "ball") {
      // If the cycle changes, refresh the scorecard first.
      if (
        currentCycleId != null &&
        data.cycleId != null &&
        String(data.cycleId) !== String(currentCycleId)
      ) {
        loadMatch();
        return;
      }

      setBalls((previous) => {
        const exists = previous.some(
          (ball) =>
            String(ball.seq) === String(data.seq) &&
            String(ball.cycleId ?? currentCycleId) ===
              String(data.cycleId ?? currentCycleId)
        );

        if (exists) return previous;

        return [data, ...previous].slice(0, 20);
      });
      if (data.type === "ball") {
  console.log("LATEST BALL:", {
    seq: data.seq,
    cycleId: data.cycleId,
    innings: data.innings,
    over: data.over,
    ball: data.ball,
    totalRuns: data.totalRuns
  });
}
      setLeaderboardRefresh((previous) => previous + 1);
      loadMatch();
    }

    if (data.type === "commentary") {
      setBalls((previous) =>
        previous.map((ball) =>
          String(ball.seq) === String(data.seq) &&
          String(ball.cycleId ?? currentCycleId) ===
            String(data.cycleId ?? currentCycleId)
            ? { ...ball, commentary: data.commentary }
            : ball
        )
      );
    }

    if (data.type === "chat") {
      window.dispatchEvent(
        new CustomEvent("match-chat-message", {
          detail: data.message || data,
        })
      );
    }
  };

  const initializeMatch = async () => {
    await loadMatch();

    if (!isMounted) return;

    await loadBalls();

    if (!isMounted) return;

    socket = connectMatchSocket(id, 0, handleSocketMessage);

    socket.addEventListener("open", () => {
      if (isMounted) setConnected(true);
    });

    socket.addEventListener("close", () => {
      if (isMounted) setConnected(false);
    });

    socket.addEventListener("error", () => {
      if (isMounted) setConnected(false);
    });
  };

  initializeMatch();

  return () => {
    isMounted = false;
    socket?.close();
  };
}, [id]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080d18] px-4 text-center text-white">
        <div>
          <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-4 border-emerald-400/20 border-t-emerald-400" />
          <p className="text-sm text-gray-400">
            Loading match centre...
          </p>
        </div>
      </div>
    );
  }

  if (error || !scorecard) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#080d18] px-5 text-center text-white">
        <Activity size={36} className="mb-4 text-gray-500" />
        <p className="text-red-400">
          {error || "Match details unavailable"}
        </p>
        <Link
          to={
            JSON.parse(localStorage.getItem("user") || "{}").role === "admin"
              ? "/admin"
              : "/dashboard"
          }
          className="mt-5 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-black"
        >
          Back to matches
        </Link>
      </div>
    );
  }

  const { match, innings1, innings2 } = scorecard;

  const currentInnings =
    match.innings === 2 ? innings2 : innings1;

  const currentTeam = currentInnings.battingTeam;

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#080d18] text-white">

      {/* Navbar */}
      <nav className="sticky top-0 z-50 border-b border-white/10 bg-[#080d18]/95 px-3 py-3 backdrop-blur sm:px-5 sm:py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2">

          <Link
            to={
              JSON.parse(localStorage.getItem("user") || "{}").role === "admin"
                ? "/admin"
                : "/dashboard"
            }
            className="flex shrink-0 items-center gap-1.5 text-xs text-gray-400 transition hover:text-white sm:gap-2 sm:text-sm"
          >
            <ArrowLeft size={17} />
            <span>Back</span>
          </Link>

          <h1 className="text-base font-black tracking-tight sm:text-xl">
            KRICK<span className="text-emerald-400">BUZZ</span>
          </h1>

          <div
            className={`flex items-center gap-1.5 rounded-full px-2 py-1.5 text-[9px] font-bold sm:gap-2 sm:px-3 sm:text-xs ${
              connected
                ? "bg-emerald-500/10 text-emerald-400"
                : "bg-red-500/10 text-red-400"
            }`}
          >
            {connected ? <Wifi size={12} /> : <WifiOff size={12} />}
            <span>{connected ? "LIVE" : "OFFLINE"}</span>
          </div>
        </div>
      </nav>

      <main className="mx-auto w-full max-w-6xl px-3 py-5 sm:px-5 sm:py-8">

        {/* Match heading */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 sm:mb-6">

          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-emerald-400 sm:text-xs sm:tracking-[0.3em]">
              Match Centre
            </p>

            <h2 className="mt-2 break-words text-xl font-bold sm:text-2xl">
              {match.teamA} vs {match.teamB}
            </h2>
          </div>

          {match.status === "live" ? (
            <span className="flex shrink-0 items-center gap-2 rounded-full bg-red-500/10 px-3 py-2 text-xs font-bold text-red-400 sm:px-4 sm:text-sm">
              <Radio size={14} className="animate-pulse" />
              LIVE
            </span>
          ) : (
            <span className="shrink-0 rounded-full bg-white/10 px-3 py-2 text-xs font-bold sm:px-4 sm:text-sm">
              COMPLETED
            </span>
          )}
        </div>

        {/* Main scoreboard */}
        <section className="rounded-2xl border border-white/10 bg-[#131d30] p-4 sm:rounded-3xl sm:p-8 lg:p-10">

          <div className="grid grid-cols-1 gap-5 min-[400px]:grid-cols-2 sm:gap-8">

            {/* First innings */}
            <div className="rounded-xl bg-white/[0.03] p-3 sm:rounded-none sm:bg-transparent sm:p-0">
              <p className="mb-2 text-[10px] font-bold tracking-wider text-gray-500 sm:text-sm">
                FIRST INNINGS
              </p>

              <h3 className="break-words text-base font-bold sm:text-xl">
                {innings1.battingTeam}
              </h3>

              <p className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
                {innings1.totalRuns}/{innings1.wickets}
              </p>

              <p className="mt-2 text-xs text-gray-400 sm:text-sm">
                {innings1.overs} overs
              </p>
            </div>

            {/* Second innings */}
            <div className="rounded-xl bg-white/[0.03] p-3 sm:rounded-none sm:bg-transparent sm:p-0">
              <p className="mb-2 text-[10px] font-bold tracking-wider text-gray-500 sm:text-sm">
                SECOND INNINGS
              </p>

              <h3 className="break-words text-base font-bold sm:text-xl">
                {innings2.battingTeam}
              </h3>

              <p className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
                {innings2.totalRuns}/{innings2.wickets}
              </p>

              <p className="mt-2 text-xs text-gray-400 sm:text-sm">
                {innings2.overs} overs
              </p>
            </div>
          </div>

          <div className="mt-6 border-t border-white/10 pt-5 sm:mt-8 sm:pt-6">

            {match.status === "completed" ? (
              <div className="flex items-start gap-3 text-emerald-400">
                <Trophy size={21} className="mt-0.5 shrink-0" />
                <p className="text-sm font-bold sm:text-base">
                  {match.result}
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-xs text-gray-400 sm:text-sm">
                  Current innings
                </p>

                <p className="text-base font-bold sm:text-lg">
                  {currentTeam}
                </p>

                {match.target !== null && match.target !== undefined && (
                  <p className="text-sm font-bold text-emerald-400 sm:text-lg">
                    Target: {match.target} runs
                  </p>
                )}

                <p className="text-xs text-gray-400 sm:text-sm">
                  Run Rate: {currentInnings.runRate}
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Commentary */}
        <section className="mt-7 sm:mt-9">

          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 sm:mb-5">

            <div>
              <h3 className="flex items-center gap-2 text-lg font-bold sm:text-xl">
                <Activity size={20} className="text-emerald-400" />
                Match Commentary
              </h3>

              <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                Ball-by-ball match updates
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-2">
              <Sparkles size={13} className="text-emerald-400" />
              <span className="text-[9px] font-bold text-emerald-400 sm:text-xs">
                AI COMMENTARY
              </span>
            </div>
          </div>

          {balls.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#131d30] p-6 text-center sm:p-8">
              <Activity className="mx-auto mb-3 text-gray-500" size={30} />

              <p className="text-sm font-semibold text-gray-300">
                No commentary available yet
              </p>

              <p className="mt-2 text-xs leading-6 text-gray-500 sm:text-sm">
                Commentary will appear here as deliveries are recorded.
              </p>
            </div>
          ) : (
            <div className="space-y-3 sm:space-y-4">

              {balls.map((ball) => {
                const hasAICommentary = Boolean(ball.commentary?.trim());

                return (
                  <article
                    key={`${ball.cycleId ?? "current"}-${ball.seq}`}
                    className={`rounded-2xl border bg-[#131d30] p-3.5 transition sm:p-5 ${
                      ball.wicket
                        ? "border-red-500/20"
                        : "border-white/10"
                    }`}
                  >

                    {/* Delivery header */}
                    <div className="flex flex-wrap items-center justify-between gap-3">

                      <div className="flex items-center gap-2.5">

                        <span className="rounded-lg bg-white/5 px-2.5 py-2 text-xs font-bold text-emerald-400 sm:px-3 sm:text-sm">
                          {ball.over - 1}.{ball.ball}
                        </span>

                        <span className="text-[10px] text-gray-500 sm:text-xs">
                          Innings {ball.innings}
                        </span>
                      </div>

                      <span
                        className={`rounded-lg border px-2.5 py-1.5 text-[10px] font-black sm:text-xs ${getDeliveryStyle(ball)}`}
                      >
                        {getDeliveryLabel(ball)}
                      </span>
                    </div>

                    {/* Players */}
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs sm:mt-4 sm:text-sm">

                      <span className="break-words font-semibold text-white">
                        {ball.batterName}
                      </span>

                      <span className="text-gray-500">vs</span>

                      <span className="break-words text-gray-400">
                        {ball.bowlerName}
                      </span>
                    </div>

                    {/* Commentary */}
                    <div className="mt-3 rounded-xl bg-[#0b1322] p-3 sm:mt-4 sm:p-4">

                      <div className="mb-2 flex items-center gap-2">

                        <Sparkles
                          size={13}
                          className={
                            hasAICommentary
                              ? "text-emerald-400"
                              : "text-gray-500"
                          }
                        />

                        <span
                          className={`text-[9px] font-bold uppercase tracking-wider ${
                            hasAICommentary
                              ? "text-emerald-400"
                              : "text-gray-500"
                          }`}
                        >
                          {hasAICommentary
                            ? "AI Generated Commentary"
                            : "Delivery Update"}
                        </span>
                      </div>

                      <p className="text-xs leading-6 text-gray-200 sm:text-sm sm:leading-7">
                        {hasAICommentary
                          ? ball.commentary
                          : getFallbackCommentary(ball)}
                      </p>

                      {!hasAICommentary && (
                        <p className="mt-2 text-[10px] leading-5 text-gray-500 sm:text-xs">
                          AI commentary is not available for this delivery yet.
                        </p>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Predictions */}
        <section className="mt-7 sm:mt-9">
          <PredictionPanel
            matchId={id}
            innings={match.innings}
            legalBalls={match.legalBalls}
            status={match.status}
              cycleId={match?.cycleId}
              refreshKey={leaderboardRefresh}

          />
        </section>

        {/* Fan Chat */}
        <section className="mt-7 sm:mt-9">
          <FanChat matchId={id}   cycleId={match?.cycleId}
/>
        </section>

        {/* Ask Match */}
        <section className="mt-7 sm:mt-9">
          <AskMatch matchId={id} />
        </section>

        {/* Full Scorecard */}
        <section className="mt-8 sm:mt-10">

          <h3 className="mb-4 flex items-center gap-2 text-lg font-bold sm:mb-5 sm:text-xl">
            <Trophy size={20} className="text-emerald-400" />
            Full Scorecard
          </h3>

          {[innings1, innings2].map((innings, index) => (
            <div
              key={index}
              className="mb-5 overflow-hidden rounded-2xl border border-white/10 bg-[#131d30] sm:mb-6"
            >

              <div className="border-b border-white/10 p-4 sm:p-5">
                <h4 className="text-sm font-bold sm:text-base">
                  {innings.battingTeam}
                </h4>

                <p className="mt-1 text-xs text-gray-400 sm:text-sm">
                  {innings.totalRuns}/{innings.wickets} · {innings.overs} overs
                </p>
              </div>

              {/* Scrollable batting table */}
              <div className="w-full overflow-x-auto">
                <table className="w-full min-w-[520px] text-left text-xs sm:text-sm">

                  <thead className="bg-white/5 text-gray-400">
                    <tr>
                      <th className="p-3 sm:p-4">Batter</th>
                      <th className="p-3 sm:p-4">R</th>
                      <th className="p-3 sm:p-4">B</th>
                      <th className="p-3 sm:p-4">4s</th>
                      <th className="p-3 sm:p-4">6s</th>
                      <th className="p-3 sm:p-4">SR</th>
                    </tr>
                  </thead>

                  <tbody>
                    {innings.batting.map((batter) => (
                      <tr
                        key={batter.name}
                        className="border-t border-white/5"
                      >
                        <td className="max-w-[180px] p-3 font-semibold sm:p-4">
                          <span className="block truncate">
                            {batter.name}
                          </span>

                          <p className="mt-1 text-[10px] font-normal text-gray-500 sm:text-xs">
                            {batter.out
                              ? batter.dismissalType
                              : "not out"}
                          </p>
                        </td>

                        <td className="p-3 font-bold sm:p-4">
                          {batter.runs}
                        </td>

                        <td className="p-3 sm:p-4">
                          {batter.balls}
                        </td>

                        <td className="p-3 sm:p-4">
                          {batter.fours}
                        </td>

                        <td className="p-3 sm:p-4">
                          {batter.sixes}
                        </td>

                        <td className="p-3 sm:p-4">
                          {batter.strikeRate}
                        </td>
                      </tr>
                    ))}

                    {innings.batting.length === 0 && (
                      <tr>
                        <td
                          colSpan="6"
                          className="p-5 text-center text-gray-500"
                        >
                          No batting data available yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Extras */}
              <div className="border-t border-white/10 p-4 text-xs text-gray-400 sm:p-5 sm:text-sm">
                Extras: {innings.extras.total}
                {" · "}
                RR: {innings.runRate}
              </div>

              {/* Bowling */}
              <div className="border-t border-white/10 p-4 sm:p-5">

                <h5 className="mb-3 text-sm font-bold sm:text-base">
                  Bowling
                </h5>

                {innings.bowling.length === 0 ? (
                  <p className="text-xs text-gray-500">
                    No bowling data available yet.
                  </p>
                ) : (
                  innings.bowling.map((bowler) => (
                    <div
                      key={bowler.name}
                      className="flex flex-col gap-1 border-b border-white/5 py-3 text-xs sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:text-sm"
                    >
                      <span className="font-semibold">
                        {bowler.name}
                      </span>

                      <span className="text-gray-400">
                        {bowler.overs} ov · {bowler.runsConceded} runs ·{" "}
                        {bowler.wickets} wkts · Econ {bowler.economy}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          ))}
        </section>

        {/* Footer */}
        <footer className="border-t border-white/10 py-6 text-center">
          <p className="text-[10px] tracking-wider text-gray-600 sm:text-xs">
            KRICKBUZZ LIVE · REAL-TIME CRICKET EXPERIENCE
          </p>
        </footer>

      </main>
    </div>
  );
}
