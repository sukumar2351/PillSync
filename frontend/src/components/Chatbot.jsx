import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, Send, Trash2, X, ChevronDown, Sparkles, AlertTriangle, ShieldCheck, User } from "lucide-react";
import { chatbotService } from "../services/api";

const Chatbot = ({ auth }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "model",
      content: `Hello! I am your **PillSync Medication Assistant**. How can I help you manage your health and prescriptions today?`
    }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const chatEndRef = useRef(null);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoading]);

  if (!auth?.token) return null;

  const role = auth.role;

  const patientQuestions = [
    "What medicines am I taking?",
    "When is my next dose?",
    "Which medicines are running low?",
    "What is my adherence streak?",
    "What should I do if I missed a dose?"
  ];

  const caregiverQuestions = [
    "Which patients are assigned to me?",
    "Which assigned patient has low stock?",
    "Show emergency info for my patient."
  ];

  const suggestions = role === "caregiver" ? caregiverQuestions : patientQuestions;

  const handleSend = async (textToSend) => {
    const msg = textToSend || input.trim();
    if (!msg) return;
    if (msg.length > 1000) {
      setError("Message cannot exceed 1000 characters.");
      return;
    }

    setError("");
    if (!textToSend) setInput("");

    // Append user message
    const userMsg = { role: "user", content: msg };
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      // Map frontend history schema to backend schema
      const historyPayload = messages.map((m) => ({
        role: m.role === "model" ? "model" : "user",
        content: m.content
      }));

      const res = await chatbotService.sendMessage(msg, historyPayload);
      
      setMessages((prev) => [
        ...prev,
        { role: "model", content: res.response || "No response received." }
      ]);
    } catch (err) {
      setError("Unable to connect to PillSync Medication Assistant. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        role: "model",
        content: `Conversation restarted. How can I assist you with your PillSync records now?`
      }
    ]);
    setError("");
  };

  // Helper to format simple markdown bold/bullet points
  const formatMessageContent = (text) => {
    if (!text) return "";
    
    // Safety check for dangerous keywords/phrases
    const isEmergency = /emergency|severe symptom|chest pain|difficulty breathing|er|emergency department/i.test(text);

    let html = text
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>") // Bold
      .replace(/\*(.*?)\*/g, "<em>$1</em>") // Italic
      .replace(/^\s*-\s+(.*?)$/gm, "<li>$1</li>"); // Bullet list item

    if (html.includes("<li>")) {
      html = `<ul style="margin: 0.5rem 0; padding-left: 1.25rem;">${html}</ul>`;
    }

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
        <span dangerouslySetInnerHTML={{ __html: html }} />
        {isEmergency && (
          <div
            style={{
              marginTop: "0.5rem",
              padding: "0.6rem 0.85rem",
              borderRadius: "10px",
              background: "rgba(239, 68, 68, 0.1)",
              borderLeft: "4px solid #EF4444",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              color: "#EF4444",
              fontSize: "0.78rem",
              fontWeight: 700
            }}
          >
            <AlertTriangle size={16} />
            <span>EMERGENCY WARNING: Please contact emergency services (112 / 911) immediately!</span>
          </div>
        )}
      </div>
    );
  };

  return (
    <div style={{ position: "fixed", bottom: "2rem", right: "2rem", zIndex: 9999, fontFamily: "inherit" }}>
      {/* Floating Toggle Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          style={{
            width: "60px",
            height: "60px",
            borderRadius: "50%",
            background: "linear-gradient(135deg, #00E5FF, #3B82F6)",
            color: "#050B18",
            border: "1px solid rgba(0,229,255,0.4)",
            cursor: "pointer",
            boxShadow: "0 10px 25px rgba(0,229,255,0.3)",
            display: "flex",
            alignItems: "center",
            justify: "center",
            transition: "transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.08) translateY(-2px)")}
          onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
          title="Open Medication Assistant"
        >
          <MessageSquare size={26} />
        </button>
      )}

      {/* Chat Window Panel */}
      {isOpen && (
        <div
          style={{
            width: "400px",
            height: "580px",
            borderRadius: "24px",
            background: "#0B1729",
            border: "1px solid rgba(0,229,255,0.2)",
            boxShadow: "0 20px 50px rgba(0,0,0,0.5), 0 0 30px rgba(0,229,255,0.05)",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            transition: "all 0.3s ease",
            animation: "fadeInUp 0.3s ease-out"
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: "1.25rem 1.5rem",
              background: "linear-gradient(135deg, #081426, #0F2038)",
              borderBottom: "1px solid rgba(0,229,255,0.1)",
              display: "flex",
              alignItems: "center",
              justify: "space-between"
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <div
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "10px",
                  background: "rgba(0,229,255,0.1)",
                  border: "1px solid rgba(0,229,255,0.3)",
                  color: "#00E5FF",
                  display: "flex",
                  alignItems: "center",
                  justify: "center"
                }}
              >
                <Sparkles size={18} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: "0.95rem", fontWeight: 800, color: "#F5FAFF" }}>
                  Medication Assistant
                </h3>
                <span style={{ fontSize: "0.72rem", color: "#7A8FA0", display: "block" }}>
                  PillSync Intelligent Chat
                </span>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <button
                onClick={handleClearChat}
                style={{
                  background: "none",
                  border: "none",
                  color: "#7A8FA0",
                  cursor: "pointer",
                  padding: "0.25rem",
                  transition: "all 0.2s ease"
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#EF4444")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "#7A8FA0")}
                title="Restart Chat"
              >
                <Trash2 size={16} />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                style={{
                  background: "none",
                  border: "none",
                  color: "#7A8FA0",
                  cursor: "pointer",
                  padding: "0.25rem",
                  transition: "all 0.2s ease"
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#F5FAFF")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "#7A8FA0")}
              >
                <ChevronDown size={18} />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div
            style={{
              flex: 1,
              padding: "1.25rem",
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
              gap: "1rem",
              background: "#050B18"
            }}
          >
            {messages.map((m, idx) => (
              <div
                key={idx}
                style={{
                  alignSelf: m.role === "user" ? "flex-end" : "flex-start",
                  maxWidth: "85%",
                  display: "flex",
                  gap: "0.75rem",
                  flexDirection: m.role === "user" ? "row-reverse" : "row"
                }}
              >
                {/* Avatar Icon */}
                <div
                  style={{
                    width: "28px",
                    height: "28px",
                    borderRadius: "50%",
                    background: m.role === "user" ? "#3B82F6" : "#081426",
                    border: m.role === "user" ? "none" : "1px solid rgba(0,229,255,0.3)",
                    color: m.role === "user" ? "#FFFFFF" : "#00E5FF",
                    display: "flex",
                    alignItems: "center",
                    justify: "center",
                    flexShrink: 0
                  }}
                >
                  {m.role === "user" ? <User size={14} /> : <ShieldCheck size={14} />}
                </div>

                <div
                  style={{
                    padding: "0.75rem 1rem",
                    borderRadius: m.role === "user" ? "18px 18px 2px 18px" : "18px 18px 18px 2px",
                    background: m.role === "user" ? "linear-gradient(135deg, #3B82F6, #1D4ED8)" : "#0B1729",
                    color: m.role === "user" ? "#FFFFFF" : "#C8DCF0",
                    fontSize: "0.85rem",
                    border: m.role === "user" ? "none" : "1px solid rgba(255,255,255,0.05)",
                    boxShadow: m.role === "user" ? "0 4px 10px rgba(59,130,246,0.3)" : "none",
                    lineHeight: "1.5"
                  }}
                >
                  {formatMessageContent(m.content)}
                </div>
              </div>
            ))}

            {isLoading && (
              <div style={{ alignSelf: "flex-start", display: "flex", alignItems: "center", gap: "0.75rem" }}>
                <div
                  style={{
                    width: "28px",
                    height: "28px",
                    borderRadius: "50%",
                    background: "#081426",
                    border: "1px solid rgba(0,229,255,0.3)",
                    color: "#00E5FF",
                    display: "flex",
                    alignItems: "center",
                    justify: "center"
                  }}
                >
                  <ShieldCheck size={14} />
                </div>
                <div
                  style={{
                    padding: "0.6rem 1rem",
                    borderRadius: "18px",
                    background: "#0B1729",
                    border: "1px solid rgba(255,255,255,0.05)"
                  }}
                >
                  <div style={{ display: "flex", gap: "4px" }}>
                    <span className="dot" style={{ width: "6px", height: "6px", background: "#00E5FF", borderRadius: "50%", animation: "bounce 1.4s infinite ease-in-out both" }} />
                    <span className="dot" style={{ width: "6px", height: "6px", background: "#00E5FF", borderRadius: "50%", animation: "bounce 1.4s infinite ease-in-out both 0.2s" }} />
                    <span className="dot" style={{ width: "6px", height: "6px", background: "#00E5FF", borderRadius: "50%", animation: "bounce 1.4s infinite ease-in-out both 0.4s" }} />
                  </div>
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Suggestions Layer */}
          {messages.length === 1 && !isLoading && (
            <div
              style={{
                padding: "1rem",
                background: "#081426",
                borderTop: "1px solid rgba(255,255,255,0.05)",
                display: "flex",
                flexDirection: "column",
                gap: "0.5rem"
              }}
            >
              <span style={{ fontSize: "0.74rem", color: "#7A8FA0", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Suggested Queries
              </span>
              <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                {suggestions.map((s, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(s)}
                    style={{
                      background: "rgba(0,229,255,0.05)",
                      border: "1px solid rgba(0,229,255,0.15)",
                      color: "#9FB3C8",
                      borderRadius: "12px",
                      padding: "0.4rem 0.8rem",
                      fontSize: "0.76rem",
                      cursor: "pointer",
                      fontWeight: 600,
                      transition: "all 0.2s ease"
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = "rgba(0,229,255,0.15)";
                      e.currentTarget.style.color = "#00E5FF";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = "rgba(0,229,255,0.05)";
                      e.currentTarget.style.color = "#9FB3C8";
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Footer Input Controls */}
          <div
            style={{
              padding: "1.25rem",
              background: "#0B1729",
              borderTop: "1px solid rgba(255,255,255,0.05)",
              display: "flex",
              flexDirection: "column",
              gap: "0.75rem"
            }}
          >
            {error && (
              <div style={{ color: "#EF4444", fontSize: "0.76rem", display: "flex", alignItems: "center", gap: "0.35rem", fontWeight: 600 }}>
                <AlertTriangle size={14} />
                <span>{error}</span>
              </div>
            )}

            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Ask your Medication Assistant..."
                style={{
                  flex: 1,
                  background: "#081426",
                  border: "1px solid rgba(0,229,255,0.15)",
                  borderRadius: "14px",
                  padding: "0.75rem 1rem",
                  fontSize: "0.85rem",
                  color: "#F5FAFF",
                  outline: "none",
                  resize: "none",
                  height: "45px",
                  fontFamily: "inherit",
                  lineHeight: "1.4",
                  transition: "all 0.2s ease"
                }}
                onFocus={(e) => e.target.style.borderColor = "rgba(0,229,255,0.4)"}
                onBlur={(e) => e.target.style.borderColor = "rgba(0,229,255,0.15)"}
                maxLength={1000}
              />
              <button
                onClick={() => handleSend()}
                disabled={isLoading || !input.trim()}
                style={{
                  width: "45px",
                  height: "45px",
                  borderRadius: "14px",
                  background: "linear-gradient(135deg, #00E5FF, #3B82F6)",
                  color: "#050B18",
                  border: "none",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justify: "center",
                  transition: "opacity 0.2s ease",
                  opacity: isLoading || !input.trim() ? 0.5 : 1
                }}
              >
                <Send size={18} style={{ transform: "translateX(-2px)" }} />
              </button>
            </div>
            
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.7rem", color: "#526070", fontWeight: 600 }}>
              <span>Strict user context protection active</span>
              <span>{input.length}/1000</span>
            </div>
          </div>
        </div>
      )}

      {/* Global CSS keyframes for bounce typing indicator */}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
      ` }} />
    </div>
  );
};

export default Chatbot;
