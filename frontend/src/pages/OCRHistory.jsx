import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { ocrService } from "../services/api";
import PrescriptionUploadModal from "../components/PrescriptionUploadModal";
import { Sparkles, FileText, Calendar, CheckCircle2, Clock, Eye, Plus, Search, Filter } from "lucide-react";

const OCRHistory = ({ auth }) => {
  const [history, setHistory] = useState([]);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setIsLoading(true);
      const data = await ocrService.getHistory();
      setHistory(data || []);
    } catch (err) {
      setError("Failed to load OCR prescription scan history.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewDetail = async (id) => {
    try {
      const detail = await ocrService.getRecordDetail(id);
      setSelectedRecord(detail);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <>
      <div style={{ maxWidth: "1440px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "1.75rem" }}>
        {error && (
          <div className="alert alert-danger stagger-1" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span>{error}</span>
            <button onClick={() => setError("")} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", padding: "2px" }}>✕</button>
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════
            HERO WELCOME HEADER
        ═══════════════════════════════════════════════════════ */}
        <div className="stagger-1" style={{
          background: "linear-gradient(135deg, #0a1628 0%, #170f2b 50%, #0a1a35 100%)",
          border: "1px solid rgba(0,229,255,0.18)",
          borderRadius: "16px",
          padding: "1.75rem 2rem",
          position: "relative",
          overflow: "hidden",
          boxShadow: "0 0 30px rgba(0,229,255,0.06)",
        }}>
          <div style={{ position: "absolute", top: -60, right: -40, width: 200, height: 200, borderRadius: "50%", background: "radial-gradient(circle, rgba(139,92,246,0.08) 0%, transparent 70%)", pointerEvents: "none" }} />
          <div style={{ position: "absolute", bottom: -50, left: "30%", width: 160, height: 160, borderRadius: "50%", background: "radial-gradient(circle, rgba(59,130,246,0.06) 0%, transparent 70%)", pointerEvents: "none" }} />

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1.25rem", position: "relative", zIndex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: "1.25rem" }}>
              <div style={{ width: "52px", height: "52px", borderRadius: "14px", background: "rgba(139, 92, 246, 0.15)", display: "flex", alignItems: "center", justifyContent: "center", color: "#8B5CF6", border: "1px solid rgba(139,92,246,0.3)" }}>
                <Sparkles size={28} />
              </div>
              <div>
                <h1 style={{ margin: 0, fontSize: "1.5rem", fontWeight: 800, color: "#F5FAFF", letterSpacing: "-0.03em" }}>
                  Prescription Scan History
                </h1>
                <p style={{ margin: "0.25rem 0 0", color: "#7A8FA0", fontSize: "0.9rem" }}>
                  Archived digital OCR extractions and auto-matched medicine details.
                </p>
              </div>
            </div>

            <button onClick={() => setShowUploadModal(true)} style={{ background: "linear-gradient(135deg, #8B5CF6, #3B82F6)", color: "#fff", border: "none", padding: "0.6rem 1.2rem", borderRadius: "10px", fontWeight: 700, fontSize: "0.85rem", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.5rem", boxShadow: "0 4px 15px rgba(139,92,246,0.3)", transition: "all 0.2s ease" }}>
              <Plus size={16} /> Upload New OCR
            </button>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════
            SCAN RECORDS TABLE
        ═══════════════════════════════════════════════════════ */}
        <div className="stagger-2">
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.1rem" }}>
            <div style={{ width: 3, height: 20, background: "linear-gradient(180deg, #8B5CF6, #3B82F6)", borderRadius: "2px", boxShadow: "0 0 8px rgba(139,92,246,0.4)" }} />
            <h2 style={{ margin: 0, fontSize: "0.95rem", fontWeight: 700, color: "#C8DCF0" }}>SCAN RECORDS ({history.length})</h2>
          </div>

          <div style={{ background: "#0B1729", border: "1px solid rgba(0,229,255,0.14)", borderRadius: "14px", overflow: "hidden", minHeight: "300px" }}>
            
            {isLoading && (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "300px", color: "#526070" }}>
                <div className="spinner" style={{ marginBottom: "1rem" }} />
                <span>Retrieving OCR scan history...</span>
              </div>
            )}

            {!isLoading && history.length === 0 && (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "300px", color: "#526070", padding: "2rem", textAlign: "center" }}>
                <FileText size={48} color="rgba(139,92,246,0.3)" style={{ marginBottom: "1rem" }} />
                <h3 style={{ margin: "0 0 0.5rem", color: "#9FB3C8", fontWeight: 700, fontSize: "1.1rem" }}>No Prescription Scans Yet</h3>
                <p style={{ margin: "0 0 1.5rem", fontSize: "0.85rem", maxWidth: "400px" }}>
                  Upload a prescription image or PDF to extract medication schedules automatically.
                </p>
                <button onClick={() => setShowUploadModal(true)} style={{ background: "rgba(139,92,246,0.1)", color: "#8B5CF6", border: "1px solid rgba(139,92,246,0.2)", padding: "0.6rem 1.2rem", borderRadius: "10px", fontWeight: 700, fontSize: "0.85rem", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <Plus size={16} /> Upload Prescription Now
                </button>
              </div>
            )}

            {!isLoading && history.length > 0 && (
              <div className="table-container compact-table" style={{ border: "none", boxShadow: "none", margin: 0 }}>
                <table className="table" style={{ fontSize: "0.85rem" }}>
                  <thead>
                    <tr>
                      <th style={{ background: "#081426", color: "#526070", borderColor: "rgba(0,229,255,0.08)", textTransform: "uppercase", fontSize: "0.65rem", letterSpacing: "0.05em" }}>Upload Date</th>
                      <th style={{ background: "#081426", color: "#526070", borderColor: "rgba(0,229,255,0.08)", textTransform: "uppercase", fontSize: "0.65rem", letterSpacing: "0.05em" }}>File Name</th>
                      <th style={{ background: "#081426", color: "#526070", borderColor: "rgba(0,229,255,0.08)", textTransform: "uppercase", fontSize: "0.65rem", letterSpacing: "0.05em" }}>Format</th>
                      <th style={{ background: "#081426", color: "#526070", borderColor: "rgba(0,229,255,0.08)", textTransform: "uppercase", fontSize: "0.65rem", letterSpacing: "0.05em" }}>Size</th>
                      <th style={{ background: "#081426", color: "#526070", borderColor: "rgba(0,229,255,0.08)", textTransform: "uppercase", fontSize: "0.65rem", letterSpacing: "0.05em" }}>Extracted</th>
                      <th style={{ background: "#081426", color: "#526070", borderColor: "rgba(0,229,255,0.08)", textTransform: "uppercase", fontSize: "0.65rem", letterSpacing: "0.05em" }}>Status</th>
                      <th style={{ background: "#081426", color: "#526070", borderColor: "rgba(0,229,255,0.08)", textTransform: "uppercase", fontSize: "0.65rem", letterSpacing: "0.05em", textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((record, idx) => (
                      <tr key={record.id} style={{ borderColor: "rgba(0,229,255,0.06)", background: idx % 2 === 0 ? "transparent" : "rgba(0,229,255,0.01)" }}>
                        <td style={{ color: "#7A8FA0" }}>
                          {new Date(record.created_at).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
                        </td>
                        <td style={{ fontWeight: 700, color: "#E8F4FF" }}>
                          {record.filename}
                        </td>
                        <td>
                          <span style={{ fontSize: "0.65rem", fontWeight: 700, padding: "3px 9px", borderRadius: "99px", background: "rgba(0,229,255,0.1)", color: "#00E5FF", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                            {record.file_type}
                          </span>
                        </td>
                        <td style={{ color: "#7A8FA0" }}>
                          {(record.file_size_bytes / 1024).toFixed(1)} KB
                        </td>
                        <td style={{ fontWeight: 800, color: "#8B5CF6" }}>
                          {record.medicines_count} Items
                        </td>
                        <td>
                          <span style={{ fontSize: "0.65rem", fontWeight: 700, padding: "3px 9px", borderRadius: "99px", background: record.ocr_status === "Completed" ? "rgba(34,197,94,0.1)" : "rgba(245,158,11,0.1)", color: record.ocr_status === "Completed" ? "#22C55E" : "#F59E0B", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                            {record.ocr_status || "Completed"}
                          </span>
                        </td>
                        <td style={{ textAlign: "right" }}>
                          <button
                            onClick={() => handleViewDetail(record.id)}
                            style={{ padding: "4px 10px", fontSize: "0.72rem", fontWeight: 600, borderRadius: "7px", background: "rgba(139,92,246,0.1)", border: "1px solid rgba(139,92,246,0.2)", color: "#8B5CF6", cursor: "pointer", fontFamily: "inherit", display: "inline-flex", alignItems: "center", gap: "4px", transition: "all 0.12s ease" }}
                            onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(139,92,246,0.2)"; }}
                            onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(139,92,246,0.1)"; }}
                          >
                            <Eye size={12} /> View Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════
            MODALS
        ═══════════════════════════════════════════════════════ */}
        {selectedRecord && (
          <div style={{ position: "fixed", inset: 0, zIndex: 9999, background: "rgba(0, 0, 0, 0.7)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }}>
            <div style={{ width: "100%", maxWidth: "600px", padding: "2rem", borderRadius: "20px", background: "#0B1729", border: "1px solid rgba(139,92,246,0.2)", boxShadow: "0 20px 40px rgba(0,0,0,0.5)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                  <div style={{ width: 3, height: 20, background: "linear-gradient(180deg, #8B5CF6, #3B82F6)", borderRadius: "2px" }} />
                  <h3 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 800, color: "#F5FAFF" }}>
                    Scan Details #{selectedRecord.id}
                  </h3>
                </div>
                <button onClick={() => setSelectedRecord(null)} style={{ background: "none", border: "none", color: "#526070", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", padding: "4px" }} onMouseEnter={(e) => e.currentTarget.style.color = "#8B5CF6"} onMouseLeave={(e) => e.currentTarget.style.color = "#526070"}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.5rem", fontSize: "0.85rem", background: "#081426", padding: "1rem", borderRadius: "12px", border: "1px solid rgba(0,229,255,0.08)" }}>
                <div><span style={{ color: "#526070", fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase", display: "block" }}>File Name</span><strong style={{ color: "#E8F4FF" }}>{selectedRecord.filename}</strong></div>
                <div><span style={{ color: "#526070", fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase", display: "block" }}>Scan Date</span><strong style={{ color: "#E8F4FF" }}>{new Date(selectedRecord.created_at).toLocaleString()}</strong></div>
                <div><span style={{ color: "#526070", fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase", display: "block" }}>Extracted Items</span><strong style={{ color: "#8B5CF6" }}>{selectedRecord.medicines_count} Medications</strong></div>
                <div><span style={{ color: "#526070", fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase", display: "block" }}>Status</span><strong style={{ color: "#22C55E" }}>{selectedRecord.ocr_status || "Completed"}</strong></div>
              </div>

              <div style={{ background: "#081426", borderRadius: "12px", padding: "1.25rem", border: "1px solid rgba(139,92,246,0.15)" }}>
                <strong style={{ fontSize: "0.75rem", color: "#8B5CF6", textTransform: "uppercase", display: "block", marginBottom: "0.75rem", fontWeight: 800, letterSpacing: "0.05em" }}>
                  Raw OCR Extraction Output:
                </strong>
                <div style={{ maxHeight: "250px", overflowY: "auto", background: "rgba(0,0,0,0.2)", borderRadius: "8px", padding: "1rem", border: "1px solid rgba(0,229,255,0.05)" }}>
                  <pre style={{ margin: 0, fontSize: "0.78rem", whiteSpace: "pre-wrap", color: "#9FB3C8", fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace", lineHeight: 1.5 }}>
                    {selectedRecord.raw_text}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        )}

        <PrescriptionUploadModal
          isOpen={showUploadModal}
          onClose={() => setShowUploadModal(false)}
          onMedicinesSaved={() => {
            fetchHistory();
          }}
        />
      </div>
    </>
  );
};

export default OCRHistory;
