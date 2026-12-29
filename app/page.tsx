"use client";

import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";

type ChatMessage = { role: "user" | "assistant"; content: string };

const starters = [
  "What can you help me with?",
  "Summarize the documents I have provided.",
  "Help me plan my next task.",
];

export default function Home() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(text: string) {
    const message = text.trim();
    if (!message || loading) return;

    setError("");
    setInput("");
    setMessages((current) => [...current, { role: "user", content: message }]);
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, conversationId }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "The agent request failed.");

      setConversationId(data.conversationId);
      setMessages((current) => [
        ...current,
        { role: "assistant", content: data.reply || "The agent returned an empty response." },
      ]);
    } catch (err) {
      const messageText = err instanceof Error ? err.message : "Something went wrong.";
      setError(messageText);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(input);
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage(input);
    }
  }

  function newChat() {
    setMessages([]);
    setConversationId(null);
    setInput("");
    setError("");
    inputRef.current?.focus();
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">i</div>
          <div><strong>Ivory</strong><span>AGENT WORKSPACE</span></div>
        </div>
        <button className="new-chat" onClick={newChat}><span>＋</span> New conversation</button>
        <div className="side-label">YOUR ASSISTANT</div>
        <div className="agent-card">
          <div className="agent-avatar">I</div>
          <div><strong>Ivory Agent</strong><span><i className="online-dot" /> Azure AI Foundry</span></div>
        </div>
        <div className="sidebar-bottom">
          <div className="secure-note"><span>⌑</span><p>Secure connection<br /><small>Credentials stay on the server</small></p></div>
          <span className="version">POWERED BY AZURE AI</span>
        </div>
      </aside>

      <section className="main-panel">
        <header className="topbar">
          <div className="mobile-brand"><div className="brand-mark">i</div><strong>Ivory Agent</strong></div>
          <div className="connection"><i className="online-dot" /> Agent connected through server API</div>
          <button className="top-new-chat" onClick={newChat}>＋ <span>New chat</span></button>
        </header>

        <div className="chat-area">
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="welcome-icon">✳</div>
              <div className="eyebrow">YOUR AI ASSISTANT</div>
              <h1>How can I help<br /><em>you today?</em></h1>
              <p>Start a conversation with Ivory. Ask a question, explore an idea, or get help with a task.</p>
              <div className="suggestions">
                {starters.map((starter) => (
                  <button key={starter} onClick={() => void sendMessage(starter)}>
                    <span>↗</span>{starter}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="messages">
              {messages.map((message, index) => (
                <div className={`message-row ${message.role}`} key={`${index}-${message.role}`}>
                  {message.role === "assistant" && <div className="message-avatar">i</div>}
                  <div className="message-content">
                    <div className="message-author">{message.role === "user" ? "You" : "Ivory"}</div>
                    <div className="message-bubble">{message.content}</div>
                  </div>
                  {message.role === "user" && <div className="user-avatar">Y</div>}
                </div>
              ))}
              {loading && (
                <div className="message-row assistant">
                  <div className="message-avatar">i</div>
                  <div className="message-content"><div className="message-author">Ivory</div>
                    <div className="message-bubble typing"><span /><span /><span /></div>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        <div className="composer-wrap">
          {error && <div className="error-banner" role="alert">{error}</div>}
          <form className="composer" onSubmit={onSubmit}>
            <textarea
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Message Ivory..."
              rows={1}
              maxLength={12000}
              disabled={loading}
            />
            <div className="composer-footer">
              <span>Enter to send · Shift + Enter for a new line</span>
              <button className="send-button" type="submit" disabled={!input.trim() || loading} aria-label="Send message">
                {loading ? <span className="send-spinner" /> : "↑"}
              </button>
            </div>
          </form>
          <p className="disclaimer">Ivory can make mistakes. Verify important information.</p>
        </div>
      </section>
    </main>
  );
}
