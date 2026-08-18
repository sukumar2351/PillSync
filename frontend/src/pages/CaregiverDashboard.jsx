import React, { useEffect, useState } from "react";
import { authService, caregiverService } from "../services/api";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { Eye, X, Bell, Shield } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const CaregiverDashboard = ({ auth }) => {
  const [userData, setUserData] = useState(null);
  const [patients, setPatients] = useState([]);
  const [dashboardStats, setDashboardStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  // Search, pagination & sorting
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("id");
  const [sortOrder, setSortOrder] = useState("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Selected Patient Details Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPatientId, setSelectedPatientId] = useState(null);
  const [patientDetail, setPatientDetail] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [detailError, setDetailError] = useState("");

  // Add Patient State
  const [showAddPatient, setShowAddPatient] = useState(false);
  const [patientForm, setPatientForm] = useState({ full_name: "", email: "", password: "", confirm_password: "" });
  const [isSubmittingPatient, setIsSubmittingPatient] = useState(false);
  const [patientModalError, setPatientModalError] = useState("");
  const [patientModalSuccess, setPatientModalSuccess] = useState("");

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const user = await authService.getCurrentUser();
        setUserData(user);

        const patientsData = await caregiverService.getAssignedPatients();
        setPatients(patientsData);

        const statsData = await caregiverService.getDashboardSummary();
        setDashboardStats(statsData);
      } catch (err) {
        console.error("Failed to load caregiver dashboard:", err);
        setErrorMsg("Failed to retrieve dashboard records.");
      } finally {
        setIsLoading(false);
      }
    };
    loadDashboardData();
  }, []);

  const handleOpenHistory = async (patientId) => {
    setSelectedPatientId(patientId);
    setIsModalOpen(true);
    setLoadingDetail(true);
    setDetailError("");
    setPatientDetail(null);

    try {
      const data = await caregiverService.getDetailedPatientHistory(patientId);
      setPatientDetail(data);
    } catch (err) {
      console.error("Failed to load detailed patient history:", err);
      const errMsg = err.response && err.response.data && err.response.data.detail
        ? err.response.data.detail
        : "Failed to load clinical compliance details: connection failed.";
      setDetailError(errMsg);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleCloseHistory = () => {
    setIsModalOpen(false);
    setSelectedPatientId(null);
    setPatientDetail(null);
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
    setCurrentPage(1);
  };

  const handleAddPatient = async (e) => {
    e.preventDefault();
    setPatientModalError("");
    setPatientModalSuccess("");

    if (patientForm.password !== patientForm.confirm_password) {
      setPatientModalError("Passwords do not match.");
      return;
    }
    if (patientForm.password.length < 6) {
      setPatientModalError("Password must be at least 6 characters.");
      return;
    }

    setIsSubmittingPatient(true);
    try {
      const response = await caregiverService.registerPatient({
        full_name: patientForm.full_name,
        email: patientForm.email,
        password: patientForm.password
      });
      setPatientModalSuccess(response.message || "Patient registered successfully.");
      
      const patientsData = await caregiverService.getAssignedPatients();
      setPatients(patientsData);
      const statsData = await caregiverService.getDashboardSummary();
      setDashboardStats(statsData);

      setTimeout(() => {
        setShowAddPatient(false);
        setPatientForm({ full_name: "", email: "", password: "", confirm_password: "" });
        setPatientModalSuccess("");
      }, 1500);
    } catch (err) {
      setPatientModalError(err.response?.data?.detail || "Failed to register patient.");
    } finally {
      setIsSubmittingPatient(false);
    }
  };

  if (isLoading) {
    return (
      <div style={{ padding: "2rem", maxWidth: "1400px", margin: "0 auto", width: "100%" }}>
        <div className="skeleton" style={{ height: "120px", borderRadius: "20px", marginBottom: "2rem" }} />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "1.25rem", marginBottom: "2rem" }}>
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton" style={{ height: "100px", borderRadius: "14px" }} />)}
        </div>
        <div className="skeleton" style={{ height: "350px", borderRadius: "20px" }} />
      </div>
    );
  }

  const profile = userData?.profile || {};

  // Filter patients
  const filteredPatients = patients.filter((p) => {
    const query = searchTerm.toLowerCase();
    return (
      p.name.toLowerCase().includes(query) ||
      (p.bloodGroup || "").toLowerCase().includes(query) ||
      (p.phone || "").includes(query)
    );
  });

  // Sort patients
  const sortedPatients = [...filteredPatients].sort((a, b) => {
    let valA = a[sortField];
    let valB = b[sortField];
    if (typeof valA === "string") valA = valA.toLowerCase();
    if (typeof valB === "string") valB = valB.toLowerCase();

    if (valA < valB) return sortOrder === "asc" ? -1 : 1;
    if (valA > valB) return sortOrder === "asc" ? 1 : -1;
    return 0;
  });

  // Paginate patients
  const totalPages = Math.max(1, Math.ceil(sortedPatients.length / itemsPerPage));
  const pageToRender = Math.min(currentPage, totalPages);
  const indexOfLastItem = pageToRender * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const paginatedPatients = sortedPatients.slice(indexOfFirstItem, indexOfLastItem);

  return (
    <>
      <div style={{ maxWidth: "1440px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "1.75rem" }}>
        
        {errorMsg && (
          <div className="alert alert-danger stagger-1" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span>{errorMsg}</span>
            <button onClick={() => setErrorMsg("")} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", padding: "2px" }}><X size={16} /></button>
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════
            HERO WELCOME HEADER
        ═══════════════════════════════════════════════════════ */}
        <div className="stagger-1" style={{
          background: "linear-gradient(135deg, #0a1628 0%, #0d2240 50%, #0a1a35 100%)",
          border: "1px solid rgba(0,229,255,0.18)",
          borderRadius: "16px",
          padding: "1.75rem 2rem",
          position: "relative",
          overflow: "hidden",
          boxShadow: "0 0 30px rgba(0,229,255,0.06)",
        }}>
          <div style={{ position: "absolute", top: -60, right: -40, width: 200, height: 200, borderRadius: "50%", background: "radial-gradient(circle, rgba(0,229,255,0.07) 0%, transparent 70%)", pointerEvents: "none" }} />
          <div style={{ position: "absolute", bottom: -50, left: "30%", width: 160, height: 160, borderRadius: "50%", background: "radial-gradient(circle, rgba(59,130,246,0.06) 0%, transparent 70%)", pointerEvents: "none" }} />

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1.25rem", position: "relative", zIndex: 1 }}>
            <div>
              <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "#00E5FF", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "0.5rem" }}>
                Caregiver Portal — Dashboard
              </div>
              <h1 style={{ margin: 0, fontSize: "1.75rem", fontWeight: 800, color: "#F5FAFF", letterSpacing: "-0.03em" }}>
                Welcome back, <span style={{ color: "#00E5FF" }}>{profile.full_name || "Caregiver"}</span>
              </h1>
              <p style={{ margin: "0.5rem 0 0", color: "#7A8FA0", fontSize: "0.9rem" }}>
                You are managing <strong style={{ color: "#00E5FF" }}>{patients.length}</strong> assigned patients.
              </p>
            </div>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════
            CAREGIVER PROFILE CARDS
        ═══════════════════════════════════════════════════════ */}
        <div className="stagger-2 grid grid-cols-2" style={{ gap: "1.25rem" }}>
          <div style={{ background: "#0B1729", border: "1px solid rgba(0,229,255,0.14)", borderRadius: "14px", padding: "1.5rem" }}>
            <h3 style={{ margin: "0 0 1.25rem", fontSize: "0.85rem", fontWeight: 700, color: "#9FB3C8", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <Shield size={16} style={{ color: "#00E5FF" }} /> Caregiver Profile
            </h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div><span style={{ display: "block", fontSize: "0.7rem", color: "#526070", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700, marginBottom: "0.2rem" }}>Name</span><div style={{ fontSize: "0.9rem", color: "#E8F4FF", fontWeight: 600 }}>{profile.full_name || "Not provided"}</div></div>
              <div><span style={{ display: "block", fontSize: "0.7rem", color: "#526070", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700, marginBottom: "0.2rem" }}>Email</span><div style={{ fontSize: "0.9rem", color: "#E8F4FF", fontWeight: 600 }}>{userData?.email}</div></div>
              <div><span style={{ display: "block", fontSize: "0.7rem", color: "#526070", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700, marginBottom: "0.2rem" }}>Phone</span><div style={{ fontSize: "0.9rem", color: "#E8F4FF", fontWeight: 600 }}>{profile.phone || "—"}</div></div>
              <div><span style={{ display: "block", fontSize: "0.7rem", color: "#526070", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700, marginBottom: "0.2rem" }}>Status</span>
                <div style={{ marginTop: "0.2rem" }}>
                  <span style={{ fontSize: "0.7rem", fontWeight: 700, padding: "3px 9px", borderRadius: "99px", background: profile.account_status === "Active" ? "rgba(34,197,94,0.1)" : "rgba(100,116,139,0.1)", color: profile.account_status === "Active" ? "#22C55E" : "#64748b" }}>
                    {profile.account_status || "Active"}
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div style={{ background: "#0B1729", border: "1px solid rgba(0,229,255,0.14)", borderRadius: "14px", padding: "1.5rem" }}>
            <h3 style={{ margin: "0 0 1.25rem", fontSize: "0.85rem", fontWeight: 700, color: "#9FB3C8", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <Shield size={16} style={{ color: "#3B82F6" }} /> Additional Details
            </h3>
            <div><span style={{ display: "block", fontSize: "0.7rem", color: "#526070", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700, marginBottom: "0.2rem" }}>Home / Office Address</span><div style={{ fontSize: "0.9rem", color: "#E8F4FF", fontWeight: 600, lineHeight: 1.5 }}>{profile.address || "No address provided."}</div></div>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════
            ASSIGNED PATIENTS TABLE
        ═══════════════════════════════════════════════════════ */}
        <div className="stagger-3" id="patients">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.1rem", flexWrap: "wrap", gap: "0.75rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <div style={{ width: 3, height: 20, background: "linear-gradient(180deg, #8B5CF6, #3B82F6)", borderRadius: "2px", boxShadow: "0 0 8px rgba(139,92,246,0.4)" }} />
              <h2 style={{ margin: 0, fontSize: "0.95rem", fontWeight: 700, color: "#C8DCF0" }}>ASSIGNED PATIENTS</h2>
              <div style={{ padding: "0.5rem 1rem", background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.2)", borderRadius: "8px", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#22C55E", boxShadow: "0 0 8px #22C55E" }}></div>
                <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#22C55E" }}>Caregiver Active</span>
              </div>
            </div>
            
            <div style={{ marginTop: "1rem" }}>
              <button 
                onClick={() => setShowAddPatient(true)}
                className="btn btn-primary"
                style={{
                  background: "linear-gradient(90deg, #8B5CF6, #3B82F6)",
                  border: "none",
                  fontWeight: 600,
                  fontSize: "0.85rem",
                  padding: "0.5rem 1.25rem",
                  color: "#fff",
                  boxShadow: "0 0 15px rgba(139,92,246,0.3)"
                }}
              >
                + Add Patient
              </button>
            </div>
          </div>

          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginBottom: "1rem", justifyContent: "space-between" }}>
            <div style={{ position: "relative", flex: 1, minWidth: "180px", maxWidth: "300px" }}>
              <input
                type="text"
                placeholder="Search patients..."
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                className="form-input"
              />
            </div>
            
            {totalPages > 1 && (
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <span style={{ fontSize: "0.8rem", color: "#526070" }}>
                  Showing {indexOfFirstItem + 1} - {Math.min(indexOfLastItem, sortedPatients.length)} of {sortedPatients.length}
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
            <div className="table-container compact-table">
              <table className="table">
                <thead>
                  <tr>
                    <th onClick={() => handleSort("id")} style={{ background: "#081426", color: "#526070", borderColor: "rgba(0,229,255,0.08)", cursor: "pointer" }}>Patient ID {sortField === "id" && (sortOrder === "asc" ? "▲" : "▼")}</th>
                    <th onClick={() => handleSort("name")} style={{ background: "#081426", color: "#526070", borderColor: "rgba(0,229,255,0.08)", cursor: "pointer" }}>Name {sortField === "name" && (sortOrder === "asc" ? "▲" : "▼")}</th>
                    <th style={{ background: "#081426", color: "#526070", borderColor: "rgba(0,229,255,0.08)" }}>Age</th>
                    <th style={{ background: "#081426", color: "#526070", borderColor: "rgba(0,229,255,0.08)" }}>Blood Group</th>
                    <th style={{ background: "#081426", color: "#526070", borderColor: "rgba(0,229,255,0.08)" }}>Phone</th>
                    <th style={{ background: "#081426", color: "#526070", borderColor: "rgba(0,229,255,0.08)" }}>Status</th>
                    <th style={{ background: "#081426", color: "#526070", borderColor: "rgba(0,229,255,0.08)", textAlign: "right" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedPatients.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ padding: "3rem", textAlign: "center", color: "#526070", borderBottom: "none" }}>No matching patients found.</td>
                    </tr>
                  ) : (
                    paginatedPatients.map((pat, idx) => (
                      <tr key={pat.id} style={{ borderColor: "rgba(0,229,255,0.06)", background: idx % 2 === 0 ? "transparent" : "rgba(0,229,255,0.01)" }}>
                        <td style={{ color: "#7A8FA0" }}>#{pat.id}</td>
                        <td>
                          <div style={{ fontWeight: 700, fontSize: "0.875rem", color: "#E8F4FF" }}>{pat.name}</div>
                        </td>
                        <td style={{ color: "#7A8FA0" }}>{pat.age}</td>
                        <td style={{ color: "#7A8FA0" }}>{pat.bloodGroup || "—"}</td>
                        <td style={{ color: "#7A8FA0" }}>{pat.phone || "—"}</td>
                        <td>
                          <span style={{ fontSize: "0.7rem", fontWeight: 700, padding: "3px 9px", borderRadius: "99px", background: pat.status === "Active" ? "rgba(34,197,94,0.1)" : "rgba(100,116,139,0.1)", color: pat.status === "Active" ? "#22C55E" : "#64748b" }}>
                            {pat.status}
                          </span>
                        </td>
                        <td style={{ textAlign: "right" }}>
                          <button
                            onClick={() => handleOpenHistory(pat.id)}
                            style={{ padding: "4px 10px", fontSize: "0.72rem", fontWeight: 600, borderRadius: "7px", background: "rgba(0,229,255,0.08)", border: "1px solid rgba(0,229,255,0.2)", color: "#00E5FF", cursor: "pointer", fontFamily: "inherit", display: "inline-flex", alignItems: "center", gap: "3px", transition: "all 0.12s ease" }}
                            onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(0,229,255,0.15)"; }}
                            onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(0,229,255,0.08)"; }}
                          >
                            <Eye size={11} /> View History
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════
            SLIDE OVER RIGHT PANEL
        ═══════════════════════════════════════════════════════ */}
        <AnimatePresence>
          {isModalOpen && (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)", display: "flex", justifyContent: "flex-end" }}
              onClick={handleCloseHistory}
            >
              <motion.div
                initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
                transition={{ type: "spring", damping: 30, stiffness: 200 }}
                style={{ width: "100%", maxWidth: "680px", height: "100vh", background: "#0B1729", boxShadow: "-10px 0 30px rgba(0,0,0,0.5)", display: "flex", flexDirection: "column", overflow: "hidden", borderLeft: "1px solid rgba(0,229,255,0.15)" }}
                onClick={(e) => e.stopPropagation()}
              >
                {/* Header */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1.5rem 2rem", borderBottom: "1px solid rgba(0,229,255,0.1)", background: "#081426" }}>
                  <div>
                    <h3 style={{ margin: 0, fontWeight: 800, fontSize: "1.1rem", color: "#F5FAFF" }}>Medication Compliance Report</h3>
                    <p style={{ margin: 0, fontSize: "0.75rem", color: "#526070" }}>Comprehensive clinical compliance record logs</p>
                  </div>
                  <button onClick={handleCloseHistory} style={{ background: "transparent", border: "none", color: "#526070", cursor: "pointer", padding: "4px" }} onMouseEnter={(e) => e.currentTarget.style.color = "#00E5FF"} onMouseLeave={(e) => e.currentTarget.style.color = "#526070"}>
                    <X size={22} />
                  </button>
                </div>

                {/* Scrollable Content */}
                <div style={{ flex: 1, overflowY: "auto", padding: "2rem" }}>
                  {loadingDetail && (
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: "1rem" }}>
                      <div className="spinner" />
                      <span style={{ fontSize: "0.85rem", color: "#526070" }}>Loading patient clinical logs...</span>
                    </div>
                  )}

                  {detailError && <div className="alert alert-danger">{detailError}</div>}

                  {!loadingDetail && !detailError && patientDetail && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
                      
                      {/* Patient Details */}
                      <div style={{ background: "#081426", border: "1px solid rgba(0,229,255,0.1)", padding: "1.5rem", borderRadius: "14px" }}>
                        <h4 style={{ margin: "0 0 1rem", fontSize: "0.85rem", fontWeight: 700, color: "#00E5FF" }}>Patient Details</h4>
                        <div style={{ display: "flex", gap: "1.5rem", alignItems: "center", marginBottom: "1.5rem" }}>
                          {patientDetail.patient.profile_photo ? (
                            <img src={patientDetail.patient.profile_photo} alt="Patient profile" style={{ width: 64, height: 64, borderRadius: "50%", objectFit: "cover", border: "2px solid #00E5FF" }} />
                          ) : (
                            <div style={{ width: 64, height: 64, borderRadius: "50%", background: "linear-gradient(135deg, #1e40af, #00E5FF)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: "1.5rem", boxShadow: "0 0 12px rgba(0,229,255,0.3)" }}>
                              {patientDetail.patient.name.charAt(0)}
                            </div>
                          )}
                          <div>
                            <h3 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 800, color: "#F5FAFF" }}>{patientDetail.patient.name}</h3>
                            <span style={{ fontSize: "0.75rem", color: "#526070" }}>ID: #{patientDetail.patient.id} | {patientDetail.patient.email}</span>
                          </div>
                        </div>

                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem 1.5rem", fontSize: "0.85rem" }}>
                          <div><span style={{ color: "#526070", fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase", display: "block" }}>Age</span><strong style={{ color: "#E8F4FF" }}>{patientDetail.patient.age} yrs</strong></div>
                          <div><span style={{ color: "#526070", fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase", display: "block" }}>Gender</span><strong style={{ color: "#E8F4FF", textTransform: "capitalize" }}>{patientDetail.patient.gender || "—"}</strong></div>
                          <div><span style={{ color: "#526070", fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase", display: "block" }}>Blood Group</span><strong style={{ color: "#E8F4FF" }}>{patientDetail.patient.bloodGroup || "—"}</strong></div>
                          <div><span style={{ color: "#526070", fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase", display: "block" }}>Phone</span><strong style={{ color: "#E8F4FF" }}>{patientDetail.patient.phone || "—"}</strong></div>
                          <div style={{ gridColumn: "1 / -1" }}><span style={{ color: "#526070", fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase", display: "block" }}>Address</span><strong style={{ color: "#E8F4FF" }}>{patientDetail.patient.address || "—"}</strong></div>
                          <div style={{ gridColumn: "1 / -1" }}><span style={{ color: "#526070", fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase", display: "block" }}>Emergency Contact</span><strong style={{ color: "#E8F4FF" }}>{patientDetail.patient.emergency_contact || "—"}</strong></div>
                        </div>
                      </div>

                      {/* Adherence Stats */}
                      <div style={{ background: "#081426", border: "1px solid rgba(0,229,255,0.1)", padding: "1.5rem", borderRadius: "14px" }}>
                        <h4 style={{ margin: "0 0 1rem", fontSize: "0.85rem", fontWeight: 700, color: "#00E5FF" }}>Statistics</h4>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: "1rem", textAlign: "center" }}>
                          <div style={{ background: "#0B1729", border: "1px solid rgba(0,229,255,0.08)", padding: "1rem 0.5rem", borderRadius: "10px" }}>
                            <span style={{ fontSize: "0.65rem", fontWeight: 700, color: "#526070", textTransform: "uppercase", display: "block", marginBottom: "0.4rem" }}>Weekly</span>
                            <strong style={{ fontSize: "1.2rem", color: "#F5FAFF" }}>{patientDetail.adherence.weekly_rate}%</strong>
                          </div>
                          <div style={{ background: "#0B1729", border: "1px solid rgba(0,229,255,0.08)", padding: "1rem 0.5rem", borderRadius: "10px" }}>
                            <span style={{ fontSize: "0.65rem", fontWeight: 700, color: "#526070", textTransform: "uppercase", display: "block", marginBottom: "0.4rem" }}>Monthly</span>
                            <strong style={{ fontSize: "1.2rem", color: "#F5FAFF" }}>{patientDetail.adherence.monthly_rate}%</strong>
                          </div>
                          <div style={{ background: "#0B1729", border: "1px solid rgba(239,68,68,0.15)", padding: "1rem 0.5rem", borderRadius: "10px" }}>
                            <span style={{ fontSize: "0.65rem", fontWeight: 700, color: "#526070", textTransform: "uppercase", display: "block", marginBottom: "0.4rem" }}>Missed</span>
                            <strong style={{ fontSize: "1.2rem", color: "#EF4444" }}>{patientDetail.adherence.total_missed}</strong>
                          </div>
                          <div style={{ background: "#0B1729", border: "1px solid rgba(34,197,94,0.15)", padding: "1rem 0.5rem", borderRadius: "10px" }}>
                            <span style={{ fontSize: "0.65rem", fontWeight: 700, color: "#526070", textTransform: "uppercase", display: "block", marginBottom: "0.4rem" }}>Complete</span>
                            <strong style={{ fontSize: "1.2rem", color: "#22C55E" }}>{patientDetail.adherence.completion_rate}%</strong>
                          </div>
                        </div>
                      </div>

                      {/* Today Status */}
                      <div style={{ background: "#081426", border: "1px solid rgba(0,229,255,0.1)", padding: "1.5rem", borderRadius: "14px" }}>
                        <h4 style={{ margin: "0 0 1rem", fontSize: "0.85rem", fontWeight: 700, color: "#00E5FF" }}>Today's Status</h4>
                        
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: "1rem" }}>
                          <div style={{ borderLeft: "3px solid #22C55E", paddingLeft: "10px" }}>
                            <span style={{ fontSize: "0.65rem", fontWeight: 700, color: "#526070", textTransform: "uppercase", display: "block" }}>Completed</span>
                            <strong style={{ color: "#E8F4FF", fontSize: "1.1rem" }}>{patientDetail.today_summary.completed.length}</strong>
                          </div>
                          <div style={{ borderLeft: "3px solid #F59E0B", paddingLeft: "10px" }}>
                            <span style={{ fontSize: "0.65rem", fontWeight: 700, color: "#526070", textTransform: "uppercase", display: "block" }}>Pending</span>
                            <strong style={{ color: "#E8F4FF", fontSize: "1.1rem" }}>{patientDetail.today_summary.pending.length}</strong>
                          </div>
                          <div style={{ borderLeft: "3px solid #EF4444", paddingLeft: "10px" }}>
                            <span style={{ fontSize: "0.65rem", fontWeight: 700, color: "#526070", textTransform: "uppercase", display: "block" }}>Missed</span>
                            <strong style={{ color: "#E8F4FF", fontSize: "1.1rem" }}>{patientDetail.today_summary.missed.length}</strong>
                          </div>
                          <div style={{ borderLeft: "3px solid #3B82F6", paddingLeft: "10px" }}>
                            <span style={{ fontSize: "0.65rem", fontWeight: 700, color: "#526070", textTransform: "uppercase", display: "block" }}>Upcoming</span>
                            <strong style={{ color: "#E8F4FF", fontSize: "1.1rem" }}>{patientDetail.today_summary.upcoming.length}</strong>
                          </div>
                        </div>
                      </div>

                      {/* History Table */}
                      <div style={{ background: "#081426", border: "1px solid rgba(0,229,255,0.1)", padding: "1.5rem", borderRadius: "14px" }}>
                        <h4 style={{ margin: "0 0 1rem", fontSize: "0.85rem", fontWeight: 700, color: "#00E5FF" }}>Medication History</h4>
                        <div style={{ overflowX: "auto", maxHeight: "250px" }} className="compact-table">
                          <table className="table" style={{ fontSize: "0.82rem" }}>
                            <thead>
                              <tr>
                                <th style={{ background: "#0B1729", borderColor: "rgba(0,229,255,0.08)", color: "#526070" }}>Date / Time</th>
                                <th style={{ background: "#0B1729", borderColor: "rgba(0,229,255,0.08)", color: "#526070" }}>Medicine Name</th>
                                <th style={{ background: "#0B1729", borderColor: "rgba(0,229,255,0.08)", color: "#526070" }}>Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {patientDetail.history.length === 0 ? (
                                <tr>
                                  <td colSpan="3" style={{ textAlign: "center", color: "#526070", padding: "1.5rem" }}>No historical logs available.</td>
                                </tr>
                              ) : (
                                patientDetail.history.map((h, idx) => (
                                  <tr key={h.id} style={{ background: idx % 2 === 0 ? "transparent" : "rgba(0,229,255,0.01)", borderColor: "rgba(0,229,255,0.05)" }}>
                                    <td style={{ color: "#7A8FA0" }}>{h.date} <br/> <span style={{ fontSize: "0.7rem", color: "#526070" }}>{h.scheduled_time}</span></td>
                                    <td><strong style={{ color: "#E8F4FF" }}>{h.medicine_name}</strong></td>
                                    <td>
                                      <span style={{ fontSize: "0.7rem", fontWeight: 700, padding: "3px 9px", borderRadius: "99px", background: h.status === "Taken" ? "rgba(34,197,94,0.1)" : h.status === "Missed" ? "rgba(239,68,68,0.1)" : "rgba(245,158,11,0.1)", color: h.status === "Taken" ? "#22C55E" : h.status === "Missed" ? "#EF4444" : "#F59E0B" }}>
                                        {h.status}
                                      </span>
                                    </td>
                                  </tr>
                                ))
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>

                    </div>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ═══════════════════════════════════════════════════════
            ADD PATIENT MODAL
        ═══════════════════════════════════════════════════════ */}
        {showAddPatient && (
          <div style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
            <div className="card" style={{ maxWidth: "400px", width: "90%", padding: "2rem", position: "relative" }}>
              <button onClick={() => setShowAddPatient(false)} style={{ position: "absolute", top: "15px", right: "15px", background: "none", border: "none", color: "#7A8FA0", cursor: "pointer", fontSize: "1.2rem" }}>✕</button>
              <h2 style={{ margin: "0 0 1.5rem", fontSize: "1.25rem", color: "#F5FAFF" }}>Add Patient</h2>
              
              {patientModalError && <div className="alert alert-danger" style={{ marginBottom: "1rem" }}>{patientModalError}</div>}
              {patientModalSuccess && <div className="alert alert-success" style={{ marginBottom: "1rem" }}>{patientModalSuccess}</div>}
              
              <form onSubmit={handleAddPatient} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input type="text" className="form-input" required value={patientForm.full_name} onChange={(e) => setPatientForm({...patientForm, full_name: e.target.value})} placeholder="Patient Name" />
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input type="email" className="form-input" required value={patientForm.email} onChange={(e) => setPatientForm({...patientForm, email: e.target.value})} placeholder="patient@example.com" />
                </div>
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input type="password" className="form-input" required value={patientForm.password} onChange={(e) => setPatientForm({...patientForm, password: e.target.value})} placeholder="********" />
                </div>
                <div className="form-group">
                  <label className="form-label">Confirm Password</label>
                  <input type="password" className="form-input" required value={patientForm.confirm_password} onChange={(e) => setPatientForm({...patientForm, confirm_password: e.target.value})} placeholder="********" />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: "0.5rem", background: "linear-gradient(90deg, #8B5CF6, #3B82F6)" }} disabled={isSubmittingPatient}>
                  {isSubmittingPatient ? "Registering..." : "Register Patient"}
                </button>
              </form>
            </div>
          </div>
        )}

      </div>
    </>
  );
};

export default CaregiverDashboard;
