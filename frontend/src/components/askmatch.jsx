
import { useState } from "react";
import {
  Send,
  Sparkles,
  Bot,
  Loader2,
  MessageCircle,
} from "lucide-react";

import api from "../services/api";

const suggestions = [
  "Who is the top scorer?",
  "Summarize the last 5 overs",
  "What is the current match situation?",
  "Who has the better chance of winning?",
];

export default function AskMatch({ matchId }) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const askQuestion = async (text = question) => {
    if (!text.trim() || loading) return;

    setLoading(true);
    setError("");
    setAnswer("");
    setQuestion(text);

    try {
      const response = await api.post(`/matches/${matchId}/ask`, {
        question: text.trim(),
      });

      setAnswer(response.data.answer || "No answer received.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to get an answer. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    askQuestion();
  };

  return (
    <section className="mt-5 sm:mt-6 min-w-0 overflow-hidden rounded-2xl border border-purple-500/20 bg-[#111827] p-4 sm:p-5 shadow-lg">

      {/* Header */}
      <div className="mb-5 flex items-center gap-3">
        <div className="shrink-0 rounded-xl bg-purple-500/15 p-2.5 sm:p-3">
          <Sparkles className="h-5 w-5 sm:h-6 sm:w-6 text-purple-400" />
        </div>

        <div className="min-w-0">
          <h2 className="text-base sm:text-lg font-bold text-white">
            Ask the Match
          </h2>
          <p className="text-xs sm:text-sm text-gray-400">
            Your AI cricket assistant
          </p>
        </div>
      </div>

      {/* Suggestions */}
      <div className="mb-4">
        <p className="mb-2 text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-gray-500">
          Try asking
        </p>

        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {suggestions.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => askQuestion(item)}
              disabled={loading}
              className="min-h-9 shrink-0 whitespace-nowrap rounded-full border border-gray-700 bg-white/[0.03] px-3 py-2 text-[10px] sm:text-xs text-gray-300 transition hover:border-purple-400 hover:bg-purple-500/10 hover:text-purple-300 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* Question Input */}
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <div className="relative min-w-0 flex-1">
          <MessageCircle
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
          />

          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask anything about this match..."
            maxLength={500}
            className="min-h-12 w-full rounded-xl border border-gray-700 bg-gray-900 pl-9 pr-3 py-3 text-base sm:text-sm text-white outline-none placeholder:text-gray-500 focus:border-purple-500 transition"
          />
        </div>

        <button
          type="submit"
          disabled={loading || !question.trim()}
          aria-label="Ask question"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-purple-600 text-white transition hover:bg-purple-500 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <Send className="h-5 w-5" />
          )}
        </button>
      </form>

      {/* Character count */}
      <div className="mt-2 text-right text-[10px] text-gray-600">
        {question.length}/500
      </div>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-xs sm:text-sm text-red-400 break-words"
        >
          {error}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="mt-5 flex items-center gap-3 rounded-xl border border-purple-500/20 bg-purple-500/5 p-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-purple-500/15">
            <Bot className="h-5 w-5 text-purple-400" />
          </div>

          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-semibold text-purple-300">
              Analyzing match data...
            </p>
            <p className="mt-0.5 text-[10px] sm:text-xs text-gray-500">
              Your AI assistant is preparing an insight.
            </p>
          </div>

          <Loader2 className="ml-auto h-4 w-4 shrink-0 animate-spin text-purple-400" />
        </div>
      )}

      {/* AI Answer */}
      {answer && !loading && (
        <div className="mt-5 rounded-xl border border-purple-500/20 bg-purple-500/5 p-3.5 sm:p-4">

          <div className="mb-3 flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-500/15">
              <Bot className="h-5 w-5 text-purple-400" />
            </div>

            <div>
              <p className="text-xs sm:text-sm font-bold text-purple-300">
                AI Match Insight
              </p>
              <p className="text-[10px] text-gray-500">
                Powered by Krickbuzz AI
              </p>
            </div>
          </div>

          <p className="whitespace-pre-wrap break-words text-xs sm:text-sm leading-6 sm:leading-7 text-gray-200">
            {answer}
          </p>
        </div>
      )}

    </section>
  );
}
