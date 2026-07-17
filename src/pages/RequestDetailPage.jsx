// src/pages/RequestDetailPage.jsx
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getRequestById, updateRequestStatus } from "../lib/api";
import Layout from "../components/Layout";
import {
  IconArrowLeft, IconBlood, IconPin, IconClock,
  IconPhone, IconCheck, IconX,
} from "../components/Icons";

function ageLabel(timestamp) {
  const diff = Math.floor((Date.now() - new Date(timestamp)) / 60000);
  if (diff < 60)   return `${diff} minute${diff !== 1 ? "s" : ""} ago`;
  if (diff < 1440) return `${Math.floor(diff / 60)} hour${Math.floor(diff / 60) !== 1 ? "s" : ""} ago`;
  return `${Math.floor(diff / 1440)} day${Math.floor(diff / 1440) !== 1 ? "s" : ""} ago`;
}

export default function RequestDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [req, setReq]           = useState(null);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [error, setError]       = useState(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await getRequestById(id);
        setReq(data);
      } catch (err) {
        setError("Could not load request: " + err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  async function handleStatusChange(newStatus) {
    setSaving(true);
    try {
      const updated = await updateRequestStatus(id, newStatus);
      setReq(updated);
    } catch (err) {
      setError("Update failed: " + err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <Layout>
        <div style={{ padding: 40, color: "#6E7880", fontSize: 13 }}>Loading request…</div>
      </Layout>
    );
  }

  if (error && !req) {
    return (
      <Layout>
        <div style={{ padding: 40 }}>
          <div style={{ color: "#C1272D", marginBottom: 16, fontSize: 13 }}>{error}</div>
          <button className="btn-secondary" onClick={() => navigate("/dashboard")}>
            Back to queue
          </button>
        </div>
      </Layout>
    );
  }

  const isActionable = ["pending", "accepted"].includes(req.status);

  return (
    <Layout>
      {/* Header */}
      <div style={{
        padding: "18px 28px 16px",
        borderBottom: "1px solid #D8D3CC",
        display: "flex",
        alignItems: "center",
        gap: 14,
        background: "#FFFFFF",
      }}>
        <button className="btn-ghost" onClick={() => navigate("/dashboard")} style={{ padding: "6px 10px" }}>
          <IconArrowLeft size={14} />
        </button>
        <div>
          <h1 style={{ margin: 0, fontSize: 20, fontFamily: "'DM Serif Display', serif", color: "#22292F" }}>
            {req.name}
          </h1>
          <p style={{ margin: "2px 0 0", fontSize: 12, color: "#6E7880" }}>
            Request ID: <span style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{req.id}</span>
          </p>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 10, alignItems: "center" }}>
          {error && <span style={{ fontSize: 12, color: "#C1272D" }}>{error}</span>}
          <span className={`badge-status ${req.status}`}>{req.status}</span>
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: "28px 28px 40px", maxWidth: 680 }}>

        {/* Info grid */}
        <div style={{
          display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1,
          border: "1px solid #D8D3CC", borderRadius: 2, overflow: "hidden",
          marginBottom: 24, background: "#D8D3CC",
        }}>
          {[
            { label: "Blood type",   value: <span className="badge-blood" style={{ fontSize: 15, padding: "3px 10px" }}>{req.blood_type}</span>, icon: <IconBlood size={14} style={{ color: "#C1272D" }} /> },
            { label: "Location",     value: req.location, icon: <IconPin size={14} style={{ color: "#6E7880" }} /> },
            { label: "Distance",     value: req.distance_km ? `${req.distance_km} km from branch` : "—", icon: <IconPin size={14} style={{ color: "#6E7880" }} /> },
            { label: "Received",     value: `${new Date(req.timestamp).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })} · ${ageLabel(req.timestamp)}`, icon: <IconClock size={14} style={{ color: "#6E7880" }} /> },
            { label: "Contact",      value: req.phone || "—", icon: <IconPhone size={14} style={{ color: "#6E7880" }} />, mono: true },
            { label: "Coordinates",  value: req.lat && req.lng ? `${req.lat.toFixed(4)}, ${req.lng.toFixed(4)}` : "—", mono: true },
          ].map(({ label, value, icon, mono }) => (
            <div key={label} style={{ padding: "14px 18px", background: "#FFFFFF" }}>
              <div style={{ fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", color: "#6E7880", marginBottom: 6, display: "flex", alignItems: "center", gap: 5 }}>
                {icon}{label}
              </div>
              <div style={{ fontSize: 14, color: "#22292F", fontFamily: mono ? "'IBM Plex Mono', monospace" : "inherit" }}>
                {value}
              </div>
            </div>
          ))}
        </div>

        {/* Notes */}
        {req.notes && (
          <div style={{ marginBottom: 28, padding: "14px 18px", border: "1px solid #D8D3CC", borderLeft: "3px solid #3E5C76", borderRadius: 2, background: "#FFFFFF" }}>
            <div style={{ fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", color: "#6E7880", marginBottom: 6 }}>
              Notes from requester
            </div>
            <p style={{ margin: 0, fontSize: 14, color: "#22292F", lineHeight: 1.6 }}>{req.notes}</p>
          </div>
        )}

        {/* Actions */}
        {isActionable ? (
          <div style={{ border: "1px solid #D8D3CC", borderRadius: 2, background: "#FFFFFF", padding: "20px 20px" }}>
            <p style={{ margin: "0 0 16px", fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", color: "#6E7880" }}>Actions</p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              {req.status === "pending" && (
                <button className="btn-primary" onClick={() => handleStatusChange("accepted")} disabled={saving}>
                  <IconCheck size={14} /> {saving ? "Saving…" : "Accept this request"}
                </button>
              )}
              {req.status === "accepted" && (
                <button className="btn-primary" onClick={() => handleStatusChange("fulfilled")} disabled={saving}>
                  <IconCheck size={14} /> {saving ? "Saving…" : "Mark as fulfilled"}
                </button>
              )}
              {req.phone && (
                <a href={`tel:${req.phone}`} className="btn-secondary">
                  <IconPhone size={14} /> Contact requester
                </a>
              )}
              <button className="btn-danger" onClick={() => handleStatusChange("expired")} disabled={saving}>
                <IconX size={14} /> Decline
              </button>
            </div>
          </div>
        ) : (
          <div style={{ padding: "14px 18px", border: "1px solid #D8D3CC", borderRadius: 2, background: "#EDEAE4", fontSize: 13, color: "#6E7880" }}>
            This request is <strong>{req.status}</strong> — no further actions available.
          </div>
        )}
      </div>
    </Layout>
  );
}
