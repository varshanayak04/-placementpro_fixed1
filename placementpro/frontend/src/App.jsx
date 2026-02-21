/**
 * PlacementPro v4 — Monochrome Edition
 * ──────────────────────────────────────
 * ✦ Professional black & white liquid glass design
 * ✦ 3D CSS DNA double-helix hero animation
 * ✦ Floating particle field on landing
 * ✦ Claude API-powered chatbot (real backend)
 * ✦ Claude API AI Insight Engine (real backend)
 * ✦ AI Career Compass™ — unique personalized path feature
 * ✦ Full homepage sections: features, process, stats
 * ✦ All v3 bugs fixed (InsightWidget in header, stale closure, GCard props)
 */

import { useState, useEffect, useRef, useCallback } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  BarChart, Bar, PieChart, Pie, Cell,
} from "recharts";

/* ═══════════════════════════════════════
   DESIGN TOKENS — Strict Monochrome
═══════════════════════════════════════ */
const T = {
  bg:          "#000000",
  surface:     "#070707",
  elevated:    "#0f0f0f",
  border:      "#1a1a1a",
  borderHi:    "#2b2b2b",
  text:        "#eeecec",
  muted:       "#4a4a4a",
  dim:         "#222222",
  white:       "#ffffff",
  glass:       "rgba(255,255,255,0.03)",
  glassBorder: "rgba(255,255,255,0.08)",
  glassHover:  "rgba(255,255,255,0.055)",
  blur:        "blur(22px)",
  // Chart shades
  c0: "#ffffff", c1: "#bbbbbb", c2: "#888888", c3: "#555555", c4: "#333333",
  // Status (desaturated pastels — still reads as monochrome)
  green: "#a8bfa8", amber: "#bfb38a", rose: "#bf9a9a", sky: "#9ab0bf",
};

/* ═══════════════════════════════════════
   MOCK DATA
═══════════════════════════════════════ */
const TRENDS = [
  { m:"Aug", placed:12, offers:18 },{ m:"Sep", placed:28, offers:35 },
  { m:"Oct", placed:45, offers:60 },{ m:"Nov", placed:67, offers:82 },
  { m:"Dec", placed:89, offers:104},{ m:"Jan", placed:134,offers:151},
  { m:"Feb", placed:178,offers:193},
];
const BRANCHES = [
  { name:"CS/IT", value:42 },{ name:"ECE", value:22 },
  { name:"MECH",  value:18 },{ name:"CIVIL", value:10 },{ name:"EEE", value:8 },
];
const SKILLS = [
  { skill:"React",  self:75, market:90 },{ skill:"Python", self:60, market:85 },
  { skill:"SQL",    self:70, market:80 },{ skill:"ML",     self:40, market:88 },
  { skill:"Cloud",  self:35, market:82 },{ skill:"DSA",    self:80, market:90 },
];
const SALARY = [
  { range:"0–10", count:45 },{ range:"10–20", count:89 },
  { range:"20–35", count:67 },{ range:"35–50", count:23 },{ range:"50+", count:8 },
];
const DRIVES = [
  { id:1, co:"Google",    role:"SWE Intern",  ctc:"₹45 LPA", min:8.5, dl:"15 Mar", tags:["Python","DSA"],  eligible:true,  applied:false },
  { id:2, co:"Microsoft", role:"SDE-1",        ctc:"₹38 LPA", min:7.5, dl:"20 Mar", tags:["C++","Azure"],   eligible:true,  applied:false },
  { id:3, co:"Flipkart",  role:"Backend Eng",  ctc:"₹28 LPA", min:7.0, dl:"25 Mar", tags:["Java","Kafka"],  eligible:true,  applied:true  },
  { id:4, co:"Zepto",     role:"Full Stack",   ctc:"₹22 LPA", min:8.0, dl:"1 Apr",  tags:["React","Node"],  eligible:false, applied:false },
];
const JOBS = [
  { id:1, title:"Frontend Engineer", co:"Razorpay", alumni:"Priya S. '21", sal:"₹25–35L", tags:["React","TS"]   },
  { id:2, title:"Data Scientist",    co:"Swiggy",   alumni:"Rahul G. '20", sal:"₹20–28L", tags:["Python","ML"]  },
  { id:3, title:"DevOps Engineer",   co:"CRED",     alumni:"Anika R. '22", sal:"₹22–30L", tags:["k8s","AWS"]    },
];
const STUDENTS = [
  { name:"Arjun Sharma", branch:"CS",   cgpa:8.5, bl:0, status:"Placed",      co:"Google"    },
  { name:"Priya Patel",  branch:"ECE",  cgpa:7.8, bl:0, status:"In Process",  co:"—"         },
  { name:"Rahul Mehta",  branch:"MECH", cgpa:7.2, bl:1, status:"Not Applied", co:"—"         },
  { name:"Anika Roy",    branch:"CS",   cgpa:9.1, bl:0, status:"Placed",      co:"Microsoft" },
  { name:"Dev Kapoor",   branch:"EEE",  cgpa:6.9, bl:2, status:"Ineligible",  co:"—"         },
];
const MENTORS = [
  { name:"Priya Sharma",   co:"Google",    role:"Senior SWE",     batch:"2021", slots:3  },
  { name:"Arjun Mehta",    co:"Microsoft", role:"PM",             batch:"2020", slots:1  },
  { name:"Riya Kapoor",    co:"Swiggy",    role:"Data Scientist",  batch:"2022", slots:5  },
];

/* ═══════════════════════════════════════
   CLAUDE API — REAL BACKEND
═══════════════════════════════════════ */
/**
 * callClaude — talks to the local Express backend.
 * Uses absolute URL so it works regardless of how the frontend is served.
 * The backend forwards the request to Anthropic and adds the API key.
 */
const BACKEND_URL = "http://localhost:3001";

async function callClaude(userMessage, systemPrompt = "", history = []) {
  try {
    const messages = [
      ...history,
      { role: "user", content: userMessage },
    ];

    const body = {
      model:      "claude-haiku-4-5-20251001",
      max_tokens: 1024,
      messages,
    };
    // Only include system if non-empty (Anthropic rejects empty strings)
    if (systemPrompt && systemPrompt.trim()) body.system = systemPrompt;

    const response = await fetch(`${BACKEND_URL}/api/claude`, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(body),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      console.error("Backend error:", response.status, errData);
      return null; // triggers fallback / offline mode in callers
    }

    const data = await response.json();
    return data.content?.map(b => b.text || "").join("") || "No response received.";
  } catch (err) {
    console.error("callClaude fetch error:", err.message);
    return null; // null = offline mode
  }
}

const BOT_SYSTEM = `You are PlacementBot, an AI assistant for a college placement portal called PlacementPro. 
You help students, TPOs (Training & Placement Officers), and alumni with:
- Placement drive information and eligibility
- Resume tips and interview preparation
- Company details and packages
- Application procedures and deadlines
- Career advice

Keep responses concise (2-4 sentences), professional, and helpful.
If asked about specific data you don't have, give general guidance.
Format: plain text only, no markdown.`;

const INSIGHT_SYSTEM = `You are an AI analyst for a college placement intelligence platform.
Generate a single, specific, actionable insight about placement trends, student performance, or career opportunities.
Format: JSON with keys: icon (single emoji), text (1-2 sentences, specific and data-driven), tag (one word category like Trend/Urgent/Skill/Market/Action).
Return ONLY the JSON object, no markdown.`;

async function fetchAIInsight(context = "") {
  const prompt = `Generate a placement insight for a college with: 178 students placed this season, 34 active drives, avg package ₹18.4 LPA, peak season Oct-Jan. Current context: ${context || "general overview"}. Make it specific and actionable.`;
  const text = await callClaude(prompt, INSIGHT_SYSTEM);
  if (!text) return FALLBACK_INSIGHTS[Math.floor(Math.random() * FALLBACK_INSIGHTS.length)];
  try {
    const clean = text.replace(/```json|```/g, "").trim();
    return JSON.parse(clean);
  } catch {
    return FALLBACK_INSIGHTS[Math.floor(Math.random() * FALLBACK_INSIGHTS.length)];
  }
}

const FALLBACK_INSIGHTS = [
  { icon:"📈", text:"Placement rate up 12% vs last season — peak week detected.", tag:"Trend" },
  { icon:"⚡", text:"Google drive closing in 48h — 127 eligible students haven't applied.", tag:"Urgent" },
  { icon:"🎯", text:"Students who completed Resume Wizard get 38% more shortlists.", tag:"Action" },
  { icon:"💼", text:"Median offer ₹22 LPA; product cos offering 2.4× vs service cos.", tag:"Market" },
  { icon:"📚", text:"ML skills gap widest across cohort. Coursera course recommended.", tag:"Skill" },
];

const CAREER_COMPASS_SYSTEM = `You are a career advisor AI for engineering students in India.
Given a student's skills and CGPA, generate exactly 3 distinct career paths.
Format response as JSON:
{
  "paths": [
    { 
      "title": "Path name",
      "role": "Target job role",
      "companies": ["Co1","Co2","Co3"],
      "timeline": "X months",
      "skills_to_add": ["skill1","skill2"],
      "salary": "₹X-Y LPA",
      "match": 85,
      "description": "2 sentence description"
    }
  ]
}
Return ONLY valid JSON, no markdown.`;

async function generateCareerCompass(skills, cgpa) {
  const prompt = `Student profile: Skills: ${skills}. CGPA: ${cgpa}. Generate 3 distinct career paths optimized for Indian tech job market 2025.`;
  const text = await callClaude(prompt, CAREER_COMPASS_SYSTEM);
  if (!text) return null;
  try {
    const clean = text.replace(/```json|```/g, "").trim();
    return JSON.parse(clean);
  } catch {
    return null;
  }
}

/* ═══════════════════════════════════════
   GLOBAL CSS + KEYFRAMES
═══════════════════════════════════════ */
const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600&display=swap');
  *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }
  body { background:#000; overflow-x:hidden; cursor:none; }
  input,textarea,select,button { font-family:inherit; outline:none; }
  ::-webkit-scrollbar { width:2px; height:2px; }
  ::-webkit-scrollbar-track { background:transparent; }
  ::-webkit-scrollbar-thumb { background:#222; border-radius:4px; }

  /* Custom cursor */
  .cursor-dot { position:fixed; width:8px; height:8px; background:#fff; border-radius:50%; pointer-events:none; z-index:99999; transform:translate(-50%,-50%); transition:transform 0.1s; mix-blend-mode:difference; }
  .cursor-ring { position:fixed; width:36px; height:36px; border:1px solid rgba(255,255,255,0.4); border-radius:50%; pointer-events:none; z-index:99998; transform:translate(-50%,-50%); transition:all 0.15s ease; mix-blend-mode:difference; }

  @keyframes slideIn    { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
  @keyframes fadeIn     { from{opacity:0} to{opacity:1} }
  @keyframes bounce     { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-5px)} }
  @keyframes pulse      { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.5;transform:scale(0.88)} }
  @keyframes shimmer    { 0%{background-position:200% center} 100%{background-position:-200% center} }
  @keyframes insightIn  { from{opacity:0;transform:translateX(14px)} to{opacity:1;transform:translateX(0)} }
  @keyframes floatUp    { 0%{opacity:0;transform:translateY(20px)} 100%{opacity:1;transform:translateY(0)} }
  @keyframes rotateY    { 0%{transform:perspective(600px) rotateY(0deg)} 100%{transform:perspective(600px) rotateY(360deg)} }
  @keyframes helixSpin  { 0%{transform:rotateY(0deg)} 100%{transform:rotateY(360deg)} }
  @keyframes glowPulse  { 0%,100%{box-shadow:0 0 20px rgba(255,255,255,0.06)} 50%{box-shadow:0 0 40px rgba(255,255,255,0.14)} }
  @keyframes particleFloat {
    0%   { transform:translate(0,0) scale(1); opacity:0; }
    10%  { opacity:1; }
    90%  { opacity:0.6; }
    100% { transform:translate(var(--px),var(--py)) scale(0.3); opacity:0; }
  }
  @keyframes scanLine {
    0%   { transform:translateY(-100%); }
    100% { transform:translateY(100vh); }
  }
  @keyframes compassReveal {
    0%  { opacity:0; transform:translateY(16px) scale(0.97); }
    100%{ opacity:1; transform:translateY(0) scale(1); }
  }
  @keyframes pathDraw {
    from { stroke-dashoffset: 300; }
    to   { stroke-dashoffset: 0; }
  }
  @keyframes nodeAppear {
    from { opacity:0; transform:scale(0); }
    to   { opacity:1; transform:scale(1); }
  }

  /* Liquid glass base */
  .glass {
    background: rgba(255,255,255,0.025);
    backdrop-filter: blur(22px);
    -webkit-backdrop-filter: blur(22px);
    border: 1px solid rgba(255,255,255,0.07);
  }
  .glass:hover { border-color: rgba(255,255,255,0.12); }

  /* Glow button */
  .glow-btn { transition: all 0.18s ease; }
  .glow-btn:hover { box-shadow:0 0 28px rgba(255,255,255,0.18), 0 4px 24px rgba(0,0,0,0.5); transform:translateY(-1px); }

  .nav-btn { transition:all 0.15s ease; }
  .nav-btn:hover { background:rgba(255,255,255,0.05)!important; color:#eeecec!important; }

  .drive-card { transition:all 0.22s ease; }
  .drive-card:hover { border-color:rgba(255,255,255,0.18)!important; transform:translateY(-2px); box-shadow:0 12px 40px rgba(0,0,0,0.5); }

  /* Shimmer text */
  .shimmer-text {
    background: linear-gradient(90deg, #888, #fff, #aaa, #fff, #888);
    background-size: 400% auto;
    -webkit-background-clip:text; -webkit-text-fill-color:transparent;
    background-clip:text;
    animation: shimmer 5s linear infinite;
  }

  /* Scan line effect */
  .scan-overlay::after {
    content:''; position:absolute; inset:0; pointer-events:none;
    background:linear-gradient(0deg, transparent 49%, rgba(255,255,255,0.01) 50%, transparent 51%);
    background-size:100% 4px;
    animation: scanLine 8s linear infinite;
    z-index:1;
  }

  /* Compass path animation */
  .compass-path {
    stroke-dasharray: 300;
    stroke-dashoffset: 300;
    animation: pathDraw 0.8s ease forwards;
  }
  .compass-node {
    animation: nodeAppear 0.4s ease forwards;
  }

  /* Table row hover */
  .table-row:hover td { background:rgba(255,255,255,0.02)!important; }
`;

/* ═══════════════════════════════════════
   UTILITY HOOKS
═══════════════════════════════════════ */
function useCounter(target, duration = 1800) {
  const [v, setV] = useState(0);
  const ref = useRef();
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      let s = 0;
      const step = target / (duration / 16);
      const t = setInterval(() => {
        s += step;
        if (s >= target) { setV(target); clearInterval(t); }
        else setV(Math.floor(s));
      }, 16);
    }, { threshold: 0.3 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, [target, duration]);
  return [v, ref];
}

function Num({ to, suffix = "" }) {
  const [v, ref] = useCounter(to);
  return <span ref={ref}>{v.toLocaleString()}{suffix}</span>;
}

/* Custom cursor */
function Cursor() {
  const dot  = useRef();
  const ring = useRef();
  useEffect(() => {
    const onMove = (e) => {
      if (dot.current)  { dot.current.style.left  = e.clientX+"px"; dot.current.style.top  = e.clientY+"px"; }
      if (ring.current) { ring.current.style.left = e.clientX+"px"; ring.current.style.top = e.clientY+"px"; }
    };
    const onDown = () => ring.current && (ring.current.style.transform = "translate(-50%,-50%) scale(0.7)");
    const onUp   = () => ring.current && (ring.current.style.transform = "translate(-50%,-50%) scale(1)");
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    return () => { window.removeEventListener("mousemove", onMove); window.removeEventListener("mousedown", onDown); window.removeEventListener("mouseup", onUp); };
  }, []);
  return (
    <>
      <div ref={dot}  className="cursor-dot" />
      <div ref={ring} className="cursor-ring" />
    </>
  );
}

/* ═══════════════════════════════════════
   UTILITY COMPONENTS
═══════════════════════════════════════ */
function GCard({ children, style = {}, className = "", onClick, glow, onMouseEnter, onMouseLeave }) {
  return (
    <div onClick={onClick} onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave}
      className={`glass ${className}`}
      style={{
        borderRadius: 14,
        ...(glow && { animation:"glowPulse 3s ease infinite" }),
        ...(onClick && { cursor:"pointer" }),
        ...style,
      }}>
      {children}
    </div>
  );
}

function Divider({ accent }) {
  return (
    <div style={{
      height: 1,
      background: accent
        ? "linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent)"
        : T.border,
    }} />
  );
}

function Tag({ children, bright }) {
  return (
    <span style={{
      display:"inline-block", fontSize:9, letterSpacing:"0.08em",
      padding:"2px 8px",
      border:`1px solid ${bright ? "rgba(255,255,255,0.25)" : T.borderHi}`,
      background: bright ? "rgba(255,255,255,0.06)" : "transparent",
      color: bright ? T.text : T.muted,
      borderRadius:4, fontFamily:"'JetBrains Mono', monospace",
    }}>
      {children}
    </span>
  );
}

function Dot({ color = T.muted, glow }) {
  return (
    <span style={{
      display:"inline-block", width:6, height:6, borderRadius:"50%",
      background:color, flexShrink:0,
      ...(glow && { boxShadow:`0 0 8px ${color}` }),
    }} />
  );
}

function StatusBadge({ s }) {
  const map = {
    "Placed":      { color:"#8aad8a",  bg:"rgba(138,173,138,0.1)",  border:"rgba(138,173,138,0.3)"  },
    "In Process":  { color:"#b8a86e",  bg:"rgba(184,168,110,0.1)",  border:"rgba(184,168,110,0.3)"  },
    "Not Applied": { color:T.muted,    bg:"transparent",            border:T.border                  },
    "Ineligible":  { color:"#a87070",  bg:"rgba(168,112,112,0.08)", border:"rgba(168,112,112,0.25)" },
    "Applied":     { color:"#7090a8",  bg:"rgba(112,144,168,0.1)",  border:"rgba(112,144,168,0.3)"  },
    "open":        { color:"#8aad8a",  bg:"rgba(138,173,138,0.1)",  border:"rgba(138,173,138,0.3)"  },
    "closed":      { color:T.muted,    bg:"transparent",            border:T.border                  },
  };
  const s2 = map[s] || map["Not Applied"];
  return (
    <span style={{ fontSize:10, letterSpacing:"0.1em", padding:"3px 9px",
      border:`1px solid ${s2.border}`, color:s2.color, background:s2.bg,
      borderRadius:99, fontFamily:"'JetBrains Mono', monospace", textTransform:"uppercase" }}>
      {s}
    </span>
  );
}

function Toast({ msg, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3800); return () => clearTimeout(t); }, [onClose]);
  return (
    <div className="glass" style={{
      position:"fixed", top:24, right:24, zIndex:9999,
      padding:"14px 20px", borderRadius:12, display:"flex", alignItems:"center", gap:12,
      fontFamily:"'JetBrains Mono', monospace", fontSize:11, color:T.text,
      letterSpacing:"0.05em", animation:"slideIn 0.25s ease",
      boxShadow:"0 8px 40px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.06)",
    }}>
      <Dot color="#8aad8a" glow />
      {msg}
      <button onClick={onClose} style={{ marginLeft:8, color:T.muted, background:"none", border:"none", cursor:"pointer", fontSize:15 }}>×</button>
    </div>
  );
}

function SectionLabel({ children, accent }) {
  return (
    <div style={{
      fontSize:9, letterSpacing:"0.18em",
      color: accent ? "rgba(255,255,255,0.55)" : T.muted,
      textTransform:"uppercase", fontFamily:"'JetBrains Mono', monospace", marginBottom:18,
      display:"flex", alignItems:"center", gap:8,
    }}>
      {accent && <div style={{ width:16, height:1, background:"rgba(255,255,255,0.3)" }} />}
      {children}
    </div>
  );
}

const chartStyle = { fontSize:11, fontFamily:"'JetBrains Mono', monospace", fill:T.muted };
const chartTooltip = {
  contentStyle: {
    background:T.elevated, border:`1px solid rgba(255,255,255,0.1)`,
    borderRadius:10, fontSize:11, fontFamily:"'JetBrains Mono', monospace",
    color:T.text, backdropFilter:"blur(12px)",
  },
  cursor: { stroke:"rgba(255,255,255,0.1)" },
};

/* ═══════════════════════════════════════
   AI INSIGHT WIDGET (Claude API)
═══════════════════════════════════════ */
function InsightPill() {
  const [insight, setInsight] = useState(FALLBACK_INSIGHTS[0]);
  const [loading, setLoading] = useState(false);
  const [idx, setIdx] = useState(0);

  const loadInsight = useCallback(async () => {
    setLoading(true);
    const data = await fetchAIInsight();
    setInsight(data);
    setLoading(false);
  }, []);

  useEffect(() => { loadInsight(); }, []);

  // Cycle every 10s (fixed stale closure bug from v3)
  useEffect(() => {
    const t = setInterval(() => {
      setIdx(prev => {
        const next = (prev + 1) % FALLBACK_INSIGHTS.length;
        setInsight(FALLBACK_INSIGHTS[next]);
        return next;
      });
    }, 10000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="glass" style={{
      display:"flex", alignItems:"center", gap:10, padding:"6px 14px",
      borderRadius:99, fontSize:11, fontFamily:"'JetBrains Mono', monospace", color:T.muted,
      letterSpacing:"0.04em", cursor:"pointer", maxWidth:360, overflow:"hidden",
    }} onClick={loadInsight}>
      <Dot color="#8aad8a" glow />
      {loading
        ? <span style={{ color:T.muted }}>Thinking…</span>
        : insight && (
          <span style={{ whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis", animation:"insightIn 0.4s ease" }}>
            {insight.icon} {insight.text}
          </span>
        )
      }
      <span style={{ fontSize:9, color:T.dim, marginLeft:"auto", flexShrink:0 }}>AI</span>
    </div>
  );
}

/* ═══════════════════════════════════════
   3D DNA HELIX (CSS + JS)
═══════════════════════════════════════ */
function DnaHelix() {
  const canvasRef = useRef();
  const animRef   = useRef();
  const angleRef  = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width = 280;
    const H = canvas.height = 320;
    const cx = W / 2;
    const N = 28; // base pairs

    function draw() {
      ctx.clearRect(0, 0, W, H);
      const a = angleRef.current;

      // Draw base-pair rungs
      for (let i = 0; i < N; i++) {
        const t = i / (N - 1);
        const y = 20 + t * (H - 40);
        const phase1 = a + t * Math.PI * 5;
        const phase2 = phase1 + Math.PI;
        const x1 = cx + 70 * Math.cos(phase1);
        const x2 = cx + 70 * Math.cos(phase2);
        const depth1 = Math.sin(phase1);
        const depth2 = Math.sin(phase2);

        // Rung connecting line
        const alpha = 0.06 + 0.15 * Math.abs(depth1);
        ctx.beginPath();
        ctx.moveTo(x1, y);
        ctx.lineTo(x2, y);
        ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
        ctx.lineWidth = 1;
        ctx.stroke();

        // Strand 1 dot
        const r1 = 2.5 + 2.5 * Math.abs(depth1);
        const a1 = 0.15 + 0.85 * Math.max(0, depth1);
        ctx.beginPath();
        ctx.arc(x1, y, r1, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${a1})`;
        ctx.fill();
        if (a1 > 0.5) {
          ctx.shadowBlur = 12;
          ctx.shadowColor = "rgba(255,255,255,0.4)";
          ctx.fill();
          ctx.shadowBlur = 0;
        }

        // Strand 2 dot
        const r2 = 2.5 + 2.5 * Math.abs(depth2);
        const a2 = 0.15 + 0.85 * Math.max(0, depth2);
        ctx.beginPath();
        ctx.arc(x2, y, r2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${a2})`;
        ctx.fill();
        if (a2 > 0.5) {
          ctx.shadowBlur = 12;
          ctx.shadowColor = "rgba(255,255,255,0.4)";
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }

      // Draw backbone splines
      for (let strand = 0; strand < 2; strand++) {
        ctx.beginPath();
        for (let i = 0; i < N; i++) {
          const t = i / (N - 1);
          const y = 20 + t * (H - 40);
          const phase = a + t * Math.PI * 5 + strand * Math.PI;
          const x = cx + 70 * Math.cos(phase);
          const depth = Math.sin(phase);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
          ctx.strokeStyle = `rgba(255,255,255,${0.08 + 0.25 * Math.max(0, depth)})`;
        }
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }

    function loop() {
      angleRef.current += 0.012;
      draw();
      animRef.current = requestAnimationFrame(loop);
    }
    loop();
    return () => cancelAnimationFrame(animRef.current);
  }, []);

  return (
    <canvas ref={canvasRef}
      style={{ display:"block", margin:"0 auto", imageRendering:"pixelated", filter:"drop-shadow(0 0 30px rgba(255,255,255,0.08))" }}
    />
  );
}

/* ═══════════════════════════════════════
   PARTICLE FIELD (Landing Hero)
═══════════════════════════════════════ */
function Particles() {
  const canvasRef = useRef();
  const particles = useRef([]);
  const animRef   = useRef();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
    resize();
    window.addEventListener("resize", resize);

    // Init particles
    particles.current = Array.from({ length: 60 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      size: Math.random() * 1.5 + 0.3,
      alpha: Math.random() * 0.4 + 0.1,
    }));

    function loop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const ps = particles.current;

      // Draw connections
      for (let i = 0; i < ps.length; i++) {
        for (let j = i + 1; j < ps.length; j++) {
          const dx = ps[i].x - ps[j].x;
          const dy = ps[i].y - ps[j].y;
          const d  = Math.sqrt(dx*dx + dy*dy);
          if (d < 100) {
            ctx.beginPath();
            ctx.moveTo(ps[i].x, ps[i].y);
            ctx.lineTo(ps[j].x, ps[j].y);
            ctx.strokeStyle = `rgba(255,255,255,${0.05 * (1 - d/100)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      // Draw & move particles
      ps.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${p.alpha})`;
        ctx.fill();
      });

      animRef.current = requestAnimationFrame(loop);
    }
    loop();
    return () => { window.removeEventListener("resize", resize); cancelAnimationFrame(animRef.current); };
  }, []);

  return <canvas ref={canvasRef} style={{ position:"absolute", inset:0, width:"100%", height:"100%", pointerEvents:"none" }} />;
}

/* ═══════════════════════════════════════
   LANDING PAGE
═══════════════════════════════════════ */
function Landing({ onLogin }) {
  const [hovered, setHovered] = useState(null);

  const ROLES = [
    {
      key:"student",
      label:"Student Portal",
      sub:"Apply to placement drives, track applications, build your resume with AI, and identify skill gaps — all in one place.",
      icon:"◎",
    },
    {
      key:"tpo",
      label:"TPO Admin",
      sub:"Orchestrate campus drives with precision. Set eligibility criteria, schedule interviews, notify students, and view live analytics.",
      icon:"◈",
    },
    {
      key:"alumni",
      label:"Alumni Hub",
      sub:"Give back to your college. Post job referrals, mentor juniors, and help build the next generation of campus talent.",
      icon:"◇",
    },
  ];

  const FEATURES = [
    {
      icon:"◎",
      title:"AI-Powered Insights",
      desc:"Claude AI continuously analyzes placement data, detects anomalies, surfaces urgent actions, and forecasts hiring trends — so your team always operates one step ahead.",
    },
    {
      icon:"◈",
      title:"Career DNA Compass",
      desc:"Our unique AI Career Compass maps each student's skill profile to personalized career trajectories, showing exact skills to acquire, target companies, and expected timelines.",
    },
    {
      icon:"◇",
      title:"Live Drive Orchestration",
      desc:"Create drives, set dynamic eligibility criteria, auto-notify students, schedule rooms, manage interview slots, and export reports — from a single command center.",
    },
    {
      icon:"⬡",
      title:"Intelligent Resume Wizard",
      desc:"A guided 5-step builder that produces ATS-optimized resumes. Students who use the Wizard receive 38% more shortlists on average.",
    },
    {
      icon:"⬟",
      title:"Real-Time Analytics",
      desc:"Branch-wise placement rates, salary distribution curves, skill gap heatmaps, and company preference matrices updated in real time.",
    },
    {
      icon:"⬢",
      title:"Alumni Network",
      desc:"Structured referral system connecting current students with alumni mentors at top companies — turning your alumni base into your most powerful placement channel.",
    },
  ];

  const PROCESS = [
    {
      step:"01",
      title:"TPO Creates a Drive",
      desc:"Set eligibility criteria (CGPA, branch, backlogs), upload JD, pick dates. The system automatically notifies all eligible students.",
    },
    {
      step:"02",
      title:"Students Apply & Prepare",
      desc:"Students see drives on their personalized feed, apply in one click, build their resume using the AI Wizard, and use the Skill Gap analyzer to prepare.",
    },
    {
      step:"03",
      title:"Interviews & Placement",
      desc:"TPO manages interview scheduling, room allocation, and slot conflicts. Results flow back automatically, updating each student's placement status.",
    },
  ];

  return (
    <div style={{ minHeight:"100vh", background:T.bg, color:T.text, fontFamily:"'Syne', sans-serif", position:"relative", overflow:"hidden" }}>

      {/* Subtle grid */}
      <div style={{
        position:"fixed", inset:0, pointerEvents:"none", zIndex:0,
        backgroundImage:`linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)`,
        backgroundSize:"80px 80px",
      }} />

      {/* Nav */}
      <nav className="glass" style={{
        position:"fixed", top:0, left:0, right:0, zIndex:40,
        padding:"0 48px", height:58, display:"flex", alignItems:"center", justifyContent:"space-between",
        borderRadius:0, borderTop:"none", borderLeft:"none", borderRight:"none",
        borderBottom:`1px solid ${T.border}`,
      }}>
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          <div style={{
            width:30, height:30, borderRadius:8,
            border:"1px solid rgba(255,255,255,0.15)",
            display:"flex", alignItems:"center", justifyContent:"center",
          }}>
            <span style={{ fontSize:11, fontWeight:900, letterSpacing:"-0.05em", color:T.text }}>PP</span>
          </div>
          <span className="shimmer-text" style={{ fontSize:12, fontWeight:700, letterSpacing:"0.1em" }}>PLACEMENTPRO</span>
        </div>
        <div style={{ display:"flex", gap:6, alignItems:"center" }}>
          <div style={{ fontSize:9, fontFamily:"'JetBrains Mono', monospace", color:T.muted, letterSpacing:"0.15em", marginRight:8 }}>ENTER AS</div>
          {ROLES.map(r => (
            <button key={r.key} onClick={() => onLogin(r.key)} className="nav-btn glow-btn"
              style={{
                padding:"6px 14px", fontSize:10, fontFamily:"'JetBrains Mono', monospace",
                letterSpacing:"0.08em", color:T.muted, background:"none",
                border:`1px solid ${T.border}`, borderRadius:8, cursor:"pointer",
              }}>
              {r.key.toUpperCase()}
            </button>
          ))}
        </div>
      </nav>

      {/* Hero */}
      <section style={{ position:"relative", minHeight:"100vh", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:"120px 48px 80px", textAlign:"center", overflow:"hidden" }}>
        <Particles />
        <div style={{ position:"relative", zIndex:2 }}>
          <div style={{
            display:"inline-flex", alignItems:"center", gap:10, fontSize:9,
            fontFamily:"'JetBrains Mono', monospace", letterSpacing:"0.2em", color:T.muted,
            marginBottom:40, padding:"6px 18px",
            border:`1px solid ${T.border}`, borderRadius:99,
          }}>
            <Dot color="#8aad8a" glow />
            CAMPUS CAREER INTELLIGENCE — v4.0 MONOCHROME
          </div>

          <h1 style={{
            fontSize:"clamp(56px,9vw,110px)", fontWeight:900,
            lineHeight:0.88, letterSpacing:"-0.05em", marginBottom:36,
            maxWidth:1000,
          }}>
            The last placement<br />
            <span style={{
              background:"linear-gradient(135deg, rgba(255,255,255,0.9), rgba(255,255,255,0.4))",
              WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent",
              backgroundClip:"text",
            }}>
              platform you'll need.
            </span>
          </h1>

          <p style={{
            fontSize:14, color:T.muted, maxWidth:480, lineHeight:1.9, marginBottom:20,
            fontFamily:"'JetBrains Mono', monospace", margin:"0 auto 20px",
          }}>
            PlacementPro unifies every touchpoint of campus recruitment — from drive creation to final offer — in a single AI-powered platform built for precision.
          </p>
          <p style={{
            fontSize:13, color:"rgba(255,255,255,0.2)", maxWidth:440, lineHeight:1.7, marginBottom:52,
            fontFamily:"'JetBrains Mono', monospace", margin:"0 auto 52px",
          }}>
            Used by 340+ partner companies across 18 IITs, NITs, and top engineering campuses.
            <br/>94.2% placement rate. Season average ₹18.4 LPA.
          </p>

          {/* DNA Helix */}
          <div style={{ marginBottom:52, filter:"drop-shadow(0 0 40px rgba(255,255,255,0.05))" }}>
            <DnaHelix />
          </div>

          {/* Role cards */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14, maxWidth:780, width:"100%", margin:"0 auto" }}>
            {ROLES.map(r => (
              <GCard key={r.key} onClick={() => onLogin(r.key)}
                style={{
                  padding:"32px 24px", textAlign:"left",
                  borderColor: hovered===r.key ? "rgba(255,255,255,0.18)" : T.glassBorder,
                  background: hovered===r.key ? "rgba(255,255,255,0.05)" : T.glass,
                  transform: hovered===r.key ? "translateY(-5px)" : "none",
                  transition:"all 0.25s ease",
                  boxShadow: hovered===r.key ? "0 20px 60px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.06)" : "none",
                }}
                onMouseEnter={() => setHovered(r.key)}
                onMouseLeave={() => setHovered(null)}>
                <div style={{ fontSize:22, marginBottom:14, color:T.muted }}>{r.icon}</div>
                <div style={{ fontSize:9, fontFamily:"'JetBrains Mono', monospace", letterSpacing:"0.15em", color:hovered===r.key?T.text:T.muted, marginBottom:8, transition:"color 0.2s" }}>{r.key.toUpperCase()}</div>
                <div style={{ fontSize:15, fontWeight:700, color:T.text, marginBottom:8 }}>{r.label}</div>
                <div style={{ fontSize:11, color:"rgba(255,255,255,0.3)", fontFamily:"'JetBrains Mono', monospace", lineHeight:1.65 }}>{r.sub}</div>
                <div style={{
                  marginTop:20, fontSize:13,
                  color: hovered===r.key ? T.text : T.muted,
                  transition:"color 0.2s",
                }}>→</div>
              </GCard>
            ))}
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", borderTop:`1px solid ${T.border}`, borderBottom:`1px solid ${T.border}`, position:"relative", zIndex:1 }}>
        {[
          { label:"STUDENTS PLACED",    v:2847, s:"+", sub:"since 2020" },
          { label:"PARTNER COMPANIES",  v:340,  s:"+", sub:"active partners" },
          { label:"AVG. PACKAGE (LPA)", v:18,   s:"",  sub:"up 12% YoY" },
          { label:"PLACEMENT RATE",     v:94,   s:"%", sub:"this season" },
        ].map((s,i) => (
          <div key={i} style={{
            padding:"36px 40px",
            borderRight: i < 3 ? `1px solid ${T.border}` : "none",
          }}>
            <div style={{ fontSize:9, fontFamily:"'JetBrains Mono', monospace", letterSpacing:"0.18em", color:T.muted, marginBottom:10 }}>{s.label}</div>
            <div style={{
              fontSize:38, fontWeight:900, letterSpacing:"-0.04em", color:T.text, marginBottom:6,
              fontFamily:"'JetBrains Mono', monospace",
            }}>
              <Num to={s.v} suffix={s.s} />
            </div>
            <div style={{ fontSize:10, fontFamily:"'JetBrains Mono', monospace", color:T.dim }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* How It Works */}
      <section style={{ padding:"100px 80px", borderBottom:`1px solid ${T.border}`, position:"relative", zIndex:1 }}>
        <div style={{ maxWidth:1000, margin:"0 auto" }}>
          <div style={{ fontSize:9, fontFamily:"'JetBrains Mono', monospace", letterSpacing:"0.2em", color:T.muted, marginBottom:16 }}>WORKFLOW</div>
          <h2 style={{ fontSize:"clamp(32px,4vw,52px)", fontWeight:900, letterSpacing:"-0.04em", marginBottom:64 }}>
            How it works
          </h2>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:2 }}>
            {PROCESS.map((p, i) => (
              <div key={i} style={{ padding:"40px 36px", borderLeft: i > 0 ? `1px solid ${T.border}` : "none" }}>
                <div style={{
                  fontSize:11, fontFamily:"'JetBrains Mono', monospace",
                  letterSpacing:"0.1em", color:T.dim, marginBottom:20,
                }}>{p.step}</div>
                <div style={{ fontSize:20, fontWeight:700, marginBottom:14, lineHeight:1.2 }}>{p.title}</div>
                <div style={{ fontSize:13, color:T.muted, fontFamily:"'JetBrains Mono', monospace", lineHeight:1.8 }}>{p.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section style={{ padding:"100px 80px", borderBottom:`1px solid ${T.border}`, position:"relative", zIndex:1 }}>
        <div style={{ maxWidth:1000, margin:"0 auto" }}>
          <div style={{ fontSize:9, fontFamily:"'JetBrains Mono', monospace", letterSpacing:"0.2em", color:T.muted, marginBottom:16 }}>CAPABILITIES</div>
          <h2 style={{ fontSize:"clamp(32px,4vw,52px)", fontWeight:900, letterSpacing:"-0.04em", marginBottom:16 }}>
            Built for every stakeholder
          </h2>
          <p style={{ fontSize:13, color:T.muted, fontFamily:"'JetBrains Mono', monospace", lineHeight:1.8, marginBottom:64, maxWidth:600 }}>
            Every feature is purpose-built for the realities of campus placement — not adapted from generic HR software.
          </p>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:2, border:`1px solid ${T.border}` }}>
            {FEATURES.map((f, i) => (
              <div key={i} className="drive-card" style={{
                padding:"36px 32px",
                borderRight: (i+1) % 3 !== 0 ? `1px solid ${T.border}` : "none",
                borderBottom: i < 3 ? `1px solid ${T.border}` : "none",
                transition:"background 0.2s",
              }}>
                <div style={{ fontSize:20, marginBottom:16, color:T.muted }}>{f.icon}</div>
                <div style={{ fontSize:15, fontWeight:700, marginBottom:12 }}>{f.title}</div>
                <div style={{ fontSize:12, color:T.muted, fontFamily:"'JetBrains Mono', monospace", lineHeight:1.75 }}>{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding:"100px 80px", textAlign:"center", position:"relative", zIndex:1 }}>
        <div style={{ maxWidth:600, margin:"0 auto" }}>
          <h2 style={{ fontSize:"clamp(32px,4vw,60px)", fontWeight:900, letterSpacing:"-0.04em", marginBottom:24, lineHeight:0.9 }}>
            Ready to<br />
            <span style={{ color:T.muted }}>get started?</span>
          </h2>
          <p style={{ fontSize:13, color:T.muted, fontFamily:"'JetBrains Mono', monospace", lineHeight:1.8, marginBottom:48 }}>
            Choose your role and enter the platform. No sign-up required for this demo.
          </p>
          <div style={{ display:"flex", gap:12, justifyContent:"center", flexWrap:"wrap" }}>
            {ROLES.map(r => (
              <button key={r.key} onClick={() => onLogin(r.key)} className="glow-btn"
                style={{
                  padding:"14px 32px", fontSize:10, fontFamily:"'JetBrains Mono', monospace",
                  letterSpacing:"0.12em", cursor:"pointer", borderRadius:10,
                  color: r.key === "student" ? T.bg : T.text,
                  background: r.key === "student" ? T.white : "transparent",
                  border: `1px solid ${r.key === "student" ? T.white : T.borderHi}`,
                  fontWeight: 700,
                }}>
                {r.label.toUpperCase()} →
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop:`1px solid ${T.border}`, padding:"28px 80px", display:"flex", justifyContent:"space-between", alignItems:"center", position:"relative", zIndex:1 }}>
        <span className="shimmer-text" style={{ fontSize:11, fontWeight:700, letterSpacing:"0.1em" }}>PLACEMENTPRO</span>
        <span style={{ fontSize:10, fontFamily:"'JetBrains Mono', monospace", color:T.dim, letterSpacing:"0.06em" }}>v4.0 · Powered by Claude AI · © 2025</span>
      </footer>
    </div>
  );
}

/* ═══════════════════════════════════════
   SHELL / LAYOUT
═══════════════════════════════════════ */
function Shell({ role, page, setPage, onLogout, children }) {
  const [collapsed, setCollapsed] = useState(false);
  const NAV = {
    tpo:     [["dashboard","Dashboard"],["drives","Drive Manager"],["scheduler","Scheduler"],["analytics","Analytics"],["students","Students"]],
    student: [["dashboard","Dashboard"],["drives","Drive Feed"],["resume","Resume Wizard"],["tracker","App Tracker"],["skills","Skill Gap & Compass"]],
    alumni:  [["dashboard","Dashboard"],["jobs","Job Board"],["mentorship","Mentorship"]],
  };
  const ROLE_LABEL = { tpo:"TPO Admin", student:"Student", alumni:"Alumni" };

  return (
    <div style={{ display:"flex", height:"100vh", background:T.bg, color:T.text, fontFamily:"'Syne', sans-serif", overflow:"hidden" }}>
      {/* Sidebar */}
      <aside className="glass" style={{
        width: collapsed ? 48 : 200, flexShrink:0,
        borderRadius:0, borderTop:"none", borderBottom:"none", borderLeft:"none",
        display:"flex", flexDirection:"column",
        transition:"width 0.25s cubic-bezier(0.4,0,0.2,1)", overflow:"hidden",
      }}>
        {/* Logo */}
        <div style={{ padding:"0 12px", height:54, display:"flex", alignItems:"center", justifyContent:"space-between", borderBottom:`1px solid ${T.border}`, flexShrink:0 }}>
          {!collapsed && (
            <div style={{ display:"flex", alignItems:"center", gap:8 }}>
              <div style={{ width:22, height:22, borderRadius:6, border:"1px solid rgba(255,255,255,0.15)", display:"flex", alignItems:"center", justifyContent:"center" }}>
                <span style={{ fontSize:9, fontWeight:900, color:T.text }}>PP</span>
              </div>
              <span className="shimmer-text" style={{ fontSize:10, fontWeight:700, letterSpacing:"0.1em", whiteSpace:"nowrap" }}>PLACEMENTPRO</span>
            </div>
          )}
          <button onClick={() => setCollapsed(!collapsed)}
            style={{ background:"none", border:"none", color:T.muted, cursor:"pointer", fontSize:14, padding:4, marginLeft:collapsed?0:"auto", transition:"color 0.15s" }}
            onMouseOver={e=>e.currentTarget.style.color=T.text}
            onMouseOut={e=>e.currentTarget.style.color=T.muted}>
            {collapsed ? "›" : "‹"}
          </button>
        </div>

        {/* Role indicator */}
        {!collapsed && (
          <div style={{ padding:"10px 12px", borderBottom:`1px solid ${T.border}`, flexShrink:0 }}>
            <div style={{ fontSize:8, fontFamily:"'JetBrains Mono', monospace", letterSpacing:"0.15em", color:T.muted, marginBottom:4 }}>SIGNED IN AS</div>
            <div style={{ display:"flex", alignItems:"center", gap:6 }}>
              <Dot color={T.text} glow />
              <span style={{ fontSize:10, fontWeight:600, color:T.text }}>{ROLE_LABEL[role]}</span>
            </div>
          </div>
        )}

        {/* Nav items */}
        <nav style={{ flex:1, padding:"8px 5px", overflowY:"auto" }}>
          {NAV[role].map(([id, label]) => (
            <button key={id} onClick={() => setPage(id)} className="nav-btn"
              style={{
                width:"100%", display:"flex", alignItems:"center", gap:8,
                padding: collapsed ? "10px 0" : "9px 10px",
                justifyContent: collapsed ? "center" : "flex-start",
                background: page===id ? "rgba(255,255,255,0.06)" : "none",
                border:"none",
                borderLeft: page===id ? `2px solid rgba(255,255,255,0.4)` : "2px solid transparent",
                color: page===id ? T.text : T.muted,
                fontSize:10, letterSpacing:"0.06em", cursor:"pointer",
                fontFamily:"'Syne', sans-serif", fontWeight: page===id ? 700 : 400,
                borderRadius: page===id ? "0 8px 8px 0" : 8,
                marginBottom:2,
              }}>
              {!collapsed && <span style={{ whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis", maxWidth:160 }}>{label}</span>}
              {collapsed  && <span style={{ fontSize:11, fontFamily:"'JetBrains Mono', monospace" }}>{label[0]}</span>}
            </button>
          ))}
        </nav>

        {/* Logout */}
        <div style={{ padding:"6px 5px", borderTop:`1px solid ${T.border}`, flexShrink:0 }}>
          <button onClick={onLogout}
            style={{ width:"100%", padding:collapsed?"10px 0":"9px 10px", display:"flex", alignItems:"center",
              justifyContent:collapsed?"center":"flex-start", gap:8, background:"none", border:"none",
              color:T.muted, fontSize:9, letterSpacing:"0.1em", cursor:"pointer",
              fontFamily:"'JetBrains Mono', monospace", borderRadius:8, transition:"all 0.15s" }}
            onMouseOver={e=>{e.currentTarget.style.color=T.rose;e.currentTarget.style.background="rgba(168,112,112,0.08)"}}
            onMouseOut={e=>{e.currentTarget.style.color=T.muted;e.currentTarget.style.background="none"}}>
            {collapsed ? "×" : "← LOGOUT"}
          </button>
        </div>
      </aside>

      {/* Main area */}
      <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden" }}>
        {/* Topbar */}
        <header className="glass" style={{
          height:54, display:"flex", alignItems:"center", justifyContent:"space-between",
          padding:"0 24px", flexShrink:0, borderRadius:0,
          borderTop:"none", borderLeft:"none", borderRight:"none",
        }}>
          <div style={{ fontSize:9, fontFamily:"'JetBrains Mono', monospace", letterSpacing:"0.16em", color:"rgba(255,255,255,0.4)" }}>
            {page.replace(/-/g," ").toUpperCase()}
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            <InsightPill />
            <span style={{ fontSize:10, fontFamily:"'JetBrains Mono', monospace", letterSpacing:"0.05em", color:T.dim }}>
              {new Date().toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"})}
            </span>
          </div>
        </header>

        {/* Page content */}
        <main style={{ flex:1, overflowY:"auto", padding:"24px" }}>
          <div style={{ animation:"slideIn 0.3s ease" }}>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════
   TPO DASHBOARD
═══════════════════════════════════════ */
function TPODash({ toast }) {
  return (
    <div style={{ display:"grid", gap:14 }}>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14 }}>
        {[
          { l:"Total Drives",       v:34,  icon:"◎" },
          { l:"Eligible Students",  v:847, icon:"◈" },
          { l:"Offers Extended",    v:193, icon:"◇" },
          { l:"Placed This Season", v:178, icon:"⬡" },
        ].map((m,i) => (
          <GCard key={i} style={{ padding:"24px" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:14 }}>
              <div style={{ fontSize:9, fontFamily:"'JetBrains Mono', monospace", letterSpacing:"0.15em", color:T.muted }}>{m.l.toUpperCase()}</div>
              <span style={{ fontSize:18, color:T.muted }}>{m.icon}</span>
            </div>
            <div style={{ fontSize:38, fontWeight:900, fontFamily:"'JetBrains Mono', monospace", letterSpacing:"-0.04em", color:T.text }}>
              <Num to={m.v} />
            </div>
          </GCard>
        ))}
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1.6fr 1fr", gap:14 }}>
        <GCard style={{ padding:"24px" }}>
          <SectionLabel accent>Placement Trend — Season 2025</SectionLabel>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={TRENDS}>
              <CartesianGrid strokeDasharray="2 4" stroke={T.border} />
              <XAxis dataKey="m" tick={chartStyle} axisLine={false} tickLine={false} />
              <YAxis tick={chartStyle} axisLine={false} tickLine={false} />
              <Tooltip {...chartTooltip} />
              <Line type="monotone" dataKey="placed" stroke={T.c0} strokeWidth={2} dot={false} name="Placed" />
              <Line type="monotone" dataKey="offers" stroke={T.c2} strokeWidth={1.5} dot={false} strokeDasharray="4 4" name="Offers" />
            </LineChart>
          </ResponsiveContainer>
        </GCard>
        <GCard style={{ padding:"24px" }}>
          <SectionLabel accent>Branch Distribution</SectionLabel>
          <ResponsiveContainer width="100%" height={150}>
            <PieChart>
              <Pie data={BRANCHES} dataKey="value" cx="50%" cy="50%" innerRadius={38} outerRadius={65} paddingAngle={3}>
                {BRANCHES.map((_, i) => <Cell key={i} fill={[T.c0,T.c1,T.c2,T.c3,T.c4][i]} />)}
              </Pie>
              <Tooltip {...chartTooltip} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display:"flex", flexWrap:"wrap", gap:8, marginTop:8 }}>
            {BRANCHES.map((b,i) => (
              <div key={b.name} style={{ display:"flex", alignItems:"center", gap:4 }}>
                <Dot color={[T.c0,T.c1,T.c2,T.c3,T.c4][i]} />
                <span style={{ fontSize:9, fontFamily:"'JetBrains Mono', monospace", color:T.muted }}>{b.name}</span>
              </div>
            ))}
          </div>
        </GCard>
      </div>

      <GCard style={{ padding:"24px" }}>
        <SectionLabel>Quick Actions</SectionLabel>
        <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
          {["Create Drive","Notify Eligible","Export CSV","View Applications","Schedule Interview","Generate Report"].map(a=>(
            <button key={a} onClick={()=>toast(`"${a}" — executed`)} className="glow-btn"
              style={{ padding:"8px 18px", fontSize:9, fontFamily:"'JetBrains Mono', monospace", letterSpacing:"0.1em",
                color:T.text, background:"rgba(255,255,255,0.04)", border:`1px solid ${T.borderHi}`,
                borderRadius:8, cursor:"pointer" }}>
              {a}
            </button>
          ))}
        </div>
      </GCard>
    </div>
  );
}

/* ═══════════════════════════════════════
   DRIVE MANAGER
═══════════════════════════════════════ */
function DriveManager({ toast }) {
  const [cgpa, setCgpa] = useState(7.5);
  const [bl, setBl]     = useState(0);
  const [branch, setBranch] = useState("All");
  const elig = Math.max(0, Math.floor((cgpa - 6) * 120 - bl * 30 + (branch==="All"?200:80)));

  return (
    <div style={{ display:"grid", gap:14 }}>
      <GCard glow style={{ padding:"28px" }}>
        <SectionLabel accent>Eligibility Criteria Engine</SectionLabel>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:28, marginBottom:28 }}>
          {[
            { label:`MIN CGPA — ${cgpa.toFixed(1)}`, min:5, max:9.5, step:0.5, val:cgpa, set:setCgpa },
            { label:`MAX BACKLOGS — ${bl}`,           min:0, max:5,   step:1,   val:bl,   set:setBl   },
          ].map((s,i) => (
            <div key={i}>
              <div style={{ fontSize:9, fontFamily:"'JetBrains Mono', monospace", color:"rgba(255,255,255,0.5)", marginBottom:10, letterSpacing:"0.12em" }}>{s.label}</div>
              <input type="range" min={s.min} max={s.max} step={s.step} value={s.val} onChange={e=>s.set(+e.target.value)}
                style={{ width:"100%", accentColor:T.white }} />
            </div>
          ))}
          <div>
            <div style={{ fontSize:9, fontFamily:"'JetBrains Mono', monospace", color:"rgba(255,255,255,0.5)", marginBottom:10, letterSpacing:"0.12em" }}>BRANCH</div>
            <select value={branch} onChange={e=>setBranch(e.target.value)}
              style={{ width:"100%", background:T.elevated, border:`1px solid ${T.borderHi}`, color:T.text, padding:"8px 10px", fontSize:11, fontFamily:"'JetBrains Mono', monospace", borderRadius:8 }}>
              {["All","CS/IT","ECE","MECH","CIVIL","EEE"].map(b=><option key={b}>{b}</option>)}
            </select>
          </div>
        </div>
        <Divider accent />
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", paddingTop:24 }}>
          <div>
            <div style={{ fontSize:9, fontFamily:"'JetBrains Mono', monospace", color:T.muted, letterSpacing:"0.15em", marginBottom:6 }}>ELIGIBLE STUDENTS</div>
            <div style={{ fontSize:60, fontWeight:900, letterSpacing:"-0.04em", lineHeight:1, color:T.text, fontFamily:"'JetBrains Mono', monospace" }}>{elig}</div>
          </div>
          <button onClick={()=>toast(`Notified ${elig} eligible students`)} className="glow-btn"
            style={{ padding:"14px 32px", fontSize:10, fontFamily:"'JetBrains Mono', monospace", letterSpacing:"0.12em",
              color:T.bg, background:T.white, border:"none", borderRadius:10, cursor:"pointer", fontWeight:700 }}>
            NOTIFY ELIGIBLE →
          </button>
        </div>
      </GCard>

      <GCard style={{ padding:"24px" }}>
        <SectionLabel accent>Active Drives</SectionLabel>
        <div style={{ display:"grid", gap:10 }}>
          {DRIVES.map(d => (
            <div key={d.id} className="drive-card" style={{
              background: T.elevated, border:`1px solid ${d.eligible ? T.borderHi : T.border}`,
              borderRadius:10, padding:"16px 20px", display:"flex", alignItems:"center", gap:20,
              opacity: d.eligible ? 1 : 0.45,
            }}>
              <div style={{ width:40, height:40, borderRadius:10, border:`1px solid ${T.borderHi}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:14, fontWeight:900, color:T.text, flexShrink:0 }}>
                {d.co[0]}
              </div>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:13, fontWeight:600, color:T.text, marginBottom:4 }}>{d.co} <span style={{ color:T.muted, fontWeight:400 }}>— {d.role}</span></div>
                <div style={{ display:"flex", gap:6 }}>{d.tags.map(t=><Tag key={t} bright>{t}</Tag>)}</div>
              </div>
              <div style={{ textAlign:"right" }}>
                <div style={{ fontSize:13, fontFamily:"'JetBrains Mono', monospace", fontWeight:700, color:T.text, marginBottom:8 }}>{d.ctc}</div>
                <StatusBadge s={d.eligible?"open":"closed"} />
              </div>
            </div>
          ))}
        </div>
      </GCard>
    </div>
  );
}

/* ═══════════════════════════════════════
   SCHEDULER
═══════════════════════════════════════ */
function Scheduler({ toast }) {
  const [slots, setSlots] = useState([
    { id:1, co:"Google",    time:"10:00", date:"Mar 15", room:"Hall A" },
    { id:2, co:"Microsoft", time:"14:00", date:"Mar 15", room:"Hall B" },
    { id:3, co:"Flipkart",  time:"10:00", date:"Mar 18", room:"Hall A" },
  ]);
  const days = ["MON","TUE","WED","THU","FRI","SAT","SUN"];

  return (
    <div style={{ display:"grid", gap:14 }}>
      <GCard style={{ padding:"24px" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
          <SectionLabel accent>Interview Slots</SectionLabel>
          <button onClick={()=>toast("New slot added")} className="glow-btn"
            style={{ padding:"7px 16px", fontSize:9, fontFamily:"'JetBrains Mono', monospace", letterSpacing:"0.1em",
              color:T.text, background:"rgba(255,255,255,0.04)", border:`1px solid ${T.borderHi}`, borderRadius:8, cursor:"pointer" }}>
            + ADD SLOT
          </button>
        </div>
        <div style={{ display:"grid", gap:8 }}>
          {slots.map(s => (
            <div key={s.id} className="drive-card glass" style={{ padding:"14px 20px", borderRadius:10, display:"flex", alignItems:"center", gap:14 }}>
              <div style={{ width:3, alignSelf:"stretch", background:T.borderHi, borderRadius:2, flexShrink:0 }} />
              <div style={{ flex:1 }}>
                <div style={{ fontSize:13, fontWeight:600, marginBottom:2 }}>{s.co}</div>
                <div style={{ fontSize:10, fontFamily:"'JetBrains Mono', monospace", color:T.muted, letterSpacing:"0.06em" }}>{s.date} · {s.time} · {s.room}</div>
              </div>
              <div style={{ display:"flex", gap:8 }}>
                <button onClick={()=>toast(`${s.co} slot edited`)}
                  style={{ padding:"5px 12px", fontSize:9, fontFamily:"'JetBrains Mono', monospace", letterSpacing:"0.08em", color:T.muted, background:T.elevated, border:`1px solid ${T.border}`, borderRadius:6, cursor:"pointer" }}>EDIT</button>
                <button onClick={()=>setSlots(slots.filter(x=>x.id!==s.id))}
                  style={{ padding:"5px 12px", fontSize:9, fontFamily:"'JetBrains Mono', monospace", letterSpacing:"0.08em", color:"#a87070", background:"rgba(168,112,112,0.08)", border:"1px solid rgba(168,112,112,0.25)", borderRadius:6, cursor:"pointer" }}>REMOVE</button>
              </div>
            </div>
          ))}
        </div>
      </GCard>
      <GCard style={{ padding:"24px" }}>
        <SectionLabel accent>Week Grid — March 2025</SectionLabel>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:8 }}>
          {days.map((d,i) => {
            const has = i===1||i===4;
            return (
              <div key={d} style={{ padding:"12px 8px", borderRadius:8, textAlign:"center", background: has ? "rgba(255,255,255,0.04)" : T.elevated, border:`1px solid ${has ? T.borderHi : T.border}` }}>
                <div style={{ fontSize:9, fontFamily:"'JetBrains Mono', monospace", color:T.muted, letterSpacing:"0.1em", marginBottom:6 }}>{d}</div>
                {has && <Dot color={T.sky} glow />}
              </div>
            );
          })}
        </div>
      </GCard>
    </div>
  );
}

/* ═══════════════════════════════════════
   ANALYTICS
═══════════════════════════════════════ */
function Analytics() {
  return (
    <div style={{ display:"grid", gap:14 }}>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14 }}>
        {[
          { l:"Avg. Package", v:"₹18.4 LPA", c:"+12% YoY"   },
          { l:"Highest Offer",v:"₹45 LPA",   c:"Google, SWE" },
          { l:"Placement %",  v:"94.2%",      c:"+5.3 pts"    },
        ].map((s,i) => (
          <GCard key={i} style={{ padding:"24px" }}>
            <div style={{ fontSize:9, fontFamily:"'JetBrains Mono', monospace", letterSpacing:"0.15em", color:T.muted, marginBottom:10 }}>{s.l.toUpperCase()}</div>
            <div style={{ fontSize:30, fontWeight:900, fontFamily:"'JetBrains Mono', monospace", letterSpacing:"-0.03em", color:T.text, marginBottom:6 }}>{s.v}</div>
            <div style={{ fontSize:10, fontFamily:"'JetBrains Mono', monospace", color:T.dim }}>{s.c}</div>
          </GCard>
        ))}
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
        <GCard style={{ padding:"24px" }}>
          <SectionLabel accent>Salary Distribution (LPA)</SectionLabel>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={SALARY} barSize={26}>
              <CartesianGrid strokeDasharray="2 4" stroke={T.border} vertical={false} />
              <XAxis dataKey="range" tick={chartStyle} axisLine={false} tickLine={false} />
              <YAxis tick={chartStyle} axisLine={false} tickLine={false} />
              <Tooltip {...chartTooltip} />
              <Bar dataKey="count" radius={[5,5,0,0]} name="Students">
                {SALARY.map((_,i)=><Cell key={i} fill={[T.c0,T.c1,T.c2,T.c3,T.c4][i%5]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </GCard>
        <GCard style={{ padding:"24px" }}>
          <SectionLabel accent>Placement Trend</SectionLabel>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={TRENDS}>
              <CartesianGrid strokeDasharray="2 4" stroke={T.border} />
              <XAxis dataKey="m" tick={chartStyle} axisLine={false} tickLine={false} />
              <YAxis tick={chartStyle} axisLine={false} tickLine={false} />
              <Tooltip {...chartTooltip} />
              <Line type="monotone" dataKey="placed" stroke={T.c0} strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="offers" stroke={T.c2} strokeWidth={1.5} dot={false} strokeDasharray="4 4" />
            </LineChart>
          </ResponsiveContainer>
        </GCard>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════
   STUDENTS LIST
═══════════════════════════════════════ */
function StudentsList() {
  const [search, setSearch] = useState("");
  const filtered = STUDENTS.filter(s => s.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <GCard style={{ overflow:"hidden" }}>
      <div style={{ padding:"20px 24px", borderBottom:`1px solid ${T.border}`, display:"flex", gap:12, alignItems:"center" }}>
        <SectionLabel accent>Student Registry</SectionLabel>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search student…"
          style={{ marginLeft:"auto", padding:"7px 14px", background:T.elevated, border:`1px solid ${T.borderHi}`, color:T.text, fontSize:11, fontFamily:"'JetBrains Mono', monospace", borderRadius:8, width:220 }} />
      </div>
      <div style={{ overflowX:"auto" }}>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead>
            <tr style={{ borderBottom:`1px solid ${T.border}` }}>
              {["Name","Branch","CGPA","Backlogs","Status","Company"].map(h=>(
                <th key={h} style={{ padding:"10px 24px", fontSize:9, fontFamily:"'JetBrains Mono', monospace", letterSpacing:"0.12em", color:T.muted, textAlign:"left", fontWeight:500 }}>{h.toUpperCase()}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((s,i) => (
              <tr key={i} className="table-row" style={{ borderBottom: i < filtered.length-1 ? `1px solid ${T.border}` : "none" }}>
                <td style={{ padding:"12px 24px", fontSize:12, fontWeight:600 }}>{s.name}</td>
                <td style={{ padding:"12px 24px", fontSize:11, fontFamily:"'JetBrains Mono', monospace", color:T.muted }}>{s.branch}</td>
                <td style={{ padding:"12px 24px", fontSize:12, fontFamily:"'JetBrains Mono', monospace", fontWeight:700 }}>{s.cgpa}</td>
                <td style={{ padding:"12px 24px", fontSize:11, fontFamily:"'JetBrains Mono', monospace", color:s.bl>0?"#a87070":T.muted }}>{s.bl}</td>
                <td style={{ padding:"12px 24px" }}><StatusBadge s={s.status} /></td>
                <td style={{ padding:"12px 24px", fontSize:11, fontFamily:"'JetBrains Mono', monospace", color:s.co!=="—"?T.text:T.muted }}>{s.co}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </GCard>
  );
}

/* ═══════════════════════════════════════
   STUDENT DASHBOARD
═══════════════════════════════════════ */
function StudentDash() {
  return (
    <div style={{ display:"grid", gap:14 }}>
      <GCard glow style={{ padding:"28px" }}>
        <div style={{ fontSize:9, fontFamily:"'JetBrains Mono', monospace", letterSpacing:"0.15em", color:T.muted, marginBottom:6 }}>WELCOME BACK</div>
        <div style={{ fontSize:32, fontWeight:900, letterSpacing:"-0.04em", marginBottom:12 }}>Arjun Sharma</div>
        <div style={{ fontSize:12, fontFamily:"'JetBrains Mono', monospace", color:T.muted }}>
          <span style={{ color:T.text }}>3</span> active applications &nbsp;·&nbsp;
          <span style={{ color:T.text }}>5</span> new eligible drives &nbsp;·&nbsp;
          Profile Score: <span style={{ color:T.text }}>82%</span>
        </div>
      </GCard>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14 }}>
        {[
          ["Eligible Drives", 8],
          ["Applied", 3],
          ["Shortlisted", 1],
          ["Profile Score", "82%"],
        ].map(([l,v],i) => (
          <GCard key={i} style={{ padding:"22px" }}>
            <div style={{ fontSize:9, fontFamily:"'JetBrains Mono', monospace", letterSpacing:"0.12em", color:T.muted, marginBottom:10 }}>{String(l).toUpperCase()}</div>
            <div style={{ fontSize:30, fontWeight:900, fontFamily:"'JetBrains Mono', monospace", color:T.text }}>{v}</div>
          </GCard>
        ))}
      </div>
      <GCard style={{ padding:"24px" }}>
        <SectionLabel accent>Recent Activity</SectionLabel>
        {[
          ["Shortlisted — Google SWE Intern Round 1","2h ago", T.green],
          ["Applied — Microsoft SDE-1","1d ago", T.sky],
          ["New drive — Flipkart (you're eligible)","2d ago", T.amber],
          ["Resume score improved to 82% after Wizard update","3d ago", T.text],
        ].map(([msg,t,c],i,a) => (
          <div key={i} style={{ display:"flex", alignItems:"center", gap:12, padding:"12px 0", borderBottom: i < a.length-1 ? `1px solid ${T.border}` : "none" }}>
            <Dot color={c} glow />
            <span style={{ flex:1, fontSize:12 }}>{msg}</span>
            <span style={{ fontSize:10, fontFamily:"'JetBrains Mono', monospace", color:T.dim }}>{t}</span>
          </div>
        ))}
      </GCard>
    </div>
  );
}

/* ═══════════════════════════════════════
   DRIVE FEED
═══════════════════════════════════════ */
function DriveFeed({ toast }) {
  const [applied, setApplied] = useState([3]);
  return (
    <div style={{ display:"grid", gap:10 }}>
      {DRIVES.map(d => (
        <div key={d.id} className="drive-card" style={{
          background: d.eligible ? T.elevated : T.bg,
          border:`1px solid ${d.eligible ? T.borderHi : T.border}`,
          borderRadius:12, padding:"20px 24px", opacity: d.eligible ? 1 : 0.4,
          display:"flex", alignItems:"center", gap:20,
        }}>
          <div style={{ width:46, height:46, borderRadius:12, border:`1px solid ${T.borderHi}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, fontWeight:900, color:T.text, flexShrink:0 }}>
            {d.co[0]}
          </div>
          <div style={{ flex:1, minWidth:0 }}>
            <div style={{ fontSize:14, fontWeight:700, marginBottom:3 }}>{d.co} <span style={{ color:T.muted, fontWeight:400, fontSize:12 }}>/ {d.role}</span></div>
            <div style={{ fontSize:11, fontFamily:"'JetBrains Mono', monospace", color:T.muted, marginBottom:8 }}>Min CGPA {d.min} · Deadline {d.dl}</div>
            <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>{d.tags.map(t=><Tag key={t} bright>{t}</Tag>)}</div>
          </div>
          <div style={{ textAlign:"right", flexShrink:0 }}>
            <div style={{ fontSize:14, fontFamily:"'JetBrains Mono', monospace", fontWeight:700, color:T.text, marginBottom:10 }}>{d.ctc}</div>
            {d.eligible ? (
              applied.includes(d.id)
                ? <div style={{ display:"flex", alignItems:"center", gap:6, justifyContent:"flex-end" }}>
                    <Dot color={T.green} glow />
                    <span style={{ fontSize:9, fontFamily:"'JetBrains Mono', monospace", letterSpacing:"0.1em", color:"#8aad8a" }}>APPLIED</span>
                  </div>
                : <button onClick={()=>{ setApplied([...applied,d.id]); toast(`Applied to ${d.co}`); }} className="glow-btn"
                    style={{ padding:"8px 18px", fontSize:9, fontFamily:"'JetBrains Mono', monospace", letterSpacing:"0.1em",
                      color:T.bg, background:T.white, border:"none", borderRadius:8, cursor:"pointer", fontWeight:700 }}>
                    APPLY →
                  </button>
            ) : <StatusBadge s="Ineligible" />}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════
   RESUME WIZARD
═══════════════════════════════════════ */
function ResumeWizard({ toast }) {
  const [step, setStep] = useState(0);
  const [d, setD] = useState({
    name:"Arjun Sharma", email:"arjun@college.edu", cgpa:"8.5",
    edu:"B.Tech CS — IIT Bombay", skills:"React, Python, SQL, DSA, System Design",
    exp:"SDE Intern · Startup Labs (2 months)",
  });
  const STEPS = ["Personal","Education","Skills","Experience","Export"];
  const upd = (k, v) => setD({ ...d, [k]:v });

  const inputStyle = {
    width:"100%", padding:"10px 14px", background:T.elevated,
    border:`1px solid ${T.borderHi}`, color:T.text, fontSize:12,
    fontFamily:"'JetBrains Mono', monospace", borderRadius:8,
  };
  const labelStyle = { fontSize:9, fontFamily:"'JetBrains Mono', monospace", color:"rgba(255,255,255,0.45)", marginBottom:8, letterSpacing:"0.12em", display:"block" };

  const panels = [
    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
      {[["Full Name","name"],["Email","email"]].map(([l,k])=>(
        <div key={k}><label style={labelStyle}>{l.toUpperCase()}</label><input value={d[k]} onChange={e=>upd(k,e.target.value)} style={inputStyle} /></div>
      ))}
    </div>,
    <div><label style={labelStyle}>INSTITUTION & DEGREE</label><input value={d.edu} onChange={e=>upd("edu",e.target.value)} style={inputStyle} /><div style={{ marginTop:14 }}><label style={labelStyle}>CGPA</label><input value={d.cgpa} onChange={e=>upd("cgpa",e.target.value)} style={{ ...inputStyle, width:100 }} /></div></div>,
    <div><label style={labelStyle}>SKILLS (comma-separated)</label><textarea value={d.skills} onChange={e=>upd("skills",e.target.value)} rows={3} style={{ ...inputStyle, resize:"vertical" }} /></div>,
    <div><label style={labelStyle}>EXPERIENCE</label><textarea value={d.exp} onChange={e=>upd("exp",e.target.value)} rows={4} style={{ ...inputStyle, resize:"vertical" }} /></div>,
    <div>
      <div className="glass" style={{ padding:28, borderRadius:12, marginBottom:18, fontSize:12, fontFamily:"'JetBrains Mono', monospace", lineHeight:2.2, color:T.text }}>
        <div style={{ fontSize:18, fontWeight:900, letterSpacing:"-0.03em", marginBottom:4 }}>{d.name}</div>
        <div style={{ color:T.muted, fontSize:11 }}>{d.email}</div>
        <Divider />
        <div style={{ marginTop:12 }}><strong>Education</strong><br/><span style={{ color:T.muted }}>{d.edu} · CGPA {d.cgpa}</span></div>
        <div style={{ marginTop:8 }}><strong>Skills</strong><br/><span style={{ color:T.muted }}>{d.skills}</span></div>
        <div style={{ marginTop:8 }}><strong>Experience</strong><br/><span style={{ color:T.muted }}>{d.exp}</span></div>
      </div>
      <button onClick={()=>toast("Resume exported as PDF")} className="glow-btn"
        style={{ padding:"12px 28px", fontSize:10, fontFamily:"'JetBrains Mono', monospace", letterSpacing:"0.12em",
          color:T.bg, background:T.white, border:"none", borderRadius:10, cursor:"pointer", fontWeight:700 }}>
        EXPORT PDF →
      </button>
    </div>,
  ];

  return (
    <GCard glow style={{ padding:"32px" }}>
      <SectionLabel accent>Resume Wizard</SectionLabel>
      {/* Progress steps */}
      <div style={{ display:"flex", marginBottom:32, gap:0 }}>
        {STEPS.map((s,i) => (
          <div key={i} style={{ flex:1, display:"flex", alignItems:"center", flexDirection:"column", cursor:"pointer" }} onClick={()=>setStep(i)}>
            <div style={{
              width:28, height:28, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center",
              fontSize:10, fontFamily:"'JetBrains Mono', monospace", fontWeight:700, marginBottom:6,
              background: i < step ? T.white : i === step ? "rgba(255,255,255,0.15)" : T.elevated,
              color: i < step ? T.bg : i === step ? T.text : T.muted,
              border: i === step ? "1px solid rgba(255,255,255,0.4)" : `1px solid ${T.border}`,
              transition:"all 0.2s",
            }}>{i < step ? "✓" : i+1}</div>
            <div style={{ fontSize:9, fontFamily:"'JetBrains Mono', monospace", letterSpacing:"0.08em", color: i===step ? T.text : T.muted }}>{s.toUpperCase()}</div>
            {i < STEPS.length-1 && <div style={{ position:"absolute", width:"calc(100%/5 - 28px)", height:1, background: i < step ? T.white : T.border, marginTop:14 }} />}
          </div>
        ))}
      </div>
      <div style={{ minHeight:160, marginBottom:28 }}>{panels[step]}</div>
      <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
        {step > 0 && (
          <button onClick={()=>setStep(step-1)} className="glow-btn"
            style={{ padding:"10px 22px", fontSize:10, fontFamily:"'JetBrains Mono', monospace", letterSpacing:"0.1em",
              color:T.muted, background:"transparent", border:`1px solid ${T.border}`, borderRadius:8, cursor:"pointer" }}>
            ← PREV
          </button>
        )}
        {step < STEPS.length-1 && (
          <button onClick={()=>setStep(step+1)} className="glow-btn"
            style={{ padding:"10px 22px", fontSize:10, fontFamily:"'JetBrains Mono', monospace", letterSpacing:"0.1em",
              color:T.bg, background:T.white, border:"none", borderRadius:8, cursor:"pointer", fontWeight:700 }}>
            NEXT →
          </button>
        )}
      </div>
    </GCard>
  );
}

/* ═══════════════════════════════════════
   APP TRACKER
═══════════════════════════════════════ */
function AppTracker() {
  const apps = [
    { co:"Google",    role:"SWE Intern",  status:"Shortlisted", stage:"Round 2", date:"Mar 2" },
    { co:"Microsoft", role:"SDE-1",       status:"Applied",     stage:"Resume",  date:"Mar 1" },
    { co:"Flipkart",  role:"Backend Eng", status:"Applied",     stage:"Resume",  date:"Feb 28" },
  ];
  return (
    <GCard style={{ overflow:"hidden" }}>
      <div style={{ padding:"20px 24px", borderBottom:`1px solid ${T.border}` }}>
        <SectionLabel accent>Application Tracker</SectionLabel>
      </div>
      {apps.map((a,i) => (
        <div key={i} style={{ padding:"18px 24px", borderBottom: i < apps.length-1 ? `1px solid ${T.border}` : "none", display:"flex", alignItems:"center", gap:16 }}>
          <div style={{ width:38, height:38, borderRadius:10, border:`1px solid ${T.borderHi}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:14, fontWeight:900, flexShrink:0 }}>{a.co[0]}</div>
          <div style={{ flex:1 }}>
            <div style={{ fontSize:13, fontWeight:600, marginBottom:2 }}>{a.co} <span style={{ color:T.muted, fontWeight:400 }}>/ {a.role}</span></div>
            <div style={{ fontSize:10, fontFamily:"'JetBrains Mono', monospace", color:T.muted }}>Stage: {a.stage}</div>
          </div>
          <StatusBadge s={a.status} />
          <span style={{ fontSize:10, fontFamily:"'JetBrains Mono', monospace", color:T.dim, width:50, textAlign:"right" }}>{a.date}</span>
        </div>
      ))}
    </GCard>
  );
}

/* ═══════════════════════════════════════
   SKILL GAP + AI CAREER COMPASS
═══════════════════════════════════════ */
function SkillGap() {
  const [compassData, setCompassData] = useState(null);
  const [compassLoading, setCompassLoading] = useState(false);
  const [compassError, setCompassError] = useState(false);
  const [activePathIdx, setActivePathIdx] = useState(0);

  const runCompass = async () => {
    setCompassLoading(true);
    setCompassError(false);
    setCompassData(null);
    const skills = SKILLS.map(s => s.skill).join(", ");
    const data = await generateCareerCompass(skills, 8.5);
    setCompassLoading(false);
    if (!data || !data.paths) {
      setCompassData(COMPASS_FALLBACK);
    } else {
      setCompassData(data);
    }
  };

  const COMPASS_FALLBACK = {
    paths: [
      {
        title:"Product Engineering",
        role:"Senior SWE @ Product Startup",
        companies:["Razorpay","CRED","Zepto"],
        timeline:"8 months",
        skills_to_add:["System Design","TypeScript"],
        salary:"₹28–38 LPA",
        match:88,
        description:"Strong React and DSA foundation maps naturally to product-focused engineering roles. Focus on system design and TypeScript to accelerate into senior positions at high-growth startups.",
      },
      {
        title:"AI / ML Engineering",
        role:"ML Engineer @ Tech Giant",
        companies:["Google","Microsoft","Flipkart"],
        timeline:"12 months",
        skills_to_add:["PyTorch","MLOps","Statistics"],
        salary:"₹35–55 LPA",
        match:72,
        description:"Your Python base is solid. Closing the ML gap requires PyTorch, statistical modeling, and MLOps tooling. High salary ceiling and growing demand across all verticals.",
      },
      {
        title:"Full-Stack & Cloud",
        role:"Full Stack / Cloud Engineer",
        companies:["AWS","Thoughtworks","Atlassian"],
        timeline:"6 months",
        skills_to_add:["Node.js","AWS","Docker"],
        salary:"₹22–32 LPA",
        match:81,
        description:"Shortest path given current profile. Adding Node.js and AWS certifications creates an immediately hireable full-stack cloud profile with fast ramp time.",
      },
    ],
  };

  return (
    <div style={{ display:"grid", gap:14 }}>
      {/* Skill Gap Radar */}
      <GCard style={{ padding:"24px" }}>
        <SectionLabel accent>Skill Gap Analysis</SectionLabel>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:24 }}>
          <ResponsiveContainer width="100%" height={240}>
            <RadarChart data={SKILLS}>
              <PolarGrid stroke={T.border} />
              <PolarAngleAxis dataKey="skill" tick={{ ...chartStyle, fontSize:10 }} />
              <Radar name="You" dataKey="self" stroke={T.c0} fill={T.c0} fillOpacity={0.06} strokeWidth={1.5} />
              <Radar name="Market" dataKey="market" stroke={T.c2} fill="transparent" strokeDasharray="3 3" strokeWidth={1} />
              <Tooltip {...chartTooltip} />
            </RadarChart>
          </ResponsiveContainer>
          <div>
            <div style={{ fontSize:11, fontFamily:"'JetBrains Mono', monospace", color:T.muted, marginBottom:18 }}>Biggest gaps to close:</div>
            {SKILLS.sort((a,b)=>(b.market-b.self)-(a.market-a.self)).slice(0,4).map(s => {
              const gap = s.market - s.self;
              return (
                <div key={s.skill} style={{ marginBottom:14 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                    <span style={{ fontSize:11, fontFamily:"'JetBrains Mono', monospace" }}>{s.skill}</span>
                    <span style={{ fontSize:10, fontFamily:"'JetBrains Mono', monospace", color:T.muted }}>gap: +{gap}</span>
                  </div>
                  <div style={{ height:3, background:T.border, borderRadius:2, overflow:"hidden" }}>
                    <div style={{ height:"100%", width:`${s.self}%`, background:T.c0, borderRadius:2, transition:"width 1s" }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </GCard>

      {/* AI Career Compass — Unique Feature */}
      <GCard glow style={{ overflow:"hidden" }}>
        <div style={{ padding:"24px 28px", borderBottom:`1px solid ${T.border}`, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <div>
            <div style={{ fontSize:9, fontFamily:"'JetBrains Mono', monospace", letterSpacing:"0.2em", color:"rgba(255,255,255,0.35)", marginBottom:6 }}>◎ UNIQUE FEATURE</div>
            <div style={{ fontSize:20, fontWeight:900, letterSpacing:"-0.03em" }}>AI Career Compass™</div>
            <div style={{ fontSize:11, fontFamily:"'JetBrains Mono', monospace", color:T.muted, marginTop:4 }}>
              Claude AI maps your skill DNA to 3 personalized career trajectories
            </div>
          </div>
          <button onClick={runCompass} disabled={compassLoading} className="glow-btn"
            style={{
              padding:"12px 28px", fontSize:10, fontFamily:"'JetBrains Mono', monospace",
              letterSpacing:"0.12em", cursor:compassLoading?"not-allowed":"pointer",
              color: T.bg, background: compassLoading ? T.muted : T.white,
              border:"none", borderRadius:10, fontWeight:700, flexShrink:0,
            }}>
            {compassLoading ? "ANALYZING…" : compassData ? "REGENERATE →" : "GENERATE COMPASS →"}
          </button>
        </div>

        {compassLoading && (
          <div style={{ padding:"60px 28px", display:"flex", flexDirection:"column", alignItems:"center", gap:16 }}>
            <DnaHelix />
            <div style={{ fontSize:11, fontFamily:"'JetBrains Mono', monospace", color:T.muted, letterSpacing:"0.12em", animation:"pulse 1.5s infinite" }}>
              ANALYZING SKILL PROFILE WITH CLAUDE AI…
            </div>
          </div>
        )}

        {!compassLoading && !compassData && (
          <div style={{ padding:"60px 28px", textAlign:"center" }}>
            <div style={{ fontSize:52, color:T.dim, marginBottom:16 }}>◎</div>
            <div style={{ fontSize:14, color:T.muted, fontFamily:"'JetBrains Mono', monospace", lineHeight:1.8 }}>
              Click "Generate Compass" to receive your personalized AI career map.<br/>
              <span style={{ color:T.dim }}>Powered by Claude — analyzes your skills, CGPA, and market demand.</span>
            </div>
          </div>
        )}

        {!compassLoading && compassData && (
          <div style={{ animation:"compassReveal 0.5s ease" }}>
            {/* Path selector tabs */}
            <div style={{ display:"flex", borderBottom:`1px solid ${T.border}` }}>
              {compassData.paths.map((p, i) => (
                <button key={i} onClick={() => setActivePathIdx(i)}
                  style={{
                    flex:1, padding:"16px 20px", background:"none", border:"none",
                    borderBottom: activePathIdx === i ? `2px solid ${T.white}` : "2px solid transparent",
                    color: activePathIdx === i ? T.text : T.muted,
                    cursor:"pointer", fontFamily:"'Syne', sans-serif",
                    fontSize:12, fontWeight: activePathIdx === i ? 700 : 400,
                    transition:"all 0.15s",
                  }}>
                  {p.title}
                </button>
              ))}
            </div>

            {/* Active path detail */}
            {compassData.paths.map((path, i) => i !== activePathIdx ? null : (
              <div key={i} style={{ padding:"28px", display:"grid", gridTemplateColumns:"1.4fr 1fr", gap:28, animation:"slideIn 0.3s ease" }}>
                <div>
                  {/* Match score */}
                  <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:20 }}>
                    <div style={{ fontSize:48, fontWeight:900, fontFamily:"'JetBrains Mono', monospace", letterSpacing:"-0.04em" }}>{path.match}%</div>
                    <div>
                      <div style={{ fontSize:9, fontFamily:"'JetBrains Mono', monospace", letterSpacing:"0.12em", color:T.muted, marginBottom:3 }}>MATCH SCORE</div>
                      <div style={{ height:4, width:120, background:T.border, borderRadius:2, overflow:"hidden" }}>
                        <div style={{ height:"100%", width:`${path.match}%`, background:T.white, borderRadius:2, transition:"width 1s" }} />
                      </div>
                    </div>
                  </div>

                  <div style={{ fontSize:16, fontWeight:700, marginBottom:6 }}>{path.role}</div>
                  <div style={{ fontSize:12, fontFamily:"'JetBrains Mono', monospace", color:T.muted, lineHeight:1.7, marginBottom:20 }}>
                    {path.description}
                  </div>

                  {/* Companies */}
                  <div style={{ marginBottom:16 }}>
                    <div style={{ fontSize:9, fontFamily:"'JetBrains Mono', monospace", color:T.muted, letterSpacing:"0.12em", marginBottom:8 }}>TARGET COMPANIES</div>
                    <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                      {path.companies.map(c => (
                        <div key={c} style={{
                          padding:"5px 12px", fontSize:10, fontFamily:"'JetBrains Mono', monospace",
                          background:"rgba(255,255,255,0.04)", border:`1px solid ${T.borderHi}`,
                          borderRadius:6, color:T.text,
                        }}>{c}</div>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  {/* Timeline & salary */}
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:20 }}>
                    <div className="glass" style={{ padding:"16px 18px", borderRadius:10 }}>
                      <div style={{ fontSize:9, fontFamily:"'JetBrains Mono', monospace", color:T.muted, letterSpacing:"0.1em", marginBottom:6 }}>TIMELINE</div>
                      <div style={{ fontSize:20, fontWeight:700, fontFamily:"'JetBrains Mono', monospace" }}>{path.timeline}</div>
                    </div>
                    <div className="glass" style={{ padding:"16px 18px", borderRadius:10 }}>
                      <div style={{ fontSize:9, fontFamily:"'JetBrains Mono', monospace", color:T.muted, letterSpacing:"0.1em", marginBottom:6 }}>SALARY RANGE</div>
                      <div style={{ fontSize:16, fontWeight:700, fontFamily:"'JetBrains Mono', monospace" }}>{path.salary}</div>
                    </div>
                  </div>

                  {/* Skills to add */}
                  <div>
                    <div style={{ fontSize:9, fontFamily:"'JetBrains Mono', monospace", color:T.muted, letterSpacing:"0.12em", marginBottom:10 }}>SKILLS TO ACQUIRE</div>
                    <div style={{ display:"grid", gap:8 }}>
                      {(path.skills_to_add || []).map((skill, si) => (
                        <div key={si} style={{
                          padding:"10px 14px", borderRadius:8,
                          background:"rgba(255,255,255,0.03)", border:`1px solid ${T.border}`,
                          display:"flex", alignItems:"center", gap:10,
                          animation:`compassReveal 0.4s ease ${si * 0.1}s both`,
                        }}>
                          <div style={{ width:20, height:20, borderRadius:"50%", border:`1px solid ${T.borderHi}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:8, fontFamily:"'JetBrains Mono', monospace", color:T.muted, flexShrink:0 }}>{si+1}</div>
                          <span style={{ fontSize:12, fontFamily:"'JetBrains Mono', monospace" }}>{skill}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </GCard>
    </div>
  );
}

/* ═══════════════════════════════════════
   ALUMNI DASHBOARD
═══════════════════════════════════════ */
function AlumniDash() {
  return (
    <div style={{ display:"grid", gap:14 }}>
      <GCard glow style={{ padding:"28px" }}>
        <div style={{ fontSize:9, fontFamily:"'JetBrains Mono', monospace", letterSpacing:"0.15em", color:T.muted, marginBottom:6 }}>WELCOME BACK, ALUMNI</div>
        <div style={{ fontSize:28, fontWeight:900, letterSpacing:"-0.04em", marginBottom:10 }}>Priya Sharma</div>
        <div style={{ fontSize:12, fontFamily:"'JetBrains Mono', monospace", color:T.muted }}>Senior SWE @ Google · Batch 2021 · <span style={{ color:T.text }}>2 active mentee slots</span></div>
      </GCard>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14 }}>
        {[["Jobs Posted",3],["Mentees Active",2],["Referrals Sent",8]].map(([l,v],i)=>(
          <GCard key={i} style={{ padding:"22px" }}>
            <div style={{ fontSize:9, fontFamily:"'JetBrains Mono', monospace", letterSpacing:"0.12em", color:T.muted, marginBottom:10 }}>{l.toUpperCase()}</div>
            <div style={{ fontSize:30, fontWeight:900, fontFamily:"'JetBrains Mono', monospace" }}>{v}</div>
          </GCard>
        ))}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════
   JOB BOARD
═══════════════════════════════════════ */
function JobBoard({ toast }) {
  const [showForm, setShowForm] = useState(false);
  return (
    <div style={{ display:"grid", gap:14 }}>
      <div style={{ display:"flex", justifyContent:"flex-end" }}>
        <button onClick={()=>setShowForm(!showForm)} className="glow-btn"
          style={{ padding:"10px 22px", fontSize:9, fontFamily:"'JetBrains Mono', monospace", letterSpacing:"0.1em",
            color:T.bg, background:T.white, border:"none", borderRadius:8, cursor:"pointer", fontWeight:700 }}>
          + POST JOB
        </button>
      </div>
      {showForm && (
        <GCard style={{ padding:"24px", animation:"slideIn 0.25s ease" }}>
          <SectionLabel accent>Post a Referral</SectionLabel>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, marginBottom:14 }}>
            {[["Job Title",""],["Company",""],["Salary Range",""],["Required Skills",""]].map(([l],i)=>(
              <div key={i}>
                <div style={{ fontSize:9, fontFamily:"'JetBrains Mono', monospace", color:T.muted, marginBottom:6, letterSpacing:"0.1em" }}>{l.toUpperCase()}</div>
                <input placeholder={l} style={{ width:"100%", padding:"9px 12px", background:T.elevated, border:`1px solid ${T.borderHi}`, color:T.text, fontSize:11, fontFamily:"'JetBrains Mono', monospace", borderRadius:8 }} />
              </div>
            ))}
          </div>
          <button onClick={()=>{ setShowForm(false); toast("Job posting submitted"); }} className="glow-btn"
            style={{ padding:"10px 24px", fontSize:9, fontFamily:"'JetBrains Mono', monospace", letterSpacing:"0.1em",
              color:T.bg, background:T.white, border:"none", borderRadius:8, cursor:"pointer", fontWeight:700 }}>
            SUBMIT POSTING →
          </button>
        </GCard>
      )}
      {JOBS.map(j=>(
        <GCard key={j.id} className="drive-card" style={{ padding:"20px 24px" }}>
          <div style={{ display:"flex", alignItems:"flex-start", gap:16 }}>
            <div style={{ width:44, height:44, borderRadius:10, border:`1px solid ${T.borderHi}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:14, fontWeight:900, flexShrink:0 }}>{j.co[0]}</div>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:14, fontWeight:700, marginBottom:2 }}>{j.title}</div>
              <div style={{ fontSize:11, fontFamily:"'JetBrains Mono', monospace", color:T.muted, marginBottom:8 }}>{j.co} · via {j.alumni}</div>
              <div style={{ display:"flex", gap:6 }}>{j.tags.map(t=><Tag key={t} bright>{t}</Tag>)}</div>
            </div>
            <div style={{ textAlign:"right" }}>
              <div style={{ fontSize:13, fontFamily:"'JetBrains Mono', monospace", fontWeight:700, marginBottom:10 }}>{j.sal}</div>
              <button onClick={()=>toast(`Applied to ${j.co}`)} className="glow-btn"
                style={{ padding:"7px 16px", fontSize:9, fontFamily:"'JetBrains Mono', monospace", letterSpacing:"0.08em",
                  color:T.bg, background:T.white, border:"none", borderRadius:6, cursor:"pointer", fontWeight:700 }}>
                REFER ME →
              </button>
            </div>
          </div>
        </GCard>
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════
   MENTORSHIP
═══════════════════════════════════════ */
function Mentorship({ toast }) {
  return (
    <div style={{ display:"grid", gap:14 }}>
      <GCard style={{ padding:"24px" }}>
        <SectionLabel accent>Available Mentors</SectionLabel>
        <div style={{ display:"grid", gap:10 }}>
          {MENTORS.map((m,i)=>(
            <div key={i} className="drive-card" style={{
              background:T.elevated, border:`1px solid ${T.borderHi}`,
              borderRadius:10, padding:"16px 20px", display:"flex", alignItems:"center", gap:16,
            }}>
              <div style={{ width:44, height:44, borderRadius:"50%", border:`1px solid ${T.borderHi}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:14, fontWeight:700, flexShrink:0 }}>{m.name[0]}</div>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:13, fontWeight:600, marginBottom:2 }}>{m.name}</div>
                <div style={{ fontSize:11, fontFamily:"'JetBrains Mono', monospace", color:T.muted }}>{m.role} @ {m.co} · Batch {m.batch}</div>
              </div>
              <div style={{ textAlign:"right" }}>
                <div style={{ fontSize:10, fontFamily:"'JetBrains Mono', monospace", color:T.muted, marginBottom:8 }}>{m.slots} slot{m.slots!==1?"s":""} open</div>
                <button onClick={()=>toast(`Requested mentorship with ${m.name}`)} className="glow-btn"
                  style={{ padding:"7px 14px", fontSize:9, fontFamily:"'JetBrains Mono', monospace", letterSpacing:"0.08em",
                    color:T.bg, background:T.white, border:"none", borderRadius:6, cursor:"pointer", fontWeight:700 }}>
                  REQUEST →
                </button>
              </div>
            </div>
          ))}
        </div>
      </GCard>
    </div>
  );
}

/* ═══════════════════════════════════════
   CLAUDE AI CHATBOT (Real Backend)
═══════════════════════════════════════ */
function Bot() {
  const [open,    setOpen]    = useState(false);
  const [msgs,    setMsgs]    = useState([{ from:"bot", t:"Hello! I'm PlacementBot, powered by Claude AI. Ask me anything about placements, drives, or career advice." }]);
  const [inp,     setInp]     = useState("");
  const [typing,  setTyping]  = useState(false);
  const [history, setHistory] = useState([]);
  const endRef = useRef();

  useEffect(() => { endRef.current?.scrollIntoView({ behavior:"smooth" }); }, [msgs, typing]);

  const send = useCallback(async (text) => {
    const msg = (text || inp).trim();
    if (!msg) return;
    setMsgs(m => [...m, { from:"user", t:msg }]);
    setInp("");
    setTyping(true);

    const newHistory = [...history, { role:"user", content:msg }];
    const response = await callClaude(msg, BOT_SYSTEM, history);

    const reply = response || "I'm having trouble connecting to my AI backend right now. Please try again in a moment, or check the Drive Feed for the latest updates.";

    setHistory([...newHistory, { role:"assistant", content:reply }]);
    setMsgs(m => [...m, { from:"bot", t:reply }]);
    setTyping(false);
  }, [inp, history]);

  const QUICK = ["How do I apply?","Resume tips?","Top companies?","Interview prep?"];

  return (
    <>
      <button onClick={() => setOpen(!open)} className="glow-btn"
        style={{
          position:"fixed", bottom:32, right:28, width:50, height:50,
          background:T.white, border:"none", borderRadius:14,
          color:T.bg, fontSize:18, cursor:"pointer", zIndex:9998,
          display:"flex", alignItems:"center", justifyContent:"center",
          fontWeight:900, boxShadow:"0 4px 30px rgba(255,255,255,0.15)",
        }}>
        {open ? "×" : "◎"}
      </button>

      {open && (
        <div className="glass" style={{
          position:"fixed", bottom:94, right:28, width:360, zIndex:9998,
          borderRadius:16, overflow:"hidden", animation:"slideIn 0.25s ease",
          boxShadow:"0 20px 60px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.08)",
        }}>
          {/* Bot header */}
          <div style={{ padding:"14px 18px", borderBottom:`1px solid ${T.border}`, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <div style={{ display:"flex", alignItems:"center", gap:9 }}>
              <div style={{ width:28, height:28, borderRadius:8, border:"1px solid rgba(255,255,255,0.15)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:12 }}>◎</div>
              <div>
                <div style={{ fontSize:10, fontFamily:"'JetBrains Mono', monospace", letterSpacing:"0.12em", color:T.text, fontWeight:700 }}>PLACEMENTBOT</div>
                <div style={{ fontSize:9, fontFamily:"'JetBrains Mono', monospace", color:T.muted, letterSpacing:"0.06em" }}>Powered by Claude AI</div>
              </div>
            </div>
            <div style={{ display:"flex", alignItems:"center", gap:6 }}>
              <Dot color={T.green} glow />
              <span style={{ fontSize:9, fontFamily:"'JetBrains Mono', monospace", color:T.muted, letterSpacing:"0.08em" }}>LIVE</span>
            </div>
          </div>

          {/* Messages */}
          <div style={{ height:260, overflowY:"auto", padding:"14px" }}>
            {msgs.map((m, i) => (
              <div key={i} style={{ display:"flex", justifyContent:m.from==="user"?"flex-end":"flex-start", marginBottom:10 }}>
                <div style={{
                  maxWidth:"82%", padding:"9px 13px", fontSize:11,
                  fontFamily:"'JetBrains Mono', monospace", lineHeight:1.65, color:T.text,
                  background: m.from==="user" ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.03)",
                  border:`1px solid ${m.from==="user" ? "rgba(255,255,255,0.15)" : T.border}`,
                  borderRadius: m.from==="user" ? "12px 12px 2px 12px" : "12px 12px 12px 2px",
                }}>
                  {m.t}
                </div>
              </div>
            ))}
            {typing && (
              <div style={{ display:"flex", gap:4, padding:"9px 13px", width:"fit-content", border:`1px solid ${T.border}`, background:"rgba(255,255,255,0.03)", borderRadius:"12px 12px 12px 2px" }}>
                {[0,1,2].map(i => <div key={i} style={{ width:5, height:5, background:"rgba(255,255,255,0.5)", borderRadius:"50%", animation:"bounce 0.8s infinite", animationDelay:`${i*0.15}s` }} />)}
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Quick prompts */}
          <div style={{ padding:"8px 12px", borderTop:`1px solid ${T.border}`, display:"flex", flexWrap:"wrap", gap:4 }}>
            {QUICK.map(q => (
              <button key={q} onClick={() => send(q)} disabled={typing}
                style={{ fontSize:9, fontFamily:"'JetBrains Mono', monospace", padding:"4px 9px",
                  background:"rgba(255,255,255,0.04)", border:`1px solid ${T.border}`,
                  color:T.muted, cursor:typing?"not-allowed":"pointer", letterSpacing:"0.06em", borderRadius:6, transition:"all 0.15s" }}
                onMouseOver={e=>{ if (!typing) e.currentTarget.style.background="rgba(255,255,255,0.08)"; }}
                onMouseOut={e=>{ e.currentTarget.style.background="rgba(255,255,255,0.04)"; }}>
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <div style={{ padding:"10px 12px", borderTop:`1px solid ${T.border}`, display:"flex", gap:8 }}>
            <input value={inp} onChange={e => setInp(e.target.value)}
              onKeyDown={e => e.key==="Enter" && !typing && send()}
              placeholder="Ask anything…" disabled={typing}
              style={{
                flex:1, padding:"8px 12px", background:"rgba(255,255,255,0.04)",
                border:`1px solid ${T.border}`, color:T.text, fontSize:11,
                fontFamily:"'JetBrains Mono', monospace", borderRadius:8,
              }} />
            <button onClick={() => send()} disabled={typing} className="glow-btn"
              style={{
                padding:"0 14px", background: typing ? T.dim : T.white,
                border:"none", color:T.bg, fontSize:13, cursor:typing?"not-allowed":"pointer",
                fontWeight:700, borderRadius:8,
              }}>
              →
            </button>
          </div>
        </div>
      )}
    </>
  );
}

/* ═══════════════════════════════════════
   ROOT APP
═══════════════════════════════════════ */
export default function App() {
  const [role,     setRole]     = useState(null);
  const [page,     setPage]     = useState("dashboard");
  const [toastMsg, setToastMsg] = useState(null);

  const showToast  = useCallback((msg) => setToastMsg(msg), []);
  const handleLogin  = (r) => { setRole(r); setPage("dashboard"); };
  const handleLogout = () => { setRole(null); setPage("dashboard"); };

  const render = () => {
    if (role === "tpo") {
      if (page === "dashboard") return <TPODash    toast={showToast} />;
      if (page === "drives")    return <DriveManager toast={showToast} />;
      if (page === "scheduler") return <Scheduler  toast={showToast} />;
      if (page === "analytics") return <Analytics />;
      if (page === "students")  return <StudentsList />;
    }
    if (role === "student") {
      if (page === "dashboard") return <StudentDash />;
      if (page === "drives")    return <DriveFeed   toast={showToast} />;
      if (page === "resume")    return <ResumeWizard toast={showToast} />;
      if (page === "tracker")   return <AppTracker />;
      if (page === "skills")    return <SkillGap />;
    }
    if (role === "alumni") {
      if (page === "dashboard")  return <AlumniDash />;
      if (page === "jobs")       return <JobBoard   toast={showToast} />;
      if (page === "mentorship") return <Mentorship toast={showToast} />;
    }
    return null;
  };

  return (
    <>
      <style>{GLOBAL_CSS}</style>
      <Cursor />
      {!role
        ? <Landing onLogin={handleLogin} />
        : (
          <Shell role={role} page={page} setPage={setPage} onLogout={handleLogout}>
            {render()}
          </Shell>
        )
      }
      {role && <Bot />}
      {toastMsg && <Toast msg={toastMsg} onClose={() => setToastMsg(null)} />}
    </>
  );
}
