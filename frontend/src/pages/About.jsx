import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Activity, ArrowLeft, Target, Eye, Heart, Code, Clock, Award } from "lucide-react";

const Section = ({ children, style }) => (
  <motion.div
    initial={{ opacity: 0, y: 24 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-40px" }}
    transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
    style={style}
  >
    {children}
  </motion.div>
);

const About = () => {
  const techStack = [
    { name: "React 19", desc: "Frontend framework with Framer Motion", color: "#61DAFB" },
    { name: "Python FastAPI", desc: "High-performance async backend API", color: "#009688" },
    { name: "PostgreSQL", desc: "Relational database with SQLAlchemy ORM", color: "#336791" },
    { name: "JWT Auth", desc: "Secure token-based authentication", color: "#F59E0B" },
    { name: "Twilio SMS", desc: "Real SMS delivery to mobile numbers", color: "#F22F46" },
    { name: "Framer Motion", desc: "Premium animations and page transitions", color: "#8B5CF6" },
  ];

  const milestones = [
    { label: "Milestone 1", date: "June 2026", title: "Foundation & Auth", desc: "User registration, JWT login, role-based dashboards (Patient, Caregiver, Admin), PostgreSQL schema.", done: true },
    { label: "Milestone 2", date: "July 2026", title: "Medicine & SMS", desc: "Medicine CRUD, reminder scheduling, Twilio SMS integration, notification settings, adherence history.", done: true },
    { label: "Milestone 3", date: "TBD", title: "Predictive Analytics", desc: "Advanced compliance prediction, smart scheduling suggestions, caregiver alerts, analytics dashboard.", done: false },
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
        <div style={{ position: "absolute", top: "20%", left: "15%", width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle, rgba(0,229,255,0.08) 0%, transparent 60%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: "10%", right: "15%", width: 250, height: 250, borderRadius: "50%", background: "radial-gradient(circle, rgba(59,130,246,0.06) 0%, transparent 60%)", pointerEvents: "none" }} />
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          style={{ position: "relative", zIndex: 1 }}
        >
          <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", background: "rgba(0,229,255,0.08)", padding: "0.4rem 1rem", borderRadius: "99px", border: "1px solid rgba(0,229,255,0.2)", marginBottom: "1.5rem" }}>
            <Activity size={14} color="#00E5FF" />
            <span style={{ fontSize: "0.75rem", fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "#00E5FF" }}>About Us</span>
          </div>
          
          <h1 style={{ fontSize: "clamp(2.5rem, 6vw, 4rem)", fontWeight: 900, color: "#F5FAFF", letterSpacing: "-0.04em", margin: "0 0 1.5rem", lineHeight: 1.1 }}>
            About <span style={{ background: "linear-gradient(135deg, #00E5FF, #3B82F6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>PillSync</span>
          </h1>
          <p style={{ fontSize: "1.1rem", color: "#9FB3C8", maxWidth: 650, margin: "0 auto", lineHeight: 1.7 }}>
            A professional healthcare platform built to eliminate medication non-adherence through intelligent reminders, caregiver oversight, and real-time tracking.
          </p>
        </motion.div>
      </section>

      {/* Mission / Vision / Goal */}
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "4rem 2rem" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1.5rem", marginBottom: "5rem" }}>
          {[
            { icon: <Target size={24} />, color: "#3B82F6", title: "Our Mission", text: "To reduce medication non-adherence by providing patients, caregivers, and healthcare providers with a reliable, secure, and intelligent medication tracking platform." },
            { icon: <Eye size={24} />, color: "#00E5FF", title: "Our Vision", text: "A world where every patient takes the right medicine at the right time — empowered by technology, supported by caregivers, and guided by advanced analytics." },
            { icon: <Heart size={24} />, color: "#22C55E", title: "Our Goal", text: "Build a production-ready healthcare SaaS platform that can scale to thousands of patients while maintaining the highest standards of privacy and security." },
          ].map((c) => (
            <Section key={c.title}>
              <div style={{
                background: "#0B1729",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 20, padding: "2.5rem",
                boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
                height: "100%", position: "relative", overflow: "hidden"
              }}>
                <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "4px", background: c.color }} />
                <div style={{ width: 52, height: 52, borderRadius: 14, background: `${c.color}15`, color: c.color, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "1.5rem", border: `1px solid ${c.color}30` }}>
                  {c.icon}
                </div>
                <h3 style={{ fontWeight: 800, marginBottom: "1rem", color: "#F5FAFF", fontSize: "1.25rem" }}>{c.title}</h3>
                <p style={{ color: "#7A8FA0", lineHeight: 1.7, fontSize: "0.95rem", margin: 0 }}>{c.text}</p>
              </div>
            </Section>
          ))}
        </div>

        {/* Tech Stack */}
        <Section style={{ marginBottom: "5rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
            <div style={{ width: 4, height: 20, background: "linear-gradient(180deg, #00E5FF, #3B82F6)", borderRadius: "2px" }} />
            <p style={{ fontSize: "0.85rem", fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "#00E5FF", margin: 0 }}>Technology</p>
          </div>
          <h2 style={{ fontSize: "2rem", fontWeight: 900, marginBottom: "2.5rem", color: "#F5FAFF" }}>Built With Modern Technology</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "1.5rem" }}>
            {techStack.map((t) => (
              <motion.div key={t.name} whileHover={{ y: -4 }} style={{
                background: "#0B1729", border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 16, padding: "1.5rem",
                borderLeft: `4px solid ${t.color}`,
                boxShadow: "0 5px 15px rgba(0,0,0,0.2)"
              }}>
                <p style={{ fontWeight: 800, color: t.color, marginBottom: "0.5rem", fontSize: "1.05rem" }}>{t.name}</p>
                <p style={{ color: "#7A8FA0", fontSize: "0.85rem", margin: 0, lineHeight: 1.5 }}>{t.desc}</p>
              </motion.div>
            ))}
          </div>
        </Section>

        {/* Timeline */}
        <Section style={{ marginBottom: "5rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
            <div style={{ width: 4, height: 20, background: "linear-gradient(180deg, #00E5FF, #3B82F6)", borderRadius: "2px" }} />
            <p style={{ fontSize: "0.85rem", fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "#00E5FF", margin: 0 }}>Timeline</p>
          </div>
          <h2 style={{ fontSize: "2rem", fontWeight: 900, marginBottom: "3rem", color: "#F5FAFF" }}>Project Milestones</h2>
          <div style={{ position: "relative", paddingLeft: "2.5rem" }}>
            <div style={{ position: "absolute", left: "0.75rem", top: 0, bottom: 0, width: 2, background: "rgba(255,255,255,0.1)" }} />
            {milestones.map((m, i) => (
              <motion.div
                key={m.label}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                style={{ marginBottom: "2.5rem", position: "relative" }}
              >
                <div style={{
                  position: "absolute", left: "-3.25rem", top: "1rem",
                  width: 16, height: 16, borderRadius: "50%",
                  background: m.done ? "linear-gradient(135deg, #00E5FF, #3B82F6)" : "#0B1729",
                  border: `2px solid ${m.done ? "#00E5FF" : "rgba(255,255,255,0.2)"}`,
                  boxShadow: m.done ? "0 0 15px rgba(0,229,255,0.5)" : "none",
                  zIndex: 2
                }} />
                <div style={{
                  background: "#081426", border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: 16, padding: "2rem", boxShadow: "0 10px 30px rgba(0,0,0,0.3)"
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1rem", flexWrap: "wrap" }}>
                    <span style={{
                      fontSize: "0.75rem", fontWeight: 800, padding: "4px 12px",
                      borderRadius: 99, textTransform: "uppercase", letterSpacing: "0.05em",
                      background: m.done ? "rgba(0,229,255,0.1)" : "rgba(255,255,255,0.05)",
                      border: `1px solid ${m.done ? "rgba(0,229,255,0.2)" : "rgba(255,255,255,0.1)"}`,
                      color: m.done ? "#00E5FF" : "#7A8FA0",
                    }}>{m.label}</span>
                    <span style={{ fontSize: "0.85rem", color: "#9FB3C8", fontWeight: 600 }}>{m.date}</span>
                    {m.done && <span style={{ fontSize: "0.75rem", fontWeight: 800, color: "#22C55E", padding: "3px 10px", background: "rgba(34,197,94,0.1)", borderRadius: 99, border: "1px solid rgba(34,197,94,0.2)" }}>✓ COMPLETED</span>}
                  </div>
                  <h3 style={{ fontWeight: 800, marginBottom: "0.75rem", color: "#F5FAFF", fontSize: "1.2rem" }}>{m.title}</h3>
                  <p style={{ color: "#7A8FA0", fontSize: "0.95rem", lineHeight: 1.6, margin: 0 }}>{m.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </Section>

        {/* Developer */}
        <Section>
          <div style={{
            background: "linear-gradient(135deg, #081426, #0B1729)",
            border: "1px solid rgba(0,229,255,0.2)",
            borderRadius: 24, padding: "4rem 2rem", textAlign: "center",
            boxShadow: "0 20px 50px rgba(0,0,0,0.4), inset 0 0 40px rgba(0,229,255,0.02)"
          }}>
            <div style={{ width: 80, height: 80, borderRadius: "50%", background: "rgba(0,229,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1.5rem", border: "1px solid rgba(0,229,255,0.3)" }}>
              <Award size={40} style={{ color: "#00E5FF" }} />
            </div>
            <h3 style={{ fontWeight: 900, fontSize: "1.75rem", marginBottom: "0.5rem", color: "#F5FAFF" }}>Sukumar Karnam</h3>
            <p style={{ fontSize: "0.85rem", fontWeight: 800, color: "#00E5FF", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "0.5rem" }}>Full Stack Developer</p>
            <p style={{ fontSize: "0.95rem", color: "#9FB3C8", fontWeight: 600, marginBottom: "2rem" }}>BCA Student · Nalanda Degree College</p>
            
            <p style={{ color: "#7A8FA0", fontSize: "1.05rem", marginBottom: "2.5rem", lineHeight: 1.7, maxWidth: 600, margin: "0 auto 2.5rem" }}>
              PillSync is developed as part of the Infosys Springboard Internship program, demonstrating full-stack healthcare application development with industry best practices.
            </p>
            <span style={{ fontSize: "0.85rem", fontWeight: 800, padding: "8px 24px", borderRadius: 99, background: "linear-gradient(135deg, #00E5FF, #3B82F6)", color: "#050B18", boxShadow: "0 5px 15px rgba(0,229,255,0.3)" }}>v2.0 — Milestone 2</span>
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

export default About;
