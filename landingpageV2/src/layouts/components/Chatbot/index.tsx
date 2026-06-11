"use client";

import { useState, useRef, useEffect, useCallback } from "react";

type Message = {
  role: "user" | "assistant";
  content: string;
  id: string;
};

const WELCOME: Message = {
  role: "assistant",
  id: "welcome",
  content:
    "Hi! I'm the AURAS Pay AI assistant. Ask me anything about accepting crypto payments, our features, pricing, or how to get started. 👋",
};

const SUGGESTED = [
  "How does AURAS Pay work?",
  "What's the transaction fee?",
  "Which blockchains are supported?",
  "How do I create a payment link?",
];

function TypingDots() {
  return (
    <span className="flex items-center gap-[5px] px-1 py-0.5">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          style={{
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: "#3A7BD5",
            display: "inline-block",
            animation: `chatbotBounce 1.2s ease-in-out ${i * 0.18}s infinite`,
          }}
        />
      ))}
    </span>
  );
}

function MessageBubble({ msg }: { msg: Message }) {
  const isUser = msg.role === "user";
  return (
    <div
      style={{
        display: "flex",
        justifyContent: isUser ? "flex-end" : "flex-start",
        alignItems: "flex-end",
        gap: 8,
        animation: "chatbotFadeSlide 0.25s ease-out both",
      }}
    >
      {/* Bot avatar */}
      {!isUser && (
        <div
          style={{
            width: 28,
            height: 28,
            borderRadius: "50%",
            background: "linear-gradient(135deg, #3A7BD5 0%, #2E85FA 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            boxShadow: "0 0 10px rgba(58,123,213,0.4)",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/brands/auraspaylogo.png"
            alt="AURAS Pay"
            width={16}
            height={16}
            style={{ objectFit: "contain", filter: "brightness(0) invert(1)", borderRadius: 2 }}
          />
        </div>
      )}

      {/* Bubble */}
      <div
        style={{
          maxWidth: "76%",
          padding: "10px 14px",
          borderRadius: isUser ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
          background: isUser
            ? "linear-gradient(135deg, #3A7BD5 0%, #2E85FA 100%)"
            : "#1B212A",
          border: isUser ? "none" : "1px solid #3E3E3E",
          color: isUser ? "#fff" : "#AAAAAA",
          fontSize: 13.5,
          lineHeight: 1.55,
          letterSpacing: "0.01em",
          wordBreak: "break-word",
          boxShadow: isUser
            ? "0 4px 16px rgba(58,123,213,0.25)"
            : "0 2px 8px rgba(0,0,0,0.3)",
        }}
      >
        {msg.content || <TypingDots />}
      </div>
    </div>
  );
}

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([WELCOME]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showSuggested, setShowSuggested] = useState(true);
  const [unread, setUnread] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    if (open) {
      setUnread(false);
      setTimeout(() => inputRef.current?.focus(), 200);
    }
  }, [open]);

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || loading) return;

      setShowSuggested(false);
      const userMsg: Message = { role: "user", content: trimmed, id: Date.now().toString() };
      const next = [...messages, userMsg];
      setMessages(next);
      setInput("");
      setLoading(true);

      const streamingMsg: Message = { role: "assistant", content: "", id: "streaming" };
      setMessages([...next, streamingMsg]);

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: next }),
        });

        if (!res.ok) throw new Error("Request failed");

        const reader = res.body!.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            const payload = line.slice(6);
            if (payload === "[DONE]") break;
            try {
              const { content } = JSON.parse(payload);
              if (content) {
                setMessages((prev) => {
                  const copy = [...prev];
                  const last = copy[copy.length - 1];
                  copy[copy.length - 1] = { ...last, content: last.content + content };
                  return copy;
                });
              }
            } catch {}
          }
        }

        if (!open) setUnread(true);
      } catch {
        setMessages((prev) => {
          const copy = [...prev];
          copy[copy.length - 1] = {
            ...copy[copy.length - 1],
            content:
              "Sorry, something went wrong. Please try again or visit our /contact page.",
          };
          return copy;
        });
      } finally {
        setLoading(false);
      }
    },
    [messages, loading, open]
  );

  return (
    <>
      {/* ── CSS keyframes ─────────────────────────────────────────────────── */}
      <style>{`
        @keyframes chatbotBounce {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.5; }
          40% { transform: translateY(-6px); opacity: 1; }
        }
        @keyframes chatbotFadeSlide {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes chatbotSlideUp {
          from { opacity: 0; transform: translateY(20px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes chatbotPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(58,123,213,0.45), 0 8px 24px rgba(46,133,250,0.35); }
          50%       { box-shadow: 0 0 0 8px rgba(58,123,213,0), 0 8px 32px rgba(46,133,250,0.5); }
        }
        @keyframes chatbotBadgePop {
          0%   { transform: scale(0); }
          70%  { transform: scale(1.2); }
          100% { transform: scale(1); }
        }
        .chatbot-scrollbar::-webkit-scrollbar { width: 4px; }
        .chatbot-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .chatbot-scrollbar::-webkit-scrollbar-thumb { background: #3E3E3E; border-radius: 4px; }
        .chatbot-chip:hover { border-color: #3A7BD5 !important; background: rgba(58,123,213,0.12) !important; color: #fff !important; }
        .chatbot-send:hover:not(:disabled) { background: #2E85FA !important; }
        .chatbot-send:disabled { opacity: 0.4; cursor: not-allowed; }
      `}</style>

      {/* ── Floating Toggle Button ─────────────────────────────────────────── */}
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close assistant" : "Open AURAS Pay assistant"}
        style={{
          position: "fixed",
          bottom: 28,
          right: 28,
          zIndex: 9999,
          width: 56,
          height: 56,
          borderRadius: "50%",
          background: open
            ? "#1B212A"
            : "linear-gradient(135deg, #3A7BD5 0%, #2E85FA 100%)",
          border: open ? "1.5px solid #3E3E3E" : "none",
          color: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          animation: open ? "none" : "chatbotPulse 2.5s ease-in-out infinite",
          transition: "background 0.3s, border 0.3s, transform 0.2s",
        }}
        onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.transform = "scale(1.08)"; }}
        onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.transform = "scale(1)"; }}
      >
        {/* Unread badge */}
        {unread && !open && (
          <span
            style={{
              position: "absolute",
              top: 2,
              right: 2,
              width: 12,
              height: 12,
              borderRadius: "50%",
              background: "#70DB80",
              border: "2px solid #111721",
              animation: "chatbotBadgePop 0.3s ease-out both",
            }}
          />
        )}

        {/* Icon swap */}
        <span
          style={{
            position: "absolute",
            transition: "opacity 0.2s, transform 0.2s",
            opacity: open ? 1 : 0,
            transform: open ? "rotate(0deg)" : "rotate(-90deg)",
          }}
        >
          {/* Close X */}
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </span>
        <span
          style={{
            position: "absolute",
            transition: "opacity 0.2s, transform 0.2s",
            opacity: open ? 0 : 1,
            transform: open ? "rotate(90deg)" : "rotate(0deg)",
          }}
        >
          {/* Chat bubble icon */}
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            <path d="M8 10h8M8 13.5h5" strokeOpacity="0.7" />
          </svg>
        </span>
      </button>

      {/* ── Chat Window ───────────────────────────────────────────────────── */}
      {open && (
        <div
          style={{
            position: "fixed",
            bottom: 96,
            right: 28,
            zIndex: 9998,
            width: 380,
            maxWidth: "calc(100vw - 32px)",
            height: 540,
            maxHeight: "calc(100dvh - 120px)",
            display: "flex",
            flexDirection: "column",
            background: "#111721",
            border: "1px solid #3E3E3E",
            borderRadius: 20,
            overflow: "hidden",
            boxShadow: "0 24px 60px rgba(0,0,0,0.6), 0 0 0 1px rgba(58,123,213,0.1)",
            animation: "chatbotSlideUp 0.3s cubic-bezier(0.34,1.56,0.64,1) both",
            fontFamily: "var(--font-primary, 'Rethink Sans', sans-serif)",
          }}
        >
          {/* Ambient glow inside window */}
          <div style={{
            position: "absolute",
            top: -60,
            left: "30%",
            width: 200,
            height: 80,
            background: "rgba(58,123,213,0.08)",
            filter: "blur(40px)",
            borderRadius: "50%",
            pointerEvents: "none",
            zIndex: 0,
          }} />

          {/* ── Header ────────────────────────────────────────────────────── */}
          <div
            style={{
              background: "#1B212A",
              borderBottom: "1px solid #3E3E3E",
              padding: "14px 16px",
              display: "flex",
              alignItems: "center",
              gap: 12,
              flexShrink: 0,
              position: "relative",
              zIndex: 1,
            }}
          >
            {/* Avatar */}
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: "50%",
                background: "linear-gradient(135deg, #1B212A 0%, #111721 100%)",
                border: "1.5px solid #3E3E3E",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                position: "relative",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/brands/auraspaylogo.png"
                alt="AURAS Pay"
                width={22}
                height={22}
                style={{ objectFit: "contain" }}
              />
              {/* Online dot */}
              <span style={{
                position: "absolute",
                bottom: 0,
                right: 0,
                width: 10,
                height: 10,
                borderRadius: "50%",
                background: "#70DB80",
                border: "2px solid #1B212A",
              }} />
            </div>

            {/* Title */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ color: "#fff", fontWeight: 600, fontSize: 14, margin: 0, letterSpacing: "-0.01em" }}>
                AURAS Pay Assistant
              </p>
              <p style={{ color: "#70DB80", fontSize: 11, margin: 0, display: "flex", alignItems: "center", gap: 4 }}>
                <span style={{ display: "inline-block", width: 6, height: 6, borderRadius: "50%", background: "#70DB80" }} />
                Online · AI-powered
              </p>
            </div>

            {/* Powered badge */}
            <div style={{
              background: "#111721",
              border: "1px solid #3E3E3E",
              borderRadius: 8,
              padding: "3px 8px",
              display: "flex",
              alignItems: "center",
              gap: 4,
              flexShrink: 0,
            }}>
              <span style={{ fontSize: 10, color: "#AAAAAA", letterSpacing: "0.02em" }}>AI</span>
              <span style={{ fontSize: 10, color: "#3A7BD5", letterSpacing: "0.02em", fontWeight: 600 }}>GPT</span>
            </div>

            {/* Close */}
            <button
              onClick={() => setOpen(false)}
              style={{ color: "#AAAAAA", background: "none", border: "none", cursor: "pointer", padding: 4, display: "flex", borderRadius: 6, transition: "color 0.15s" }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "#fff"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "#AAAAAA"; }}
              aria-label="Close"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* ── Messages ──────────────────────────────────────────────────── */}
          <div
            className="chatbot-scrollbar"
            style={{
              flex: 1,
              overflowY: "auto",
              padding: "16px 14px",
              display: "flex",
              flexDirection: "column",
              gap: 12,
              position: "relative",
              zIndex: 1,
            }}
          >
            {messages.map((msg) => (
              <MessageBubble key={msg.id} msg={msg} />
            ))}

            {/* Suggested questions */}
            {showSuggested && messages.length === 1 && (
              <div style={{ animation: "chatbotFadeSlide 0.4s ease-out 0.3s both" }}>
                <p style={{ fontSize: 11, color: "#AAAAAA", textAlign: "center", margin: "4px 0 10px", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                  Suggested
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
                  {SUGGESTED.map((q) => (
                    <button
                      key={q}
                      className="chatbot-chip"
                      onClick={() => sendMessage(q)}
                      style={{
                        background: "#1B212A",
                        border: "1px solid #3E3E3E",
                        borderRadius: 10,
                        padding: "7px 12px",
                        fontSize: 12,
                        color: "#AAAAAA",
                        cursor: "pointer",
                        transition: "border-color 0.2s, background 0.2s, color 0.2s",
                        letterSpacing: "0.01em",
                      }}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={bottomRef} style={{ height: 4 }} />
          </div>

          {/* ── Divider ───────────────────────────────────────────────────── */}
          <div style={{ height: 1, background: "#3E3E3E", flexShrink: 0 }} />

          {/* ── Input ─────────────────────────────────────────────────────── */}
          <div
            style={{
              padding: "12px 14px 14px",
              background: "#111721",
              flexShrink: 0,
              position: "relative",
              zIndex: 1,
            }}
          >
            <form
              onSubmit={(e) => { e.preventDefault(); sendMessage(input); }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                background: "#1B212A",
                border: "1px solid #3E3E3E",
                borderRadius: 14,
                padding: "8px 8px 8px 14px",
                transition: "border-color 0.2s",
              }}
              onFocus={(e) => { (e.currentTarget as HTMLFormElement).style.borderColor = "#3A7BD5"; }}
              onBlur={(e) => {
                const form = e.currentTarget as HTMLFormElement;
                if (!form.contains(e.relatedTarget as Node)) form.style.borderColor = "#3E3E3E";
              }}
            >
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask me anything..."
                disabled={loading}
                style={{
                  flex: 1,
                  background: "transparent",
                  border: "none",
                  outline: "none",
                  color: "#fff",
                  fontSize: 13.5,
                  fontFamily: "inherit",
                  letterSpacing: "0.01em",
                }}
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="chatbot-send"
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 9,
                  background: "#3A7BD5",
                  border: "none",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  flexShrink: 0,
                  transition: "background 0.2s",
                }}
                aria-label="Send"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 2 11 13M22 2 15 22l-4-9-9-4 20-7z" />
                </svg>
              </button>
            </form>

            {/* Footer branding */}
            <p style={{ textAlign: "center", fontSize: 10.5, color: "#AAAAAA", marginTop: 8, letterSpacing: "0.03em", opacity: 0.6 }}>
              Powered by{" "}
              <span style={{ color: "#3A7BD5", fontWeight: 600 }}>AURAS Pay AI</span>
              {" · "}
              <a href="/contact" style={{ color: "#AAAAAA", textDecoration: "none" }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = "#fff"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = "#AAAAAA"; }}
              >Contact Support</a>
            </p>
          </div>
        </div>
      )}
    </>
  );
}
