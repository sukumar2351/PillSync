import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate, Outlet, Navigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, User, Bell, LogOut, Activity, Users, Pill,
  ShieldAlert, Settings, ChevronRight, BarChart2, Sparkles,
  Moon, Sun, Menu, X, Calendar, ScanLine, FileText, Home, ChevronDown,
  ClipboardList, HeartPulse
} from "lucide-react";
import { authService } from "../services/api";
import Chatbot from "./Chatbot";

/* ── Role-based navigation config ─────────────────────── */
const getNavigationLinks = (role) => {
  switch (role) {
    case "patient":
      return [
        {
          group: "Main",
          items: [
            { path: "/patient-dashboard", label: "Dashboard",            icon: LayoutDashboard },
            { path: "/medicines",         label: "Medicines & Schedule", icon: Pill },
          ]
        },
        {
          group: "Tools",
          items: [
            { path: "/reports",                label: "Reports",          icon: BarChart2 },
            { path: "/ocr-history",            label: "Prescriptions",    icon: ScanLine },
            { path: "/emergency-card",         label: "Emergency Card",   icon: ShieldAlert },
            { path: "/notifications-settings", label: "Notifications",    icon: Bell },
            { path: "/profile",                label: "Profile",          icon: User },
          ]
        }
      ];
    case "caregiver":
      return [
        {
          group: "Main",
          items: [
            { path: "/caregiver-dashboard",            label: "Dashboard",    icon: LayoutDashboard },
            { path: "/caregiver-dashboard#patients",   label: "My Patients",  icon: Users },
          ]
        },
        {
          group: "Tools",
          items: [
            { path: "/reports",                label: "Reports",        icon: BarChart2 },
            { path: "/emergency-card",         label: "Emergency Card", icon: ShieldAlert },
            { path: "/profile",                label: "Profile",        icon: User },
          ]
        }
      ];
    case "admin":
      return [
        {
          group: "Main",
          items: [
            { path: "/admin-dashboard", label: "Dashboard",  icon: LayoutDashboard },
            { path: "/reports",         label: "Analytics",  icon: BarChart2 },
          ]
        },
        {
          group: "Account",
          items: [
            { path: "/profile", label: "Profile", icon: User },
          ]
        }
      ];
    default:
      return [];
  }
};

const getPageTitle = (pathname) => {
  if (pathname.includes("patient-dashboard"))  return "Patient Dashboard";
  if (pathname.includes("caregiver-dashboard")) return "Caregiver Dashboard";
  if (pathname.includes("admin-dashboard"))    return "Admin Dashboard";
  if (pathname.includes("reports"))            return "Reports & Analytics";
  if (pathname.includes("emergency-card"))     return "Emergency Card";
  if (pathname.includes("ocr-history"))        return "Prescription OCR";
  if (pathname.includes("profile"))            return "My Profile";
  if (pathname.includes("notifications-settings")) return "Notification Settings";
  if (pathname.includes("notifications-center"))   return "Notifications";
  return "PillSync";
};

const getRoleLabel = (role) => {
  if (role === "patient")   return "Patient";
  if (role === "caregiver") return "Caregiver";
  if (role === "admin")     return "Admin";
  return "User";
};

const getRoleBadgeColor = (role) => {
  if (role === "patient")   return { background: "rgba(0,229,255,0.12)",  color: "#00E5FF", border: "1px solid rgba(0,229,255,0.25)" };
  if (role === "caregiver") return { background: "rgba(20,184,166,0.12)", color: "#14B8A6", border: "1px solid rgba(20,184,166,0.25)" };
  if (role === "admin")     return { background: "rgba(139,92,246,0.12)", color: "#8B5CF6", border: "1px solid rgba(139,92,246,0.25)" };
  return {};
};

/* ── Sidebar nav item ──────────────────────────────────── */
const NavItem = ({ item, isActive, collapsed, onClick }) => {
  const IconComponent = item.icon;
  return (
    <Link
      to={item.path}
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        gap: collapsed ? 0 : "0.75rem",
        padding: collapsed ? "0.75rem" : "0.7rem 0.875rem",
        borderRadius: "10px",
        textDecoration: "none",
        position: "relative",
        overflow: "hidden",
        justifyContent: collapsed ? "center" : "flex-start",
        transition: "all 0.18s cubic-bezier(0.4,0,0.2,1)",
        background: isActive
          ? "linear-gradient(135deg, rgba(0,229,255,0.1), rgba(59,130,246,0.08))"
          : "transparent",
        border: isActive
          ? "1px solid rgba(0,229,255,0.2)"
          : "1px solid transparent",
        boxShadow: isActive ? "0 0 12px rgba(0,229,255,0.08)" : "none",
        marginBottom: "2px",
      }}
      onMouseEnter={(e) => {
        if (!isActive) {
          e.currentTarget.style.background = "rgba(0,229,255,0.05)";
          e.currentTarget.style.borderColor = "rgba(0,229,255,0.1)";
        }
      }}
      onMouseLeave={(e) => {
        if (!isActive) {
          e.currentTarget.style.background = "transparent";
          e.currentTarget.style.borderColor = "transparent";
        }
      }}
    >
      {/* Active left indicator */}
      {isActive && (
        <span style={{
          position: "absolute",
          left: 0, top: "20%", bottom: "20%",
          width: "3px",
          borderRadius: "0 3px 3px 0",
          background: "linear-gradient(180deg, #00E5FF, #3B82F6)",
          boxShadow: "0 0 8px rgba(0,229,255,0.5)",
        }} />
      )}

      {/* Icon */}
      <span style={{
        color: isActive ? "#00E5FF" : "#526070",
        display: "flex", alignItems: "center",
        flexShrink: 0,
        filter: isActive ? "drop-shadow(0 0 4px rgba(0,229,255,0.4))" : "none",
        transition: "all 0.18s ease",
        paddingLeft: collapsed ? 0 : "4px",
      }}>
        <IconComponent size={18} strokeWidth={isActive ? 2.5 : 1.8} />
      </span>

      {/* Label */}
      {!collapsed && (
        <span style={{
          fontSize: "0.85rem",
          fontWeight: isActive ? 700 : 500,
          color: isActive ? "#E8F4FF" : "#7A8FA0",
          transition: "color 0.18s ease",
          letterSpacing: "-0.01em",
          whiteSpace: "nowrap",
        }}>
          {item.label}
        </span>
      )}
    </Link>
  );
};

/* ── Sidebar group label ──────────────────────────────── */
const GroupLabel = ({ label, collapsed }) => {
  if (collapsed) {
    return (
      <div style={{
        height: "1px",
        background: "rgba(0,229,255,0.1)",
        margin: "0.75rem 0.5rem",
      }} />
    );
  }
  return (
    <div style={{
      fontSize: "0.65rem",
      fontWeight: 700,
      color: "#2D4A60",
      textTransform: "uppercase",
      letterSpacing: "0.12em",
      padding: "0.6rem 0.875rem 0.35rem",
      userSelect: "none",
    }}>
      {label}
    </div>
  );
};

/* ── Main AppLayout Component ─────────────────────────── */
const AppLayout = ({ auth, setAuth, darkMode, setDarkMode }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() =>
    localStorage.getItem("sidebar-collapsed") === "true"
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadNotifs, setUnreadNotifs] = useState(0);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    localStorage.setItem("sidebar-collapsed", sidebarCollapsed);
  }, [sidebarCollapsed]);

  useEffect(() => {
    const h = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target))
        setProfileOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  useEffect(() => {
    const fetch_count = async () => {
      try {
        if (!auth?.token) return;
        const r = await fetch("http://localhost:8000/api/notifications/unread-count", {
          headers: { Authorization: `Bearer ${auth.token}` },
        });
        if (r.ok) {
          const d = await r.json();
          setUnreadNotifs(d.unread_count || 0);
        }
      } catch (_) {}
    };
    fetch_count();
    const iv = setInterval(fetch_count, 15000);
    return () => clearInterval(iv);
  }, [auth]);

  useEffect(() => {
    if (location.hash) {
      const el = document.getElementById(location.hash.substring(1));
      if (el) setTimeout(() => el.scrollIntoView({ behavior: "smooth" }), 200);
    }
    setMobileOpen(false);
  }, [location]);

  if (!auth?.token) return <Navigate to="/login" replace />;

  const handleLogout = () => {
    authService.logout();
    setAuth(null);
    navigate("/login");
  };

  const navGroups   = getNavigationLinks(auth.role);
  const pageTitle   = getPageTitle(location.pathname);
  const sidebarW    = sidebarCollapsed ? 72 : 240;
  const roleBadge   = getRoleBadgeColor(auth.role);
  const initials    = (auth.email || "U").charAt(0).toUpperCase();

  const isNavActive = (path) => {
    const basePath = path.split("#")[0];
    return location.pathname === basePath || location.pathname.startsWith(basePath + "/");
  };

  /* ── SIDEBAR JSX ──────────────────────────────────────── */
  const SidebarContent = () => (
    <div style={{
      display: "flex",
      flexDirection: "column",
      height: "100%",
      padding: sidebarCollapsed ? "0 0.5rem" : "0 0.875rem",
    }}>

      {/* Brand logo */}
      <div style={{
        display: "flex",
        alignItems: "center",
        gap: sidebarCollapsed ? 0 : "0.75rem",
        padding: sidebarCollapsed ? "1.5rem 0" : "1.5rem 0.25rem 1.25rem",
        justifyContent: sidebarCollapsed ? "center" : "flex-start",
        borderBottom: "1px solid rgba(0,229,255,0.1)",
        marginBottom: "0.75rem",
      }}>
        <div style={{
          width: 34, height: 34,
          borderRadius: 10,
          background: "linear-gradient(135deg, #1e40af, #00E5FF)",
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: "0 0 12px rgba(0,229,255,0.3)",
          flexShrink: 0,
        }}>
          <Activity size={17} color="#fff" strokeWidth={2.5} />
        </div>
        {!sidebarCollapsed && (
          <span style={{
            fontSize: "1.15rem",
            fontWeight: 800,
            color: "#F5FAFF",
            letterSpacing: "-0.03em",
          }}>
            Pill<span style={{ color: "#00E5FF" }}>Sync</span>
          </span>
        )}
      </div>

      {/* Navigation groups */}
      <nav style={{ flex: 1, overflowY: "auto", overflowX: "hidden" }}>
        {navGroups.map((group, gi) => (
          <div key={gi} style={{ marginBottom: "0.25rem" }}>
            <GroupLabel label={group.group} collapsed={sidebarCollapsed} />
            {group.items.map((item) => (
              <NavItem
                key={item.path}
                item={item}
                isActive={isNavActive(item.path)}
                collapsed={sidebarCollapsed}
                onClick={() => setMobileOpen(false)}
              />
            ))}
          </div>
        ))}
      </nav>

      {/* Bottom: user info + theme toggle + collapse */}
      <div style={{
        borderTop: "1px solid rgba(0,229,255,0.1)",
        paddingTop: "0.875rem",
        marginTop: "0.5rem",
        display: "flex",
        flexDirection: "column",
        gap: "0.5rem",
      }}>

        {/* Theme toggle */}
        <button
          onClick={() => {
            const next = !darkMode;
            setDarkMode(next);
            document.documentElement.setAttribute("data-theme", next ? "dark" : "light");
            localStorage.setItem("pillsync-theme", next ? "dark" : "light");
          }}
          style={{
            display: "flex",
            alignItems: "center",
            gap: sidebarCollapsed ? 0 : "0.75rem",
            padding: sidebarCollapsed ? "0.65rem" : "0.65rem 0.875rem",
            borderRadius: "10px",
            background: "transparent",
            border: "1px solid transparent",
            cursor: "pointer",
            width: "100%",
            justifyContent: sidebarCollapsed ? "center" : "flex-start",
            color: "#526070",
            fontFamily: "inherit",
            transition: "all 0.18s ease",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "rgba(0,229,255,0.05)";
            e.currentTarget.style.borderColor = "rgba(0,229,255,0.1)";
            e.currentTarget.style.color = "#00E5FF";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.borderColor = "transparent";
            e.currentTarget.style.color = "#526070";
          }}
          title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          {darkMode
            ? <Sun size={17} strokeWidth={1.8} />
            : <Moon size={17} strokeWidth={1.8} />
          }
          {!sidebarCollapsed && (
            <span style={{ fontSize: "0.82rem", fontWeight: 500, letterSpacing: "-0.01em" }}>
              {darkMode ? "Light Mode" : "Dark Mode"}
            </span>
          )}
        </button>

        {/* User profile */}
        {!sidebarCollapsed ? (
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "0.7rem",
            padding: "0.75rem",
            borderRadius: "10px",
            background: "rgba(0,229,255,0.04)",
            border: "1px solid rgba(0,229,255,0.1)",
          }}>
            <div style={{
              width: 34, height: 34, borderRadius: "50%",
              background: "linear-gradient(135deg, #1e3a8a, #00E5FF)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontWeight: 800, color: "#fff", fontSize: "0.85rem",
              flexShrink: 0,
            }}>
              {initials}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                fontSize: "0.78rem",
                fontWeight: 700,
                color: "#C8DCF0",
                overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
              }}>
                {auth.email?.split("@")[0] || "User"}
              </div>
              <div style={{
                fontSize: "0.65rem",
                color: "#00E5FF",
                fontWeight: 600,
                letterSpacing: "0.05em",
                textTransform: "uppercase",
              }}>
                {getRoleLabel(auth.role)}
              </div>
            </div>
            <button
              onClick={handleLogout}
              title="Sign Out"
              style={{
                background: "none", border: "none", cursor: "pointer",
                color: "#526070", display: "flex", alignItems: "center",
                padding: "4px", borderRadius: "6px",
                transition: "color 0.15s ease",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.color = "#EF4444"; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = "#526070"; }}
            >
              <LogOut size={15} strokeWidth={1.8} />
            </button>
          </div>
        ) : (
          <button
            onClick={handleLogout}
            title="Sign Out"
            style={{
              display: "flex", alignItems: "center", justifyContent: "center",
              padding: "0.65rem",
              borderRadius: "10px",
              background: "transparent",
              border: "1px solid transparent",
              cursor: "pointer",
              color: "#526070",
              width: "100%",
              transition: "all 0.18s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(239,68,68,0.08)";
              e.currentTarget.style.borderColor = "rgba(239,68,68,0.2)";
              e.currentTarget.style.color = "#EF4444";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.borderColor = "transparent";
              e.currentTarget.style.color = "#526070";
            }}
          >
            <LogOut size={17} strokeWidth={1.8} />
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--bg-base)" }}>

      {/* ── Desktop Sidebar ───────────────────────────── */}
      <aside
        style={{
          width: sidebarW,
          minWidth: sidebarW,
          height: "100vh",
          position: "sticky",
          top: 0,
          background: "#081426",
          borderRight: "1px solid rgba(0,229,255,0.1)",
          display: "flex",
          flexDirection: "column",
          transition: "width 0.22s cubic-bezier(0.4,0,0.2,1), min-width 0.22s cubic-bezier(0.4,0,0.2,1)",
          zIndex: 50,
          overflowY: "auto",
          overflowX: "hidden",
          boxShadow: "4px 0 24px rgba(0,0,0,0.4)",
        }}
        className="ps-sidebar"
      >
        <SidebarContent />

        {/* Collapse toggle button */}
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          style={{
            position: "absolute",
            top: "50%",
            right: -13,
            transform: "translateY(-50%)",
            width: 26, height: 26,
            borderRadius: "50%",
            background: "#081426",
            border: "1px solid rgba(0,229,255,0.25)",
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer",
            color: "#00E5FF",
            boxShadow: "0 0 10px rgba(0,229,255,0.15)",
            zIndex: 10,
            transition: "all 0.18s ease",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "rgba(0,229,255,0.12)";
            e.currentTarget.style.boxShadow = "0 0 14px rgba(0,229,255,0.3)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "#081426";
            e.currentTarget.style.boxShadow = "0 0 10px rgba(0,229,255,0.15)";
          }}
          aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={sidebarCollapsed ? "Expand" : "Collapse"}
        >
          <ChevronRight
            size={13}
            strokeWidth={2.5}
            style={{
              transform: sidebarCollapsed ? "rotate(0deg)" : "rotate(180deg)",
              transition: "transform 0.22s ease",
            }}
          />
        </button>
      </aside>

      {/* ── Mobile Sidebar Overlay ─────────────────────── */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
              style={{
                position: "fixed", inset: 0,
                background: "rgba(0,0,0,0.7)",
                backdropFilter: "blur(4px)",
                zIndex: 200,
              }}
            />
            <motion.aside
              initial={{ x: -260 }} animate={{ x: 0 }} exit={{ x: -260 }}
              transition={{ type: "spring", stiffness: 280, damping: 32 }}
              style={{
                position: "fixed",
                top: 0, left: 0, bottom: 0,
                width: 240,
                background: "#081426",
                borderRight: "1px solid rgba(0,229,255,0.12)",
                zIndex: 201,
                overflowY: "auto",
                padding: "0",
                boxShadow: "6px 0 32px rgba(0,0,0,0.6)",
              }}
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ── Main content area ─────────────────────────── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>

        {/* ── Top Header ────────────────────────────────── */}
        <header style={{
          height: 60,
          background: "#0A1930",
          borderBottom: "1px solid rgba(0,229,255,0.1)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 1.5rem",
          position: "sticky",
          top: 0,
          zIndex: 40,
          boxShadow: "0 2px 12px rgba(0,0,0,0.3)",
        }}>

          {/* Left: Mobile burger + page title */}
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="ps-mobile-burger"
              style={{
                background: "none", border: "none", cursor: "pointer",
                color: "#526070", display: "flex",
                padding: "6px", borderRadius: "8px",
                transition: "color 0.15s ease",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.color = "#00E5FF"; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = "#526070"; }}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div style={{
              fontSize: "0.9rem",
              fontWeight: 700,
              color: "#C8DCF0",
              letterSpacing: "-0.01em",
            }}>
              {pageTitle}
            </div>
          </div>

          {/* Right: Notifications + profile */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>

            {/* Notifications */}
            <button
              onClick={() => navigate("/notifications-center")}
              style={{
                background: "none",
                border: "1px solid rgba(0,229,255,0.12)",
                borderRadius: "8px",
                cursor: "pointer",
                color: "#526070",
                width: 34, height: 34,
                display: "flex", alignItems: "center", justifyContent: "center",
                position: "relative",
                transition: "all 0.15s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = "#00E5FF";
                e.currentTarget.style.borderColor = "rgba(0,229,255,0.3)";
                e.currentTarget.style.background = "rgba(0,229,255,0.07)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = "#526070";
                e.currentTarget.style.borderColor = "rgba(0,229,255,0.12)";
                e.currentTarget.style.background = "none";
              }}
              title="Notifications"
            >
              <Bell size={16} />
              {unreadNotifs > 0 && (
                <span style={{
                  position: "absolute",
                  top: 4, right: 4,
                  width: 7, height: 7,
                  borderRadius: "50%",
                  background: "#EF4444",
                  boxShadow: "0 0 6px rgba(239,68,68,0.7)",
                }} />
              )}
            </button>

            {/* Profile dropdown */}
            <div ref={profileRef} style={{ position: "relative" }}>
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                style={{
                  display: "flex", alignItems: "center", gap: "0.5rem",
                  padding: "4px 10px 4px 4px",
                  borderRadius: "10px",
                  background: profileOpen ? "rgba(0,229,255,0.08)" : "transparent",
                  border: `1px solid ${profileOpen ? "rgba(0,229,255,0.25)" : "rgba(0,229,255,0.1)"}`,
                  cursor: "pointer",
                  transition: "all 0.15s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "rgba(0,229,255,0.06)";
                  e.currentTarget.style.borderColor = "rgba(0,229,255,0.2)";
                }}
                onMouseLeave={(e) => {
                  if (!profileOpen) {
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.borderColor = "rgba(0,229,255,0.1)";
                  }
                }}
              >
                <div style={{
                  width: 28, height: 28, borderRadius: "50%",
                  background: "linear-gradient(135deg, #1e3a8a, #00E5FF)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontWeight: 800, color: "#fff", fontSize: "0.78rem",
                }}>
                  {initials}
                </div>
                <span style={{ fontSize: "0.78rem", color: "#9FB3C8", fontWeight: 600, maxWidth: 100, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {auth.email?.split("@")[0] || "User"}
                </span>
                <ChevronDown
                  size={13}
                  color="#526070"
                  style={{ transform: profileOpen ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s ease" }}
                />
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                    style={{
                      position: "absolute",
                      right: 0, top: "calc(100% + 8px)",
                      width: 200,
                      background: "#0A1930",
                      border: "1px solid rgba(0,229,255,0.2)",
                      borderRadius: "12px",
                      padding: "0.5rem",
                      boxShadow: "0 16px 40px rgba(0,0,0,0.5), 0 0 12px rgba(0,229,255,0.06)",
                      zIndex: 100,
                    }}
                  >
                    <div style={{ padding: "0.5rem 0.75rem 0.75rem", borderBottom: "1px solid rgba(0,229,255,0.1)", marginBottom: "0.5rem" }}>
                      <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "#C8DCF0" }}>
                        {auth.email?.split("@")[0] || "User"}
                      </div>
                      <div style={{ fontSize: "0.65rem", color: "#00E5FF", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                        {getRoleLabel(auth.role)}
                      </div>
                    </div>
                    {[
                      { label: "View Profile", path: "/profile", icon: User },
                      { label: "Notifications", path: "/notifications-settings", icon: Bell },
                    ].map((item) => (
                      <button
                        key={item.path}
                        onClick={() => { navigate(item.path); setProfileOpen(false); }}
                        style={{
                          display: "flex", alignItems: "center", gap: "0.6rem",
                          width: "100%", padding: "0.55rem 0.75rem",
                          borderRadius: "8px", background: "transparent",
                          border: "none", cursor: "pointer",
                          color: "#9FB3C8", fontFamily: "inherit",
                          fontSize: "0.82rem", fontWeight: 500,
                          transition: "all 0.12s ease",
                          textAlign: "left",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = "rgba(0,229,255,0.07)";
                          e.currentTarget.style.color = "#00E5FF";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = "transparent";
                          e.currentTarget.style.color = "#9FB3C8";
                        }}
                      >
                        <item.icon size={14} />
                        {item.label}
                      </button>
                    ))}
                    <div style={{ height: "1px", background: "rgba(0,229,255,0.08)", margin: "0.5rem 0" }} />
                    <button
                      onClick={() => { handleLogout(); setProfileOpen(false); }}
                      style={{
                        display: "flex", alignItems: "center", gap: "0.6rem",
                        width: "100%", padding: "0.55rem 0.75rem",
                        borderRadius: "8px", background: "transparent",
                        border: "none", cursor: "pointer",
                        color: "#526070", fontFamily: "inherit",
                        fontSize: "0.82rem", fontWeight: 500,
                        transition: "all 0.12s ease",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = "rgba(239,68,68,0.08)";
                        e.currentTarget.style.color = "#EF4444";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = "transparent";
                        e.currentTarget.style.color = "#526070";
                      }}
                    >
                      <LogOut size={14} /> Sign Out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* ── Page Content ──────────────────────────────── */}
        <main
          style={{
            flex: 1,
            background: "var(--bg-base)",
            padding: "1.75rem 2rem",
            overflowY: "auto",
          }}
          className="page-enter"
        >
          <Outlet />
        </main>
      </div>

      {/* Chatbot */}
      <Chatbot auth={auth} />

      {/* ── Mobile sidebar CSS override ────────────────── */}
      <style>{`
        @media (min-width: 769px) {
          .ps-mobile-burger { display: none !important; }
          .ps-sidebar { display: flex !important; }
        }
        @media (max-width: 768px) {
          .ps-sidebar { display: none !important; }
        }
      `}</style>
    </div>
  );
};

export default AppLayout;
