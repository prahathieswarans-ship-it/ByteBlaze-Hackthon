// src/pages/RegisterPage.jsx
import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { IconBlood, IconGoogle } from "../components/Icons";
import { signUpBloodBank, signInWithGoogle } from "../lib/api";
import { useAuth } from "../context/AuthContext";

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    bankName: "",
    license: "",
    contactPerson: "",
    email: "",
    phone: "",
    address: "",
    password: "",
  });
  const [error, setError]   = useState("");
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();

  useEffect(() => {
    if (isLoggedIn) {
      navigate("/dashboard", { replace: true });
    }
  }, [isLoggedIn, navigate]);

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!formData.bankName.trim() || !formData.email.trim() || !formData.password.trim()) {
      setError("Please fill out all required fields (Bank Name, Email, Password).");
      return;
    }
    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await signUpBloodBank({
        email:         formData.email,
        password:      formData.password,
        bankName:      formData.bankName,
        address:       formData.address,
        license:       formData.license,
        contactPerson: formData.contactPerson,
        phone:         formData.phone,
      });
      // Redirect to login — Supabase may require email confirmation
      navigate("/login", { state: { registered: true } });
    } catch (err) {
      setError("Registration failed: " + err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "#FAF7F2",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "40px 24px",
    }}>
      <div style={{ width: "100%", maxWidth: 540 }}>
        {/* Logo / Brand */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: 48,
            height: 48,
            border: "1px solid #C1272D",
            borderRadius: 2,
            marginBottom: 16,
          }}>
            <IconBlood size={24} style={{ color: "#C1272D" }} />
          </div>
          <h1 style={{
            fontFamily: "'DM Serif Display', serif",
            fontSize: 28,
            color: "#22292F",
            margin: "0 0 6px",
            letterSpacing: "-0.01em",
          }}>
            UyirThuli
          </h1>
          <p style={{ margin: 0, fontSize: 13, color: "#6E7880" }}>
            Blood Bank Registration
          </p>
        </div>

        {/* Form card */}
        <div style={{
          background: "#FFFFFF",
          border: "1px solid #D8D3CC",
          borderRadius: 2,
          padding: "32px 40px",
        }}>
          <p style={{
            margin: "0 0 24px",
            fontSize: 12,
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.07em",
            color: "#6E7880",
            borderBottom: "1px solid #EDEAE4",
            paddingBottom: 12,
          }}>
            Institution Details
          </p>

          {error && (
            <div style={{
              marginBottom: 20,
              padding: "10px 12px",
              background: "#F4D9D9",
              border: "1px solid #C1272D",
              borderRadius: 2,
              fontSize: 13,
              color: "#C1272D",
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
              <div>
                <label htmlFor="bankName" style={labelStyle}>Blood Bank Name *</label>
                <input
                  id="bankName" name="bankName" type="text" className="field-input"
                  placeholder="e.g. Lifeline Blood Centre"
                  value={formData.bankName} onChange={handleChange} disabled={saving}
                />
              </div>
              <div>
                <label htmlFor="license" style={labelStyle}>License / Reg No.</label>
                <input
                  id="license" name="license" type="text" className="field-input"
                  placeholder="e.g. TN/BB/2026/01"
                  value={formData.license} onChange={handleChange} disabled={saving}
                />
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label htmlFor="address" style={labelStyle}>Full Physical Address</label>
              <textarea
                id="address" name="address" className="field-input"
                placeholder="Street address, City, Pincode"
                rows={2} style={{ resize: "vertical" }}
                value={formData.address} onChange={handleChange} disabled={saving}
              />
            </div>

            <p style={{
              margin: "32px 0 20px",
              fontSize: 12, fontWeight: 600, textTransform: "uppercase",
              letterSpacing: "0.07em", color: "#6E7880",
              borderBottom: "1px solid #EDEAE4", paddingBottom: 12,
            }}>
              Contact &amp; Credentials
            </p>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
              <div>
                <label htmlFor="contactPerson" style={labelStyle}>Contact Person</label>
                <input
                  id="contactPerson" name="contactPerson" type="text" className="field-input"
                  placeholder="Manager / Dr. Name"
                  value={formData.contactPerson} onChange={handleChange} disabled={saving}
                />
              </div>
              <div>
                <label htmlFor="phone" style={labelStyle}>Phone Number</label>
                <input
                  id="phone" name="phone" type="tel" className="field-input"
                  placeholder="+91"
                  value={formData.phone} onChange={handleChange} disabled={saving}
                />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 32 }}>
              <div>
                <label htmlFor="email" style={labelStyle}>Email Address *</label>
                <input
                  id="email" name="email" type="email" className="field-input"
                  placeholder="branch@hospital.com"
                  value={formData.email} onChange={handleChange} disabled={saving}
                />
              </div>
              <div>
                <label htmlFor="password" style={labelStyle}>Password * (min. 6 chars)</label>
                <input
                  id="password" name="password" type="password" className="field-input"
                  placeholder="Create a password"
                  value={formData.password} onChange={handleChange} disabled={saving}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn-primary"
              disabled={saving}
              style={{ width: "100%", justifyContent: "center", padding: "12px 18px" }}
            >
              {saving ? "Registering…" : "Register Blood Bank"}
            </button>
          </form>

          <div style={{ marginTop: 24, marginBottom: 24, textAlign: "center", position: "relative" }}>
            <hr style={{ border: "none", borderTop: "1px solid #E2DCD0", margin: 0 }} />
            <span style={{ 
              position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", 
              background: "#FFFFFF", padding: "0 12px", fontSize: 12, color: "#6E7880" 
            }}>
              OR
            </span>
          </div>

          <button
            type="button"
            className="btn-secondary"
            onClick={async () => {
              try {
                setSaving(true);
                await signInWithGoogle();
              } catch (err) {
                setError("Google sign in failed: " + err.message);
                setSaving(false);
              }
            }}
            disabled={saving}
            style={{ width: "100%", justifyContent: "center", padding: "12px 18px" }}
          >
            <IconGoogle size={16} />
            Sign in with Google
          </button>
        </div>

        <p style={{ marginTop: 24, textAlign: "center", fontSize: 13, color: "#6E7880" }}>
          Already registered?{" "}
          <Link to="/login" style={{ color: "#3E5C76", fontWeight: 500, textDecoration: "none" }}>
            Sign in to your branch
          </Link>
        </p>
      </div>
    </div>
  );
}

const labelStyle = {
  display: "block",
  fontSize: 12,
  fontWeight: 600,
  color: "#22292F",
  marginBottom: 6,
  letterSpacing: "0.02em",
};
