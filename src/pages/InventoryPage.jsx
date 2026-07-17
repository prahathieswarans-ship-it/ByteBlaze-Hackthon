// src/pages/InventoryPage.jsx
import { useState, useEffect, useCallback } from "react";
import { getStock, updateStock } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import Layout from "../components/Layout";
import { IconBlood } from "../components/Icons";

const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const STOCK_MAX   = 20;

function levelClass(units) {
  if (units <= 0)  return "low";
  if (units <= 4)  return "low";
  if (units <= 10) return "mid";
  return "high";
}

function levelLabel(units) {
  if (units <= 0)  return { text: "Out of stock", color: "#C1272D" };
  if (units <= 4)  return { text: "Critical",     color: "#C1272D" };
  if (units <= 10) return { text: "Adequate",     color: "#3E5C76" };
  return               { text: "Well stocked",  color: "#2E6B3E" };
}

export default function InventoryPage() {
  const { branchId } = useAuth();
  const [stock, setStock]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [saved, setSaved]     = useState(false);
  const [error, setError]     = useState(null);
  const [dirty, setDirty]     = useState(false);

  const fetchStock = useCallback(async () => {
    if (!branchId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getStock(branchId);
      setStock(data);
      setDirty(false);
    } catch (err) {
      setError("Failed to load inventory: " + err.message);
    } finally {
      setLoading(false);
    }
  }, [branchId]);

  useEffect(() => { fetchStock(); }, [fetchStock]);

  function changeUnit(type, delta) {
    setStock(prev => ({
      ...prev,
      [type]: Math.max(0, prev[type] + delta),
    }));
    setDirty(true);
    setSaved(false);
  }

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      await updateStock(branchId, stock);
      setDirty(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError("Save failed: " + err.message);
    } finally {
      setSaving(false);
    }
  }

  const total    = stock ? BLOOD_TYPES.reduce((s, t) => s + stock[t], 0) : 0;
  const critical = stock ? BLOOD_TYPES.filter(t => stock[t] <= 4) : [];

  return (
    <Layout>
      {/* Header */}
      <div style={{
        padding: "20px 28px 16px",
        borderBottom: "1px solid #D8D3CC",
        background: "#FFFFFF",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 16,
        flexWrap: "wrap",
      }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22, fontFamily: "'DM Serif Display', serif", color: "#22292F" }}>
            Inventory
          </h1>
          <p style={{ margin: "3px 0 0", fontSize: 12, color: "#6E7880" }}>
            {loading ? "Loading…" : `${total} units on hand`}
          </p>
        </div>

        {/* Save button — only visible when there are unsaved changes */}
        {dirty && (
          <button className="btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? "Saving…" : "Save changes"}
          </button>
        )}
        {saved && !dirty && (
          <span style={{ fontSize: 12, color: "#2E6B3E", fontWeight: 500 }}>
            ✓ Saved to database
          </span>
        )}
      </div>

      <div style={{ padding: "28px 28px 40px" }}>

        {error && (
          <div style={{ marginBottom: 20, padding: "10px 14px", background: "#F4D9D9", border: "1px solid #C1272D", borderRadius: 2, fontSize: 13, color: "#C1272D" }}>
            {error}
          </div>
        )}

        {loading && <div style={{ color: "#6E7880", fontSize: 13 }}>Loading inventory…</div>}

        {!loading && stock && (
          <>
            {/* Critical alert banner */}
            {critical.length > 0 && (
              <div style={{
                marginBottom: 24, padding: "12px 16px",
                border: "1px solid #C1272D", borderLeft: "3px solid #C1272D",
                background: "#F4D9D9", borderRadius: 2,
                fontSize: 13, color: "#C1272D",
                display: "flex", alignItems: "center", gap: 8,
              }}>
                <IconBlood size={14} />
                <span>
                  <strong>Critical or out-of-stock:</strong>{" "}
                  {critical.map(t => <span key={t} className="badge-blood" style={{ marginLeft: 4 }}>{t}</span>)}
                </span>
              </div>
            )}

            {/* Stock grid */}
            <div style={{ border: "1px solid #D8D3CC", borderRadius: 2, background: "#FFFFFF", overflow: "hidden" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr" }}>
                {BLOOD_TYPES.map((type, idx) => {
                  const units  = stock[type];
                  const pct    = Math.min(100, Math.round((units / STOCK_MAX) * 100));
                  const cls    = levelClass(units);
                  const lbl    = levelLabel(units);
                  const isLast  = idx >= BLOOD_TYPES.length - 2;
                  const isRight = idx % 2 === 1;

                  return (
                    <div key={type} style={{
                      padding: "20px 24px",
                      borderBottom: isLast ? "none" : "1px solid #D8D3CC",
                      borderRight: isRight ? "none" : "1px solid #D8D3CC",
                    }}>
                      {/* Header row */}
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                        <span className="badge-blood" style={{ fontSize: 14, padding: "3px 10px" }}>{type}</span>
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                          {/* +/- controls */}
                          <div style={{ display: "flex", gap: 4 }}>
                            <button
                              onClick={() => changeUnit(type, -1)}
                              style={{ background: "transparent", border: "1px solid #D8D3CC", borderRadius: 2, width: 24, height: 24, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#6E7880", fontFamily: "'IBM Plex Mono', monospace" }}
                              aria-label={`Decrease ${type} stock`}
                            >−</button>
                            <button
                              onClick={() => changeUnit(type, +1)}
                              style={{ background: "transparent", border: "1px solid #D8D3CC", borderRadius: 2, width: 24, height: 24, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#6E7880", fontFamily: "'IBM Plex Mono', monospace" }}
                              aria-label={`Increase ${type} stock`}
                            >+</button>
                          </div>
                          <div>
                            <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 22, fontWeight: 500, color: units === 0 ? "#C1272D" : "#22292F" }}>
                              {units}
                            </span>
                            <span style={{ fontSize: 12, color: "#6E7880", marginLeft: 4 }}>units</span>
                          </div>
                        </div>
                      </div>

                      {/* Bar */}
                      <div className="stock-bar-track" style={{ marginBottom: 8 }}>
                        <div className={`stock-bar-fill ${cls}`} style={{ width: `${pct}%` }} />
                      </div>

                      {/* Status label */}
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11 }}>
                        <span style={{ color: lbl.color, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>{lbl.text}</span>
                        <span style={{ color: "#B0B8BE", fontFamily: "'IBM Plex Mono', monospace" }}>{pct}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Legend */}
            <div style={{ marginTop: 20, display: "flex", gap: 20, fontSize: 12, color: "#6E7880" }}>
              {[
                { label: "Critical (≤ 4 units)",      color: "#C1272D" },
                { label: "Adequate (5 – 10 units)",   color: "#3E5C76" },
                { label: "Well stocked (> 10 units)",  color: "#2E6B3E" },
              ].map(({ label, color }) => (
                <span key={label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ display: "inline-block", width: 12, height: 8, background: color, borderRadius: 1 }} />
                  {label}
                </span>
              ))}
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
