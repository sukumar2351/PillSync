import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../services/api";
import { Bell, Check, Trash2, Filter, AlertTriangle, MessageSquare, Info, ShieldAlert } from "lucide-react";

const NotificationCenter = ({ auth }) => {
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState("all"); // 'all' | 'unread' | 'reminder' | 'system'
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setIsLoading(true);
      const res = await api.get("/notifications/");
      setNotifications(res.data || []);
    } catch (err) {
      setError("Failed to fetch notifications.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.post("/notifications/mark-read", {});
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/notifications/${id}`);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = notifications.filter((n) => {
    if (filter === "unread") return !n.is_read;
    if (filter === "reminder") return n.type === "reminder" || n.type === "sms";
    if (filter === "system") return n.type === "system";
    return true;
  });

  return (
    <>
      <div style={{ maxWidth: "1200px", margin: "0 auto", paddingBottom: "4rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        
        {error && (
          <div className="alert alert-danger stagger-1" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span>{error}</span>
            <button onClick={() => setError("")} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", padding: "2px" }}>✕</button>
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════
            HEADER SECTION
        ═══════════════════════════════════════════════════════ */}
        <div className="stagger-1" style={{
          background: "linear-gradient(135deg, #0a1628 0%, #170f2b 50%, #0a1a35 100%)",
          border: "1px solid rgba(0,229,255,0.18)",
          borderRadius: "16px",
          padding: "1.75rem 2rem",
          position: "relative",
          overflow: "hidden",
          boxShadow: "0 0 30px rgba(0,229,255,0.06)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1.25rem"
        }}>
          <div style={{ position: "absolute", top: -60, right: -40, width: 200, height: 200, borderRadius: "50%", background: "radial-gradient(circle, rgba(139,92,246,0.08) 0%, transparent 70%)", pointerEvents: "none" }} />
          <div style={{ position: "absolute", bottom: -50, left: "30%", width: 160, height: 160, borderRadius: "50%", background: "radial-gradient(circle, rgba(59,130,246,0.06) 0%, transparent 70%)", pointerEvents: "none" }} />

          <div style={{ display: "flex", alignItems: "center", gap: "1.25rem", position: "relative", zIndex: 1 }}>
            <div style={{ width: "52px", height: "52px", borderRadius: "14px", background: "rgba(0, 229, 255, 0.15)", display: "flex", alignItems: "center", justifyContent: "center", color: "#00E5FF", border: "1px solid rgba(0,229,255,0.3)" }}>
              <Bell size={28} />
            </div>
            <div>
              <h1 style={{ margin: 0, fontSize: "1.5rem", fontWeight: 800, color: "#F5FAFF", letterSpacing: "-0.03em" }}>
                Notification History & Alerts
              </h1>
              <p style={{ margin: "0.25rem 0 0", color: "#7A8FA0", fontSize: "0.9rem" }}>
                Real-time medicine reminders, system logs & refill warnings.
              </p>
            </div>
          </div>

          <button onClick={handleMarkAllRead} style={{ position: "relative", zIndex: 1, background: "rgba(0,229,255,0.1)", color: "#00E5FF", border: "1px solid rgba(0,229,255,0.2)", padding: "0.6rem 1.2rem", borderRadius: "10px", fontWeight: 700, fontSize: "0.85rem", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.5rem", transition: "all 0.2s ease" }}>
            <Check size={16} /> Mark All as Read
          </button>
        </div>

        {/* ═══════════════════════════════════════════════════════
            FILTERS
        ═══════════════════════════════════════════════════════ */}
        <div className="stagger-2" style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          {[
            { id: "all", label: "All Notifications" },
            { id: "unread", label: "Unread" },
            { id: "reminder", label: "Reminders & Alerts" },
            { id: "system", label: "System Notices" }
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              style={{
                padding: "0.5rem 1.25rem",
                borderRadius: "99px",
                border: "1px solid rgba(0,229,255,0.15)",
                fontSize: "0.82rem",
                fontWeight: 700,
                cursor: "pointer",
                background: filter === f.id ? "linear-gradient(135deg, #00E5FF, #3B82F6)" : "#081426",
                color: filter === f.id ? "#050B18" : "#9FB3C8",
                transition: "all 0.2s ease",
                boxShadow: filter === f.id ? "0 0 15px rgba(0,229,255,0.3)" : "none"
              }}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* ═══════════════════════════════════════════════════════
            NOTIFICATIONS LIST
        ═══════════════════════════════════════════════════════ */}
        <div className="stagger-3" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {isLoading && (
            [...Array(3)].map((_, i) => <div key={i} className="skeleton" style={{ height: "90px", borderRadius: "16px", background: "#0B1729", border: "1px solid rgba(255,255,255,0.05)" }} />)
          )}

          {!isLoading && filtered.length === 0 && (
            <div style={{ padding: "4rem 2rem", textAlign: "center", color: "#526070", background: "#0B1729", borderRadius: "20px", border: "1px dashed rgba(255,255,255,0.1)" }}>
              <Bell size={48} color="#3B82F6" style={{ marginBottom: "1rem", opacity: 0.5 }} />
              <h4 style={{ margin: "0 0 0.5rem", color: "#F5FAFF", fontSize: "1.2rem" }}>No Notifications Found</h4>
              <p style={{ margin: 0, fontSize: "0.95rem" }}>You are all caught up!</p>
            </div>
          )}

          {!isLoading && filtered.map((n) => (
            <div
              key={n.id}
              style={{
                padding: "1.25rem 1.75rem",
                borderRadius: "16px",
                background: n.is_read ? "#0B1729" : "linear-gradient(90deg, rgba(0,229,255,0.03) 0%, #0B1729 100%)",
                border: "1px solid",
                borderColor: n.is_read ? "rgba(255,255,255,0.05)" : "rgba(0,229,255,0.25)",
                borderLeft: `4px solid ${n.is_read ? "rgba(255,255,255,0.1)" : "#00E5FF"}`,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "1.25rem",
                boxShadow: n.is_read ? "none" : "0 5px 20px rgba(0,229,255,0.05)",
                transition: "all 0.2s ease"
              }}
            >
              <div style={{ display: "flex", alignItems: "flex-start", gap: "1.25rem" }}>
                <div style={{ width: "42px", height: "42px", borderRadius: "12px", background: n.type === "reminder" ? "rgba(34,197,94,0.1)" : n.type === "system" ? "rgba(139,92,246,0.1)" : "rgba(59,130,246,0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: n.type === "reminder" ? "#22C55E" : n.type === "system" ? "#8B5CF6" : "#3B82F6", flexShrink: 0, border: `1px solid ${n.type === "reminder" ? "rgba(34,197,94,0.2)" : n.type === "system" ? "rgba(139,92,246,0.2)" : "rgba(59,130,246,0.2)"}` }}>
                  <MessageSquare size={20} />
                </div>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.35rem" }}>
                    <strong style={{ fontSize: "1.05rem", color: n.is_read ? "#C8DCF0" : "#F5FAFF" }}>{n.title}</strong>
                    {!n.is_read && <span style={{ padding: "2px 6px", borderRadius: "6px", background: "rgba(0,229,255,0.15)", color: "#00E5FF", fontSize: "0.6rem", fontWeight: 800, letterSpacing: "0.05em", border: "1px solid rgba(0,229,255,0.3)" }}>NEW</span>}
                  </div>
                  <p style={{ margin: "0 0 0.5rem", fontSize: "0.85rem", color: "#9FB3C8", lineHeight: 1.5 }}>{n.message}</p>
                  <span style={{ fontSize: "0.75rem", color: "#526070", fontWeight: 600 }}>
                    {new Date(n.created_at).toLocaleString()}
                  </span>
                </div>
              </div>

              <button
                onClick={() => handleDelete(n.id)}
                style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", color: "#EF4444", cursor: "pointer", width: "40px", height: "40px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "all 0.2s ease" }}
                title="Delete Notification"
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default NotificationCenter;
