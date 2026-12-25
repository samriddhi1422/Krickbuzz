
import { useEffect, useState, useRef } from "react";
import {
  Send,
  MessageCircle,
  Radio,
  Loader2,
} from "lucide-react";

import api from "../services/api";
import { connectMatchSocket } from "../services/socket";

export default function FanChat({ matchId }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const messagesEndRef = useRef(null);
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  // Add message without duplicates
  const addMessage = (message) => {
    if (!message) return;

    setMessages((previous) => {
      const exists = previous.some(
        (item) =>
          (message._id && item._id === message._id) ||
          (message.clientId && item.clientId === message.clientId)
      );

      if (exists) return previous;

      return [...previous, message].slice(-100);
    });
  };

  // Fetch chat history and connect WebSocket
  useEffect(() => {
    let active = true;

    const fetchMessages = async () => {
      try {
        const response = await api.get(
          `/chat/${matchId}/chatHistory`
        );

        const data = response.data.messages || response.data;

        if (active) {
          setMessages((previous) => {
            const combined = [
              ...(Array.isArray(data) ? data : []),
              ...previous,
            ];

            const unique = combined.filter(
              (message, index, array) => {
                if (!message._id) return true;

                return (
                  array.findIndex(
                    (item) =>
                      String(item._id) === String(message._id)
                  ) === index
                );
              }
            );

            return unique.slice(-100);
          });
        }
      } 
        catch (err) {
  console.error("CHAT HISTORY ERROR:", err);
  console.error("STATUS:", err.response?.status);
  console.error("RESPONSE:", err.response?.data);
  console.error("REQUEST URL:", err.config?.baseURL, err.config?.url);

  if (active) {
    setError("Unable to load chat messages.");
  }

      } finally {
        if (active) setLoading(false);
      }
    };

    fetchMessages();

    const socket = connectMatchSocket(matchId, 0, (data) => {
      if (!active) return;

      if (data.type === "chat") {
        addMessage(data.message || data);
      }
    });

    return () => {
      active = false;
      socket?.close();
    };
  }, [matchId]);

  // Automatically scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  // Send message
  const sendMessage = async (e) => {
    e.preventDefault();

    const cleanText = text.trim();

    if (!cleanText || sending) return;

    setSending(true);
    setError("");

    try {
      const response = await api.post(
        `/chat/${matchId}/chat`,
        { text: cleanText }
      );

      const savedMessage = response.data.chat;

      if (savedMessage) {
        addMessage(savedMessage);
      }

      setText("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to send message."
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="mt-6 sm:mt-10 min-w-0 overflow-hidden rounded-2xl border border-white/10 bg-[#111a2b]">

      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-white/10 p-4 sm:p-5">

        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <div className="shrink-0 rounded-xl bg-emerald-400/10 p-2 sm:p-2.5">
            <MessageCircle
              className="text-emerald-400"
              size={20}
            />
          </div>

          <div className="min-w-0">
            <h3 className="truncate text-sm sm:text-base font-bold text-white">
              Fan Community
            </h3>
            <p className="truncate text-[10px] sm:text-xs text-gray-500">
              Chat with fellow cricket fans
            </p>
          </div>
        </div>

        <span className="flex shrink-0 items-center gap-1.5 sm:gap-2 rounded-full bg-emerald-400/10 px-2 sm:px-3 py-1.5 text-[9px] sm:text-xs font-bold text-emerald-400">
          <Radio size={13} />
          LIVE CHAT
        </span>
      </div>

      {/* Messages */}
      <div className="flex h-[340px] sm:h-[420px] flex-col gap-3 overflow-y-auto overscroll-contain p-3 sm:p-5">

        {loading && (
          <div className="flex flex-1 items-center justify-center gap-2 text-sm text-gray-500">
            <Loader2 size={17} className="animate-spin" />
            Loading messages...
          </div>
        )}

        {!loading && messages.length === 0 && (
          <div className="flex flex-1 flex-col items-center justify-center text-center px-4">
            <MessageCircle
              size={32}
              className="mb-3 text-gray-600"
            />
            <p className="text-sm font-semibold text-gray-300">
              No messages yet
            </p>
            <p className="mt-1 text-xs sm:text-sm text-gray-500">
              Be the first fan to start the conversation!
            </p>
          </div>
        )}

        {messages.map((message, index) => {
          const isOwnMessage =
            String(message.userId?._id || message.userId) ===
            String(user.id || user._id);

          return (
            <div
              key={message._id || message.clientId || index}
              className={`flex w-full shrink-0 ${
                isOwnMessage
                  ? "justify-end"
                  : "justify-start"
              }`}
            >
              <div
                className={`max-w-[88%] sm:max-w-[80%] min-w-0 rounded-2xl px-3.5 sm:px-4 py-2.5 sm:py-3 ${
                  isOwnMessage
                    ? "rounded-br-sm bg-emerald-400 text-black"
                    : "rounded-bl-sm border border-white/10 bg-[#1b273b] text-white"
                }`}
              >
                <p
                  className={`mb-1 text-[10px] sm:text-xs font-bold ${
                    isOwnMessage
                      ? "text-black/60"
                      : "text-emerald-400"
                  }`}
                >
                  {isOwnMessage
                    ? "You"
                    : message.userName || "Cricket Fan"}
                </p>

                <p className="break-words whitespace-pre-wrap text-xs sm:text-sm leading-relaxed">
                  {message.text}
                </p>

                <p
                  className={`mt-2 text-right text-[9px] sm:text-[10px] ${
                    isOwnMessage
                      ? "text-black/50"
                      : "text-gray-500"
                  }`}
                >
                  {message.createdAt
                    ? new Date(message.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "Just now"}
                </p>
              </div>
            </div>
          );
        })}

        <div ref={messagesEndRef} />
      </div>

      {/* Error */}
      {error && (
        <p
          role="alert"
          className="mx-3 sm:mx-5 mb-2 rounded-lg bg-red-400/10 px-3 py-2 text-xs sm:text-sm text-red-400 break-words"
        >
          {error}
        </p>
      )}

      {/* Message Input */}
      <form
        onSubmit={sendMessage}
        className="flex items-center gap-2 sm:gap-3 border-t border-white/10 p-3 sm:p-4"
      >
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={300}
          placeholder="Share your thoughts..."
          className="min-w-0 min-h-11 flex-1 rounded-xl border border-white/10 bg-[#080d18] px-3 sm:px-4 py-3 text-base sm:text-sm text-white outline-none placeholder:text-gray-600 focus:border-emerald-400 transition"
        />

        <button
          type="submit"
          disabled={sending || !text.trim()}
          aria-label="Send message"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-400 text-black transition hover:bg-emerald-300 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {sending ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <Send size={18} />
          )}
        </button>
      </form>

      {/* Footer */}
      <div className="px-4 sm:px-5 pb-3 sm:pb-4">
        <p className="text-[9px] sm:text-xs text-gray-600">
          Keep it friendly. Messages are subject to moderation.
        </p>
      </div>

    </section>
  );
}
