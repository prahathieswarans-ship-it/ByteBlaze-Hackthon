// src/pages/DashboardPage.jsx
import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { getRequests, getBloodBankById } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import Layout from "../components/Layout";
import { IconRefresh, IconPin, IconClock, IconChevronRight, IconPhone } from "../components/Icons";

const BLOOD_TYPES = ["All", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const STATUSES    = ["All", "pending", "accepted", "fulfilled", "expired"];

function ageLabel(timestamp) {
  const diff = Math.floor((Date.now() - new Date(timestamp)) / 60000);
  if (diff < 60)   return `${diff}m ago`;
  if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
  return `${Math.floor(diff / 1440)}d ago`;
}

function isUrgent(req) {
  const ageMin = (Date.now() - new Date(req.timestamp)) / 60000;
  return req.status === "pending" && ageMin > 30;
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const { branchId, bloodBank: authBranch } = useAuth();
  const [data, setData]               = useState([]);
  const [branch, setBranch]           = useState(null);
  const [loading, setLoading]         = useState(true);
  const [branchLoading, setBranchLoading] = useState(true);
  const [error, setError]             = useState(null);
  const [bloodFilter, setBlood]       = useState("All");
  const [statusFilter, setStatus]     = useState("All");
  const [sortKey, setSortKey]         = useState("timestamp");
  const [sortDir, setSortDir]         = useState("desc");
  const [lastRefresh, setLastRefresh] = useState(new Date());

  // Use blood bank already loaded by AuthContext; fall back to a direct fetch
  useEffect(() => {
    if (authBranch) { setBranch(authBranch); setBranchLoading(false); return; }
    if (!branchId) return;
    async function loadBranch() {
      setBranchLoading(true);
      try {
        const b = await getBloodBankById(branchId);
        setBranch(b);
      } catch {
        // non-critical
      } finally {
        setBranchLoading(false);
      }
    }
    loadBranch();
  }, [branchId, authBranch]);

  const fetchData = useCallback(async () => {
    if (!branchId) return;
    setLoading(true);
    setError(null);
    try {
      const rows = await getRequests(branchId);
      setData(rows);
      setLastRefresh(new Date());
    } catch (err) {
      setError("Failed to load requests. " + err.message);
    } finally {
      setLoading(false);
    }
  }, [branchId]);

  useEffect(() => { fetchData(); }, [fetchData]);

  function handleSort(key) {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("asc"); }
  }

  const filtered = data
    .filter(r => bloodFilter  === "All" || r.blood_type === bloodFilter)
    .filter(r => statusFilter === "All" || r.status     === statusFilter)
    .sort((a, b) => {
      let av = a[sortKey], bv = b[sortKey];
      if (sortKey === "timestamp") { av = new Date(av); bv = new Date(bv); }
      if (av < bv) return sortDir === "asc" ? -1 :  1;
      if (av > bv) return sortDir === "asc" ?  1 : -1;
      return 0;
    });

  const pending = data.filter(r => r.status === "pending").length;

  function SortArrow({ col }) {
    if (sortKey !== col) return <span style={{ color: "#D8D3CC", marginLeft: 4 }}>↕</span>;
    return <span style={{ color: "#22292F", marginLeft: 4 }}>{sortDir === "asc" ? "↑" : "↓"}</span>;
  }

  return (
    <Layout>
      {/* Branch info banner */}
      {!branchLoading && branch && (
        <div style={{
          background: "#22292F",
          padding: "10px 28px",
          display: "flex",
          alignItems: "center",
          gap: 24,
          flexWrap: "wrap",
        }}>
          {/* Name */}
          <div>
            <span style={{
              fontFamily: "'DM Serif Display', serif",
              fontSize: 15,
              color: "#FAF7F2",
              letterSpacing: "-0.01em",
            }}>
              {branch.name}
            </span>
          </div>

          {/* Divider */}
          <span style={{ width: 1, height: 16, background: "#3E5C76", flexShrink: 0 }} />

          {/* Location */}
          <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: "#9CA3AF" }}>
            <IconPin size={12} />
            {branch.location}
          </span>

          {/* Contact person */}
          {branch.contact_person && (
            <>
              <span style={{ width: 1, height: 16, background: "#3E5C76", flexShrink: 0 }} />
              <span style={{ fontSize: 12, color: "#9CA3AF" }}>
                Contact: <span style={{ color: "#FAF7F2", fontWeight: 500 }}>{branch.contact_person}</span>
              </span>
            </>
          )}

          {/* Phone */}
          {branch.phone && (
            <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: "#9CA3AF", marginLeft: "auto" }}>
              <IconPhone size={12} />
              <a href={`tel:${branch.phone}`} style={{ color: "#9CA3AF", textDecoration: "none" }}>
                {branch.phone}
              </a>
            </span>
          )}

          {/* License */}
          {branch.license_no && (
            <span style={{
              fontSize: 11,
              fontFamily: "'IBM Plex Mono', monospace",
              color: "#6E7880",
              letterSpacing: "0.04em",
            }}>
              Reg: {branch.license_no}
            </span>
          )}
        </div>
      )}

      {/* Page header */}
      <div style={{
        padding: "20px 28px 16px",
        borderBottom: "1px solid #D8D3CC",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 16,
        background: "#FFFFFF",
      }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22, fontFamily: "'DM Serif Display', serif", color: "#22292F" }}>
            Request Queue
          </h1>
          <p style={{ margin: "3px 0 0", fontSize: 12, color: "#6E7880" }}>
            {loading
              ? "Loading…"
              : `${pending} pending · Last refreshed ${lastRefresh.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`}
          </p>
        </div>
        <button className="btn-ghost" onClick={fetchData} disabled={loading}>
          <IconRefresh size={14} /> {loading ? "Refreshing…" : "Refresh"}
        </button>
      </div>

      {/* Filters */}
      <div style={{
        padding: "12px 28px",
        borderBottom: "1px solid #D8D3CC",
        display: "flex",
        gap: 12,
        alignItems: "center",
        background: "#FFFFFF",
        flexWrap: "wrap",
      }}>
        <span style={{ fontSize: 12, color: "#6E7880", fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase" }}>Filter:</span>

        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <label htmlFor="blood-filter" style={{ fontSize: 12, color: "#6E7880" }}>Blood type</label>
          <select id="blood-filter" className="field-select" value={bloodFilter} onChange={e => setBlood(e.target.value)}>
            {BLOOD_TYPES.map(t => <option key={t}>{t}</option>)}
          </select>
        </div>

        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <label htmlFor="status-filter" style={{ fontSize: 12, color: "#6E7880" }}>Status</label>
          <select id="status-filter" className="field-select" value={statusFilter} onChange={e => setStatus(e.target.value)}>
            {STATUSES.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>

        <span style={{ marginLeft: "auto", fontSize: 12, color: "#6E7880" }}>
          {loading ? "—" : `${filtered.length} result${filtered.length !== 1 ? "s" : ""}`}
        </span>
      </div>

      {/* Error */}
      {error && (
        <div style={{ margin: "16px 28px 0", padding: "10px 14px", background: "#F4D9D9", border: "1px solid #C1272D", borderRadius: 2, fontSize: 13, color: "#C1272D" }}>
          {error}
        </div>
      )}

      {/* Loading */}
      {loading && !error && (
        <div style={{ padding: "40px 28px", color: "#6E7880", fontSize: 13 }}>Loading requests…</div>
      )}

      {/* Table */}
      {!loading && (
        <div style={{ padding: "0 28px 32px", overflowX: "auto" }}>
          <table className="data-table">
            <thead>
              <tr>
                {[
                  { key: "name",        label: "Requester" },
                  { key: "blood_type",  label: "Blood type" },
                  { key: "distance_km", label: "Distance" },
                  { key: "timestamp",   label: "Received" },
                  { key: "status",      label: "Status" },
                ].map(({ key, label }) => (
                  <th key={key} onClick={() => handleSort(key)}>
                    {label}<SortArrow col={key} />
                  </th>
                ))}
                <th style={{ cursor: "default" }}></th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", color: "#6E7880", padding: "32px 14px" }}>
                    No requests match the current filters.
                  </td>
                </tr>
              )}
              {filtered.map(req => (
                <tr
                  key={req.id}
                  className={isUrgent(req) ? "urgent" : ""}
                  style={{ cursor: "pointer" }}
                  onClick={() => navigate(`/request/${req.id}`)}
                >
                  <td style={{ fontWeight: 500, color: "#22292F" }}>
                    {req.name}
                    {isUrgent(req) && (
                      <span style={{
                        marginLeft: 8, fontSize: 10, fontWeight: 600, color: "#C1272D",
                        textTransform: "uppercase", letterSpacing: "0.06em",
                        fontFamily: "'IBM Plex Mono', monospace",
                      }}>URGENT</span>
                    )}
                  </td>
                  <td><span className="badge-blood">{req.blood_type}</span></td>
                  <td>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, color: "#6E7880" }}>
                      <IconPin size={13} /> {req.distance_km ?? "—"} km
                    </span>
                  </td>
                  <td>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, color: "#6E7880" }}>
                      <IconClock size={13} /> {ageLabel(req.timestamp)}
                    </span>
                  </td>
                  <td><span className={`badge-status ${req.status}`}>{req.status}</span></td>
                  <td style={{ color: "#6E7880" }}><IconChevronRight size={14} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  );
}
