import { useState, useEffect, useRef } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  RadialBarChart, RadialBar, AreaChart, Area, PieChart, Pie, Cell
} from "recharts";

// ─── Types ──────────────────────────────────────────────────────────────────

type Tab = "command" | "navigator" | "crowd" | "assist" | "eco";

type Alert = { id: number; type: "danger" | "warn" | "ok"; msg: string; time: string };

type ChatMsg = { role: "user" | "ai"; text: string; lang?: string };

// ─── Constants ───────────────────────────────────────────────────────────────

const TABS: { id: Tab; label: string; emoji: string }[] = [
  { id: "command", label: "COMMAND", emoji: "🎯" },
  { id: "navigator", label: "NAVIGATOR", emoji: "🗺️" },
  { id: "crowd", label: "CROWD INTEL", emoji: "👥" },
  { id: "assist", label: "AI ASSIST", emoji: "🤖" },
  { id: "eco", label: "ECO HQ", emoji: "🌱" },
];

const STADIUMS = [
  { name: "MetLife Stadium", city: "New York", cap: 82500, fill: 94, status: "PACKED 🔥" },
  { name: "AT&T Stadium", city: "Dallas", cap: 80000, fill: 71, status: "FILLING UP ⚡" },
  { name: "SoFi Stadium", city: "Los Angeles", cap: 70240, fill: 88, status: "NEARLY FULL 🎺" },
  { name: "Lumen Field", city: "Seattle", cap: 68740, fill: 55, status: "COMFY 😎" },
  { name: "Arrowhead Stadium", city: "Kansas City", cap: 76416, fill: 99, status: "SOLD OUT 🏆" },
];

const CROWD_DATA = [
  { zone: "GATE A", density: 92, color: "#FF3D00" },
  { zone: "GATE B", density: 61, color: "#FFE500" },
  { zone: "GATE C", density: 78, color: "#FFE500" },
  { zone: "GATE D", density: 34, color: "#00FF88" },
  { zone: "NORTH STAND", density: 89, color: "#FF3D00" },
  { zone: "SOUTH STAND", density: 45, color: "#00FF88" },
  { zone: "FOOD COURT", density: 97, color: "#FF3D00" },
  { zone: "MERCH ZONE", density: 72, color: "#FFE500" },
];

const FLOW_DATA = [
  { time: "14:00", fans: 1200, exits: 80 },
  { time: "15:00", fans: 4500, exits: 210 },
  { time: "16:00", fans: 8900, exits: 340 },
  { time: "17:00", fans: 14200, exits: 890 },
  { time: "18:00", fans: 19800, exits: 1200 },
  { time: "19:00", fans: 22400, exits: 1800 },
  { time: "20:00", fans: 23100, exits: 2400 },
  { time: "21:00", fans: 21000, exits: 8900 },
];

const ALERTS: Alert[] = [
  { id: 1, type: "danger", msg: "FOOD COURT at 97% capacity — reroute NOW!", time: "2 min ago" },
  { id: 2, type: "warn", msg: "Gate A queue exceeds 12-min wait threshold", time: "5 min ago" },
  { id: 3, type: "warn", msg: "Shuttle BLUE-7 delayed by 8 min on Route 3", time: "9 min ago" },
  { id: 4, type: "ok", msg: "North Stand crowd dispersed successfully ✓", time: "14 min ago" },
  { id: 5, type: "ok", msg: "Medical team deployed to Section 112 ✓", time: "18 min ago" },
];

const TRANSPORT_SHUTTLES = [
  { id: "RED-1", route: "Downtown Loop", eta: "3 min", capacity: 82, status: "ON TIME" },
  { id: "BLUE-7", route: "Airport Express", eta: "11 min", capacity: 45, status: "DELAYED" },
  { id: "GREEN-3", route: "Fan Zone Link", eta: "1 min", capacity: 91, status: "ARRIVING" },
  { id: "GOLD-2", route: "VIP Circuit", eta: "7 min", capacity: 30, status: "ON TIME" },
];

const AI_RESPONSES: Record<string, string> = {
  default: "⚽ I'm STADIUMAI — your World Cup 2026 super-brain! Ask me about navigation, crowd intel, shuttles, or anything stadium-related. GO GO GO!",
  navigate: "🗺️ To reach Section 114 from Gate A: Head LEFT past the concessions (avoid the Food Court — it's a zoo right now 🐒), take Elevator B2 to Level 3. ETA: ~4 minutes. Crowd density: LOW. You're welcome!",
  crowd: "👥 LIVE CROWD SNAPSHOT: Food Court is CRITICAL (97%!), Gate A has a 12-min queue. AI suggests opening Gate F as overflow. I've already pinged 3 security teams. Situation: MANAGED 💪",
  food: "🌮 TOP PICKS RIGHT NOW: Taco Zone (Section 108, 2-min wait), BBQ Barn (Level 2 North, 4-min wait). Skip the Food Court — it's absolute chaos right now 😅 Pro tip: order via the app to skip queues!",
  shuttle: "🚌 NEXT SHUTTLES: GREEN-3 arrives in 1 min at Bay 3 (91% full — hustle!), RED-1 in 3 min at Bay 1. BLUE-7 is running late (sorry!). Tip: Bay 5 has a secret express route — shh! 🤫",
  emergency: "🚨 EMERGENCY PROTOCOL ACTIVATED! Broadcasting to all security channels. Medical team is being dispatched. Please stay calm and follow the illuminated exit signs. I've cleared Routes A3 and B1 for emergency access!",
  parking: "🅿️ PARKING UPDATE: Lot A = FULL 🔴, Lot B = 23% available 🟡, Lot C = 67% available 🟢. Smart tip: Lot C is 5 min walk but has a direct shuttle back every 8 min. Worth it!",
  accessibility: "♿ ACCESSIBILITY ROUTES: All elevator banks are operational! Companion seating available at Sections 101-104, 201-204. Dedicated drop-off at Gate G. Sensory room open at Level 1, Room 12. Need more help? I'll send a volunteer to you! 💙",
};

const ECO_DATA = [
  { name: "Recycled", value: 67, fill: "#00FF88" },
  { name: "Composted", value: 21, fill: "#FFE500" },
  { name: "Landfill", value: 12, fill: "#FF3D00" },
];

const ECO_METRICS = [
  { label: "Solar Energy Used", value: "78%", icon: "☀️", color: "#FFE500" },
  { label: "Water Saved vs 2022", value: "34%", icon: "💧", color: "#00D4FF" },
  { label: "Carbon Offset", value: "1,240t", icon: "🌳", color: "#00FF88" },
  { label: "EV Shuttles Active", value: "32/40", icon: "⚡", color: "#FF6B9D" },
];

const LANGUAGES = ["🇺🇸 English", "🇪🇸 Español", "🇫🇷 Français", "🇩🇪 Deutsch", "🇵🇹 Português", "🇸🇦 العربية", "🇯🇵 日本語", "🇨🇳 中文"];

const STAFF_TASKS = [
  { id: "V001", name: "Maria G.", role: "GATE MARSHAL", zone: "Gate A", status: "ACTIVE", alert: true },
  { id: "V002", name: "James K.", role: "FIRST AID", zone: "Section 112", status: "DEPLOYED", alert: false },
  { id: "V003", name: "Priya S.", role: "TRANSLATOR", zone: "Info Hub", status: "ACTIVE", alert: false },
  { id: "V004", name: "Carlos M.", role: "CROWD CTRL", zone: "Food Court", status: "URGENT", alert: true },
  { id: "V005", name: "Emma T.", role: "ECO WARDEN", zone: "South Stand", status: "ACTIVE", alert: false },
];

// ─── Components ──────────────────────────────────────────────────────────────

function BrutalCard({
  children,
  className = "",
  color = "#FFFFFF",
  shadowColor = "#0A0A0A",
}: {
  children: React.ReactNode;
  className?: string;
  color?: string;
  shadowColor?: string;
}) {
  return (
    <div
      className={`border-4 border-foreground p-4 ${className}`}
      style={{
        backgroundColor: color,
        boxShadow: `6px 6px 0px ${shadowColor}`,
      }}
    >
      {children}
    </div>
  );
}

function BrutalButton({
  children,
  onClick,
  color = "#FF3D00",
  textColor = "#FFFFFF",
  className = "",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  color?: string;
  textColor?: string;
  className?: string;
}) {
  const [pressed, setPressed] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseDown={() => setPressed(true)}
      onMouseUp={() => setPressed(false)}
      onMouseLeave={() => setPressed(false)}
      className={`border-4 border-foreground px-4 py-2 font-black uppercase tracking-wider transition-none cursor-pointer ${className}`}
      style={{
        backgroundColor: color,
        color: textColor,
        boxShadow: pressed ? "2px 2px 0px #0A0A0A" : "5px 5px 0px #0A0A0A",
        transform: pressed ? "translate(3px, 3px)" : "translate(0,0)",
        fontFamily: "'Archivo Black', sans-serif",
      }}
    >
      {children}
    </button>
  );
}

function PulseDot({ color }: { color: string }) {
  return (
    <span
      className="inline-block w-3 h-3 rounded-full border-2 border-foreground mr-2"
      style={{ backgroundColor: color, animation: "pulse 1.4s ease-in-out infinite" }}
    />
  );
}

function AlertBadge({ type }: { type: Alert["type"] }) {
  const map = { danger: { bg: "#FF3D00", label: "🚨 CRITICAL" }, warn: { bg: "#FFE500", label: "⚠️ WARN" }, ok: { bg: "#00FF88", label: "✅ OK" } };
  const { bg, label } = map[type];
  return (
    <span
      className="text-xs font-black px-2 py-0.5 border-2 border-foreground uppercase"
      style={{ backgroundColor: bg, fontFamily: "'Space Mono', monospace" }}
    >
      {label}
    </span>
  );
}

function StatTicker({ value, label, emoji, color }: { value: string; label: string; emoji: string; color: string }) {
  return (
    <BrutalCard color={color} className="flex flex-col gap-1">
      <span className="text-3xl">{emoji}</span>
      <span
        className="text-4xl font-black leading-none"
        style={{ fontFamily: "'Archivo Black', sans-serif" }}
      >
        {value}
      </span>
      <span className="text-xs font-black uppercase tracking-widest" style={{ fontFamily: "'Space Mono', monospace" }}>
        {label}
      </span>
    </BrutalCard>
  );
}

// ─── Views ───────────────────────────────────────────────────────────────────

function CommandView() {
  const [ticker, setTicker] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTicker((v) => v + 1), 3000);
    return () => clearInterval(t);
  }, []);

  const tickerMsgs = [
    "⚽ MATCH ALERT: ARG vs FRA — 78,000 fans filling MetLife Stadium right now!",
    "🚨 AI REROUTING: Gate A queue — overflow directed to Gate F automatically",
    "🌱 ECO UPDATE: 67% waste recycled today — new tournament record!",
    "🤖 AI PROCESSED 48,293 fan queries in the last hour — zero human agents needed!",
    "🚌 14 EV shuttles deployed — 1,200 fans transported carbon-free since 6PM",
    "♿ Accessibility request fulfilled in 47 seconds — personal best today!",
  ];

  return (
    <div className="space-y-6">
      {/* Ticker */}
      <div
        className="border-4 border-foreground bg-foreground text-background py-3 px-6 overflow-hidden"
        style={{ boxShadow: "6px 6px 0px #FF3D00" }}
      >
        <div className="flex items-center gap-4">
          <span
            className="text-xs font-black shrink-0 bg-primary text-primary-foreground px-2 py-1 border-2 border-background"
            style={{ fontFamily: "'Space Mono', monospace" }}
          >
            LIVE FEED
          </span>
          <p className="font-bold truncate" style={{ fontFamily: "'Nunito', sans-serif" }}>
            {tickerMsgs[ticker % tickerMsgs.length]}
          </p>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatTicker value="82,491" label="Fans Today" emoji="👟" color="#FFE500" />
        <StatTicker value="97.4%" label="AI Accuracy" emoji="🤖" color="#00D4FF" />
        <StatTicker value="23 sec" label="Avg Response" emoji="⚡" color="#00FF88" />
        <StatTicker value="4 🚨" label="Active Alerts" emoji="🔔" color="#FF3D00" />
      </div>

      {/* Stadium Status */}
      <BrutalCard color="#FFFFFF">
        <h2 className="text-2xl font-black uppercase mb-4" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
          🏟️ STADIUM STATUS — LIVE
        </h2>
        <div className="space-y-3">
          {STADIUMS.map((s) => (
            <div key={s.name} className="border-3 border-foreground p-3 flex flex-col md:flex-row md:items-center gap-3"
              style={{ border: "3px solid #0A0A0A" }}>
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-black text-lg" style={{ fontFamily: "'Archivo Black', sans-serif" }}>{s.name}</span>
                  <span className="text-sm font-bold text-muted-foreground">{s.city}</span>
                  <span
                    className="text-xs font-black px-2 py-0.5 border-2 border-foreground"
                    style={{
                      backgroundColor: s.fill > 90 ? "#FF3D00" : s.fill > 70 ? "#FFE500" : "#00FF88",
                      fontFamily: "'Space Mono', monospace",
                    }}
                  >
                    {s.status}
                  </span>
                </div>
                <div className="mt-2 h-4 border-2 border-foreground bg-muted">
                  <div
                    className="h-full transition-all duration-1000"
                    style={{
                      width: `${s.fill}%`,
                      backgroundColor: s.fill > 90 ? "#FF3D00" : s.fill > 70 ? "#FFE500" : "#00FF88",
                    }}
                  />
                </div>
              </div>
              <div className="text-right shrink-0">
                <span className="text-2xl font-black" style={{ fontFamily: "'Archivo Black', sans-serif" }}>{s.fill}%</span>
                <p className="text-xs font-bold text-muted-foreground" style={{ fontFamily: "'Space Mono', monospace" }}>
                  {(s.cap * s.fill / 100).toLocaleString()} / {s.cap.toLocaleString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      </BrutalCard>

      {/* Alerts + Staff */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <BrutalCard color="#FFFBEE">
          <h2 className="text-xl font-black uppercase mb-3" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
            🔔 AI ALERTS
          </h2>
          <div className="space-y-2">
            {ALERTS.map((a) => (
              <div key={a.id} className="flex items-start gap-2 border-2 border-foreground p-2"
                style={{ backgroundColor: a.type === "danger" ? "#FFE5E0" : a.type === "warn" ? "#FFFAE0" : "#E0FFE8" }}>
                <AlertBadge type={a.type} />
                <div className="flex-1">
                  <p className="text-sm font-bold">{a.msg}</p>
                  <p className="text-xs text-muted-foreground" style={{ fontFamily: "'Space Mono', monospace" }}>{a.time}</p>
                </div>
              </div>
            ))}
          </div>
        </BrutalCard>

        <BrutalCard color="#FFFBEE">
          <h2 className="text-xl font-black uppercase mb-3" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
            👷 STAFF INTEL
          </h2>
          <div className="space-y-2">
            {STAFF_TASKS.map((s) => (
              <div key={s.id} className="flex items-center gap-2 border-2 border-foreground p-2 bg-card">
                <div
                  className="w-8 h-8 border-2 border-foreground flex items-center justify-center font-black text-xs shrink-0"
                  style={{
                    backgroundColor: s.alert ? "#FF3D00" : "#00FF88",
                    color: s.alert ? "#FFFFFF" : "#0A0A0A",
                    fontFamily: "'Space Mono', monospace",
                  }}
                >
                  {s.id.slice(-2)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-black text-sm truncate">{s.name}</p>
                  <p className="text-xs text-muted-foreground" style={{ fontFamily: "'Space Mono', monospace" }}>{s.role} • {s.zone}</p>
                </div>
                <span
                  className="text-xs font-black px-2 py-0.5 border-2 border-foreground shrink-0"
                  style={{
                    backgroundColor: s.status === "URGENT" ? "#FF3D00" : s.status === "DEPLOYED" ? "#00D4FF" : "#00FF88",
                    fontFamily: "'Space Mono', monospace",
                  }}
                >
                  {s.status}
                </span>
              </div>
            ))}
          </div>
        </BrutalCard>
      </div>

      {/* Fan Flow Chart */}
      <BrutalCard color="#FFFFFF">
        <h2 className="text-xl font-black uppercase mb-4" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
          📈 FAN FLOW — HOURLY (METLIFE STADIUM)
        </h2>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={FLOW_DATA}>
            <XAxis dataKey="time" tick={{ fontFamily: "'Space Mono', monospace", fontSize: 11, fontWeight: 700 }} />
            <YAxis tick={{ fontFamily: "'Space Mono', monospace", fontSize: 11, fontWeight: 700 }} />
            <Tooltip
              contentStyle={{
                border: "3px solid #0A0A0A",
                borderRadius: 0,
                fontFamily: "'Space Mono', monospace",
                fontWeight: 700,
              }}
            />
            <Area type="monotone" dataKey="fans" stroke="#FF3D00" fill="#FF3D00" fillOpacity={0.3} strokeWidth={3} name="Arrivals" />
            <Area type="monotone" dataKey="exits" stroke="#00D4FF" fill="#00D4FF" fillOpacity={0.3} strokeWidth={3} name="Exits" />
          </AreaChart>
        </ResponsiveContainer>
      </BrutalCard>
    </div>
  );
}

function NavigatorView() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [result, setResult] = useState<null | {
    time: string; density: string; steps: string[]; tip: string
  }>(null);
  const [lang, setLang] = useState("🇺🇸 English");

  const destinations = [
    "Section 114 🪑", "Gate A 🚪", "Gate B 🚪", "Gate F 🚪",
    "Food Court 🌮", "Merch Zone 🛍️", "First Aid ⛑️",
    "VIP Lounge 💎", "Parking Lot A 🅿️", "Shuttle Bay 🚌",
    "Sensory Room ♿", "Prayer Room 🕌", "Fan Zone 🎉",
  ];

  const origins = [
    "Main Entrance 🚶", "Gate A 🚪", "Gate B 🚪", "Parking Lot A 🅿️",
    "Shuttle Bay 🚌", "Metro Exit 🚇", "Uber Drop-off 🚗",
  ];

  const navigate = () => {
    if (!from || !to) return;
    setResult({
      time: `${Math.floor(Math.random() * 6) + 2} min`,
      density: ["LOW 🟢", "MODERATE 🟡", "HIGH 🔴"][Math.floor(Math.random() * 3)],
      steps: [
        `Start at ${from}`,
        "Head NORTH past Concessions Row",
        "Take Elevator B2 (accessible!) to Level 3",
        "Turn RIGHT at the giant World Cup mural 🎨",
        `Arrive at ${to} — enjoy the view! ⚽`,
      ],
      tip: "💡 AI TIP: Current route avoids the chaotic Food Court. You're welcome!",
    });
  };

  return (
    <div className="space-y-6">
      <BrutalCard color="#FFE500">
        <h2 className="text-3xl font-black uppercase mb-1" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
          🗺️ AI NAVIGATOR
        </h2>
        <p className="font-bold">Real-time pathfinding through 80,000-fan chaos. We got you.</p>
      </BrutalCard>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <BrutalCard color="#FFFFFF">
          <h3 className="font-black uppercase mb-3 text-lg">🌐 LANGUAGE</h3>
          <div className="grid grid-cols-2 gap-2">
            {LANGUAGES.map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                className="border-3 border-foreground p-2 text-sm font-bold text-left transition-none"
                style={{
                  border: "3px solid #0A0A0A",
                  backgroundColor: lang === l ? "#FF3D00" : "#F0EDD8",
                  color: lang === l ? "#FFFFFF" : "#0A0A0A",
                  boxShadow: lang === l ? "3px 3px 0px #0A0A0A" : "none",
                  fontFamily: "'Nunito', sans-serif",
                }}
              >
                {l}
              </button>
            ))}
          </div>
        </BrutalCard>

        <BrutalCard color="#FFFFFF">
          <h3 className="font-black uppercase mb-3 text-lg">📍 FIND MY WAY</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-black uppercase mb-1" style={{ fontFamily: "'Space Mono', monospace" }}>
                FROM:
              </label>
              <select
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="w-full border-3 border-foreground p-2 font-bold bg-muted"
                style={{ border: "3px solid #0A0A0A", fontFamily: "'Nunito', sans-serif" }}
              >
                <option value="">-- Where are you? --</option>
                {origins.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-black uppercase mb-1" style={{ fontFamily: "'Space Mono', monospace" }}>
                TO:
              </label>
              <select
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="w-full border-3 border-foreground p-2 font-bold bg-muted"
                style={{ border: "3px solid #0A0A0A", fontFamily: "'Nunito', sans-serif" }}
              >
                <option value="">-- Where to? --</option>
                {destinations.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <BrutalButton onClick={navigate} color="#FF3D00" className="w-full text-center">
              🧭 GET AI ROUTE
            </BrutalButton>
          </div>
        </BrutalCard>
      </div>

      {result && (
        <BrutalCard color="#00D4FF" shadowColor="#FF3D00">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-4xl">🧭</span>
            <div>
              <h3 className="font-black text-2xl uppercase" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
                ROUTE FOUND!
              </h3>
              <div className="flex gap-3 flex-wrap">
                <span className="text-sm font-black" style={{ fontFamily: "'Space Mono', monospace" }}>
                  ⏱️ {result.time}
                </span>
                <span className="text-sm font-black" style={{ fontFamily: "'Space Mono', monospace" }}>
                  👥 Density: {result.density}
                </span>
                <span className="text-sm font-black" style={{ fontFamily: "'Space Mono', monospace" }}>
                  🌐 {lang}
                </span>
              </div>
            </div>
          </div>
          <div className="space-y-2">
            {result.steps.map((step, i) => (
              <div key={i} className="flex items-start gap-3 border-2 border-foreground p-3 bg-card">
                <span
                  className="w-8 h-8 border-2 border-foreground bg-foreground text-background flex items-center justify-center font-black text-sm shrink-0"
                  style={{ fontFamily: "'Space Mono', monospace" }}
                >
                  {i + 1}
                </span>
                <p className="font-bold">{step}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 border-2 border-foreground p-3 bg-secondary font-bold text-sm">
            {result.tip}
          </div>
        </BrutalCard>
      )}

      {/* Transport Hub */}
      <BrutalCard color="#FFFFFF">
        <h3 className="font-black uppercase text-xl mb-4" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
          🚌 LIVE SHUTTLE TRACKER
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {TRANSPORT_SHUTTLES.map((s) => (
            <div
              key={s.id}
              className="border-3 border-foreground p-3"
              style={{
                border: "3px solid #0A0A0A",
                backgroundColor: s.status === "ARRIVING" ? "#00FF88" : s.status === "DELAYED" ? "#FFE500" : "#F0EDD8",
                boxShadow: "4px 4px 0px #0A0A0A",
              }}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-black text-lg" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
                  {s.id}
                </span>
                <span
                  className="text-xs font-black px-2 py-0.5 border-2 border-foreground bg-foreground text-background"
                  style={{ fontFamily: "'Space Mono', monospace" }}
                >
                  {s.status}
                </span>
              </div>
              <p className="font-bold text-sm">{s.route}</p>
              <div className="flex justify-between mt-2">
                <span className="text-xs font-black" style={{ fontFamily: "'Space Mono', monospace" }}>
                  ETA: {s.eta}
                </span>
                <span className="text-xs font-black" style={{ fontFamily: "'Space Mono', monospace" }}>
                  🎫 {s.capacity}% full
                </span>
              </div>
              <div className="mt-1 h-2 border-2 border-foreground bg-muted">
                <div
                  className="h-full"
                  style={{
                    width: `${s.capacity}%`,
                    backgroundColor: s.capacity > 85 ? "#FF3D00" : "#00FF88",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </BrutalCard>
    </div>
  );
}

function CrowdView() {
  const [selected, setSelected] = useState<string | null>(null);
  return (
    <div className="space-y-6">
      <BrutalCard color="#FF3D00">
        <h2 className="text-3xl font-black uppercase text-white mb-1" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
          👥 CROWD INTEL HQ
        </h2>
        <p className="font-bold text-white">AI-powered density mapping. Preventing stampedes since 2026.</p>
      </BrutalCard>

      {/* Zone Grid */}
      <BrutalCard color="#FFFFFF">
        <h3 className="font-black uppercase text-xl mb-4" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
          🗺️ ZONE DENSITY MAP — CLICK A ZONE
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {CROWD_DATA.map((z) => (
            <button
              key={z.zone}
              onClick={() => setSelected(selected === z.zone ? null : z.zone)}
              className="border-4 border-foreground p-4 cursor-pointer text-left"
              style={{
                backgroundColor: z.color,
                boxShadow: selected === z.zone ? "2px 2px 0px #0A0A0A" : "5px 5px 0px #0A0A0A",
                transform: selected === z.zone ? "translate(3px,3px)" : "none",
              }}
            >
              <p className="font-black text-sm uppercase" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
                {z.zone}
              </p>
              <p
                className="text-3xl font-black"
                style={{ fontFamily: "'Archivo Black', sans-serif", color: z.density > 85 ? "#0A0A0A" : "#0A0A0A" }}
              >
                {z.density}%
              </p>
              <p className="text-xs font-black" style={{ fontFamily: "'Space Mono', monospace" }}>
                {z.density > 85 ? "🔴 CRITICAL" : z.density > 60 ? "🟡 MODERATE" : "🟢 CLEAR"}
              </p>
            </button>
          ))}
        </div>

        {selected && (
          <div
            className="mt-4 border-4 border-foreground p-4"
            style={{ backgroundColor: "#00D4FF", boxShadow: "6px 6px 0px #FF3D00" }}
          >
            <h4 className="font-black text-xl uppercase mb-2" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
              🤖 AI ANALYSIS — {selected}
            </h4>
            {(() => {
              const zone = CROWD_DATA.find((z) => z.zone === selected)!;
              return (
                <div className="space-y-2">
                  <p className="font-bold">
                    {zone.density > 85
                      ? `⚠️ CRITICAL DENSITY DETECTED! Dispatching crowd marshals. Recommend closing entry for 8 minutes.`
                      : zone.density > 60
                      ? `👀 Density elevated. Monitor closely. AI predicts peak in ~14 minutes based on match schedule.`
                      : `✅ Zone is comfortably populated. No action needed. Fans are happy. You're welcome!`}
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="border-2 border-foreground p-2 bg-card text-center">
                      <p className="font-black text-xl" style={{ fontFamily: "'Archivo Black', sans-serif" }}>{zone.density}%</p>
                      <p className="text-xs font-bold" style={{ fontFamily: "'Space Mono', monospace" }}>DENSITY</p>
                    </div>
                    <div className="border-2 border-foreground p-2 bg-card text-center">
                      <p className="font-black text-xl" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
                        {Math.floor(zone.density * 8.2)}
                      </p>
                      <p className="text-xs font-bold" style={{ fontFamily: "'Space Mono', monospace" }}>PEOPLE</p>
                    </div>
                    <div className="border-2 border-foreground p-2 bg-card text-center">
                      <p className="font-black text-xl" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
                        {zone.density > 85 ? "HIGH" : zone.density > 60 ? "MED" : "LOW"}
                      </p>
                      <p className="text-xs font-bold" style={{ fontFamily: "'Space Mono', monospace" }}>RISK</p>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </BrutalCard>

      {/* Crowd Bar Chart */}
      <BrutalCard color="#FFFFFF">
        <h3 className="font-black uppercase text-xl mb-4" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
          📊 ZONE DENSITY COMPARISON
        </h3>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={CROWD_DATA} barSize={32}>
            <XAxis dataKey="zone" tick={{ fontFamily: "'Space Mono', monospace", fontSize: 10, fontWeight: 700 }} />
            <YAxis tick={{ fontFamily: "'Space Mono', monospace", fontSize: 11, fontWeight: 700 }} domain={[0, 100]} />
            <Tooltip
              contentStyle={{ border: "3px solid #0A0A0A", borderRadius: 0, fontFamily: "'Space Mono', monospace", fontWeight: 700 }}
            />
            <Bar dataKey="density" name="Density %">
              {CROWD_DATA.map((z) => <Cell key={z.zone} fill={z.color} stroke="#0A0A0A" strokeWidth={2} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </BrutalCard>

      {/* AI Recommendations */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { emoji: "🚦", title: "GATE CONTROL", body: "Open Gate F immediately — AI projects 3,200 fans rerouted in 6 min.", color: "#FF3D00", textColor: "#FFFFFF" },
          { emoji: "📢", title: "PUBLIC ANNOUNCE", body: "Broadcast multilingual crowd dispersal message to Section 108-111.", color: "#FFE500", textColor: "#0A0A0A" },
          { emoji: "🤝", title: "DEPLOY STAFF", body: "Send 4 crowd marshals to Food Court. Estimated arrival: 90 seconds.", color: "#00FF88", textColor: "#0A0A0A" },
        ].map((r) => (
          <BrutalCard key={r.title} color={r.color}>
            <p className="text-3xl mb-2">{r.emoji}</p>
            <h4 className="font-black text-lg uppercase mb-1" style={{ fontFamily: "'Archivo Black', sans-serif", color: r.textColor }}>
              {r.title}
            </h4>
            <p className="text-sm font-bold" style={{ color: r.textColor }}>{r.body}</p>
            <button
              className="mt-3 border-3 border-foreground px-3 py-1 text-xs font-black uppercase"
              style={{
                border: "3px solid #0A0A0A",
                backgroundColor: "#0A0A0A",
                color: "#FFE500",
                fontFamily: "'Space Mono', monospace",
                boxShadow: "3px 3px 0px rgba(0,0,0,0.3)",
              }}
            >
              ✓ EXECUTE AI PLAN
            </button>
          </BrutalCard>
        ))}
      </div>
    </div>
  );
}

function AssistView() {
  const [msgs, setMsgs] = useState<ChatMsg[]>([
    { role: "ai", text: AI_RESPONSES.default },
  ]);
  const [input, setInput] = useState("");
  const [lang, setLang] = useState("🇺🇸 English");
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, typing]);

  const getResponse = (q: string): string => {
    const lower = q.toLowerCase();
    if (lower.includes("navigat") || lower.includes("section") || lower.includes("where") || lower.includes("find")) return AI_RESPONSES.navigate;
    if (lower.includes("crowd") || lower.includes("people") || lower.includes("busy") || lower.includes("packed")) return AI_RESPONSES.crowd;
    if (lower.includes("food") || lower.includes("eat") || lower.includes("drink") || lower.includes("hungry")) return AI_RESPONSES.food;
    if (lower.includes("shuttle") || lower.includes("bus") || lower.includes("transport")) return AI_RESPONSES.shuttle;
    if (lower.includes("emergency") || lower.includes("help") || lower.includes("medical") || lower.includes("sos")) return AI_RESPONSES.emergency;
    if (lower.includes("park") || lower.includes("lot") || lower.includes("car")) return AI_RESPONSES.parking;
    if (lower.includes("wheelchair") || lower.includes("access") || lower.includes("disab") || lower.includes("sensory")) return AI_RESPONSES.accessibility;
    return AI_RESPONSES.default;
  };

  const send = () => {
    if (!input.trim()) return;
    const userMsg = { role: "user" as const, text: input };
    setMsgs((prev) => [...prev, userMsg]);
    setInput("");
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMsgs((prev) => [...prev, { role: "ai", text: getResponse(input), lang }]);
    }, 1200);
  };

  const quickPrompts = [
    "Where is Section 114? 🪑", "Is the Food Court busy? 🌮",
    "Next shuttle to downtown? 🚌", "I need accessibility help ♿",
    "Where can I park? 🅿️", "EMERGENCY! 🚨",
  ];

  return (
    <div className="space-y-4">
      <BrutalCard color="#0A0A0A">
        <div className="flex items-center gap-4">
          <div className="text-5xl">🤖</div>
          <div>
            <h2 className="text-3xl font-black uppercase text-secondary" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
              STADIUMAI CHAT
            </h2>
            <p className="font-bold text-muted" style={{ color: "#AAAAAA" }}>
              48 languages • Zero wait • Always on • Never grumpy
            </p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <PulseDot color="#00FF88" />
            <span className="text-xs font-black text-white" style={{ fontFamily: "'Space Mono', monospace" }}>ONLINE</span>
          </div>
        </div>
      </BrutalCard>

      {/* Language Selector */}
      <div className="flex gap-2 flex-wrap">
        {LANGUAGES.map((l) => (
          <button
            key={l}
            onClick={() => setLang(l)}
            className="border-2 border-foreground px-3 py-1 text-sm font-bold"
            style={{
              backgroundColor: lang === l ? "#FF3D00" : "#FFFFFF",
              color: lang === l ? "#FFFFFF" : "#0A0A0A",
              boxShadow: lang === l ? "3px 3px 0px #0A0A0A" : "none",
              fontFamily: "'Nunito', sans-serif",
            }}
          >
            {l}
          </button>
        ))}
      </div>

      {/* Chat Window */}
      <BrutalCard color="#F0EDD8" className="min-h-96">
        <div className="h-96 overflow-y-auto space-y-3 pr-1 mb-4">
          {msgs.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              {m.role === "ai" && (
                <div className="w-8 h-8 border-2 border-foreground bg-foreground text-background flex items-center justify-center text-sm shrink-0 mr-2">
                  🤖
                </div>
              )}
              <div
                className="max-w-xs md:max-w-md border-3 border-foreground p-3"
                style={{
                  border: "3px solid #0A0A0A",
                  backgroundColor: m.role === "ai" ? "#FFFFFF" : "#FF3D00",
                  color: m.role === "ai" ? "#0A0A0A" : "#FFFFFF",
                  boxShadow: "3px 3px 0px #0A0A0A",
                }}
              >
                {m.lang && m.role === "ai" && (
                  <p className="text-xs font-black mb-1 opacity-60" style={{ fontFamily: "'Space Mono', monospace" }}>
                    {m.lang}
                  </p>
                )}
                <p className="font-bold text-sm">{m.text}</p>
              </div>
            </div>
          ))}
          {typing && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 border-2 border-foreground bg-foreground text-background flex items-center justify-center text-sm">🤖</div>
              <div className="border-3 border-foreground p-3 bg-card" style={{ border: "3px solid #0A0A0A" }}>
                <div className="flex gap-1">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="w-2 h-2 bg-foreground rounded-full"
                      style={{ animation: `bounce 0.8s ease-in-out ${i * 0.15}s infinite` }}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Quick Prompts */}
        <div className="flex gap-2 flex-wrap mb-3">
          {quickPrompts.map((p) => (
            <button
              key={p}
              onClick={() => {
                setInput(p);
                setTimeout(() => {
                  const q = p;
                  setMsgs((prev) => [...prev, { role: "user", text: q }]);
                  setInput("");
                  setTyping(true);
                  setTimeout(() => {
                    setTyping(false);
                    setMsgs((prev) => [...prev, { role: "ai", text: getResponse(q), lang }]);
                  }, 1200);
                }, 50);
              }}
              className="border-2 border-foreground px-2 py-1 text-xs font-black bg-secondary"
              style={{ fontFamily: "'Space Mono', monospace", boxShadow: "2px 2px 0px #0A0A0A" }}
            >
              {p}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="Ask anything... in any language! 🌍"
            className="flex-1 border-3 border-foreground p-3 font-bold bg-card focus:outline-none"
            style={{ border: "3px solid #0A0A0A", fontFamily: "'Nunito', sans-serif" }}
          />
          <BrutalButton onClick={send} color="#FF3D00">
            SEND ➤
          </BrutalButton>
        </div>
      </BrutalCard>
    </div>
  );
}

function EcoView() {
  const [goal, setGoal] = useState(75);

  return (
    <div className="space-y-6">
      <BrutalCard color="#00FF88">
        <h2 className="text-3xl font-black uppercase mb-1" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
          🌱 ECO HQ
        </h2>
        <p className="font-bold">FIFA World Cup 2026 — The greenest tournament in history. Let's keep it that way!</p>
      </BrutalCard>

      {/* Eco Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {ECO_METRICS.map((m) => (
          <BrutalCard key={m.label} color={m.color} className="text-center">
            <p className="text-4xl mb-1">{m.icon}</p>
            <p className="text-3xl font-black" style={{ fontFamily: "'Archivo Black', sans-serif" }}>{m.value}</p>
            <p className="text-xs font-black uppercase mt-1" style={{ fontFamily: "'Space Mono', monospace" }}>{m.label}</p>
          </BrutalCard>
        ))}
      </div>

      {/* Waste Chart + Goal */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <BrutalCard color="#FFFFFF">
          <h3 className="font-black uppercase text-xl mb-4" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
            🗑️ WASTE BREAKDOWN
          </h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={ECO_DATA} dataKey="value" nameKey="name" outerRadius={80} innerRadius={40}
                stroke="#0A0A0A" strokeWidth={3}>
                {ECO_DATA.map((e, i) => <Cell key={i} fill={e.fill} />)}
              </Pie>
              <Tooltip
                contentStyle={{ border: "3px solid #0A0A0A", borderRadius: 0, fontFamily: "'Space Mono', monospace", fontWeight: 700 }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-4 flex-wrap">
            {ECO_DATA.map((e) => (
              <div key={e.name} className="flex items-center gap-1">
                <div className="w-4 h-4 border-2 border-foreground" style={{ backgroundColor: e.fill }} />
                <span className="text-xs font-black" style={{ fontFamily: "'Space Mono', monospace" }}>{e.name} {e.value}%</span>
              </div>
            ))}
          </div>
        </BrutalCard>

        <BrutalCard color="#FFFFFF">
          <h3 className="font-black uppercase text-xl mb-2" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
            🎯 SUSTAINABILITY GOAL
          </h3>
          <p className="text-sm font-bold text-muted-foreground mb-4">Drag to set recycling target</p>
          <div className="space-y-4">
            <div className="text-center">
              <span className="text-6xl font-black" style={{ fontFamily: "'Archivo Black', sans-serif", color: goal >= 75 ? "#00FF88" : "#FF3D00" }}>
                {goal}%
              </span>
              <p className="font-black uppercase text-sm" style={{ fontFamily: "'Space Mono', monospace" }}>
                {goal >= 80 ? "🏆 WORLD CLASS!" : goal >= 70 ? "💪 GREAT WORK!" : goal >= 60 ? "👍 GOOD EFFORT" : "⚠️ NEEDS WORK"}
              </p>
            </div>
            <input
              type="range"
              min={30} max={100} value={goal}
              onChange={(e) => setGoal(Number(e.target.value))}
              className="w-full h-4 border-2 border-foreground cursor-pointer"
              style={{ accentColor: "#FF3D00" }}
            />
            <div className="space-y-2">
              {[
                { label: "PLASTIC DIVERSION", val: Math.min(100, goal + 5) },
                { label: "FOOD WASTE COMPOSTED", val: Math.max(0, goal - 10) },
                { label: "PAPER RECYCLED", val: Math.min(100, goal + 12) },
              ].map((b) => (
                <div key={b.label}>
                  <div className="flex justify-between mb-1">
                    <span className="text-xs font-black" style={{ fontFamily: "'Space Mono', monospace" }}>{b.label}</span>
                    <span className="text-xs font-black" style={{ fontFamily: "'Space Mono', monospace" }}>{b.val}%</span>
                  </div>
                  <div className="h-3 border-2 border-foreground bg-muted">
                    <div
                      className="h-full transition-all duration-500"
                      style={{ width: `${b.val}%`, backgroundColor: b.val >= 70 ? "#00FF88" : "#FFE500" }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </BrutalCard>
      </div>

      {/* AI Eco Actions */}
      <BrutalCard color="#FFFBEE">
        <h3 className="font-black uppercase text-xl mb-4" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
          🤖 AI ECO RECOMMENDATIONS
        </h3>
        <div className="space-y-3">
          {[
            { emoji: "♻️", title: "BOOST RECYCLING BINS", body: "AI detected 3 zones with bin overflow. Deploying 8 additional bins to South Stand and Gate C perimeter.", priority: "HIGH", color: "#FF3D00" },
            { emoji: "🚿", title: "WATER CONSERVATION", body: "Restroom AI reduced flush cycles by 22% during low-traffic periods. Saving ~4,200 liters today.", priority: "DONE", color: "#00FF88" },
            { emoji: "💡", title: "SMART LIGHTING", body: "AI dimmed 340 lights in empty corridors. Energy saved: 18kWh. That's 4 hours of stadium WiFi!", priority: "ACTIVE", color: "#00D4FF" },
            { emoji: "🌱", title: "CARBON OFFSET ALERT", body: "Today's EV shuttle usage offset 1.2 tons CO₂. We're at 87% of the tournament carbon target!", priority: "ACTIVE", color: "#00D4FF" },
          ].map((r) => (
            <div key={r.title} className="border-3 border-foreground p-3 flex gap-3 items-start bg-card"
              style={{ border: "3px solid #0A0A0A" }}>
              <span className="text-3xl">{r.emoji}</span>
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-black uppercase" style={{ fontFamily: "'Archivo Black', sans-serif" }}>{r.title}</span>
                  <span
                    className="text-xs font-black px-2 py-0.5 border-2 border-foreground"
                    style={{ backgroundColor: r.color, fontFamily: "'Space Mono', monospace" }}
                  >
                    {r.priority}
                  </span>
                </div>
                <p className="text-sm font-bold mt-1 text-muted-foreground">{r.body}</p>
              </div>
            </div>
          ))}
        </div>
      </BrutalCard>
    </div>
  );
}

// ─── App ─────────────────────────────────────────────────────────────────────

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("command");
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background" style={{ fontFamily: "'Nunito', sans-serif" }}>
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.3); }
        }
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: #F0EDD8; }
        ::-webkit-scrollbar-thumb { background: #0A0A0A; border: 2px solid #F0EDD8; }
        select { appearance: none; }
      `}</style>

      {/* Header */}
      <header
        className="border-b-4 border-foreground sticky top-0 z-50"
        style={{ backgroundColor: "#0A0A0A", boxShadow: "0 4px 0px #FF3D00" }}
      >
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="border-4 border-secondary w-10 h-10 flex items-center justify-center text-xl font-black"
              style={{ backgroundColor: "#FF3D00", boxShadow: "3px 3px 0px #FFE500" }}
            >
              ⚽
            </div>
            <div>
              <h1
                className="text-xl font-black leading-none"
                style={{ fontFamily: "'Archivo Black', sans-serif", color: "#FFE500" }}
              >
                STADIUMAI
              </h1>
              <p className="text-xs font-bold" style={{ color: "#AAAAAA", fontFamily: "'Space Mono', monospace" }}>
                FIFA WORLD CUP 2026 · POWERED BY GenAI
              </p>
            </div>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex gap-2">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className="border-3 border-secondary px-4 py-2 font-black text-sm uppercase transition-none"
                style={{
                  border: "3px solid #FFE500",
                  backgroundColor: activeTab === t.id ? "#FF3D00" : "transparent",
                  color: activeTab === t.id ? "#FFFFFF" : "#FFE500",
                  boxShadow: activeTab === t.id ? "3px 3px 0px #FFE500" : "none",
                  fontFamily: "'Archivo Black', sans-serif",
                }}
              >
                {t.emoji} {t.label}
              </button>
            ))}
          </nav>

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden border-3 border-secondary px-3 py-2 font-black text-secondary"
            onClick={() => setMenuOpen(!menuOpen)}
            style={{ border: "3px solid #FFE500", color: "#FFE500", fontFamily: "'Archivo Black', sans-serif" }}
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>

        {/* Mobile Nav */}
        {menuOpen && (
          <div className="md:hidden border-t-4 border-secondary" style={{ borderColor: "#FFE500" }}>
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => { setActiveTab(t.id); setMenuOpen(false); }}
                className="block w-full text-left px-4 py-3 font-black uppercase border-b-2 border-secondary text-secondary"
                style={{ borderColor: "#333", color: "#FFE500", backgroundColor: activeTab === t.id ? "#FF3D00" : "transparent", fontFamily: "'Archivo Black', sans-serif" }}
              >
                {t.emoji} {t.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Hero Banner */}
      <div
        className="border-b-4 border-foreground py-4 px-4 overflow-hidden"
        style={{ background: "repeating-linear-gradient(45deg, #FFE500, #FFE500 20px, #FF3D00 20px, #FF3D00 40px)" }}
      >
        <div
          className="max-w-7xl mx-auto flex items-center gap-4 border-4 border-foreground px-4 py-3"
          style={{ backgroundColor: "#0A0A0A", boxShadow: "6px 6px 0px #FFFFFF" }}
        >
          <span className="text-3xl">🏆</span>
          <div>
            <p
              className="text-xl font-black text-secondary leading-none"
              style={{ fontFamily: "'Archivo Black', sans-serif", color: "#FFE500" }}
            >
              FIFA WORLD CUP 2026 — USA · CANADA · MEXICO
            </p>
            <p className="text-sm font-bold" style={{ color: "#AAAAAA" }}>
              48 TEAMS · 16 VENUES · 1 AI BRAIN RUNNING IT ALL 🤖
            </p>
          </div>
          <div className="ml-auto hidden md:flex items-center gap-2 border-3 border-secondary px-3 py-1"
            style={{ border: "3px solid #FFE500" }}>
            <PulseDot color="#00FF88" />
            <span className="text-xs font-black" style={{ color: "#00FF88", fontFamily: "'Space Mono', monospace" }}>
              LIVE · {new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {activeTab === "command" && <CommandView />}
        {activeTab === "navigator" && <NavigatorView />}
        {activeTab === "crowd" && <CrowdView />}
        {activeTab === "assist" && <AssistView />}
        {activeTab === "eco" && <EcoView />}
      </main>

      {/* Footer */}
      <footer
        className="border-t-4 border-foreground mt-8 py-4 px-4 text-center"
        style={{ backgroundColor: "#0A0A0A" }}
      >
        <p
          className="font-black text-sm"
          style={{ fontFamily: "'Space Mono', monospace", color: "#FFE500" }}
        >
          🤖 STADIUMAI — MAKING 80,000-FAN CHAOS LOOK EASY · WORLD CUP 2026
        </p>
        <p className="text-xs mt-1" style={{ color: "#666" }}>
          Powered by Generative AI · Real-time crowd intelligence · Zero humans harmed in the making of this dashboard
        </p>
      </footer>
    </div>
  );
}
