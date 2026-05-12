import { useState, useEffect } from "react";

const PLANS = { FREE: "free", PREMIUM: "premium" };

const STORAGE_KEY = "fitforge_user_data";
const ACCOUNTS_KEY = "fitforge_accounts";
const SESSION_KEY = "fitforge_session";

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function saveData(data) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch {}
}

function getAccounts() {
  try { return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || "{}"); } catch { return {}; }
}

function saveAccount(email, data) {
  const accounts = getAccounts();
  accounts[email.toLowerCase()] = data;
  try { localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts)); } catch {}
}

function getSession() {
  try { return localStorage.getItem(SESSION_KEY); } catch { return null; }
}

function setSession(email) {
  try { localStorage.setItem(SESSION_KEY, email); } catch {}
}

function clearSession() {
  try { localStorage.removeItem(SESSION_KEY); } catch {}
}

const DAYS = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];

const defaultUser = {
  name: "", age: "", weight: "", height: "", gender: "male",
  goal: "lose_weight", activityLevel: "moderate", plan: PLANS.FREE,
  progressLog: [], workoutHistory: [], dietHistory: [],
  sports: []
};

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --ff: 'DM Sans', sans-serif;
    --fh: 'Syne', sans-serif;
    --lime: #C8F135;
    --dark: #0E0E0E;
    --card: #161616;
    --muted: #888;
    --border: rgba(255,255,255,0.08);
    --radius: 16px;
  }
  body { background: var(--dark); color: #fff; font-family: var(--ff); }
  .app { min-height: 100vh; background: var(--dark); }
  .nav { display:flex; align-items:center; justify-content:space-between; padding:1rem 2rem; border-bottom: 1px solid var(--border); position: sticky; top:0; background: rgba(14,14,14,0.95); backdrop-filter: blur(12px); z-index:100; }
  .logo { font-family:var(--fh); font-size:1.4rem; font-weight:800; }
  .logo span { color: var(--lime); }
  .nav-tabs { display:flex; gap:4px; background: var(--card); border-radius:12px; padding:4px; }
  .nav-tab { padding:8px 16px; border-radius:9px; border:none; background:transparent; color:var(--muted); cursor:pointer; font-family:var(--ff); font-size:14px; transition:all 0.2s; }
  .nav-tab.active { background:#fff; color:#000; font-weight:500; }
  .premium-badge { background:var(--lime); color:#000; font-size:11px; font-weight:700; padding:4px 10px; border-radius:20px; font-family:var(--fh); letter-spacing:0.05em; }
  .free-badge { background:var(--card); border:1px solid var(--border); color:var(--muted); font-size:11px; padding:4px 10px; border-radius:20px; font-family:var(--fh); }
  .page { padding:2rem; max-width:960px; margin:0 auto; }
  .hero { text-align:center; padding:3rem 1rem 2rem; }
  .hero h1 { font-family:var(--fh); font-size:clamp(2.5rem,5vw,4rem); font-weight:800; line-height:1.1; }
  .hero h1 span { color:var(--lime); }
  .hero p { color:var(--muted); margin-top:1rem; font-size:1.1rem; }
  .grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:1rem; }
  .grid-3 { display:grid; grid-template-columns:repeat(3,1fr); gap:1rem; }
  .card { background:var(--card); border:1px solid var(--border); border-radius:var(--radius); padding:1.5rem; }
  .card h3 { font-family:var(--fh); font-size:1.1rem; font-weight:700; margin-bottom:0.75rem; }
  .label { font-size:12px; color:var(--muted); text-transform:uppercase; letter-spacing:0.08em; margin-bottom:6px; }
  .input { width:100%; background: rgba(255,255,255,0.05); border:1px solid var(--border); border-radius:10px; padding:10px 14px; color:#fff; font-family:var(--ff); font-size:15px; transition:border 0.2s; }
  .input:focus { outline:none; border-color:rgba(200,241,53,0.5); }
  select.input option { background:#161616; }
  .btn { padding:12px 24px; border-radius:12px; border:none; cursor:pointer; font-family:var(--fh); font-weight:700; font-size:15px; transition:all 0.2s; letter-spacing:0.02em; }
  .btn-primary { background:var(--lime); color:#000; }
  .btn-primary:hover { opacity:0.9; transform:translateY(-1px); }
  .btn-ghost { background:transparent; border:1px solid var(--border); color:#fff; }
  .btn-ghost:hover { border-color:rgba(200,241,53,0.4); color:var(--lime); }
  .btn:disabled { opacity:0.4; cursor:not-allowed; transform:none; }
  .stat-row { display:flex; justify-content:space-between; align-items:center; padding:10px 0; border-bottom:1px solid var(--border); }
  .stat-row:last-child { border:none; }
  .stat-val { font-weight:500; font-size:1rem; }
  .section-title { font-family:var(--fh); font-size:1.6rem; font-weight:800; margin-bottom:1.5rem; }
  .section-title span { color:var(--lime); }
  .workout-block { background:rgba(200,241,53,0.05); border:1px solid rgba(200,241,53,0.15); border-radius:12px; padding:1rem; margin-bottom:0.75rem; }
  .workout-block h4 { font-family:var(--fh); font-size:1rem; font-weight:700; color:var(--lime); margin-bottom:0.5rem; }
  .exercise-item { display:flex; justify-content:space-between; align-items:center; padding:6px 0; font-size:14px; }
  .exercise-sets { background:rgba(200,241,53,0.1); color:var(--lime); font-size:12px; font-weight:500; padding:3px 8px; border-radius:6px; }
  .meal-card { background:rgba(255,255,255,0.03); border:1px solid var(--border); border-radius:12px; padding:1rem; margin-bottom:0.75rem; }
  .meal-title { font-weight:600; font-size:15px; margin-bottom:4px; }
  .meal-macros { display:flex; gap:12px; margin-top:8px; }
  .macro-pill { font-size:12px; padding:3px 8px; border-radius:6px; }
  .macro-p { background:rgba(100,200,255,0.1); color:#64C8FF; }
  .macro-c { background:rgba(255,200,100,0.1); color:#FFC864; }
  .macro-f { background:rgba(255,100,100,0.1); color:#FF6464; }
  .lock-overlay { position:relative; }
  .lock-banner { background:linear-gradient(135deg,rgba(200,241,53,0.08),rgba(200,241,53,0.02)); border:1px solid rgba(200,241,53,0.2); border-radius:12px; padding:1.5rem; text-align:center; margin-top:1rem; }
  .lock-banner h4 { font-family:var(--fh); color:var(--lime); font-size:1.1rem; margin-bottom:0.5rem; }
  .lock-banner p { color:var(--muted); font-size:14px; margin-bottom:1rem; }
  .progress-bar { height:8px; background:rgba(255,255,255,0.08); border-radius:4px; overflow:hidden; margin:8px 0; }
  .progress-fill { height:100%; background:var(--lime); border-radius:4px; transition:width 0.6s ease; }
  .loading { display:flex; align-items:center; gap:10px; color:var(--muted); font-size:14px; }
  .dot { width:6px; height:6px; background:var(--lime); border-radius:50%; animation:pulse 1s infinite; }
  .dot:nth-child(2){animation-delay:0.2s}
  .dot:nth-child(3){animation-delay:0.4s}
  @keyframes pulse { 0%,100%{opacity:0.3}50%{opacity:1} }
  .log-entry { display:flex; justify-content:space-between; align-items:center; padding:10px 14px; background:rgba(255,255,255,0.03); border-radius:10px; margin-bottom:6px; font-size:14px; }
  .log-date { color:var(--muted); font-size:12px; }
  .streak-ring { width:80px; height:80px; position:relative; display:flex; align-items:center; justify-content:center; }
  .streak-num { font-family:var(--fh); font-size:1.8rem; font-weight:800; color:var(--lime); }
  .tab-pills { display:flex; gap:8px; margin-bottom:1.5rem; flex-wrap:wrap; }
  .tab-pill { padding:8px 18px; border-radius:20px; border:1px solid var(--border); background:transparent; color:var(--muted); cursor:pointer; font-size:14px; font-family:var(--ff); transition:all 0.2s; }
  .tab-pill.active { background:var(--lime); color:#000; border-color:var(--lime); font-weight:500; }
  .premium-section { border:1px solid rgba(200,241,53,0.25); border-radius:var(--radius); padding:2rem; background:linear-gradient(135deg,rgba(200,241,53,0.04),transparent); }
  .feature-row { display:flex; align-items:center; gap:10px; padding:10px 0; border-bottom:1px solid var(--border); font-size:15px; }
  .feature-row:last-child{border:none}
  .check { color:var(--lime); font-size:18px; }
  .x-mark { color:#444; font-size:18px; }
  .price-card { border-radius:var(--radius); padding:2rem; text-align:center; }
  .price-amount { font-family:var(--fh); font-size:3rem; font-weight:800; }
  .chart-bar { display:flex; align-items:flex-end; gap:6px; height:100px; }
  .bar { flex:1; background:rgba(200,241,53,0.3); border-radius:4px 4px 0 0; transition:height 0.4s ease; position:relative; cursor:pointer; }
  .bar:hover { background:var(--lime); }
  .bar-label { font-size:10px; color:var(--muted); text-align:center; margin-top:4px; }
  .insight-box { background:rgba(200,241,53,0.05); border-left:3px solid var(--lime); padding:12px 16px; border-radius:0 8px 8px 0; margin:8px 0; font-size:14px; }
  .ai-thinking { background:rgba(200,241,53,0.04); border:1px dashed rgba(200,241,53,0.2); border-radius:12px; padding:1.5rem; }
  .supp-card { background:var(--card); border:1px solid var(--border); border-radius:var(--radius); padding:1.25rem; display:flex; flex-direction:column; gap:8px; }
  .supp-tier { font-size:11px; font-weight:700; letter-spacing:0.08em; padding:3px 8px; border-radius:6px; display:inline-block; width:fit-content; }
  .tier-essential { background:rgba(200,241,53,0.15); color:var(--lime); }
  .tier-recommended { background:rgba(100,200,255,0.12); color:#64C8FF; }
  .tier-optional { background:rgba(255,255,255,0.08); color:var(--muted); }
  .supp-name { font-family:var(--fh); font-size:1rem; font-weight:700; }
  .supp-dose { font-size:13px; color:var(--muted); }
  .supp-why { font-size:13px; line-height:1.6; color:rgba(255,255,255,0.75); }
  .danger-btn { background:rgba(255,80,80,0.1); border:1px solid rgba(255,80,80,0.25); color:#ff6464; border-radius:10px; padding:8px 16px; cursor:pointer; font-size:13px; font-family:var(--ff); transition:all 0.2s; }
  .danger-btn:hover { background:rgba(255,80,80,0.2); }
  .log-entry-del { display:flex; justify-content:space-between; align-items:center; padding:10px 14px; background:rgba(255,255,255,0.03); border-radius:10px; margin-bottom:6px; font-size:14px; gap:8px; }
  .del-btn { background:rgba(255,80,80,0.08); border:1px solid rgba(255,80,80,0.2); color:#ff6464; border-radius:8px; padding:4px 10px; cursor:pointer; font-size:12px; flex-shrink:0; transition:all 0.2s; }
  .del-btn:hover { background:rgba(255,80,80,0.2); }
  .settings-section { margin-bottom:2rem; }
  .settings-section h3 { font-family:var(--fh); font-size:1.1rem; font-weight:700; margin-bottom:1rem; padding-bottom:8px; border-bottom:1px solid var(--border); }
  .sport-tag { display:inline-flex; align-items:center; gap:6px; background:rgba(200,241,53,0.1); border:1px solid rgba(200,241,53,0.25); color:var(--lime); font-size:13px; padding:5px 12px; border-radius:20px; }
  .sport-tag button { background:none; border:none; color:var(--lime); cursor:pointer; font-size:14px; line-height:1; padding:0; opacity:0.7; }
  .sport-tag button:hover { opacity:1; }
  .day-dot { width:28px; height:28px; border-radius:50%; border:1px solid var(--border); background:transparent; color:var(--muted); font-size:11px; cursor:pointer; display:flex; align-items:center; justify-content:center; transition:all 0.15s; }
  .day-dot.active { background:var(--lime); color:#000; border-color:var(--lime); font-weight:700; }
  .week-grid { display:grid; grid-template-columns:repeat(7,1fr); gap:6px; }
  .week-cell { background:rgba(255,255,255,0.03); border:1px solid var(--border); border-radius:10px; padding:8px 6px; min-height:70px; }
  .week-cell-header { font-size:11px; color:var(--muted); font-weight:600; text-align:center; margin-bottom:6px; }
  .week-event { font-size:10px; padding:3px 6px; border-radius:5px; margin-bottom:3px; text-align:center; }
  .week-event-sport { background:rgba(100,200,255,0.15); color:#64C8FF; }
  .week-event-gym { background:rgba(200,241,53,0.15); color:var(--lime); }
  .week-event-rest { background:rgba(255,255,255,0.05); color:var(--muted); }
  @media(max-width:640px){ .grid-2,.grid-3{grid-template-columns:1fr} .nav{padding:1rem} .page{padding:1rem} .week-grid{grid-template-columns:repeat(7,1fr)} .week-cell{padding:4px 2px} .week-event{font-size:9px} }
  /* ── AUTH / LANDING ── */
  .auth-page { min-height:100vh; background:var(--dark); display:flex; flex-direction:column; }
  .landing-hero { flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; padding:4rem 1.5rem 2rem; position:relative; overflow:hidden; }
  .landing-hero::before { content:""; position:absolute; inset:0; background: radial-gradient(ellipse 80% 50% at 50% -10%, rgba(200,241,53,0.12), transparent); pointer-events:none; }
  .landing-pill { background:rgba(200,241,53,0.1); border:1px solid rgba(200,241,53,0.25); color:var(--lime); font-size:12px; font-weight:700; letter-spacing:0.1em; padding:6px 16px; border-radius:20px; display:inline-block; margin-bottom:1.5rem; }
  .landing-h1 { font-family:var(--fh); font-size:clamp(2.8rem,6vw,5rem); font-weight:800; line-height:1.05; margin-bottom:1.5rem; }
  .landing-h1 span { color:var(--lime); }
  .landing-sub { font-size:1.1rem; color:var(--muted); max-width:520px; line-height:1.7; margin-bottom:2.5rem; }
  .landing-btns { display:flex; gap:12px; flex-wrap:wrap; justify-content:center; margin-bottom:3rem; }
  .features-strip { display:grid; grid-template-columns:repeat(auto-fit,minmax(200px,1fr)); gap:1rem; max-width:900px; width:100%; margin:0 auto 3rem; }
  .feature-tile { background:var(--card); border:1px solid var(--border); border-radius:14px; padding:1.25rem; text-align:left; }
  .feature-tile-icon { font-size:1.8rem; margin-bottom:8px; }
  .feature-tile-title { font-family:var(--fh); font-weight:700; font-size:0.95rem; margin-bottom:4px; }
  .feature-tile-desc { font-size:13px; color:var(--muted); line-height:1.5; }
  .pricing-strip { display:grid; grid-template-columns:1fr 1fr; gap:1rem; max-width:640px; width:100%; margin:0 auto 4rem; padding:0 1rem; }
  .pricing-card { border-radius:16px; padding:1.5rem; text-align:center; border:1px solid var(--border); background:var(--card); }
  .pricing-card.highlight { border-color:var(--lime); background:rgba(200,241,53,0.04); }
  .pricing-price { font-family:var(--fh); font-size:2.5rem; font-weight:800; }
  .pricing-period { color:var(--muted); font-size:13px; margin-bottom:1rem; }
  .auth-modal-wrap { position:fixed; inset:0; background:rgba(0,0,0,0.8); display:flex; align-items:center; justify-content:center; z-index:200; padding:1rem; }
  .auth-modal { background:#1a1a1a; border:1px solid var(--border); border-radius:20px; padding:2rem; width:100%; max-width:420px; }
  .auth-modal h2 { font-family:var(--fh); font-size:1.6rem; font-weight:800; margin-bottom:0.25rem; }
  .auth-modal p { color:var(--muted); font-size:14px; margin-bottom:1.5rem; }
  .auth-input-group { margin-bottom:14px; }
  .auth-error { background:rgba(255,80,80,0.1); border:1px solid rgba(255,80,80,0.3); color:#ff6464; padding:10px 14px; border-radius:10px; font-size:13px; margin-bottom:14px; }
  .auth-divider { text-align:center; color:var(--muted); font-size:13px; margin:12px 0; }
  .landing-footer { text-align:center; padding:2rem; color:var(--muted); font-size:13px; border-top:1px solid var(--border); }
  @media(max-width:560px){ .pricing-strip{grid-template-columns:1fr} .landing-h1{font-size:2.5rem} }
`;

export default function FitForgeApp() {
  // ── ALL STATE — must be declared before any functions that reference them ──
  const [user, setUser] = useState(() => {
    const session = getSession();
    if (session) {
      const accounts = getAccounts();
      if (accounts[session]?.userData) return accounts[session].userData;
    }
    return loadData() || defaultUser;
  });
  const [currentEmail, setCurrentEmail] = useState(() => getSession());
  const [tab, setTab] = useState("dashboard");
  const [workoutPlan, setWorkoutPlan] = useState(null);
  const [dietPlan, setDietPlan] = useState(null);
  const [loading, setLoading] = useState({ workout: false, diet: false });
  const [weightInput, setWeightInput] = useState("");
  const [profileSaved, setProfileSaved] = useState(false);
  const [dietTab, setDietTab] = useState("plan");
  const [newSport, setNewSport] = useState({ name:"", days:[], intensity:"medium", duration_min:60 });
  const [editSportIndex, setEditSportIndex] = useState(null);
  const [editSport, setEditSport] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
  const [authScreen, setAuthScreen] = useState(null);
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authName, setAuthName] = useState("");
  const [authError, setAuthError] = useState("");

  const isLoggedIn = !!currentEmail;

  // Persist user data to their account whenever it changes
  useEffect(() => {
    if (currentEmail) {
      const accounts = getAccounts();
      if (accounts[currentEmail]) {
        accounts[currentEmail].userData = user;
        try { localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts)); } catch {}
      }
    }
  }, [user, currentEmail]);

  const handleSignup = () => {
    setAuthError("");
    if (!authName.trim()) return setAuthError("Please enter your name.");
    if (!authEmail.includes("@")) return setAuthError("Please enter a valid email.");
    if (authPassword.length < 6) return setAuthError("Password must be at least 6 characters.");
    const accounts = getAccounts();
    if (accounts[authEmail.toLowerCase()]) return setAuthError("An account with this email already exists.");
    const newUserData = { ...defaultUser, name: authName.trim(), email: authEmail.toLowerCase() };
    saveAccount(authEmail.toLowerCase(), { password: authPassword, userData: newUserData });
    setSession(authEmail.toLowerCase());
    setCurrentEmail(authEmail.toLowerCase());
    setUser(newUserData);
    setAuthScreen(null);
    setAuthEmail(""); setAuthPassword(""); setAuthName(""); setAuthError("");
  };

  const handleLogin = () => {
    setAuthError("");
    if (!authEmail.includes("@")) return setAuthError("Please enter a valid email.");
    if (!authPassword) return setAuthError("Please enter your password.");
    const accounts = getAccounts();
    const account = accounts[authEmail.toLowerCase()];
    if (!account) return setAuthError("No account found with this email.");
    if (account.password !== authPassword) return setAuthError("Incorrect password.");
    setSession(authEmail.toLowerCase());
    setCurrentEmail(authEmail.toLowerCase());
    setUser(account.userData || { ...defaultUser, email: authEmail.toLowerCase() });
    setAuthScreen(null);
    setAuthEmail(""); setAuthPassword(""); setAuthError("");
  };

  const handleLogout = () => {
    if (currentEmail) {
      const accounts = getAccounts();
      if (accounts[currentEmail]) {
        accounts[currentEmail].userData = user;
        try { localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts)); } catch {}
      }
    }
    clearSession();
    setCurrentEmail(null);
    setUser({...defaultUser});
    setTab("dashboard");
  };

  const updateUser = (fields) => setUser(u => ({ ...u, ...fields }));

  const isPremium = user.plan === PLANS.PREMIUM;

  const bmi = user.weight && user.height
    ? (user.weight / ((user.height / 100) ** 2)).toFixed(1)
    : null;

  const bmiCategory = bmi
    ? bmi < 18.5 ? "Underweight" : bmi < 25 ? "Normal" : bmi < 30 ? "Overweight" : "Obese"
    : null;

  const tdee = user.weight && user.age && user.height ? (() => {
    const bmr = user.gender === "male"
      ? 10 * user.weight + 6.25 * user.height - 5 * user.age + 5
      : 10 * user.weight + 6.25 * user.height - 5 * user.age - 161;
    const mult = { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, very_active: 1.9 };
    return Math.round(bmr * (mult[user.activityLevel] || 1.55));
  })() : null;

  const callClaude = async (prompt, system) => {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true"
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 4000,
        system: system || "You are a certified personal trainer and nutritionist. Respond only with valid JSON. No markdown, no code fences, no explanation — just the raw JSON object.",
        messages: [{ role: "user", content: prompt }]
      })
    });
    if (!res.ok) {
      const err = await res.text();
      throw new Error(`API error ${res.status}: ${err}`);
    }
    const data = await res.json();
    const text = data.content?.map(b => b.text || "").join("") || "";
    const clean = text.replace(/```json|```/g, "").trim();
    return JSON.parse(clean);
  };

  const generateWorkout = async () => {
    if (!user.weight || !user.age) return;
    setLoading(l => ({ ...l, workout: true }));
    setWorkoutPlan(null);
    try {
      const days = isPremium ? 5 : 3;
      const extras = isPremium
        ? `,"periodization":"string","progressive_overload":"string","advanced_tips":["string","string","string"]`
        : "";
      const sportsContext = (user.sports||[]).length > 0
        ? `Sports/training schedule: ${(user.sports||[]).map(s=>`${s.name} on ${s.days.join(",")} (${s.duration_min}min, ${s.intensity} intensity)`).join("; ")}. Schedule gym sessions on NON-sport days where possible. Reduce volume on days after high-intensity sport. Account for sport-specific fatigue in exercise selection.`
        : "No sports scheduled.";
      const plan = await callClaude(
        `Create a ${days}-day ${user.goal.replace("_"," ")} gym workout plan. User: age ${user.age}, weight ${user.weight}kg, height ${user.height}cm, ${user.gender}, activity: ${user.activityLevel}, BMI: ${bmi}. ${sportsContext}
Respond with ONLY this JSON (no extra text):
{"summary":"string","days_per_week":${days},"weeks":8,"cardio_recommendation":"string","sport_notes":"string","workouts":[{"day":"string","focus":"string","duration_min":45,"exercises":[{"name":"string","sets":3,"reps":"string","rest_sec":60,"notes":"string"},{"name":"string","sets":3,"reps":"string","rest_sec":60,"notes":"string"},{"name":"string","sets":3,"reps":"string","rest_sec":60,"notes":"string"},{"name":"string","sets":3,"reps":"string","rest_sec":60,"notes":"string"}]}]${extras}}`
      );
      setWorkoutPlan(plan);
    } catch (e) {
      setWorkoutPlan({ error: `Failed to generate plan: ${e.message}` });
    }
    setLoading(l => ({ ...l, workout: false }));
  };

  const generateDiet = async () => {
    if (!user.weight || !user.age) return;
    setLoading(l => ({ ...l, diet: true }));
    setDietPlan(null);
    try {
      const meals = isPremium ? 5 : 3;
      const extras = isPremium
        ? `,"meal_prep":"string","shopping_list":{"proteins":["string"],"carbs":["string"],"vegetables":["string"],"fats":["string"]},"micronutrients":["string","string","string"]`
        : "";
      const sportsCalories = (user.sports||[]).reduce((acc,s) => {
        const perMin = s.intensity==="high" ? 10 : s.intensity==="medium" ? 7 : 5;
        return acc + (s.days.length * s.duration_min * perMin);
      }, 0);
      const weeklyExtra = Math.round(sportsCalories / 7);
      const adjustedTdee = tdee ? tdee + weeklyExtra : tdee;
      const sportsCtx = (user.sports||[]).length > 0
        ? `Also plays: ${(user.sports||[]).map(s=>`${s.name} (${s.days.length}x/week, ${s.intensity} intensity)`).join(", ")}. Adjust calorie targets and carb timing around sport days.`
        : "";
      const plan = await callClaude(
        `Create a ${meals}-meal ${user.goal.replace("_"," ")} diet plan. User: age ${user.age}, weight ${user.weight}kg, height ${user.height}cm, ${user.gender}, TDEE ${adjustedTdee} kcal (includes sport activity). ${sportsCtx}
Respond with ONLY this JSON (no extra text):
{"daily_calories":${tdee},"macro_split":{"protein_g":0,"carbs_g":0,"fat_g":0},"hydration_ml":2500,"diet_tips":["string","string","string"],"meals":[{"name":"string","time":"string","total_calories":0,"protein_g":0,"carbs_g":0,"fat_g":0,"foods":[{"item":"string","amount":"string","calories":0},{"item":"string","amount":"string","calories":0},{"item":"string","amount":"string","calories":0}]}]${extras}}`
      );
      setDietPlan(plan);
    } catch (e) {
      setDietPlan({ error: `Failed to generate plan: ${e.message}` });
    }
    setLoading(l => ({ ...l, diet: false }));
  };

  const logWeight = () => {
    if (!weightInput) return;
    const entry = { date: new Date().toLocaleDateString(), weight: parseFloat(weightInput), timestamp: Date.now() };
    updateUser({ progressLog: [...(user.progressLog || []), entry] });
    setWeightInput("");
  };

  const logWorkout = () => {
    const entry = { date: new Date().toLocaleDateString(), type: user.goal.replace("_"," "), timestamp: Date.now() };
    updateUser({ workoutHistory: [...(user.workoutHistory || []), entry] });
  };

  const streak = (() => {
    const history = user.workoutHistory || [];
    if (!history.length) return 0;
    const today = new Date().toLocaleDateString();
    const dates = [...new Set(history.map(h => h.date))].sort().reverse();
    let s = 0;
    let check = new Date();
    for (const d of dates) {
      const checkStr = check.toLocaleDateString();
      if (d === checkStr) { s++; check.setDate(check.getDate() - 1); }
      else if (d === today && s === 0) { s = 1; check.setDate(check.getDate() - 1); }
      else break;
    }
    return s;
  })();

  const weightData = (user.progressLog || []).slice(-8);
  const maxW = weightData.length ? Math.max(...weightData.map(d => d.weight)) : 100;
  const minW = weightData.length ? Math.min(...weightData.map(d => d.weight)) : 0;

  const saveProfile = () => {
    saveData(user);
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2000);
  };

  return (
    <>
      <style>{styles}</style>

      {/* ── AUTH MODAL ── */}
      {authScreen && (
        <div className="auth-modal-wrap" onClick={e => { if(e.target===e.currentTarget) setAuthScreen(null); }}>
          <div className="auth-modal">
            <h2>{authScreen==="signup" ? "Create Account" : "Welcome Back"}</h2>
            <p>{authScreen==="signup" ? "Start your fitness journey today — free forever." : "Log in to access your personalised plans."}</p>
            {authError && <div className="auth-error">{authError}</div>}
            {authScreen==="signup" && (
              <div className="auth-input-group">
                <div className="label">Full Name</div>
                <input className="input" placeholder="Your name" value={authName} onChange={e=>{setAuthName(e.target.value);setAuthError("");}} />
              </div>
            )}
            <div className="auth-input-group">
              <div className="label">Email Address</div>
              <input className="input" type="email" placeholder="you@example.com" value={authEmail} onChange={e=>{setAuthEmail(e.target.value);setAuthError("");}} />
            </div>
            <div className="auth-input-group">
              <div className="label">Password</div>
              <input className="input" type="password" placeholder={authScreen==="signup"?"At least 6 characters":"Your password"} value={authPassword} onChange={e=>{setAuthPassword(e.target.value);setAuthError("");}}
                onKeyDown={e=>e.key==="Enter"&&(authScreen==="signup"?handleSignup():handleLogin())} />
            </div>
            <button className="btn btn-primary" style={{width:"100%",marginBottom:"12px",padding:"14px"}}
              onClick={authScreen==="signup"?handleSignup:handleLogin}>
              {authScreen==="signup" ? "Create Free Account →" : "Log In →"}
            </button>
            <div className="auth-divider">
              {authScreen==="signup" ? "Already have an account?" : "Don't have an account?"}
              <button style={{background:"none",border:"none",color:"var(--lime)",cursor:"pointer",fontSize:"13px",marginLeft:"6px",fontFamily:"var(--ff)"}}
                onClick={()=>{setAuthScreen(authScreen==="signup"?"login":"signup");setAuthError("");}}>
                {authScreen==="signup"?"Log in":"Sign up free"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── LANDING PAGE (not logged in) ── */}
      {!isLoggedIn && (
        <div className="auth-page">
          <nav className="nav">
            <div className="logo">Fit<span>Forge</span></div>
            <div style={{display:"flex",gap:"10px"}}>
              <button className="btn btn-ghost" style={{padding:"8px 18px",fontSize:"14px"}} onClick={()=>{setAuthScreen("login");setAuthError("");}}>Log In</button>
              <button className="btn btn-primary" style={{padding:"8px 18px",fontSize:"14px"}} onClick={()=>{setAuthScreen("signup");setAuthError("");}}>Sign Up Free</button>
            </div>
          </nav>

          <div className="landing-hero">
            <div className="landing-pill">🤖 AI-Powered Fitness</div>
            <h1 className="landing-h1">Your Personal Trainer<br/>& Nutritionist — <span>Powered by AI</span></h1>
            <p className="landing-sub">Get personalised workout plans, tailored diet programs, supplement guidance, and real progress tracking. Built around your body, your sports, and your goals.</p>
            <div className="landing-btns">
              <button className="btn btn-primary" style={{fontSize:"1rem",padding:"14px 32px"}} onClick={()=>{setAuthScreen("signup");setAuthError("");}}>Get Started Free →</button>
              <button className="btn btn-ghost" style={{fontSize:"1rem",padding:"14px 32px"}} onClick={()=>{setAuthScreen("login");setAuthError("");}}>Log In</button>
            </div>

            <div className="features-strip">
              {[
                {icon:"🏋️",title:"AI Workout Plans",desc:"Personalised gym programs that adapt to your sport schedule and fitness level."},
                {icon:"🥗",title:"Smart Diet Plans",desc:"Calorie and macro targets calculated from your body stats and adjusted for sport days."},
                {icon:"💊",title:"Supplement Guide",desc:"Evidence-based supplement recommendations tailored to your specific goal."},
                {icon:"📈",title:"Progress Tracking",desc:"Log weight, track streaks, and visualise your improvement over time."},
                {icon:"🏅",title:"Sport-Aware Planning",desc:"Add your sports and training days — the AI plans around them automatically."},
                {icon:"⚡",title:"Premium Analytics",desc:"Unlock body fat estimation, fitness score, weekly goals, and advanced programming."},
              ].map(f=>(
                <div key={f.title} className="feature-tile">
                  <div className="feature-tile-icon">{f.icon}</div>
                  <div className="feature-tile-title">{f.title}</div>
                  <div className="feature-tile-desc">{f.desc}</div>
                </div>
              ))}
            </div>

            <div style={{fontFamily:"var(--fh)",fontSize:"1.4rem",fontWeight:800,marginBottom:"1.5rem",textAlign:"center"}}>Simple, Transparent Pricing</div>
            <div className="pricing-strip">
              <div className="pricing-card">
                <span className="free-badge" style={{marginBottom:"12px",display:"inline-block"}}>FREE</span>
                <div className="pricing-price">$0</div>
                <div className="pricing-period">forever</div>
                {["3-day workout plans","Basic meal plan","Weight logging","Workout streak tracker","Supplement guide"].map(f=>(
                  <div key={f} style={{fontSize:"13px",padding:"6px 0",borderBottom:"1px solid var(--border)",textAlign:"left",display:"flex",gap:"8px"}}>
                    <span style={{color:"var(--lime)"}}>✓</span>{f}
                  </div>
                ))}
                <button className="btn btn-ghost" style={{width:"100%",marginTop:"1rem"}} onClick={()=>{setAuthScreen("signup");setAuthError("");}}>Get Started</button>
              </div>
              <div className="pricing-card highlight">
                <span className="premium-badge" style={{marginBottom:"12px",display:"inline-block"}}>⚡ PREMIUM</span>
                <div className="pricing-price" style={{color:"var(--lime)"}}>$9.99</div>
                <div className="pricing-period">per month</div>
                {["5–6 day workout plans","Periodization & overload","Full meal prep guides","Shopping lists","Body fat estimation","Advanced analytics","Weekly AI check-ins"].map(f=>(
                  <div key={f} style={{fontSize:"13px",padding:"6px 0",borderBottom:"1px solid rgba(200,241,53,0.15)",textAlign:"left",display:"flex",gap:"8px"}}>
                    <span style={{color:"var(--lime)"}}>✓</span>{f}
                  </div>
                ))}
                <button className="btn btn-primary" style={{width:"100%",marginTop:"1rem"}} onClick={()=>{setAuthScreen("signup");setAuthError("");}}>Start Free Trial</button>
              </div>
            </div>

            <p style={{color:"var(--muted)",fontSize:"13px",marginTop:"-1rem",marginBottom:"3rem"}}>No credit card required · Cancel anytime</p>
          </div>

          <div className="landing-footer">
            FitForge AI · Powered by Claude · © 2025 · <span style={{color:"var(--lime)"}}>Built for athletes</span>
          </div>
        </div>
      )}

      {/* ── MAIN APP (logged in) ── */}
      {isLoggedIn && <div className="app">
        <nav className="nav">
          <div className="logo">Fit<span>Forge</span></div>
          <div className="nav-tabs">
            {["dashboard","workout","diet","supplements","progress","upgrade","settings"].map(t => (
              <button key={t} className={`nav-tab${tab===t?" active":""}`} onClick={() => setTab(t)}>
                {t.charAt(0).toUpperCase()+t.slice(1)}
              </button>
            ))}
          </div>
          <div style={{display:"flex",alignItems:"center",gap:"10px"}}>
            {isPremium ? <span className="premium-badge">⚡ PREMIUM</span> : <span className="free-badge">FREE</span>}
            <button className="btn btn-ghost" style={{fontSize:"12px",padding:"6px 14px"}} onClick={handleLogout}>Log Out</button>
          </div>
        </nav>

        {tab === "dashboard" && (
          <div className="page">
            <div className="hero">
              <h1>Your AI <span>Fitness</span><br/>Command Center</h1>
              <p>Personalised workouts and nutrition plans powered by AI</p>
            </div>

            <div className="grid-2" style={{marginBottom:"1.5rem"}}>
              <div className="card">
                <h3>Your Profile</h3>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"10px",marginBottom:"12px"}}>
                  {[
                    ["Name","name","text","Your name"],
                    ["Age (yrs)","age","number","25"],
                    ["Weight (kg)","weight","number","70"],
                    ["Height (cm)","height","number","175"]
                  ].map(([label,key,type,ph]) => (
                    <div key={key}>
                      <div className="label">{label}</div>
                      <input className="input" type={type} placeholder={ph} value={user[key]} onChange={e => updateUser({[key]: e.target.value})} />
                    </div>
                  ))}
                </div>
                <div style={{marginBottom:"10px"}}>
                  <div className="label">Gender</div>
                  <select className="input" value={user.gender} onChange={e => updateUser({gender: e.target.value})}>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                </div>
                <div style={{marginBottom:"10px"}}>
                  <div className="label">Primary Goal</div>
                  <select className="input" value={user.goal} onChange={e => updateUser({goal: e.target.value})}>
                    <option value="lose_weight">Lose Weight</option>
                    <option value="build_muscle">Build Muscle</option>
                    <option value="maintain">Maintain & Tone</option>
                    <option value="endurance">Improve Endurance</option>
                  </select>
                </div>
                <div style={{marginBottom:"14px"}}>
                  <div className="label">Activity Level</div>
                  <select className="input" value={user.activityLevel} onChange={e => updateUser({activityLevel: e.target.value})}>
                    <option value="sedentary">Sedentary (desk job)</option>
                    <option value="light">Light (1-2x/week)</option>
                    <option value="moderate">Moderate (3-5x/week)</option>
                    <option value="active">Active (6-7x/week)</option>
                    <option value="very_active">Very Active (athlete)</option>
                  </select>
                </div>
                <button className="btn btn-primary" style={{width:"100%"}} onClick={saveProfile}>
                  {profileSaved ? "✓ Saved!" : "Save Profile"}
                </button>
              </div>

              <div className="card" style={{gridColumn:"1 / -1"}}>
                <h3>🏅 Sports & Training Schedule</h3>
                <p style={{color:"var(--muted)",fontSize:"13px",marginBottom:"1rem"}}>Add your sports and training days so the AI can plan around them.</p>

                {/* Existing sports */}
                {(user.sports||[]).length > 0 && (
                  <div style={{display:"flex",flexWrap:"wrap",gap:"8px",marginBottom:"1rem"}}>
                    {(user.sports||[]).map((s,i) => (
                      <div key={i} className="sport-tag">
                        <span>{s.name}</span>
                        <span style={{fontSize:"11px",opacity:0.7}}>({s.days.map(d=>d.slice(0,3)).join(", ")})</span>
                        <button onClick={() => { const updated=[...(user.sports||[])]; updated.splice(i,1); updateUser({sports:updated}); }}>×</button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add new sport form */}
                <div style={{background:"rgba(255,255,255,0.03)",border:"1px solid var(--border)",borderRadius:"12px",padding:"1rem"}}>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"10px",marginBottom:"10px"}}>
                    <div>
                      <div className="label">Sport / Activity Name</div>
                      <input className="input" placeholder="e.g. Water Polo, Soccer, Tennis" value={newSport.name} onChange={e=>setNewSport(s=>({...s,name:e.target.value}))} />
                    </div>
                    <div>
                      <div className="label">Intensity</div>
                      <select className="input" value={newSport.intensity} onChange={e=>setNewSport(s=>({...s,intensity:e.target.value}))}>
                        <option value="low">Low (yoga, golf, walking)</option>
                        <option value="medium">Medium (tennis, cycling)</option>
                        <option value="high">High (soccer, water polo, rugby)</option>
                      </select>
                    </div>
                  </div>
                  <div style={{marginBottom:"10px"}}>
                    <div className="label">Session Duration</div>
                    <select className="input" value={newSport.duration_min} onChange={e=>setNewSport(s=>({...s,duration_min:parseInt(e.target.value)}))}>
                      {[30,45,60,75,90,120].map(m=><option key={m} value={m}>{m} minutes</option>)}
                    </select>
                  </div>
                  <div style={{marginBottom:"12px"}}>
                    <div className="label">Training Days</div>
                    <div style={{display:"flex",gap:"6px",flexWrap:"wrap",marginTop:"6px"}}>
                      {DAYS.map(day => (
                        <button key={day} className={`day-dot${newSport.days.includes(day)?" active":""}`}
                          style={{width:"auto",padding:"5px 10px",borderRadius:"8px",fontSize:"12px"}}
                          onClick={() => setNewSport(s => ({
                            ...s,
                            days: s.days.includes(day) ? s.days.filter(d=>d!==day) : [...s.days, day]
                          }))}>
                          {day.slice(0,3)}
                        </button>
                      ))}
                    </div>
                  </div>
                  <button className="btn btn-primary" style={{fontSize:"13px",padding:"8px 18px"}}
                    disabled={!newSport.name || newSport.days.length===0}
                    onClick={() => {
                      updateUser({sports:[...(user.sports||[]),{...newSport}]});
                      setNewSport({name:"",days:[],intensity:"medium",duration_min:60});
                    }}>
                    + Add Sport
                  </button>
                </div>

                {/* Weekly schedule overview */}
                {(user.sports||[]).length > 0 && (
                  <div style={{marginTop:"1.5rem"}}>
                    <div className="label" style={{marginBottom:"10px"}}>Weekly Overview</div>
                    <div className="week-grid">
                      {DAYS.map(day => {
                        const daySports = (user.sports||[]).filter(s=>s.days.includes(day));
                        const isRestDay = daySports.length===0;
                        return (
                          <div key={day} className="week-cell">
                            <div className="week-cell-header">{day.slice(0,3).toUpperCase()}</div>
                            {daySports.map((s,i)=>(
                              <div key={i} className="week-event week-event-sport">{s.name}</div>
                            ))}
                            {isRestDay && <div className="week-event week-event-rest">Rest</div>}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div style={{display:"flex",flexDirection:"column",gap:"1rem"}}>
                <div className="card">
                  <h3>Body Stats</h3>
                  <div className="stat-row"><span className="label" style={{margin:0}}>BMI</span><span className="stat-val">{bmi || "—"} <span style={{fontSize:"12px",color:"var(--lime)"}}>{bmiCategory}</span></span></div>
                  <div className="stat-row"><span className="label" style={{margin:0}}>Daily Calories (TDEE)</span><span className="stat-val">{tdee ? `${tdee} kcal` : "—"}</span></div>
                  <div className="stat-row"><span className="label" style={{margin:0}}>Goal</span><span className="stat-val" style={{textTransform:"capitalize"}}>{user.goal.replace("_"," ")}</span></div>
                  <div className="stat-row"><span className="label" style={{margin:0}}>Activity</span><span className="stat-val" style={{textTransform:"capitalize"}}>{user.activityLevel.replace("_"," ")}</span></div>
                </div>

                <div className="card">
                  <h3>Workout Streak 🔥</h3>
                  <div style={{display:"flex",alignItems:"center",gap:"1rem"}}>
                    <div style={{textAlign:"center"}}>
                      <div className="streak-num">{streak}</div>
                      <div style={{fontSize:"12px",color:"var(--muted)"}}>day streak</div>
                    </div>
                    <div style={{flex:1}}>
                      <div style={{fontSize:"14px",marginBottom:"6px"}}>{user.workoutHistory?.length || 0} total workouts</div>
                      <button className="btn btn-ghost" style={{fontSize:"13px",padding:"8px 16px"}} onClick={logWorkout}>
                        + Log Today's Workout
                      </button>
                    </div>
                  </div>
                </div>

                <div className="card">
                  <h3>Quick Actions</h3>
                  <div style={{display:"flex",flexDirection:"column",gap:"8px"}}>
                    <button className="btn btn-primary" onClick={() => setTab("workout")}>🏋️ Generate Workout Plan</button>
                    <button className="btn btn-ghost" onClick={() => setTab("diet")}>🥗 Generate Diet Plan</button>
                    <button className="btn btn-ghost" onClick={() => setTab("progress")}>📈 Track Progress</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === "workout" && (
          <div className="page">
            <div className="section-title">AI <span>Workout</span> Plan</div>
            <div style={{display:"flex",gap:"12px",marginBottom:"1.5rem",flexWrap:"wrap",alignItems:"center"}}>
              <button className="btn btn-primary" onClick={generateWorkout} disabled={loading.workout || !user.weight}>
                {loading.workout ? "Generating..." : "⚡ Generate My Plan"}
              </button>
              {workoutPlan && !workoutPlan.error && (
                <button className="btn btn-ghost" onClick={logWorkout}>✓ Mark Workout Done</button>
              )}
              <span style={{color:"var(--muted)",fontSize:"13px"}}>
                {isPremium ? "✨ Premium: Periodization + progressive overload included" : "Upgrade for advanced programming"}
              </span>
            </div>

            {loading.workout && (
              <div className="ai-thinking">
                <div className="loading"><div className="dot"/><div className="dot"/><div className="dot"/><span>AI is designing your personalised program...</span></div>
              </div>
            )}

            {workoutPlan && !workoutPlan.error && (
              <>
                <div className="card" style={{marginBottom:"1rem"}}>
                  <div style={{display:"flex",justifyContent:"space-between",flexWrap:"wrap",gap:"8px"}}>
                    <div>
                      <div className="label">Program Summary</div>
                      <p style={{fontSize:"15px"}}>{workoutPlan.summary}</p>
                    </div>
                    <div style={{display:"flex",gap:"16px"}}>
                      <div style={{textAlign:"center"}}>
                        <div style={{fontSize:"2rem",fontFamily:"var(--fh)",fontWeight:800,color:"var(--lime)"}}>{workoutPlan.days_per_week}</div>
                        <div style={{fontSize:"12px",color:"var(--muted)"}}>days/week</div>
                      </div>
                      <div style={{textAlign:"center"}}>
                        <div style={{fontSize:"2rem",fontFamily:"var(--fh)",fontWeight:800,color:"var(--lime)"}}>{workoutPlan.weeks}</div>
                        <div style={{fontSize:"12px",color:"var(--muted)"}}>weeks</div>
                      </div>
                    </div>
                  </div>
                  {workoutPlan.cardio_recommendation && (
                    <div className="insight-box" style={{marginTop:"12px"}}>
                      <span style={{fontSize:"12px",color:"var(--lime)",fontWeight:600}}>CARDIO: </span>
                      {workoutPlan.cardio_recommendation}
                    </div>
                  )}
                  {workoutPlan.sport_notes && (
                    <div className="insight-box" style={{marginTop:"8px",borderLeftColor:"#64C8FF"}}>
                      <span style={{fontSize:"12px",color:"#64C8FF",fontWeight:600}}>🏅 SPORT INTEGRATION: </span>
                      {workoutPlan.sport_notes}
                    </div>
                  )}
                </div>

                {(workoutPlan.workouts || []).map((w, i) => (
                  <div key={i} className="workout-block">
                    <h4>{w.day} — {w.focus}</h4>
                    <div style={{fontSize:"12px",color:"var(--muted)",marginBottom:"8px"}}>~{w.duration_min} min</div>
                    {(w.exercises || []).map((ex, j) => (
                      <div key={j} className="exercise-item">
                        <div>
                          <div>{ex.name}</div>
                          {ex.notes && <div style={{fontSize:"12px",color:"var(--muted)"}}>{ex.notes}</div>}
                        </div>
                        <div style={{display:"flex",gap:"6px",alignItems:"center"}}>
                          <span className="exercise-sets">{ex.sets}×{ex.reps}</span>
                          <span style={{fontSize:"11px",color:"var(--muted)"}}>{ex.rest_sec}s rest</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}

                {isPremium && workoutPlan.periodization && (
                  <div className="premium-section" style={{marginTop:"1rem"}}>
                    <div style={{fontSize:"12px",color:"var(--lime)",fontWeight:700,marginBottom:"8px"}}>⚡ PREMIUM INSIGHTS</div>
                    <div className="insight-box"><strong>Periodization:</strong> {workoutPlan.periodization}</div>
                    <div className="insight-box"><strong>Progressive Overload:</strong> {workoutPlan.progressive_overload}</div>
                    {(workoutPlan.advanced_tips || []).map((tip, i) => (
                      <div key={i} className="insight-box">💡 {tip}</div>
                    ))}
                  </div>
                )}

                {!isPremium && (
                  <div className="lock-banner" style={{marginTop:"1rem"}}>
                    <h4>🔒 Unlock Advanced Programming</h4>
                    <p>Get periodization plans, progressive overload scheduling, injury prevention protocols, and tempo prescriptions.</p>
                    <button className="btn btn-primary" onClick={() => setTab("upgrade")}>Upgrade to Premium →</button>
                  </div>
                )}
              </>
            )}

            {workoutPlan?.error && <div style={{color:"#ff6464",padding:"1rem"}}>{workoutPlan.error}</div>}
            {!workoutPlan && !loading.workout && (
              <div className="card" style={{textAlign:"center",padding:"3rem"}}>
                <div style={{fontSize:"3rem",marginBottom:"1rem"}}>🏋️</div>
                <p style={{color:"var(--muted)"}}>Fill in your profile and click "Generate My Plan" to get a personalised workout program</p>
              </div>
            )}
          </div>
        )}

        {tab === "diet" && (
          <div className="page">
            <div className="section-title">AI <span>Diet</span> Plan</div>
            <div style={{display:"flex",gap:"12px",marginBottom:"1.5rem",flexWrap:"wrap",alignItems:"center"}}>
              <button className="btn btn-primary" onClick={generateDiet} disabled={loading.diet || !user.weight}>
                {loading.diet ? "Generating..." : "🥗 Generate My Diet Plan"}
              </button>
              <span style={{color:"var(--muted)",fontSize:"13px"}}>
                {isPremium ? "✨ Premium: Meal prep + shopping list included" : "Upgrade for full meal prep guide"}
              </span>
            </div>

            {loading.diet && (
              <div className="ai-thinking">
                <div className="loading"><div className="dot"/><div className="dot"/><div className="dot"/><span>AI is calculating your optimal nutrition plan...</span></div>
              </div>
            )}

            {dietPlan && !dietPlan.error && (
              <>
                <div className="tab-pills">
                  {["plan","macros","tips",isPremium&&"meal_prep",isPremium&&"shopping"].filter(Boolean).map(t => (
                    <button key={t} className={`tab-pill${dietTab===t?" active":""}`} onClick={() => setDietTab(t)}>
                      {t === "meal_prep" ? "Meal Prep" : t === "shopping" ? "Shopping List" : t.charAt(0).toUpperCase()+t.slice(1)}
                    </button>
                  ))}
                </div>

                {dietTab === "plan" && (
                  <>
                    <div className="card" style={{marginBottom:"1rem"}}>
                      <div style={{display:"flex",gap:"2rem",flexWrap:"wrap"}}>
                        {[["Daily Calories",`${dietPlan.daily_calories} kcal`],["Protein",`${dietPlan.macro_split?.protein_g}g`],["Carbs",`${dietPlan.macro_split?.carbs_g}g`],["Fats",`${dietPlan.macro_split?.fat_g}g`],["Hydration",`${(dietPlan.hydration_ml/1000).toFixed(1)}L`]].map(([l,v]) => (
                          <div key={l} style={{textAlign:"center"}}>
                            <div style={{fontSize:"1.5rem",fontFamily:"var(--fh)",fontWeight:800,color:"var(--lime)"}}>{v}</div>
                            <div style={{fontSize:"12px",color:"var(--muted)"}}>{l}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                    {(dietPlan.meals || []).map((meal, i) => (
                      <div key={i} className="meal-card">
                        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                          <div>
                            <div className="meal-title">{meal.name}</div>
                            <div style={{fontSize:"12px",color:"var(--muted)"}}>{meal.time}</div>
                          </div>
                          <div style={{fontSize:"1.2rem",fontFamily:"var(--fh)",fontWeight:700,color:"var(--lime)"}}>{meal.total_calories} kcal</div>
                        </div>
                        <div style={{marginTop:"8px"}}>
                          {(meal.foods || []).map((f, j) => (
                            <div key={j} style={{display:"flex",justifyContent:"space-between",fontSize:"14px",padding:"4px 0",borderBottom:"1px solid rgba(255,255,255,0.04)"}}>
                              <span>{f.item}</span>
                              <span style={{color:"var(--muted)"}}>{f.amount} · {f.calories} kcal</span>
                            </div>
                          ))}
                        </div>
                        <div className="meal-macros">
                          <span className="macro-pill macro-p">P: {meal.protein_g}g</span>
                          <span className="macro-pill macro-c">C: {meal.carbs_g}g</span>
                          <span className="macro-pill macro-f">F: {meal.fat_g}g</span>
                        </div>
                      </div>
                    ))}
                  </>
                )}

                {dietTab === "macros" && (
                  <div className="card">
                    <h3>Macro Breakdown</h3>
                    {[["Protein",dietPlan.macro_split?.protein_g,"var(--lime)",`${Math.round((dietPlan.macro_split?.protein_g*4/dietPlan.daily_calories)*100)}%`],
                      ["Carbohydrates",dietPlan.macro_split?.carbs_g,"#FFC864",`${Math.round((dietPlan.macro_split?.carbs_g*4/dietPlan.daily_calories)*100)}%`],
                      ["Fats",dietPlan.macro_split?.fat_g,"#FF6464",`${Math.round((dietPlan.macro_split?.fat_g*9/dietPlan.daily_calories)*100)}%`]
                    ].map(([name, val, color, pct]) => (
                      <div key={name} style={{marginBottom:"1rem"}}>
                        <div style={{display:"flex",justifyContent:"space-between",marginBottom:"6px"}}>
                          <span>{name}</span>
                          <span style={{color:color,fontWeight:500}}>{val}g · {pct}</span>
                        </div>
                        <div className="progress-bar">
                          <div className="progress-fill" style={{width:pct,background:color}}/>
                        </div>
                      </div>
                    ))}
                    {isPremium && dietPlan.micronutrients && (
                      <div style={{marginTop:"1.5rem"}}>
                        <div className="label">Key Micronutrients</div>
                        {(dietPlan.micronutrients||[]).map((m,i) => <div key={i} className="insight-box">{m}</div>)}
                      </div>
                    )}
                  </div>
                )}

                {dietTab === "tips" && (
                  <div className="card">
                    <h3>Nutrition Tips</h3>
                    {(dietPlan.diet_tips||[]).map((t,i) => <div key={i} className="insight-box">💡 {t}</div>)}
                  </div>
                )}

                {dietTab === "meal_prep" && isPremium && (
                  <div className="premium-section">
                    <div style={{fontSize:"12px",color:"var(--lime)",fontWeight:700,marginBottom:"8px"}}>⚡ PREMIUM — MEAL PREP GUIDE</div>
                    <p style={{lineHeight:1.7}}>{dietPlan.meal_prep}</p>
                  </div>
                )}

                {dietTab === "shopping" && isPremium && dietPlan.shopping_list && (
                  <div className="premium-section">
                    <div style={{fontSize:"12px",color:"var(--lime)",fontWeight:700,marginBottom:"1rem"}}>⚡ PREMIUM — SHOPPING LIST</div>
                    <div className="grid-2">
                      {Object.entries(dietPlan.shopping_list).map(([cat, items]) => (
                        <div key={cat} className="card">
                          <div className="label">{cat}</div>
                          {(items||[]).map((item,i) => (
                            <div key={i} style={{display:"flex",alignItems:"center",gap:"8px",padding:"6px 0",borderBottom:"1px solid var(--border)",fontSize:"14px"}}>
                              <span style={{color:"var(--lime)"}}>□</span>{item}
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {!isPremium && (
                  <div className="lock-banner" style={{marginTop:"1rem"}}>
                    <h4>🔒 Unlock Full Nutrition Suite</h4>
                    <p>Get meal prep guides, weekly shopping lists, micronutrient tracking, and calorie cycling plans.</p>
                    <button className="btn btn-primary" onClick={() => setTab("upgrade")}>Upgrade to Premium →</button>
                  </div>
                )}
              </>
            )}

            {dietPlan?.error && <div style={{color:"#ff6464",padding:"1rem"}}>{dietPlan.error}</div>}
            {!dietPlan && !loading.diet && (
              <div className="card" style={{textAlign:"center",padding:"3rem"}}>
                <div style={{fontSize:"3rem",marginBottom:"1rem"}}>🥗</div>
                <p style={{color:"var(--muted)"}}>Fill in your profile and click "Generate My Diet Plan" for a personalised nutrition program</p>
              </div>
            )}
          </div>
        )}

        {tab === "progress" && (
          <div className="page">
            <div className="section-title">Track Your <span>Progress</span></div>
            <div className="grid-2" style={{marginBottom:"1.5rem"}}>
              <div className="card">
                <h3>Log Weight</h3>
                <div style={{display:"flex",gap:"8px"}}>
                  <input className="input" type="number" placeholder="e.g. 73.5" value={weightInput} onChange={e => setWeightInput(e.target.value)} style={{flex:1}} />
                  <button className="btn btn-primary" onClick={logWeight}>Log</button>
                </div>
                <div style={{marginTop:"12px",fontSize:"13px",color:"var(--muted)"}}>
                  {user.progressLog?.length || 0} entries logged
                </div>
              </div>
              <div className="card">
                <h3>Stats Overview</h3>
                {user.progressLog?.length > 1 ? (() => {
                  const logs = user.progressLog;
                  const diff = (logs[logs.length-1].weight - logs[0].weight).toFixed(1);
                  return (
                    <>
                      <div className="stat-row"><span style={{color:"var(--muted)",fontSize:"14px"}}>Starting Weight</span><span>{logs[0].weight} kg</span></div>
                      <div className="stat-row"><span style={{color:"var(--muted)",fontSize:"14px"}}>Current Weight</span><span>{logs[logs.length-1].weight} kg</span></div>
                      <div className="stat-row"><span style={{color:"var(--muted)",fontSize:"14px"}}>Total Change</span>
                        <span style={{color:diff<0?"var(--lime)":"#FF6464",fontWeight:600}}>{diff>0?"+":""}{diff} kg</span>
                      </div>
                    </>
                  );
                })() : <p style={{color:"var(--muted)",fontSize:"14px"}}>Log at least 2 weights to see trends</p>}
              </div>
            </div>

            {weightData.length > 0 && (
              <div className="card" style={{marginBottom:"1.5rem"}}>
                <h3>Weight Trend</h3>
                {weightData.length === 1 ? (
                  <p style={{color:"var(--muted)",fontSize:"14px"}}>Log at least 2 entries to see a trend chart.</p>
                ) : (() => {
                  const range = maxW - minW;
                  const chartH = 120;
                  const pad = 10;
                  return (
                    <div style={{overflowX:"auto"}}>
                      <div style={{minWidth: weightData.length * 44, paddingTop:"1.5rem", paddingBottom:"1rem"}}>
                        <div style={{display:"flex", alignItems:"flex-end", height: chartH + "px", gap:"6px", position:"relative", borderBottom:"1px solid var(--border)"}}>
                          {weightData.map((d, i) => {
                            const barH = range === 0 ? chartH / 2 : Math.max(pad, ((d.weight - minW) / range) * (chartH - pad * 2) + pad);
                            const isLow = i > 0 && d.weight < weightData[i-1].weight;
                            return (
                              <div key={i} style={{flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:"4px", position:"relative"}}>
                                <div style={{fontSize:"11px", color:"var(--lime)", fontWeight:600, position:"absolute", top: -(chartH - barH) - 20 + "px"}}>{d.weight}</div>
                                <div style={{
                                  width:"100%", height: barH + "px", borderRadius:"4px 4px 0 0",
                                  background: isLow ? "rgba(200,241,53,0.6)" : "rgba(200,241,53,0.25)",
                                  transition:"all 0.4s ease", cursor:"default"
                                }} title={`${d.weight}kg on ${d.date}`}/>
                              </div>
                            );
                          })}
                        </div>
                        <div style={{display:"flex", gap:"6px", marginTop:"6px"}}>
                          {weightData.map((d,i) => (
                            <div key={i} style={{flex:1, textAlign:"center", fontSize:"10px", color:"var(--muted)"}}>{d.date.split("/").slice(0,2).join("/")}</div>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            <div className="card" style={{marginBottom:"1rem"}}>
              <h3>Workout History</h3>
              {(user.workoutHistory||[]).slice(-10).reverse().map((w,i) => (
                <div key={i} className="log-entry">
                  <span>🏋️ Workout completed</span>
                  <span className="log-date">{w.date}</span>
                </div>
              ))}
              {!user.workoutHistory?.length && <p style={{color:"var(--muted)",fontSize:"14px"}}>No workouts logged yet — complete sessions from the Workout tab</p>}
            </div>

            {!isPremium && (
              <div className="lock-banner">
                <h4>🔒 Premium Progress Analytics</h4>
                <p>Unlock body measurements tracker, progress photos, body fat estimation, strength progression graphs, and weekly AI check-ins.</p>
                <button className="btn btn-primary" onClick={() => setTab("upgrade")}>Upgrade to Premium →</button>
              </div>
            )}

            {isPremium && (() => {
              // Body fat estimate using US Navy-style BMI correlation
              const bfPct = bmi ? (() => {
                const b = parseFloat(bmi);
                const age = parseInt(user.age) || 25;
                if (user.gender === "male") return Math.max(2, (1.20 * b + 0.23 * age - 16.2)).toFixed(1);
                return Math.max(8, (1.20 * b + 0.23 * age - 5.4)).toFixed(1);
              })() : null;

              // Fitness score: based on streak + total workouts + consistency
              const totalW = (user.workoutHistory||[]).length;
              const streakScore = Math.min(30, streak * 3);
              const volumeScore = Math.min(40, totalW * 2);
              const consistencyScore = Math.min(30, totalW > 0 ? Math.round((streak / Math.max(1, totalW)) * 30) : 0);
              const fitnessScore = Math.min(100, streakScore + volumeScore + consistencyScore);

              // Weekly goal: count workouts logged in the current week (Mon–Sun)
              const now = new Date();
              const dayOfWeek = now.getDay(); // 0=Sun
              const monday = new Date(now);
              monday.setDate(now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
              monday.setHours(0,0,0,0);
              const weeklyDone = (user.workoutHistory||[]).filter(w => {
                const d = new Date(w.timestamp || w.date);
                return d >= monday;
              }).length;
              const weeklyTarget = workoutPlan ? (workoutPlan.days_per_week || (isPremium ? 5 : 3)) : (isPremium ? 5 : 3);
              const weeklyOnTrack = weeklyDone >= weeklyTarget;
              const weeklyLabel = weeklyDone >= weeklyTarget ? "On Track 🎯" : weeklyDone === 0 ? "Not Started" : "In Progress 💪";

              return (
                <div className="premium-section">
                  <div style={{fontSize:"12px",color:"var(--lime)",fontWeight:700,marginBottom:"1rem"}}>⚡ PREMIUM ANALYTICS</div>
                  <div className="grid-3">
                    <div style={{textAlign:"center",padding:"1rem",background:"rgba(200,241,53,0.05)",borderRadius:"12px"}}>
                      <div style={{fontSize:"1.3rem",fontFamily:"var(--fh)",fontWeight:800,color:"var(--lime)"}}>{bfPct ? `~${bfPct}%` : "—"}</div>
                      <div style={{fontSize:"13px",fontWeight:500,margin:"4px 0"}}>Body Fat Est.</div>
                      <div style={{fontSize:"12px",color:"var(--muted)"}}>Estimated from BMI & age</div>
                    </div>
                    <div style={{textAlign:"center",padding:"1rem",background:"rgba(200,241,53,0.05)",borderRadius:"12px"}}>
                      <div style={{fontSize:"1.3rem",fontFamily:"var(--fh)",fontWeight:800,color:"var(--lime)"}}>{fitnessScore}/100</div>
                      <div style={{fontSize:"13px",fontWeight:500,margin:"4px 0"}}>Fitness Score</div>
                      <div style={{fontSize:"12px",color:"var(--muted)"}}>Streak + volume + consistency</div>
                      <div style={{marginTop:"8px",height:"4px",background:"rgba(255,255,255,0.08)",borderRadius:"2px"}}>
                        <div style={{height:"100%",width:`${fitnessScore}%`,background:"var(--lime)",borderRadius:"2px",transition:"width 0.6s"}}/>
                      </div>
                    </div>
                    <div style={{textAlign:"center",padding:"1rem",background:"rgba(200,241,53,0.05)",borderRadius:"12px"}}>
                      <div style={{fontSize:"1.3rem",fontFamily:"var(--fh)",fontWeight:800,color:weeklyOnTrack?"var(--lime)":"#FFC864"}}>{weeklyDone}/{weeklyTarget}</div>
                      <div style={{fontSize:"13px",fontWeight:500,margin:"4px 0"}}>This Week</div>
                      <div style={{fontSize:"12px",color:"var(--muted)"}}>{weeklyLabel}</div>
                      <div style={{marginTop:"8px",display:"flex",gap:"4px",justifyContent:"center"}}>
                        {Array.from({length:weeklyTarget}).map((_,i)=>(
                          <div key={i} style={{width:"10px",height:"10px",borderRadius:"50%",background: i < weeklyDone ? "var(--lime)" : "rgba(255,255,255,0.1)"}}/>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {tab === "upgrade" && (
          <div className="page">
            <div className="section-title">Upgrade to <span>Premium</span></div>
            <div className="grid-2" style={{marginBottom:"2rem"}}>
              <div className="card price-card" style={{border:"1px solid var(--border)"}}>
                <div style={{marginBottom:"1rem"}}>
                  <span className="free-badge">FREE</span>
                </div>
                <div className="price-amount">$0</div>
                <div style={{color:"var(--muted)",marginBottom:"1.5rem"}}>forever</div>
                <div>
                  {[["3-day workout plans","✓"],["Basic meal plan","✓"],["Weight logging","✓"],["Workout streak","✓"],["Advanced programming","✗"],["Meal prep guides","✗"],["Shopping lists","✗"],["Progress analytics","✗"],["AI check-ins","✗"]].map(([f,s])=>(
                    <div key={f} className="feature-row">
                      <span className={s==="✓"?"check":"x-mark"}>{s}</span>
                      <span style={{color:s==="✓"?"#fff":"var(--muted)"}}>{f}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="card price-card" style={{border:"2px solid var(--lime)",background:"rgba(200,241,53,0.04)"}}>
                <div style={{marginBottom:"1rem"}}>
                  <span className="premium-badge">⚡ PREMIUM</span>
                </div>
                <div className="price-amount" style={{color:"var(--lime)"}}>$9.99</div>
                <div style={{color:"var(--muted)",marginBottom:"1.5rem"}}>per month</div>
                <div>
                  {[["Everything in Free","✓"],["5–6 day workout plans","✓"],["Periodization & overload","✓"],["Full meal prep guides","✓"],["Weekly shopping lists","✓"],["Micronutrient tracking","✓"],["Body fat estimation","✓"],["Advanced analytics","✓"],["Weekly AI check-ins","✓"]].map(([f,s])=>(
                    <div key={f} className="feature-row">
                      <span className="check">✓</span>
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
                <button className="btn btn-primary" style={{width:"100%",marginTop:"1.5rem",fontSize:"16px",padding:"14px"}}
                  onClick={() => { updateUser({plan: PLANS.PREMIUM}); alert("🎉 Premium activated! Enjoy all features."); }}>
                  {isPremium ? "✓ Already Premium" : "Upgrade Now →"}
                </button>
                {isPremium && (
                  <button className="btn btn-ghost" style={{width:"100%",marginTop:"8px",fontSize:"13px"}}
                    onClick={() => updateUser({plan: PLANS.FREE})}>
                    Downgrade to Free
                  </button>
                )}
              </div>
            </div>

            <div className="card">
              <h3>Why Premium Members See Better Results</h3>
              <div className="grid-3" style={{marginTop:"1rem"}}>
                {[["📈","3x Faster Results","Periodized training adapts as you progress, not just generic plans"],["🧠","Smarter Nutrition","Meal prep guides and shopping lists remove all friction from eating well"],["📊","Full Visibility","Track body fat, strength trends, and get weekly AI-powered check-ins"]].map(([icon,title,desc])=>(
                  <div key={title} style={{textAlign:"center",padding:"1rem"}}>
                    <div style={{fontSize:"2rem",marginBottom:"8px"}}>{icon}</div>
                    <div style={{fontFamily:"var(--fh)",fontWeight:700,marginBottom:"6px"}}>{title}</div>
                    <div style={{fontSize:"13px",color:"var(--muted)",lineHeight:1.6}}>{desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === "supplements" && (
          <div className="page">
            <div className="section-title">Supplement <span>Guide</span></div>
            <p style={{color:"var(--muted)",marginBottom:"1.5rem",fontSize:"14px"}}>
              Evidence-based recommendations tailored to your goal: <strong style={{color:"#fff"}}>{user.goal.replace("_"," ")}</strong>. Always consult a healthcare professional before starting new supplements.
            </p>

            {(() => {
              const goal = user.goal;
              const suppsByGoal = {
                build_muscle: [
                  { name:"Creatine Monohydrate", tier:"essential", dose:"3–5g daily", timing:"Any time — consistency matters more than timing", why:"The most researched supplement in existence. Creatine increases phosphocreatine stores in muscles, directly boosting strength output and power during heavy lifts. Expect +5–10% on compound lifts within 4–6 weeks.", icon:"💪" },
                  { name:"Whey Protein", tier:"essential", dose:"20–40g post-workout or between meals", timing:"Within 1–2 hrs post-training", why:"Fast-digesting complete protein that delivers all essential amino acids. Use it to hit your daily protein target (1.6–2.2g per kg bodyweight) when whole food isn't convenient.", icon:"🥛" },
                  { name:"Caffeine", tier:"recommended", dose:"3–6mg per kg bodyweight", timing:"30–45 mins pre-workout", why:"Proven to increase strength, power output, and training volume. Also reduces perceived effort so sessions feel easier. Don't take within 6 hrs of sleep.", icon:"☕" },
                  { name:"Beta-Alanine", tier:"recommended", dose:"3.2–6.4g daily (split doses)", timing:"Pre-workout or split throughout day", why:"Buffers lactic acid in muscles, delaying fatigue during high-rep sets (8–15 reps). Causes a harmless tingling sensation. Most useful for hypertrophy-focused training.", icon:"⚡" },
                  { name:"Vitamin D3 + K2", tier:"recommended", dose:"2000–4000 IU D3 + 100mcg K2 daily", timing:"With a meal containing fat", why:"Low vitamin D is linked to reduced testosterone and impaired muscle protein synthesis. K2 ensures calcium is directed to bones, not arteries.", icon:"☀️" },
                  { name:"ZMA (Zinc, Magnesium, B6)", tier:"optional", dose:"As per label — typically before bed", timing:"30–60 mins before sleep, on empty stomach", why:"Hard training depletes zinc and magnesium. ZMA may improve sleep quality and natural testosterone levels in deficient individuals.", icon:"😴" },
                ],
                lose_weight: [
                  { name:"Protein Powder", tier:"essential", dose:"20–30g to fill gaps", timing:"Between meals or post-workout", why:"High protein intake (1.8–2.4g/kg) is the single biggest factor in preserving muscle while in a calorie deficit. It also dramatically increases satiety so you naturally eat less.", icon:"🥛" },
                  { name:"Caffeine", tier:"essential", dose:"100–300mg", timing:"Pre-workout or morning", why:"Boosts metabolic rate by 3–11% and significantly improves fat oxidation during cardio. Also blunts appetite and improves exercise performance in a deficit.", icon:"☕" },
                  { name:"Creatine Monohydrate", tier:"recommended", dose:"3–5g daily", timing:"Any time daily", why:"Often overlooked for fat loss. Creatine preserves muscle mass during a cut, keeps workouts intense, and has zero calories. Essential if you're doing any resistance training.", icon:"💪" },
                  { name:"Omega-3 (Fish Oil)", tier:"recommended", dose:"2–3g EPA+DHA daily", timing:"With meals", why:"Reduces inflammation from training, supports joint health, and may improve insulin sensitivity — all important during a calorie deficit.", icon:"🐟" },
                  { name:"Vitamin D3", tier:"recommended", dose:"2000–4000 IU daily", timing:"Morning with food", why:"Deficiency is linked to increased fat storage and impaired metabolic function. Many people training indoors are deficient.", icon:"☀️" },
                  { name:"Psyllium Husk / Fibre", tier:"optional", dose:"5–10g before meals", timing:"Before main meals with water", why:"Soluble fibre that expands in the stomach, increasing fullness. Effective for reducing total calorie intake without hunger.", icon:"🌾" },
                ],
                maintain: [
                  { name:"Creatine Monohydrate", tier:"essential", dose:"3–5g daily", timing:"Any time daily", why:"Even in maintenance, creatine supports strength and performance so your workouts stay productive and you keep the muscle you've built.", icon:"💪" },
                  { name:"Omega-3 (Fish Oil)", tier:"essential", dose:"2–3g EPA+DHA daily", timing:"With meals", why:"Supports heart health, reduces inflammation, improves joint comfort, and has strong long-term health benefits at maintenance.", icon:"🐟" },
                  { name:"Vitamin D3 + K2", tier:"recommended", dose:"2000–4000 IU D3 + 100mcg K2", timing:"With a fatty meal", why:"Important for hormonal health, immune function, and bone density year-round — not just when bulking or cutting.", icon:"☀️" },
                  { name:"Magnesium Glycinate", tier:"recommended", dose:"200–400mg", timing:"Before bed", why:"Most people are deficient. Improves sleep quality, reduces muscle cramps, and supports hundreds of enzymatic processes including protein synthesis.", icon:"😴" },
                  { name:"Caffeine", tier:"optional", dose:"100–200mg as needed", timing:"Pre-workout", why:"Maintains workout intensity and focus during maintenance phases when motivation can dip.", icon:"☕" },
                ],
                endurance: [
                  { name:"Caffeine", tier:"essential", dose:"3–6mg per kg bodyweight", timing:"45–60 mins before exercise", why:"The most effective legal ergogenic aid for endurance. Reduces perceived effort, delays fatigue, and improves time-trial performance by 2–4%.", icon:"☕" },
                  { name:"Creatine Monohydrate", tier:"essential", dose:"3–5g daily", timing:"Any time daily", why:"Contrary to the myth that it's only for powerlifters, creatine improves interval performance and sprint capacity within endurance events — crucial for finishing kicks.", icon:"💪" },
                  { name:"Electrolytes (Sodium, Potassium, Magnesium)", tier:"essential", dose:"Per label or to taste", timing:"During and after sessions over 60 mins", why:"Sweat depletes electrolytes, causing cramps, fatigue, and impaired performance. Essential for any session exceeding an hour.", icon:"⚡" },
                  { name:"Beta-Alanine", tier:"recommended", dose:"3.2–6.4g daily", timing:"Split throughout the day", why:"Increases muscle carnosine, buffering acid buildup during high-intensity intervals. Most effective for efforts lasting 1–4 minutes.", icon:"🏃" },
                  { name:"Iron + Vitamin C", tier:"recommended", dose:"As directed by a doctor", timing:"Morning away from coffee/tea", why:"Endurance athletes — especially women — are at high risk of iron deficiency, which tanks VO2 max and endurance capacity. Test levels first.", icon:"🩸" },
                  { name:"Omega-3 (Fish Oil)", tier:"optional", dose:"2–3g EPA+DHA", timing:"With meals", why:"Reduces exercise-induced inflammation and muscle soreness, improving recovery between hard training sessions.", icon:"🐟" },
                ],
              };
              const supps = suppsByGoal[goal] || suppsByGoal.build_muscle;
              const tierOrder = { essential: 0, recommended: 1, optional: 2 };
              return (
                <>
                  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:"1rem"}}>
                    {supps.sort((a,b) => tierOrder[a.tier]-tierOrder[b.tier]).map((s,i) => (
                      <div key={i} className="supp-card">
                        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                          <span style={{fontSize:"1.5rem"}}>{s.icon}</span>
                          <span className={`supp-tier tier-${s.tier}`}>{s.tier.toUpperCase()}</span>
                        </div>
                        <div className="supp-name">{s.name}</div>
                        <div className="supp-dose">📏 Dose: {s.dose}</div>
                        <div className="supp-dose">⏰ Timing: {s.timing}</div>
                        <div className="supp-why">{s.why}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{marginTop:"2rem",padding:"1rem 1.25rem",background:"rgba(255,200,80,0.05)",border:"1px solid rgba(255,200,80,0.2)",borderRadius:"12px",fontSize:"13px",color:"rgba(255,255,255,0.6)",lineHeight:1.7}}>
                    ⚠️ <strong style={{color:"rgba(255,200,80,0.9)"}}>Disclaimer:</strong> Supplement recommendations are for informational purposes only and are not medical advice. Consult a qualified healthcare professional before starting any new supplement, especially if you have a medical condition or take medication.
                  </div>
                </>
              );
            })()}
          </div>
        )}

        {tab === "settings" && (
          <div className="page">
            <div className="section-title">⚙️ <span>Settings</span></div>

            <div className="settings-section">
              <h3>Workout Log</h3>
              <p style={{color:"var(--muted)",fontSize:"14px",marginBottom:"1rem"}}>
                {user.workoutHistory?.length || 0} workouts logged. Remove any accidental entries below.
              </p>
              {(user.workoutHistory||[]).length === 0 && (
                <p style={{color:"var(--muted)",fontSize:"14px"}}>No workouts logged yet.</p>
              )}
              {[...(user.workoutHistory||[])].reverse().map((w, i) => {
                const realIndex = (user.workoutHistory.length - 1) - i;
                return (
                  <div key={i} className="log-entry-del">
                    <span>🏋️ Workout completed</span>
                    <span className="log-date" style={{flex:1,marginLeft:"12px"}}>{w.date}</span>
                    <button className="del-btn" onClick={() => {
                      const updated = [...user.workoutHistory];
                      updated.splice(realIndex, 1);
                      updateUser({ workoutHistory: updated });
                    }}>Remove</button>
                  </div>
                );
              })}
              {(user.workoutHistory||[]).length > 0 && (
                <button className="danger-btn" style={{marginTop:"1rem"}} onClick={() =>
                  setConfirmAction({ label:"Clear all workout history? This cannot be undone.", onConfirm:() => updateUser({ workoutHistory:[] }) })
                }>🗑 Clear All Workout History</button>
              )}
            </div>

            <div className="settings-section">
              <h3>🏅 Sports & Training Schedule</h3>
              <p style={{color:"var(--muted)",fontSize:"14px",marginBottom:"1rem"}}>
                Edit, remove or reset your sports and training days here.
              </p>

              {(user.sports||[]).length === 0 && (
                <p style={{color:"var(--muted)",fontSize:"14px",marginBottom:"1rem"}}>No sports added yet. Add them on the Dashboard tab.</p>
              )}

              {(user.sports||[]).map((s, i) => (
                <div key={i} style={{background:"rgba(255,255,255,0.03)",border:"1px solid var(--border)",borderRadius:"12px",padding:"1rem",marginBottom:"10px"}}>
                  {editSportIndex === i ? (
                    /* Edit mode */
                    <div>
                      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"10px",marginBottom:"10px"}}>
                        <div>
                          <div className="label">Sport Name</div>
                          <input className="input" value={editSport.name} onChange={e=>setEditSport(s=>({...s,name:e.target.value}))} />
                        </div>
                        <div>
                          <div className="label">Intensity</div>
                          <select className="input" value={editSport.intensity} onChange={e=>setEditSport(s=>({...s,intensity:e.target.value}))}>
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                          </select>
                        </div>
                      </div>
                      <div style={{marginBottom:"10px"}}>
                        <div className="label">Duration</div>
                        <select className="input" value={editSport.duration_min} onChange={e=>setEditSport(s=>({...s,duration_min:parseInt(e.target.value)}))}>
                          {[30,45,60,75,90,120].map(m=><option key={m} value={m}>{m} minutes</option>)}
                        </select>
                      </div>
                      <div style={{marginBottom:"12px"}}>
                        <div className="label">Training Days</div>
                        <div style={{display:"flex",gap:"6px",flexWrap:"wrap",marginTop:"6px"}}>
                          {DAYS.map(day => (
                            <button key={day}
                              style={{padding:"5px 10px",borderRadius:"8px",fontSize:"12px",cursor:"pointer",border:"1px solid",
                                background: editSport.days.includes(day) ? "var(--lime)" : "transparent",
                                color: editSport.days.includes(day) ? "#000" : "var(--muted)",
                                borderColor: editSport.days.includes(day) ? "var(--lime)" : "var(--border)"}}
                              onClick={() => setEditSport(s => ({
                                ...s,
                                days: s.days.includes(day) ? s.days.filter(d=>d!==day) : [...s.days, day]
                              }))}>
                              {day.slice(0,3)}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div style={{display:"flex",gap:"8px"}}>
                        <button className="btn btn-primary" style={{fontSize:"13px",padding:"8px 16px"}} onClick={() => {
                          const updated = [...(user.sports||[])];
                          updated[i] = {...editSport};
                          updateUser({sports: updated});
                          setEditSportIndex(null);
                          setEditSport(null);
                        }}>Save Changes</button>
                        <button className="btn btn-ghost" style={{fontSize:"13px",padding:"8px 16px"}} onClick={() => { setEditSportIndex(null); setEditSport(null); }}>Cancel</button>
                      </div>
                    </div>
                  ) : (
                    /* View mode */
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:"8px"}}>
                      <div>
                        <div style={{fontWeight:600,marginBottom:"4px"}}>{s.name}</div>
                        <div style={{fontSize:"13px",color:"var(--muted)"}}>
                          {s.days.map(d=>d.slice(0,3)).join(", ")} · {s.duration_min}min · {s.intensity} intensity
                        </div>
                      </div>
                      <div style={{display:"flex",gap:"6px"}}>
                        <button className="btn btn-ghost" style={{fontSize:"12px",padding:"6px 14px"}} onClick={() => {
                          setEditSportIndex(i);
                          setEditSport({...s});
                        }}>✏️ Edit</button>
                        <button className="del-btn" onClick={() => {
                          const updated = [...(user.sports||[])];
                          updated.splice(i,1);
                          updateUser({sports: updated});
                        }}>Remove</button>
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {(user.sports||[]).length > 0 && (
                <button className="danger-btn" onClick={() =>
                  setConfirmAction({ label:"Remove all sports from your schedule?", onConfirm:() => { updateUser({sports:[]}); setEditSportIndex(null); setEditSport(null); } })
                }>🗑 Clear All Sports</button>
              )}
            </div>

            <div className="settings-section">
              <h3>Weight Log</h3>
              <p style={{color:"var(--muted)",fontSize:"14px",marginBottom:"1rem"}}>
                {user.progressLog?.length || 0} weight entries logged.
              </p>
              {(user.progressLog||[]).length === 0 && (
                <p style={{color:"var(--muted)",fontSize:"14px"}}>No weight entries yet.</p>
              )}
              {[...(user.progressLog||[])].reverse().map((w, i) => {
                const realIndex = (user.progressLog.length - 1) - i;
                return (
                  <div key={i} className="log-entry-del">
                    <span>⚖️ {w.weight} kg</span>
                    <span className="log-date" style={{flex:1,marginLeft:"12px"}}>{w.date}</span>
                    <button className="del-btn" onClick={() => {
                      const updated = [...user.progressLog];
                      updated.splice(realIndex, 1);
                      updateUser({ progressLog: updated });
                    }}>Remove</button>
                  </div>
                );
              })}
              {(user.progressLog||[]).length > 0 && (
                <button className="danger-btn" style={{marginTop:"1rem"}} onClick={() =>
                  setConfirmAction({ label:"Clear all weight history? This cannot be undone.", onConfirm:() => updateUser({ progressLog:[] }) })
                }>🗑 Clear All Weight History</button>
              )}
            </div>

            <div className="settings-section">
              <h3>Account</h3>
              <div className="card" style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:"1rem"}}>
                <div>
                  <div style={{fontWeight:500,marginBottom:"4px"}}>{user.name || "Unnamed User"}</div>
                  <div style={{fontSize:"13px",color:"var(--muted)"}}>Plan: {isPremium ? "⚡ Premium" : "Free"}</div>
                </div>
                <div style={{display:"flex",gap:"8px",flexWrap:"wrap"}}>
                  {!isPremium && <button className="btn btn-primary" style={{fontSize:"13px",padding:"8px 16px"}} onClick={() => setTab("upgrade")}>Upgrade →</button>}
                  <button className="danger-btn" onClick={() =>
                    setConfirmAction({ label:"Reset ALL data? This will wipe your profile, workouts, weights and sports. Cannot be undone.", onConfirm:() => { setUser({...defaultUser}); saveData({...defaultUser}); } })
                  }>Reset All Data</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {confirmAction && (
          <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.75)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:999,padding:"1rem"}}>
            <div style={{background:"#1a1a1a",border:"1px solid rgba(255,80,80,0.3)",borderRadius:"16px",padding:"2rem",maxWidth:"400px",width:"100%",textAlign:"center"}}>
              <div style={{fontSize:"2rem",marginBottom:"1rem"}}>⚠️</div>
              <p style={{fontSize:"15px",lineHeight:1.6,marginBottom:"1.5rem",color:"rgba(255,255,255,0.85)"}}>{confirmAction.label}</p>
              <div style={{display:"flex",gap:"10px",justifyContent:"center"}}>
                <button className="danger-btn" style={{padding:"10px 24px",fontSize:"14px"}} onClick={() => { confirmAction.onConfirm(); setConfirmAction(null); }}>Yes, confirm</button>
                <button className="btn btn-ghost" style={{padding:"10px 24px",fontSize:"14px"}} onClick={() => setConfirmAction(null)}>Cancel</button>
              </div>
            </div>
          </div>
        )}

        <div style={{textAlign:"center",padding:"2rem",color:"var(--muted)",fontSize:"13px",borderTop:"1px solid var(--border)"}}>
          FitForge AI · Powered by Claude · {isPremium ? "⚡ Premium Plan" : "Free Plan"} · Logged in as {currentEmail}
        </div>
      </div>}

    </>
  );
}
