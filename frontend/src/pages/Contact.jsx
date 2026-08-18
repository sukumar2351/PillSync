import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity, ArrowLeft, Mail, Phone, MapPin, Send, HelpCircle, CheckCircle, ChevronDown, Clock, BookOpen, User
} from "lucide-react";

const Section = ({ children, style }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-40px" }}
    transition={{ duration: 0.8, ease: "easeInOut" }}
    style={style}
  >
    {children}
  </motion.div>
);

const FAQS = [
  { q: "How do I link a caregiver to my account?", a: "Go to your Profile settings, click the Caregiver Link option, enter your caregiver's registered email, and verify. Once validated, they will gain access to your adherence metrics." },
  { q: "Why did my SMS reminder fail?", a: "SMS reminders require a valid phone number formatted in E.164 (e.g., +919988776601). If you are using a Twilio Trial account, the destination number must also be verified in the Twilio Console." },
  { q: "Can I manage multiple medication timings?", a: "Yes, you can schedule doses for Morning, Afternoon, Evening, or Night. The dashboard generates logs for each active slot separately." },
  { q: "Is browser push notification secure?", a: "Yes. Push notifications run inside your local browser context using standard web notification APIs. No private information is sent over third-party notification networks." },
];

const Contact = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const temp = {};
    if (!name.trim()) temp.name = "Name is required";
    if (!email) {
      temp.email = "Email is required";
    } else if (!/\\S+@\\S+\\.\\S+/.test(email)) {
      temp.email = "Invalid email format";
    }
    if (!message.trim()) temp.message = "Message is required";
    
    setErrors(temp);
    return Object.keys(temp).length === 0;
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSuccess(true);
    setName("");
    setEmail("");
    setSubject("");
    setMessage("");
  };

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
          transition={{ duration: 1.5, ease: "easeInOut" }}
          style={{ position: "relative", zIndex: 1 }}
        >
          <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", background: "rgba(0,229,255,0.08)", padding: "0.4rem 1rem", borderRadius: "99px", border: "1px solid rgba(0,229,255,0.2)", marginBottom: "1.5rem" }}>
            <HelpCircle size={14} color="#00E5FF" />
            <span style={{ fontSize: "0.75rem", fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "#00E5FF" }}>Support Channels</span>
          </div>
          
          <h1 style={{ fontSize: "clamp(2.5rem, 6vw, 4rem)", fontWeight: 900, color: "#F5FAFF", letterSpacing: "-0.04em", margin: "0 0 1.5rem", lineHeight: 1.1 }}>
            Contact Us
          </h1>
          <p style={{ fontSize: "1.1rem", color: "#9FB3C8", maxWidth: 600, margin: "0 auto", lineHeight: 1.7 }}>
            If you have any questions, suggestions, or feedback about PillSync, feel free to contact me.
          </p>
        </motion.div>
      </section>

      {/* Main Grid */}
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "4rem 2rem" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "2.5rem", marginBottom: "5rem" }}>
          
          {/* Contact Details */}
          <Section>
            <div style={{ background: "#0B1729", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 20, padding: "2.5rem", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", boxShadow: "0 10px 30px rgba(0,0,0,0.3)", position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "4px", background: "#00E5FF" }} />
              <div>
                <h3 style={{ fontWeight: 800, marginBottom: "2rem", fontSize: "1.3rem", color: "#F5FAFF" }}>Developer Profile</h3>
                
                <div style={{ display: "flex", flexDirection: "column", gap: "1.75rem" }}>
                  {[
                    { icon: <User size={18} />, label: "Developer", val: "Sukumar Karnam" },
                    { icon: <Phone size={18} />, label: "Phone", val: "+91 XXXXXXXXXX" },
                    { icon: <Mail size={18} />, label: "Email", val: "your_email@example.com" },
                    { icon: <BookOpen size={18} />, label: "College / Education", val: "BCA Student · Nalanda Degree College" }
                  ].map((item, idx) => (
                    <div key={idx} style={{ display: "flex", gap: "1.25rem", alignItems: "flex-start" }}>
                      <div style={{ color: "#00E5FF", background: "rgba(0,229,255,0.1)", padding: "0.5rem", borderRadius: "8px", border: "1px solid rgba(0,229,255,0.2)" }}>{item.icon}</div>
                      <div>
                        <p style={{ fontSize: "0.72rem", color: "#7A8FA0", fontWeight: 700, textTransform: "uppercase", margin: "0 0 0.25rem", letterSpacing: "0.05em" }}>{item.label}</p>
                        <p style={{ fontSize: "0.95rem", color: "#E8F4FF", fontWeight: 700, margin: 0 }}>{item.val}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ marginTop: "2.5rem", paddingTop: "1.5rem", borderTop: "1px solid rgba(255,255,255,0.1)", display: "flex", gap: "1.25rem", alignItems: "center" }}>
                <div style={{ color: "#3B82F6", background: "rgba(59,130,246,0.1)", padding: "0.5rem", borderRadius: "8px", border: "1px solid rgba(59,130,246,0.2)" }}>
                  <Clock size={18} />
                </div>
                <div>
                  <p style={{ fontSize: "0.72rem", color: "#7A8FA0", fontWeight: 700, textTransform: "uppercase", margin: "0 0 0.25rem", letterSpacing: "0.05em" }}>Working Hours</p>
                  <p style={{ fontSize: "0.95rem", color: "#E8F4FF", fontWeight: 700, margin: 0 }}>Mon - Sat (9:00 AM - 6:00 PM)</p>
                </div>
              </div>
            </div>
          </Section>

          {/* Form */}
          <Section>
            <div style={{ background: "#081426", border: "1px solid rgba(0,229,255,0.15)", borderRadius: 20, padding: "2.5rem", boxShadow: "0 10px 30px rgba(0,0,0,0.4)" }}>
              <h3 style={{ fontWeight: 800, marginBottom: "2rem", fontSize: "1.3rem", color: "#F5FAFF" }}>Send Message</h3>

              {success && (
                <div className="alert alert-success" style={{ marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <CheckCircle size={18} />
                  <span>Message sent! We'll reply within 24 hours.</span>
                </div>
              )}

              <form onSubmit={handleSend} noValidate style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                <div>
                  <label className="form-label" style={{ color: "#9FB3C8", fontWeight: 600 }}>Full Name</label>
                  <input
                    type="text"
                    className="form-input profile-input-element"
                    placeholder="Sukumar Karnam"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    style={{ borderColor: errors.name ? "#EF4444" : "rgba(0,229,255,0.15)" }}
                  />
                  {errors.name && <div style={{ color: "#EF4444", fontSize: "0.75rem", marginTop: "0.25rem", fontWeight: 600 }}>{errors.name}</div>}
                </div>

                <div>
                  <label className="form-label" style={{ color: "#9FB3C8", fontWeight: 600 }}>Email Address</label>
                  <input
                    type="email"
                    className="form-input profile-input-element"
                    placeholder="your_email@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    style={{ borderColor: errors.email ? "#EF4444" : "rgba(0,229,255,0.15)" }}
                  />
                  {errors.email && <div style={{ color: "#EF4444", fontSize: "0.75rem", marginTop: "0.25rem", fontWeight: 600 }}>{errors.email}</div>}
                </div>

                <div>
                  <label className="form-label" style={{ color: "#9FB3C8", fontWeight: 600 }}>Subject</label>
                  <input
                    type="text"
                    className="form-input profile-input-element"
                    placeholder="General Inquiry / Feedback"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                  />
                </div>

                <div>
                  <label className="form-label" style={{ color: "#9FB3C8", fontWeight: 600 }}>Message</label>
                  <textarea
                    className="form-input profile-input-element"
                    rows={4}
                    placeholder="Describe your issue or query..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    style={{ resize: "vertical", borderColor: errors.message ? "#EF4444" : "rgba(0,229,255,0.15)" }}
                  />
                  {errors.message && <div style={{ color: "#EF4444", fontSize: "0.75rem", marginTop: "0.25rem", fontWeight: 600 }}>{errors.message}</div>}
                </div>

                <button type="submit" style={{ background: "linear-gradient(135deg, #00E5FF, #3B82F6)", color: "#050B18", border: "none", borderRadius: "10px", padding: "1rem", fontWeight: 800, fontSize: "0.95rem", cursor: "pointer", display: "flex", justifyContent: "center", alignItems: "center", gap: "0.5rem", marginTop: "0.5rem", boxShadow: "0 0 15px rgba(0,229,255,0.3)" }}>
                  <span>Send Message</span>
                  <Send size={18} />
                </button>
              </form>
            </div>
          </Section>
        </div>

        {/* FAQs */}
        <Section>
          <div style={{ background: "#0B1729", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 20, padding: "3rem", boxShadow: "0 10px 30px rgba(0,0,0,0.3)" }}>
            <h3 style={{ fontWeight: 800, fontSize: "1.5rem", marginBottom: "2rem", color: "#F5FAFF", display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <div style={{ width: 4, height: 24, background: "linear-gradient(180deg, #00E5FF, #3B82F6)", borderRadius: "2px" }} />
              FAQ Corner
            </h3>
            <div style={{ display: "flex", flexDirection: "column" }}>
              {FAQS.map((faq) => (
                <FAQItem key={faq.q} q={faq.q} a={faq.a} />
              ))}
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

// FAQ Item component
const FAQItem = ({ q, a }) => {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ borderBottom: "1px solid rgba(255,255,255,0.08)", padding: "1.25rem 0" }}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          width: "100%", background: "none", border: "none", cursor: "pointer",
          display: "flex", justifyContent: "space-between", alignItems: "center",
          textAlign: "left", color: open ? "#00E5FF" : "#F5FAFF", padding: 0
        }}
      >
        <span style={{ fontWeight: 700, fontSize: "1rem", transition: "color 0.2s" }}>{q}</span>
        <div style={{ background: open ? "rgba(0,229,255,0.1)" : "rgba(255,255,255,0.05)", padding: "0.4rem", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s" }}>
          <ChevronDown size={18} style={{ color: open ? "#00E5FF" : "#9FB3C8", transform: open ? "rotate(180deg)" : "none", transition: "transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)" }} />
        </div>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            style={{ overflow: "hidden" }}
          >
            <p style={{ color: "#9FB3C8", fontSize: "0.9rem", lineHeight: 1.6, marginTop: "1rem", marginBottom: 0, paddingRight: "2rem" }}>
              {a}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Contact;
