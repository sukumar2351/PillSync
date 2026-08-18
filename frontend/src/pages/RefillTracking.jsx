import React, { useState, useEffect } from "react";
import { 
  Package, CheckCircle2, AlertTriangle, ChevronRight, Activity, 
  RotateCw, Plus, Minus, Search, Filter, TrendingUp, Archive
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

const RefillTracking = ({ auth, onLogout }) => {
  const [medicines, setMedicines] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("all");

  const [showRefillModal, setShowRefillModal] = useState(false);
  const [selectedMed, setSelectedMed] = useState(null);
  const [refillQuantity, setRefillQuantity] = useState(30);
  const [isRefilling, setIsRefilling] = useState(false);

  const fetchMedicines = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("http://localhost:8000/api/medicines/", {
        headers: {
          "Authorization": `Bearer ${auth.token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setMedicines(data);
      } else {
        throw new Error("Failed to fetch medicines");
      }
    } catch (err) {
      setErrorMsg("Unable to load stock details. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMedicines();
    // eslint-disable-next-line
  }, [auth.token]);

  const handleRefillClick = (med) => {
    setSelectedMed(med);
    setRefillQuantity(med.quantity === 0 ? 30 : 30); // Default to 30
    setShowRefillModal(true);
  };

  const submitRefill = async (e) => {
    e.preventDefault();
    if (!selectedMed || refillQuantity <= 0) return;
    
    setIsRefilling(true);
    try {
      const res = await fetch(`http://localhost:8000/api/medicines/${selectedMed.id}/refill`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${auth.token}`
        },
        body: JSON.stringify({
          refill_quantity: parseInt(refillQuantity, 10)
        })
      });
      
      if (res.ok) {
        setSuccessMsg(`Successfully refilled ${selectedMed.name}!`);
        setShowRefillModal(false);
        fetchMedicines(); // Refresh stock
      } else {
        throw new Error("Failed to process refill");
      }
    } catch (err) {
      setErrorMsg("Error processing refill. Please try again.");
    } finally {
      setIsRefilling(false);
    }
  };

  // Filter & Search Logic
  const filteredMedicines = medicines.filter(m => {
    const matchesSearch = m.name.toLowerCase().includes(searchTerm.toLowerCase());
    let matchesFilter = true;
    if (filter === "low") matchesFilter = m.quantity > 0 && m.quantity <= m.low_stock_threshold;
    if (filter === "out") matchesFilter = m.quantity <= 0;
    if (filter === "sufficient") matchesFilter = m.quantity > m.low_stock_threshold;
    return matchesSearch && matchesFilter;
  });

  const lowStockCount = medicines.filter(m => m.quantity > 0 && m.quantity <= m.low_stock_threshold).length;
  const outOfStockCount = medicines.filter(m => m.quantity <= 0).length;

  return (
    <div className="app-container" style={{ display: "flex", height: "100vh", overflow: "hidden", backgroundColor: "#050B16", position: "relative" }}>
      {/* Background Orbs */}
      <div style={{ position: "absolute", top: "-10%", right: "-5%", width: "400px", height: "400px", background: "radial-gradient(circle, rgba(245,158,11,0.1) 0%, rgba(0,0,0,0) 70%)", borderRadius: "50%", pointerEvents: "none" }} />
      <div style={{ position: "absolute", bottom: "-10%", left: "-5%", width: "500px", height: "500px", background: "radial-gradient(circle, rgba(37,99,235,0.05) 0%, rgba(0,0,0,0) 70%)", borderRadius: "50%", pointerEvents: "none" }} />

      <Sidebar role={auth?.role} email={auth?.email} />

      <div className="main-content" style={{ flex: 1, display: "flex", flexDirection: "column", height: "100vh", overflowY: "auto", zIndex: 1 }}>
        <Navbar pageTitle="Refill Tracking" />

        <main className="content-area stagger-1" style={{ padding: "2rem", maxWidth: "1440px", margin: "0 auto", width: "100%" }}>
          
          {/* Header & Stats */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "2.5rem", flexWrap: "wrap", gap: "1rem" }}>
            <div>
              <h1 style={{ fontSize: "2rem", fontWeight: 800, color: "#F5FAFF", margin: "0 0 0.5rem 0" }}>Inventory & Refills</h1>
              <p style={{ color: "#7A8FA0", fontSize: "0.95rem", margin: 0, maxWidth: "600px", lineHeight: "1.5" }}>
                Monitor your medication stock levels, set low-stock thresholds, and manage your refills from one unified dashboard.
              </p>
            </div>

            <div style={{ display: "flex", gap: "1rem" }}>
              <div style={{ background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.2)", borderRadius: "12px", padding: "1rem 1.5rem", display: "flex", alignItems: "center", gap: "1rem" }}>
                <div style={{ width: 40, height: 40, borderRadius: "10px", background: "rgba(245,158,11,0.15)", color: "#F59E0B", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <AlertTriangle size={20} />
                </div>
                <div>
                  <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "#F59E0B", letterSpacing: "0.05em", textTransform: "uppercase" }}>Low Stock</div>
                  <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "#F5FAFF", lineHeight: 1 }}>{lowStockCount}</div>
                </div>
              </div>
              <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: "12px", padding: "1rem 1.5rem", display: "flex", alignItems: "center", gap: "1rem" }}>
                <div style={{ width: 40, height: 40, borderRadius: "10px", background: "rgba(239,68,68,0.15)", color: "#EF4444", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Archive size={20} />
                </div>
                <div>
                  <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "#EF4444", letterSpacing: "0.05em", textTransform: "uppercase" }}>Out of Stock</div>
                  <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "#F5FAFF", lineHeight: 1 }}>{outOfStockCount}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Filters & Search */}
          <div style={{ display: "flex", gap: "1rem", marginBottom: "2rem", flexWrap: "wrap" }}>
            <div style={{ position: "relative", flex: "1 1 300px" }}>
              <Search size={18} style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", color: "#4B5563" }} />
              <input 
                type="text" 
                placeholder="Search medicines by name..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: "100%", padding: "0.85rem 1rem 0.85rem 2.75rem",
                  background: "#0B1A2B", border: "1px solid #1E293B", borderRadius: "12px",
                  color: "#F5FAFF", fontSize: "0.95rem", outline: "none", transition: "all 0.2s"
                }}
              />
            </div>
            
            <div style={{ display: "flex", background: "#0B1A2B", border: "1px solid #1E293B", borderRadius: "12px", overflow: "hidden" }}>
              {[
                { id: "all", label: "All Stock" },
                { id: "low", label: "Low Stock" },
                { id: "out", label: "Out of Stock" },
                { id: "sufficient", label: "Sufficient" }
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setFilter(f.id)}
                  style={{
                    padding: "0.85rem 1.25rem", background: filter === f.id ? "#2563EB" : "transparent",
                    color: filter === f.id ? "#FFF" : "#7A8FA0", border: "none",
                    fontSize: "0.9rem", fontWeight: filter === f.id ? 700 : 500, cursor: "pointer", transition: "all 0.2s"
                  }}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Alert Messages */}
          <AnimatePresence>
            {errorMsg && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} style={{ marginBottom: "1.5rem", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", padding: "1rem", borderRadius: "10px", color: "#FCA5A5", display: "flex", justifyContent: "space-between" }}>
                <span>{errorMsg}</span>
                <span style={{ cursor: "pointer", fontWeight: "bold" }} onClick={() => setErrorMsg("")}>✕</span>
              </motion.div>
            )}
            {successMsg && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} style={{ marginBottom: "1.5rem", background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)", padding: "1rem", borderRadius: "10px", color: "#6EE7B7", display: "flex", justifyContent: "space-between" }}>
                <span>{successMsg}</span>
                <span style={{ cursor: "pointer", fontWeight: "bold" }} onClick={() => setSuccessMsg("")}>✕</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Medicines Grid */}
          {isLoading ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "1.5rem" }}>
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="skeleton" style={{ height: "200px", borderRadius: "16px" }} />
              ))}
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: "1.5rem" }}>
              {filteredMedicines.map(med => {
                const isOutOfStock = med.quantity <= 0;
                const isLowStock = med.quantity > 0 && med.quantity <= med.low_stock_threshold;
                const isSufficient = med.quantity > med.low_stock_threshold;
                
                let statusColor = "#10B981"; // Green
                let statusBg = "rgba(16,185,129,0.1)";
                let statusLabel = "Sufficient Stock";
                
                if (isOutOfStock) {
                  statusColor = "#EF4444";
                  statusBg = "rgba(239,68,68,0.1)";
                  statusLabel = "Out of Stock";
                } else if (isLowStock) {
                  statusColor = "#F59E0B";
                  statusBg = "rgba(245,158,11,0.1)";
                  statusLabel = "Low Stock";
                }

                // Calculate progress bar percentage
                // Assume 30 days is a standard full stock
                const maxStock = Math.max(med.quantity, 30);
                const progressPct = Math.min(100, Math.max(0, (med.quantity / maxStock) * 100));

                return (
                  <motion.div 
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    key={med.id} 
                    style={{ 
                      background: "#0B1A2B", 
                      border: "1px solid #1E293B", 
                      borderRadius: "16px", 
                      overflow: "hidden",
                      display: "flex",
                      flexDirection: "column",
                      boxShadow: "0 10px 30px rgba(0,0,0,0.2)"
                    }}
                    className="hover-card"
                  >
                    {/* Card Header */}
                    <div style={{ padding: "1.25rem", borderBottom: "1px solid rgba(255,255,255,0.03)", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <div>
                        <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 700, color: "#F5FAFF" }}>{med.name}</h3>
                        <span style={{ fontSize: "0.85rem", color: "#7A8FA0" }}>{med.dosage} • {med.frequency}</span>
                      </div>
                      <div style={{ background: statusBg, color: statusColor, padding: "0.3rem 0.6rem", borderRadius: "6px", fontSize: "0.7rem", fontWeight: 800, letterSpacing: "0.05em", textTransform: "uppercase" }}>
                        {statusLabel}
                      </div>
                    </div>

                    {/* Stock Details */}
                    <div style={{ padding: "1.25rem", flex: 1 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "0.5rem" }}>
                        <div>
                          <div style={{ fontSize: "0.75rem", color: "#7A8FA0", textTransform: "uppercase", fontWeight: 600, letterSpacing: "0.05em" }}>Current Stock</div>
                          <div style={{ fontSize: "2rem", fontWeight: 800, color: "#F5FAFF", lineHeight: 1, marginTop: "0.25rem" }}>
                            {med.quantity}
                          </div>
                        </div>
                        <div style={{ textAlign: "right" }}>
                          <div style={{ fontSize: "0.75rem", color: "#7A8FA0", marginBottom: "0.25rem" }}>Threshold</div>
                          <div style={{ fontSize: "1rem", fontWeight: 600, color: "#94A3B8" }}>{med.low_stock_threshold}</div>
                        </div>
                      </div>

                      {/* Visual Bar */}
                      <div style={{ height: "6px", background: "rgba(255,255,255,0.05)", borderRadius: "3px", overflow: "hidden", marginTop: "1rem", marginBottom: "0.5rem" }}>
                        <div style={{ height: "100%", width: `${progressPct}%`, background: statusColor, borderRadius: "3px" }} />
                      </div>
                      
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", color: "#4B5563" }}>
                        <span>Empty</span>
                        <span>Full</span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div style={{ padding: "1rem 1.25rem", background: "rgba(0,0,0,0.2)", display: "flex", gap: "0.75rem" }}>
                      <button 
                        onClick={() => handleRefillClick(med)}
                        className="btn btn-primary" 
                        style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", background: "#2563EB", border: "none", padding: "0.6rem" }}
                      >
                        <RotateCw size={16} /> Record Refill
                      </button>
                    </div>
                  </motion.div>
                );
              })}
              
              {filteredMedicines.length === 0 && (
                <div style={{ gridColumn: "1 / -1", padding: "4rem 2rem", textAlign: "center", background: "rgba(255,255,255,0.02)", borderRadius: "16px", border: "1px dashed rgba(255,255,255,0.1)" }}>
                  <Package size={48} color="#4B5563" style={{ marginBottom: "1rem" }} />
                  <h3 style={{ color: "#F5FAFF", margin: "0 0 0.5rem 0", fontSize: "1.25rem" }}>No medicines found</h3>
                  <p style={{ color: "#7A8FA0", margin: 0 }}>Adjust your search or filters to see stock levels.</p>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Refill Modal */}
      {showRefillModal && selectedMed && (
        <div className="modal-backdrop flex-center" style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", background: "rgba(0,0,0,0.7)", backdropFilter: "blur(6px)", zIndex: 1000 }}>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="card modal-content" style={{ width: "420px", padding: "2rem", borderRadius: "20px", background: "#0B1A2B", border: "1px solid #1E293B" }}>
            <h3 style={{ margin: "0 0 1.5rem 0", fontSize: "1.25rem", fontWeight: 800, color: "#F5FAFF" }}>Refill Medicine</h3>
            
            <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.5rem", padding: "1rem", background: "rgba(255,255,255,0.03)", borderRadius: "12px" }}>
              <div style={{ width: 48, height: 48, borderRadius: "12px", background: "rgba(37,99,235,0.15)", color: "#3B82F6", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Package size={24} />
              </div>
              <div>
                <div style={{ fontSize: "1.1rem", fontWeight: 700, color: "#F5FAFF" }}>{selectedMed.name}</div>
                <div style={{ fontSize: "0.85rem", color: "#7A8FA0" }}>Current Stock: <strong style={{ color: "#F5FAFF" }}>{selectedMed.quantity}</strong></div>
              </div>
            </div>

            <form onSubmit={submitRefill}>
              <div className="form-group" style={{ marginBottom: "1.5rem" }}>
                <label className="form-label" style={{ color: "#C8DCF0" }}>Refill Quantity Added</label>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <button type="button" onClick={() => setRefillQuantity(prev => Math.max(1, prev - 10))} style={{ background: "rgba(255,255,255,0.05)", border: "none", color: "#F5FAFF", width: 44, height: 44, borderRadius: "10px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Minus size={18} />
                  </button>
                  <input 
                    type="number" 
                    className="form-input" 
                    value={refillQuantity} 
                    onChange={(e) => setRefillQuantity(e.target.value)} 
                    min="1"
                    required
                    style={{ flex: 1, textAlign: "center", fontSize: "1.25rem", fontWeight: 700, background: "#1E293B", border: "1px solid #334155", color: "#FFF" }}
                  />
                  <button type="button" onClick={() => setRefillQuantity(prev => parseInt(prev || 0) + 10)} style={{ background: "rgba(255,255,255,0.05)", border: "none", color: "#F5FAFF", width: 44, height: 44, borderRadius: "10px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Plus size={18} />
                  </button>
                </div>
                <p style={{ fontSize: "0.8rem", color: "#7A8FA0", marginTop: "0.5rem", textAlign: "center" }}>
                  New Total: <strong style={{ color: "#10B981" }}>{selectedMed.quantity + parseInt(refillQuantity || 0, 10)}</strong>
                </p>
              </div>

              <div style={{ display: "flex", gap: "1rem", justifyContent: "flex-end" }}>
                <button type="button" onClick={() => setShowRefillModal(false)} className="btn btn-secondary" style={{ background: "transparent", color: "#94A3B8" }}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={isRefilling} style={{ background: "#2563EB", border: "none" }}>
                  {isRefilling ? "Processing..." : "Confirm Refill"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

    </div>
  );
};

export default RefillTracking;
