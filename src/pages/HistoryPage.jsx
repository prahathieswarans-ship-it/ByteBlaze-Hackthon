// src/pages/HistoryPage.jsx
import { useState, useEffect } from "react";
import { getRequests } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import Layout from "../components/Layout";
import { IconClock, IconPin } from "../components/Icons";

const BLOOD_TYPES = ["All", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const STATUSES    = ["All", "fulfilled", "expired"];

function fmtDate(timestamp) {
  return new Date(timestamp).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

export default function HistoryPage() {
  const { branchId } = useAuth();
  const [allData, setAllData]     = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);
  const [bloodFilter, setBlood]   = useState("All");
  const [statusFilter, setStatus] = useState("All");
  const [sortDir, setSortDir]     = useState("desc");

  useEffect(() => {
    async function load() {
      if (!branchId) return;
      setLoading(true);
      setError(null);
      try {
        const rows = await getRequests(branchId);
        setAllData(rows.filter(r => ["fulfilled", "expired"].includes(r.status)));
      } catch (err) {
        setError("Failed to load history: " + err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [branchId]);

  const filtered = allData
    .filter(r => bloodFilter  === "All" || r.blood_type === bloodFilter)
    .filter(r => statusFilter === "All" || r.status     === statusFilter)
    .sort((a, b) => {
      const ad = new Date(a.timestamp), bd = new Date(b.timestamp);
      return sortDir === "desc" ? bd - ad : ad - bd;
    });

  return (
    <Layout>
      {/* Header */}
      <div style={{
        padding: "20px 28px 16px",
        borderBottom: "1px solid #D8D3CC",
        background: "#FFFFFF",
      }}>
        <h1 style={{ margin: 0, fontSize: 22, fontFamily: "'DM Serif Display', serif", color: "#22292F" }}>
          History
        </h1>
        <p style={{ margin: "3px 0 0", fontSize: 12, color: "#6E7880" }}>
          Read-only log of past requests handled by this branch
        </p>
      </div>

      {/* Filters */}
      <div style={{
        padding: "12px 28px", borderBottom: "1px solid #D8D3CC",
        display: "flex", gap: 12, alignItems: "center",
        background: "#FFFFFF", flexWrap: "wrap",
      }}>
        <span style={{ fontSize: 12, color: "#6E7880", fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase" }}>Filter:</span>

        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <label htmlFor="hist-blood" style={{ fontSize: 12, color: "#6E7880" }}>Blood type</label>
          <select id="hist-blood" className="field-select" value={bloodFilter} onChange={e => setBlood(e.target.value)}>
            {BLOOD_TYPES.map(t => <option key={t}>{t}</option>)}
          </select>
        </div>

        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <label htmlFor="hist-status" style={{ fontSize: 12, color: "#6E7880" }}>Outcome</label>
          <select id="hist-status" className="field-select" value={statusFilter} onChange={e => setStatus(e.target.value)}>
            {STATUSES.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>

        <div style={{ display: "flex", gap: 6, alignItems: "center", marginLeft: "auto" }}>
          <label htmlFor="hist-sort" style={{ fontSize: 12, color: "#6E7880" }}>Sort</label>
          <select id="hist-sort" className="field-select" value={sortDir} onChange={e => setSortDir(e.target.value)}>
            <option value="desc">Newest first</option>
            <option value="asc">Oldest first</option>
          </select>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div style={{ margin: "16px 28px 0", padding: "10px 14px", background: "#F4D9D9", border: "1px solid #C1272D", borderRadius: 2, fontSize: 13, color: "#C1272D" }}>
          {error}
        </div>
      )}

      {/* Loading */}
      {loading && <div style={{ padding: "40px 28px", color: "#6E7880", fontSize: 13 }}>Loading history…</div>}

      {/* Table */}
      {!loading && (
        <div style={{ padding: "0 28px 40px", overflowX: "auto" }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Requester</th>
                <th>Blood type</th>
                <th>Location</th>
                <th>Distance</th>
                <th>Date received</th>
                <th>Outcome</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", color: "#6E7880", padding: "32px 14px" }}>
                    No history records match the current filters.
                  </td>
                </tr>
              )}
              {filtered.map(req => (
                <tr key={req.id}>
                  <td style={{ fontWeight: 500, color: "#22292F" }}>{req.name}</td>
                  <td><span className="badge-blood">{req.blood_type}</span></td>
                  <td>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, color: "#6E7880" }}>
                      <IconPin size={13} /> {req.location}
                    </span>
                  </td>
                  <td style={{ color: "#6E7880", fontFamily: "'IBM Plex Mono', monospace", fontSize: 12 }}>
                    {req.distance_km ?? "—"} km
                  </td>
                  <td>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, color: "#6E7880", whiteSpace: "nowrap" }}>
                      <IconClock size={13} /> {fmtDate(req.timestamp)}
                    </span>
                  </td>
                  <td><span className={`badge-status ${req.status}`}>{req.status}</span></td>
                  <td style={{ color: "#6E7880", fontSize: 12, maxWidth: 220 }}>
                    {req.notes || <span style={{ color: "#B0B8BE" }}>—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  );
}
