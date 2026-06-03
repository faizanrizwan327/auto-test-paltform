import { useState } from "react";

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────────
const style = document.createElement("style");
style.textContent = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&family=Inter:wght@300;400;500;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #070910;
    --bg2: #0d1017;
    --bg3: #131720;
    --bg4: #1a2030;
    --border: rgba(255,255,255,0.07);
    --border2: rgba(255,255,255,0.12);
    --text: #e8edf5;
    --text2: #8892a4;
    --text3: #4a5568;
    --accent: #00d4ff;
    --accent2: #0099bb;
    --accent-glow: rgba(0,212,255,0.15);
    --green: #00e5a0;
    --green-dim: rgba(0,229,160,0.12);
    --red: #ff4d6a;
    --red-dim: rgba(255,77,106,0.12);
    --amber: #ffb84d;
    --amber-dim: rgba(255,184,77,0.12);
    --purple: #a78bfa;
    --purple-dim: rgba(167,139,250,0.12);
    --font-display: 'Syne', sans-serif;
    --font-mono: 'JetBrains Mono', monospace;
    --font-body: 'Inter', sans-serif;
    --radius: 12px;
    --radius-sm: 8px;
    --shadow: 0 4px 24px rgba(0,0,0,0.4);
    --shadow-glow: 0 0 30px rgba(0,212,255,0.08);
  }

  body { background: var(--bg); color: var(--text); font-family: var(--font-body); overflow-x: hidden; }
  ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: var(--bg2); } ::-webkit-scrollbar-thumb { background: var(--bg4); border-radius: 2px; }

  .app-shell { display: flex; height: 100vh; overflow: hidden; }

  /* ── SIDEBAR ── */
  .sidebar {
    width: 240px; flex-shrink: 0;
    background: var(--bg2);
    border-right: 1px solid var(--border);
    display: flex; flex-direction: column;
    padding: 0;
    position: relative; z-index: 10;
  }
  .sidebar-logo {
    padding: 24px 20px 20px;
    border-bottom: 1px solid var(--border);
    display: flex; align-items: center; gap: 10px;
  }
  .logo-icon {
    width: 32px; height: 32px; border-radius: 8px;
    background: linear-gradient(135deg, var(--accent), var(--purple));
    display: flex; align-items: center; justify-content: center;
    font-size: 16px; flex-shrink: 0;
  }
  .logo-text { font-family: var(--font-display); font-weight: 800; font-size: 15px; letter-spacing: -0.3px; }
  .logo-text span { color: var(--accent); }

  .sidebar-nav { padding: 12px 10px; flex: 1; overflow-y: auto; }
  .nav-section-label {
    font-size: 10px; font-weight: 600; letter-spacing: 1.2px;
    color: var(--text3); text-transform: uppercase;
    padding: 8px 10px 6px; margin-top: 8px;
  }
  .nav-item {
    display: flex; align-items: center; gap: 10px;
    padding: 9px 12px; border-radius: var(--radius-sm);
    cursor: pointer; transition: all 0.15s;
    font-size: 13.5px; font-weight: 500; color: var(--text2);
    border: 1px solid transparent; margin-bottom: 2px;
    user-select: none;
  }
  .nav-item:hover { background: var(--bg3); color: var(--text); }
  .nav-item.active {
    background: var(--accent-glow); color: var(--accent);
    border-color: rgba(0,212,255,0.2);
  }
  .nav-item .nav-icon { font-size: 15px; width: 18px; text-align: center; }
  .nav-badge {
    margin-left: auto; background: var(--red); color: #fff;
    font-size: 10px; font-weight: 700; padding: 1px 6px; border-radius: 10px;
  }

  .sidebar-footer {
    padding: 16px; border-top: 1px solid var(--border);
    display: flex; align-items: center; gap: 10px; cursor: pointer;
    transition: background 0.15s; border-radius: 0 0 0 0;
  }
  .sidebar-footer:hover { background: var(--bg3); }
  .avatar {
    width: 32px; height: 32px; border-radius: 50%;
    background: linear-gradient(135deg, #6366f1, #a78bfa);
    display: flex; align-items: center; justify-content: center;
    font-size: 13px; font-weight: 700; flex-shrink: 0;
  }
  .user-info { flex: 1; min-width: 0; }
  .user-name { font-size: 13px; font-weight: 600; truncate: true; }
  .user-role { font-size: 11px; color: var(--text3); }

  /* ── MAIN ── */
  .main-content { flex: 1; display: flex; flex-direction: column; overflow: hidden; }
  .topbar {
    height: 56px; flex-shrink: 0;
    background: var(--bg2); border-bottom: 1px solid var(--border);
    display: flex; align-items: center; padding: 0 24px; gap: 12px;
  }
  .topbar-title { font-family: var(--font-display); font-size: 17px; font-weight: 700; flex: 1; }
  .topbar-actions { display: flex; align-items: center; gap: 8px; }

  .btn {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 8px 16px; border-radius: var(--radius-sm);
    font-size: 13px; font-weight: 600; cursor: pointer;
    border: 1px solid transparent; transition: all 0.15s;
    font-family: var(--font-body); white-space: nowrap;
  }
  .btn-primary {
    background: var(--accent); color: #000;
    box-shadow: 0 0 20px rgba(0,212,255,0.25);
  }
  .btn-primary:hover { background: #1ae0ff; box-shadow: 0 0 28px rgba(0,212,255,0.4); }
  .btn-ghost { background: transparent; color: var(--text2); border-color: var(--border2); }
  .btn-ghost:hover { background: var(--bg3); color: var(--text); }
  .btn-danger { background: var(--red-dim); color: var(--red); border-color: rgba(255,77,106,0.3); }
  .btn-danger:hover { background: rgba(255,77,106,0.2); }
  .btn-sm { padding: 5px 12px; font-size: 12px; }
  .btn-icon { padding: 8px; }

  .page-scroll { flex: 1; overflow-y: auto; padding: 28px 24px; }

  /* ── CARDS ── */
  .card {
    background: var(--bg2); border: 1px solid var(--border);
    border-radius: var(--radius); padding: 20px;
  }
  .card-hover:hover { border-color: var(--border2); background: var(--bg3); }

  /* ── STAT CARDS ── */
  .stats-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 16px; margin-bottom: 24px; }
  .stat-card {
    background: var(--bg2); border: 1px solid var(--border);
    border-radius: var(--radius); padding: 20px 22px;
    position: relative; overflow: hidden;
    transition: border-color 0.2s, transform 0.2s;
  }
  .stat-card:hover { border-color: var(--border2); transform: translateY(-1px); }
  .stat-card::before {
    content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px;
  }
  .stat-card.green::before { background: var(--green); }
  .stat-card.red::before { background: var(--red); }
  .stat-card.accent::before { background: var(--accent); }
  .stat-card.purple::before { background: var(--purple); }
  .stat-label { font-size: 12px; color: var(--text3); font-weight: 500; letter-spacing: 0.5px; text-transform: uppercase; margin-bottom: 10px; }
  .stat-value { font-family: var(--font-display); font-size: 32px; font-weight: 800; line-height: 1; }
  .stat-value.green { color: var(--green); }
  .stat-value.red { color: var(--red); }
  .stat-value.accent { color: var(--accent); }
  .stat-value.purple { color: var(--purple); }
  .stat-sub { font-size: 12px; color: var(--text2); margin-top: 8px; }
  .stat-icon { position: absolute; right: 16px; top: 50%; transform: translateY(-50%); font-size: 28px; opacity: 0.08; }

  /* ── BADGES ── */
  .badge {
    display: inline-flex; align-items: center; gap: 4px;
    padding: 3px 10px; border-radius: 20px;
    font-size: 11px; font-weight: 600; letter-spacing: 0.3px;
  }
  .badge-passed { background: var(--green-dim); color: var(--green); }
  .badge-failed { background: var(--red-dim); color: var(--red); }
  .badge-running { background: var(--accent-glow); color: var(--accent); }
  .badge-queued { background: var(--amber-dim); color: var(--amber); }
  .badge-cancelled { background: rgba(255,255,255,0.06); color: var(--text2); }
  .badge-error { background: var(--red-dim); color: var(--red); }
  .badge-unit { background: var(--purple-dim); color: var(--purple); }
  .badge-api { background: var(--accent-glow); color: var(--accent); }
  .badge-integration { background: var(--amber-dim); color: var(--amber); }
  .badge-e2e { background: var(--green-dim); color: var(--green); }
  .badge-mixed { background: rgba(255,255,255,0.06); color: var(--text2); }

  /* ── TABLE ── */
  .data-table { width: 100%; border-collapse: collapse; }
  .data-table th {
    text-align: left; font-size: 11px; font-weight: 600;
    color: var(--text3); letter-spacing: 0.8px; text-transform: uppercase;
    padding: 10px 16px; border-bottom: 1px solid var(--border);
    white-space: nowrap;
  }
  .data-table td {
    padding: 13px 16px; border-bottom: 1px solid var(--border);
    font-size: 13.5px; vertical-align: middle;
  }
  .data-table tr:last-child td { border-bottom: none; }
  .data-table tbody tr { transition: background 0.1s; cursor: pointer; }
  .data-table tbody tr:hover td { background: var(--bg3); }

  /* ── PROGRESS BAR ── */
  .progress-bar { height: 6px; background: var(--bg4); border-radius: 3px; overflow: hidden; }
  .progress-fill { height: 100%; border-radius: 3px; transition: width 0.5s ease; }
  .progress-fill.green { background: var(--green); }
  .progress-fill.red { background: var(--red); }
  .progress-fill.accent { background: var(--accent); }

  /* ── CHART ── */
  .chart-bar-group { display: flex; align-items: flex-end; gap: 6px; height: 120px; }
  .chart-col { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; }
  .chart-bar-wrap { width: 100%; flex: 1; display: flex; align-items: flex-end; gap: 2px; }
  .chart-bar { flex: 1; border-radius: 3px 3px 0 0; min-height: 4px; transition: height 0.4s ease; }
  .chart-label { font-size: 10px; color: var(--text3); white-space: nowrap; }

  /* ── FORM ── */
  .form-group { margin-bottom: 18px; }
  .form-label { display: block; font-size: 12px; font-weight: 600; color: var(--text2); margin-bottom: 7px; letter-spacing: 0.3px; }
  .form-input, .form-select, .form-textarea {
    width: 100%; background: var(--bg); border: 1px solid var(--border2);
    border-radius: var(--radius-sm); padding: 10px 14px;
    font-size: 13.5px; color: var(--text); font-family: var(--font-body);
    transition: border-color 0.15s, box-shadow 0.15s;
    outline: none;
  }
  .form-input:focus, .form-select:focus, .form-textarea:focus {
    border-color: var(--accent); box-shadow: 0 0 0 3px rgba(0,212,255,0.1);
  }
  .form-select option { background: var(--bg3); }
  .form-textarea { resize: vertical; min-height: 80px; }
  .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }

  /* ── MODAL ── */
  .modal-overlay {
    position: fixed; inset: 0; background: rgba(0,0,0,0.7);
    display: flex; align-items: center; justify-content: center;
    z-index: 100; backdrop-filter: blur(4px);
    animation: fadeIn 0.15s ease;
  }
  .modal {
    background: var(--bg2); border: 1px solid var(--border2);
    border-radius: 16px; padding: 32px; width: min(720px, 100%); max-width: 95vw;
    max-height: 92vh; overflow-y: auto;
    animation: slideUp 0.2s ease;
    box-shadow: 0 24px 80px rgba(0,0,0,0.6);
  }
  .modal-overlay {
    position: fixed; inset: 0; background: rgba(0,0,0,0.7);
    display: flex; align-items: center; justify-content: center;
    z-index: 100; backdrop-filter: blur(4px);
    animation: fadeIn 0.15s ease;
    padding: 24px;
  }
  .modal-title { font-family: var(--font-display); font-size: 20px; font-weight: 700; margin-bottom: 4px; }
  .modal-subtitle { font-size: 13px; color: var(--text2); margin-bottom: 24px; }
  .modal-footer { display: flex; gap: 10px; justify-content: flex-end; margin-top: 24px; padding-top: 20px; border-top: 1px solid var(--border); }

  /* ── PANEL TABS ── */
  .tabs { display: flex; gap: 2px; margin-bottom: 20px; background: var(--bg3); padding: 4px; border-radius: var(--radius-sm); width: fit-content; }
  .tab { padding: 7px 18px; border-radius: 6px; font-size: 13px; font-weight: 500; cursor: pointer; transition: all 0.15s; color: var(--text2); }
  .tab.active { background: var(--bg2); color: var(--text); box-shadow: 0 1px 6px rgba(0,0,0,0.3); }
  .tab:hover:not(.active) { color: var(--text); }

  /* ── SECTION HEADER ── */
  .section-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; }
  .section-title { font-family: var(--font-display); font-size: 16px; font-weight: 700; }
  .section-sub { font-size: 12px; color: var(--text2); margin-top: 2px; }

  /* ── EMPTY STATE ── */
  .empty-state { text-align: center; padding: 48px 24px; color: var(--text2); }
  .empty-icon { font-size: 40px; margin-bottom: 12px; opacity: 0.4; }
  .empty-title { font-size: 15px; font-weight: 600; color: var(--text); margin-bottom: 6px; }
  .empty-sub { font-size: 13px; }

  /* ── CODE BLOCK ── */
  .code-block {
    background: var(--bg); border: 1px solid var(--border);
    border-radius: var(--radius-sm); padding: 16px;
    font-family: var(--font-mono); font-size: 12px;
    color: var(--accent); overflow-x: auto; white-space: pre;
    max-height: 200px; overflow-y: auto;
  }

  /* ── TEST RESULT ITEM ── */
  .result-item {
    display: flex; align-items: center; gap: 12px;
    padding: 10px 14px; border-radius: var(--radius-sm);
    border-left: 3px solid; margin-bottom: 6px;
    background: var(--bg3);
  }
  .result-item.passed { border-left-color: var(--green); }
  .result-item.failed { border-left-color: var(--red); }
  .result-item.error { border-left-color: var(--amber); }
  .result-item.skipped { border-left-color: var(--text3); }

  /* ── RUNNING ANIMATION ── */
  @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
  @keyframes spin { to{transform:rotate(360deg)} }
  @keyframes fadeIn { from{opacity:0} to{opacity:1} }
  @keyframes slideUp { from{transform:translateY(20px);opacity:0} to{transform:translateY(0);opacity:1} }
  @keyframes scanLine { 0%{transform:translateY(-100%)} 100%{transform:translateY(100vh)} }

  .spinning { animation: spin 1s linear infinite; display: inline-block; }
  .pulsing { animation: pulse 1.5s infinite; }

  /* ── LIVE INDICATOR ── */
  .live-dot {
    width: 8px; height: 8px; border-radius: 50%; background: var(--green);
    display: inline-block; margin-right: 6px;
    box-shadow: 0 0 8px var(--green);
    animation: pulse 1.5s infinite;
  }

  /* ── SEARCH ── */
  .search-wrap { position: relative; }
  .search-input {
    background: var(--bg3); border: 1px solid var(--border);
    border-radius: var(--radius-sm); padding: 8px 14px 8px 36px;
    font-size: 13px; color: var(--text); width: 220px;
    outline: none; transition: border-color 0.15s; font-family: var(--font-body);
  }
  .search-input:focus { border-color: var(--border2); }
  .search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--text3); font-size: 13px; }

  /* ── PROJECT CARD ── */
  .project-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px; }
  .project-card {
    background: var(--bg2); border: 1px solid var(--border);
    border-radius: var(--radius); padding: 20px;
    cursor: pointer; transition: all 0.2s; position: relative; overflow: hidden;
  }
  .project-card:hover { border-color: var(--border2); transform: translateY(-2px); box-shadow: 0 8px 32px rgba(0,0,0,0.3); }
  .project-card-accent { position: absolute; top: 0; left: 0; right: 0; height: 3px; }
  .project-card-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 14px; margin-top: 8px; }
  .project-name { font-family: var(--font-display); font-size: 16px; font-weight: 700; }
  .project-desc { font-size: 13px; color: var(--text2); margin-bottom: 16px; line-height: 1.5; }
  .project-meta { display: flex; gap: 16px; }
  .project-meta-item { font-size: 12px; color: var(--text2); }
  .project-meta-item strong { color: var(--text); display: block; font-family: var(--font-mono); font-size: 16px; font-weight: 700; }

  /* ── SUITE LIST ── */
  .suite-item {
    display: flex; align-items: center; gap: 14px;
    padding: 14px 16px; border-radius: var(--radius-sm);
    border: 1px solid var(--border); margin-bottom: 8px;
    background: var(--bg2); cursor: pointer; transition: all 0.15s;
  }
  .suite-item:hover { border-color: var(--border2); background: var(--bg3); }
  .suite-icon { font-size: 18px; width: 36px; height: 36px; background: var(--bg3); border-radius: 8px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }

  /* ── AUTH SCREEN ── */
  .auth-screen {
    min-height: 100vh; display: flex; align-items: center; justify-content: center;
    background: var(--bg);
    background-image: radial-gradient(ellipse at 20% 50%, rgba(0,212,255,0.05) 0%, transparent 60%),
                      radial-gradient(ellipse at 80% 20%, rgba(167,139,250,0.05) 0%, transparent 50%);
  }
  .auth-card {
    width: 420px; background: var(--bg2); border: 1px solid var(--border2);
    border-radius: 20px; padding: 40px;
    box-shadow: 0 32px 80px rgba(0,0,0,0.5);
    animation: slideUp 0.3s ease;
  }
  .auth-logo { display: flex; align-items: center; gap: 10px; margin-bottom: 32px; }
  .auth-title { font-family: var(--font-display); font-size: 24px; font-weight: 800; margin-bottom: 8px; }
  .auth-sub { font-size: 14px; color: var(--text2); margin-bottom: 28px; }

  /* ── RESPONSIVE ── */
  @media (max-width: 900px) { .stats-grid { grid-template-columns: repeat(2,1fr); } }
  @media (max-width: 600px) { .stats-grid { grid-template-columns: 1fr; } .sidebar { display: none; } }

  /* ── DIVIDER ── */
  .divider { height: 1px; background: var(--border); margin: 20px 0; }

  /* ── TAG ── */
  .tag { display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 500; background: var(--bg4); color: var(--text2); margin-right: 4px; }

  /* ── TOOLTIP ── */
  .with-tooltip { position: relative; }

  /* ── GRID LAYOUT ── */
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
  .grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px; }
  .col-span-2 { grid-column: span 2; }
`;
document.head.appendChild(style);

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const PROJECTS = [
  { _id: "1", name: "E-Commerce API", description: "REST API for product catalog, cart, and checkout flows.", technology: "JavaScript", framework: "Express", status: "active", color: "#00d4ff", stats: { totalRuns: 142, passedRuns: 128, failedRuns: 14, passRate: 90, totalTests: 67 }, tags: ["api", "production"] },
  { _id: "2", name: "Auth Service", description: "JWT-based authentication microservice with OAuth2 support.", technology: "Python", framework: "FastAPI", status: "active", color: "#00e5a0", stats: { totalRuns: 89, passedRuns: 82, failedRuns: 7, passRate: 92, totalTests: 43 }, tags: ["security", "microservice"] },
  { _id: "3", name: "Dashboard Frontend", description: "React SPA with real-time data visualization components.", technology: "JavaScript", framework: "React", status: "active", color: "#a78bfa", stats: { totalRuns: 56, passedRuns: 41, failedRuns: 15, passRate: 73, totalTests: 29 }, tags: ["frontend", "ui"] },
  { _id: "4", name: "Payment Gateway", description: "Stripe integration with webhook handlers and retry logic.", technology: "Java", framework: "Spring Boot", status: "paused", color: "#ffb84d", stats: { totalRuns: 33, passedRuns: 30, failedRuns: 3, passRate: 91, totalTests: 18 }, tags: ["payments", "critical"] },
];

const SUITES = [
  { _id: "s1", name: "Product CRUD Tests", project: "1", type: "api", testCases: [{},{},{},{}], stats: { totalRuns: 48, passRate: 94, lastRun: new Date(Date.now() - 3600000) }, isActive: true },
  { _id: "s2", name: "Auth Flow Integration", project: "1", type: "integration", testCases: [{},{},{}], stats: { totalRuns: 31, passRate: 87, lastRun: new Date(Date.now() - 7200000) }, isActive: true },
  { _id: "s3", name: "Checkout E2E Journey", project: "1", type: "e2e", testCases: [{},{},{},{},{},{}], stats: { totalRuns: 22, passRate: 77, lastRun: new Date(Date.now() - 86400000) }, isActive: true },
  { _id: "s4", name: "Utility Unit Tests", project: "1", type: "unit", testCases: [{},{},{},{},{},{},{},{}], stats: { totalRuns: 67, passRate: 99, lastRun: new Date(Date.now() - 1800000) }, isActive: true },
  { _id: "s5", name: "Login API Suite", project: "2", type: "api", testCases: [{},{}], stats: { totalRuns: 12, passRate: 100, lastRun: new Date(Date.now() - 600000) }, isActive: true },
];

const TEST_RUNS = [
  { _id: "r1", testSuite: { name: "Product CRUD Tests", type: "api" }, project: { name: "E-Commerce API", color: "#00d4ff" }, status: "passed", summary: { total: 4, passed: 4, failed: 0, passRate: 100, duration: 1240 }, triggeredBy: { name: "Ahmed K." }, environment: "staging", branch: "main", createdAt: new Date(Date.now() - 3600000) },
  { _id: "r2", testSuite: { name: "Checkout E2E Journey", type: "e2e" }, project: { name: "E-Commerce API", color: "#00d4ff" }, status: "failed", summary: { total: 6, passed: 4, failed: 2, passRate: 67, duration: 8420 }, triggeredBy: { name: "Ahmed K." }, environment: "staging", branch: "feature/cart", createdAt: new Date(Date.now() - 7200000) },
  { _id: "r3", testSuite: { name: "Auth Flow Integration", type: "integration" }, project: { name: "E-Commerce API", color: "#00d4ff" }, status: "passed", summary: { total: 3, passed: 3, failed: 0, passRate: 100, duration: 3100 }, triggeredBy: { name: "System" }, environment: "development", branch: "main", createdAt: new Date(Date.now() - 10800000) },
  { _id: "r4", testSuite: { name: "Login API Suite", type: "api" }, project: { name: "Auth Service", color: "#00e5a0" }, status: "running", summary: { total: 5, passed: 2, failed: 0, passRate: 40, duration: 0 }, triggeredBy: { name: "Ahmed K." }, environment: "development", branch: "main", createdAt: new Date(Date.now() - 120000) },
  { _id: "r5", testSuite: { name: "Utility Unit Tests", type: "unit" }, project: { name: "E-Commerce API", color: "#00d4ff" }, status: "passed", summary: { total: 8, passed: 8, failed: 0, passRate: 100, duration: 320 }, triggeredBy: { name: "System" }, environment: "development", branch: "main", createdAt: new Date(Date.now() - 18000000) },
  { _id: "r6", testSuite: { name: "Component Render Tests", type: "unit" }, project: { name: "Dashboard Frontend", color: "#a78bfa" }, status: "failed", summary: { total: 12, passed: 8, failed: 4, passRate: 67, duration: 2100 }, triggeredBy: { name: "Ahmed K." }, environment: "development", branch: "feature/charts", createdAt: new Date(Date.now() - 43200000) },
];

let RUN_COUNTER = 1;
function makeRunId() { return `run_${RUN_COUNTER++}`; }

const DAILY_TREND = Array.from({ length: 14 }, (_, i) => {
  const d = new Date(Date.now() - (13 - i) * 86400000);
  const total = Math.floor(Math.random() * 15 + 5);
  const passed = Math.floor(total * (0.7 + Math.random() * 0.25));
  return { date: d.toLocaleDateString("en", { month: "short", day: "numeric" }), total, passed, failed: total - passed };
});

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const timeAgo = (date) => {
  const s = Math.floor((Date.now() - new Date(date)) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
};
const fmtDuration = (ms) => {
  if (!ms) return "—";
  if (ms < 1000) return `${ms}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
  return `${Math.floor(ms / 60000)}m ${Math.floor((ms % 60000) / 1000)}s`;
};
const statusBadge = (status) => (
  <span className={`badge badge-${status}`}>
    {status === "running" && <span className="live-dot" />}
    {status.charAt(0).toUpperCase() + status.slice(1)}
  </span>
);
const typeBadge = (type) => <span className={`badge badge-${type}`}>{type}</span>;

// ─── MINI CHART ───────────────────────────────────────────────────────────────
function MiniBarChart({ data }) {
  const maxTotal = Math.max(...data.map(d => d.total), 1);
  const show = data.slice(-10);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height: 80 }}>
      {show.map((d, i) => (
        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3, height: "100%" }}>
          <div style={{ flex: 1, width: "100%", display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 1 }}>
            <div style={{ width: "100%", background: "var(--red)", borderRadius: "2px 2px 0 0", height: `${(d.failed / maxTotal) * 70}px`, minHeight: d.failed ? 3 : 0, opacity: 0.7 }} />
            <div style={{ width: "100%", background: "var(--green)", borderRadius: d.failed ? 0 : "2px 2px 0 0", height: `${(d.passed / maxTotal) * 70}px`, minHeight: d.passed ? 3 : 0 }} />
          </div>
          {i % 3 === 0 && <div style={{ fontSize: 9, color: "var(--text3)", whiteSpace: "nowrap" }}>{d.date.split(" ")[1]}</div>}
        </div>
      ))}
    </div>
  );
}

// ─── PASS RATE RING ───────────────────────────────────────────────────────────
function PassRateRing({ value, size = 80 }) {
  const r = (size - 12) / 2;
  const circ = 2 * Math.PI * r;
  const fill = circ * (value / 100);
  const color = value >= 90 ? "var(--green)" : value >= 70 ? "var(--amber)" : "var(--red)";
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--bg4)" strokeWidth={6} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={6}
        strokeDasharray={`${fill} ${circ}`} strokeLinecap="round" />
      <text x={size / 2} y={size / 2 + 1} textAnchor="middle" dominantBaseline="middle"
        style={{ transform: "rotate(90deg)", transformOrigin: `${size / 2}px ${size / 2}px`, fill: color, fontSize: 14, fontWeight: 800, fontFamily: "var(--font-display)" }}>
        {value}%
      </text>
    </svg>
  );
}

// ─── AUTH PAGE ────────────────────────────────────────────────────────────────
function AuthPage({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ name: "", email: "demo@autotest.dev", password: "password123" });

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="logo-icon">⚡</div>
          <div className="logo-text">Auto<span>Test</span></div>
        </div>
        <div className="auth-title">{isLogin ? "Welcome back" : "Create account"}</div>
        <div className="auth-sub">{isLogin ? "Sign in to your testing platform" : "Start automating your tests today"}</div>

        {!isLogin && (
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className="form-input" placeholder="Ahmed Khan" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          </div>
        )}
        <div className="form-group">
          <label className="form-label">Email Address</label>
          <input className="form-input" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
        </div>
        <div className="form-group">
          <label className="form-label">Password</label>
          <input className="form-input" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
        </div>

        <button className="btn btn-primary" style={{ width: "100%", justifyContent: "center", padding: "12px", fontSize: 14, marginTop: 8 }} onClick={onLogin}>
          {isLogin ? "Sign In →" : "Create Account →"}
        </button>

        <div style={{ textAlign: "center", marginTop: 20, fontSize: 13, color: "var(--text2)" }}>
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <span style={{ color: "var(--accent)", cursor: "pointer" }} onClick={() => setIsLogin(!isLogin)}>
            {isLogin ? "Sign up" : "Sign in"}
          </span>
        </div>

        <div className="divider" style={{ marginTop: 24 }} />
        <div style={{ fontSize: 11, color: "var(--text3)", textAlign: "center" }}>
          Demo: demo@autotest.dev / any password
        </div>
      </div>
    </div>
  );
}

// ─── DASHBOARD PAGE ───────────────────────────────────────────────────────────
function DashboardPage({ onNavigate }) {
  const totalRuns = 320;
  const passedRuns = 281;
  const passRate = Math.round((passedRuns / totalRuns) * 100);

  return (
    <div className="page-scroll">
      <div className="stats-grid">
        <div className="stat-card accent">
          <div className="stat-label">Total Projects</div>
          <div className="stat-value accent">4</div>
          <div className="stat-sub">2 active this week</div>
          <div className="stat-icon">📁</div>
        </div>
        <div className="stat-card green">
          <div className="stat-label">Pass Rate (30d)</div>
          <div className="stat-value green">{passRate}%</div>
          <div className="stat-sub">↑ 3% from last month</div>
          <div className="stat-icon">✅</div>
        </div>
        <div className="stat-card red">
          <div className="stat-label">Failed Runs</div>
          <div className="stat-value red">{totalRuns - passedRuns}</div>
          <div className="stat-sub">Last 30 days</div>
          <div className="stat-icon">❌</div>
        </div>
        <div className="stat-card purple">
          <div className="stat-label">Test Suites</div>
          <div className="stat-value purple">18</div>
          <div className="stat-sub">Across all projects</div>
          <div className="stat-icon">🧪</div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 24 }}>
        <div className="card">
          <div className="section-header">
            <div>
              <div className="section-title">14-Day Trend</div>
              <div className="section-sub">Test runs pass/fail distribution</div>
            </div>
            <div style={{ display: "flex", gap: 12, fontSize: 12 }}>
              <span style={{ display: "flex", alignItems: "center", gap: 5, color: "var(--green)" }}><span style={{ width: 8, height: 8, borderRadius: 2, background: "var(--green)", display: "inline-block" }} />Passed</span>
              <span style={{ display: "flex", alignItems: "center", gap: 5, color: "var(--red)" }}><span style={{ width: 8, height: 8, borderRadius: 2, background: "var(--red)", display: "inline-block" }} />Failed</span>
            </div>
          </div>
          <MiniBarChart data={DAILY_TREND} />
        </div>

        <div className="card">
          <div className="section-header">
            <div>
              <div className="section-title">Overall Health</div>
              <div className="section-sub">Aggregate pass rate</div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
            <PassRateRing value={passRate} size={100} />
            <div style={{ flex: 1 }}>
              {[
                { label: "Passed", val: passedRuns, color: "var(--green)" },
                { label: "Failed", val: totalRuns - passedRuns, color: "var(--red)" },
              ].map(({ label, val, color }) => (
                <div key={label} style={{ marginBottom: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 5 }}>
                    <span style={{ color: "var(--text2)" }}>{label}</span>
                    <span style={{ color, fontWeight: 600, fontFamily: "var(--font-mono)" }}>{val}</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${(val / totalRuns) * 100}%`, background: color }} />
                  </div>
                </div>
              ))}
              <div style={{ fontSize: 12, color: "var(--text3)", marginTop: 8 }}>Total: {totalRuns} runs</div>
            </div>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div className="section-header">
          <div>
            <div className="section-title">Recent Test Runs</div>
            <div className="section-sub">Latest activity across all projects</div>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={() => onNavigate("runs")}>View All →</button>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Suite</th><th>Project</th><th>Status</th><th>Results</th><th>Duration</th><th>Triggered</th><th>Time</th>
            </tr>
          </thead>
          <tbody>
            {TEST_RUNS.slice(0, 5).map(run => (
              <tr key={run._id} onClick={() => onNavigate("runs")}>
                <td>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{run.testSuite.name}</div>
                  <div>{typeBadge(run.testSuite.type)}</div>
                </td>
                <td>
                  <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ width: 8, height: 8, borderRadius: 2, background: run.project.color, display: "inline-block" }} />
                    {run.project.name}
                  </span>
                </td>
                <td>{statusBadge(run.status)}</td>
                <td>
                  <span style={{ color: "var(--green)", fontFamily: "var(--font-mono)", fontSize: 12 }}>{run.summary.passed}✓</span>
                  {run.summary.failed > 0 && <span style={{ color: "var(--red)", fontFamily: "var(--font-mono)", fontSize: 12, marginLeft: 6 }}>{run.summary.failed}✗</span>}
                  <span style={{ color: "var(--text3)", fontSize: 11, marginLeft: 6 }}>/{run.summary.total}</span>
                </td>
                <td><span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text2)" }}>{fmtDuration(run.summary.duration)}</span></td>
                <td style={{ color: "var(--text2)", fontSize: 12 }}>{run.triggeredBy.name}</td>
                <td style={{ color: "var(--text3)", fontSize: 12 }}>{timeAgo(run.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="section-header">
        <div className="section-title">Projects Overview</div>
        <button className="btn btn-ghost btn-sm" onClick={() => onNavigate("projects")}>View All →</button>
      </div>
      <div className="project-grid">
        {PROJECTS.map(p => (
          <div key={p._id} className="project-card" onClick={() => onNavigate("projects")}>
            <div className="project-card-accent" style={{ background: p.color }} />
            <div className="project-card-header">
              <div>
                <div className="project-name">{p.name}</div>
                <div style={{ marginTop: 4 }}><span className="badge" style={{ background: "var(--bg3)", color: "var(--text2)", fontSize: 10 }}>{p.technology}</span> {p.framework && <span className="tag">{p.framework}</span>}</div>
              </div>
              <PassRateRing value={p.stats.passRate} size={56} />
            </div>
            <div className="project-desc">{p.description}</div>
            <div className="project-meta">
              <div className="project-meta-item"><strong>{p.stats.totalRuns}</strong>Total Runs</div>
              <div className="project-meta-item"><strong style={{ color: "var(--green)" }}>{p.stats.passedRuns}</strong>Passed</div>
              <div className="project-meta-item"><strong>{p.stats.totalTests}</strong>Tests</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── PROJECTS PAGE ────────────────────────────────────────────────────────────
function ProjectsPage({ onNavigate }) {
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ name: "", description: "", technology: "JavaScript", framework: "", repository: "", color: "#00d4ff", tags: "" });
  const [projects, setProjects] = useState(PROJECTS);

  const filtered = projects.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  const handleCreateProject = () => {
    if (!form.name.trim()) return alert('Project name is required');
    const id = Date.now().toString();
    const newProj = {
      _id: id,
      name: form.name,
      description: form.description,
      technology: form.technology,
      framework: form.framework,
      status: 'active',
      color: form.color || '#00d4ff',
      stats: { totalRuns: 0, passedRuns: 0, failedRuns: 0, passRate: 0, totalTests: 0 },
      tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
    };
    setProjects([newProj, ...projects]);
    setForm({ name: "", description: "", technology: "JavaScript", framework: "", repository: "", color: "#00d4ff", tags: "" });
    setShowModal(false);
  };

  const handleRunTests = (project) => {
    const now = new Date();
    const run = {
      _id: makeRunId(),
      testSuite: { name: `${project.name} Smoke`, type: 'api' },
      project: { name: project.name, color: project.color },
      status: 'running',
      summary: { total: 1, passed: 0, failed: 0, passRate: 0, duration: 0 },
      triggeredBy: { name: 'UI' },
      environment: 'staging',
      branch: 'main',
      createdAt: now,
    };
    try {
      TEST_RUNS.unshift(run);
    } catch (e) {
      console.warn('Could not prepend to TEST_RUNS', e);
    }
    if (onNavigate) onNavigate('runs');
  };

  return (
    <div className="page-scroll">
      <div style={{ display: "flex", gap: 12, marginBottom: 24, alignItems: "center" }}>
        <div className="search-wrap">
          <span className="search-icon">🔍</span>
          <input className="search-input" placeholder="Search projects..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ New Project</button>
      </div>

      <div className="project-grid">
        {filtered.map(p => (
          <div key={p._id} className="project-card">
            <div className="project-card-accent" style={{ background: p.color }} />
            <div className="project-card-header">
              <div>
                <div className="project-name">{p.name}</div>
                <div style={{ marginTop: 4, display: "flex", gap: 4, flexWrap: "wrap" }}>
                  <span className="badge" style={{ background: "var(--bg3)", color: "var(--text2)", fontSize: 10 }}>{p.technology}</span>
                  {p.framework && <span className="tag">{p.framework}</span>}
                  <span className={`badge ${p.status === "active" ? "badge-passed" : "badge-queued"}`} style={{ fontSize: 10 }}>{p.status}</span>
                </div>
              </div>
              <PassRateRing value={p.stats.passRate} size={64} />
            </div>
            <div className="project-desc">{p.description}</div>
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 16 }}>
              {p.tags.map(t => <span key={t} className="tag">{t}</span>)}
            </div>
            <div className="project-meta">
              <div className="project-meta-item"><strong>{p.stats.totalRuns}</strong>Runs</div>
              <div className="project-meta-item"><strong style={{ color: "var(--green)" }}>{p.stats.passedRuns}</strong>Passed</div>
              <div className="project-meta-item"><strong style={{ color: "var(--red)" }}>{p.stats.failedRuns}</strong>Failed</div>
              <div className="project-meta-item"><strong>{p.stats.totalTests}</strong>Tests</div>
            </div>
            <div className="divider" style={{ margin: "14px 0" }} />
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn btn-ghost btn-sm" onClick={() => onNavigate && onNavigate("suites")}>View Suites</button>
              <button className="btn btn-ghost btn-sm" onClick={() => handleRunTests(p)}>Run Tests</button>
              <button className="btn btn-ghost btn-sm" style={{ marginLeft: "auto" }}>⚙</button>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-title">Create New Project</div>
            <div className="modal-subtitle">Set up a new testing project</div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Project Name *</label>
                <input className="form-input" placeholder="My Awesome API" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Technology</label>
                <select className="form-select" value={form.technology} onChange={e => setForm({ ...form, technology: e.target.value })}>
                  {["JavaScript", "Python", "Java", "C#", "Go", "PHP", "Ruby", "Other"].map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-textarea" placeholder="Brief description of this project..." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Framework</label>
                <input className="form-input" placeholder="Express, Django, Spring..." value={form.framework} onChange={e => setForm({ ...form, framework: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Repository URL</label>
                <input className="form-input" placeholder="https://github.com/..." value={form.repository} onChange={e => setForm({ ...form, repository: e.target.value })} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Tags (comma separated)</label>
                <input className="form-input" placeholder="api, production, critical" value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Accent Color</label>
                <input className="form-input" type="color" value={form.color} onChange={e => setForm({ ...form, color: e.target.value })} style={{ height: 42, padding: 4, cursor: "pointer" }} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={() => handleCreateProject()}>Create Project</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

  

// ─── TEST SUITES PAGE ─────────────────────────────────────────────────────────
function TestSuitesPage({ onNavigate }) {
  const [showModal, setShowModal] = useState(false);
  const [selectedSuite, setSelectedSuite] = useState(null);
  const [form, setForm] = useState({ name: "", type: "unit", project: PROJECTS[0]?._id || "1", description: "" });
  const [activeTab, setActiveTab] = useState("all");
  const [suites, setSuites] = useState(SUITES);

  const types = ["all", "unit", "api", "integration", "e2e"];
  const filtered = suites.filter(s => activeTab === "all" || s.type === activeTab);

  const suiteTypeIcon = (type) => ({ unit: "🔬", api: "🔌", integration: "🔗", e2e: "🌐", mixed: "🧩", performance: "⚡", security: "🔐" }[type] || "🧪");

  return (
    <div className="page-scroll">
      <div style={{ display: "flex", gap: 12, marginBottom: 20, alignItems: "center", flexWrap: "wrap" }}>
        <div className="tabs">
          {types.map(t => <div key={t} className={`tab ${activeTab === t ? "active" : ""}`} onClick={() => setActiveTab(t)}>{t.toUpperCase()}</div>)}
        </div>
        <div style={{ marginLeft: "auto" }}>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ New Suite</button>
        </div>
      </div>

      {selectedSuite ? (
        <SuiteDetail suite={selectedSuite} onBack={() => setSelectedSuite(null)} onRun={() => handleRunSuite(selectedSuite)} />
      ) : (
        <>
          {filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🧪</div>
              <div className="empty-title">No test suites found</div>
              <div className="empty-sub">Create a new suite to get started</div>
            </div>
          ) : (
            filtered.map(suite => (
              <div key={suite._id} className="suite-item" onClick={() => setSelectedSuite(suite)}>
                <div className="suite-icon">{suiteTypeIcon(suite.type)}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{suite.name}</div>
                    {typeBadge(suite.type)}
                    <span className={`badge ${suite.isActive ? "badge-passed" : "badge-cancelled"}`} style={{ fontSize: 10 }}>
                      {suite.isActive ? "Active" : "Disabled"}
                    </span>
                  </div>
                  <div style={{ display: "flex", gap: 16, fontSize: 12, color: "var(--text2)" }}>
                    <span>{suite.testCases.length} test cases</span>
                    <span>{suite.stats.totalRuns} runs</span>
                    <span>Last run: {timeAgo(suite.stats.lastRun)}</span>
                  </div>
                </div>
                <div style={{ textAlign: "right", flexShrink: 0 }}>
                  <div style={{ marginBottom: 6 }}><PassRateRing value={suite.stats.passRate} size={52} /></div>
                </div>
                <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
<button className="btn btn-primary btn-sm" onClick={e => { e.stopPropagation(); handleRunSuite(suite); }}>▶ Run</button>
                  <button className="btn btn-ghost btn-sm" onClick={e => e.stopPropagation()}>✏</button>
                </div>
              </div>
            ))
          )}
        </>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-title">New Test Suite</div>
            <div className="modal-subtitle">Configure your test suite settings</div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Suite Name *</label>
                <input className="form-input" placeholder="Authentication Tests" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Type</label>
                <select className="form-select" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                  {["unit", "integration", "e2e", "api", "performance", "security", "mixed"].map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Project</label>
              <select className="form-select" value={form.project} onChange={e => setForm({ ...form, project: e.target.value })}>
                {PROJECTS.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-textarea" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="What does this suite test?" />
            </div>
            <div style={{ background: "var(--bg3)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", padding: 16, marginBottom: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text2)", marginBottom: 12 }}>EXECUTION CONFIG</div>
              <div className="form-row">
                <div>
                  <label className="form-label">Timeout (ms)</label>
                  <input className="form-input" type="number" defaultValue={60000} />
                </div>
                <div>
                  <label className="form-label">Retries</label>
                  <input className="form-input" type="number" defaultValue={0} min={0} max={3} />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={() => handleCreateSuite()}>Create Suite</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  function handleCreateSuite() {
    if (!form.name.trim()) return alert('Suite name is required');
    const project = PROJECTS.find(p => p._id === form.project) || PROJECTS[0];
    const newSuite = {
      _id: `suite_${Date.now()}`,
      name: form.name,
      type: form.type,
      project: project._id,
      description: form.description,
      testCases: [],
      stats: { totalRuns: 0, passRate: 0, lastRun: new Date() },
      isActive: true,
    };
    setSuites([newSuite, ...suites]);
    setForm({ name: "", type: "unit", project: PROJECTS[0]?._id || "1", description: "" });
    setShowModal(false);
  }

  function handleRunSuite(suite) {
    const now = new Date();
    const run = {
      _id: makeRunId(),
      testSuite: { name: suite.name, type: suite.type },
      project: { name: PROJECTS.find(p => p._id === suite.project)?.name || "Unknown", color: PROJECTS.find(p => p._id === suite.project)?.color || "var(--accent)" },
      status: 'running',
      summary: { total: suite.testCases.length || 1, passed: 0, failed: 0, passRate: 0, duration: 0 },
      triggeredBy: { name: 'UI' },
      environment: 'staging',
      branch: 'main',
      createdAt: now,
    };
    try {
      TEST_RUNS.unshift(run);
    } catch (e) {
      console.warn('Could not prepend to TEST_RUNS', e);
    }
    if (onNavigate) onNavigate('runs');
  }
}

// ─── SUITE DETAIL ─────────────────────────────────────────────────────────────
function SuiteDetail({ suite, onBack, onRun }) {
  const [showAddCase, setShowAddCase] = useState(false);
  const [caseForm, setCaseForm] = useState({ name: "", type: "unit", code: "// Write your test here\nexpect(1 + 1).toBe(2);", description: "" });

  const mockCases = [
    { _id: "tc1", name: "GET /products returns 200", type: "api", isActive: true, timeout: 5000 },
    { _id: "tc2", name: "POST /products creates item", type: "api", isActive: true, timeout: 5000 },
    { _id: "tc3", name: "DELETE /products/:id removes item", type: "api", isActive: true, timeout: 5000 },
    { _id: "tc4", name: "Unauthorized access returns 401", type: "api", isActive: true, timeout: 5000 },
  ];

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
        <button className="btn btn-ghost btn-sm" onClick={onBack}>← Back</button>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <h2 style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 700 }}>{suite.name}</h2>
            {typeBadge(suite.type)}
          </div>
          <div style={{ fontSize: 12, color: "var(--text2)", marginTop: 2 }}>{suite.testCases.length} test cases · {suite.stats.totalRuns} runs</div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAddCase(true)}>+ Add Test Case</button>
        <button className="btn btn-primary" onClick={onRun}>▶ Run Suite</button>
      </div>

      <div className="grid-2" style={{ marginBottom: 24 }}>
        <div className="card">
          <div className="section-title" style={{ marginBottom: 16 }}>Suite Stats</div>
          <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
            <PassRateRing value={suite.stats.passRate} size={80} />
            <div>
              <div style={{ fontSize: 13, color: "var(--text2)", marginBottom: 4 }}>Total Runs: <strong style={{ color: "var(--text)" }}>{suite.stats.totalRuns}</strong></div>
              <div style={{ fontSize: 13, color: "var(--text2)", marginBottom: 4 }}>Last Run: <strong style={{ color: "var(--text)" }}>{timeAgo(suite.stats.lastRun)}</strong></div>
              <div style={{ fontSize: 13, color: "var(--text2)" }}>Test Cases: <strong style={{ color: "var(--text)" }}>{suite.testCases.length}</strong></div>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="section-title" style={{ marginBottom: 16 }}>Configuration</div>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text2)", lineHeight: 2 }}>
            <div><span style={{ color: "var(--text3)" }}>timeout:</span> <span style={{ color: "var(--amber)" }}>60000</span></div>
            <div><span style={{ color: "var(--text3)" }}>retries:</span> <span style={{ color: "var(--amber)" }}>0</span></div>
            <div><span style={{ color: "var(--text3)" }}>parallel:</span> <span style={{ color: "var(--green)" }}>false</span></div>
            <div><span style={{ color: "var(--text3)" }}>bail:</span> <span style={{ color: "var(--green)" }}>false</span></div>
          </div>
        </div>
      </div>

      <div className="section-header">
        <div className="section-title">Test Cases ({mockCases.length})</div>
      </div>
      <table className="data-table" style={{ background: "var(--bg2)", borderRadius: "var(--radius)", overflow: "hidden" }}>
        <thead><tr><th>#</th><th>Name</th><th>Type</th><th>Timeout</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          {mockCases.map((tc, i) => (
            <tr key={tc._id}>
              <td style={{ fontFamily: "var(--font-mono)", color: "var(--text3)", fontSize: 12 }}>{String(i + 1).padStart(2, "0")}</td>
              <td style={{ fontWeight: 500 }}>{tc.name}</td>
              <td>{typeBadge(tc.type)}</td>
              <td><span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text2)" }}>{tc.timeout}ms</span></td>
              <td><span className={`badge ${tc.isActive ? "badge-passed" : "badge-cancelled"}`}>{tc.isActive ? "Active" : "Disabled"}</span></td>
              <td>
                <div style={{ display: "flex", gap: 6 }}>
                  <button className="btn btn-ghost btn-sm">✏ Edit</button>
                  <button className="btn btn-danger btn-sm">🗑</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {showAddCase && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowAddCase(false)}>
          <div className="modal" style={{ width: 600 }}>
            <div className="modal-title">Add Test Case</div>
            <div className="modal-subtitle">Write a test case for this suite</div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Test Name *</label>
                <input className="form-input" placeholder="Should return 200 OK" value={caseForm.name} onChange={e => setCaseForm({ ...caseForm, name: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Type</label>
                <select className="form-select" value={caseForm.type} onChange={e => setCaseForm({ ...caseForm, type: e.target.value })}>
                  {["unit", "api", "integration", "e2e"].map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Test Code</label>
              <textarea className="form-textarea" style={{ fontFamily: "var(--font-mono)", fontSize: 12, minHeight: 140, background: "var(--bg)", color: "var(--accent)" }}
                value={caseForm.code} onChange={e => setCaseForm({ ...caseForm, code: e.target.value })} />
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setShowAddCase(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={() => setShowAddCase(false)}>Add Test Case</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── TEST RUNS PAGE ───────────────────────────────────────────────────────────
function TestRunsPage() {
  const [selectedRun, setSelectedRun] = useState(null);
  const [filter, setFilter] = useState("all");
  const [showTrigger, setShowTrigger] = useState(false);

  const statuses = ["all", "passed", "failed", "running", "queued", "cancelled"];
  const filtered = TEST_RUNS.filter(r => filter === "all" || r.status === filter);

  if (selectedRun) return <RunDetail run={selectedRun} onBack={() => setSelectedRun(null)} />;

  return (
    <div className="page-scroll">
      <div style={{ display: "flex", gap: 12, marginBottom: 20, alignItems: "center", flexWrap: "wrap" }}>
        <div className="tabs">
          {statuses.map(s => <div key={s} className={`tab ${filter === s ? "active" : ""}`} onClick={() => setFilter(s)}>{s.toUpperCase()}</div>)}
        </div>
        <div style={{ marginLeft: "auto" }}>
          <button className="btn btn-primary" onClick={() => setShowTrigger(true)}>▶ Trigger Run</button>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <table className="data-table">
          <thead><tr><th>Run ID</th><th>Suite</th><th>Project</th><th>Status</th><th>Results</th><th>Pass Rate</th><th>Duration</th><th>Branch</th><th>By</th><th>When</th></tr></thead>
          <tbody>
            {filtered.map(run => (
              <tr key={run._id} onClick={() => setSelectedRun(run)}>
                <td><span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text3)" }}>#{run._id}</span></td>
                <td>
                  <div style={{ fontWeight: 500, fontSize: 13 }}>{run.testSuite.name}</div>
                  <div>{typeBadge(run.testSuite.type)}</div>
                </td>
                <td>
                  <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ width: 8, height: 8, borderRadius: 2, background: run.project.color, flexShrink: 0 }} />
                    <span style={{ fontSize: 13 }}>{run.project.name}</span>
                  </span>
                </td>
                <td>{statusBadge(run.status)}</td>
                <td>
                  <div style={{ display: "flex", gap: 8, fontFamily: "var(--font-mono)", fontSize: 12 }}>
                    <span style={{ color: "var(--green)" }}>✓{run.summary.passed}</span>
                    {run.summary.failed > 0 && <span style={{ color: "var(--red)" }}>✗{run.summary.failed}</span>}
                    <span style={{ color: "var(--text3)" }}>/{run.summary.total}</span>
                  </div>
                </td>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div className="progress-bar" style={{ width: 60 }}>
                      <div className="progress-fill" style={{ width: `${run.summary.passRate}%`, background: run.summary.passRate >= 90 ? "var(--green)" : run.summary.passRate >= 70 ? "var(--amber)" : "var(--red)" }} />
                    </div>
                    <span style={{ fontSize: 12, fontFamily: "var(--font-mono)", color: run.summary.passRate >= 90 ? "var(--green)" : run.summary.passRate >= 70 ? "var(--amber)" : "var(--red)" }}>{run.summary.passRate}%</span>
                  </div>
                </td>
                <td><span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text2)" }}>{fmtDuration(run.summary.duration)}</span></td>
                <td><span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text3)" }}>{run.branch}</span></td>
                <td style={{ color: "var(--text2)", fontSize: 12 }}>{run.triggeredBy.name}</td>
                <td style={{ color: "var(--text3)", fontSize: 12 }}>{timeAgo(run.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showTrigger && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowTrigger(false)}>
          <div className="modal">
            <div className="modal-title">Trigger Test Run</div>
            <div className="modal-subtitle">Select a suite and environment to run</div>
            <div className="form-group">
              <label className="form-label">Project</label>
              <select className="form-select"><option>E-Commerce API</option><option>Auth Service</option></select>
            </div>
            <div className="form-group">
              <label className="form-label">Test Suite</label>
              <select className="form-select">{SUITES.map(s => <option key={s._id}>{s.name}</option>)}</select>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Environment</label>
                <select className="form-select"><option>development</option><option>staging</option><option>production</option></select>
              </div>
              <div className="form-group">
                <label className="form-label">Branch</label>
                <input className="form-input" defaultValue="main" />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setShowTrigger(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={() => setShowTrigger(false)}>▶ Start Run</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── RUN DETAIL ───────────────────────────────────────────────────────────────
function RunDetail({ run, onBack }) {
  const mockResults = [
    { testCaseName: "GET /products returns 200", type: "api", status: "passed", duration: 142, assertions: [{ description: "Status should be 200", passed: true }] },
    { testCaseName: "POST /products creates item", type: "api", status: "passed", duration: 235, assertions: [{ description: "Status should be 201", passed: true }, { description: "Body contains id", passed: true }] },
    { testCaseName: "DELETE /products/:id removes item", type: "api", status: run.status === "failed" ? "failed" : "passed", duration: 198, assertions: [{ description: "Status should be 204", passed: run.status !== "failed" }], error: run.status === "failed" ? { message: "Expected 204 but received 403 - Forbidden" } : null },
    { testCaseName: "Unauthorized access returns 401", type: "api", status: "passed", duration: 87, assertions: [{ description: "Status should be 401", passed: true }] },
  ];

  return (
    <div className="page-scroll">
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
        <button className="btn btn-ghost btn-sm" onClick={onBack}>← Back</button>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <h2 style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 700 }}>{run.testSuite.name}</h2>
            {statusBadge(run.status)}
          </div>
          <div style={{ fontSize: 12, color: "var(--text2)", marginTop: 2 }}>
            Run #{run._id} · {run.environment} · {run.branch} · {timeAgo(run.createdAt)}
          </div>
        </div>
        {run.status === "running" && <button className="btn btn-danger btn-sm">■ Cancel</button>}
      </div>

      <div className="stats-grid" style={{ marginBottom: 24 }}>
        {[
          { label: "Total Tests", val: run.summary.total, cls: "accent" },
          { label: "Passed", val: run.summary.passed, cls: "green" },
          { label: "Failed", val: run.summary.failed, cls: "red" },
          { label: "Pass Rate", val: `${run.summary.passRate}%`, cls: run.summary.passRate >= 90 ? "green" : "red" },
        ].map(({ label, val, cls }) => (
          <div key={label} className={`stat-card ${cls}`}>
            <div className="stat-label">{label}</div>
            <div className={`stat-value ${cls}`}>{val}</div>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div className="section-title" style={{ marginBottom: 16 }}>Test Results</div>
        {mockResults.map((r, i) => (
          <div key={i} className={`result-item ${r.status}`}>
            <span style={{ fontSize: 16 }}>{r.status === "passed" ? "✅" : r.status === "failed" ? "❌" : "⏭"}</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 500, fontSize: 13 }}>{r.testCaseName}</div>
              <div style={{ fontSize: 12, color: "var(--text2)", marginTop: 2 }}>
                {r.assertions.length} assertion(s)
                {r.error && <span style={{ color: "var(--red)", marginLeft: 8 }}>— {r.error.message}</span>}
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center", flexShrink: 0 }}>
              {typeBadge(r.type)}
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text2)" }}>{r.duration}ms</span>
            </div>
          </div>
        ))}
      </div>

      {run.status === "failed" && (
        <div className="card">
          <div className="section-title" style={{ marginBottom: 12, color: "var(--red)" }}>❌ Failure Details</div>
          <div className="code-block">Expected: 204 No Content{"\n"}Received: 403 Forbidden{"\n\n"}Error: Request failed with status code 403{"\n"}    at runApiTest (testExecutionService.js:142){"\n"}    at executeTestCase (testExecutionService.js:89)</div>
        </div>
      )}
    </div>
  );
}

// ─── REPORTS PAGE ─────────────────────────────────────────────────────────────
function ReportsPage() {
  const [days, setDays] = useState(30);
  const completed = TEST_RUNS.filter(r => ["passed", "failed"].includes(r.status));
  const passCount = completed.filter(r => r.status === "passed").length;
  const failCount = completed.filter(r => r.status === "failed").length;
  const passRate = completed.length ? Math.round((passCount / completed.length) * 100) : 0;

  return (
    <div className="page-scroll">
      <div style={{ display: "flex", gap: 10, marginBottom: 24 }}>
        {[7, 14, 30, 90].map(d => (
          <button key={d} className={`btn ${days === d ? "btn-primary" : "btn-ghost"} btn-sm`} onClick={() => setDays(d)}>
            {d}d
          </button>
        ))}
        <button className="btn btn-ghost btn-sm" style={{ marginLeft: "auto" }}>⬇ Export</button>
      </div>

      <div className="stats-grid" style={{ marginBottom: 24 }}>
        <div className="stat-card accent">
          <div className="stat-label">Total Runs</div>
          <div className="stat-value accent">{completed.length}</div>
          <div className="stat-sub">Last {days} days</div>
        </div>
        <div className="stat-card green">
          <div className="stat-label">Passed</div>
          <div className="stat-value green">{passCount}</div>
          <div className="stat-sub">Successful runs</div>
        </div>
        <div className="stat-card red">
          <div className="stat-label">Failed</div>
          <div className="stat-value red">{failCount}</div>
          <div className="stat-sub">Need attention</div>
        </div>
        <div className="stat-card purple">
          <div className="stat-label">Avg Pass Rate</div>
          <div className="stat-value purple">{passRate}%</div>
          <div className="stat-sub">Across all suites</div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 24 }}>
        <div className="card">
          <div className="section-title" style={{ marginBottom: 16 }}>Pass Rate Over Time</div>
          <MiniBarChart data={DAILY_TREND} />
          <div style={{ display: "flex", gap: 16, marginTop: 12, fontSize: 12, color: "var(--text2)" }}>
            {[{ c: "var(--green)", l: "Passed" }, { c: "var(--red)", l: "Failed" }].map(({ c, l }) => (
              <span key={l} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                <span style={{ width: 10, height: 10, borderRadius: 2, background: c, display: "inline-block" }} />{l}
              </span>
            ))}
          </div>
        </div>
        <div className="card">
          <div className="section-title" style={{ marginBottom: 16 }}>By Test Type</div>
          {[
            { type: "unit", rate: 99, runs: 67 },
            { type: "api", rate: 94, runs: 60 },
            { type: "integration", rate: 87, runs: 31 },
            { type: "e2e", rate: 77, runs: 22 },
          ].map(({ type, rate, runs }) => (
            <div key={type} style={{ marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 6 }}>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>{typeBadge(type)}<span style={{ color: "var(--text2)" }}>{runs} runs</span></div>
                <span style={{ fontFamily: "var(--font-mono)", color: rate >= 90 ? "var(--green)" : rate >= 80 ? "var(--amber)" : "var(--red)", fontWeight: 600 }}>{rate}%</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${rate}%`, background: rate >= 90 ? "var(--green)" : rate >= 80 ? "var(--amber)" : "var(--red)" }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="section-header">
          <div className="section-title">Completed Runs</div>
          <span style={{ fontSize: 12, color: "var(--text2)" }}>{completed.length} total</span>
        </div>
        <table className="data-table">
          <thead><tr><th>Suite</th><th>Project</th><th>Status</th><th>Pass Rate</th><th>Duration</th><th>Environment</th><th>Date</th></tr></thead>
          <tbody>
            {completed.map(run => (
              <tr key={run._id}>
                <td>
                  <div style={{ fontWeight: 500 }}>{run.testSuite.name}</div>
                  <div>{typeBadge(run.testSuite.type)}</div>
                </td>
                <td style={{ fontSize: 13 }}>{run.project.name}</td>
                <td>{statusBadge(run.status)}</td>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div className="progress-bar" style={{ width: 50 }}>
                      <div className="progress-fill" style={{ width: `${run.summary.passRate}%`, background: run.summary.passRate >= 90 ? "var(--green)" : run.summary.passRate >= 70 ? "var(--amber)" : "var(--red)" }} />
                    </div>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text2)" }}>{run.summary.passRate}%</span>
                  </div>
                </td>
                <td><span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text2)" }}>{fmtDuration(run.summary.duration)}</span></td>
                <td><span className="tag">{run.environment}</span></td>
                <td style={{ color: "var(--text3)", fontSize: 12 }}>{timeAgo(run.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── SETTINGS PAGE ────────────────────────────────────────────────────────────
function SettingsPage() {
  const [activeTab, setActiveTab] = useState("profile");

  return (
    <div className="page-scroll">
      <div className="tabs" style={{ marginBottom: 24 }}>
        {["profile", "notifications", "security", "api"].map(t => (
          <div key={t} className={`tab ${activeTab === t ? "active" : ""}`} onClick={() => setActiveTab(t)}>{t.charAt(0).toUpperCase() + t.slice(1)}</div>
        ))}
      </div>

      {activeTab === "profile" && (
        <div style={{ maxWidth: 520 }}>
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="section-title" style={{ marginBottom: 20 }}>Profile Information</div>
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 24 }}>
              <div className="avatar" style={{ width: 64, height: 64, fontSize: 24 }}>A</div>
              <div>
                <div style={{ fontWeight: 600 }}>Ahmed Khan</div>
                <div style={{ fontSize: 13, color: "var(--text2)" }}>demo@autotest.dev</div>
                <button className="btn btn-ghost btn-sm" style={{ marginTop: 8 }}>Change Avatar</button>
              </div>
            </div>
            <div className="form-group"><label className="form-label">Full Name</label><input className="form-input" defaultValue="Ahmed Khan" /></div>
            <div className="form-group"><label className="form-label">Email</label><input className="form-input" defaultValue="demo@autotest.dev" /></div>
            <div className="form-group">
              <label className="form-label">Role</label>
              <select className="form-select"><option>developer</option><option>tester</option><option>admin</option><option>viewer</option></select>
            </div>
            <button className="btn btn-primary">Save Changes</button>
          </div>
        </div>
      )}

      {activeTab === "notifications" && (
        <div style={{ maxWidth: 520 }}>
          <div className="card">
            <div className="section-title" style={{ marginBottom: 20 }}>Notification Preferences</div>
            {[
              { label: "Email Notifications", sub: "Receive email alerts for test results", key: "email" },
              { label: "Test Failure Alerts", sub: "Get notified immediately when tests fail", key: "failures" },
              { label: "Weekly Report", sub: "Receive a weekly summary of your test activity", key: "weekly" },
            ].map(({ label, sub, key }) => (
              <div key={key} style={{ display: "flex", alignItems: "center", gap: 16, padding: "16px 0", borderBottom: "1px solid var(--border)" }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 500, fontSize: 14 }}>{label}</div>
                  <div style={{ fontSize: 12, color: "var(--text2)", marginTop: 2 }}>{sub}</div>
                </div>
                <div style={{ width: 44, height: 24, borderRadius: 12, background: key === "weekly" ? "var(--bg4)" : "var(--accent)", cursor: "pointer", display: "flex", alignItems: "center", padding: 2 }}>
                  <div style={{ width: 20, height: 20, borderRadius: "50%", background: "#fff", transition: "transform 0.2s", transform: key === "weekly" ? "translateX(0)" : "translateX(20px)" }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "security" && (
        <div style={{ maxWidth: 520 }}>
          <div className="card">
            <div className="section-title" style={{ marginBottom: 20 }}>Change Password</div>
            <div className="form-group"><label className="form-label">Current Password</label><input className="form-input" type="password" placeholder="••••••••" /></div>
            <div className="form-group"><label className="form-label">New Password</label><input className="form-input" type="password" placeholder="••••••••" /></div>
            <div className="form-group"><label className="form-label">Confirm New Password</label><input className="form-input" type="password" placeholder="••••••••" /></div>
            <button className="btn btn-primary">Update Password</button>
          </div>
        </div>
      )}

      {activeTab === "api" && (
        <div style={{ maxWidth: 560 }}>
          <div className="card">
            <div className="section-title" style={{ marginBottom: 8 }}>API Keys</div>
            <div style={{ fontSize: 13, color: "var(--text2)", marginBottom: 20 }}>Use API keys to trigger test runs programmatically or integrate with CI/CD pipelines.</div>
            <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
              <input className="form-input" readOnly value="at_live_••••••••••••••••••••••••••••" style={{ fontFamily: "var(--font-mono)", fontSize: 12 }} />
              <button className="btn btn-ghost">Copy</button>
              <button className="btn btn-danger btn-sm">Revoke</button>
            </div>
            <button className="btn btn-primary">+ Generate New Key</button>
            <div className="divider" />
            <div className="section-title" style={{ marginBottom: 12 }}>Webhook URL</div>
            <input className="form-input" readOnly defaultValue="https://api.autotest.dev/webhooks/abc123" style={{ fontFamily: "var(--font-mono)", fontSize: 12 }} />
          </div>
        </div>
      )}
    </div>
  );
}

// ─── SHELL / ROUTER ───────────────────────────────────────────────────────────
const NAV = [
  { id: "dashboard", icon: "◈", label: "Dashboard", section: "main" },
  { id: "projects", icon: "📁", label: "Projects", section: "main" },
  { id: "suites", icon: "🧪", label: "Test Suites", section: "main" },
  { id: "runs", icon: "▶", label: "Test Runs", section: "main", badge: TEST_RUNS.filter(r => r.status === "running").length || null },
  { id: "reports", icon: "📊", label: "Reports", section: "main" },
  { id: "settings", icon: "⚙", label: "Settings", section: "bottom" },
];

const PAGE_TITLES = {
  dashboard: "Dashboard",
  projects: "Projects",
  suites: "Test Suites",
  runs: "Test Runs",
  reports: "Reports",
  settings: "Settings",
};

export default function App() {
  const [authed, setAuthed] = useState(false);
  const [page, setPage] = useState("dashboard");

  if (!authed) return <AuthPage onLogin={() => setAuthed(true)} />;

  const mainNav = NAV.filter(n => n.section === "main");
  const bottomNav = NAV.filter(n => n.section === "bottom");

  const renderPage = () => {
    switch (page) {
      case "dashboard": return <DashboardPage onNavigate={setPage} />;
      case "projects": return <ProjectsPage onNavigate={setPage} />;
      case "suites": return <TestSuitesPage onNavigate={setPage} />;
      case "runs": return <TestRunsPage onNavigate={setPage} />;
      case "reports": return <ReportsPage />;
      case "settings": return <SettingsPage />;
      default: return <DashboardPage onNavigate={setPage} />;
    }
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-icon">⚡</div>
          <div className="logo-text">Auto<span>Test</span></div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">Navigation</div>
          {mainNav.map(n => (
            <div key={n.id} className={`nav-item ${page === n.id ? "active" : ""}`} onClick={() => setPage(n.id)}>
              <span className="nav-icon">{n.icon}</span>
              {n.label}
              {n.badge ? <span className="nav-badge">{n.badge}</span> : null}
            </div>
          ))}
          <div className="nav-section-label" style={{ marginTop: 20 }}>Account</div>
          {bottomNav.map(n => (
            <div key={n.id} className={`nav-item ${page === n.id ? "active" : ""}`} onClick={() => setPage(n.id)}>
              <span className="nav-icon">{n.icon}</span>
              {n.label}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer" onClick={() => setPage("settings")}>
          <div className="avatar">A</div>
          <div className="user-info">
            <div className="user-name">Ahmed Khan</div>
            <div className="user-role">Developer</div>
          </div>
          <span style={{ color: "var(--text3)", fontSize: 12 }}>⚙</span>
        </div>
      </aside>

      <div className="main-content">
        <header className="topbar">
          <div className="topbar-title">{PAGE_TITLES[page]}</div>
          <div className="topbar-actions">
            {TEST_RUNS.some(r => r.status === "running") && (
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--accent)", background: "var(--accent-glow)", border: "1px solid rgba(0,212,255,0.2)", borderRadius: "var(--radius-sm)", padding: "5px 12px" }}>
                <span className="live-dot" />
                Live Run Active
              </div>
            )}
            <button className="btn btn-ghost btn-icon" title="Notifications">🔔</button>
          </div>
        </header>

        {renderPage()}
      </div>
    </div>
  );
}
