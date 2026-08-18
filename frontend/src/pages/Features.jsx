import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Activity, ArrowLeft, Pill, MessageSquare, Bell, BarChart3, Users, Shield, Cpu, Zap, Star
} from "lucide-react";

const Section = ({ children, style }) => (
  <motion.div
    initial={{ opacity: 0, y: 24 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-40px" }}
    transition={{ duration: 0.5 }}
    style={style}
  >
    {children}
  </motion.div>
);

const Features = () => {
  const coreFeatures = [
    { icon: <Pill size={28} />, color: "#3B82F6", title: "Medicine Reminder", desc: "Easily schedule daily doses, specify quantities, frequency metrics, and check physical med parameters.", details: ["Detailed Dosages", "Custom Intervals", "Stock Count Alerts"] },
    { icon: <MessageSquare size={28} />, color: "#00E5FF", title: "SMS Reminder", desc: "No more mock alerts. Get real, live SMS reminder dispatches powered by Twilio directly to your registered phone number.", details: ["Twilio Live Dispatch", "E.164 Validation", "Failover Audit Trail"] },
    { icon: <Bell size={28} />, color: "#8B5CF6", title: "Browser Notification", desc: "Receive immediate browser push notifications when a dose is due. Fully integrated with patient schedules.", details: ["Zero Install Needed", "Audio Alert Chimes", "Instant Syncing"] },
    { icon: <BarChart3 size={28} />, color: "#22C55E", title: "Medication History", desc: "Log schedules as 'Taken' or 'Missed'. The platform records history and computes adherence percentages.", details: ["Daily Checklists", "Adherence Analytics", "Missed Dose Logging"] },
    { icon: <Users size={28} />, color: "#F59E0B", title: "Caregiver Dashboard", desc: "Link caregivers to patient accounts. Caregivers can view logs, history, and adherence statistics in real-time.", details: ["Adherence Reports", "Email Link Checks", "Patient Profile Views"] },
  ];

  const aiFeatures = [
    { icon: <Cpu size={24} />, title: "OCR Scanner", desc: "Scan medicine labels to auto-extract dosage instructions and auto-populate medicine profile fields." },
    { icon: <Zap size={24} />, title: "Smart Features", desc: "Predictive models analyzing future adherence patterns and recommending optimal scheduling structures." },
  ];


  return (
    <div style={{ minHeight: "100vh", background: "#050B18" }}>
      {/* Navbar */}
      <header style={{
        background: "rgba(5, 11, 24, 0.8)", borderBottom: "1px solid rgba(0,229,255,0.15)",
        padding: "0 2rem", height: 64, display: "flex", alignItems: "center", justifyContent: "space-between",
        position: "sticky", top: 0, zIndex: 100, backdropFilter: "blur(12px)",
      }}>
        <Link to="/" style={{ display: "flex", alignItems: "center", gap: "0.5rem", textDecoration: "none" }}>
          <ArrowLeft size={16} style={{ color: "#9FB3C8" }} />
          <span style={{ fontWeight: 700, color: "#9FB3C8", fontSize: "0.875rem" }}>Back to Home</span>
        </Link>
        <Link to="/" style={{ display: "flex", alignItems: "center", gap: "0.5rem", textDecoration: "none" }}>
          <div style={{ width: 30, height: 30, borderRadius: 8, background: "linear-gradient(135deg, #00E5FF, #3B82F6)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 10px rgba(0,229,255,0.4)" }}>
            <Activity size={16} color="#050B18" />
          </div>
          <span style={{ fontWeight: 900, color: "#F5FAFF", fontSize: "1.1rem", letterSpacing: "-0.02em" }}>PillSync</span>
        </Link>
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <Link to="/login"><button style={{ padding: "0.4rem 1.25rem", borderRadius: 8, background: "transparent", border: "1px solid rgba(0,229,255,0.2)", cursor: "pointer", fontWeight: 700, fontSize: "0.85rem", color: "#F5FAFF", transition: "all 0.2s ease" }}>Login</button></Link>
          <Link to="/register"><button style={{ padding: "0.4rem 1.25rem", borderRadius: 8, background: "linear-gradient(135deg, #00E5FF, #3B82F6)", border: "none", cursor: "pointer", fontWeight: 800, fontSize: "0.85rem", color: "#050B18", boxShadow: "0 0 10px rgba(0,229,255,0.3)" }}>Register</button></Link>
        </div>
      </header>

      {/* Hero */}
      <section style={{
        background: "linear-gradient(160deg, #081426 0%, #0a1628 50%, #050B18 100%)",
        padding: "5rem 2rem",
        textAlign: "center",
        position: "relative",
        overflow: "hidden",
        borderBottom: "1px solid rgba(0,229,255,0.1)",
      }}>
        <div style={{ position: "absolute", top: "20%", left: "15%", width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle, rgba(0,229,255,0.08) 0%, transparent 60%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: "10%", right: "15%", width: 350, height: 350, borderRadius: "50%", background: "radial-gradient(circle, rgba(59,130,246,0.06) 0%, transparent 60%)", pointerEvents: "none" }} />
        
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          style={{ position: "relative", zIndex: 1 }}
        >
          <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", background: "rgba(0,229,255,0.08)", padding: "0.4rem 1rem", borderRadius: "99px", border: "1px solid rgba(0,229,255,0.2)", marginBottom: "1.5rem" }}>
            <Zap size={14} color="#00E5FF" />
            <span style={{ fontSize: "0.75rem", fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "#00E5FF" }}>Platform Features</span>
          </div>
          
          <h1 style={{ fontSize: "clamp(2.5rem, 6vw, 4rem)", fontWeight: 900, color: "#F5FAFF", letterSpacing: "-0.04em", margin: "0 0 1.5rem", lineHeight: 1.1 }}>
            Built for Adherence
          </h1>
          <p style={{ fontSize: "1.1rem", color: "#9FB3C8", maxWidth: 650, margin: "0 auto", lineHeight: 1.7 }}>
            Explore the powerful modules engineered in Milestone 2. Designed to connect patient schedules to live notification systems.
          </p>
        </motion.div>
      </section>

      {/* Grid of features */}
      <div style={{ maxWidth: 1160, margin: "0 auto", padding: "4rem 2rem" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "2rem", marginBottom: "5rem" }}>
          {coreFeatures.map((f, i) => (
            <Section key={f.title}>
              <div style={{
                background: "#0B1729", border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 20, padding: "2.5rem", height: "100%",
                display: "flex", flexDirection: "column", justifyContent: "space-between",
                boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
                position: "relative",
                overflow: "hidden"
              }}>
                <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "4px", background: f.color }} />
                
                <div>
                  <div style={{ width: 52, height: 52, borderRadius: 14, background: `${f.color}15`, color: f.color, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "1.5rem", border: `1px solid ${f.color}30` }}>
                    {f.icon}
                  </div>
                  <h3 style={{ fontSize: "1.25rem", fontWeight: 800, marginBottom: "1rem", color: "#F5FAFF" }}>{f.title}</h3>
                  <p style={{ color: "#7A8FA0", fontSize: "0.95rem", lineHeight: 1.6, marginBottom: "2rem" }}>{f.desc}</p>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem" }}>
                  {f.details.map((d) => (
                    <span key={d} style={{ fontSize: "0.75rem", fontWeight: 700, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#C8DCF0", padding: "4px 12px", borderRadius: 99 }}>
                      {d}
                    </span>
                  ))}
                </div>
              </div>
            </Section>
          ))}
        </div>

        {/* AI Features coming soon */}
        <Section>
          <div style={{
            background: "linear-gradient(135deg, #081426, #0B1729)",
            border: "1px solid rgba(0,229,255,0.2)",
            borderRadius: 24, padding: "3rem 2.5rem", textAlign: "center",
            position: "relative",
            overflow: "hidden"
          }}>
            <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", width: "100%", height: "100%", background: "radial-gradient(ellipse at center, rgba(0,229,255,0.05) 0%, transparent 60%)", pointerEvents: "none" }} />
            
            <div style={{ position: "relative", zIndex: 1 }}>
              <h2 style={{ fontSize: "1.75rem", fontWeight: 900, marginBottom: "0.5rem", color: "#F5FAFF" }}>Future Intelligence</h2>
              <p style={{ color: "#9FB3C8", fontSize: "0.95rem", marginBottom: "3rem" }}>Milestone 3 Roadmap &amp; Advanced Analytics Integration Plans</p>
              
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1.5rem", textAlign: "left" }}>
                {aiFeatures.map((ai) => (
                  <div key={ai.title} style={{ background: "#050B18", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, padding: "1.5rem", position: "relative" }}>
                    <div style={{ color: "#00E5FF", marginBottom: "1rem" }}>{ai.icon}</div>
                    <h4 style={{ fontWeight: 800, fontSize: "1.05rem", marginBottom: "0.5rem", color: "#F5FAFF" }}>{ai.title}</h4>
                    <p style={{ color: "#7A8FA0", fontSize: "0.85rem", lineHeight: 1.6, margin: 0 }}>{ai.desc}</p>
                    <span style={{ position: "absolute", top: 16, right: 16, fontSize: "0.65rem", fontWeight: 800, padding: "3px 10px", background: "rgba(0,229,255,0.15)", border: "1px solid rgba(0,229,255,0.3)", color: "#00E5FF", borderRadius: 99, letterSpacing: "0.05em" }}>COMING SOON</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Section>
      </div>

      {/* Footer */}
      <footer style={{ background: "#081426", borderTop: "1px solid rgba(0,229,255,0.1)", padding: "2rem", textAlign: "center" }}>
        <p style={{ color: "#7A8FA0", fontSize: "0.85rem", fontWeight: 600 }}>© 2026 PillSync. All rights reserved. | <Link to="/" style={{ color: "#00E5FF", textDecoration: "none" }}>Return to Home</Link></p>
      </footer>
    </div>
  );
};

export default Features;
