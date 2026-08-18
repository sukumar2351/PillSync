import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { reportsService, caregiverService, medicineService, adminService } from "../services/api";
import {
  BarChart2,
  TrendingUp,
  Award,
  Calendar,
  CheckCircle2,
  XCircle,
  Printer,
  Filter,
  Users,
  Pill,
  AlertTriangle,
  AlertCircle,
  Clock,
  Sparkles,
  ChevronRight
} from "lucide-react";

const Reports = ({ auth }) => {
  const [selectedPatientId, setSelectedPatientId] = useState("");
  const [patients, setPatients] = useState([]);
  const [summary, setSummary] = useState(null);
  const [dailyData, setDailyData] = useState([]);
  const [weeklyData, setWeeklyData] = useState([]);
  const [refillPredictions, setRefillPredictions] = useState([]);
  const [dosageAnalysis, setDosageAnalysis] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [adherenceMetrics, setAdherenceMetrics] = useState(null);
  const [activeTab, setActiveTab] = useState("daily"); // 'daily' | 'weekly'
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const isCaregiver = auth?.role === "caregiver";
  const isAdmin = auth?.role === "admin";
  const showSelector = isCaregiver || isAdmin;

  // Step 1: Load patients if caregiver or admin
  useEffect(() => {
    const init = async () => {
      try {
        if (showSelector) {
          let list = [];
          if (isCaregiver) {
            list = await caregiverService.getAssignedPatients();
          } else if (isAdmin) {
            list = await adminService.getPatientsList();
          }
          setPatients(list);
          if (list.length > 0) {
            setSelectedPatientId(list[0].id || list[0].user_id);
          } else {
            setIsLoading(false);
          }
        } else {
          // If patient, fetch reports directly
          fetchReports(null);
        }
      } catch (err) {
        console.error("Failed to initialize dashboard profiles:", err);
        setError("Unable to load patient data");
        setIsLoading(false);
      }
    };
    init();
  }, [showSelector, isCaregiver, isAdmin]);

  // Step 2: Fetch reports when selectedPatientId changes
  useEffect(() => {
    if (showSelector && selectedPatientId) {
      fetchReports(selectedPatientId);
    }
  }, [selectedPatientId]);

  const fetchReports = async (patientId) => {
    try {
      setIsLoading(true);
      setError("");

      const [sumRes, dailyRes, weeklyRes, refillRes, dosageRes, metricsRes, medRes] = await Promise.all([
        reportsService.getSummary(patientId),
        reportsService.getDailyAdherence(14, patientId),
        reportsService.getWeeklyAdherence(8, patientId),
        reportsService.getRefillPredictions(patientId),
        reportsService.getDosageAnalysis(patientId),
        reportsService.getAdherenceMetrics(patientId),
        medicineService.getMedicines(patientId)
      ]);

      setSummary(sumRes);
      setDailyData(dailyRes || []);
      setWeeklyData(weeklyRes || []);
      setRefillPredictions(refillRes?.predictions || []);
      setDosageAnalysis(dosageRes?.analysis_results || []);
      setMedicines(medRes || []);

      if (metricsRes?.adherence && metricsRes.adherence.length > 0) {
        setAdherenceMetrics(metricsRes.adherence[0]);
      } else {
        setAdherenceMetrics(null);
      }
    } catch (err) {
      console.error("Failed to fetch reports:", err);
      setError("Failed to load clinical adherence records.");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const getMedicineDetails = (medId) => {
    const med = medicines.find((m) => m.id === medId);
    return med
      ? {
          name: med.name,
          dosage: med.dosage,
          quantity: med.quantity,
          frequency: med.frequency
        }
      : {
          name: `Medicine #${medId}`,
          dosage: "N/A",
          quantity: 0,
          frequency: "N/A"
        };
  };

  if (isLoading && patients.length === 0 && showSelector) {
    return <div style={{ padding: "2rem", color: "#C8DCF0" }}>Loading patients data...</div>;
  }

  if (isLoading && !showSelector) {
    return <div style={{ padding: "2rem", color: "#C8DCF0" }}>Loading report...</div>;
  }

  const currentStreak = summary?.current_streak_days ?? adherenceMetrics?.current_streak ?? 0;
  const longestStreak = adherenceMetrics?.longest_streak ?? 0;
  const chartData = activeTab === "daily" ? (dailyData || []) : (weeklyData || []);

  return (
    <>
      <div style={{ maxWidth: "1440px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "1.75rem", paddingBottom: "4rem" }}>
        
        {error && (
          <div className="alert alert-danger stagger-1" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span>{error}</span>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button onClick={() => window.location.reload()} style={{ background: "rgba(255,255,255,0.2)", border: "none", color: "inherit", padding: "4px 10px", borderRadius: "6px", cursor: "pointer", fontSize: "0.8rem", fontWeight: 600 }}>Retry</button>
              <button onClick={() => setError("")} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", padding: "2px", display: "flex", alignItems: "center" }}>✕</button>
            </div>
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════
            HERO HEADER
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

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1.25rem", position: "relative", zIndex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: "1.25rem" }}>
              <div style={{ width: "52px", height: "52px", borderRadius: "14px", background: "rgba(0, 229, 255, 0.15)", display: "flex", alignItems: "center", justifyContent: "center", color: "#00E5FF", border: "1px solid rgba(0,229,255,0.3)" }}>
                <BarChart2 size={28} />
              </div>
              <div>
                <h1 style={{ margin: 0, fontSize: "1.5rem", fontWeight: 800, color: "#F5FAFF", letterSpacing: "-0.03em" }}>
                  Medication Adherence Report
                </h1>
                <p style={{ margin: "0.25rem 0 0", color: "#7A8FA0", fontSize: "0.9rem" }}>
                  Comprehensive health performance data, streak tracking, and compliance charts.
                </p>
              </div>
            </div>

            <button onClick={handlePrint} style={{ background: "rgba(0,229,255,0.1)", color: "#00E5FF", border: "1px solid rgba(0,229,255,0.2)", padding: "0.6rem 1.2rem", borderRadius: "10px", fontWeight: 700, fontSize: "0.85rem", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.5rem", transition: "all 0.2s ease" }}>
              <Printer size={16} /> Export / Print PDF
            </button>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════
            PATIENT SELECTOR (CAREGIVER / ADMIN)
        ═══════════════════════════════════════════════════════ */}
        {showSelector && (
          <div className="stagger-2" style={{ background: "#0B1729", border: "1px solid rgba(0,229,255,0.14)", borderRadius: "14px", padding: "1.25rem", display: "flex", alignItems: "center", gap: "1rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "#3B82F6" }}>
              <Users size={18} />
              <span style={{ fontWeight: 700, fontSize: "0.9rem", color: "#9FB3C8", textTransform: "uppercase", letterSpacing: "0.05em" }}>Monitoring Patient:</span>
            </div>
            {patients.length > 0 ? (
              <select
                value={selectedPatientId}
                onChange={(e) => setSelectedPatientId(e.target.value)}
                style={{ padding: "0.5rem 1rem", borderRadius: "10px", border: "1px solid rgba(0,229,255,0.2)", background: "#081426", color: "#F5FAFF", fontWeight: 700, outline: "none", minWidth: "250px" }}
              >
                {patients.map((p) => (
                  <option key={p.id || p.user_id} value={p.id || p.user_id}>
                    {p.full_name || p.email}
                  </option>
                ))}
              </select>
            ) : (
              <span style={{ color: "#526070", fontSize: "0.85rem" }}>No patients are currently assigned to you.</span>
            )}
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════
            ADHERENCE SUMMARY METRIC CARDS
        ═══════════════════════════════════════════════════════ */}
        <div className="stagger-3 grid grid-cols-4" style={{ gap: "1.25rem" }}>
          
          <div style={{ background: "#0B1729", border: "1px solid rgba(0,229,255,0.15)", borderRadius: "14px", padding: "1.5rem", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: 0, right: 0, width: "100%", height: "100%", background: "radial-gradient(circle at right top, rgba(0,229,255,0.05) 0%, transparent 60%)", pointerEvents: "none" }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem" }}>
              <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#9FB3C8", textTransform: "uppercase", letterSpacing: "0.05em" }}>Overall Adherence</span>
              <div style={{ width: 32, height: 32, borderRadius: "8px", background: "rgba(0,229,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#00E5FF" }}>
                <TrendingUp size={16} />
              </div>
            </div>
            <h2 style={{ margin: 0, fontSize: "2.25rem", fontWeight: 800, color: "#00E5FF" }}>{summary?.adherence_percentage ?? 100}%</h2>
            <div style={{ fontSize: "0.75rem", color: "#22C55E", marginTop: "0.5rem", fontWeight: 600 }}>Target: ≥85%</div>
          </div>

          <div style={{ background: "#0B1729", border: "1px solid rgba(34,197,94,0.15)", borderRadius: "14px", padding: "1.5rem", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: 0, right: 0, width: "100%", height: "100%", background: "radial-gradient(circle at right top, rgba(34,197,94,0.05) 0%, transparent 60%)", pointerEvents: "none" }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem" }}>
              <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#9FB3C8", textTransform: "uppercase", letterSpacing: "0.05em" }}>Consistency Score</span>
              <div style={{ width: 32, height: 32, borderRadius: "8px", background: "rgba(34,197,94,0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#22C55E" }}>
                <Award size={16} />
              </div>
            </div>
            <h2 style={{ margin: 0, fontSize: "2.25rem", fontWeight: 800, color: "#22C55E" }}>{summary?.consistency_score ?? 100}</h2>
            <div style={{ fontSize: "0.75rem", color: "#526070", marginTop: "0.5rem" }}>Out of 100</div>
          </div>

          <div style={{ background: "#0B1729", border: "1px solid rgba(245,158,11,0.15)", borderRadius: "14px", padding: "1.5rem", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: 0, right: 0, width: "100%", height: "100%", background: "radial-gradient(circle at right top, rgba(245,158,11,0.05) 0%, transparent 60%)", pointerEvents: "none" }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem" }}>
              <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#9FB3C8", textTransform: "uppercase", letterSpacing: "0.05em" }}>Adherence Streak</span>
              <div style={{ width: 32, height: 32, borderRadius: "8px", background: "rgba(245,158,11,0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#F59E0B" }}>
                <Calendar size={16} />
              </div>
            </div>
            <h2 style={{ margin: 0, fontSize: "2.25rem", fontWeight: 800, color: "#F59E0B" }}>{currentStreak} Days</h2>
            <div style={{ fontSize: "0.75rem", color: "#526070", marginTop: "0.5rem" }}>Longest Streak: {longestStreak} days</div>
          </div>

          <div style={{ background: "#0B1729", border: "1px solid rgba(139,92,246,0.15)", borderRadius: "14px", padding: "1.5rem", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: 0, right: 0, width: "100%", height: "100%", background: "radial-gradient(circle at right top, rgba(139,92,246,0.05) 0%, transparent 60%)", pointerEvents: "none" }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem" }}>
              <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#9FB3C8", textTransform: "uppercase", letterSpacing: "0.05em" }}>Total Doses Recorded</span>
              <div style={{ width: 32, height: 32, borderRadius: "8px", background: "rgba(139,92,246,0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#8B5CF6" }}>
                <CheckCircle2 size={16} />
              </div>
            </div>
            <h2 style={{ margin: 0, fontSize: "2.25rem", fontWeight: 800, color: "#8B5CF6" }}>{summary?.total_doses ?? 0}</h2>
            <div style={{ fontSize: "0.75rem", color: "#526070", marginTop: "0.5rem" }}>
              <span style={{ color: "#22C55E" }}>{summary?.taken_doses ?? 0} Taken</span> • <span style={{ color: "#EF4444" }}>{summary?.missed_doses ?? 0} Missed</span>
            </div>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════
            MAIN CONTENT LAYOUT (CHARTS & ANALYTICS)
        ═══════════════════════════════════════════════════════ */}
        <div className="stagger-4" style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: "1.75rem" }}>
          
          {/* Left Column */}
          <div style={{ display: "flex", flexDirection: "column", gap: "1.75rem" }}>
            
            {/* Adherence Compliance Bar Graph */}
            <div style={{ background: "#0B1729", border: "1px solid rgba(0,229,255,0.14)", borderRadius: "16px", padding: "1.75rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                  <div style={{ width: 3, height: 20, background: "linear-gradient(180deg, #00E5FF, #3B82F6)", borderRadius: "2px", boxShadow: "0 0 8px rgba(0,229,255,0.4)" }} />
                  <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 800, color: "#C8DCF0" }}>Adherence Compliance Breakdown</h3>
                </div>

                <div style={{ display: "flex", background: "#081426", padding: "0.25rem", borderRadius: "10px", border: "1px solid rgba(0,229,255,0.1)" }}>
                  <button onClick={() => setActiveTab("daily")} style={{ padding: "0.4rem 1rem", borderRadius: "8px", border: "none", fontSize: "0.75rem", fontWeight: 700, cursor: "pointer", background: activeTab === "daily" ? "rgba(0,229,255,0.1)" : "transparent", color: activeTab === "daily" ? "#00E5FF" : "#526070", transition: "all 0.2s ease" }}>
                    Daily
                  </button>
                  <button onClick={() => setActiveTab("weekly")} style={{ padding: "0.4rem 1rem", borderRadius: "8px", border: "none", fontSize: "0.75rem", fontWeight: 700, cursor: "pointer", background: activeTab === "weekly" ? "rgba(0,229,255,0.1)" : "transparent", color: activeTab === "weekly" ? "#00E5FF" : "#526070", transition: "all 0.2s ease" }}>
                    Weekly
                  </button>
                </div>
              </div>

              {chartData.length > 0 ? (
                <div style={{ height: "260px", display: "flex", alignItems: "flex-end", gap: "1rem", padding: "1rem 0 2rem", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                  {chartData.map((item, idx) => {
                    const heightPct = Math.max(8, item.adherence);
                    return (
                      <div key={idx} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", height: "100%", justifyContent: "flex-end" }}>
                        <span style={{ fontSize: "0.7rem", fontWeight: 700, color: item.adherence >= 80 ? "#22C55E" : "#3B82F6", marginBottom: "0.35rem" }}>
                          {item.adherence}%
                        </span>
                        <div
                          style={{ width: "100%", maxWidth: "30px", height: `${heightPct}%`, background: item.adherence >= 80 ? "linear-gradient(180deg, #10B981 0%, #059669 100%)" : "linear-gradient(180deg, #3B82F6 0%, #1D4ED8 100%)", borderRadius: "6px 6px 0 0", transition: "all 0.3s ease", boxShadow: item.adherence >= 80 ? "0 -5px 15px rgba(16,185,129,0.2)" : "0 -5px 15px rgba(59,130,246,0.2)" }}
                          title={`Doses Taken: ${item.taken} / ${item.total}`}
                        />
                        <span style={{ fontSize: "0.65rem", color: "#526070", marginTop: "0.75rem", textAlign: "center", whiteSpace: "nowrap", fontWeight: 700, textTransform: "uppercase" }}>
                          {activeTab === "daily" ? item.day : item.week}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div style={{ height: "260px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", borderBottom: "1px solid rgba(255,255,255,0.05)", color: "#526070" }}>
                  <BarChart2 size={40} style={{ opacity: 0.3, marginBottom: "1rem" }} />
                  <p style={{ margin: 0, fontSize: "0.85rem" }}>No adherence data available</p>
                </div>
              )}
            </div>

            {/* Refill Predictions */}
            <div style={{ background: "#0B1729", border: "1px solid rgba(0,229,255,0.14)", borderRadius: "16px", padding: "1.75rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.5rem" }}>
                <div style={{ width: 3, height: 20, background: "linear-gradient(180deg, #06B6D4, #3B82F6)", borderRadius: "2px" }} />
                <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 800, color: "#C8DCF0" }}>Refill Predictions & Inventory</h3>
              </div>

              {refillPredictions.length > 0 ? (
                <div style={{ overflowX: "auto" }}>
                  <table className="table compact-table" style={{ fontSize: "0.82rem" }}>
                    <thead>
                      <tr>
                        <th style={{ background: "#081426", color: "#526070", borderColor: "rgba(0,229,255,0.08)", textTransform: "uppercase", fontSize: "0.65rem", letterSpacing: "0.05em" }}>Medicine</th>
                        <th style={{ background: "#081426", color: "#526070", borderColor: "rgba(0,229,255,0.08)", textTransform: "uppercase", fontSize: "0.65rem", letterSpacing: "0.05em" }}>Stock Status</th>
                        <th style={{ background: "#081426", color: "#526070", borderColor: "rgba(0,229,255,0.08)", textTransform: "uppercase", fontSize: "0.65rem", letterSpacing: "0.05em" }}>Expected End</th>
                        <th style={{ background: "#081426", color: "#526070", borderColor: "rgba(0,229,255,0.08)", textTransform: "uppercase", fontSize: "0.65rem", letterSpacing: "0.05em" }}>Predicted Refill</th>
                        <th style={{ background: "#081426", color: "#526070", borderColor: "rgba(0,229,255,0.08)", textTransform: "uppercase", fontSize: "0.65rem", letterSpacing: "0.05em" }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {refillPredictions.map((prediction, idx) => {
                        const medDetails = getMedicineDetails(prediction.medicine_id);
                        const isLowStock = prediction.remaining_quantity <= 10;
                        const maxQty = Math.max(prediction.remaining_quantity, medDetails.quantity || 30);
                        const stockPercent = Math.min(100, Math.round((prediction.remaining_quantity / maxQty) * 100));

                        return (
                          <tr key={prediction.id} style={{ borderColor: "rgba(0,229,255,0.06)", background: idx % 2 === 0 ? "transparent" : "rgba(0,229,255,0.01)" }}>
                            <td style={{ fontWeight: 700, color: "#E8F4FF" }}>
                              {medDetails.name}
                              <div style={{ fontSize: "0.7rem", fontWeight: 400, color: "#7A8FA0", marginTop: "2px" }}>Dosage: {medDetails.dosage}</div>
                            </td>
                            <td>
                              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                <div style={{ width: "60px", height: "4px", background: "rgba(255,255,255,0.1)", borderRadius: "2px", overflow: "hidden" }}>
                                  <div style={{ width: `${stockPercent}%`, height: "100%", background: isLowStock ? "#EF4444" : "#22C55E", boxShadow: isLowStock ? "0 0 5px #EF4444" : "0 0 5px #22C55E" }} />
                                </div>
                                <span style={{ fontWeight: 700, color: "#9FB3C8" }}>{prediction.remaining_quantity} left</span>
                              </div>
                            </td>
                            <td style={{ color: isLowStock ? "#EF4444" : "#9FB3C8" }}>
                              {new Date(prediction.expected_finish_date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                            </td>
                            <td style={{ fontWeight: 700, color: "#00E5FF" }}>
                              {new Date(prediction.predicted_refill_date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                            </td>
                            <td>
                              {isLowStock ? (
                                <span style={{ background: "rgba(239,68,68,0.15)", color: "#EF4444", padding: "3px 8px", borderRadius: "99px", fontSize: "0.65rem", fontWeight: 800, border: "1px solid rgba(239,68,68,0.3)" }}>LOW STOCK</span>
                              ) : (
                                <span style={{ background: "rgba(34,197,94,0.15)", color: "#22C55E", padding: "3px 8px", borderRadius: "99px", fontSize: "0.65rem", fontWeight: 800, border: "1px solid rgba(34,197,94,0.3)" }}>STABLE</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div style={{ padding: "2rem", textAlign: "center", color: "#526070" }}>
                  <Pill size={36} style={{ opacity: 0.3, marginBottom: "1rem" }} />
                  <p style={{ margin: 0, fontSize: "0.85rem" }}>No refill predictions calculated yet. Create active medicines to trace refills.</p>
                </div>
              )}
            </div>
          </div>

          {/* Right Column */}
          <div style={{ display: "flex", flexDirection: "column", gap: "1.75rem" }}>
            
            {/* Dosage Conflict Analysis */}
            <div style={{ background: "#0B1729", border: "1px solid rgba(239,68,68,0.2)", borderRadius: "16px", padding: "1.75rem", position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", top: 0, right: 0, width: "100%", height: "100%", background: "radial-gradient(circle at right top, rgba(239,68,68,0.05) 0%, transparent 60%)", pointerEvents: "none" }} />
              
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.5rem", position: "relative", zIndex: 1 }}>
                <div style={{ width: 3, height: 20, background: "linear-gradient(180deg, #EF4444, #F59E0B)", borderRadius: "2px", boxShadow: "0 0 8px rgba(239,68,68,0.4)" }} />
                <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 800, color: "#C8DCF0" }}>Dosage Conflict Analysis</h3>
              </div>

              <div style={{ position: "relative", zIndex: 1 }}>
                {dosageAnalysis.length > 0 ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                    {dosageAnalysis.map((item) => {
                      const medDetails = getMedicineDetails(item.medicine_id);
                      const isHigh = item.severity?.toLowerCase() === "high";
                      const isMedium = item.severity?.toLowerCase() === "medium" || item.severity?.toLowerCase() === "moderate";

                      let badgeBg = "rgba(59,130,246,0.15)";
                      let badgeColor = "#3B82F6";
                      let borderColor = "#3B82F6";
                      if (isHigh) {
                        badgeBg = "rgba(239,68,68,0.15)";
                        badgeColor = "#EF4444";
                        borderColor = "#EF4444";
                      } else if (isMedium) {
                        badgeBg = "rgba(245,158,11,0.15)";
                        badgeColor = "#F59E0B";
                        borderColor = "#F59E0B";
                      }

                      return (
                        <div key={item.id} style={{ padding: "1rem", borderRadius: "12px", background: "#081426", border: "1px solid rgba(255,255,255,0.05)", borderLeft: `3px solid ${borderColor}` }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.5rem" }}>
                            <span style={{ fontWeight: 700, fontSize: "0.85rem", color: "#F5FAFF" }}>{item.issue}</span>
                            <span style={{ background: badgeBg, color: badgeColor, padding: "2px 8px", borderRadius: "6px", fontSize: "0.65rem", fontWeight: 800, textTransform: "uppercase", border: `1px solid rgba(${isHigh ? '239,68,68' : isMedium ? '245,158,11' : '59,130,246'}, 0.3)` }}>
                              {item.severity}
                            </span>
                          </div>
                          
                          <p style={{ margin: "0 0 0.75rem", fontSize: "0.8rem", color: "#9FB3C8", lineHeight: 1.4 }}>
                            {item.details}
                          </p>

                          <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.7rem", color: "#00E5FF", fontWeight: 700, background: "rgba(0,229,255,0.05)", padding: "4px 8px", borderRadius: "6px", width: "fit-content" }}>
                            <Sparkles size={12} /> Target: {medDetails.name}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div style={{ padding: "2rem", textAlign: "center", background: "#081426", borderRadius: "12px", border: "1px dashed rgba(34,197,94,0.3)" }}>
                    <CheckCircle2 size={36} color="#22C55E" style={{ marginBottom: "1rem", filter: "drop-shadow(0 0 8px rgba(34,197,94,0.4))" }} />
                    <h4 style={{ margin: "0 0 0.5rem", fontWeight: 700, fontSize: "0.95rem", color: "#22C55E" }}>Optimal Medication Safety</h4>
                    <p style={{ margin: 0, fontSize: "0.8rem", color: "#7A8FA0" }}>
                      No duplicate dose issues or schedule frequency conflicts detected in current prescriptions.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Health Tip */}
            <div style={{ background: "linear-gradient(135deg, #081426 0%, #0B1729 100%)", border: "1px solid rgba(0,229,255,0.2)", borderRadius: "16px", padding: "1.5rem", position: "relative" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem", color: "#00E5FF" }}>
                <Award size={18} />
                <span style={{ fontWeight: 800, fontSize: "0.9rem", textTransform: "uppercase", letterSpacing: "0.05em" }}>Adherence Tip</span>
              </div>
              <p style={{ margin: 0, fontSize: "0.82rem", color: "#9FB3C8", lineHeight: 1.6 }}>
                Maintaining an adherence score above <strong style={{ color: "#F5FAFF" }}>85%</strong> significantly reduces healthcare complications. Consider configuring SMS reminders under your Notification settings to help prevent missed doses.
              </p>
            </div>

          </div>

        </div>
      </div>
    </>
  );
};

export default Reports;
