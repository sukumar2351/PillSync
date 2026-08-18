import React from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, Home } from "lucide-react";

const NotFound = () => {
  return (
    <div style={{
      minHeight: "100vh",
      background: "#050B18",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "2rem"
    }}>
      <div style={{
        background: "#0B1729",
        border: "1px solid rgba(0,229,255,0.15)",
        borderRadius: "24px",
        padding: "4rem 2rem",
        maxWidth: "480px",
        width: "100%",
        boxShadow: "0 25px 50px rgba(0,0,0,0.5), 0 0 40px rgba(0,229,255,0.05)",
        textAlign: "center",
        position: "relative",
        overflow: "hidden"
      }}>
        <div style={{ position: "absolute", top: -50, right: -50, width: 200, height: 200, borderRadius: "50%", background: "radial-gradient(circle, rgba(0,229,255,0.05) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: -50, left: -50, width: 150, height: 150, borderRadius: "50%", background: "radial-gradient(circle, rgba(59,130,246,0.05) 0%, transparent 70%)", pointerEvents: "none" }} />
        
        <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ width: "80px", height: "80px", borderRadius: "20px", background: "rgba(0,229,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#00E5FF", border: "1px solid rgba(0,229,255,0.3)", marginBottom: "1.5rem" }}>
            <AlertTriangle size={40} />
          </div>
          
          <h1 style={{ fontSize: "5rem", fontWeight: 900, margin: "0 0 0.5rem", background: "linear-gradient(135deg, #00E5FF, #3B82F6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", lineHeight: 1 }}>
            404
          </h1>
          
          <h2 style={{ fontSize: "1.5rem", fontWeight: 800, color: "#F5FAFF", margin: "0 0 1rem" }}>
            Page Not Found
          </h2>
          
          <p style={{ fontSize: "0.95rem", color: "#9FB3C8", marginBottom: "2.5rem", lineHeight: 1.5 }}>
            The page you are looking for doesn't exist, has been removed, or is temporarily unavailable.
          </p>
          
          <Link to="/" style={{ background: "linear-gradient(135deg, #00E5FF, #3B82F6)", color: "#050B18", fontWeight: 800, padding: "0.9rem 2rem", borderRadius: "12px", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "0.5rem", transition: "all 0.2s ease", boxShadow: "0 10px 25px rgba(0,229,255,0.2)" }}>
            <Home size={18} style={{ transform: "translateY(-1px)" }} /> Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
