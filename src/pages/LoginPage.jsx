// src/pages/LoginPage.jsx
import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { IconBlood, IconGoogle } from "../components/Icons";
import { signInBloodBank, signInWithGoogle } from "../lib/api";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();

  useEffect(() => {
    if (isLoggedIn) {
      navigate("/dashboard", { replace: true });
    }
  }, [isLoggedIn, navigate]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError("Please enter your email and password.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await signInBloodBank({ email, password });
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "#FAF7F2",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: 24,
    }}>
      <div style={{ width: "100%", maxWidth: 360 }}>
        {/* Logo / Brand */}
        <div style={{ textAlign: "center", marginBottom: 40 }}>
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
            Blood Bank Staff Portal
          </p>
        </div>

        {/* Form card */}
        <div style={{
          background: "#FFFFFF",
          border: "1px solid #D8D3CC",
          borderRadius: 2,
          padding: 32,
        }}>
          <p style={{
            margin: "0 0 24px",
            fontSize: 12,
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.07em",
            color: "#6E7880",
          }}>
            Sign in to your branch
          </p>

          {error && (
            <div style={{
              marginBottom: 16,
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
            <div style={{ marginBottom: 16 }}>
              <label htmlFor="email" style={labelStyle}>Email Address</label>
              <input
                id="email"
                type="email"
                className="field-input"
                placeholder="branch@hospital.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                autoComplete="email"
                disabled={loading}
              />
            </div>

            <div style={{ marginBottom: 24 }}>
              <label htmlFor="password" style={labelStyle}>Password</label>
              <input
                id="password"
                type="password"
                className="field-input"
                placeholder="Enter your password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete="current-password"
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
              style={{ width: "100%", justifyContent: "center" }}
            >
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>
          
          <div style={{ marginTop: 20, marginBottom: 20, textAlign: "center", position: "relative" }}>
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
                setLoading(true);
                await signInWithGoogle();
              } catch (err) {
                setError("Google sign in failed: " + err.message);
                setLoading(false);
              }
            }}
            disabled={loading}
            style={{ width: "100%", justifyContent: "center" }}
          >
            <IconGoogle size={16} />
            Sign in with Google
          </button>
        </div>

        <p style={{ marginTop: 24, textAlign: "center", fontSize: 13, color: "#6E7880" }}>
          New branch?{" "}
          <Link to="/register" style={{ color: "#3E5C76", fontWeight: 500, textDecoration: "none" }}>
            Register your blood bank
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
