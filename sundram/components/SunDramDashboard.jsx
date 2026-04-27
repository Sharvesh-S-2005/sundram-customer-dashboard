"use client";
import { useState, useEffect, useRef } from "react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";

// ─── MOCK DATA ──────────────────────────────────────────────────────────────
const MOCK_SIDECARS = [
  { id: "sc_7a3f1", app: "Swiggy", status: "Active", env: "prod", region: "India", lastSeen: "2s ago", health: 99 },
  { id: "sc_2b9e4", app: "Meesho", status: "Active", env: "prod", region: "India", lastSeen: "5s ago", health: 97 },
  { id: "sc_4c1d8", app: "PhonePe", status: "Sleeping", env: "staging", region: "India", lastSeen: "12m ago", health: 0 },
  { id: "sc_9f3a2", app: "Razorpay", status: "Active", env: "prod", region: "US", lastSeen: "1s ago", health: 100 },
  { id: "sc_5d7b6", app: "Cred", status: "Active", env: "prod", region: "India", lastSeen: "3s ago", health: 94 },
  { id: "sc_1e8c3", app: "Zepto", status: "Sleeping", env: "dev", region: "EU", lastSeen: "2h ago", health: 0 },
  { id: "sc_8g2h9", app: "Groww", status: "Active", env: "prod", region: "India", lastSeen: "8s ago", health: 98 },
  { id: "sc_3i5j7", app: "Nykaa", status: "Active", env: "staging", region: "US", lastSeen: "14s ago", health: 91 },
];

const SECURITY_EVENTS = [
  { id: 1, ts: "2026-04-26 14:32:01", type: "Blocked", reason: "SQL Injection detected", ip: "103.21.244.19", endpoint: "/api/users", risk: 92 },
  { id: 2, ts: "2026-04-26 14:29:44", type: "Alert", reason: "Rate limit exceeded", ip: "185.220.101.4", endpoint: "/api/search", risk: 67 },
  { id: 3, ts: "2026-04-26 14:27:18", type: "Blocked", reason: "Bot detected", ip: "91.108.4.12", endpoint: "/api/checkout", risk: 78 },
  { id: 4, ts: "2026-04-26 14:24:55", type: "Blocked", reason: "XSS payload in body", ip: "5.79.68.110", endpoint: "/api/comments", risk: 88 },
  { id: 5, ts: "2026-04-26 14:22:11", type: "Alert", reason: "Unusual geo origin (CN)", ip: "210.14.67.3", endpoint: "/api/login", risk: 55 },
  { id: 6, ts: "2026-04-26 14:19:30", type: "Blocked", reason: "Payload size exceeded", ip: "45.143.201.7", endpoint: "/api/upload", risk: 71 },
  { id: 7, ts: "2026-04-26 14:15:02", type: "Blocked", reason: "SQL Injection detected", ip: "198.98.54.9", endpoint: "/api/products", risk: 95 },
  { id: 8, ts: "2026-04-26 14:11:44", type: "Alert", reason: "Sensitive data pattern", ip: "134.209.24.11", endpoint: "/api/profile", risk: 63 },
];

const AUDIT_LOGS = [
  { id: 1, ts: "2026-04-26 14:31:00", action: "Policy updated", detail: "XSS Detection enabled", user: "admin@sundram.io" },
  { id: 2, ts: "2026-04-26 14:28:00", action: "Sidecar created", detail: "sc_8g2h9 (Groww)", user: "raj@groww.in" },
  { id: 3, ts: "2026-04-26 14:20:00", action: "Login", detail: "Successful login from 49.206.1.1", user: "admin@sundram.io" },
  { id: 4, ts: "2026-04-26 13:55:00", action: "Billing updated", detail: "Upgraded to Pro plan", user: "dev@swiggy.com" },
  { id: 5, ts: "2026-04-26 13:40:00", action: "Sidecar toggled", detail: "sc_4c1d8 set to Sleep", user: "dev@phonepay.in" },
  { id: 6, ts: "2026-04-26 13:22:00", action: "Policy updated", detail: "IP deny list modified", user: "admin@sundram.io" },
];

const TRAFFIC_DATA = [
  { time: "00:00", requests: 2100, blocked: 142 },
  { time: "03:00", requests: 1400, blocked: 88 },
  { time: "06:00", requests: 3200, blocked: 210 },
  { time: "09:00", requests: 8900, blocked: 430 },
  { time: "12:00", requests: 12400, blocked: 680 },
  { time: "13:00", requests: 15200, blocked: 820 },
  { time: "14:00", requests: 18700, blocked: 960 },
  { time: "15:00", requests: 16300, blocked: 740 },
  { time: "18:00", requests: 11200, blocked: 540 },
  { time: "21:00", requests: 7400, blocked: 310 },
];

const ADMIN_CUSTOMERS = [
  { id: "ten_001", email: "dev@swiggy.com", plan: "Pro", sidecars: 4, requests: "2.1M" },
  { id: "ten_002", email: "infra@meesho.io", plan: "Enterprise", sidecars: 12, requests: "8.4M" },
  { id: "ten_003", email: "ops@razorpay.com", plan: "Enterprise", sidecars: 9, requests: "5.7M" },
  { id: "ten_004", email: "dev@cred.club", plan: "Pro", sidecars: 3, requests: "890K" },
  { id: "ten_005", email: "sre@groww.in", plan: "Basic", sidecars: 1, requests: "230K" },
];

const REVENUE_DATA = [
  { month: "Nov", mrr: 7200 }, { month: "Dec", mrr: 8100 }, { month: "Jan", mrr: 9400 },
  { month: "Feb", mrr: 10200 }, { month: "Mar", mrr: 11100 }, { month: "Apr", mrr: 12000 },
];

// ─── STYLES ──────────────────────────────────────────────────────────────────
const COLORS = {
  bg: "#0A0C10",
  surface: "#111318",
  surface2: "#181C22",
  border: "#1E2430",
  accent: "#00D4FF",
  accentDim: "#0099BB",
  green: "#00E676",
  red: "#FF4444",
  amber: "#FFB800",
  text: "#E8EDF5",
  textMuted: "#6B7A99",
  textDim: "#3A4560",
};

const styles = {
  app: { display: "flex", height: "100vh", background: COLORS.bg, color: COLORS.text, fontFamily: "'JetBrains Mono', 'Fira Code', monospace", overflow: "hidden" },
  sidebar: { width: 220, background: COLORS.surface, borderRight: `1px solid ${COLORS.border}`, display: "flex", flexDirection: "column", flexShrink: 0 },
  sidebarLogo: { padding: "20px 16px 12px", borderBottom: `1px solid ${COLORS.border}` },
  logoText: { fontSize: 16, fontWeight: 700, color: COLORS.accent, letterSpacing: "0.08em" },
  logoSub: { fontSize: 9, color: COLORS.textMuted, letterSpacing: "0.15em", marginTop: 2 },
  navSection: { padding: "8px 0" },
  navLabel: { fontSize: 9, color: COLORS.textDim, letterSpacing: "0.2em", padding: "8px 16px 4px", textTransform: "uppercase" },
  navItem: (active) => ({ display: "flex", alignItems: "center", gap: 8, padding: "7px 16px", cursor: "pointer", fontSize: 12, color: active ? COLORS.accent : COLORS.textMuted, background: active ? "rgba(0,212,255,0.06)" : "transparent", borderLeft: active ? `2px solid ${COLORS.accent}` : "2px solid transparent", transition: "all 0.15s" }),
  main: { flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" },
  topbar: { height: 52, background: COLORS.surface, borderBottom: `1px solid ${COLORS.border}`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 24px", flexShrink: 0 },
  content: { flex: 1, overflow: "auto", padding: 24 },
  card: { background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: 20 },
  statCard: { background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: "16px 20px" },
  statLabel: { fontSize: 10, color: COLORS.textMuted, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 6 },
  statVal: { fontSize: 28, fontWeight: 700, color: COLORS.text, lineHeight: 1 },
  statSub: { fontSize: 11, color: COLORS.textMuted, marginTop: 4 },
  grid4: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 },
  grid2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 },
  sectionTitle: { fontSize: 11, color: COLORS.textMuted, letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 16 },
  table: { width: "100%", borderCollapse: "collapse" },
  th: { fontSize: 9, color: COLORS.textDim, letterSpacing: "0.12em", textTransform: "uppercase", padding: "8px 12px", textAlign: "left", borderBottom: `1px solid ${COLORS.border}` },
  td: { fontSize: 12, color: COLORS.textMuted, padding: "10px 12px", borderBottom: `1px solid ${COLORS.border}` },
  badge: (color) => ({ display: "inline-block", fontSize: 10, padding: "2px 8px", borderRadius: 4, background: color === "green" ? "rgba(0,230,118,0.12)" : color === "red" ? "rgba(255,68,68,0.12)" : color === "amber" ? "rgba(255,184,0,0.12)" : "rgba(0,212,255,0.12)", color: color === "green" ? COLORS.green : color === "red" ? COLORS.red : color === "amber" ? COLORS.amber : COLORS.accent }),
  btn: (variant = "default") => ({ cursor: "pointer", border: "none", borderRadius: 6, padding: "8px 16px", fontSize: 12, fontFamily: "inherit", fontWeight: 600, letterSpacing: "0.05em", background: variant === "primary" ? COLORS.accent : variant === "danger" ? COLORS.red : COLORS.surface2, color: variant === "primary" ? "#000" : COLORS.text }),
  input: { background: COLORS.surface2, border: `1px solid ${COLORS.border}`, borderRadius: 6, padding: "8px 12px", color: COLORS.text, fontSize: 12, fontFamily: "inherit", width: "100%" },
  label: { fontSize: 10, color: COLORS.textMuted, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6, display: "block" },
  toggle: (on) => ({ width: 36, height: 20, borderRadius: 10, background: on ? COLORS.accent : COLORS.surface2, border: `1px solid ${on ? COLORS.accent : COLORS.border}`, cursor: "pointer", position: "relative", transition: "all 0.2s", flexShrink: 0 }),
  toggleThumb: (on) => ({ position: "absolute", width: 14, height: 14, borderRadius: 7, background: on ? "#000" : COLORS.textMuted, top: 2, left: on ? 18 : 2, transition: "all 0.2s" }),
};

// ─── COMPONENTS ──────────────────────────────────────────────────────────────
function Toggle({ on, onChange }) {
  return (
    <div style={styles.toggle(on)} onClick={() => onChange(!on)}>
      <div style={styles.toggleThumb(on)} />
    </div>
  );
}

function Toast({ msg, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, []);
  return (
    <div style={{ position: "fixed", bottom: 24, right: 24, background: COLORS.surface2, border: `1px solid ${COLORS.green}`, borderRadius: 8, padding: "12px 20px", fontSize: 12, color: COLORS.green, zIndex: 9999, display: "flex", alignItems: "center", gap: 8 }}>
      ✓ {msg}
    </div>
  );
}

function Skeleton() {
  return <div style={{ height: 16, background: COLORS.surface2, borderRadius: 4, animation: "pulse 1.5s infinite" }} />;
}

// ─── LOGIN ───────────────────────────────────────────────────────────────────
function Login({ onLogin }) {
  const [email, setEmail] = useState("admin@sundram.io");
  const [pass, setPass] = useState("demo1234");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const handleLogin = () => {
    setLoading(true); setErr("");
    setTimeout(() => {
      if (pass.length < 4) { setErr("Invalid credentials"); setLoading(false); return; }
      const role = email === "admin@sundram.io" ? "admin" : "customer";
      onLogin({ role, email });
      setLoading(false);
    }, 900);
  };

  return (
    <div style={{ minHeight: "100vh", background: COLORS.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ ...styles.card, width: 380, padding: 40 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: COLORS.accent, letterSpacing: "0.1em" }}>SUN-DRAM</div>
          <div style={{ fontSize: 10, color: COLORS.textMuted, letterSpacing: "0.2em", marginTop: 4 }}>ZERO TRUST PLATFORM</div>
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={styles.label}>Email</label>
          <input style={styles.input} value={email} onChange={e => setEmail(e.target.value)} />
        </div>
        <div style={{ marginBottom: 24 }}>
          <label style={styles.label}>Password</label>
          <input style={styles.input} type="password" value={pass} onChange={e => setPass(e.target.value)} />
        </div>
        {err && <div style={{ fontSize: 11, color: COLORS.red, marginBottom: 12 }}>{err}</div>}
        <button style={{ ...styles.btn("primary"), width: "100%", padding: "10px", fontSize: 13 }} onClick={handleLogin}>
          {loading ? "Authenticating..." : "Sign In"}
        </button>
        <div style={{ fontSize: 10, color: COLORS.textDim, textAlign: "center", marginTop: 20 }}>
          admin@sundram.io → Admin Portal · any other email → Customer
        </div>
      </div>
    </div>
  );
}

// ─── DASHBOARD PAGE ──────────────────────────────────────────────────────────
function DashboardPage() {
  const [loading, setLoading] = useState(true);
  useEffect(() => { setTimeout(() => setLoading(false), 700); }, []);

  const stats = [
    { label: "Active Sidecars", val: "12", sub: "+2 this week", color: COLORS.accent },
    { label: "Blocked Requests", val: "2,340", sub: "Last 24h", color: COLORS.red },
    { label: "Total Requests", val: "120K", sub: "Last 24h", color: COLORS.text },
    { label: "Threat Level", val: "MED", sub: "3 active alerts", color: COLORS.amber },
  ];

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>Overview</div>
        <div style={{ fontSize: 11, color: COLORS.textMuted }}>Real-time security intelligence · Updated every 2s</div>
      </div>
      <div style={{ ...styles.grid4, marginBottom: 20 }}>
        {stats.map(s => (
          <div key={s.label} style={{ ...styles.statCard, borderTop: `2px solid ${s.color}` }}>
            {loading ? <Skeleton /> : <>
              <div style={styles.statLabel}>{s.label}</div>
              <div style={{ ...styles.statVal, color: s.color }}>{s.val}</div>
              <div style={styles.statSub}>{s.sub}</div>
            </>}
          </div>
        ))}
      </div>
      <div style={{ ...styles.grid2, marginBottom: 20 }}>
        <div style={styles.card}>
          <div style={styles.sectionTitle}>Requests over time</div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={TRAFFIC_DATA}>
              <defs>
                <linearGradient id="grad1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={COLORS.accent} stopOpacity={0.2} />
                  <stop offset="95%" stopColor={COLORS.accent} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={COLORS.border} />
              <XAxis dataKey="time" tick={{ fill: COLORS.textDim, fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: COLORS.textDim, fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: COLORS.surface2, border: `1px solid ${COLORS.border}`, borderRadius: 6, fontSize: 11 }} />
              <Area type="monotone" dataKey="requests" stroke={COLORS.accent} fill="url(#grad1)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div style={styles.card}>
          <div style={styles.sectionTitle}>Blocked vs Allowed</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={TRAFFIC_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke={COLORS.border} />
              <XAxis dataKey="time" tick={{ fill: COLORS.textDim, fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: COLORS.textDim, fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: COLORS.surface2, border: `1px solid ${COLORS.border}`, borderRadius: 6, fontSize: 11 }} />
              <Bar dataKey="requests" fill={COLORS.accent} opacity={0.6} radius={[2, 2, 0, 0]} />
              <Bar dataKey="blocked" fill={COLORS.red} opacity={0.8} radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div style={styles.card}>
        <div style={styles.sectionTitle}>Recent Security Events</div>
        <table style={styles.table}>
          <thead><tr>{["Timestamp", "Type", "Reason", "IP", "Risk"].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr></thead>
          <tbody>
            {SECURITY_EVENTS.slice(0, 4).map(e => (
              <tr key={e.id}>
                <td style={styles.td}>{e.ts.split(" ")[1]}</td>
                <td style={styles.td}><span style={styles.badge(e.type === "Blocked" ? "red" : "amber")}>{e.type}</span></td>
                <td style={styles.td}>{e.reason}</td>
                <td style={{ ...styles.td, fontFamily: "monospace" }}>{e.ip}</td>
                <td style={{ ...styles.td, color: e.risk > 80 ? COLORS.red : e.risk > 60 ? COLORS.amber : COLORS.green }}>{e.risk}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── SIDECARS PAGE ───────────────────────────────────────────────────────────
function SidecarsPage({ onToast }) {
  const [sidecars, setSidecars] = useState(MOCK_SIDECARS);
  const [selected, setSelected] = useState(null);

  const toggle = (id) => {
    setSidecars(prev => prev.map(s => s.id === id ? { ...s, status: s.status === "Active" ? "Sleeping" : "Active", health: s.status === "Active" ? 0 : 99 } : s));
    onToast("Sidecar status updated");
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>Sidecars</div>
          <div style={{ fontSize: 11, color: COLORS.textMuted }}>{sidecars.filter(s => s.status === "Active").length} active · {sidecars.length} total</div>
        </div>
      </div>
      <div style={styles.card}>
        <table style={styles.table}>
          <thead>
            <tr>{["Sidecar ID", "App", "Status", "Env", "Region", "Last Seen", "Health", "Actions"].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {sidecars.map(s => (
              <tr key={s.id}>
                <td style={{ ...styles.td, fontFamily: "monospace", color: COLORS.accent, fontSize: 11 }}>{s.id}</td>
                <td style={{ ...styles.td, fontWeight: 600, color: COLORS.text }}>{s.app}</td>
                <td style={styles.td}><span style={styles.badge(s.status === "Active" ? "green" : "default")}>{s.status}</span></td>
                <td style={styles.td}><span style={styles.badge("default")}>{s.env}</span></td>
                <td style={styles.td}>{s.region}</td>
                <td style={styles.td}>{s.lastSeen}</td>
                <td style={styles.td}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <div style={{ width: 60, height: 4, background: COLORS.surface2, borderRadius: 2, overflow: "hidden" }}>
                      <div style={{ width: `${s.health}%`, height: "100%", background: s.health > 90 ? COLORS.green : s.health > 60 ? COLORS.amber : COLORS.textDim, borderRadius: 2 }} />
                    </div>
                    <span style={{ fontSize: 10, color: COLORS.textMuted }}>{s.health}%</span>
                  </div>
                </td>
                <td style={styles.td}>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button style={{ ...styles.btn(), fontSize: 10, padding: "4px 10px" }} onClick={() => toggle(s.id)}>
                      {s.status === "Active" ? "Sleep" : "Wake"}
                    </button>
                    <button style={{ ...styles.btn(), fontSize: 10, padding: "4px 10px", color: COLORS.accent }} onClick={() => setSelected(s)}>
                      View
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {selected && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 999 }} onClick={() => setSelected(null)}>
          <div style={{ ...styles.card, width: 440, padding: 28 }} onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
              <div style={{ fontSize: 14, fontWeight: 700 }}>{selected.app}</div>
              <button style={{ background: "none", border: "none", color: COLORS.textMuted, cursor: "pointer", fontSize: 16 }} onClick={() => setSelected(null)}>✕</button>
            </div>
            {[["Sidecar ID", selected.id], ["Status", selected.status], ["Environment", selected.env], ["Region", selected.region], ["Health", `${selected.health}%`], ["Last Seen", selected.lastSeen]].map(([k, v]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: `1px solid ${COLORS.border}`, fontSize: 12 }}>
                <span style={{ color: COLORS.textMuted }}>{k}</span>
                <span style={{ color: COLORS.text, fontFamily: "monospace" }}>{v}</span>
              </div>
            ))}
            <div style={{ marginTop: 16, background: COLORS.surface2, borderRadius: 6, padding: 12 }}>
              <div style={{ fontSize: 10, color: COLORS.textDim, marginBottom: 6 }}>BOOTSTRAP TOKEN</div>
              <code style={{ fontSize: 11, color: COLORS.accent }}>tok_{selected.id.replace("sc_", "")}_live</code>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── CREATE SIDECAR ──────────────────────────────────────────────────────────
function CreateSidecarPage({ onToast }) {
  const [form, setForm] = useState({ app: "", desc: "", region: "India", env: "prod", deploy: "docker", count: 1 });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState("curl");

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = () => {
    if (!form.app) return;
    setLoading(true);
    setTimeout(() => {
      const id = "sc_" + Math.random().toString(36).substr(2, 5);
      const token = "tok_" + Math.random().toString(36).substr(2, 8);
      setResult({ id, token });
      setLoading(false);
      onToast("Sidecar provisioned successfully");
    }, 1200);
  };

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>Create Sidecar</div>
        <div style={{ fontSize: 11, color: COLORS.textMuted }}>Provision a new Zero Trust sidecar for your application</div>
      </div>
      {!result ? (
        <div style={{ maxWidth: 560 }}>
          <div style={styles.card}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
              <div>
                <label style={styles.label}>Application Name *</label>
                <input style={styles.input} placeholder="e.g. Swiggy API" value={form.app} onChange={e => set("app", e.target.value)} />
              </div>
              <div>
                <label style={styles.label}>Region</label>
                <select style={{ ...styles.input, cursor: "pointer" }} value={form.region} onChange={e => set("region", e.target.value)}>
                  {["India", "US", "EU"].map(r => <option key={r}>{r}</option>)}
                </select>
              </div>
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={styles.label}>Description</label>
              <input style={styles.input} placeholder="Brief description..." value={form.desc} onChange={e => set("desc", e.target.value)} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 24 }}>
              <div>
                <label style={styles.label}>Environment</label>
                <select style={{ ...styles.input, cursor: "pointer" }} value={form.env} onChange={e => set("env", e.target.value)}>
                  {["prod", "staging", "dev"].map(r => <option key={r}>{r}</option>)}
                </select>
              </div>
              <div>
                <label style={styles.label}>Deployment</label>
                <select style={{ ...styles.input, cursor: "pointer" }} value={form.deploy} onChange={e => set("deploy", e.target.value)}>
                  {["docker", "manual"].map(r => <option key={r}>{r}</option>)}
                </select>
              </div>
              <div>
                <label style={styles.label}>Count</label>
                <input style={styles.input} type="number" min={1} max={20} value={form.count} onChange={e => set("count", e.target.value)} />
              </div>
            </div>
            <button style={{ ...styles.btn("primary"), padding: "10px 28px" }} onClick={submit} disabled={loading}>
              {loading ? "Provisioning..." : "Create Sidecar →"}
            </button>
          </div>
        </div>
      ) : (
        <div style={{ maxWidth: 600 }}>
          <div style={{ ...styles.card, borderColor: COLORS.green, borderTop: `2px solid ${COLORS.green}` }}>
            <div style={{ fontSize: 13, color: COLORS.green, marginBottom: 4 }}>✓ Sidecar provisioned</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
              <div>
                <div style={{ fontSize: 10, color: COLORS.textDim, marginBottom: 4 }}>SIDECAR ID</div>
                <code style={{ fontSize: 13, color: COLORS.accent }}>{result.id}</code>
              </div>
              <div>
                <div style={{ fontSize: 10, color: COLORS.textDim, marginBottom: 4 }}>BOOTSTRAP TOKEN · shown once</div>
                <code style={{ fontSize: 13, color: COLORS.amber }}>{result.token}</code>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
              {["curl", "docker"].map(t => (
                <button key={t} style={{ ...styles.btn(), fontSize: 10, padding: "4px 12px", color: tab === t ? COLORS.accent : COLORS.textMuted, borderColor: tab === t ? COLORS.accent : COLORS.border }} onClick={() => setTab(t)}>{t}</button>
              ))}
            </div>
            <div style={{ background: "#000", borderRadius: 6, padding: 16, fontFamily: "monospace", fontSize: 12 }}>
              {tab === "curl" ? (
                <code style={{ color: COLORS.green, whiteSpace: "pre-wrap" }}>{`curl -sSL https://install.sundram.io | bash \\
  -s -- \\
  --sidecar-id ${result.id} \\
  --token ${result.token}`}</code>
              ) : (
                <code style={{ color: COLORS.green, whiteSpace: "pre-wrap" }}>{`docker run -d sundram/sidecar:latest \\
  -e SIDECAR_ID=${result.id} \\
  -e TOKEN=${result.token} \\
  -e REGION=${form.region.toLowerCase()}`}</code>
              )}
            </div>
            <button style={{ ...styles.btn(), marginTop: 16, fontSize: 11 }} onClick={() => setResult(null)}>← Create another</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── POLICIES PAGE ───────────────────────────────────────────────────────────
function PoliciesPage({ onToast }) {
  const [p, setP] = useState({
    ipAllow: "49.206.0.0/16\n103.21.0.0/16",
    ipDeny: "91.108.4.0/24\n185.220.0.0/16",
    geoBlock: ["CN", "RU"],
    rateLimit: true, rps: 500, burst: 200,
    sqlInject: true, xss: true, botProtect: true, sensitivity: "Medium",
    payloadInspect: true, maxPayload: 10, sensitiveData: true,
    pqc: true, encType: "AES-GCM",
  });
  const set = (k, v) => setP(prev => ({ ...prev, [k]: v }));

  const save = () => onToast("Policies updated successfully");

  const Section = ({ title, children }) => (
    <div style={{ ...styles.card, marginBottom: 16 }}>
      <div style={{ fontSize: 11, color: COLORS.accent, letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 16, paddingBottom: 10, borderBottom: `1px solid ${COLORS.border}` }}>{title}</div>
      {children}
    </div>
  );

  const Row = ({ label, children }) => (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
      <span style={{ fontSize: 12, color: COLORS.textMuted }}>{label}</span>
      {children}
    </div>
  );

  return (
    <div style={{ maxWidth: 680 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>Policies</div>
          <div style={{ fontSize: 11, color: COLORS.textMuted }}>Configure security rules for all sidecars</div>
        </div>
        <button style={{ ...styles.btn("primary"), padding: "8px 24px" }} onClick={save}>Save Policies</button>
      </div>

      <Section title="A · Network Policies">
        <div style={{ marginBottom: 14 }}>
          <label style={styles.label}>IP Allow List</label>
          <textarea style={{ ...styles.input, height: 72, resize: "vertical", fontFamily: "monospace", fontSize: 11 }} value={p.ipAllow} onChange={e => set("ipAllow", e.target.value)} />
        </div>
        <div style={{ marginBottom: 14 }}>
          <label style={styles.label}>IP Deny List</label>
          <textarea style={{ ...styles.input, height: 72, resize: "vertical", fontFamily: "monospace", fontSize: 11 }} value={p.ipDeny} onChange={e => set("ipDeny", e.target.value)} />
        </div>
        <div>
          <label style={styles.label}>Geo Blocking</label>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {["IN", "US", "EU", "CN", "RU", "KP"].map(c => (
              <button key={c} onClick={() => set("geoBlock", p.geoBlock.includes(c) ? p.geoBlock.filter(x => x !== c) : [...p.geoBlock, c])}
                style={{ ...styles.btn(), fontSize: 11, padding: "4px 12px", background: p.geoBlock.includes(c) ? "rgba(255,68,68,0.15)" : COLORS.surface2, color: p.geoBlock.includes(c) ? COLORS.red : COLORS.textMuted }}>
                {c}
              </button>
            ))}
          </div>
        </div>
      </Section>

      <Section title="B · Rate Limiting">
        <Row label="Enable Rate Limiting"><Toggle on={p.rateLimit} onChange={v => set("rateLimit", v)} /></Row>
        <div style={{ marginBottom: 14 }}>
          <label style={styles.label}>Requests/sec: {p.rps}</label>
          <input type="range" min={1} max={1000} step={1} value={p.rps} onChange={e => set("rps", +e.target.value)} style={{ width: "100%" }} />
        </div>
        <div>
          <label style={styles.label}>Burst Control: {p.burst}</label>
          <input type="range" min={10} max={500} step={10} value={p.burst} onChange={e => set("burst", +e.target.value)} style={{ width: "100%" }} />
        </div>
      </Section>

      <Section title="C · Threat Detection">
        <Row label="SQL Injection Detection"><Toggle on={p.sqlInject} onChange={v => set("sqlInject", v)} /></Row>
        <Row label="XSS Detection"><Toggle on={p.xss} onChange={v => set("xss", v)} /></Row>
        <Row label="Bot Protection"><Toggle on={p.botProtect} onChange={v => set("botProtect", v)} /></Row>
        <Row label="Sensitivity">
          <select style={{ ...styles.input, width: 140 }} value={p.sensitivity} onChange={e => set("sensitivity", e.target.value)}>
            {["Low", "Medium", "High"].map(s => <option key={s}>{s}</option>)}
          </select>
        </Row>
      </Section>

      <Section title="D · Payload Inspection">
        <Row label="Enable Payload Inspection"><Toggle on={p.payloadInspect} onChange={v => set("payloadInspect", v)} /></Row>
        <div style={{ marginBottom: 14 }}>
          <label style={styles.label}>Max Payload Size: {p.maxPayload} MB</label>
          <input type="range" min={1} max={100} step={1} value={p.maxPayload} onChange={e => set("maxPayload", +e.target.value)} style={{ width: "100%" }} />
        </div>
        <Row label="Sensitive Data Detection">
          <input type="checkbox" checked={p.sensitiveData} onChange={e => set("sensitiveData", e.target.checked)} style={{ width: 16, height: 16, cursor: "pointer", accentColor: COLORS.accent }} />
        </Row>
      </Section>

      <Section title="E · Crypto / PQC">
        <Row label="Enable Post-Quantum Cryptography"><Toggle on={p.pqc} onChange={v => set("pqc", v)} /></Row>
        <Row label="Encryption Type">
          <select style={{ ...styles.input, width: 160 }} value={p.encType} onChange={e => set("encType", e.target.value)}>
            {["AES-GCM", "ChaCha20"].map(s => <option key={s}>{s}</option>)}
          </select>
        </Row>
      </Section>

      <button style={{ ...styles.btn("primary"), padding: "10px 32px", marginBottom: 8 }} onClick={save}>Save Policies</button>
    </div>
  );
}

// ─── SECURITY EVENTS ─────────────────────────────────────────────────────────
function SecurityEventsPage() {
  const [severity, setSeverity] = useState("All");
  const [typeF, setTypeF] = useState("All");
  const filtered = SECURITY_EVENTS.filter(e =>
    (typeF === "All" || e.type === typeF) &&
    (severity === "All" || (severity === "High" && e.risk > 80) || (severity === "Med" && e.risk > 60 && e.risk <= 80) || (severity === "Low" && e.risk <= 60))
  );

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>Security Events</div>
          <div style={{ fontSize: 11, color: COLORS.textMuted }}>{filtered.length} events · Last 24h</div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <select style={{ ...styles.input, width: 130 }} value={severity} onChange={e => setSeverity(e.target.value)}>
            {["All", "High", "Med", "Low"].map(s => <option key={s}>{s}</option>)}
          </select>
          <select style={{ ...styles.input, width: 130 }} value={typeF} onChange={e => setTypeF(e.target.value)}>
            {["All", "Blocked", "Alert"].map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>
      <div style={styles.card}>
        <table style={styles.table}>
          <thead>
            <tr>{["Timestamp", "Type", "Reason", "IP", "Endpoint", "Risk Score"].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {filtered.map(e => (
              <tr key={e.id}>
                <td style={{ ...styles.td, fontFamily: "monospace", fontSize: 11, color: COLORS.textDim }}>{e.ts}</td>
                <td style={styles.td}><span style={styles.badge(e.type === "Blocked" ? "red" : "amber")}>{e.type}</span></td>
                <td style={{ ...styles.td, color: COLORS.text }}>{e.reason}</td>
                <td style={{ ...styles.td, fontFamily: "monospace", fontSize: 11 }}>{e.ip}</td>
                <td style={{ ...styles.td, fontFamily: "monospace", fontSize: 11 }}>{e.endpoint}</td>
                <td style={styles.td}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 40, height: 4, background: COLORS.surface2, borderRadius: 2, overflow: "hidden" }}>
                      <div style={{ width: `${e.risk}%`, height: "100%", background: e.risk > 80 ? COLORS.red : e.risk > 60 ? COLORS.amber : COLORS.green }} />
                    </div>
                    <span style={{ color: e.risk > 80 ? COLORS.red : e.risk > 60 ? COLORS.amber : COLORS.green, fontWeight: 600 }}>{e.risk}</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── AUDIT LOGS ──────────────────────────────────────────────────────────────
function AuditLogsPage() {
  return (
    <div>
      <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>Audit Logs</div>
      <div style={{ fontSize: 11, color: COLORS.textMuted, marginBottom: 24 }}>Immutable log of all platform actions</div>
      <div style={styles.card}>
        <table style={styles.table}>
          <thead><tr>{["Timestamp", "Action", "Detail", "User"].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr></thead>
          <tbody>
            {AUDIT_LOGS.map(l => (
              <tr key={l.id}>
                <td style={{ ...styles.td, fontFamily: "monospace", fontSize: 11, color: COLORS.textDim }}>{l.ts}</td>
                <td style={styles.td}><span style={styles.badge("default")}>{l.action}</span></td>
                <td style={{ ...styles.td, color: COLORS.text }}>{l.detail}</td>
                <td style={{ ...styles.td, fontFamily: "monospace", fontSize: 11, color: COLORS.accent }}>{l.user}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── BILLING PAGE ────────────────────────────────────────────────────────────
function BillingPage({ onToast }) {
  const [plan, setPlan] = useState("Basic");
  const [paying, setPaying] = useState(null);

  const plans = [
    { name: "Basic", price: "$49/mo", sidecars: 3, requests: "1M/mo", features: ["3 sidecars", "Standard support", "Basic analytics"] },
    { name: "Pro", price: "$199/mo", sidecars: 10, requests: "10M/mo", features: ["10 sidecars", "Priority support", "Advanced analytics", "PQC encryption"] },
    { name: "Enterprise", price: "Custom", sidecars: 999, requests: "Unlimited", features: ["Unlimited sidecars", "24/7 dedicated support", "Custom policies", "SLA guarantee", "On-premise option"] },
  ];

  const handlePay = (p) => {
    setPaying(p);
    setTimeout(() => {
      setPlan(p.name);
      setPaying(null);
      onToast(`Upgraded to ${p.name} plan · ${p.sidecars === 999 ? "Unlimited" : p.sidecars} sidecar credits added`);
    }, 1500);
  };

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>Billing</div>
        <div style={{ fontSize: 11, color: COLORS.textMuted }}>Current plan: <span style={{ color: COLORS.accent }}>{plan}</span></div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, maxWidth: 800 }}>
        {plans.map(p => (
          <div key={p.name} style={{ ...styles.card, borderColor: p.name === plan ? COLORS.accent : COLORS.border, borderTopWidth: p.name === "Pro" ? 2 : 1, borderTopColor: p.name === "Pro" ? COLORS.accent : COLORS.border }}>
            {p.name === "Pro" && <div style={{ fontSize: 9, color: COLORS.accent, letterSpacing: "0.15em", marginBottom: 8 }}>MOST POPULAR</div>}
            <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>{p.name}</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: p.name === "Pro" ? COLORS.accent : COLORS.text, marginBottom: 4 }}>{p.price}</div>
            <div style={{ fontSize: 10, color: COLORS.textDim, marginBottom: 16 }}>{p.requests}</div>
            {p.features.map(f => (
              <div key={f} style={{ fontSize: 11, color: COLORS.textMuted, marginBottom: 6, display: "flex", gap: 6 }}>
                <span style={{ color: COLORS.green }}>✓</span> {f}
              </div>
            ))}
            <button
              style={{ ...styles.btn(p.name === "Pro" ? "primary" : "default"), width: "100%", marginTop: 16, padding: "8px" }}
              onClick={() => plan !== p.name && handlePay(p)}
              disabled={plan === p.name}
            >
              {paying?.name === p.name ? "Processing..." : plan === p.name ? "Current Plan" : "Upgrade →"}
            </button>
          </div>
        ))}
      </div>
      <div style={{ ...styles.card, marginTop: 20, maxWidth: 800 }}>
        <div style={styles.sectionTitle}>Usage This Month</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
          {[["Requests Used", "234K / 1M", 23], ["Sidecars Active", "2 / 3", 67], ["Data Inspected", "1.2 GB", 60]].map(([label, val, pct]) => (
            <div key={label}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ fontSize: 11, color: COLORS.textMuted }}>{label}</span>
                <span style={{ fontSize: 11, color: COLORS.text }}>{val}</span>
              </div>
              <div style={{ height: 4, background: COLORS.surface2, borderRadius: 2 }}>
                <div style={{ width: `${pct}%`, height: "100%", background: pct > 80 ? COLORS.red : COLORS.accent, borderRadius: 2 }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── ADMIN PAGES ─────────────────────────────────────────────────────────────
function AdminOverview() {
  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>Admin Overview</div>
        <div style={{ fontSize: 11, color: COLORS.textMuted }}>Platform-wide metrics</div>
      </div>
      <div style={{ ...styles.grid4, marginBottom: 20 }}>
        {[["Total Customers", "120", "+8 this month"], ["Active Sidecars", "540", "94% healthy"], ["MRR", "$12,000", "+$900 MoM"], ["Uptime", "99.97%", "30-day avg"]].map(([l, v, s]) => (
          <div key={l} style={styles.statCard}>
            <div style={styles.statLabel}>{l}</div>
            <div style={styles.statVal}>{v}</div>
            <div style={styles.statSub}>{s}</div>
          </div>
        ))}
      </div>
      <div style={styles.grid2}>
        <div style={styles.card}>
          <div style={styles.sectionTitle}>MRR Growth</div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={REVENUE_DATA}>
              <defs><linearGradient id="rev" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={COLORS.green} stopOpacity={0.2} /><stop offset="95%" stopColor={COLORS.green} stopOpacity={0} /></linearGradient></defs>
              <CartesianGrid strokeDasharray="3 3" stroke={COLORS.border} />
              <XAxis dataKey="month" tick={{ fill: COLORS.textDim, fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: COLORS.textDim, fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: COLORS.surface2, border: `1px solid ${COLORS.border}`, borderRadius: 6, fontSize: 11 }} />
              <Area type="monotone" dataKey="mrr" stroke={COLORS.green} fill="url(#rev)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div style={styles.card}>
          <div style={styles.sectionTitle}>System Health</div>
          {[["API Gateway", 99.9], ["Sidecar Registry", 99.7], ["Auth Service", 100], ["Billing Service", 99.5], ["PQC Module", 98.8]].map(([svc, up]) => (
            <div key={svc} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: up > 99 ? COLORS.green : COLORS.amber }} />
                <span style={{ fontSize: 12, color: COLORS.textMuted }}>{svc}</span>
              </div>
              <span style={{ fontSize: 12, color: up > 99 ? COLORS.green : COLORS.amber }}>{up}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function AdminCustomers() {
  return (
    <div>
      <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>Customers</div>
      <div style={{ fontSize: 11, color: COLORS.textMuted, marginBottom: 24 }}>120 tenants · 8 new this month</div>
      <div style={styles.card}>
        <table style={styles.table}>
          <thead><tr>{["Tenant ID", "Email", "Plan", "Sidecars", "Requests"].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr></thead>
          <tbody>
            {ADMIN_CUSTOMERS.map(c => (
              <tr key={c.id}>
                <td style={{ ...styles.td, fontFamily: "monospace", fontSize: 11, color: COLORS.textDim }}>{c.id}</td>
                <td style={{ ...styles.td, color: COLORS.accent }}>{c.email}</td>
                <td style={styles.td}><span style={styles.badge(c.plan === "Enterprise" ? "green" : c.plan === "Pro" ? "default" : "amber")}>{c.plan}</span></td>
                <td style={styles.td}>{c.sidecars}</td>
                <td style={styles.td}>{c.requests}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AdminSidecars({ onToast }) {
  const [sc, setSc] = useState(MOCK_SIDECARS);
  return (
    <div>
      <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>All Sidecars</div>
      <div style={{ fontSize: 11, color: COLORS.textMuted, marginBottom: 24 }}>540 total · admin view</div>
      <div style={styles.card}>
        <table style={styles.table}>
          <thead><tr>{["Sidecar ID", "App", "Tenant", "Status", "Health", "Kill Switch"].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr></thead>
          <tbody>
            {sc.map(s => (
              <tr key={s.id}>
                <td style={{ ...styles.td, fontFamily: "monospace", fontSize: 11, color: COLORS.accent }}>{s.id}</td>
                <td style={{ ...styles.td, fontWeight: 600, color: COLORS.text }}>{s.app}</td>
                <td style={{ ...styles.td, fontFamily: "monospace", fontSize: 11 }}>ten_00{sc.indexOf(s) + 1}</td>
                <td style={styles.td}><span style={styles.badge(s.status === "Active" ? "green" : "default")}>{s.status}</span></td>
                <td style={styles.td}>{s.health}%</td>
                <td style={styles.td}>
                  <button style={{ ...styles.btn(), fontSize: 10, padding: "3px 10px", color: COLORS.red }} onClick={() => { setSc(prev => prev.map(x => x.id === s.id ? { ...x, status: "Sleeping", health: 0 } : x)); onToast(`Kill switch triggered for ${s.id}`); }}>
                    Kill
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AdminRevenue() {
  return (
    <div>
      <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>Revenue</div>
      <div style={{ fontSize: 11, color: COLORS.textMuted, marginBottom: 24 }}>MRR & transactions</div>
      <div style={{ ...styles.grid4, marginBottom: 20 }}>
        {[["MRR", "$12,000", "+8.1%"], ["ARR", "$144,000", "projected"], ["Avg Revenue/Customer", "$100", "per month"], ["Churn", "1.2%", "last 30 days"]].map(([l, v, s]) => (
          <div key={l} style={styles.statCard}>
            <div style={styles.statLabel}>{l}</div>
            <div style={styles.statVal}>{v}</div>
            <div style={styles.statSub}>{s}</div>
          </div>
        ))}
      </div>
      <div style={styles.card}>
        <div style={styles.sectionTitle}>MRR Growth</div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={REVENUE_DATA}>
            <CartesianGrid strokeDasharray="3 3" stroke={COLORS.border} />
            <XAxis dataKey="month" tick={{ fill: COLORS.textDim, fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: COLORS.textDim, fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: COLORS.surface2, border: `1px solid ${COLORS.border}`, borderRadius: 6, fontSize: 11 }} formatter={(v) => [`$${v.toLocaleString()}`, "MRR"]} />
            <Bar dataKey="mrr" fill={COLORS.green} radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// ─── SIDEBAR CONFIG ──────────────────────────────────────────────────────────
const CUSTOMER_NAV = [
  { id: "dashboard", label: "Dashboard", icon: "▦" },
  { id: "sidecars", label: "Sidecars", icon: "◈" },
  { id: "create", label: "Create Sidecar", icon: "+" },
  { id: "policies", label: "Policies", icon: "⊞" },
  { id: "events", label: "Security Events", icon: "⚠" },
  { id: "audit", label: "Audit Logs", icon: "≡" },
  { id: "billing", label: "Billing", icon: "◎" },
];

const ADMIN_NAV = [
  { id: "admin_overview", label: "Overview", icon: "▦" },
  { id: "admin_customers", label: "Customers", icon: "◉" },
  { id: "admin_sidecars", label: "Sidecars", icon: "◈" },
  { id: "admin_revenue", label: "Revenue", icon: "$" },
];

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function SunDramApp() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (msg) => setToast(msg);

  const login = (u) => {
    setUser(u);
    setPage(u.role === "admin" ? "admin_overview" : "dashboard");
  };

  const logout = () => { setUser(null); setPage(null); };

  if (!user) return <Login onLogin={login} />;

  const nav = user.role === "admin" ? ADMIN_NAV : CUSTOMER_NAV;

  const renderPage = () => {
    const props = { onToast: showToast };
    if (page === "dashboard") return <DashboardPage />;
    if (page === "sidecars") return <SidecarsPage {...props} />;
    if (page === "create") return <CreateSidecarPage {...props} />;
    if (page === "policies") return <PoliciesPage {...props} />;
    if (page === "events") return <SecurityEventsPage />;
    if (page === "audit") return <AuditLogsPage />;
    if (page === "billing") return <BillingPage {...props} />;
    if (page === "admin_overview") return <AdminOverview />;
    if (page === "admin_customers") return <AdminCustomers />;
    if (page === "admin_sidecars") return <AdminSidecars {...props} />;
    if (page === "admin_revenue") return <AdminRevenue />;
    return null;
  };

  return (
    <>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 6px; } ::-webkit-scrollbar-track { background: #0A0C10; } ::-webkit-scrollbar-thumb { background: #1E2430; border-radius: 3px; }
        input[type=range] { accent-color: #00D4FF; }
        select option { background: #111318; color: #E8EDF5; }
        @keyframes pulse { 0%,100% { opacity: 0.4; } 50% { opacity: 0.8; } }
        tr:hover td { background: rgba(255,255,255,0.02); }
      `}</style>
      <div style={styles.app}>
        <div style={styles.sidebar}>
          <div style={styles.sidebarLogo}>
            <div style={styles.logoText}>SUN-DRAM</div>
            <div style={styles.logoSub}>ZERO TRUST PLATFORM</div>
          </div>
          <div style={{ padding: "8px 12px", borderBottom: `1px solid ${COLORS.border}` }}>
            <div style={{ fontSize: 9, color: COLORS.textDim, letterSpacing: "0.1em" }}>TENANT</div>
            <div style={{ fontSize: 11, color: COLORS.textMuted, marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.email}</div>
            <span style={{ ...styles.badge(user.role === "admin" ? "red" : "default"), fontSize: 9, marginTop: 4, display: "inline-block" }}>{user.role.toUpperCase()}</span>
          </div>
          <div style={styles.navSection}>
            <div style={styles.navLabel}>{user.role === "admin" ? "Admin" : "Navigation"}</div>
            {nav.map(item => (
              <div key={item.id} style={styles.navItem(page === item.id)} onClick={() => setPage(item.id)}>
                <span style={{ fontSize: 12, width: 16, textAlign: "center" }}>{item.icon}</span>
                {item.label}
              </div>
            ))}
          </div>
          <div style={{ marginTop: "auto", padding: 12, borderTop: `1px solid ${COLORS.border}` }}>
            <div style={{ ...styles.navItem(false), color: COLORS.red }} onClick={logout}>
              <span>⏻</span> Logout
            </div>
          </div>
        </div>
        <div style={styles.main}>
          <div style={styles.topbar}>
            <div style={{ fontSize: 11, color: COLORS.textMuted }}>
              {nav.find(n => n.id === page)?.label || ""}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: COLORS.green }} />
                <span style={{ fontSize: 10, color: COLORS.textMuted }}>All systems operational</span>
              </div>
              <div style={{ fontSize: 11, color: COLORS.textMuted }}>{user.email}</div>
            </div>
          </div>
          <div style={styles.content}>
            {renderPage()}
          </div>
        </div>
      </div>
      {toast && <Toast msg={toast} onClose={() => setToast(null)} />}
    </>
  );
}
