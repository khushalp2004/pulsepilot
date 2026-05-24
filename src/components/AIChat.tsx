"use client";

import React, { useState, useRef, useEffect } from "react";
import { useSimulation } from "@/context/SimulationContext";
import { 
  MessageSquare, X, Send, Sparkles, Brain, Trash2, Cpu, CornerDownLeft, ArrowUp 
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export default function AIChat() {
  const { chatMessages, sendChatMessage, clearChat, scenario } = useSimulation();
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isTyping]);

  // Show typing loader briefly when user submits
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const text = inputValue;
    setInputValue("");
    setIsTyping(true);

    sendChatMessage(text);
    
    setTimeout(() => {
      setIsTyping(false);
    }, 1000);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setIsTyping(true);
    sendChatMessage(suggestion);
    
    setTimeout(() => {
      setIsTyping(false);
    }, 1000);
  };

  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [hasFetched, setHasFetched] = useState(false);

  // Lazy load suggestions to save AI tokens
  useEffect(() => {
    if (isOpen && !hasFetched) {
      setLoadingSuggestions(true);
      fetch("/api/ai/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          scenario, 
          aiAnalysis: {}, // Passing empty here for brevity, or grab from context if needed
          stats: {},
          billingPlan: "Pro" // Mock for demo, ideally from context
        }),
      })
      .then(res => res.json())
      .then(data => {
        if (data.success && data.suggestions) {
          setSuggestions(data.suggestions);
          setHasFetched(true);
        }
      })
      .catch(err => console.error(err))
      .finally(() => setLoadingSuggestions(false));
    }
  }, [isOpen, hasFetched, scenario]);

  return (
    <>
      {/* Floating Trigger Bubble */}
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "relative flex h-14 w-14 items-center justify-center rounded-full border border-violet-500/30 bg-zinc-950 text-violet-400 transition-all hover:bg-zinc-900 focus:outline-none shadow-[0_0_20px_rgba(139,92,246,0.35)] cursor-pointer active:scale-95",
            isOpen ? "scale-0 opacity-0" : "scale-100 opacity-100"
          )}
        >
          <span className="absolute inset-0 rounded-full bg-violet-500/10 animate-ping pointer-events-none" />
          <Brain className="h-6 w-6 animate-pulse" />
        </button>
      </div>

      {/* Slide-out Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            transition={{ type: "spring", damping: 25, stiffness: 350 }}
            className="fixed bottom-6 right-6 z-50 w-[380px] max-w-[calc(100vw-32px)] h-[550px] glass-panel rounded-2xl border border-zinc-800/80 shadow-[0_20px_60px_rgba(0,0,0,0.6)] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 border-b border-zinc-900 bg-zinc-950/60 flex items-center justify-between shrink-0 select-none">
              <div className="flex items-center space-x-2.5">
                <div className="flex h-7 w-7 items-center justify-center rounded bg-violet-600/10 text-violet-400 border border-violet-500/20">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-zinc-100">PulsePilot Copilot</h3>
                  <div className="flex items-center space-x-1 mt-0.5">
                    <span className="h-1 w-1 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-[8px] font-mono text-zinc-500">Agent listening ({scenario})</span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <button 
                  onClick={clearChat}
                  title="Clear chat history"
                  className="p-1.5 rounded hover:bg-zinc-900 text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded hover:bg-zinc-900 text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Chat Body & History */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-zinc-950/20 scrollbar-thin">
              {chatMessages.map((msg) => {
                const isAI = msg.sender === "ai";
                return (
                  <div
                    key={msg.id}
                    className={cn(
                      "flex flex-col max-w-[85%] rounded-2xl p-3 text-xs leading-normal select-text",
                      isAI
                        ? "bg-zinc-900/60 border border-zinc-800 text-zinc-200 self-start rounded-tl-none font-sans"
                        : "bg-violet-600/15 border border-violet-500/20 text-violet-100 self-end rounded-tr-none font-mono"
                    )}
                  >
                    <div className="whitespace-pre-line leading-relaxed">{msg.text}</div>
                    <span className="text-[8px] text-zinc-500 mt-1.5 self-end select-none font-mono">{msg.timestamp}</span>
                  </div>
                );
              })}

              {/* Typing loader */}
              {isTyping && (
                <div className="flex items-center space-x-2 bg-zinc-900/40 border border-zinc-800/80 rounded-2xl rounded-tl-none p-3 text-xs text-zinc-500 self-start">
                  <Cpu className="h-3 w-3 animate-spin text-violet-400" />
                  <span className="font-mono">Analyzing API trace graphs...</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Suggested prompts footer */}
            <div className="px-4 py-2 border-t border-zinc-900 bg-zinc-950/40 space-y-2 shrink-0 select-none">
              <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider block font-semibold">Suggested Diagnostic Queries</span>
              <div className="flex flex-wrap gap-1.5">
                {loadingSuggestions ? (
                  <>
                    <div className="h-5 w-24 bg-zinc-900 animate-pulse rounded"></div>
                    <div className="h-5 w-32 bg-zinc-900 animate-pulse rounded"></div>
                    <div className="h-5 w-20 bg-zinc-900 animate-pulse rounded"></div>
                  </>
                ) : (
                  suggestions.map((sug, i) => (
                    <button
                      key={i}
                      disabled={isTyping}
                      onClick={() => handleSuggestionClick(sug)}
                      className="text-[9px] bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 border border-zinc-800/60 rounded px-2 py-1 transition-all cursor-pointer text-left truncate max-w-full disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {sug}
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* Input bar */}
            <form onSubmit={handleSubmit} className="p-3 border-t border-zinc-900 bg-zinc-950 shrink-0 flex gap-2 items-center">
              <input
                type="text"
                value={inputValue}
                disabled={isTyping}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask PulsePilot agent..."
                className="flex-1 bg-zinc-900/60 border border-zinc-800/80 rounded-xl px-3.5 py-2 text-xs text-zinc-300 placeholder-zinc-600 focus:outline-none focus:border-zinc-700/80"
              />
              <button
                type="submit"
                disabled={!inputValue.trim() || isTyping}
                className="h-8 w-8 flex items-center justify-center rounded-xl bg-violet-600 text-violet-50 transition-all hover:bg-violet-500 active:scale-90 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
