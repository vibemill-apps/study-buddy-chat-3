"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { SYSTEM_PROMPT, STARTER_MESSAGE, SUGGESTED_PROMPTS, Message } from "@/lib/data";
import { generateId, scrollToBottom } from "@/lib/utils";
import ChatBubble from "@/lib/components/ChatBubble";
import TypingIndicator from "@/lib/components/TypingIndicator";
import SuggestedPrompts from "@/lib/components/SuggestedPrompts";

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([STARTER_MESSAGE]);
  const [input, setInput] = useState("");
  const [isWaiting, setIsWaiting] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // scroll to bottom on new messages
  useEffect(() => {
    scrollToBottom(messagesEndRef.current);
  }, [messages, isWaiting]);

  // dark mode toggle effect
  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  const handleSend = useCallback(async (text: string) => {
    if (!text.trim() || isWaiting) return;
    const userMsg: Message = {
      id: generateId(),
      role: "user",
      content: text.trim(),
      timestamp: Date.now(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsWaiting(true);

    try {
      const history = messages.map((m) => ({
        role: m.role,
        content: m.content,
      }));
      const res = await fetch("https://api.llm7.io/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "gpt-3.5-turbo",
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            ...history,
            { role: "user", content: text.trim() },
          ],
        }),
      });
      const data = await res.json();
      const reply = data.choices?.[0]?.message?.content;
      if (!reply) throw new Error("Empty response");
      const assistantMsg: Message = {
        id: generateId(),
        role: "assistant",
        content: reply,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      console.error("AI fetch error:", err);
      const errorMsg: Message = {
        id: generateId(),
        role: "assistant",
        content: "Sorry, something went wrong. Try again.",
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsWaiting(false);
    }
  }, [messages, isWaiting]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend(input);
    }
  };

  const handleSuggested = (prompt: string) => {
    handleSend(prompt);
  };

  const clearChat = () => {
    setMessages([STARTER_MESSAGE]);
    setIsWaiting(false);
    setInput("");
  };

  return (
    <div className="flex flex-col h-screen max-w-2xl mx-auto px-4 py-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold text-lg">
            R
          </div>
          <div>
            <h1 className="text-xl font-bold dark:text-white">Roomie</h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Your study buddy for CS classes
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={clearChat}
            className="text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 px-2 py-1 rounded border border-gray-300 dark:border-gray-600"
          >
            Clear
          </button>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="text-xs px-2 py-1 rounded border border-gray-300 dark:border-gray-600 dark:text-gray-200"
          >
            {darkMode ? "Light" : "Dark"}
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto mb-4 space-y-2">
        {messages.map((msg) => (
          <ChatBubble key={msg.id} message={msg} />
        ))}
        {isWaiting && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested prompts (only show when no user messages yet) */}
      {messages.length === 1 && !isWaiting && (
        <SuggestedPrompts prompts={SUGGESTED_PROMPTS} onSelect={handleSuggested} />
      )}

      {/* Input bar */}
      <div className="flex gap-2 items-center bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 px-3 py-2">
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask me anything..."
          disabled={isWaiting}
          className="flex-1 bg-transparent outline-none text-sm dark:text-white placeholder-gray-400"
        />
        <button
          onClick={() => handleSend(input)}
          disabled={!input.trim() || isWaiting}
          className="bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-full p-2 transition-colors"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-5 h-5"
          >
            <path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.404Z" />
          </svg>
        </button>
      </div>
    </div>
  );
}
// nudge
