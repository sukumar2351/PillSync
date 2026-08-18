import React, { useEffect, useState } from "react";
import { adminService } from "../services/api";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

const AdminDashboard = ({ auth }) => {
  const [stats, setStats] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  // Table sorting, pagination & search state
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("id");
  const [sortOrder, setSortOrder] = useState("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Add Caregiver State
  const [showAddCaregiver, setShowAddCaregiver] = useState(false);
  const [caregiverForm, setCaregiverForm] = useState({ full_name: "", email: "", password: "", confirm_password: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState("");
  const [modalSuccess, setModalSuccess] = useState("");

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const statsData = await adminService.getDashboardStats();
        setStats(statsData);
        
        const listData = await adminService.getUsersList();
        setUsersList(listData);
      } catch (err) {
        setErrorMsg("Failed to load administration reports.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchAdminData();
  }, []);

  // Filter users based on search term
  const filteredUsers = usersList.filter((u) => {
    const query = searchTerm.toLowerCase();
    return (
      u.email.toLowerCase().includes(query) ||
      (u.full_name && u.full_name.toLowerCase().includes(query)) ||
      u.role.toLowerCase().includes(query)
    );
  });

  // Sort users
  const sortedUsers = [...filteredUsers].sort((a, b) => {
    let valA = a[sortField];
    let valB = b[sortField];
    
    if (sortField === "created_at") {
      valA = new Date(valA);
      valB = new Date(valB);
    } else {
      if (typeof valA === "string") valA = valA.toLowerCase();
      if (typeof valB === "string") valB = valB.toLowerCase();
    }

    if (valA < valB) return sortOrder === "asc" ? -1 : 1;
    if (valA > valB) return sortOrder === "asc" ? 1 : -1;
    return 0;
  });

  // Paginate users
  const totalPages = Math.max(1, Math.ceil(sortedUsers.length / itemsPerPage));
  const pageToRender = Math.min(currentPage, totalPages);
  const indexOfLastItem = pageToRender * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const paginatedUsers = sortedUsers.slice(indexOfFirstItem, indexOfLastItem);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
    setCurrentPage(1); // Reset to page 1 on sort change
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1); // Reset to page 1 on search change
  };

  const handleAddCaregiver = async (e) => {
    e.preventDefault();
    setModalError("");
    setModalSuccess("");

    if (caregiverForm.password !== caregiverForm.confirm_password) {
      setModalError("Passwords do not match.");
      return;
    }
    if (caregiverForm.password.length < 6) {
      setModalError("Password must be at least 6 characters.");
      return;
    }

    setIsSubmitting(true);
    try {
      await adminService.createCaregiver({
        full_name: caregiverForm.full_name,
        email: caregiverForm.email,
        password: caregiverForm.password
      });
      setModalSuccess("Caregiver created successfully.");
      
      const listData = await adminService.getUsersList();
      setUsersList(listData);
      const statsData = await adminService.getDashboardStats();
      setStats(statsData);

      setTimeout(() => {
        setShowAddCaregiver(false);
        setCaregiverForm({ full_name: "", email: "", password: "", confirm_password: "" });
        setModalSuccess("");
      }, 1500);
    } catch (err) {
      setModalError(err.response?.data?.detail || "Failed to create caregiver.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div style={{ padding: "2rem", maxWidth: "1440px", margin: "0 auto", width: "100%" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1.25rem", marginBottom: "2rem" }}>
          {[...Array(6)].map((_, i) => <div key={i} className="skeleton" style={{ height: "120px", borderRadius: "14px" }} />)}
        </div>
        <div className="skeleton" style={{ height: "400px", borderRadius: "16px" }} />
      </div>
    );
  }

  return (
    <>
      <div style={{ maxWidth: "1440px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "1.75rem" }}>
        
        {errorMsg && (
          <div className="alert alert-danger stagger-1">
            <span>{errorMsg}</span>
            <button onClick={() => setErrorMsg("")} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", padding: "2px", float: "right" }}>✕</button>
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════
            HERO WELCOME HEADER
        ═══════════════════════════════════════════════════════ */}
        <div className="stagger-1" style={{
          background: "linear-gradient(135deg, #0a1628 0%, #15112e 50%, #0a1a35 100%)",
          border: "1px solid rgba(0,229,255,0.18)",
          borderRadius: "16px",
          padding: "1.75rem 2rem",
          position: "relative",
          overflow: "hidden",
          boxShadow: "0 0 30px rgba(0,229,255,0.06)",
        }}>
          <div style={{ position: "absolute", top: -60, right: -40, width: 200, height: 200, borderRadius: "50%", background: "radial-gradient(circle, rgba(139,92,246,0.08) 0%, transparent 70%)", pointerEvents: "none" }} />
          <div style={{ position: "absolute", bottom: -50, left: "30%", width: 160, height: 160, borderRadius: "50%", background: "radial-gradient(circle, rgba(59,130,246,0.06) 0%, transparent 70%)", pointerEvents: "none" }} />

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1.25rem", position: "relative", zIndex: 1 }}>
            <div>
              <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "#8B5CF6", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "0.5rem" }}>
                Administration Portal
              </div>
              <h1 style={{ margin: 0, fontSize: "1.75rem", fontWeight: 800, color: "#F5FAFF", letterSpacing: "-0.03em" }}>
                Command Center Overview
              </h1>
              <p style={{ margin: "0.5rem 0 0", color: "#7A8FA0", fontSize: "0.9rem" }}>
                Monitor system metrics, manage user roles, and configure system preferences.
              </p>
            </div>
            
            <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
              <button 
                onClick={() => setShowAddCaregiver(true)}
                className="btn btn-primary"
                style={{
                  background: "linear-gradient(90deg, #3B82F6, #00E5FF)",
                  border: "none",
                  fontWeight: 600,
                  fontSize: "0.85rem",
                  padding: "0.5rem 1rem",
                  color: "#0a1628"
                }}
              >
                + Add Caregiver
              </button>
              <div style={{ padding: "0.5rem 1rem", background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.2)", borderRadius: "8px", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#22C55E", boxShadow: "0 0 8px #22C55E" }}></div>
                <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#22C55E" }}>System Online</span>
              </div>
            </div>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════
            STATISTICS GRID
        ═══════════════════════════════════════════════════════ */}
        <div className="stagger-2 grid grid-cols-3" style={{ gap: "1.25rem" }}>
          {/* Total Users */}
          <div style={{ background: "#0B1729", border: "1px solid rgba(59,130,246,0.15)", borderRadius: "14px", padding: "1.5rem", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: 0, right: 0, width: "100%", height: "100%", background: "radial-gradient(circle at right top, rgba(59,130,246,0.05) 0%, transparent 60%)", pointerEvents: "none" }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem" }}>
              <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#9FB3C8", textTransform: "uppercase", letterSpacing: "0.05em" }}>Total Users</span>
              <div style={{ width: 32, height: 32, borderRadius: "8px", background: "rgba(59,130,246,0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#3B82F6" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
              </div>
            </div>
            <h2 style={{ margin: 0, fontSize: "2.25rem", fontWeight: 800, color: "#E8F4FF" }}>{stats?.total_users || 0}</h2>
          </div>

          {/* Patients */}
          <div style={{ background: "#0B1729", border: "1px solid rgba(34,197,94,0.15)", borderRadius: "14px", padding: "1.5rem", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: 0, right: 0, width: "100%", height: "100%", background: "radial-gradient(circle at right top, rgba(34,197,94,0.05) 0%, transparent 60%)", pointerEvents: "none" }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem" }}>
              <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#9FB3C8", textTransform: "uppercase", letterSpacing: "0.05em" }}>Patient Accounts</span>
              <div style={{ width: 32, height: 32, borderRadius: "8px", background: "rgba(34,197,94,0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#22C55E" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"></path></svg>
              </div>
            </div>
            <h2 style={{ margin: 0, fontSize: "2.25rem", fontWeight: 800, color: "#E8F4FF" }}>{stats?.total_patients || 0}</h2>
          </div>

          {/* Caregivers */}
          <div style={{ background: "#0B1729", border: "1px solid rgba(139,92,246,0.15)", borderRadius: "14px", padding: "1.5rem", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: 0, right: 0, width: "100%", height: "100%", background: "radial-gradient(circle at right top, rgba(139,92,246,0.05) 0%, transparent 60%)", pointerEvents: "none" }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem" }}>
              <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#9FB3C8", textTransform: "uppercase", letterSpacing: "0.05em" }}>Caregiver Accounts</span>
              <div style={{ width: 32, height: 32, borderRadius: "8px", background: "rgba(139,92,246,0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#8B5CF6" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"></path></svg>
              </div>
            </div>
            <h2 style={{ margin: 0, fontSize: "2.25rem", fontWeight: 800, color: "#E8F4FF" }}>{stats?.total_caregivers || 0}</h2>
          </div>

          {/* Registrations */}
          <div style={{ background: "#0B1729", border: "1px solid rgba(245,158,11,0.15)", borderRadius: "14px", padding: "1.5rem", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: 0, right: 0, width: "100%", height: "100%", background: "radial-gradient(circle at right top, rgba(245,158,11,0.05) 0%, transparent 60%)", pointerEvents: "none" }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem" }}>
              <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#9FB3C8", textTransform: "uppercase", letterSpacing: "0.05em" }}>Today's Signups</span>
              <div style={{ width: 32, height: 32, borderRadius: "8px", background: "rgba(245,158,11,0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#F59E0B" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
              </div>
            </div>
            <h2 style={{ margin: 0, fontSize: "2.25rem", fontWeight: 800, color: "#E8F4FF" }}>{stats?.todays_registrations || 0}</h2>
          </div>

          {/* Active Users */}
          <div style={{ background: "#0B1729", border: "1px solid rgba(0,229,255,0.15)", borderRadius: "14px", padding: "1.5rem", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: 0, right: 0, width: "100%", height: "100%", background: "radial-gradient(circle at right top, rgba(0,229,255,0.05) 0%, transparent 60%)", pointerEvents: "none" }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem" }}>
              <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#9FB3C8", textTransform: "uppercase", letterSpacing: "0.05em" }}>Active Accounts</span>
              <div style={{ width: 32, height: 32, borderRadius: "8px", background: "rgba(0,229,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#00E5FF" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
              </div>
            </div>
            <h2 style={{ margin: 0, fontSize: "2.25rem", fontWeight: 800, color: "#E8F4FF" }}>{stats?.active_users || 0}</h2>
          </div>

          {/* Inactive Users */}
          <div style={{ background: "#0B1729", border: "1px solid rgba(239,68,68,0.15)", borderRadius: "14px", padding: "1.5rem", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: 0, right: 0, width: "100%", height: "100%", background: "radial-gradient(circle at right top, rgba(239,68,68,0.05) 0%, transparent 60%)", pointerEvents: "none" }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem" }}>
              <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#9FB3C8", textTransform: "uppercase", letterSpacing: "0.05em" }}>Inactive Accounts</span>
              <div style={{ width: 32, height: 32, borderRadius: "8px", background: "rgba(239,68,68,0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#EF4444" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>
              </div>
            </div>
            <h2 style={{ margin: 0, fontSize: "2.25rem", fontWeight: 800, color: "#E8F4FF" }}>{stats?.inactive_users || 0}</h2>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════
            INFO PANELS
        ═══════════════════════════════════════════════════════ */}
        <div className="stagger-3 grid grid-cols-2" style={{ gap: "1.25rem" }}>
          {/* Latest Registrations */}
          <div style={{ background: "#0B1729", border: "1px solid rgba(0,229,255,0.14)", borderRadius: "14px", padding: "1.5rem" }}>
            <h3 style={{ margin: "0 0 1.25rem", fontSize: "0.95rem", fontWeight: 700, color: "#C8DCF0" }}>
              Latest Registrations
            </h3>
            <div style={{ overflowX: "auto" }} className="compact-table">
              <table className="table" style={{ fontSize: "0.82rem" }}>
                <thead>
                  <tr>
                    <th style={{ background: "#081426", color: "#526070", borderColor: "rgba(0,229,255,0.08)" }}>Email</th>
                    <th style={{ background: "#081426", color: "#526070", borderColor: "rgba(0,229,255,0.08)" }}>Role</th>
                    <th style={{ background: "#081426", color: "#526070", borderColor: "rgba(0,229,255,0.08)" }}>Registered On</th>
                  </tr>
                </thead>
                <tbody>
                  {stats?.latest_users?.map((u, idx) => (
                    <tr key={u.id} style={{ borderColor: "rgba(0,229,255,0.06)", background: idx % 2 === 0 ? "transparent" : "rgba(0,229,255,0.01)" }}>
                      <td style={{ color: "#E8F4FF", fontWeight: 600 }}>{u.email}</td>
                      <td>
                        <span style={{ fontSize: "0.65rem", fontWeight: 700, padding: "3px 8px", borderRadius: "99px", background: u.role === "patient" ? "rgba(0,229,255,0.1)" : u.role === "admin" ? "rgba(139,92,246,0.1)" : "rgba(34,197,94,0.1)", color: u.role === "patient" ? "#00E5FF" : u.role === "admin" ? "#8B5CF6" : "#22C55E", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                          {u.role}
                        </span>
                      </td>
                      <td style={{ color: "#7A8FA0" }}>{new Date(u.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                  {(!stats?.latest_users || stats.latest_users.length === 0) && (
                    <tr>
                      <td colSpan="3" style={{ textAlign: "center", color: "#526070", padding: "1.5rem" }}>No recent signups.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* System Status */}
          <div style={{ background: "#0B1729", border: "1px solid rgba(0,229,255,0.14)", borderRadius: "14px", padding: "1.5rem" }}>
            <h3 style={{ margin: "0 0 1.25rem", fontSize: "0.95rem", fontWeight: 700, color: "#C8DCF0" }}>
              System Status
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", fontSize: "0.85rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid rgba(0,229,255,0.08)", paddingBottom: "0.75rem" }}>
                <span style={{ color: "#7A8FA0", fontWeight: 600 }}>System Version</span>
                <strong style={{ color: "#F5FAFF" }}>v2.0.0 (Release Candidate)</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid rgba(0,229,255,0.08)", paddingBottom: "0.75rem" }}>
                <span style={{ color: "#7A8FA0", fontWeight: 600 }}>Server Status</span>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#22C55E", boxShadow: "0 0 5px #22C55E" }}></div>
                  <strong style={{ color: "#22C55E" }}>Online</strong>
                </div>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid rgba(0,229,255,0.08)", paddingBottom: "0.75rem" }}>
                <span style={{ color: "#7A8FA0", fontWeight: 600 }}>Database Status</span>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#00E5FF", boxShadow: "0 0 5px #00E5FF" }}></div>
                  <strong style={{ color: "#00E5FF" }}>Connected</strong>
                </div>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid rgba(0,229,255,0.08)", paddingBottom: "0.75rem" }}>
                <span style={{ color: "#7A8FA0", fontWeight: 600 }}>Last Backup</span>
                <strong style={{ color: "#F5FAFF" }}>Today, 04:00 AM (Auto)</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid rgba(0,229,255,0.08)", paddingBottom: "0.75rem" }}>
                <span style={{ color: "#7A8FA0", fontWeight: 600 }}>Email Service Status</span>
                <strong style={{ color: "#8B5CF6" }}>Gmail SMTP Live</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", paddingBottom: "0.25rem" }}>
                <span style={{ color: "#7A8FA0", fontWeight: 600 }}>Security Engine</span>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
                  <strong style={{ color: "#22C55E" }}>Secured</strong>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════
            USER DIRECTORY TABLE
        ═══════════════════════════════════════════════════════ */}
        <div className="stagger-4">
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.1rem" }}>
            <div style={{ width: 3, height: 20, background: "linear-gradient(180deg, #00E5FF, #3B82F6)", borderRadius: "2px", boxShadow: "0 0 8px rgba(0,229,255,0.4)" }} />
            <h2 style={{ margin: 0, fontSize: "0.95rem", fontWeight: 700, color: "#C8DCF0" }}>GLOBAL USER DIRECTORY</h2>
          </div>

          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginBottom: "1rem", justifyContent: "space-between" }}>
            <div style={{ position: "relative", flex: 1, minWidth: "220px", maxWidth: "350px" }}>
              <div style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)", color: "#526070", pointerEvents: "none", display: "flex" }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              </div>
              <input
                type="text"
                placeholder="Search by name, email, role..."
                value={searchTerm}
                onChange={handleSearchChange}
                className="form-input"
                style={{ paddingLeft: "32px", fontSize: "0.85rem", height: "36px" }}
              />
            </div>
            
            {totalPages > 1 && (
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <span style={{ fontSize: "0.8rem", color: "#526070", marginRight: "0.5rem" }}>
                  Showing {indexOfFirstItem + 1} - {Math.min(indexOfLastItem, sortedUsers.length)} of {sortedUsers.length}
                </span>
                <button
                  onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                  disabled={pageToRender === 1}
                  className="btn btn-secondary btn-sm"
                >
                  Prev
                </button>
                <button
                  onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                  disabled={pageToRender === totalPages}
                  className="btn btn-secondary btn-sm"
                >
                  Next
                </button>
              </div>
            )}
          </div>

          <div style={{ background: "#0B1729", border: "1px solid rgba(0,229,255,0.14)", borderRadius: "14px", overflow: "hidden" }}>
            <div className="table-container compact-table" style={{ border: "none", boxShadow: "none", margin: 0 }}>
              <table className="table" style={{ fontSize: "0.85rem" }}>
                <thead>
                  <tr>
                    <th onClick={() => handleSort("id")} style={{ background: "#081426", color: "#526070", borderColor: "rgba(0,229,255,0.08)", cursor: "pointer", textTransform: "uppercase", fontSize: "0.65rem", letterSpacing: "0.05em" }}>User ID {sortField === "id" && (sortOrder === "asc" ? "▲" : "▼")}</th>
                    <th onClick={() => handleSort("full_name")} style={{ background: "#081426", color: "#526070", borderColor: "rgba(0,229,255,0.08)", cursor: "pointer", textTransform: "uppercase", fontSize: "0.65rem", letterSpacing: "0.05em" }}>Identity {sortField === "full_name" && (sortOrder === "asc" ? "▲" : "▼")}</th>
                    <th onClick={() => handleSort("email")} style={{ background: "#081426", color: "#526070", borderColor: "rgba(0,229,255,0.08)", cursor: "pointer", textTransform: "uppercase", fontSize: "0.65rem", letterSpacing: "0.05em" }}>Email Address {sortField === "email" && (sortOrder === "asc" ? "▲" : "▼")}</th>
                    <th onClick={() => handleSort("role")} style={{ background: "#081426", color: "#526070", borderColor: "rgba(0,229,255,0.08)", cursor: "pointer", textTransform: "uppercase", fontSize: "0.65rem", letterSpacing: "0.05em" }}>Role {sortField === "role" && (sortOrder === "asc" ? "▲" : "▼")}</th>
                    <th onClick={() => handleSort("is_active")} style={{ background: "#081426", color: "#526070", borderColor: "rgba(0,229,255,0.08)", cursor: "pointer", textTransform: "uppercase", fontSize: "0.65rem", letterSpacing: "0.05em" }}>Status {sortField === "is_active" && (sortOrder === "asc" ? "▲" : "▼")}</th>
                    <th onClick={() => handleSort("created_at")} style={{ background: "#081426", color: "#526070", borderColor: "rgba(0,229,255,0.08)", cursor: "pointer", textTransform: "uppercase", fontSize: "0.65rem", letterSpacing: "0.05em" }}>Created At {sortField === "created_at" && (sortOrder === "asc" ? "▲" : "▼")}</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedUsers.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ padding: "3rem", textAlign: "center", color: "#526070", borderBottom: "none" }}>No matching user accounts found.</td>
                    </tr>
                  ) : (
                    paginatedUsers.map((user, idx) => (
                      <tr key={user.id} style={{ borderColor: "rgba(0,229,255,0.06)", background: idx % 2 === 0 ? "transparent" : "rgba(0,229,255,0.01)" }}>
                        <td style={{ color: "#7A8FA0" }}>#{user.id}</td>
                        <td>
                          <div style={{ fontWeight: 700, color: "#E8F4FF" }}>{user.full_name || "—"}</div>
                        </td>
                        <td style={{ color: "#9FB3C8" }}>{user.email}</td>
                        <td>
                          <span style={{ fontSize: "0.65rem", fontWeight: 700, padding: "3px 9px", borderRadius: "99px", background: user.role === "admin" ? "rgba(139,92,246,0.1)" : user.role === "patient" ? "rgba(0,229,255,0.1)" : "rgba(34,197,94,0.1)", color: user.role === "admin" ? "#8B5CF6" : user.role === "patient" ? "#00E5FF" : "#22C55E", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                            {user.role}
                          </span>
                        </td>
                        <td>
                          <span style={{ fontSize: "0.65rem", fontWeight: 700, padding: "3px 9px", borderRadius: "99px", background: user.is_active ? "rgba(34,197,94,0.1)" : "rgba(239,68,68,0.1)", color: user.is_active ? "#22C55E" : "#EF4444", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                            {user.is_active ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td style={{ color: "#7A8FA0" }}>{new Date(user.created_at).toLocaleString()}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════
            ADD CAREGIVER MODAL
        ═══════════════════════════════════════════════════════ */}
        {showAddCaregiver && (
          <div style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
            <div className="card" style={{ maxWidth: "400px", width: "90%", padding: "2rem", position: "relative" }}>
              <button onClick={() => setShowAddCaregiver(false)} style={{ position: "absolute", top: "15px", right: "15px", background: "none", border: "none", color: "#7A8FA0", cursor: "pointer", fontSize: "1.2rem" }}>✕</button>
              <h2 style={{ margin: "0 0 1.5rem", fontSize: "1.25rem", color: "#F5FAFF" }}>Add Caregiver</h2>
              
              {modalError && <div className="alert alert-danger" style={{ marginBottom: "1rem" }}>{modalError}</div>}
              {modalSuccess && <div className="alert alert-success" style={{ marginBottom: "1rem" }}>{modalSuccess}</div>}
              
              <form onSubmit={handleAddCaregiver} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input type="text" className="form-input" required value={caregiverForm.full_name} onChange={(e) => setCaregiverForm({...caregiverForm, full_name: e.target.value})} placeholder="Caregiver Name" />
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input type="email" className="form-input" required value={caregiverForm.email} onChange={(e) => setCaregiverForm({...caregiverForm, email: e.target.value})} placeholder="caregiver@example.com" />
                </div>
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input type="password" className="form-input" required value={caregiverForm.password} onChange={(e) => setCaregiverForm({...caregiverForm, password: e.target.value})} placeholder="********" />
                </div>
                <div className="form-group">
                  <label className="form-label">Confirm Password</label>
                  <input type="password" className="form-input" required value={caregiverForm.confirm_password} onChange={(e) => setCaregiverForm({...caregiverForm, confirm_password: e.target.value})} placeholder="********" />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: "0.5rem" }} disabled={isSubmitting}>
                  {isSubmitting ? "Creating..." : "Create Caregiver"}
                </button>
              </form>
            </div>
          </div>
        )}

      </div>
    </>
  );
};

export default AdminDashboard;
