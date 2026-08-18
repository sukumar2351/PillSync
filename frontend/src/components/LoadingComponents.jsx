import React from "react";
import { motion } from "framer-motion";

/**
 * 1. LoadingSpinner
 * A professional medical-inspired dual rotating ring spinner.
 */
export const LoadingSpinner = ({ size = 40, color = "#2563EB" }) => {
  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          border: `3px solid rgba(37, 99, 235, 0.1)`,
          borderTop: `3px solid ${color}`,
          borderRight: `3px solid ${color}`,
          boxSizing: "border-box"
        }}
      />
    </div>
  );
};

/**
 * 2. LoadingSkeleton
 * Lightweight pulse-shimmer bones for lists, text, and cards.
 */
export const LoadingSkeleton = ({ type = "card", rows = 3 }) => {
  const shimmerStyle = {
    background: "linear-gradient(90deg, var(--bg-secondary) 25%, var(--border) 50%, var(--bg-secondary) 75%)",
    backgroundSize: "200% 100%",
    borderRadius: "12px",
    animation: "shimmerWave 1.5s infinite linear",
    marginBottom: "1rem"
  };

  if (type === "text") {
    return (
      <div style={{ width: "100%" }}>
        {[...Array(rows)].map((_, i) => (
          <div
            key={i}
            style={{
              ...shimmerStyle,
              height: "16px",
              width: i === rows - 1 ? "60%" : "95%"
            }}
          />
        ))}
      </div>
    );
  }

  if (type === "list") {
    return (
      <div style={{ width: "100%" }}>
        {[...Array(rows)].map((_, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "1rem",
              padding: "1rem",
              borderBottom: "1px solid var(--border)"
            }}
          >
            <div style={{ ...shimmerStyle, width: "40px", height: "40px", borderRadius: "50%", marginBottom: 0 }} />
            <div style={{ flex: 1 }}>
              <div style={{ ...shimmerStyle, height: "14px", width: "40%", marginBottom: "0.5rem" }} />
              <div style={{ ...shimmerStyle, height: "10px", width: "70%", marginBottom: 0 }} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Default Card Skeleton
  return (
    <div style={{
      background: "var(--bg-card)",
      border: "1px solid var(--border)",
      borderRadius: "16px",
      padding: "1.5rem",
      width: "100%",
      boxShadow: "var(--shadow-sm)"
    }}>
      <div style={{ ...shimmerStyle, width: "30%", height: "20px", marginBottom: "1rem" }} />
      <div style={{ ...shimmerStyle, width: "80%", height: "14px", marginBottom: "0.75rem" }} />
      <div style={{ ...shimmerStyle, width: "60%", height: "14px", marginBottom: "1.25rem" }} />
      <div style={{ display: "flex", gap: "0.75rem" }}>
        <div style={{ ...shimmerStyle, width: "80px", height: "32px", borderRadius: "8px", marginBottom: 0 }} />
        <div style={{ ...shimmerStyle, width: "60px", height: "32px", borderRadius: "8px", marginBottom: 0 }} />
      </div>
    </div>
  );
};

/**
 * 3. PageLoader
 * Full page frosted glass loading overlay with a pulsing medical cross/heartbeat.
 */
export const PageLoader = ({ message = "Loading PillSync..." }) => {
  return (
    <div style={{
      position: "fixed",
      inset: 0,
      background: "rgba(10, 14, 26, 0.7)",
      backdropFilter: "blur(12px)",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center",
      zIndex: 9999,
      color: "#FFFFFF"
    }}>
      <div style={{ position: "relative", marginBottom: "1.5rem" }}>
        <LoadingSpinner size={64} color="#3B82F6" />
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
          style={{
            position: "absolute",
            top: "calc(50% - 10px)",
            left: "calc(50% - 10px)",
            width: "20px",
            height: "20px",
            background: "#10B981",
            clipPath: "polygon(35% 0%, 65% 0%, 65% 35%, 100% 35%, 100% 65%, 65% 65%, 65% 100%, 35% 100%, 35% 65%, 0% 65%, 0% 35%, 35% 35%)"
          }}
        />
      </div>
      <motion.p
        initial={{ opacity: 0.6 }}
        animate={{ opacity: [0.6, 1, 0.6] }}
        transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
        style={{
          margin: 0,
          fontSize: "1.1rem",
          fontWeight: 600,
          letterSpacing: "0.03em",
          color: "#E2E8F0"
        }}
      >
        {message}
      </motion.p>
    </div>
  );
};
