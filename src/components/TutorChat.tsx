import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Send, Sparkles, BookOpen, Atom, HelpCircle, Loader2, ArrowRight, PenTool, Keyboard } from "lucide-react";
import { SubjectType } from "../types";
import DrawingCanvas from "./DrawingCanvas";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface TutorChatProps {
  activeSubject?: SubjectType;
  activeTopic?: string;
}

export default function TutorChat({ activeSubject, activeTopic }: TutorChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hi there! I'm **Tutoro AI**, your personal GCSE STEM tutor. Select a quick starter below or type any physics, chemistry, biology, or maths question. Let's master your syllabus!",
    },
  ]);
  const [input, setInput] = useState("");
  const [inputMode, setInputMode] = useState<"type" | "draw">("type");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const starterPrompts = [
    {
      text: "Explain Electrolysis with a simple analogy",
      icon: <Atom className="w-4 h-4 text-emerald-500" />,
      subject: "Chemistry",
    },
    {
      text: "Explain how to solve quadratic equations",
      icon: <BookOpen className="w-4 h-4 text-violet-500" />,
      subject: "Mathematics",
    },
    {
      text: "What are typical examiner traps in Mitosis questions?",
      icon: <HelpCircle className="w-4 h-4 text-amber-500" />,
      subject: "Biology",
    },
    {
      text: "Summarize Newton's Three Laws of Motion with formulas",
      icon: <Sparkles className="w-4 h-4 text-blue-500" />,
      subject: "Physics",
    },
  ];

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: Message = { role: "user", content: textToSend };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/tutor/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages,
          subject: activeSubject,
          topic: activeTopic,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch response");
      }

      setMessages((prev) => [...prev, { role: "assistant", content: data.text }]);
    } catch (err: any) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `⚠️ **Oops!** I ran into an error: *${err.message || "Could not reach Tutoro server"}*.\n\nMake sure your environment variables (like \`GEMINI_API_KEY\`) are properly configured in the secrets menu!`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Helper to render basic markdown formatting simply
  const renderMessageContent = (content: string) => {
    // Basic formatting for bolding, line breaks, and warnings
    return content.split("\n").map((line, i) => {
      let formattedLine = line;
      
      // Basic bold formatting **text**
      const boldRegex = /\*\*(.*?)\*\*/g;
      const parts = [];
      let lastIndex = 0;
      let match;
      
      while ((match = boldRegex.exec(line)) !== null) {
        if (match.index > lastIndex) {
          parts.push(line.substring(lastIndex, match.index));
        }
        parts.push(<strong key={match.index} className="font-semibold text-zinc-900 bg-violet-50/50 px-1 rounded border border-violet-100/30">{match[1]}</strong>);
        lastIndex = boldRegex.lastIndex;
      }
      
      if (lastIndex < line.length) {
        parts.push(line.substring(lastIndex));
      }

      return (
        <p key={i} className="mb-2 last:mb-0 leading-relaxed text-zinc-700">
          {parts.length > 0 ? parts : formattedLine}
        </p>
      );
    });
  };

  return (
    <div className="flex flex-col h-[580px] bg-white rounded-2xl border border-zinc-100 shadow-sm overflow-hidden" id="tutor-chat-module">
      {/* Header */}
      <div className="p-4 bg-zinc-50 border-b border-zinc-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-violet-500 rounded-xl text-white">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-medium text-zinc-900 flex items-center gap-2">
              Tutoro AI Assistant
              <span className="inline-flex items-center gap-1 text-[10px] bg-violet-100 text-violet-700 font-medium px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                GCSE Tutor
              </span>
            </h3>
            <p className="text-xs text-zinc-500">
              {activeSubject ? `Assisting with GCSE ${activeSubject}` : "Online & ready to teach"}
            </p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/30">
        <AnimatePresence initial={false}>
          {messages.map((m, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl p-4 text-sm shadow-sm leading-relaxed ${
                  m.role === "user"
                    ? "bg-violet-600 text-white rounded-br-none"
                    : "bg-white border border-zinc-100 text-zinc-800 rounded-bl-none"
                }`}
              >
                {m.role === "user" ? (
                  <p>{m.content}</p>
                ) : (
                  <div>{renderMessageContent(m.content)}</div>
                )}
              </div>
            </motion.div>
          ))}
          {loading && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-start"
            >
              <div className="bg-white border border-zinc-100 rounded-2xl rounded-bl-none p-4 shadow-sm flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-violet-600" />
                <span className="text-xs font-medium text-zinc-500">Tutoro is thinking...</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Prompts */}
      {messages.length === 1 && (
        <div className="p-4 bg-zinc-50/50 border-t border-zinc-100">
          <p className="text-xs font-semibold text-zinc-500 mb-2 uppercase tracking-wide">Suggested Topics</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {starterPrompts.map((p, idx) => (
              <button
                key={idx}
                id={`starter-prompt-${idx}`}
                onClick={() => handleSend(p.text)}
                className="flex items-center justify-between text-left p-3 rounded-xl bg-white border border-zinc-200 hover:border-violet-300 hover:bg-violet-50/20 transition-all group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 bg-zinc-50 rounded-lg group-hover:bg-white">{p.icon}</div>
                  <div>
                    <p className="text-xs font-semibold text-zinc-700">{p.subject}</p>
                    <p className="text-[11px] text-zinc-500 line-clamp-1">{p.text}</p>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-violet-500 group-hover:translate-x-0.5 transition-all" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Toggle / Mode Bar */}
      <div className="px-4 py-2 bg-zinc-50 border-t border-zinc-100 flex items-center justify-between gap-2" id="chat-input-mode-bar">
        <span className="text-[10px] font-bold uppercase text-zinc-400 tracking-wider">
          Query Method
        </span>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setInputMode("type")}
            className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
              inputMode === "type"
                ? "bg-violet-100 text-violet-700"
                : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100"
            }`}
            id="btn-chat-mode-type"
          >
            <Keyboard className="w-3.5 h-3.5" />
            <span>Type Query</span>
          </button>
          <button
            type="button"
            onClick={() => setInputMode("draw")}
            className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
              inputMode === "draw"
                ? "bg-violet-100 text-violet-700"
                : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100"
            }`}
            id="btn-chat-mode-draw"
          >
            <PenTool className="w-3.5 h-3.5" />
            <span>Draw / Tablet ✍️</span>
          </button>
        </div>
      </div>

      {inputMode === "draw" ? (
        <div className="p-4 bg-zinc-50 border-t border-zinc-100" id="chat-drawing-container">
          <DrawingCanvas 
            onTranscribe={(text) => {
              if (text && text !== "No text detected") {
                setInput(prev => prev ? `${prev} ${text}` : text);
              }
              setInputMode("type");
            }}
            placeholderText="Write your science formula or math equation with your drawing pad / stylus"
          />
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend(input);
          }}
          className="p-3 bg-zinc-50 border-t border-zinc-100 flex gap-2"
          id="chat-type-form"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a scientific or mathematical question..."
            className="flex-1 bg-white border border-zinc-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all"
            disabled={loading}
            id="chat-input-text"
          />
          <button
            type="submit"
            id="chat-submit-button"
            disabled={!input.trim() || loading}
            className="px-4 py-2 bg-violet-600 hover:bg-violet-700 disabled:bg-zinc-200 text-white disabled:text-zinc-400 font-medium rounded-xl text-sm flex items-center justify-center gap-1.5 transition-all"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span>Send</span>
          </button>
        </form>
      )}
    </div>
  );
}
