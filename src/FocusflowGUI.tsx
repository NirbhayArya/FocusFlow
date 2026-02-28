import { useState, useEffect, useRef } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from "recharts";
import { Home, CheckSquare, Target, Timer, BarChart2, Plus, X, Play, Pause, Square, Flame, Trash2 } from "lucide-react";

// ── Constants ─────────────────────────────────────────────────────
const CATS = [
  { id: "health", label: "Health", color: "#10b981", emoji: "🏃" },
  { id: "work", label: "Work", color: "#6366f1", emoji: "💼" },
  { id: "learning", label: "Learning", color: "#f59e0b", emoji: "📚" },
  { id: "personal", label: "Personal", color: "#ec4899", emoji: "🌱" },
  { id: "other", label: "Other", color: "#94a3b8", emoji: "✨" },
];

const QUADS = [
  { id: 1, label: "Do First", sub: "Urgent & Important", color: "#ef4444", bg: "rgba(239,68,68,0.1)" },
  { id: 2, label: "Schedule", sub: "Important, Not Urgent", color: "#6366f1", bg: "rgba(99,102,241,0.1)" },
  { id: 3, label: "Delegate", sub: "Urgent, Not Important", color: "#f59e0b", bg: "rgba(245,158,11,0.1)" },
  { id: 4, label: "Eliminate", sub: "Not Urgent or Important", color: "#64748b", bg: "rgba(100,116,139,0.1)" },
];

const uid = () => Math.random().toString(36).slice(2, 9);
const ds = (d = new Date()) => d.toISOString().slice(0, 10);
const now = () => ds();

const lastN = n => {
  const days = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    days.push(ds(d));
  }
  return days;
};

const dayLbl = s => { const d = new Date(s + "T12:00:00"); return ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"][d.getDay()]; };

const streak = (comp = {}) => {
  let n = 0, d = new Date();
  if (!comp[ds(d)]) d.setDate(d.getDate() - 1);
  while (comp[ds(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
};

const fmt = s => {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}:${String(sec).padStart(2, "0")}`;
};

const greeting = () => { const h = new Date().getHours(); return h < 12 ? "morning" : h < 17 ? "afternoon" : "evening"; };

// ── Shared styles ─────────────────────────────────────────────────
const C = {
  bg: "#0f172a", surface: "#1e293b", border: "#334155",
  text: "#e2e8f0", muted: "#64748b", accent: "#818cf8"
};

const card = { background: C.surface, borderRadius: 16, padding: 20, border: `1px solid ${C.border}` };
const cardS = { background: C.surface, borderRadius: 12, padding: 14, border: `1px solid ${C.border}` };
const inp = { background: C.bg, border: `1px solid ${C.border}`, borderRadius: 8, color: C.text, padding: "10px 14px", fontSize: 14, width: "100%", outline: "none", boxSizing: "border-box" };
const sel = { ...inp };
const tag = col => ({ background: col + "22", color: col, borderRadius: 6, padding: "2px 8px", fontSize: 12, fontWeight: 600, display: "inline-block" });
const btn = (bg = "#6366f1", extra = {}) => ({ background: bg, border: "none", borderRadius: 8, color: "#fff", padding: "9px 18px", cursor: "pointer", fontSize: 14, fontWeight: 600, ...extra });
const ghost = { background: "transparent", border: `1px solid ${C.border}`, borderRadius: 8, color: C.muted, padding: "8px 14px", cursor: "pointer", fontSize: 13 };

// ── Main App ──────────────────────────────────────────────────────
export default function App() {
  const [view, setView] = useState("dashboard");
  const [habits, setHabits] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [mobile, setMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const fn = () => setMobile(window.innerWidth < 768);
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);

  // ...existing code...
  useEffect(() => {
    (async () => {
      try { const r = localStorage.getItem("ff_habits"); if (r) setHabits(JSON.parse(r)); } catch { }
      try { const r = localStorage.getItem("ff_tasks"); if (r) setTasks(JSON.parse(r)); } catch { }
      try { const r = localStorage.getItem("ff_logs"); if (r) setLogs(JSON.parse(r)); } catch { }
      setLoaded(true);
    })();
  }, []);

  useEffect(() => { if (loaded) localStorage.setItem("ff_habits", JSON.stringify(habits)); }, [habits, loaded]);
  useEffect(() => { if (loaded) localStorage.setItem("ff_tasks", JSON.stringify(tasks)); }, [tasks, loaded]);
  useEffect(() => { if (loaded) localStorage.setItem("ff_logs", JSON.stringify(logs)); }, [logs, loaded]);
  // ...existing code...

  const NAV = [
    { id: "dashboard", label: "Home", Icon: Home },
    { id: "habits", label: "Habits", Icon: CheckSquare },
    { id: "tasks", label: "Tasks", Icon: Target },
    { id: "timer", label: "Timer", Icon: Timer },
    { id: "analytics", label: "Charts", Icon: BarChart2 },
  ];

  const navItem = ({ id, label, Icon }) => (
    <button key={id} onClick={() => setView(id)} style={{
      display: "flex", flexDirection: mobile ? "column" : "row",
      alignItems: "center", gap: mobile ? 2 : 10,
      padding: mobile ? "10px 0" : "11px 16px",
      flex: mobile ? 1 : undefined, width: mobile ? undefined : "100%",
      borderRadius: mobile ? 0 : 10, border: "none", cursor: "pointer",
      background: !mobile && view === id ? "rgba(99,102,241,0.2)" : "transparent",
      color: view === id ? C.accent : C.muted,
      fontSize: mobile ? 10 : 14, fontWeight: view === id ? 700 : 400,
    }}>
      <Icon size={mobile ? 20 : 17} />
      {label}
    </button>
  );

  if (!loaded) return (
    <div style={{ background: C.bg, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", color: C.muted, fontFamily: "system-ui,sans-serif" }}>
      Loading FocusFlow…
    </div>
  );

  return (
    <div style={{ background: C.bg, minHeight: "100vh", fontFamily: "system-ui,-apple-system,sans-serif", color: C.text }}>
      <div style={{ display: "flex" }}>

        {/* Sidebar – desktop */}
        {!mobile && (
          <aside style={{ width: 210, background: C.surface, borderRight: `1px solid ${C.border}`, position: "fixed", top: 0, left: 0, height: "100vh", display: "flex", flexDirection: "column", padding: "22px 10px", zIndex: 20 }}>
            <div style={{ fontSize: 19, fontWeight: 800, color: C.accent, marginBottom: 28, padding: "0 10px", letterSpacing: "-0.5px" }}>⚡ FocusFlow</div>
            {NAV.map(navItem)}
          </aside>
        )}

        {/* Mobile header */}
        {mobile && (
          <header style={{ position: "fixed", top: 0, left: 0, right: 0, background: C.surface, borderBottom: `1px solid ${C.border}`, padding: "13px 18px", zIndex: 20, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 17, fontWeight: 800, color: C.accent }}>⚡ FocusFlow</span>
            <span style={{ color: C.muted, fontSize: 13 }}>{NAV.find(n => n.id === view)?.label}</span>
          </header>
        )}

        {/* Main content */}
        <main style={{ flex: 1, marginLeft: mobile ? 0 : 210, marginTop: mobile ? 52 : 0, marginBottom: mobile ? 60 : 0, padding: mobile ? 14 : 30 }}>
          {view === "dashboard" && <Dash habits={habits} tasks={tasks} logs={logs} setView={setView} mobile={mobile} setHabits={setHabits} />}
          {view === "habits" && <Habits habits={habits} setHabits={setHabits} mobile={mobile} />}
          {view === "tasks" && <Tasks tasks={tasks} setTasks={setTasks} mobile={mobile} />}
          {view === "timer" && <TimerV habits={habits} logs={logs} setLogs={setLogs} mobile={mobile} />}
          {view === "analytics" && <Charts habits={habits} logs={logs} mobile={mobile} />}
        </main>
      </div>

      {/* Bottom nav – mobile */}
      {mobile && (
        <nav style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: C.surface, borderTop: `1px solid ${C.border}`, display: "flex", zIndex: 20 }}>
          {NAV.map(navItem)}
        </nav>
      )}
    </div>
  );
}

// ── Dashboard ─────────────────────────────────────────────────────
function Dash({ habits, tasks, logs, setView, mobile, setHabits }) {
  const t = now();
  const todayDone = habits.filter(h => h.completions?.[t]).length;
  const completion = habits.length ? Math.round((todayDone / habits.length) * 100) : 0;
  const totalTime = logs.filter(l => l.date === t).reduce((a, b) => a + b.dur, 0);
  const bestStr = habits.reduce((b, h) => Math.max(b, streak(h.completions)), 0);
  const urgent = tasks.filter(tk => tk.quadrant === 1 && !tk.done).length;

  const stats = [
    { label: "Today's Habits", val: `${todayDone}/${habits.length}`, sub: `${completion}% complete`, col: "#10b981", e: "✅" },
    { label: "Best Streak", val: bestStr, sub: "consecutive days", col: "#f59e0b", e: "🔥" },
    { label: "Time Tracked", val: fmt(totalTime), sub: "today", col: "#6366f1", e: "⏱️" },
    { label: "Do First Tasks", val: urgent, sub: "urgent & important", col: "#ef4444", e: "🎯" },
  ];

  const toggle = (id) => {
    setHabits(hs => hs.map(h => h.id !== id ? h : {
      ...h, completions: { ...h.completions, [now()]: !h.completions?.[now()] }
    }));
  };

  return (
    <div>
      <h1 style={{ fontSize: 24, fontWeight: 800, color: "#f1f5f9", marginBottom: 4 }}>Good {greeting()}! 👋</h1>
      <p style={{ color: C.muted, fontSize: 13, marginBottom: 22 }}>
        {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
      </p>

      {/* Stat cards */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
        {stats.map(s2 => (
          <div key={s2.label} style={{ ...cardS, padding: 16 }}>
            <div style={{ fontSize: 22, marginBottom: 4 }}>{s2.e}</div>
            <div style={{ fontSize: 26, fontWeight: 800, color: s2.col, lineHeight: 1 }}>{s2.val}</div>
            <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 4 }}>{s2.label}</div>
            <div style={{ fontSize: 11, color: C.muted }}>{s2.sub}</div>
          </div>
        ))}
      </div>

      {/* Habits quick-check + Tasks */}
      <div style={{ display: "grid", gridTemplateColumns: mobile ? "1fr" : "1fr 1fr", gap: 16 }}>
        <div style={card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <span style={{ fontWeight: 700, fontSize: 15 }}>Today's Habits</span>
            <button onClick={() => setView("habits")} style={{ ...ghost, fontSize: 12, padding: "4px 10px" }}>All</button>
          </div>
          {habits.length === 0 && <p style={{ color: C.muted, fontSize: 13 }}>No habits yet — add some!</p>}
          {habits.map(h => {
            const done = !!h.completions?.[t];
            const cat = CATS.find(c => c.id === h.category) || CATS[4];
            return (
              <div key={h.id} onClick={() => toggle(h.id)} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 0", borderBottom: `1px solid ${C.bg}`, cursor: "pointer" }}>
                <div style={{ width: 22, height: 22, borderRadius: 6, border: `2px solid ${cat.color}`, background: done ? cat.color : "transparent", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {done && <span style={{ color: "#fff", fontSize: 13, lineHeight: 1 }}>✓</span>}
                </div>
                <span style={{ flex: 1, fontSize: 14, color: done ? C.muted : C.text, textDecoration: done ? "line-through" : "none" }}>{h.name}</span>
                <span style={tag(cat.color)}>{streak(h.completions)}🔥</span>
              </div>
            );
          })}
        </div>

        <div style={card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <span style={{ fontWeight: 700, fontSize: 15 }}>Priority Tasks</span>
            <button onClick={() => setView("tasks")} style={{ ...ghost, fontSize: 12, padding: "4px 10px" }}>All</button>
          </div>
          {tasks.filter(tk => !tk.done).length === 0 && <p style={{ color: C.muted, fontSize: 13 }}>All clear! 🎉</p>}
          {tasks.filter(tk => !tk.done).slice(0, 6).map(tk => {
            const q = QUADS.find(q => q.id === tk.quadrant);
            return (
              <div key={tk.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 0", borderBottom: `1px solid ${C.bg}` }}>
                <span style={{ ...tag(q.color), whiteSpace: "nowrap", flexShrink: 0 }}>{q.label}</span>
                <span style={{ fontSize: 13, color: C.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{tk.name}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── Habits ────────────────────────────────────────────────────────
function Habits({ habits, setHabits, mobile }) {
  const [form, setForm] = useState({ name: "", category: "health" });
  const [adding, setAdding] = useState(false);
  const t = now();
  const week = lastN(7);

  const add = () => {
    if (!form.name.trim()) return;
    setHabits(hs => [...hs, { id: uid(), name: form.name.trim(), category: form.category, completions: {}, createdAt: t }]);
    setForm({ name: "", category: "health" });
    setAdding(false);
  };

  const toggle = (id) => setHabits(hs => hs.map(h => h.id !== id ? h : { ...h, completions: { ...h.completions, [t]: !h.completions?.[t] } }));
  const del = (id) => setHabits(hs => hs.filter(h => h.id !== id));

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h2 style={{ fontSize: 22, fontWeight: 800, color: "#f1f5f9", margin: 0 }}>Habit Tracker</h2>
        <button onClick={() => setAdding(a => !a)} style={btn("#6366f1", { display: "flex", alignItems: "center", gap: 6 })}>
          <Plus size={16} /> New Habit
        </button>
      </div>

      {adding && (
        <div style={{ ...card, marginBottom: 18, background: "#162032" }}>
          <p style={{ fontWeight: 600, fontSize: 15, marginBottom: 12, color: C.accent }}>Add New Habit</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <input style={inp} placeholder="Habit name (e.g. Drink 2L water)" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} onKeyDown={e => e.key === "Enter" && add()} />
            <select style={sel} value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
              {CATS.map(c => <option key={c.id} value={c.id}>{c.emoji} {c.label}</option>)}
            </select>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={add} style={btn("#10b981", { flex: 1 })}>Add Habit</button>
              <button onClick={() => setAdding(false)} style={{ ...ghost, borderRadius: 8 }}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {habits.length === 0 && (
        <div style={{ ...card, textAlign: "center", color: C.muted, padding: 40 }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🌱</div>
          No habits yet. Add your first one above!
        </div>
      )}

      {habits.map(h => {
        const cat = CATS.find(c => c.id === h.category) || CATS[4];
        const str = streak(h.completions);
        const done = !!h.completions?.[t];
        const pct = Math.round((week.filter(d => h.completions?.[d]).length / 7) * 100);
        return (
          <div key={h.id} style={{ ...card, marginBottom: 12 }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
              <div onClick={() => toggle(h.id)} style={{ marginTop: 2, width: 24, height: 24, borderRadius: 7, border: `2px solid ${cat.color}`, background: done ? cat.color : "transparent", cursor: "pointer", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {done && <span style={{ color: "#fff", fontSize: 14 }}>✓</span>}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
                  <span style={{ fontWeight: 700, fontSize: 15, color: done ? C.muted : C.text, textDecoration: done ? "line-through" : "none" }}>{h.name}</span>
                  <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                    <span style={tag(cat.color)}>{cat.emoji} {cat.label}</span>
                    {str > 0 && <span style={tag("#f59e0b")}>🔥 {str}</span>}
                    <button onClick={() => del(h.id)} style={{ background: "transparent", border: "none", cursor: "pointer", color: "#475569", padding: 0 }}><Trash2 size={15} /></button>
                  </div>
                </div>

                {/* 7-day grid */}
                <div style={{ display: "flex", gap: 4, marginTop: 10 }}>
                  {week.map(d => {
                    const filled = !!h.completions?.[d];
                    const isToday = d === t;
                    return (
                      <div key={d} style={{ flex: 1, textAlign: "center" }}>
                        <div style={{ fontSize: 9, color: isToday ? cat.color : C.muted, marginBottom: 3, fontWeight: isToday ? 700 : 400 }}>{dayLbl(d)}</div>
                        <div style={{ height: 22, borderRadius: 5, background: filled ? cat.color : C.bg, border: isToday && !filled ? `1px solid ${cat.color}` : "none", opacity: filled ? 1 : 0.6 }} />
                      </div>
                    );
                  })}
                </div>
                <div style={{ fontSize: 11, color: C.muted, marginTop: 6 }}>{pct}% this week</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── Tasks (Eisenhower) ────────────────────────────────────────────
function Tasks({ tasks, setTasks, mobile }) {
  const [form, setForm] = useState({ name: "", quadrant: 1 });
  const [adding, setAdding] = useState(false);
  const [activeQ, setActiveQ] = useState(null);

  const add = () => {
    if (!form.name.trim()) return;
    setTasks(ts => [...ts, { id: uid(), name: form.name.trim(), quadrant: Number(form.quadrant), done: false, createdAt: now() }]);
    setForm(f => ({ ...f, name: "" }));
    setAdding(false);
  };

  const toggle = id => setTasks(ts => ts.map(t => t.id === id ? { ...t, done: !t.done } : t));
  const del = id => setTasks(ts => ts.filter(t => t.id !== id));

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h2 style={{ fontSize: 22, fontWeight: 800, color: "#f1f5f9", margin: 0 }}>Task Matrix</h2>
        <button onClick={() => setAdding(a => !a)} style={btn("#6366f1", { display: "flex", alignItems: "center", gap: 6 })}>
          <Plus size={16} /> Add Task
        </button>
      </div>

      {adding && (
        <div style={{ ...card, marginBottom: 18, background: "#162032" }}>
          <p style={{ fontWeight: 600, fontSize: 15, marginBottom: 12, color: C.accent }}>New Task</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <input style={inp} placeholder="Task name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} onKeyDown={e => e.key === "Enter" && add()} />
            <select style={sel} value={form.quadrant} onChange={e => setForm(f => ({ ...f, quadrant: Number(e.target.value) }))}>
              {QUADS.map(q => <option key={q.id} value={q.id}>{q.label} — {q.sub}</option>)}
            </select>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={add} style={btn("#10b981", { flex: 1 })}>Add</button>
              <button onClick={() => setAdding(false)} style={{ ...ghost, borderRadius: 8 }}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* 2×2 Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {QUADS.map(q => (
          <div key={q.id} style={{ borderRadius: 14, border: `1px solid ${q.color}44`, background: q.bg, padding: 14 }}>
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontWeight: 700, color: q.color, fontSize: 14 }}>{q.label}</div>
              <div style={{ fontSize: 11, color: C.muted }}>{q.sub}</div>
            </div>
            {tasks.filter(t => t.quadrant === q.id).length === 0 && (
              <div style={{ color: C.muted, fontSize: 12, padding: "6px 0" }}>Empty</div>
            )}
            {tasks.filter(t => t.quadrant === q.id).map(tk => (
              <div key={tk.id} style={{ display: "flex", alignItems: "center", gap: 7, padding: "6px 0", borderBottom: `1px solid ${q.color}22` }}>
                <div onClick={() => toggle(tk.id)} style={{ width: 18, height: 18, borderRadius: 5, border: `2px solid ${q.color}`, background: tk.done ? q.color : "transparent", cursor: "pointer", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {tk.done && <span style={{ color: "#fff", fontSize: 11 }}>✓</span>}
                </div>
                <span style={{ flex: 1, fontSize: 13, color: tk.done ? C.muted : C.text, textDecoration: tk.done ? "line-through" : "none", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{tk.name}</span>
                <button onClick={() => del(tk.id)} style={{ background: "transparent", border: "none", cursor: "pointer", color: "#475569", padding: 0, flexShrink: 0 }}><X size={13} /></button>
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Completed section */}
      {tasks.filter(t => t.done).length > 0 && (
        <div style={{ ...card, marginTop: 16 }}>
          <div style={{ fontWeight: 600, fontSize: 14, color: "#10b981", marginBottom: 10 }}>✅ Completed ({tasks.filter(t => t.done).length})</div>
          {tasks.filter(t => t.done).map(tk => (
            <div key={tk.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 0", color: C.muted, fontSize: 13, borderBottom: `1px solid ${C.bg}` }}>
              <span style={{ textDecoration: "line-through", flex: 1 }}>{tk.name}</span>
              <span style={tag(QUADS[tk.quadrant - 1].color)}>{QUADS[tk.quadrant - 1].label}</span>
              <button onClick={() => del(tk.id)} style={{ background: "transparent", border: "none", cursor: "pointer", color: "#475569" }}><X size={13} /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Timer ─────────────────────────────────────────────────────────
function TimerV({ habits, logs, setLogs, mobile }) {
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [label, setLabel] = useState("");
  const [category, setCategory] = useState("work");
  const ref = useRef(null);

  useEffect(() => {
    if (running) {
      ref.current = setInterval(() => setElapsed(e => e + 1), 1000);
    } else {
      clearInterval(ref.current);
    }
    return () => clearInterval(ref.current);
  }, [running]);

  const startStop = () => setRunning(r => !r);

  const stop = () => {
    setRunning(false);
    if (elapsed >= 5) {
      setLogs(ls => [...ls, { id: uid(), label: label || "Untitled", category, dur: elapsed, date: now(), time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) }]);
    }
    setElapsed(0);
  };

  const todayLogs = logs.filter(l => l.date === now());
  const totalToday = todayLogs.reduce((a, b) => a + b.dur, 0);

  const byCat = CATS.map(c => ({
    ...c,
    dur: todayLogs.filter(l => l.category === c.id).reduce((a, b) => a + b.dur, 0)
  })).filter(c => c.dur > 0);

  return (
    <div>
      <h2 style={{ fontSize: 22, fontWeight: 800, color: "#f1f5f9", marginBottom: 20 }}>Time Tracker</h2>

      {/* Timer widget */}
      <div style={{ ...card, textAlign: "center", marginBottom: 20 }}>
        <div style={{ fontSize: mobile ? 56 : 72, fontWeight: 800, color: running ? "#10b981" : C.text, letterSpacing: "-2px", fontVariantNumeric: "tabular-nums", marginBottom: 10 }}>
          {fmt(elapsed)}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10, maxWidth: 380, margin: "0 auto 18px" }}>
          <input style={inp} placeholder="What are you working on?" value={label} onChange={e => setLabel(e.target.value)} disabled={running} />
          <select style={sel} value={category} onChange={e => setCategory(e.target.value)} disabled={running}>
            {CATS.map(c => <option key={c.id} value={c.id}>{c.emoji} {c.label}</option>)}
          </select>
        </div>

        <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
          <button onClick={startStop} style={btn(running ? "#f59e0b" : "#10b981", { display: "flex", alignItems: "center", gap: 8, padding: "12px 28px", fontSize: 16 })}>
            {running ? <><Pause size={18} /> Pause</> : <><Play size={18} /> Start</>}
          </button>
          {elapsed > 0 && (
            <button onClick={stop} style={btn("#ef4444", { display: "flex", alignItems: "center", gap: 8, padding: "12px 20px", fontSize: 16 })}>
              <Square size={18} /> Log & Reset
            </button>
          )}
        </div>
      </div>

      {/* Today's summary */}
      {todayLogs.length > 0 && (
        <>
          <div style={{ ...cardS, marginBottom: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <span style={{ fontWeight: 700, fontSize: 15 }}>Today's Log</span>
              <span style={tag("#6366f1")}>Total: {fmt(totalToday)}</span>
            </div>
            {byCat.map(c => (
              <div key={c.id} style={{ marginBottom: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                  <span style={{ color: c.color }}>{c.emoji} {c.label}</span>
                  <span style={{ color: C.text, fontWeight: 600 }}>{fmt(c.dur)}</span>
                </div>
                <div style={{ background: C.bg, borderRadius: 6, height: 6 }}>
                  <div style={{ background: c.color, borderRadius: 6, height: 6, width: `${Math.round((c.dur / totalToday) * 100)}%`, transition: "width 0.3s" }} />
                </div>
              </div>
            ))}
          </div>

          <div style={card}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 10, color: C.text }}>Sessions</div>
            {[...todayLogs].reverse().map(l => {
              const cat = CATS.find(c => c.id === l.category) || CATS[4];
              return (
                <div key={l.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: `1px solid ${C.bg}` }}>
                  <span style={tag(cat.color)}>{cat.emoji}</span>
                  <span style={{ flex: 1, fontSize: 13, color: C.text }}>{l.label}</span>
                  <span style={{ fontSize: 12, color: C.muted }}>{l.time}</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: cat.color }}>{fmt(l.dur)}</span>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

// ── Analytics ────────────────────────────────────────────────────
function Charts({ habits, logs, mobile }) {
  const week = lastN(7);
  const [range, setRange] = useState(7);
  const days = lastN(range);

  // Habit completion by day
  const habitData = days.map(d => ({
    day: dayLbl(d),
    completed: habits.filter(h => h.completions?.[d]).length,
    total: habits.length
  }));

  // Time by category over range
  const catTime = CATS.map(c => ({
    name: c.label,
    color: c.color,
    hours: +(logs.filter(l => l.category === c.id && days.includes(l.date)).reduce((a, b) => a + b.dur, 0) / 3600).toFixed(1)
  })).filter(c => c.hours > 0);

  // Daily time
  const timeData = days.map(d => ({
    day: dayLbl(d),
    hours: +(logs.filter(l => l.date === d).reduce((a, b) => a + b.dur, 0) / 3600).toFixed(2)
  }));

  // Streak leaderboard
  const ranked = [...habits].map(h => ({ ...h, str: streak(h.completions) })).sort((a, b) => b.str - a.str);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h2 style={{ fontSize: 22, fontWeight: 800, color: "#f1f5f9", margin: 0 }}>Analytics</h2>
        <div style={{ display: "flex", gap: 6 }}>
          {[7, 14, 30].map(r => (
            <button key={r} onClick={() => setRange(r)} style={{ ...ghost, background: range === r ? "rgba(99,102,241,0.2)" : "transparent", color: range === r ? C.accent : C.muted, padding: "6px 12px", borderColor: range === r ? C.accent : C.border }}>
              {r}d
            </button>
          ))}
        </div>
      </div>

      {/* Habit completion chart */}
      <div style={{ ...card, marginBottom: 16 }}>
        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 14 }}>📅 Daily Habit Completion</div>
        {habits.length === 0 ? <p style={{ color: C.muted, fontSize: 13 }}>No habits tracked yet.</p> : (
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={habitData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="day" tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={{ background: "#1e293b", border: `1px solid ${C.border}`, borderRadius: 8, color: C.text, fontSize: 13 }} />
              <Bar dataKey="completed" fill="#6366f1" radius={[5, 5, 0, 0]} name="Completed" />
              <Bar dataKey="total" fill="#334155" radius={[5, 5, 0, 0]} name="Total" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Time chart */}
      <div style={{ ...card, marginBottom: 16 }}>
        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 14 }}>⏱️ Hours Tracked Daily</div>
        {logs.length === 0 ? <p style={{ color: C.muted, fontSize: 13 }}>No time logged yet.</p> : (
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={timeData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="day" tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "#1e293b", border: `1px solid ${C.border}`, borderRadius: 8, color: C.text, fontSize: 13 }} formatter={v => [`${v}h`, "Time"]} />
              <Line type="monotone" dataKey="hours" stroke="#10b981" strokeWidth={2.5} dot={{ fill: "#10b981", r: 4 }} name="Hours" />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Time by category */}
      {catTime.length > 0 && (
        <div style={{ ...card, marginBottom: 16 }}>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 14 }}>🗂️ Time by Category</div>
          {catTime.map(c => (
            <div key={c.name} style={{ marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                <span style={{ color: c.color }}>{c.name}</span>
                <span style={{ color: C.text, fontWeight: 600 }}>{c.hours}h</span>
              </div>
              <div style={{ background: C.bg, borderRadius: 6, height: 8 }}>
                <div style={{ background: c.color, borderRadius: 6, height: 8, width: `${Math.round((c.hours / catTime.reduce((a, b) => a + b.hours, 0)) * 100)}%`, transition: "width 0.5s" }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Streak leaderboard */}
      {ranked.length > 0 && (
        <div style={card}>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 14 }}>🔥 Streak Leaderboard</div>
          {ranked.map((h, i) => {
            const cat = CATS.find(c => c.id === h.category) || CATS[4];
            const medals = ["🥇", "🥈", "🥉"];
            return (
              <div key={h.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 0", borderBottom: `1px solid ${C.bg}` }}>
                <span style={{ fontSize: 18, width: 28, textAlign: "center" }}>{medals[i] || `${i + 1}`}</span>
                <span style={tag(cat.color)}>{cat.emoji}</span>
                <span style={{ flex: 1, fontSize: 14, color: C.text }}>{h.name}</span>
                <span style={{ fontWeight: 800, color: "#f59e0b", fontSize: 15 }}>🔥 {h.str}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
