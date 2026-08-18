import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { emergencyCardService, caregiverService } from "../services/api";
import { ShieldAlert, Printer, Heart, Phone, User, Stethoscope, Save, CheckCircle, Shield } from "lucide-react";

const EmergencyCard = ({ auth }) => {
  const [cardData, setCardData] = useState(null);
  const [form, setForm] = useState({
    blood_group: "",
    allergies: "",
    emergency_contact_name: "",
    emergency_contact_phone: "",
    medical_conditions: "",
    doctor_name: "",
    doctor_contact: ""
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");

  // Assigned Patients states
  const [assignedPatients, setAssignedPatients] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPatientId, setSelectedPatientId] = useState(null);
  const [selectedCardData, setSelectedCardData] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loadingCard, setLoadingCard] = useState(false);
  const [cardError, setCardError] = useState("");

  useEffect(() => {
    fetchCard();
    if (auth?.role === "caregiver") {
      fetchAssignedPatients();
    }
  }, [auth?.role]);

  const fetchAssignedPatients = async () => {
    try {
      const data = await caregiverService.getAssignedPatients();
      setAssignedPatients(data || []);
    } catch (err) {
      console.error("Failed to load assigned patients:", err);
    }
  };

  const handleOpenCard = async (patientId) => {
    setSelectedPatientId(patientId);
    setIsModalOpen(true);
    setLoadingCard(true);
    setSelectedCardData(null);
    setCardError("");

    try {
      const data = await emergencyCardService.getCard(patientId);
      setSelectedCardData(data);
    } catch (err) {
      console.error("Failed to retrieve emergency card:", err);
      const errMsg = err.response && err.response.data && err.response.data.detail
        ? err.response.data.detail
        : "Failed to load patient emergency card. Connection failed.";
      setCardError(errMsg);
    } finally {
      setLoadingCard(false);
    }
  };

  const handleCloseCard = () => {
    setIsModalOpen(false);
    setSelectedPatientId(null);
    setSelectedCardData(null);
    setCardError("");
  };

  const filteredPatients = assignedPatients.filter((p) =>
    (p.name || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  const fetchCard = async () => {
    try {
      setIsLoading(true);
      const res = await emergencyCardService.getCard();
      setCardData(res);
      setForm({
        blood_group: res.blood_group || "O+",
        allergies: res.allergies || "",
        emergency_contact_name: res.emergency_contact_name || "",
        emergency_contact_phone: res.emergency_contact_phone || "",
        medical_conditions: res.medical_conditions || "",
        doctor_name: res.doctor_name || "",
        doctor_contact: res.doctor_contact || ""
      });
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setIsSaving(true);
      await emergencyCardService.updateCard(form);
      setMessage("Emergency Card updated successfully!");
      fetchCard();
    } catch (err) {
      setMessage("Failed to save emergency card.");
    } finally {
      setIsSaving(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      <div style={{ maxWidth: "1200px", margin: "0 auto", paddingBottom: "4rem", display: "flex", flexDirection: "column", gap: "1.75rem" }}>
        
        {message && (
          <div className="alert alert-success stagger-1" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span>{message}</span>
            <button onClick={() => setMessage("")} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", padding: "2px" }}>✕</button>
          </div>
        )}

        {/* Action Header */}
        <div className="stagger-1" style={{
          background: "linear-gradient(135deg, #7F1D1D 0%, #450A0A 100%)",
          border: "1px solid rgba(239,68,68,0.3)",
          borderRadius: "16px",
          padding: "1.75rem 2rem",
          position: "relative",
          overflow: "hidden",
          boxShadow: "0 0 30px rgba(239,68,68,0.1)",
        }}>
          <div style={{ position: "absolute", top: -60, right: -40, width: 200, height: 200, borderRadius: "50%", background: "radial-gradient(circle, rgba(239,68,68,0.15) 0%, transparent 70%)", pointerEvents: "none" }} />
          <div style={{ position: "absolute", bottom: -50, left: "30%", width: 160, height: 160, borderRadius: "50%", background: "radial-gradient(circle, rgba(248,113,113,0.1) 0%, transparent 70%)", pointerEvents: "none" }} />

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1.25rem", position: "relative", zIndex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: "1.25rem" }}>
              <div style={{ width: "52px", height: "52px", borderRadius: "14px", background: "rgba(239,68,68,0.2)", display: "flex", alignItems: "center", justifyContent: "center", color: "#FCA5A5", border: "1px solid rgba(239,68,68,0.4)" }}>
                <ShieldAlert size={28} />
              </div>
              <div>
                <h1 style={{ margin: 0, fontSize: "1.5rem", fontWeight: 800, color: "#FEF2F2", letterSpacing: "-0.03em" }}>
                  Emergency Medical ID Card
                </h1>
                <p style={{ margin: "0.25rem 0 0", color: "#FECACA", fontSize: "0.9rem" }}>
                  Instant emergency profile accessible for first responders and ER personnel.
                </p>
              </div>
            </div>

            <button onClick={handlePrint} style={{ background: "rgba(255,255,255,0.1)", color: "#FFFFFF", border: "1px solid rgba(255,255,255,0.25)", padding: "0.6rem 1.2rem", borderRadius: "10px", fontWeight: 700, fontSize: "0.85rem", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.5rem", transition: "all 0.2s ease" }}>
              <Printer size={16} /> Print ID Badge
            </button>
          </div>
        </div>

        <div className="stagger-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem", alignItems: "start" }}>
          
          {/* Left: Printable ID Badge Preview */}
          <div>
            <h3 style={{ fontSize: "1.1rem", fontWeight: 800, color: "#F5FAFF", marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <div style={{ width: 3, height: 16, background: "linear-gradient(180deg, #EF4444, #F59E0B)", borderRadius: "2px" }} />
              Digital Card Preview
            </h3>

            <div id="printable-emergency-card" style={{
              background: "#081426",
              borderRadius: "20px",
              border: "1px solid rgba(239,68,68,0.2)",
              boxShadow: "0 15px 40px rgba(0,0,0,0.4)",
              overflow: "hidden",
              position: "relative"
            }}>
              {/* ID Card Top Header */}
              <div style={{ background: "linear-gradient(90deg, #991B1B 0%, #DC2626 100%)", color: "#FFFFFF", padding: "1.25rem 1.5rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <Heart size={20} fill="#FFFFFF" />
                  <span style={{ fontWeight: 900, letterSpacing: "0.05em", fontSize: "0.95rem" }}>PILLSYNC MEDICAL ID</span>
                </div>
                <span style={{ fontSize: "0.75rem", background: "rgba(255,255,255,0.2)", padding: "0.25rem 0.6rem", borderRadius: "6px", fontWeight: 800 }}>
                  BLOOD: {form.blood_group || "O+"}
                </span>
              </div>

              {/* ID Card Body */}
              <div style={{ padding: "1.75rem" }}>
                <h3 style={{ margin: "0 0 0.25rem", fontSize: "1.4rem", color: "#F5FAFF", fontWeight: 800 }}>
                  {cardData?.patient_name || "Patient Profile"}
                </h3>
                <span style={{ fontSize: "0.85rem", color: "#9FB3C8", display: "block", marginBottom: "1.5rem" }}>
                  Primary Phone: <strong style={{ color: "#C8DCF0" }}>{cardData?.phone || "N/A"}</strong>
                </span>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.5rem" }}>
                  <div style={{ background: "rgba(239,68,68,0.05)", padding: "1rem", borderRadius: "12px", border: "1px solid rgba(239,68,68,0.15)" }}>
                    <strong style={{ color: "#EF4444", display: "block", fontSize: "0.75rem", textTransform: "uppercase", marginBottom: "0.25rem" }}>Known Allergies</strong>
                    <span style={{ color: "#FCA5A5", fontWeight: 700, fontSize: "0.9rem" }}>{form.allergies || "None reported"}</span>
                  </div>

                  <div style={{ background: "rgba(59,130,246,0.05)", padding: "1rem", borderRadius: "12px", border: "1px solid rgba(59,130,246,0.15)" }}>
                    <strong style={{ color: "#3B82F6", display: "block", fontSize: "0.75rem", textTransform: "uppercase", marginBottom: "0.25rem" }}>Medical Conditions</strong>
                    <span style={{ color: "#93C5FD", fontWeight: 700, fontSize: "0.9rem" }}>{form.medical_conditions || "None reported"}</span>
                  </div>
                </div>

                {/* Active Medicines Summary */}
                <div style={{ marginBottom: "1.5rem" }}>
                  <strong style={{ fontSize: "0.8rem", color: "#7A8FA0", textTransform: "uppercase", display: "block", marginBottom: "0.5rem" }}>
                    Current Active Prescriptions
                  </strong>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                    {cardData?.current_medicines?.length > 0 ? (
                      cardData.current_medicines.map((m, idx) => (
                        <span key={idx} style={{ background: "rgba(0,229,255,0.1)", border: "1px solid rgba(0,229,255,0.2)", color: "#00E5FF", padding: "0.3rem 0.75rem", borderRadius: "8px", fontSize: "0.75rem", fontWeight: 700 }}>
                          {m}
                        </span>
                      ))
                    ) : (
                      <span style={{ fontSize: "0.85rem", color: "#526070", fontStyle: "italic" }}>No active prescriptions listed</span>
                    )}
                  </div>
                </div>

                {/* Contacts */}
                <div style={{ borderTop: "1px solid rgba(255,255,255,0.1)", paddingTop: "1.25rem", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
                  <div>
                    <span style={{ color: "#7A8FA0", display: "block", fontSize: "0.75rem", textTransform: "uppercase", marginBottom: "0.25rem", fontWeight: 700 }}>Emergency Contact</span>
                    <strong style={{ color: "#F5FAFF", display: "block", fontSize: "0.95rem", marginBottom: "0.25rem" }}>{form.emergency_contact_name || "Caregiver"}</strong>
                    <div style={{ color: "#EF4444", fontWeight: 800 }}>{form.emergency_contact_phone || "911"}</div>
                  </div>

                  <div>
                    <span style={{ color: "#7A8FA0", display: "block", fontSize: "0.75rem", textTransform: "uppercase", marginBottom: "0.25rem", fontWeight: 700 }}>Attending Doctor</span>
                    <strong style={{ color: "#F5FAFF", display: "block", fontSize: "0.95rem", marginBottom: "0.25rem" }}>{form.doctor_name || "Dr. Jenkins"}</strong>
                    <div style={{ color: "#3B82F6", fontWeight: 800 }}>{form.doctor_contact || "N/A"}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Form Editor */}
          <div>
            <h3 style={{ fontSize: "1.1rem", fontWeight: 800, color: "#F5FAFF", marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <div style={{ width: 3, height: 16, background: "linear-gradient(180deg, #00E5FF, #3B82F6)", borderRadius: "2px" }} />
              Update Medical Info
            </h3>

            <div style={{ background: "#0B1729", padding: "1.75rem", borderRadius: "20px", border: "1px solid rgba(0,229,255,0.15)" }}>
              <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                
                <div>
                  <label className="form-label" style={{ color: "#9FB3C8", fontWeight: 600 }}>Blood Group</label>
                  <select
                    className="form-input profile-input-element"
                    value={form.blood_group}
                    onChange={(e) => setForm({ ...form, blood_group: e.target.value })}
                  >
                    {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((bg) => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="form-label" style={{ color: "#9FB3C8", fontWeight: 600 }}>Known Drug/Food Allergies</label>
                  <input
                    type="text"
                    className="form-input profile-input-element"
                    placeholder="e.g. Penicillin, Sulfa, Peanuts"
                    value={form.allergies}
                    onChange={(e) => setForm({ ...form, allergies: e.target.value })}
                  />
                </div>

                <div>
                  <label className="form-label" style={{ color: "#9FB3C8", fontWeight: 600 }}>Medical Conditions</label>
                  <input
                    type="text"
                    className="form-input profile-input-element"
                    placeholder="e.g. Type 2 Diabetes, Hypertension, Asthma"
                    value={form.medical_conditions}
                    onChange={(e) => setForm({ ...form, medical_conditions: e.target.value })}
                  />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                  <div>
                    <label className="form-label" style={{ color: "#9FB3C8", fontWeight: 600 }}>Emergency Contact Name</label>
                    <input
                      type="text"
                      className="form-input profile-input-element"
                      value={form.emergency_contact_name}
                      onChange={(e) => setForm({ ...form, emergency_contact_name: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label" style={{ color: "#9FB3C8", fontWeight: 600 }}>Emergency Contact Phone</label>
                    <input
                      type="text"
                      className="form-input profile-input-element"
                      value={form.emergency_contact_phone}
                      onChange={(e) => setForm({ ...form, emergency_contact_phone: e.target.value })}
                    />
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                  <div>
                    <label className="form-label" style={{ color: "#9FB3C8", fontWeight: 600 }}>Attending Doctor Name</label>
                    <input
                      type="text"
                      className="form-input profile-input-element"
                      value={form.doctor_name}
                      onChange={(e) => setForm({ ...form, doctor_name: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label" style={{ color: "#9FB3C8", fontWeight: 600 }}>Doctor Contact Phone</label>
                    <input
                      type="text"
                      className="form-input profile-input-element"
                      value={form.doctor_contact}
                      onChange={(e) => setForm({ ...form, doctor_contact: e.target.value })}
                    />
                  </div>
                </div>

                <div style={{ marginTop: "1rem", display: "flex", justifyContent: "flex-end" }}>
                  <button type="submit" disabled={isSaving} style={{ background: "linear-gradient(135deg, #00E5FF, #3B82F6)", color: "#050B18", fontWeight: 800, padding: "0.8rem 2rem", border: "none", borderRadius: "10px", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.5rem", boxShadow: "0 0 15px rgba(0,229,255,0.3)" }}>
                    <Save size={18} /> {isSaving ? "Saving..." : "Save Emergency Profile"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════
            CAREGIVER VIEW: ASSIGNED PATIENTS CARDS
        ═══════════════════════════════════════════════════════ */}
        {auth?.role === "caregiver" && (
          <div className="stagger-3" style={{ background: "#0B1729", border: "1px solid rgba(0,229,255,0.15)", borderRadius: "20px", padding: "2.5rem", marginTop: "2rem", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: -50, right: -50, width: 250, height: 250, borderRadius: "50%", background: "radial-gradient(circle, rgba(0,229,255,0.05) 0%, transparent 70%)", pointerEvents: "none" }} />
            
            <h3 style={{ fontWeight: 800, fontSize: "1.3rem", margin: "0 0 0.5rem", color: "#F5FAFF", display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <Shield size={24} color="#00E5FF" />
              Assigned Patients Emergency Cards
            </h3>
            <p style={{ fontSize: "0.9rem", color: "#7A8FA0", marginBottom: "2rem" }}>
              Monitor and view the official emergency health profiles of your assigned patients.
            </p>

            {assignedPatients.length > 0 && (
              <div style={{ marginBottom: "2rem" }}>
                <input
                  type="text"
                  className="form-input profile-input-element"
                  placeholder="Search assigned patients by name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{ maxWidth: "400px" }}
                />
              </div>
            )}

            {assignedPatients.length === 0 ? (
              <div style={{ padding: "2rem", borderRadius: "12px", border: "1px dashed rgba(255,255,255,0.1)", textAlign: "center", color: "#526070" }}>
                No assigned patients found. Ask patients to link your email in their profile.
              </div>
            ) : filteredPatients.length === 0 ? (
              <div style={{ padding: "2rem", textAlign: "center", color: "#526070" }}>
                No patients match your search term.
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "1.5rem" }}>
                {filteredPatients.map((p) => (
                  <div key={p.id} style={{ background: "#081426", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "16px", padding: "1.5rem", display: "flex", flexDirection: "column", justifyContent: "space-between", position: "relative", overflow: "hidden" }}>
                    <div style={{ position: "absolute", top: 0, left: 0, width: "4px", height: "100%", background: "#00E5FF" }} />
                    
                    <div>
                      <h4 style={{ margin: "0 0 1rem", color: "#F5FAFF", fontWeight: 800, fontSize: "1.1rem" }}>{p.name}</h4>
                      
                      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", fontSize: "0.82rem", color: "#9FB3C8", marginBottom: "1.5rem" }}>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span style={{ color: "#7A8FA0" }}>Primary Phone:</span>
                          <strong style={{ color: "#E8F4FF" }}>{p.phone || "N/A"}</strong>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <span style={{ color: "#7A8FA0" }}>Blood Group:</span>
                          <span style={{ background: "rgba(239,68,68,0.15)", color: "#EF4444", padding: "2px 8px", borderRadius: "6px", fontWeight: 800, fontSize: "0.75rem", border: "1px solid rgba(239,68,68,0.3)" }}>
                            {p.blood_group || "Unknown"}
                          </span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span style={{ color: "#7A8FA0" }}>Allergies:</span>
                          <strong style={{ color: "#EF4444" }}>{p.allergies || "None reported"}</strong>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
                          <span style={{ color: "#7A8FA0", width: "100%" }}>Active Prescriptions:</span>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                            {p.current_medicines && p.current_medicines.length > 0 ? (
                              p.current_medicines.slice(0,3).map((m, idx) => (
                                <span key={idx} style={{ background: "rgba(0,229,255,0.08)", color: "#00E5FF", border: "1px solid rgba(0,229,255,0.2)", fontSize: "0.7rem", padding: "2px 6px", borderRadius: "6px" }}>
                                  {m}
                                </span>
                              ))
                            ) : (
                              <span style={{ fontSize: "0.8rem", color: "#526070", fontStyle: "italic" }}>None</span>
                            )}
                            {p.current_medicines && p.current_medicines.length > 3 && (
                              <span style={{ fontSize: "0.7rem", color: "#7A8FA0", padding: "2px" }}>+{p.current_medicines.length - 3} more</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: "1rem" }}>
                      <span style={{ fontSize: "0.7rem", background: "rgba(34,197,94,0.15)", color: "#22C55E", padding: "3px 8px", borderRadius: "99px", fontWeight: 800, border: "1px solid rgba(34,197,94,0.3)" }}>
                        CARD ACTIVE
                      </span>
                      <button onClick={() => handleOpenCard(p.id)} style={{ background: "rgba(0,229,255,0.1)", color: "#00E5FF", border: "1px solid rgba(0,229,255,0.3)", padding: "0.4rem 1rem", borderRadius: "8px", fontWeight: 700, fontSize: "0.75rem", cursor: "pointer", transition: "all 0.2s ease" }}>
                        View Full Card
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Modal Overlay */}
        {isModalOpen && (
          <div style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", backgroundColor: "rgba(5, 11, 24, 0.8)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000, backdropFilter: "blur(8px)" }}>
            <div style={{ width: "90%", maxWidth: "500px", background: "#0B1729", borderRadius: "20px", border: "1px solid rgba(0,229,255,0.2)", boxShadow: "0 25px 50px rgba(0,0,0,0.5)", overflow: "hidden", position: "relative" }}>
              
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "linear-gradient(90deg, #991B1B 0%, #DC2626 100%)", color: "#FFFFFF", padding: "1.25rem 1.75rem" }}>
                <h3 style={{ margin: 0, fontSize: "1rem", fontWeight: 900, letterSpacing: "0.05em", display: "flex", alignItems: "center", gap: "0.5rem" }}><Heart size={18} fill="#fff"/> PATIENT EMERGENCY CARD</h3>
                <button onClick={handleCloseCard} style={{ background: "transparent", border: "none", color: "#FFFFFF", fontSize: "1.5rem", cursor: "pointer", fontWeight: 700, padding: 0, lineHeight: 1 }}>&times;</button>
              </div>

              <div style={{ padding: "1.75rem" }}>
                {loadingCard && (
                  <div style={{ display: "flex", justifyContent: "center", padding: "2rem" }}>
                    <div className="spinner" style={{ borderColor: "rgba(0,229,255,0.2)", borderTopColor: "#00E5FF" }} />
                  </div>
                )}
                {cardError && (
                  <div className="alert alert-danger" style={{ marginBottom: "1rem" }}>{cardError}</div>
                )}
                {selectedCardData && (
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem", background: "rgba(239,68,68,0.1)", padding: "1rem", borderRadius: "12px", border: "1px solid rgba(239,68,68,0.2)" }}>
                      <span style={{ fontSize: "0.8rem", color: "#FCA5A5", fontWeight: 800, textTransform: "uppercase" }}>Blood Group:</span>
                      <span style={{ background: "#EF4444", color: "#FFFFFF", padding: "0.25rem 1rem", borderRadius: "8px", fontWeight: 900, fontSize: "1rem", boxShadow: "0 0 10px rgba(239,68,68,0.5)" }}>
                        {selectedCardData.blood_group || "O+"}
                      </span>
                    </div>

                    <h3 style={{ margin: "0 0 0.25rem", fontSize: "1.4rem", color: "#F5FAFF", fontWeight: 800 }}>{selectedCardData.patient_name}</h3>
                    <span style={{ fontSize: "0.85rem", color: "#9FB3C8", display: "block", marginBottom: "1.5rem" }}>Primary Phone: <strong style={{ color: "#E8F4FF" }}>{selectedCardData.phone || "N/A"}</strong></span>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", fontSize: "0.85rem", marginBottom: "1.5rem" }}>
                      <div style={{ background: "rgba(239,68,68,0.05)", padding: "1rem", borderRadius: "12px", border: "1px solid rgba(239,68,68,0.15)" }}>
                        <strong style={{ color: "#EF4444", display: "block", fontSize: "0.75rem", textTransform: "uppercase", marginBottom: "0.25rem" }}>Known Allergies</strong>
                        <span style={{ color: "#FCA5A5", fontWeight: 700, fontSize: "0.9rem" }}>{selectedCardData.allergies || "None reported"}</span>
                      </div>
                      <div style={{ background: "rgba(59,130,246,0.05)", padding: "1rem", borderRadius: "12px", border: "1px solid rgba(59,130,246,0.15)" }}>
                        <strong style={{ color: "#3B82F6", display: "block", fontSize: "0.75rem", textTransform: "uppercase", marginBottom: "0.25rem" }}>Medical Conditions</strong>
                        <span style={{ color: "#93C5FD", fontWeight: 700, fontSize: "0.9rem" }}>{selectedCardData.medical_conditions || "None reported"}</span>
                      </div>
                    </div>

                    <div style={{ marginBottom: "1.5rem" }}>
                      <strong style={{ fontSize: "0.75rem", color: "#7A8FA0", textTransform: "uppercase", display: "block", marginBottom: "0.5rem" }}>Current Active Prescriptions</strong>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                        {selectedCardData.current_medicines?.length > 0 ? (
                          selectedCardData.current_medicines.map((m, idx) => (
                            <span key={idx} style={{ background: "rgba(0,229,255,0.08)", border: "1px solid rgba(0,229,255,0.2)", color: "#00E5FF", padding: "0.3rem 0.75rem", borderRadius: "8px", fontSize: "0.75rem", fontWeight: 700 }}>{m}</span>
                          ))
                        ) : (
                          <span style={{ fontSize: "0.85rem", color: "#526070", fontStyle: "italic" }}>No active prescriptions</span>
                        )}
                      </div>
                    </div>

                    <div style={{ borderTop: "1px solid rgba(255,255,255,0.1)", paddingTop: "1.25rem", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
                      <div>
                        <span style={{ color: "#7A8FA0", display: "block", fontSize: "0.75rem", textTransform: "uppercase", marginBottom: "0.25rem", fontWeight: 700 }}>Emergency Contact</span>
                        <strong style={{ color: "#F5FAFF", display: "block", fontSize: "0.95rem", marginBottom: "0.25rem" }}>{selectedCardData.emergency_contact_name || "Caregiver"}</strong>
                        <div style={{ color: "#EF4444", fontWeight: 800 }}>{selectedCardData.emergency_contact_phone || "911"}</div>
                      </div>
                      <div>
                        <span style={{ color: "#7A8FA0", display: "block", fontSize: "0.75rem", textTransform: "uppercase", marginBottom: "0.25rem", fontWeight: 700 }}>Attending Doctor</span>
                        <strong style={{ color: "#F5FAFF", display: "block", fontSize: "0.95rem", marginBottom: "0.25rem" }}>{selectedCardData.doctor_name || "Dr. Jenkins"}</strong>
                        <div style={{ color: "#3B82F6", fontWeight: 800 }}>{selectedCardData.doctor_contact || "N/A"}</div>
                      </div>
                    </div>
                  </div>
                )}
                <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "2rem" }}>
                  <button onClick={handleCloseCard} style={{ background: "transparent", border: "1px solid rgba(255,255,255,0.2)", color: "#F5FAFF", padding: "0.6rem 1.5rem", borderRadius: "10px", fontWeight: 700, cursor: "pointer", transition: "all 0.2s ease" }}>
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </>
  );
};

export default EmergencyCard;
