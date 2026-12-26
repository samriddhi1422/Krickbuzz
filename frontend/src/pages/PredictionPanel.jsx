
import { useEffect, useState } from "react";
import {
  Trophy,
  Target,
  Lock,
  CheckCircle,
  Crown,
  Medal,
} from "lucide-react";

import api from "../services/api";

const buckets = ["0-5", "6-10", "11+"];

export default function PredictionPanel({
  matchId,
  cycleId,
  innings,
  legalBalls,
  status,
  refreshKey,
}) {
  const [selected, setSelected] = useState("");
  const [submittedOver, setSubmittedOver] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [leaderboard, setLeaderboard] = useState([]);

  // Calculate upcoming over
  const currentOver =
    Number(legalBalls) === 0
      ? 1
      : Math.floor(Number(legalBalls || 0) / 6) + 2;

  // Fetch leaderboard
  const fetchLeaderboard = async () => {
    if (!matchId) return;

    try {
      const response = await api.get(
        `/prediction/${matchId}/leaderboard`
      );

      setLeaderboard(response.data.leaderboard || []);
    } catch (error) {
      console.error(
        "Leaderboard error:",
        error.response?.data || error.message
      );
    }
  };

  // Reset state when a new cycle starts
useEffect(() => {
  setSelected("");
  setSubmittedOver(null);
  setMessage("");
  setLeaderboard([]);

  if (matchId) {
    fetchLeaderboard();
  }
}, [matchId, cycleId]);

useEffect(() => {
  if (matchId) {
    fetchLeaderboard();
  }
}, [refreshKey]);

  // Submit prediction
  const submitPrediction = async () => {
    if (!selected) {
      setMessage("Please select a prediction first.");
      return;
    }

    if (!matchId || innings == null) {
      setMessage("Match details are still loading.");
      return;
    }

    if (!localStorage.getItem("token")) {
      setMessage("Please login to submit predictions.");
      return;
    }

    if (status !== "live") {
      setMessage("Predictions are available only during live matches.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      console.log("Submitting prediction:", {
        matchId,
        innings,
        over: currentOver,
        bucket: selected,
      });

      const response = await api.post(
        `/prediction/${matchId}/predictions`,
        {
          innings,
          over: currentOver,
          bucket: selected,
        }
      );

      setSubmittedOver(currentOver);
      setSelected("");

      setMessage(
        response.data.message ||
        "Prediction submitted successfully!"
      );

      await fetchLeaderboard();

    } catch (error) {
      console.error(
        "PREDICTION ERROR:",
        error.response?.data || error.message
      );

      setMessage(
        error.response?.data?.message ||
        "Unable to submit prediction."
      );

    } finally {
      setLoading(false);
    }
  };

  const submitted = submittedOver === currentOver;

  const predictionLocked =
    status !== "live" || submitted;

  // Rank icons
  const getRankIcon = (rank) => {
    if (rank === 1) {
      return <Crown size={17} className="text-yellow-400" />;
    }

    if (rank === 2) {
      return <Medal size={17} className="text-gray-300" />;
    }

    if (rank === 3) {
      return <Medal size={17} className="text-orange-400" />;
    }

    return null;
  };

  return (
    <section className="mt-6 sm:mt-8 grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2">

      {/* Prediction Panel */}
      <div className="min-w-0 rounded-2xl border border-white/10 bg-[#131d30] p-4 sm:p-6">

        <div className="mb-5 flex items-center gap-3">
          <div className="shrink-0 rounded-xl bg-emerald-400/10 p-2.5 sm:p-3">
            <Target className="text-emerald-400" size={21} />
          </div>

          <div className="min-w-0">
            <h3 className="text-lg sm:text-xl font-bold">
              Over Predictions
            </h3>

            <p className="text-xs sm:text-sm text-gray-400">
              Predict runs in over {currentOver}
            </p>
          </div>
        </div>

        <p className="mb-4 text-xs sm:text-sm text-gray-400">
          How many runs will be scored in this over?
        </p>

        {/* Prediction Options */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {buckets.map((bucket) => (
            <button
              key={bucket}
              type="button"
              disabled={predictionLocked || loading}
              onClick={() => {
                setSelected(bucket);
                setMessage("");
              }}
              className={`min-h-14 sm:min-h-16 rounded-xl border px-2 py-3 text-sm sm:text-base font-bold transition active:scale-[0.97] ${
                selected === bucket
                  ? "border-emerald-400 bg-emerald-400/15 text-emerald-400"
                  : "border-white/10 bg-white/5 text-gray-300 hover:border-emerald-400/50"
              } disabled:cursor-not-allowed disabled:opacity-40`}
            >
              {bucket}
            </button>
          ))}
        </div>

        {/* Submit Button */}
        <button
          type="button"
          onClick={submitPrediction}
          disabled={
            predictionLocked ||
            loading ||
            !selected ||
            !localStorage.getItem("token")
          }
          className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 px-4 py-3 text-sm font-bold text-black transition hover:bg-emerald-300 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {loading ? (
            "Submitting..."
          ) : submitted ? (
            <>
              <CheckCircle size={18} />
              Prediction Submitted
            </>
          ) : predictionLocked ? (
            <>
              <Lock size={18} />
              Predictions Locked
            </>
          ) : (
            <>
              Submit Prediction
              <Target size={17} />
            </>
          )}
        </button>

        {/* Message */}
        {message && (
          <p
            role="status"
            className="mt-4 rounded-lg bg-emerald-400/10 px-3 py-2 text-center text-xs sm:text-sm text-emerald-400 break-words"
          >
            {message}
          </p>
        )}

        {/* Login Notice */}
        {!localStorage.getItem("token") && (
          <p className="mt-3 text-center text-xs text-amber-400">
            Login is required to submit predictions.
          </p>
        )}

        {/* Lock Information */}
        <div className="mt-4 flex items-start justify-center gap-2 border-t border-white/10 pt-4">
          <Lock size={13} className="mt-0.5 shrink-0 text-gray-500" />

          <p className="text-center text-[10px] sm:text-xs leading-relaxed text-gray-500">
            Predictions lock when the predicted over begins.
          </p>
        </div>
      </div>

      {/* Leaderboard */}
      <div className="min-w-0 rounded-2xl border border-white/10 bg-[#131d30] p-4 sm:p-6">

        <div className="mb-5 flex items-center gap-3">
          <div className="shrink-0 rounded-xl bg-yellow-400/10 p-2.5 sm:p-3">
            <Trophy className="text-yellow-400" size={21} />
          </div>

          <div className="min-w-0">
            <h3 className="text-lg sm:text-xl font-bold">
              Leaderboard
            </h3>

            <p className="text-xs sm:text-sm text-gray-400">
              Top match predictors
            </p>
          </div>
        </div>

        {/* Leaderboard Content */}
        {leaderboard.length === 0 ? (
          <div className="py-8 text-center">
            <Trophy
              size={28}
              className="mx-auto mb-3 text-gray-600"
            />

            <p className="text-xs sm:text-sm text-gray-500">
              No predictions scored yet.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {leaderboard.map((player) => (
              <div
                key={player.userId}
                className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-white/5 bg-white/5 p-3 sm:p-4"
              >
                <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-400/10">
                    {getRankIcon(player.rank) || (
                      <span className="text-xs font-black text-emerald-400">
                        #{player.rank}
                      </span>
                    )}
                  </div>

                  <span className="truncate text-sm font-semibold text-white">
                    {player.name}
                  </span>
                </div>

                <div className="shrink-0 text-right">
                  <p className="text-sm sm:text-base font-bold text-yellow-400">
                    {player.totalPoints} pts
                  </p>

                  <p className="text-[10px] sm:text-xs text-gray-500">
                    {player.predictionsCount} scored
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
