#!/usr/bin/env node
/**
 * PassForAI Passport — Single-File Offline Interactive HTML Builder
 *
 * Produces dist/passforai-passport-offline.html:
 * - Zero external network requests, fonts, or scripts
 * - Works via file:// on Windows, macOS, Linux, iOS, and Android
 * - Full bilingual switch (EN / Traditional Chinese), all 6 modules,
 *   all 4 interactive drill types, Pass Stamps, Checklists, and JSON backup/restore
 * - Graceful in-memory fallback banner when file:// restricts localStorage
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const LOCALES_DIR = path.join(ROOT, 'content', 'locales');
const DIST_DIR = path.join(ROOT, 'dist');
const WEB_DOWNLOADS = path.join(ROOT, 'web', 'public', 'downloads');

function loadLocale(locale) {
  const ui = JSON.parse(fs.readFileSync(path.join(LOCALES_DIR, locale, 'ui.json'), 'utf8'));
  const modDir = path.join(LOCALES_DIR, locale, 'modules');
  const modules = fs
    .readdirSync(modDir)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => JSON.parse(fs.readFileSync(path.join(modDir, f), 'utf8')));
  return { ui, modules };
}

const enData = loadLocale('en');
const zhData = loadLocale('zh-Hant');

const logoPath = path.join(ROOT, 'web', 'public', 'brand', 'logo-mark.svg');
const logoSvg = fs.existsSync(logoPath)
  ? fs.readFileSync(logoPath, 'utf8').replace(/\s+/g, ' ').trim()
  : '<svg viewBox="0 0 32 32" width="28" height="28"><circle cx="16" cy="16" r="14" fill="none" stroke="#0077b6" stroke-width="2.5"/></svg>';

const payload = JSON.stringify({ en: enData, 'zh-Hant': zhData })
  .replace(/<\/script/gi, '<\\/script')
  .replace(/<!--/g, '<\\!--');

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>PassForAI Passport — Offline Edition</title>
<script>
try {
  var cs = localStorage.getItem('color-scheme');
  if (cs === 'light' || cs === 'dark') {
    document.querySelector('meta[name="color-scheme"]').setAttribute('content', cs);
  }
} catch (e) {}
</script>
<style>
:root {
  color-scheme: light dark;
  --bg: light-dark(#faf9f6, #0b0d10);
  --surface: light-dark(#f2f1ec, #12151a);
  --ink: light-dark(#141518, #eff1f5);
  --ink-2: light-dark(#4e535f, #959ca8);
  --ink-3: light-dark(#595f6d, #8d95a5);
  --rule: light-dark(rgb(20 21 24 / 0.12), rgb(255 255 255 / 0.12));
  --rule-strong: light-dark(rgb(20 21 24 / 0.24), rgb(255 255 255 / 0.24));
  --ocean: light-dark(#005f94, #63c5f2);
  --teal: light-dark(#007569, #45d9c5);
  --amber: light-dark(#945308, #fbb767);
  --coral: light-dark(#bd1f47, #ff7d9b);
  --pfa-ocean: #0077b6;
  --pfa-teal: #00a896;
  --pfa-amber: #f9a03f;
  --pfa-coral: #ef476f;
  --accent: var(--ocean);
  --accent-raw: var(--pfa-ocean);
}
:root:has(> head > meta[name="color-scheme"][content="dark"]) { color-scheme: dark; }
:root:has(> head > meta[name="color-scheme"][content="light"]) { color-scheme: light; }
[data-accent="ocean"] { --accent: var(--ocean); --accent-raw: var(--pfa-ocean); }
[data-accent="teal"] { --accent: var(--teal); --accent-raw: var(--pfa-teal); }
[data-accent="amber"] { --accent: var(--amber); --accent-raw: var(--pfa-amber); }
[data-accent="coral"] { --accent: var(--coral); --accent-raw: var(--pfa-coral); }
*, *::before, *::after { box-sizing: border-box; }
body {
  margin: 0;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--bg);
  color: var(--ink);
  font-family: system-ui, -apple-system, "Segoe UI", "Microsoft JhengHei", "PingFang TC", sans-serif;
  line-height: 1.75;
}
main { flex: 1; }
h1, h2, h3 { margin: 0; line-height: 1.28; }
p { margin: 0; }
button {
  font: inherit;
  color: inherit;
  background: transparent;
  border: 1px solid var(--rule-strong);
  padding: 8px 14px;
  cursor: pointer;
  min-block-size: 38px;
}
button:hover { border-color: var(--ink); }
button:focus-visible, a:focus-visible { outline: 2px solid var(--ocean); outline-offset: 2px; }
.btn-primary { background: var(--ink); color: var(--bg); border-color: var(--ink); font-weight: 600; }
.btn-secondary { background: transparent; color: var(--ink); border-color: var(--rule-strong); font-weight: 600; }
.shell { width: 100%; max-width: 1180px; margin-inline: auto; padding-inline: clamp(16px, 4vw, 40px); }
header {
  position: sticky; top: 0; z-index: 20;
  background: var(--bg); border-bottom: 1px solid var(--rule);
}
.head-bar {
  display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap;
  padding-block: 12px;
}
.brand { display: inline-flex; align-items: center; gap: 10px; font-weight: 700; cursor: pointer; border: 0; padding: 0; }
.brand svg { width: 26px; height: 26px; }
.nav-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.nav-btn { border: 0; border-bottom: 2px solid transparent; padding: 6px 8px; color: var(--ink-2); font-weight: 600; }
.nav-btn[aria-current="page"] { color: var(--ink); border-bottom-color: var(--ocean); }
.ctrl-btn { padding: 6px 10px; font-size: 0.85rem; color: var(--ink-2); }
.masthead { padding-block: 32px 24px; border-bottom: 1px solid var(--rule-strong); }
.masthead h1 { font-size: clamp(1.75rem, 3.2vw, 2.5rem); margin-bottom: 10px; }
.lead { color: var(--ink-2); max-width: 68ch; }
.banner { padding: 12px 16px; background: var(--surface); border-inline-start: 3px solid var(--pfa-amber); font-size: 0.9rem; color: var(--ink-2); margin-top: 16px; }
.telemetry { display: flex; flex-wrap: wrap; gap: 16px 32px; padding-block: 14px; border-bottom: 1px solid var(--rule); color: var(--ink-2); font-size: 0.9rem; }
.telemetry strong { color: var(--ink); margin-inline-end: 6px; }
.grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; padding-block: 28px; }
.card { border: 1px solid var(--rule); padding: 20px; display: flex; flex-direction: column; gap: 10px; background: var(--bg); }
.card[data-earned="true"] { border-color: var(--accent); background: color-mix(in oklab, var(--accent-raw) 7%, var(--bg)); }
.dot { display: inline-block; width: 9px; height: 9px; border-radius: 50%; background: var(--accent-raw); margin-inline-end: 8px; }
.pill { display: inline-block; padding: 2px 8px; border: 1px solid var(--rule-strong); font-size: 0.78rem; font-weight: 600; color: var(--ink-2); }
.pill[data-earned="true"] { border-color: var(--accent); color: var(--accent); }
.tabs { display: flex; gap: 16px; border-bottom: 1px solid var(--rule); margin-top: 20px; flex-wrap: wrap; }
.tab { border: 0; border-bottom: 2px solid transparent; padding: 10px 4px; color: var(--ink-2); font-weight: 600; }
.tab[aria-selected="true"] { color: var(--ink); border-bottom-color: var(--accent); }
.stepper { display: flex; flex-wrap: wrap; gap: 8px; padding-block: 20px; border-bottom: 1px solid var(--rule); margin-bottom: 24px; }
.step-dot { min-width: 38px; padding: 4px 10px; font-weight: 600; color: var(--ink-2); border-color: var(--rule); }
.step-dot[aria-current="step"] { border-color: var(--ink); color: var(--ink); background: var(--surface); }
.step-dot[data-status="pass"] { border-color: var(--teal); color: var(--teal); }
.step-dot[data-status="fail"] { border-color: var(--coral); color: var(--coral); }
.box { border: 1px solid var(--rule-strong); background: var(--surface); padding: 18px; margin-block: 16px; }
.seg-list { display: flex; flex-direction: column; gap: 10px; }
.seg-btn, .opt-btn { width: 100%; text-align: start; background: var(--bg); border: 1px solid var(--rule); padding: 12px 14px; line-height: 1.65; }
.seg-btn[aria-pressed="true"] { border-color: var(--pfa-amber); background: color-mix(in oklab, var(--pfa-amber) 14%, var(--bg)); }
.seg-btn[data-mode="redact"][aria-pressed="true"] { border-color: var(--ink); text-decoration: line-through; }
.opt-btn[aria-pressed="true"] { border-color: var(--ocean); background: color-mix(in oklab, var(--pfa-ocean) 10%, var(--bg)); }
[data-result="correct"] { border-color: var(--teal) !important; background: color-mix(in oklab, var(--pfa-teal) 12%, var(--bg)) !important; text-decoration: none !important; }
[data-result="wrong"], [data-result="missed"] { border-color: var(--coral) !important; background: color-mix(in oklab, var(--pfa-coral) 12%, var(--bg)) !important; text-decoration: none !important; }
.note { font-size: 0.86rem; color: var(--ink-2); margin-top: 6px; padding-inline-start: 10px; border-inline-start: 2px solid var(--rule-strong); }
.diff-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
.diff-pane { border: 1px solid var(--rule); background: var(--bg); padding: 12px; display: flex; flex-direction: column; gap: 8px; }
.feedback { border: 1px solid var(--rule-strong); background: var(--surface); padding: 18px; margin-top: 20px; display: flex; flex-direction: column; gap: 12px; }
.actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 16px; }
.cl-list { list-style: none; padding: 0; margin: 16px 0 0; border-top: 1px solid var(--rule); }
.cl-item { padding-block: 14px; border-bottom: 1px solid var(--rule); display: grid; grid-template-columns: 24px 1fr; gap: 12px; }
.cl-box { width: 18px; height: 18px; border: 1.5px solid var(--rule-strong); margin-top: 4px; }
footer { border-top: 1px solid var(--rule); padding-block: 24px; margin-top: 40px; font-size: 0.85rem; color: var(--ink-2); }
dialog { max-width: 440px; padding: 22px; border: 1px solid var(--rule-strong); background: var(--bg); color: var(--ink); }
@media (max-width: 820px) { .grid-2, .diff-grid { grid-template-columns: 1fr; } }
@media print {
  header, footer, .no-print, .actions, .tabs, .stepper { display: none !important; }
  body { background: #fff; color: #111; }
}
</style>
</head>
<body>
<header class="no-print">
  <div class="shell head-bar">
    <button type="button" class="brand" id="btn-home">${logoSvg}<span id="brand-title">PassForAI Passport</span></button>
    <nav class="nav-row" aria-label="Primary">
      <button type="button" class="nav-btn" data-view="home" id="nav-modules">Modules</button>
      <button type="button" class="nav-btn" data-view="passport" id="nav-passport">My Passport</button>
      <button type="button" class="nav-btn" data-view="checklists" id="nav-checklists">Checklists</button>
    </nav>
    <div class="nav-row">
      <button type="button" class="ctrl-btn" id="btn-lang">繁中</button>
      <button type="button" class="ctrl-btn" id="btn-theme">Theme</button>
    </div>
  </div>
</header>

<main class="shell" id="app"></main>

<dialog id="dlg-reset">
  <h2 id="dlg-title" style="margin-bottom: 10px;"></h2>
  <p id="dlg-body" style="color: var(--ink-2); margin-bottom: 18px;"></p>
  <div class="actions">
    <button type="button" class="btn-primary" id="dlg-ok"></button>
    <button type="button" class="btn-secondary" id="dlg-cancel"></button>
  </div>
</dialog>
<input type="file" id="file-import" accept="application/json,.json" hidden>

<footer>
  <div class="shell" id="footer-text"></div>
</footer>

<script id="pfa-offline-data" type="application/json">${payload}</script>
<script>
(function () {
  var DATA = JSON.parse(document.getElementById('pfa-offline-data').textContent);
  var STORAGE_KEY = 'passforai-passport-progress-v1';
  var memProgress = { version: 1, attempts: {}, stamps: {} };
  var storageOk = false;
  try {
    localStorage.setItem('__pfa_t', '1');
    localStorage.removeItem('__pfa_t');
    storageOk = true;
  } catch (e) { storageOk = false; }

  function loadProg() {
    if (!storageOk) return memProgress;
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { version: 1, attempts: {}, stamps: {} };
      var p = JSON.parse(raw);
      if (p && p.version === 1) { memProgress = p; return p; }
    } catch (e) {}
    return { version: 1, attempts: {}, stamps: {} };
  }
  function saveProg(p) {
    memProgress = p;
    if (!storageOk) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); } catch (e) {}
  }

  var state = {
    locale: (navigator.language || '').toLowerCase().indexOf('zh') === 0 ? 'zh-Hant' : 'en',
    view: 'home',
    modIdx: 0,
    tab: 'briefing',
    drillIdx: 0,
    selected: {},
    submitted: false
  };

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function cur() { return DATA[state.locale]; }
  function isZh() { return state.locale === 'zh-Hant'; }

  function recordResult(mod, scenId, passed) {
    var prog = loadProg();
    prog.attempts[scenId] = { passed: passed, updatedAt: new Date().toISOString().slice(0, 10) };
    var ids = mod.scenarios.map(function (s) { return s.id; });
    var passedCount = ids.filter(function (id) { return prog.attempts[id] && prog.attempts[id].passed; }).length;
    var pct = Math.round((passedCount / ids.length) * 100);
    if (pct >= mod.stamp.pass_threshold_percent) {
      prog.stamps[mod.id] = {
        earnedAt: (prog.stamps[mod.id] && prog.stamps[mod.id].earnedAt) || new Date().toISOString().slice(0, 10),
        passedCount: passedCount,
        totalCount: ids.length
      };
    }
    saveProg(prog);
  }

  function renderHeader() {
    var ui = cur().ui;
    document.documentElement.lang = state.locale;
    document.getElementById('brand-title').textContent = ui.brand.name;
    document.getElementById('nav-modules').textContent = ui.nav.modules;
    document.getElementById('nav-passport').textContent = ui.nav.my_passport;
    document.getElementById('nav-checklists').textContent = ui.nav.checklists;
    document.getElementById('btn-lang').textContent = isZh() ? 'EN' : '繁中';
    document.getElementById('btn-theme').textContent = isZh() ? '切換深淺' : 'Theme';
    document.getElementById('footer-text').textContent = ui.footer.license_note + ' · ' + ui.footer.privacy_note;
    ['modules', 'passport', 'checklists'].forEach(function (k) {
      var el = document.getElementById('nav-' + k);
      var active = (k === 'modules' && (state.view === 'home' || state.view === 'module')) || state.view === k;
      if (active) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current');
    });
  }

  function renderHome() {
    var d = cur(), ui = d.ui, mods = d.modules, prog = loadProg();
    var totalScen = mods.reduce(function (s, m) { return s + m.scenarios.length; }, 0);
    var totalPassed = 0, stampsEarned = 0;
    mods.forEach(function (m) {
      m.scenarios.forEach(function (sc) { if (prog.attempts[sc.id] && prog.attempts[sc.id].passed) totalPassed++; });
      if (prog.stamps[m.id]) stampsEarned++;
    });

    var cards = mods.map(function (m, i) {
      var pCount = m.scenarios.filter(function (sc) { return prog.attempts[sc.id] && prog.attempts[sc.id].passed; }).length;
      var earned = !!prog.stamps[m.id];
      return '<article class="card" data-accent="' + esc(m.stamp.accent_token) + '" data-earned="' + earned + '">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;">' +
        '<span><span class="dot"></span>' + String(i + 1).padStart(2, '0') + '</span>' +
        '<span class="pill" data-earned="' + earned + '">' + esc(m.stamp.label) + '</span></div>' +
        '<h2 style="font-size:1.25rem;">' + esc(m.title) + '</h2>' +
        '<p style="color:var(--ink-2);font-size:0.93rem;">' + esc(m.subtitle) + '</p>' +
        '<div style="margin-top:auto;display:flex;justify-content:space-between;align-items:center;padding-top:10px;">' +
        '<span style="font-size:0.85rem;color:var(--ink-3);">' + pCount + ' / ' + m.scenarios.length + (isZh() ? ' 題通過' : ' passed') + '</span>' +
        '<button type="button" class="btn-secondary" data-open-mod="' + i + '">' + (isZh() ? '進入模組' : 'Open module') + '</button></div></article>';
    }).join('');

    return '<section class="masthead"><h1>' + esc(ui.hero.headline) + '</h1><p class="lead">' + esc(ui.hero.summary) + '</p>' +
      (!storageOk ? '<p class="banner">' + esc(ui.passport.offline_storage_fallback) + '</p>' : '') +
      '</section>' +
      '<div class="telemetry"><div><strong>' + stampsEarned + ' / ' + mods.length + '</strong>' + (isZh() ? '枚印章' : 'stamps') + '</div>' +
      '<div><strong>' + totalPassed + ' / ' + totalScen + '</strong>' + (isZh() ? '題通過' : 'drills passed') + '</div>' +
      '<div><strong>' + (isZh() ? '離線單檔版' : 'Offline Single-File') + '</strong>CC BY 4.0</div></div>' +
      '<div class="grid-2">' + cards + '</div>' +
      '<p class="banner">' + esc(ui.brand.self_assessment_notice) + '</p>';
  }

  function renderModule() {
    var d = cur(), ui = d.ui, mod = d.modules[state.modIdx], prog = loadProg();
    var pCount = mod.scenarios.filter(function (sc) { return prog.attempts[sc.id] && prog.attempts[sc.id].passed; }).length;
    var earned = !!prog.stamps[mod.id];

    var head = '<section class="masthead" data-accent="' + esc(mod.stamp.accent_token) + '">' +
      '<div class="actions no-print" style="margin-top:0;margin-bottom:14px;"><button type="button" class="btn-secondary" data-view-jump="home">' +
      (isZh() ? '← 返回模組列表' : '← All modules') + '</button></div>' +
      '<h1><span class="dot"></span>' + esc(mod.title) + '</h1><p class="lead">' + esc(mod.subtitle) + '</p>' +
      (mod.disclaimer ? '<p class="banner">' + esc(mod.disclaimer) + '</p>' : '') +
      '<div style="margin-top:14px;display:flex;gap:14px;align-items:center;">' +
      '<span class="pill" data-earned="' + earned + '">' + esc(mod.stamp.code) + ' · ' + esc(mod.stamp.label) + '</span>' +
      '<span style="color:var(--ink-2);font-size:0.9rem;">' + pCount + ' / ' + mod.scenarios.length + (isZh() ? ' 題通過' : ' passed') + '</span></div>' +
      '<div class="tabs no-print">' +
      '<button type="button" class="tab" data-tab="briefing" aria-selected="' + (state.tab === 'briefing') + '">' + (isZh() ? '1. 三分鐘導讀' : '1. Briefing') + '</button>' +
      '<button type="button" class="tab" data-tab="drills" aria-selected="' + (state.tab === 'drills') + '">' + (isZh() ? '2. 案例練習 (' + mod.scenarios.length + ')' : '2. Drills (' + mod.scenarios.length + ')') + '</button>' +
      '<button type="button" class="tab" data-tab="checklist" aria-selected="' + (state.tab === 'checklist') + '">' + (isZh() ? '3. 查核清單' : '3. Checklist') + '</button>' +
      '</div></section>';

    if (state.tab === 'briefing') {
      var secs = mod.briefing.sections.map(function (s) {
        return '<div style="padding-top:18px;border-top:1px solid var(--rule);margin-bottom:20px;"><h2 style="font-size:1.15rem;margin-bottom:6px;">' +
          esc(s.heading) + '</h2><p style="color:var(--ink-2);">' + esc(s.body) + '</p></div>';
      }).join('');
      return head + '<div style="max-width:72ch;padding-block:24px;"><p style="font-size:1.1rem;margin-bottom:22px;">' + esc(mod.briefing.lead) + '</p>' +
        secs + '<div class="box"><strong>' + (isZh() ? '一句重點' : 'Key point') + '</strong><p style="margin-top:6px;">' + esc(mod.briefing.key_takeaway) + '</p></div>' +
        '<div class="actions"><button type="button" class="btn-primary" data-tab="drills">' + (isZh() ? '開始練習' : 'Start Drills') + '</button></div></div>';
    }

    if (state.tab === 'checklist') {
      var items = mod.checklist.items.map(function (it) {
        return '<li class="cl-item"><span class="cl-box"></span><div><strong>' + esc(it.action) + '</strong><p style="color:var(--ink-2);font-size:0.92rem;margin-top:4px;">' + esc(it.why) + '</p></div></li>';
      }).join('');
      return head + '<div style="max-width:72ch;padding-block:24px;"><h2>' + esc(mod.checklist.title) + '</h2><p style="color:var(--ink-2);margin-top:8px;">' + esc(mod.checklist.intro) + '</p>' +
        '<ul class="cl-list">' + items + '</ul><div class="actions no-print"><button type="button" class="btn-primary" id="btn-print-now">' + (isZh() ? '列印清單' : 'Print checklist') + '</button></div></div>';
    }

    // Drills tab
    var sc = mod.scenarios[state.drillIdx];
    var stepper = mod.scenarios.map(function (s, idx) {
      var att = prog.attempts[s.id];
      var st = att ? (att.passed ? 'pass' : 'fail') : '';
      return '<button type="button" class="step-dot" data-drill-jump="' + idx + '" ' +
        (idx === state.drillIdx ? 'aria-current="step" ' : '') + (st ? 'data-status="' + st + '"' : '') + '>' + String(idx + 1).padStart(2, '0') + '</button>';
    }).join('');

    var matHtml = '';
    if (sc.drill_type === 'highlight-flag') {
      matHtml = '<div class="seg-list">' + sc.material.segments.map(function (seg) {
        var sel = !!state.selected[seg.id];
        var res = '';
        if (state.submitted) {
          if (sel && seg.is_flawed) res = 'correct';
          else if (!sel && seg.is_flawed) res = 'missed';
          else if (sel && !seg.is_flawed) res = 'wrong';
        }
        return '<div><button type="button" class="seg-btn" data-toggle-id="' + esc(seg.id) + '" aria-pressed="' + sel + '" ' + (res ? 'data-result="' + res + '"' : '') + '>' + esc(seg.text) + '</button>' +
          (state.submitted ? '<p class="note">' + esc(seg.note) + '</p>' : '') + '</div>';
      }).join('') + '</div>';
    } else if (sc.drill_type === 'redact-lab') {
      matHtml = '<div class="seg-list">' + sc.material.blocks.map(function (blk) {
        var sel = !!state.selected[blk.id];
        var res = '';
        if (state.submitted) {
          if (sel && blk.must_redact) res = 'correct';
          else if (!sel && blk.must_redact) res = 'missed';
          else if (sel && !blk.must_redact) res = 'wrong';
        }
        return '<div><button type="button" class="seg-btn" data-mode="redact" data-toggle-id="' + esc(blk.id) + '" aria-pressed="' + sel + '" ' + (res ? 'data-result="' + res + '"' : '') + '>' + esc(blk.text) + '</button>' +
          (state.submitted ? '<p class="note">' + esc(blk.note) + '</p>' : '') + '</div>';
      }).join('') + '</div>';
    } else if (sc.drill_type === 'framing-diff') {
      matHtml = '<div class="diff-grid">' +
        '<div class="diff-pane"><strong style="color:var(--accent);">' + esc(sc.material.variant_a.label) + '</strong><p style="background:var(--surface);padding:8px;">' + esc(sc.material.variant_a.user_prompt) + '</p><p style="color:var(--ink-2);">' + esc(sc.material.variant_a.ai_reply) + '</p></div>' +
        '<div class="diff-pane"><strong style="color:var(--accent);">' + esc(sc.material.variant_b.label) + '</strong><p style="background:var(--surface);padding:8px;">' + esc(sc.material.variant_b.user_prompt) + '</p><p style="color:var(--ink-2);">' + esc(sc.material.variant_b.ai_reply) + '</p></div></div>';
    } else {
      matHtml = '<div style="white-space:pre-wrap;font-size:0.95rem;">' + esc(sc.material.excerpt) + '</div>';
    }

    var optsHtml = '';
    if (sc.options) {
      optsHtml = '<div class="seg-list" style="margin-top:16px;">' + sc.options.map(function (o) {
        var sel = !!state.selected[o.id];
        var res = '';
        if (state.submitted) {
          if (o.is_correct) res = 'correct';
          else if (sel) res = 'wrong';
        }
        return '<button type="button" class="opt-btn" data-opt-pick="' + esc(o.id) + '" aria-pressed="' + sel + '" ' + (res ? 'data-result="' + res + '"' : '') + '>' +
          '<strong>' + esc(o.id.toUpperCase()) + '.</strong> ' + esc(o.text) +
          (state.submitted ? '<div class="note">' + esc(o.feedback) + '</div>' : '') + '</button>';
      }).join('') + '</div>';
    }

    var fbHtml = '';
    if (state.submitted) {
      var lastAtt = prog.attempts[sc.id];
      var pass = lastAtt && lastAtt.passed;
      fbHtml = '<div class="feedback">' +
        '<strong style="color:' + (pass ? 'var(--teal)' : 'var(--coral)') + ';">' + (pass ? (isZh() ? '答對了。' : 'Correct.') : (isZh() ? '這題有漏選或誤選，看看原因：' : 'Not quite. Review the notes below:')) + '</strong>' +
        '<p>' + esc(sc.explanation) + '</p>' +
        (sc.material.safe_rewrite_prompt ? '<div style="background:var(--bg);padding:10px;border:1px solid var(--rule);"><strong>' + (isZh() ? '移除敏感資訊後的提問範例：' : 'Safe rewrite:') + '</strong> ' + esc(sc.material.safe_rewrite_prompt) + '</div>' : '') +
        '<div><strong>' + esc(ui.drill.show_steps) + '</strong><ol style="margin:6px 0 0;padding-inline-start:20px;color:var(--ink-2);">' +
        sc.verification_steps.map(function (st) { return '<li>' + esc(st) + '</li>'; }).join('') + '</ol></div>' +
        '<p style="font-size:0.85rem;color:var(--ink-2);"><strong>' + esc(ui.drill.grounded_in_label) + ':</strong> ' + esc(sc.grounded_in.event) + ' (' + esc(sc.grounded_in.verified_at) + ')</p></div>';
    }

    var btns = !state.submitted
      ? '<button type="button" class="btn-primary" id="btn-submit-drill">' + esc(ui.drill.submit) + '</button>'
      : '<button type="button" class="btn-secondary" id="btn-retry-drill">' + esc(ui.drill.retry) + '</button>' +
        (state.drillIdx < mod.scenarios.length - 1
          ? '<button type="button" class="btn-primary" id="btn-next-drill">' + esc(ui.drill.next) + '</button>'
          : '<button type="button" class="btn-primary" data-tab="checklist">' + (isZh() ? '查看查核清單' : 'View Checklist') + '</button>');

    return head + '<div class="stepper no-print">' + stepper + '</div>' +
      '<div style="max-width:74ch;padding-bottom:32px;">' +
      '<p style="font-size:0.82rem;color:var(--ink-3);">' + esc(sc.id.toUpperCase()) + ' · ' + esc(sc.drill_type) + '</p>' +
      '<h2 style="font-size:1.5rem;margin-block:8px 12px;">' + esc(sc.title) + '</h2>' +
      '<p style="color:var(--ink-2);margin-bottom:14px;">' + esc(sc.context) + '</p>' +
      '<p style="font-weight:700;margin-bottom:12px;">' + esc(sc.question) + '</p>' +
      '<div class="box"><div style="font-size:0.85rem;font-weight:600;color:var(--ink-2);margin-bottom:10px;border-bottom:1px solid var(--rule);padding-bottom:8px;">' +
      esc(sc.material.header || '') + '</div>' + matHtml + '</div>' + optsHtml +
      '<div class="actions no-print">' + btns + '</div>' + fbHtml + '</div>';
  }

  function renderPassport() {
    var d = cur(), ui = d.ui, prog = loadProg();
    var cards = d.modules.map(function (m, i) {
      var st = prog.stamps[m.id];
      var pCount = m.scenarios.filter(function (sc) { return prog.attempts[sc.id] && prog.attempts[sc.id].passed; }).length;
      return '<article class="card" data-accent="' + esc(m.stamp.accent_token) + '" data-earned="' + (!!st) + '">' +
        '<div style="display:flex;justify-content:space-between;"><span><span class="dot"></span>' + esc(m.stamp.code) + '</span>' +
        '<span class="pill" data-earned="' + (!!st) + '">' + (st ? (isZh() ? '已蓋章' : 'Stamped') : (isZh() ? '尚未蓋章' : 'Pending')) + '</span></div>' +
        '<h2>' + String(i + 1).padStart(2, '0') + ' · ' + esc(m.title) + '</h2>' +
        '<p style="color:var(--ink-2);">' + esc(m.stamp.label) + '</p>' +
        '<p style="font-size:0.85rem;color:var(--ink-3);">' + pCount + ' / ' + m.scenarios.length + (st ? ' · ' + esc(st.earnedAt) : '') + '</p></article>';
    }).join('');
    return '<section class="masthead"><h1>' + esc(ui.passport.title) + '</h1><p class="banner">' + esc(ui.brand.self_assessment_notice) + '</p>' +
      (!storageOk ? '<p class="banner">' + esc(ui.passport.offline_storage_fallback) + '</p>' : '') +
      '<div class="actions no-print"><button type="button" class="btn-primary" id="btn-exp">' + esc(ui.passport.export_json) + '</button>' +
      '<button type="button" class="btn-secondary" id="btn-imp">' + esc(ui.passport.import_json) + '</button>' +
      '<button type="button" class="btn-secondary" id="btn-print-now">' + esc(ui.passport.print_record) + '</button>' +
      '<button type="button" class="btn-secondary" id="btn-rst">' + esc(ui.passport.reset_progress) + '</button></div></section>' +
      '<div class="grid-2">' + cards + '</div>';
  }

  function renderChecklists() {
    var d = cur();
    var sections = d.modules.map(function (m, i) {
      return '<section style="margin-block:28px;break-inside:avoid;" data-accent="' + esc(m.stamp.accent_token) + '">' +
        '<h2><span class="dot"></span>' + String(i + 1).padStart(2, '0') + ' · ' + esc(m.checklist.title) + '</h2>' +
        '<p style="color:var(--ink-2);margin-top:6px;">' + esc(m.checklist.intro) + '</p>' +
        '<ul class="cl-list">' + m.checklist.items.map(function (it) {
          return '<li class="cl-item"><span class="cl-box"></span><div><strong>' + esc(it.action) + '</strong><p style="color:var(--ink-2);font-size:0.92rem;">' + esc(it.why) + '</p></div></li>';
        }).join('') + '</ul></section>';
    }).join('');
    return '<section class="masthead"><h1>' + (isZh() ? '查核清單' : 'Verification Checklists') + '</h1>' +
      '<div class="actions no-print"><button type="button" class="btn-primary" id="btn-print-now">' + (isZh() ? '列印全部清單' : 'Print all checklists') + '</button></div></section>' + sections;
  }

  function render() {
    renderHeader();
    var app = document.getElementById('app');
    if (state.view === 'home') app.innerHTML = renderHome();
    else if (state.view === 'module') app.innerHTML = renderModule();
    else if (state.view === 'passport') app.innerHTML = renderPassport();
    else app.innerHTML = renderChecklists();
    bind();
  }

  function bind() {
    document.querySelectorAll('[data-open-mod]').forEach(function (b) {
      b.onclick = function () {
        state.view = 'module'; state.modIdx = Number(b.getAttribute('data-open-mod'));
        state.tab = 'briefing'; state.drillIdx = 0; state.selected = {}; state.submitted = false;
        render(); window.scrollTo(0, 0);
      };
    });
    document.querySelectorAll('[data-view-jump]').forEach(function (b) {
      b.onclick = function () { state.view = b.getAttribute('data-view-jump'); render(); window.scrollTo(0, 0); };
    });
    document.querySelectorAll('[data-tab]').forEach(function (b) {
      b.onclick = function () { state.tab = b.getAttribute('data-tab'); state.selected = {}; state.submitted = false; render(); };
    });
    document.querySelectorAll('[data-drill-jump]').forEach(function (b) {
      b.onclick = function () { state.drillIdx = Number(b.getAttribute('data-drill-jump')); state.selected = {}; state.submitted = false; render(); };
    });
    document.querySelectorAll('[data-toggle-id]').forEach(function (b) {
      b.onclick = function () {
        if (state.submitted) return;
        var id = b.getAttribute('data-toggle-id');
        state.selected[id] = !state.selected[id];
        render();
      };
    });
    document.querySelectorAll('[data-opt-pick]').forEach(function (b) {
      b.onclick = function () {
        if (state.submitted) return;
        state.selected = {}; state.selected[b.getAttribute('data-opt-pick')] = true;
        render();
      };
    });
    var sub = document.getElementById('btn-submit-drill');
    if (sub) sub.onclick = function () {
      var keys = Object.keys(state.selected).filter(function (k) { return state.selected[k]; });
      if (keys.length === 0) return;
      var mod = cur().modules[state.modIdx], sc = mod.scenarios[state.drillIdx];
      var pass = false;
      if (sc.drill_type === 'highlight-flag') {
        pass = sc.material.segments.every(function (s) { return !!state.selected[s.id] === !!s.is_flawed; });
      } else if (sc.drill_type === 'redact-lab') {
        pass = sc.material.blocks.every(function (b) { return !!state.selected[b.id] === !!b.must_redact; });
      } else {
        var picked = sc.options.find(function (o) { return state.selected[o.id]; });
        pass = !!(picked && picked.is_correct);
      }
      state.submitted = true;
      recordResult(mod, sc.id, pass);
      render();
    };
    var retry = document.getElementById('btn-retry-drill');
    if (retry) retry.onclick = function () { state.selected = {}; state.submitted = false; render(); };
    var next = document.getElementById('btn-next-drill');
    if (next) next.onclick = function () { state.drillIdx++; state.selected = {}; state.submitted = false; render(); };
    var prt = document.getElementById('btn-print-now');
    if (prt) prt.onclick = function () { window.print(); };
    var exp = document.getElementById('btn-exp');
    if (exp) exp.onclick = function () {
      var blob = new Blob([JSON.stringify(Object.assign({ schema: 'passforai-passport-progress-v1', exportedAt: new Date().toISOString() }, loadProg()), null, 2)], { type: 'application/json' });
      var u = URL.createObjectURL(blob); var a = document.createElement('a');
      a.href = u; a.download = 'passforai-passport-' + new Date().toISOString().slice(0, 10) + '.json';
      document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(u);
    };
    var imp = document.getElementById('btn-imp');
    if (imp) imp.onclick = function () { document.getElementById('file-import').click(); };
    var rst = document.getElementById('btn-rst');
    if (rst) rst.onclick = function () {
      var dlg = document.getElementById('dlg-reset');
      document.getElementById('dlg-title').textContent = isZh() ? '確定清除這台裝置的進度？' : 'Clear local progress?';
      document.getElementById('dlg-body').textContent = isZh() ? '將移除本機所有作答與印章紀錄，無法復原。' : 'This removes all local attempts and stamps and cannot be undone.';
      document.getElementById('dlg-ok').textContent = isZh() ? '確認清除' : 'Clear';
      document.getElementById('dlg-cancel').textContent = isZh() ? '取消' : 'Cancel';
      dlg.showModal();
    };
  }

  document.getElementById('btn-home').onclick = function () { state.view = 'home'; render(); };
  document.querySelectorAll('[data-view]').forEach(function (b) {
    b.onclick = function () { state.view = b.getAttribute('data-view'); render(); window.scrollTo(0, 0); };
  });
  document.getElementById('btn-lang').onclick = function () {
    state.locale = isZh() ? 'en' : 'zh-Hant';
    render();
  };
  document.getElementById('btn-theme').onclick = function () {
    var meta = document.querySelector('meta[name="color-scheme"]');
    var sysDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    var curVal = meta.getAttribute('content');
    var isDark = curVal === 'dark' || (curVal === 'light dark' && sysDark);
    var target = isDark ? 'light' : 'dark';
    var sys = sysDark ? 'dark' : 'light';
    if (target === sys) {
      meta.setAttribute('content', 'light dark');
      try { localStorage.removeItem('color-scheme'); } catch (e) {}
    } else {
      meta.setAttribute('content', target);
      try { localStorage.setItem('color-scheme', target); } catch (e) {}
    }
  };
  document.getElementById('dlg-cancel').onclick = function () { document.getElementById('dlg-reset').close(); };
  document.getElementById('dlg-ok').onclick = function () {
    saveProg({ version: 1, attempts: {}, stamps: {} });
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    document.getElementById('dlg-reset').close();
    render();
  };
  document.getElementById('file-import').onchange = function (ev) {
    var f = ev.target.files && ev.target.files[0];
    if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      try {
        var p = JSON.parse(r.result);
        if (p && p.version === 1 && typeof p.attempts === 'object') {
          saveProg({ version: 1, attempts: p.attempts || {}, stamps: p.stamps || {} });
          render();
        }
      } catch (e) {}
    };
    r.readAsText(f);
    ev.target.value = '';
  };

  render();
})();
</script>
</body>
</html>
`;

fs.mkdirSync(DIST_DIR, { recursive: true });
fs.mkdirSync(WEB_DOWNLOADS, { recursive: true });

const outPath = path.join(DIST_DIR, 'passforai-passport-offline.html');
fs.writeFileSync(outPath, html, 'utf8');
fs.copyFileSync(outPath, path.join(WEB_DOWNLOADS, 'passforai-passport-offline.html'));

const zipSrc = path.join(DIST_DIR, 'passforai-passport-educator-kit-v1.0.0.zip');
if (fs.existsSync(zipSrc)) {
  fs.copyFileSync(zipSrc, path.join(WEB_DOWNLOADS, 'passforai-passport-educator-kit-v1.0.0.zip'));
}

const kb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
console.log(`Built ${outPath} (${kb} KB) and copied download artifacts to web/public/downloads/`);
