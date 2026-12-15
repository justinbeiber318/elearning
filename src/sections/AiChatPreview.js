import { useState } from "react";
import { MessageCircle, Sparkles, X, SendHorizonal } from "lucide-react";

const chatApiUrl = process.env.REACT_APP_CHAT_API_URL;

function ChatBubble({ role = "ai", message, time }) {
  const isAI = role === "ai";

  return (
    <div className={`flex ${isAI ? "justify-start" : "justify-end"}`}>
      <div
        className={`max-w-[85%] rounded-[20px] border px-4 py-3 backdrop-blur-xl ${
          isAI
            ? "rounded-bl-md border-white/10 bg-white/5 text-white"
            : "rounded-br-md border-blue-400/20 bg-gradient-to-r from-blue-500 to-indigo-600 text-white"
        }`}
      >
        <p className="text-[13px] leading-6 text-white/90 whitespace-pre-line">
          {message}
        </p>
        <div className="mt-2 flex items-center gap-2">
          {isAI && (
            <span className="rounded-full border border-cyan-300/20 bg-cyan-400/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-cyan-200">
              AI Mentor
            </span>
          )}
          <span className="text-[10px] text-white/40">{time}</span>
        </div>
      </div>
    </div>
  );
}

export default function FloatingAiChatBubble() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "ai",
      message:
        "Mình có thể gợi ý lộ trình học, chọn khóa phù hợp hoặc tư vấn module nên học trước.",
      time: "Now",
    },
  ]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const userMessage = {
      role: "user",
      message: text,
      time: "Now",
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      if (!chatApiUrl) {
        setMessages((prev) => [
          ...prev,
          {
            role: "ai",
            message: "Tính năng chat chưa được cấu hình cho môi trường này.",
            time: "Now",
          },
        ]);
        return;
      }

      const formData = new FormData();
      formData.append("message", text);

      const res = await fetch(chatApiUrl, {
        method: "POST",
        body: formData,
      });

      const data = await res.text();

      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          message: data || "Không có phản hồi",
          time: "Now",
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          message: "Đã có lỗi khi kết nối tới server.",
          time: "Now",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-[9999] flex flex-col items-end">
      {open && (
        <div className="mb-4 w-[340px] overflow-hidden rounded-[28px] border border-white/10 bg-[#061125]/95 shadow-[0_24px_80px_rgba(0,0,0,0.45)] backdrop-blur-2xl max-sm:w-[calc(100vw-24px)]">
          <div className="relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.18),transparent_35%),radial-gradient(circle_at_bottom_left,rgba(245,158,11,0.14),transparent_35%)]" />

            <div className="relative z-10 border-b border-white/10 px-5 py-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400/20 to-violet-500/20 text-cyan-200">
                    <Sparkles size={18} />
                  </div>

                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-cyan-300">
                      AI Assistant
                    </p>
                    <h3 className="text-sm font-semibold text-white">
                      Trợ lý học tập
                    </h3>
                  </div>
                </div>

                <button
                  onClick={() => setOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition hover:bg-white/10 hover:text-white"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="relative z-10 space-y-3 px-4 py-4 max-h-[380px] overflow-y-auto">
              {messages.map((msg, index) => (
                <ChatBubble
                  key={index}
                  role={msg.role}
                  message={msg.message}
                  time={msg.time}
                />
              ))}

              {loading && (
                <ChatBubble
                  role="ai"
                  message="Đang trả lời..."
                  time="Now"
                />
              )}
            </div>

            <div className="relative z-10 border-t border-white/10 p-4">
              <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Nhập câu hỏi cho AI..."
                  className="h-10 flex-1 bg-transparent text-sm text-white placeholder:text-slate-500 outline-none"
                />
                <button
                  onClick={handleSend}
                  disabled={loading}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 text-white transition hover:scale-105 disabled:opacity-50"
                >
                  <SendHorizonal size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <button
        onClick={() => setOpen((prev) => !prev)}
        className="group relative flex h-16 w-16 items-center justify-center rounded-full border border-blue-400/20 bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-[0_20px_50px_rgba(37,99,235,0.35)] transition hover:scale-105"
      >
        <span className="absolute inset-0 rounded-full bg-white/10 opacity-0 transition group-hover:opacity-100" />
        <MessageCircle size={24} className="relative z-10" />
      </button>
    </div>
  );
}