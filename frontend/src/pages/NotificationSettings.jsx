import React, { useEffect, useState } from "react";
import { medicineService, userService } from "../services/api";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

const NotificationSettings = ({ auth, setAuth }) => {
  const [emailEnabled, setEmailEnabled] = useState(false);
  const [browserNotifications, setBrowserNotifications] = useState(true);
  const [notificationFrequency, setNotificationFrequency] = useState("Daily");
  
  // New States for use_primary_email and reminder_email
  const [usePrimaryEmail, setUsePrimaryEmail] = useState(true);
  const [reminderEmail, setReminderEmail] = useState("");
  
  // States for editing Primary Email
  const [isEditingPrimaryEmail, setIsEditingPrimaryEmail] = useState(false);
  const [newPrimaryEmail, setNewPrimaryEmail] = useState(auth.email || "");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Email status panel fields
  const [lastEmailSent, setLastEmailSent] = useState("");
  const [deliveryStatus, setDeliveryStatus] = useState("");
  const [smtpServer, setSmtpServer] = useState("");
  const [emailRecipient, setEmailRecipient] = useState("");
  const [emailError, setEmailError] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [updatingEmail, setUpdatingEmail] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [emailUpdateSuccess, setEmailUpdateSuccess] = useState("");
  const [emailUpdateError, setEmailUpdateError] = useState("");

  // Safely parse error details
  const parseErrorMessage = (err) => {
    console.error("[NotificationSettings] Request failed:", err);
    if (err.response?.data?.detail) {
      const detail = err.response.data.detail;
      if (typeof detail === "string") return detail;
      if (Array.isArray(detail)) return detail.map((d) => `${d.loc ? d.loc.join(".") : ""}: ${d.msg}`).join(", ");
      return JSON.stringify(detail);
    }
    return err.message || "An unexpected error occurred.";
  };

  const populateFromData = (data) => {
    setEmailEnabled(data.email_enabled ?? false);
    setBrowserNotifications(data.browser_notifications ?? true);
    setNotificationFrequency(data.notification_frequency || "Daily");
    setUsePrimaryEmail(data.use_primary_email ?? true);
    setReminderEmail(data.reminder_email || "");
    setLastEmailSent(data.last_email_sent ? new Date(data.last_email_sent).toLocaleString() : "No Email sent yet");
    setDeliveryStatus(data.delivery_status || "Not configured");
    setSmtpServer(data.email_message_sid || "Gmail-SMTP");
    setEmailRecipient(data.email_recipient || "");
    setEmailError(data.email_error || "");
  };

  const fetchSettings = async () => {
    console.log("[NotificationSettings] Fetching settings...");
    try {
      const data = await medicineService.getNotificationSettings();
      console.log("[NotificationSettings] Settings loaded:", data);
      populateFromData(data);
    } catch (err) {
      setErrorMsg(`Failed to load settings: ${parseErrorMessage(err)}`);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
    setNewPrimaryEmail(auth.email || "");
  }, [auth.email]);

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    console.log("[NotificationSettings] Save Preferences clicked.");
    setSaving(true);
    setSuccessMsg("");
    setErrorMsg("");

    // Validate custom email if usePrimaryEmail is OFF
    if (emailEnabled && !usePrimaryEmail && !reminderEmail) {
      setErrorMsg("A custom reminder email is required when Email Reminders are enabled and 'Use Primary Email' is toggled off.");
      setSaving(false);
      return;
    }

    try {
      const payload = {
        use_primary_email: usePrimaryEmail,
        reminder_email: usePrimaryEmail ? auth.email : reminderEmail,
        email_enabled: emailEnabled,
        browser_notifications: browserNotifications,
        notification_frequency: notificationFrequency,
        notification_preference: notificationFrequency,
      };
      console.log("[NotificationSettings] PUT payload:", payload);
      const updated = await medicineService.updateNotificationSettings(payload);
      console.log("[NotificationSettings] PUT response:", updated);
      setSuccessMsg("Notification preferences saved successfully.");
      populateFromData(updated);
    } catch (err) {
      setErrorMsg(`Save failed: ${parseErrorMessage(err)}`);
    } finally {
      setSaving(false);
    }
  };

  const handleTestEmail = async () => {
    console.log("[NotificationSettings] Send Test Email clicked.");
    setTesting(true);
    setSuccessMsg("");
    setErrorMsg("");

    try {
      console.log("[NotificationSettings] POST test-email...");
      const res = await medicineService.sendTestEmail();
      console.log("[NotificationSettings] Test Email response:", res);

      setSuccessMsg(
        `✓ Real verification email sent successfully! Status: ${res.delivery_status || "sent"} | To: ${res.recipient}`
      );
      setSmtpServer(res.provider || "Gmail-SMTP");
      setDeliveryStatus(res.delivery_status || "sent");
      setEmailRecipient(res.recipient);
      setEmailError("");
      setLastEmailSent(new Date().toLocaleString());
    } catch (err) {
      const parsed = parseErrorMessage(err);
      setErrorMsg(`Email failed: ${parsed}`);
    } finally {
      setTesting(false);
    }
  };

  const handleUpdatePrimaryEmail = async (e) => {
    e.preventDefault();
    setEmailUpdateError("");
    setEmailUpdateSuccess("");
    setUpdatingEmail(true);

    // Simple format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newPrimaryEmail)) {
      setEmailUpdateError("Invalid email format.");
      setUpdatingEmail(false);
      return;
    }

    if (!confirmPassword) {
      setEmailUpdateError("Current password is required to update email address.");
      setUpdatingEmail(false);
      return;
    }

    try {
      const res = await userService.updateEmail(newPrimaryEmail, confirmPassword);
      setEmailUpdateSuccess("Primary Email updated successfully!");
      setIsEditingPrimaryEmail(false);
      setConfirmPassword("");
      
      // Update global context & localStorage
      localStorage.setItem("email", newPrimaryEmail);
      if (setAuth) {
        setAuth((prev) => ({ ...prev, email: newPrimaryEmail }));
      }
    } catch (err) {
      setEmailUpdateError(parseErrorMessage(err));
    } finally {
      setUpdatingEmail(false);
    }
  };

  if (isLoading) {
    return <div style={{ padding: "2rem", color: "#C8DCF0" }}>Loading settings...</div>;
  }

  const statusOk = deliveryStatus && deliveryStatus.toLowerCase() === "sent";

  return (
    <>
      <div style={{ maxWidth: "1200px", margin: "0 auto", paddingBottom: "4rem", display: "flex", flexDirection: "column", gap: "1.75rem" }}>
        
        {successMsg && (
          <div className="alert alert-success stagger-1" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span>{successMsg}</span>
            <button onClick={() => setSuccessMsg("")} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", padding: "2px" }}>✕</button>
          </div>
        )}
        {errorMsg && (
          <div className="alert alert-danger stagger-1" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span>{errorMsg}</span>
            <button onClick={() => setErrorMsg("")} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", padding: "2px" }}>✕</button>
          </div>
        )}

        <div className="stagger-1 grid grid-cols-3" style={{ gap: "1.75rem" }}>
          
          {/* ── Preferences Form ── */}
          <div className="col-span-2" style={{ background: "#0B1729", border: "1px solid rgba(0,229,255,0.14)", borderRadius: "16px", padding: "2rem" }}>
            <h3 style={{ margin: "0 0 0.5rem", fontSize: "1.2rem", fontWeight: 800, color: "#F5FAFF", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <div style={{ width: 3, height: 18, background: "linear-gradient(180deg, #00E5FF, #3B82F6)", borderRadius: "2px" }} />
              Configure Notification Preferences
            </h3>
            <p style={{ color: "#7A8FA0", fontSize: "0.85rem", marginBottom: "2rem", lineHeight: 1.5 }}>
              Enable email notifications to receive automatic medicine alerts on your primary account email address whenever your medicine schedule is due.
            </p>

            {/* Primary Email Editor */}
            <div style={{ background: "#081426", padding: "1.5rem", borderRadius: "14px", border: "1px solid rgba(255,255,255,0.05)", marginBottom: "2rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                <label style={{ margin: 0, fontWeight: 700, color: "#C8DCF0", fontSize: "0.95rem" }}>Primary Account Email</label>
                {!isEditingPrimaryEmail && (
                  <button
                    type="button"
                    onClick={() => {
                      setNewPrimaryEmail(auth.email || "");
                      setConfirmPassword("");
                      setEmailUpdateError("");
                      setEmailUpdateSuccess("");
                      setIsEditingPrimaryEmail(true);
                    }}
                    style={{ fontSize: "0.75rem", background: "rgba(0,229,255,0.1)", border: "1px solid rgba(0,229,255,0.2)", color: "#00E5FF", cursor: "pointer", fontWeight: 800, padding: "0.3rem 0.75rem", borderRadius: "8px", transition: "all 0.2s ease" }}
                  >
                    EDIT EMAIL
                  </button>
                )}
              </div>

              {emailUpdateSuccess && (
                <div className="alert alert-success" style={{ fontSize: "0.8rem", padding: "8px 12px", marginBottom: "1rem" }}>
                  {emailUpdateSuccess}
                </div>
              )}
              {emailUpdateError && (
                <div className="alert alert-danger" style={{ fontSize: "0.8rem", padding: "8px 12px", marginBottom: "1rem" }}>
                  {emailUpdateError}
                </div>
              )}

              {isEditingPrimaryEmail ? (
                <form onSubmit={handleUpdatePrimaryEmail} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                  <div>
                    <span style={{ fontSize: "0.75rem", color: "#9FB3C8", fontWeight: 600, display: "block", marginBottom: "0.35rem" }}>New Email Address</span>
                    <input
                      type="email"
                      className="form-input profile-input-element"
                      value={newPrimaryEmail}
                      onChange={(e) => setNewPrimaryEmail(e.target.value)}
                      placeholder="Enter new primary email"
                      required
                      disabled={updatingEmail}
                    />
                  </div>
                  <div>
                    <span style={{ fontSize: "0.75rem", color: "#9FB3C8", fontWeight: 600, display: "block", marginBottom: "0.35rem" }}>Confirm Account Password</span>
                    <input
                      type="password"
                      className="form-input profile-input-element"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Verify current password"
                      required
                      disabled={updatingEmail}
                    />
                  </div>
                  <div style={{ display: "flex", gap: "0.75rem", marginTop: "0.5rem" }}>
                    <button type="submit" disabled={updatingEmail} style={{ background: "linear-gradient(135deg, #00E5FF, #3B82F6)", color: "#050B18", fontWeight: 800, padding: "0.5rem 1.25rem", border: "none", borderRadius: "8px", fontSize: "0.85rem", cursor: "pointer" }}>
                      {updatingEmail ? "Updating..." : "Update Email"}
                    </button>
                    <button type="button" onClick={() => setIsEditingPrimaryEmail(false)} disabled={updatingEmail} style={{ background: "transparent", border: "1px solid rgba(255,255,255,0.2)", color: "#F5FAFF", padding: "0.5rem 1.25rem", borderRadius: "8px", fontSize: "0.85rem", fontWeight: 700, cursor: "pointer" }}>
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <input
                  type="email"
                  className="form-input profile-input-element"
                  value={auth.email || ""}
                  disabled
                  style={{ opacity: 0.7 }}
                />
              )}
            </div>

            {/* Main Preferences Form */}
            <form onSubmit={handleSave}>
              <div style={{ display: "flex", gap: "2rem", flexWrap: "wrap", marginBottom: "2rem" }}>
                <label style={{ display: "flex", alignItems: "center", gap: "0.6rem", fontWeight: 700, cursor: "pointer", color: "#F5FAFF", fontSize: "0.9rem" }}>
                  <input
                    type="checkbox"
                    checked={emailEnabled}
                    onChange={(e) => setEmailEnabled(e.target.checked)}
                    style={{ width: "1.25rem", height: "1.25rem", accentColor: "#00E5FF" }}
                    disabled={saving || testing}
                  />
                  Enable Email Reminders (SMTP)
                </label>

                <label style={{ display: "flex", alignItems: "center", gap: "0.6rem", fontWeight: 700, cursor: "pointer", color: "#F5FAFF", fontSize: "0.9rem" }}>
                  <input
                    type="checkbox"
                    checked={browserNotifications}
                    onChange={(e) => setBrowserNotifications(e.target.checked)}
                    style={{ width: "1.25rem", height: "1.25rem", accentColor: "#00E5FF" }}
                    disabled={saving || testing}
                  />
                  Enable Browser Notifications
                </label>
              </div>

              {/* Primary Email Toggle */}
              <div style={{ marginBottom: "1.5rem", background: "rgba(0,229,255,0.03)", padding: "1.25rem", borderRadius: "12px", border: "1px solid rgba(0,229,255,0.1)" }}>
                <label style={{ display: "flex", alignItems: "center", gap: "0.6rem", fontWeight: 700, cursor: "pointer", color: "#C8DCF0", fontSize: "0.9rem" }}>
                  <input
                    type="checkbox"
                    checked={usePrimaryEmail}
                    onChange={(e) => setUsePrimaryEmail(e.target.checked)}
                    style={{ width: "1.1rem", height: "1.1rem", accentColor: "#00E5FF" }}
                    disabled={saving || testing}
                  />
                  Use Primary Email for Reminders
                </label>
                <small style={{ color: "#7A8FA0", display: "block", marginTop: "0.4rem", marginLeft: "1.7rem" }}>
                  When enabled, reminder alerts are automatically redirected to your primary account email.
                </small>
              </div>

              {/* Optional Custom Email */}
              {!usePrimaryEmail && (
                <div style={{ marginBottom: "1.5rem" }}>
                  <label className="form-label" style={{ color: "#9FB3C8", fontWeight: 600 }}>Custom Reminder Email</label>
                  <input
                    type="email"
                    className="form-input profile-input-element"
                    value={reminderEmail}
                    onChange={(e) => setReminderEmail(e.target.value)}
                    placeholder="Enter custom reminder email address"
                    disabled={saving || testing}
                    required
                  />
                  <small style={{ color: "#7A8FA0", marginTop: "0.4rem", display: "block" }}>
                    Emails will be delivered here for all active medication tracking schedules.
                  </small>
                </div>
              )}

              <div style={{ marginBottom: "2.5rem" }}>
                <label className="form-label" style={{ color: "#9FB3C8", fontWeight: 600 }}>Reminder Frequency</label>
                <select
                  className="form-input profile-input-element"
                  value={notificationFrequency}
                  onChange={(e) => setNotificationFrequency(e.target.value)}
                  disabled={saving || testing}
                >
                  <option value="Daily">Daily Summary</option>
                  <option value="Weekly">Weekly Digest</option>
                </select>
              </div>

              <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", borderTop: "1px solid rgba(255,255,255,0.05)", paddingTop: "1.5rem" }}>
                <button type="submit" disabled={saving || testing} style={{ background: "linear-gradient(135deg, #00E5FF, #3B82F6)", color: "#050B18", fontWeight: 800, padding: "0.8rem 2rem", border: "none", borderRadius: "10px", fontSize: "0.9rem", cursor: "pointer", boxShadow: "0 0 15px rgba(0,229,255,0.2)" }}>
                  {saving ? "Saving..." : "Save Preferences"}
                </button>
                <button
                  type="button"
                  onClick={handleTestEmail}
                  disabled={saving || testing}
                  style={{ background: "rgba(0,229,255,0.05)", border: "1px solid rgba(0,229,255,0.2)", color: "#00E5FF", padding: "0.8rem 1.5rem", borderRadius: "10px", fontSize: "0.9rem", fontWeight: 700, cursor: "pointer", transition: "all 0.2s ease" }}
                >
                  {testing ? "Sending..." : "Send Test Email"}
                </button>
              </div>
            </form>
          </div>

          {/* ── Email Status Panel ── */}
          <div className="col-span-1" style={{ background: "#081426", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "16px", padding: "2rem", height: "fit-content" }}>
            <h3 style={{ margin: "0 0 1.5rem", fontSize: "1.1rem", fontWeight: 800, color: "#E8F4FF", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              SMTP Delivery Status
            </h3>

            <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              <div>
                <span style={{ fontSize: "0.75rem", color: "#7A8FA0", display: "block", textTransform: "uppercase", fontWeight: 700, marginBottom: "0.25rem" }}>Connection Status</span>
                <span style={{ 
                  background: statusOk ? "rgba(34,197,94,0.15)" : deliveryStatus === "failed" ? "rgba(239,68,68,0.15)" : "rgba(255,255,255,0.1)", 
                  color: statusOk ? "#22C55E" : deliveryStatus === "failed" ? "#EF4444" : "#9FB3C8", 
                  padding: "0.25rem 0.75rem", 
                  borderRadius: "6px", 
                  fontSize: "0.75rem", 
                  fontWeight: 800,
                  border: `1px solid ${statusOk ? "rgba(34,197,94,0.3)" : deliveryStatus === "failed" ? "rgba(239,68,68,0.3)" : "rgba(255,255,255,0.2)"}`
                }}>
                  {deliveryStatus || "NOT CONFIGURED"}
                </span>
              </div>

              {smtpServer && (
                <div>
                  <span style={{ fontSize: "0.75rem", color: "#7A8FA0", display: "block", textTransform: "uppercase", fontWeight: 700, marginBottom: "0.25rem" }}>Email Provider</span>
                  <code style={{ fontSize: "0.8rem", background: "rgba(0,0,0,0.3)", padding: "4px 8px", borderRadius: "6px", color: "#C8DCF0", wordBreak: "break-all" }}>
                    {smtpServer}
                  </code>
                </div>
              )}

              <div>
                <span style={{ fontSize: "0.75rem", color: "#7A8FA0", display: "block", textTransform: "uppercase", fontWeight: 700, marginBottom: "0.25rem" }}>Recipient Email</span>
                <span style={{ fontSize: "0.85rem", color: "#00E5FF", wordBreak: "break-all", fontWeight: 600 }}>
                  {usePrimaryEmail ? auth.email : (reminderEmail || auth.email)}
                </span>
              </div>

              <div>
                <span style={{ fontSize: "0.75rem", color: "#7A8FA0", display: "block", textTransform: "uppercase", fontWeight: 700, marginBottom: "0.25rem" }}>Last Email Sent</span>
                <span style={{ fontSize: "0.85rem", color: "#9FB3C8", fontFamily: "monospace" }}>{lastEmailSent}</span>
              </div>

              {emailError && (
                <div style={{ background: "rgba(239,68,68,0.05)", padding: "0.75rem", borderRadius: "8px", border: "1px dashed rgba(239,68,68,0.2)" }}>
                  <span style={{ fontSize: "0.7rem", color: "#EF4444", display: "block", textTransform: "uppercase", fontWeight: 800, marginBottom: "0.25rem" }}>Last Error</span>
                  <span style={{ fontSize: "0.75rem", color: "#FCA5A5", wordBreak: "break-word" }}>{emailError}</span>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </>
  );
};

export default NotificationSettings;
