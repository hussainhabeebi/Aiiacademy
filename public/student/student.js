// Aii Academy student portal.
// Today: streak (with a weekly freeze), XP and career level, continue, spaced-repetition practice, the boss's inbox,
//   weekly reflection, the next live class, a leaderboard and week rings.
// Course: weeks and modules (optional mastery gate). Lessons play as story cards: a scene at the course's lab company
//   (each course has its own office and boss, e.office), a "guess first" question, the lesson points, then games
//   (swipe to sort, pick the best move, balance the books with worked and faded examples, spot the mistake) with a confidence rating on every answer. Every question becomes a review
//   card in Leitner boxes. Afterwards: explain it in your own words, AI-made extra questions, next lesson.
// Profile: skill map, badges, portfolio, reflections, leaderboard opt-in. Ask Aii tutor everywhere.
(() => {
"use strict";
const app = document.getElementById("app");
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const cur = (r, n) => (r === "ae" ? "AED " : "₹") + Number(n || 0).toLocaleString(r === "ae" ? "en-US" : "en-IN", { maximumFractionDigits: 2 });
const STAR = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="#fff"/><path d="M50 6C54 38 62 46 94 50C62 54 54 62 50 94C46 62 38 54 6 50C38 46 46 38 50 6Z" transform="translate(50 50) scale(.62) translate(-50 -50)" fill="#420490"/><path d="M50 30C52 44 56 48 70 50C56 52 52 56 50 70C48 56 44 52 30 50C44 48 48 44 50 30Z" transform="translate(50 50) scale(.62) translate(-50 -50)" fill="#fff"/></svg>';
const KIND = { lesson: "Lesson", lab: "AI live lab", task: "AI task", check: "AI check", live: "Live class", project: "Project" };
const AI_KINDS = ["lab", "task", "check"];
const START = { lab: "Start the AI live lab", task: "Start with the AI", check: "Start today's AI check" };
const DONE_LABEL = { live: "I attended / watched it", lab: "Mark lab as done", task: "Mark task as done", check: "Mark check as done", project: "Mark project as submitted" };
const LEVELS = [[0, "Junior Clerk"], [150, "Bookkeeper"], [450, "Accounts Executive"], [900, "Senior Accountant"], [1400, "AI Accounts Officer"]];
const CONF = [["sure", "😎 Sure"], ["unsure", "🤔 Not sure"], ["guess", "🎲 Guessing"]];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

let D = null; // GET /student/me
let MODS = new Map(); // module id -> { m, e }
let CARDS = new Map(); // card key -> { m, e, step } for every game question
let aiCtx = null; // the module "Ask Aii" talks about
const officeOf = (e) => (e && e.office) || { company: "the lab company", where: "", boss: "your manager", bossFull: "Your manager", bossRole: "Manager", avatar: "🧑🏽‍💼", you: "new team member" };
const mainOffice = () => officeOf(D && D.enrolments.find((e) => !e.locked) || (D && D.enrolments[0]));

async function api(method, path, body) {
  const opt = { method, headers: { "x-requested-with": "aii" }, credentials: "same-origin" };
  if (body) { opt.headers["content-type"] = "application/json"; opt.body = JSON.stringify(body); }
  const res = await fetch("/api" + path, opt);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) { const e = new Error(data.error || `Error ${res.status}`); e.status = res.status; throw e; }
  return data;
}

function level(xp) {
  let i = 0;
  while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1][0]) i++;
  const next = LEVELS[i + 1];
  return { n: i + 1, name: LEVELS[i][1], next, pct: next ? (xp - LEVELS[i][0]) / (next[0] - LEVELS[i][0]) : 1 };
}
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : w.endsWith("s") ? "es" : "s"}`;
const shuffle = (a, rnd = Math.random) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

function toast(text, big) {
  const t = document.createElement("div");
  t.className = "xpt" + (big ? " gift" : ""); t.textContent = text; t.setAttribute("role", "status");
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2600);
}
function confetti(box) {
  if (reduced) return;
  const colors = ["#ffb000", "#7c3aed", "#14b8a6", "#ef4444", "#22c55e"];
  for (let i = 0; i < 28; i++) {
    const p = document.createElement("i");
    p.className = "cf";
    p.style.cssText = `left:${50 + (Math.random() - 0.5) * 30}%;background:${colors[i % colors.length]};--dx:${(Math.random() - 0.5) * 320}px;--dy:${-120 - Math.random() * 220}px;--r:${Math.random() * 720}deg`;
    box.appendChild(p);
    setTimeout(() => p.remove(), 1300);
  }
}

// ---------------------------------------------------------------- course structure
function groupWeeks(mods) {
  const groups = [];
  for (const m of mods) {
    const w = /^(Week \d+|Intro) · /.exec(m.title);
    const key = w ? (w[1] === "Intro" ? "Start here" : w[1]) : "More";
    let g = groups[groups.length - 1];
    if (!g || g.key !== key) groups.push((g = { key, mods: [] }));
    m.short = w ? m.title.slice(w[0].length) : m.title;
    m.week = key;
    g.mods.push(m);
  }
  return groups;
}
function courseWeeks(e) { return e.terms.flatMap((t) => groupWeeks(t.modules).map((g) => ({ ...g, term: t, id: `${e.id}-${t.number}-${g.key.replace(/\W+/g, "")}` }))); }
function ordered(e) { return e.terms.flatMap((t) => t.modules); }
const weekOf = (m) => { const w = /^(Week \d+|Intro) · /.exec(m.title); return w ? (w[1] === "Intro" ? "Course intro" : w[1]) : ""; };

// Mastery learning (when the academy turns it on): a week's lessons open after 80%+ in every game of the week before.
function gate(m, e) {
  if (!D.masteryGate || m.kind !== "lesson") return null;
  const weeks = courseWeeks(e);
  const i = weeks.findIndex((g) => g.mods.includes(m));
  if (i <= 0 || !/^Week/.test(weeks[i].key)) return null;
  let j = i - 1;
  while (j >= 0 && !/^Week/.test(weeks[j].key)) j--;
  if (j < 0) return null;
  const prev = weeks[j];
  const behind = prev.mods.filter((x) => x.kind === "lesson" && (!x.done || (x.play && x.play.game && (x.score ?? 0) < 5)));
  return behind.length ? { week: prev.key, behind } : null;
}
const isOpen = (m, e) => (m.kind === "lesson" ? !gate(m, e) : !e.locked);
function nextUp(e) { return ordered(e).find((m) => !m.done && isOpen(m, e)); }

// Every question in a lesson's play is a card (same keys as the server's playCards).
function lessonSteps(m) {
  const p = m.play, out = [];
  if (!p) return out;
  const g = p.game;
  if (g && g.type === "sort") g.items.forEach(([text, side, why]) => out.push({ type: "sort", text, side, why, left: g.left, right: g.right, prompt: g.prompt, key: text.slice(0, 300) }));
  if (g && g.type === "entry") g.rounds.forEach((r) => out.push({ type: "entry", ...r, prompt: g.prompt, key: r.event.slice(0, 300) }));
  if (g && g.type === "pick") g.rounds.forEach((r) => out.push({ type: "pick", ...r, prompt: g.prompt, key: r.q.slice(0, 300) }));
  if (p.challenge) out.push({ ...p.challenge, bonus: true, key: p.challenge.prompt.slice(0, 300) });
  return out.map((s) => ({ ...s, module_id: m.id }));
}
function cardState(e) { return new Map((e.cards || []).map((c) => [c.k, c])); }
// Lesson mastery: each card counts 0 (box 1), 0.5 (box 2) or 1 (box 3+). Unseen cards count 0.
function mastery(m, e, cs = cardState(e)) {
  const steps = lessonSteps(m);
  if (!steps.length) return m.done ? 1 : 0;
  return steps.reduce((a, s) => { const c = cs.get(s.key); return a + (c ? Math.min(c.box - 1, 2) / 2 : 0); }, 0) / steps.length;
}

function ring(pct, size = 54, label = "") {
  const r = size / 2 - 5, c = 2 * Math.PI * r;
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="bg"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="fg${pct >= 1 ? " full" : ""}" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - Math.min(1, pct))}" transform="rotate(-90 ${size / 2} ${size / 2})"/><text x="50%" y="53%" dominant-baseline="middle" text-anchor="middle">${label}</text></svg>`;
}

// ---------------------------------------------------------------- shell and tabs
const TABS = [["today", "🏠", "Today"], ["course", "📚", "Course"], ["me", "👤", "Profile"]];
function tabNow() { const h = location.hash.slice(1); return TABS.some((t) => t[0] === h) ? h : "today"; }

function shell() {
  app.innerHTML = `<header class="shead"><a href="#today">${STAR}<span>${esc(D.academy.name)}</span></a>
      <div class="hright"><span class="chip fire" title="Study streak"></span><span class="chip xp"></span><button class="sm" id="out">Sign out</button></div></header>
    <nav class="tabs" aria-label="Sections">${TABS.map(([k, i, l]) => `<a href="#${k}" data-tab="${k}"><span aria-hidden="true">${i}</span>${l}</a>`).join("")}</nav>
    <main class="wrap" id="view"></main>
    <button class="fab" id="fab" aria-haspopup="dialog">✨ Ask Aii</button>`;
  document.getElementById("out").onclick = async () => { await api("POST", "/student/logout").catch(() => {}); login(); };
  document.getElementById("fab").onclick = () => openAii();
}
function render(opts = {}) {
  if (!D) return;
  if (!document.getElementById("view")) shell();
  const tab = tabNow();
  document.querySelectorAll(".tabs a").forEach((a) => a.classList.toggle("on", a.dataset.tab === tab));
  const st = D.stats, lv = level(st.xp);
  document.querySelector(".chip.fire").textContent = `🔥 ${st.streak}`;
  const xpc = document.querySelector(".chip.xp");
  xpc.textContent = `⚡ ${st.xp} XP`; xpc.title = `Level ${lv.n}: ${lv.name}`;
  const view = document.getElementById("view");
  if (tab === "course") renderCourse(view, opts);
  else if (tab === "me") renderMe(view);
  else renderToday(view);
  if (!opts.keepScroll && !opts.week && !opts.module) scrollTo(0, 0);
}
addEventListener("hashchange", () => render());

function waBtn(text, cls = "btn") {
  const wa = (D.academy.whatsapp || "").replace(/[^\d]/g, "");
  return wa ? `<a class="${cls}" href="https://wa.me/${wa}?text=${encodeURIComponent(text)}" target="_blank" rel="noopener">Message us on WhatsApp</a>` : "";
}
function lockedNote(e) {
  return `<div class="notice"><b>Preview access.</b> Play every lesson now. Live classes, AI labs, AI checks, Ask Aii, ${esc(officeOf(e).boss)}'s inbox and the capstone unlock as soon as our team confirms your enrolment and fee.<div style="margin-top:10px">${waBtn(`Hi, I'd like to confirm my enrolment ${e.ref} for ${e.course}.`)}</div></div>`;
}

// ---------------------------------------------------------------- spaced repetition
// Due cards first (blind spots, then the lowest box), interleaved across lessons; topped up with
// new questions from finished lessons. The same set all day.
function reviewDeck(e, { weakOnly = false, size = 8 } = {}) {
  const cs = cardState(e);
  const all = [...CARDS.values()].filter((c) => c.e === e && isOpen(c.m, e));
  let pool;
  if (weakOnly) pool = all.filter((c) => { const s = cs.get(c.step.key); return s && (s.box === 1 || s.blind); });
  else {
    const due = all.filter((c) => { const s = cs.get(c.step.key); return s && s.due <= D.today; });
    due.sort((a, b) => { const x = cs.get(a.step.key), y = cs.get(b.step.key); return (y.blind - x.blind) || (x.box - y.box); });
    pool = due;
    if (pool.length < 5) {
      const fresh = all.filter((c) => !cs.has(c.step.key) && c.m.done);
      pool = pool.concat(fresh);
    }
    if (pool.length < 5) pool = pool.concat(all.filter((c) => !pool.includes(c) && (c.m.done || !all.some((x) => x.m.done))));
  }
  // Interleave: round-robin across lessons, keeping each lesson's priority order.
  const by = new Map();
  for (const c of pool) { if (!by.has(c.m.id)) by.set(c.m.id, []); by.get(c.m.id).push(c); }
  let seed = [...D.today].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  const lists = shuffle([...by.values()], rnd);
  const out = [];
  while (out.length < size && lists.some((l) => l.length)) for (const l of lists) if (l.length && out.length < size) out.push(l.shift());
  return out.map((c) => ({ ...c.step, full: true }));
}
function dueCount(e) { const cs = cardState(e); return [...CARDS.values()].filter((c) => c.e === e && cs.get(c.step.key) && cs.get(c.step.key).due <= D.today).length; }
function weakCount(e) { return (e.cards || []).filter((c) => c.box === 1 || c.blind).length; }

// ---------------------------------------------------------------- Today
function renderToday(view) {
  const st = D.stats, lv = level(st.xp);
  const first = D.student.name.split(" ")[0];
  const hour = new Date().getHours();
  const hi = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const hero = `<section class="hero"><div class="htop"><div><p class="hi">${hi}, ${esc(first)} 👋</p><h1>${st.activeToday ? "Nice work today." : st.streak ? "Keep your streak alive!" : "Let's start learning."}</h1></div>
      <div class="flame${st.activeToday ? " lit" : ""}" title="Study streak"><b>🔥 ${st.streak}</b><small>day streak${st.freezeLeft ? " · ❄️ 1" : ""}</small></div></div>
    <div class="lv"><div class="spread"><b>Level ${lv.n} · ${esc(lv.name)}</b><span class="small">${st.xp} XP${lv.next ? ` · ${lv.next[0] - st.xp} to ${esc(lv.next[1])}` : " · top level"}</span></div><div class="bar"><i style="width:${Math.round(lv.pct * 100)}%"></i></div></div></section>`;
  if (!D.enrolments.length) {
    const catalog = (D.catalog || []).map((c) => `<div class="card"><h2 style="margin:0">${esc(c.title)}</h2><p class="small mut" style="margin:4px 0 0">${esc(c.audience || "")}</p>${c.summary ? `<p>${esc(c.summary)}</p>` : ""}<a class="btn" href="/#checkout">Enrol</a></div>`).join("");
    view.innerHTML = `${hero}<div class="card"><h2>Choose your course</h2><p>You're not enrolled in a course yet. Look through the courses below and enrol on the website, or message us and we'll set it up for you.</p>${waBtn("Hi, I'd like to enrol in a course.")}</div>${catalog}`;
    return;
  }
  const e = D.enrolments[0];
  const all = ordered(e), doneN = all.filter((m) => m.done).length;
  // Loss aversion: warn in the evening before a streak breaks.
  const warn = st.streak > 0 && !st.activeToday ? `<div class="streakwarn">🔥 <b>Your ${st.streak}-day streak ends tonight.</b> One 2-minute practice keeps it.${st.freezeLeft ? " (You also have ❄️ 1 streak freeze this week: miss one day and it's saved.)" : ""}</div>` : "";
  const nx = nextUp(e);
  // Goal gradient: how close is the end of this week?
  let left = "";
  if (nx) {
    const g = courseWeeks(e).find((w) => w.mods.includes(nx));
    const n = g ? g.mods.filter((m) => !m.done && isOpen(m, e)).length : 0;
    if (g && n) left = `<p class="goal">${n <= 3 ? "🏁 " : ""}<b>${plural(n, "item")} left</b> to finish ${esc(g.key === "Start here" ? "the intro" : g.key)}</p>`;
  }
  const cont = nx ? `<section class="card cont k-${esc(nx.kind)}"><p class="eyebrow">${doneN ? "Continue where you left off" : "Start here"}</p>
      <div class="crow"><div><span class="tag ${esc(nx.kind)}">${KIND[nx.kind] || esc(nx.kind)}</span><h2>${esc(nx.short || nx.title)}</h2><p class="small mut">${esc(weekOf(nx))}${nx.minutes ? ` · ${nx.minutes} min` : ""}${nx.play && nx.play.game ? " · 🎮 game" : ""}</p></div>
      <button class="big" data-go="${nx.id}">${nx.kind === "lesson" ? "▶ Play" : "Open"}</button></div>${left}</section>`
    : all.length ? `<section class="card cont"><p class="eyebrow">All caught up</p><h2>🎉 You've finished everything that's open.</h2></section>` : "";
  const gated = all.find((m) => m.kind === "lesson" && !m.done && gate(m, e));
  const gateNote = gated && !nx ? "" : gated ? `<p class="small mut" style="margin:-6px 0 14px">🔒 ${esc(gated.week)} lessons open after 80% in every ${esc(gate(gated, e).week)} game.</p>` : "";
  const due = dueCount(e), weak = weakCount(e);
  const practice = `<section class="card prac"><div class="crow"><div><p class="eyebrow">Daily practice · spaced review</p><h2>${st.practiceToday ? "✓ Done for today" : due ? `${plural(due, "card")} due` : "5-minute practice"}</h2>
      <p class="small mut">${st.practiceToday ? "Come back tomorrow: the cards you missed return first." : "Questions come back just before you'd forget them. Up to +21 XP."}${weak ? ` · ${weak} weak` : ""}</p></div>
      <button class="${st.practiceToday ? "ghost" : "big"}" id="prac">${st.practiceToday ? "Practise again" : "Start"}</button></div>
      ${weak ? `<p style="margin:10px 0 0"><button class="ghost sm" id="weak">🎯 Review my ${weak} weak card${weak === 1 ? "" : "s"}</button></p>` : ""}</section>`;
  const of = officeOf(e);
  const inbox = D.aiTutor ? `<section class="card inbox"><div class="crow"><div><p class="eyebrow">📥 Inbox · job simulation</p><h2>A new task from ${esc(of.boss)}</h2><p class="small mut">${esc(of.bossRole)}. Real-style requests with sample data and a deadline, based on what you've studied. ${esc(of.boss)} reviews your work.</p></div>
      <button class="big" id="inbox">Open</button></div></section>` : "";
  const live = all.find((m) => m.kind === "live" && !m.done);
  const liveCard = live ? `<section class="card livec"><div class="crow"><div><p class="eyebrow"><span class="dot"></span> Next live class</p><h2>${esc(live.short || live.title)}</h2><p class="small mut">${esc(weekOf(live))}${e.schedule ? ` · ${esc(e.schedule)}` : ""}</p></div>
      ${live.video_url ? `<a class="btn big" href="${esc(live.video_url)}" target="_blank" rel="noopener">Join</a>` : `<button class="ghost" data-go="${live.id}">See plan</button>`}</div>
      ${e.locked ? '<p class="small mut" style="margin:8px 0 0">🔒 The class link unlocks when your enrolment is confirmed.</p>' : live.video_url ? "" : '<p class="small mut" style="margin:8px 0 0">Your coach adds the link here before class.</p>'}</section>` : "";
  // Weekly reflection: once every lesson of a week is done.
  const weeks = courseWeeks(e);
  const reflected = new Set((e.reflections || []).map((r) => r.week_key));
  const toReflect = weeks.find((g) => /^Week/.test(g.key) && g.mods.filter((m) => m.kind === "lesson").every((m) => m.done) && g.mods.some((m) => m.kind === "lesson") && !reflected.has(g.key));
  const reflect = toReflect ? `<section class="card refl"><div class="crow"><div><p class="eyebrow">🪞 Weekly reflection · +10 XP</p><h2>You finished ${esc(toReflect.key)}'s lessons</h2><p class="small mut">Three quick lines. Writing it down makes it stick, and your coach sees what to explain again.</p></div>
      <button class="big" id="refl">Reflect</button></div></section>` : "";
  const board = D.student.leaderboard ? `<section class="card" id="board"><p class="eyebrow">🏆 This week's leaderboard</p><p class="small mut">Loading…</p></section>` : "";
  const rings = `<section class="card"><div class="spread"><h2 style="margin:0">Your weeks</h2><span class="small mut">${doneN} of ${all.length} done</span></div>
    <div class="rings">${weeks.map((g) => { const d = g.mods.filter((m) => m.done).length; return `<button class="rw" data-week="${g.id}" title="${esc(g.key)}: ${d} of ${g.mods.length} done">${ring(d / g.mods.length, 58, g.key === "Start here" ? "★" : g.key.replace("Week ", ""))}<small>${esc(g.key === "Start here" ? "Intro" : g.key)}</small></button>`; }).join("")}</div></section>`;
  view.innerHTML = `${hero}${warn}${e.locked ? lockedNote(e) : ""}${cont}${gateNote}<div class="two">${practice}${inbox || liveCard}</div>${inbox ? `<div class="two">${liveCard}${reflect}</div>` : reflect}${board}${rings}`;
  view.querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => go(+b.dataset.go)));
  view.querySelectorAll("[data-week]").forEach((b) => (b.onclick = () => { location.hash = "#course"; render({ week: b.dataset.week }); }));
  view.querySelector("#prac").onclick = () => openPractice(e);
  view.querySelector("#weak")?.addEventListener("click", () => openPractice(e, true));
  view.querySelector("#inbox")?.addEventListener("click", openInbox);
  view.querySelector("#refl")?.addEventListener("click", () => openReflection(e, toReflect.key));
  if (board) loadBoard(view.querySelector("#board"));
}
async function loadBoard(box) {
  try {
    const r = await api("GET", "/student/leaderboard");
    box.innerHTML = `<div class="spread"><p class="eyebrow" style="margin:0">🏆 This week's leaderboard · your ${r.scope === "batch" ? "batch" : "course"}</p>${r.myRank ? `<span class="small mut">You're #${r.myRank}</span>` : ""}</div>
      <ol class="board">${r.rows.map((x) => `<li class="${x.me ? "me-row" : ""}"><span class="rk">${x.rank <= 3 ? ["🥇", "🥈", "🥉"][x.rank - 1] : x.rank}</span><span class="nm">${esc(x.name)}${x.me ? " (you)" : ""}</span><b>${x.xp} XP</b></li>`).join("") || '<li class="mut small">Nobody else has joined the leaderboard yet.</li>'}</ol>
      <p class="small mut" style="margin:6px 0 0">Only classmates who switch it on in Profile appear here. Weekly XP: the last 7 days.</p>`;
  } catch { box.remove(); }
}
function go(id) {
  const x = MODS.get(id);
  if (!x) return;
  if (x.m.kind === "lesson") return openPlayer(id);
  if (location.hash !== "#course") history.replaceState(null, "", "#course");
  render({ module: id });
}

// ---------------------------------------------------------------- Course
function moduleHtml(m, e, cs) {
  const lockAi = e.locked && (AI_KINDS.includes(m.kind) || m.kind === "project");
  const g = m.kind === "lesson" ? gate(m, e) : null;
  let body = "";
  if (m.kind === "lesson") {
    const steps = lessonSteps(m), nPoints = buildCards(m).filter((c) => c.t === "point").length;
    const ms = Math.round(mastery(m, e, cs) * 100);
    body = `${m.summary ? `<p><b>${esc(m.summary)}</b></p>` : ""}
      ${g ? `<p class="gatemsg">🔒 Opens after 80% in every ${esc(g.week)} game. Replay: ${g.behind.map((x) => `<a href="#" data-play="${x.id}">${esc(x.short)}</a>`).join(", ")}</p>`
        : `<button class="big play" data-play="${m.id}">▶ ${m.done ? "Play again" : "Play lesson"}<small>${nPoints} cards${m.play && m.play.game ? ` · 🎮 ${steps.length} questions` : ""}${m.play && m.play.challenge ? " · 🕵️ bonus" : ""}</small></button>`}
      ${steps.length && m.done ? `<p class="small mut" style="margin:10px 0 0">Mastery ${ms}% · best game ${Math.round(((m.score ?? 0) / 6) * 100)}%${ms < 100 ? " · reviews in your daily practice raise it" : " 🏅"}</p>` : ""}
      <details class="astext"><summary>Read as text</summary><div class="txt">${esc(m.content || "Content coming soon.")}</div></details>`;
  } else {
    body = `${m.summary ? `<p><b>${esc(m.summary)}</b></p>` : ""}
      ${lockAi ? `<p class="small mut">🔒 Unlocks when your enrolment is confirmed.</p>` : ""}
      ${e.locked && m.kind === "live" ? '<p class="small mut">🔒 The class link and recording unlock when your enrolment is confirmed. Here is the class plan:</p>' : ""}
      ${m.video_url ? `<p><a class="btn" href="${esc(m.video_url)}" target="_blank" rel="noopener">${m.kind === "live" ? "Join the live class / watch the recording" : "Watch the video"}</a></p>` : m.kind === "live" && !e.locked ? '<p class="small mut">Your coach adds the class link and the recording here.</p>' : ""}
      ${AI_KINDS.includes(m.kind) ? "" : `<div class="txt">${esc(m.content || "Content coming soon.")}</div>`}
      ${AI_KINDS.includes(m.kind) && !lockAi ? (D.aiLabs ? `<div class="lab" data-lab="${m.id}"><button class="startlab">${START[m.kind]}</button></div>` : '<p class="small mut">AI labs open when your coach switches them on.</p>') : ""}
      ${!e.locked && !m.done ? `<p style="margin:12px 0 0"><button class="ghost sm" data-done="${m.id}">✓ ${DONE_LABEL[m.kind] || "Mark as done"}</button></p>` : ""}`;
  }
  return `<details class="m k-${esc(m.kind)}${m.done ? " done" : ""}" data-id="${m.id}"><summary><span class="ck" aria-label="${m.done ? "Done" : "Not done"}">${m.done ? "✓" : ""}</span><span class="mt"><span class="tag ${esc(m.kind)}">${lockAi || g ? "🔒 " : ""}${KIND[m.kind] || esc(m.kind)}</span>${esc(m.short || m.title)}</span><span class="small mut nw">${m.minutes ? `${m.minutes} min` : ""}</span></summary>
    <div class="body">${body}${m.tools ? `<p class="small mut">Tools: ${esc(m.tools)}</p>` : ""}</div></details>`;
}
function renderCourse(view, opts) {
  if (!D.enrolments.length) { location.hash = "#today"; return; }
  view.innerHTML = D.enrolments.map((e) => {
    const cs = cardState(e);
    const bal = Math.max(0, e.amount_payable - e.paid);
    const status = e.locked ? `<span class="pill pending">Awaiting confirmation${bal > 0 ? ` · fee ${cur(e.region, bal)}` : ""}</span>`
      : `<span class="pill ${bal > 0 ? "pending" : "ok"}">${bal > 0 ? `Fee due ${cur(e.region, bal)}` : "Fee paid"}</span>`;
    const intro = (e.course_summary || e.terms.length) ? `<details class="about"><summary>About this course</summary>
        ${e.course_summary ? `<p>${esc(e.course_summary)}</p>` : ""}
        ${e.course_lab ? `<p class="small"><b>Your lab:</b> ${esc(e.course_lab)}</p>` : ""}
        ${e.terms.length ? `<ul class="small">${e.terms.map((t) => `<li><b>${esc(t.title)}</b>${t.weeks ? ` · ${t.weeks} weeks` : ""}${t.description ? `<br>${esc(t.description)}` : ""}</li>`).join("")}</ul>` : ""}</details>` : "";
    const weeks = courseWeeks(e);
    const nx = nextUp(e);
    const termHtml = e.terms.map((t) => {
      const gs = weeks.filter((g) => g.term === t);
      return `<h3 class="term">${esc(t.title)}</h3>${t.tools ? `<p class="small mut" style="margin-top:-4px">Tools: ${esc(t.tools)}</p>` : ""}
        ${gs.length ? gs.map((g) => {
          const d = g.mods.filter((m) => m.done).length;
          const cnt = (k) => g.mods.filter((m) => k.includes(m.kind)).length;
          const bits = [[cnt(["lesson"]), "lesson"], [cnt(["live"]), "live class"], [cnt(["lab", "task"]), "AI lab"], [cnt(["check"]), "AI check"], [cnt(["project"]), "project"]].filter(([n]) => n).map(([n, l]) => plural(n, l)).join(" · ");
          const lessons = g.mods.filter((m) => m.kind === "lesson" && lessonSteps(m).length);
          const ms = lessons.length && lessons.some((m) => m.done) ? Math.round((lessons.reduce((a, m) => a + mastery(m, e, cs), 0) / lessons.length) * 100) : null;
          const open = opts.week ? opts.week === g.id : opts.module ? g.mods.some((m) => m.id === opts.module) : nx ? g.mods.includes(nx) : g === weeks[0];
          return `<details class="wk" id="wk-${g.id}"${open ? " open" : ""}><summary>${ring(d / g.mods.length, 40, g.key === "Start here" ? "★" : g.key.replace("Week ", ""))}<div class="wkt"><h3>${esc(g.key === "Start here" ? "Start here: course intro" : g.key)}</h3><span class="small mut">${bits}${ms !== null ? ` · mastery ${ms}%` : ""}</span></div><span class="small mut nw">${d}/${g.mods.length}</span></summary>
            ${g.mods.map((m) => moduleHtml(m, e, cs)).join("")}</details>`;
        }).join("") : '<p class="mut small">Modules will appear here as your coach publishes them.</p>'}`;
    }).join("");
    return `<div class="card course"><div class="spread"><div><h2 style="margin:0">${esc(e.course)}</h2><p class="small mut" style="margin:4px 0 0">Ref ${esc(e.ref)}${e.batch ? ` · Batch ${esc(e.batch)}` : ""}${e.start_date ? ` · starts ${esc(e.start_date)}` : ""}${e.schedule ? ` · ${esc(e.schedule)}` : ""}</p></div>${status}</div>
      ${e.locked ? lockedNote(e) : ""}${D.masteryGate ? '<p class="small mut" style="margin:10px 0 0">🎯 Mastery learning is on: each week opens after 80% in every game of the week before.</p>' : ""}${intro}${termHtml}</div>`;
  }).join("");
  view.querySelectorAll("details.m").forEach((d) => d.addEventListener("toggle", () => { if (d.open) aiCtx = MODS.get(+d.dataset.id)?.m || aiCtx; }));
  view.querySelectorAll("[data-play]").forEach((b) => (b.onclick = (ev) => { ev.preventDefault(); openPlayer(+b.dataset.play); }));
  view.querySelectorAll(".startlab").forEach((b) => (b.onclick = () => openLab(b.parentElement)));
  view.querySelectorAll("[data-done]").forEach((b) => (b.onclick = async () => { b.disabled = true; await markDone(+b.dataset.done, 0); render({ module: +b.dataset.done, keepScroll: true }); }));
  const target = opts.module ? view.querySelector(`details.m[data-id="${opts.module}"]`) : opts.week ? document.getElementById(`wk-${opts.week}`) : null;
  if (target) { target.open = true; if (opts.module) aiCtx = MODS.get(opts.module)?.m || aiCtx; if (!opts.keepScroll) target.scrollIntoView({ block: "start", behavior: reduced ? "auto" : "smooth" }); }
}

async function markDone(id, score) {
  try {
    const r = await api("POST", `/student/progress/${id}`, { score });
    D.stats = r.stats;
    const x = MODS.get(id);
    if (x) { x.m.done = true; x.m.score = Math.max(x.m.score ?? 0, score); }
    if (r.bonus) setTimeout(() => toast(`🎁 Surprise bonus! +${r.bonus} XP`, true), 1200);
    if (r.gained) toast(`+${r.gained - (r.bonus || 0)} XP ⚡`);
    return r;
  } catch (x) { toast(x.message); return null; }
}
// Record answers for spaced repetition and update the local copy so Today and Profile stay current.
async function saveAnswers(answers) {
  const list = answers.filter((a) => a.key && a.module_id);
  if (!list.length) return;
  const BOX_DAYS = [0, 1, 3, 7, 14, 30];
  for (const a of list) {
    const x = MODS.get(a.module_id);
    if (!x) continue;
    const e = x.e, old = (e.cards || []).find((c) => c.k === a.key);
    const box = !a.correct ? 1 : a.conf === "guess" ? Math.max(1, old ? old.box : 1) : Math.min(5, (old ? old.box : 1) + 1);
    const due = new Date(Date.parse(D.today + "T00:00:00Z") + BOX_DAYS[box] * 864e5).toISOString().slice(0, 10);
    const blind = !a.correct && a.conf === "sure" ? 1 : a.correct ? 0 : old ? old.blind : 0;
    if (old) Object.assign(old, { box, due, blind, r: old.r + (a.correct ? 1 : 0), w: old.w + (a.correct ? 0 : 1) });
    else (e.cards ||= []).push({ k: a.key, l: x.m.title, box, due, r: a.correct ? 1 : 0, w: a.correct ? 0 : 1, blind });
  }
  try { await api("POST", "/student/answers", { answers: list }); } catch (x) { toast(x.message); }
}

// ---------------------------------------------------------------- Profile
function badges() {
  const st = D.stats;
  const mods = D.enrolments.flatMap(ordered);
  const cards = D.enrolments.flatMap((e) => e.cards || []);
  const answered = cards.reduce((a, c) => a + c.r + c.w, 0);
  const challengeKeys = new Set([...CARDS.values()].filter((c) => c.step.type === "spot").map((c) => c.step.key));
  const weekMastered = D.enrolments.some((e) => courseWeeks(e).some((g) => { const l = g.mods.filter((m) => m.kind === "lesson" && m.play && m.play.game); return /^Week/.test(g.key) && l.length && l.every((m) => (m.score ?? 0) >= 5); }));
  return [
    ["🎯", "First lesson", "Finish a lesson", mods.some((m) => m.kind === "lesson" && m.done)],
    ["💯", "Perfect game", "Get every question right", mods.some((m) => m.score === 6)],
    ["🔥", "On fire", "3-day streak", st.best >= 3],
    ["⚡", "Habit", "7-day streak", st.best >= 7],
    ["🏅", "Unstoppable", "30-day streak", st.best >= 30],
    ["🧠", "Week mastered", "80%+ in every game of a week", weekMastered],
    ["🔁", "Card shark", "Answer 100 review questions", answered >= 100],
    ["🕵️", "Mistake hunter", "Spot a mistake in a challenge", cards.some((c) => challengeKeys.has(c.k) && c.r > 0)],
    ["🪞", "Reflective", "Write 3 weekly reflections", D.enrolments.reduce((a, e) => a + (e.reflections || []).length, 0) >= 3],
    ["🤖", "AI teammate", "Finish an AI lab", mods.some((m) => (m.kind === "lab" || m.kind === "task") && m.done)],
    ["🎓", "Halfway there", "Finish half the course", mods.length && mods.filter((m) => m.done).length >= mods.length / 2],
  ];
}
function renderMe(view) {
  const st = D.stats, lv = level(st.xp);
  const e = D.enrolments[0];
  const all = D.enrolments.flatMap(ordered);
  const lessons = all.filter((m) => m.kind === "lesson");
  const bs = badges();
  let skills = "";
  if (e) {
    const cs = cardState(e);
    skills = courseWeeks(e).filter((g) => g.mods.some((m) => m.kind === "lesson" && lessonSteps(m).length)).map((g) => `<div class="skw"><h4>${esc(g.key === "Start here" ? "Course intro" : g.key)}</h4>
      ${g.mods.filter((m) => m.kind === "lesson" && lessonSteps(m).length).map((m) => { const p = Math.round(mastery(m, e, cs) * 100); const blind = (e.cards || []).some((c) => c.l === m.title && c.blind);
        return `<div class="sk"><span>${esc(m.short)}${blind ? ' <span title="Answered wrong while sure: review it">⚠️</span>' : ""}</span><div class="skbar"><i style="width:${p}%" class="${p >= 70 ? "hi" : p >= 35 ? "mid" : "lo"}"></i></div><b>${m.done || p ? `${p}%` : "—"}</b></div>`; }).join("")}</div>`).join("");
  }
  const portfolio = all.filter((m) => ["lab", "task", "project"].includes(m.kind) && m.done);
  const refl = D.enrolments.flatMap((x) => x.reflections || []);
  view.innerHTML = `<div class="card"><h2>${esc(D.student.name)}</h2><p class="small mut" style="margin-top:-6px">${esc(D.student.email)}</p>
      <div class="stats"><div><b>${st.xp}</b><span>XP</span></div><div><b>🔥 ${st.streak}</b><span>day streak · best ${st.best}</span></div><div><b>${lessons.filter((m) => m.done).length}/${lessons.length}</b><span>lessons</span></div><div><b>${lv.n}</b><span>${esc(lv.name)}</span></div></div></div>
    <div class="card"><h2>Badges</h2><div class="badges">${bs.map(([i, n, how, got]) => `<div class="bd${got ? " got" : ""}" title="${esc(how)}"><span>${i}</span><b>${esc(n)}</b><small>${esc(how)}</small></div>`).join("")}</div></div>
    ${skills ? `<div class="card"><h2>Skill map</h2><p class="small mut" style="margin-top:-6px">Mastery grows when you answer a lesson's questions right again on later days. ⚠️ marks a blind spot: answered wrong while sure. Ask Aii and the AI labs use this map to pitch tasks at your level.</p>${skills}</div>` : ""}
    <div class="card"><h2>Career levels</h2><ol class="levels">${LEVELS.map(([x, n], i) => `<li class="${i + 1 <= lv.n ? "got" : ""}"><b>${esc(n)}</b><span class="small mut">${x} XP</span></li>`).join("")}</ol>
      <p class="small mut">Earn XP by playing lessons (more for a good score), attending live classes, finishing AI labs and checks, daily practice and weekly reflections. Sometimes there's a surprise bonus.</p></div>
    <div class="card"><h2>My portfolio</h2><p class="small mut" style="margin-top:-6px">Work you've completed in the AI SimOffice, to talk about in interviews.</p>
      ${portfolio.length ? `<ul class="port">${portfolio.map((m) => `<li><span class="tag ${esc(m.kind)}">${KIND[m.kind]}</span>${esc(m.short || m.title)}<span class="small mut"> · ${esc(weekOf(m))}</span></li>`).join("")}</ul>` : '<p class="small mut">Finish AI labs and the capstone to build your portfolio.</p>'}</div>
    ${refl.length ? `<div class="card"><h2>My reflections</h2>${refl.map((r) => `<div class="rf"><b>${esc(r.week_key)}</b>${r.learned ? `<p><span class="mut">Learned:</span> ${esc(r.learned)}</p>` : ""}${r.confused ? `<p><span class="mut">Confused:</span> ${esc(r.confused)}</p>` : ""}${r.apply ? `<p><span class="mut">Will use it:</span> ${esc(r.apply)}</p>` : ""}</div>`).join("")}</div>` : ""}
    <div class="card"><h2>Leaderboard</h2><label class="tog"><input type="checkbox" id="lbt"${D.student.leaderboard ? " checked" : ""}> <span>Show me on my batch's weekly leaderboard (first name and initial only)</span></label></div>
    <form class="card" id="pw"><h2>Change password</h2><div class="grid g2"><div><label for="p1">Current password</label><input id="p1" type="password" required autocomplete="current-password"></div><div><label for="p2">New password (8+ characters)</label><input id="p2" type="password" minlength="8" required autocomplete="new-password"></div></div><p class="small" id="pmsg" role="status"></p><button>Change password</button></form>`;
  view.querySelector("#lbt").onchange = async (ev) => {
    try { await api("POST", "/student/settings", { leaderboard: ev.target.checked }); D.student.leaderboard = ev.target.checked; toast(ev.target.checked ? "You're on the leaderboard" : "Removed from the leaderboard"); }
    catch (x) { toast(x.message); ev.target.checked = !ev.target.checked; }
  };
  document.getElementById("pw").onsubmit = async (ev) => {
    ev.preventDefault();
    const msg = document.getElementById("pmsg");
    try { await api("POST", "/student/password", { current: p1.value, password: p2.value }); msg.style.color = "var(--ok)"; msg.textContent = "Password changed."; ev.target.reset(); }
    catch (x) { msg.style.color = "var(--bad)"; msg.textContent = x.message; }
  };
}

// ---------------------------------------------------------------- story-card lessons
// Cards: cover, the lab-company story, "guess first", one card per point, then the games.
function buildCards(m) {
  const out = [{ t: "cover" }];
  if (m.play && m.play.story) out.push({ t: "story", text: m.play.story });
  const first = lessonSteps(m)[0];
  if (first && first.type !== "spot") out.push({ t: "guess", step: first });
  let kicker = "", cur = null;
  for (const raw of String(m.content || "").split("\n")) {
    if (!raw.trim()) { cur = null; continue; }
    if (raw.startsWith("  ") && cur) { cur.subs.push(raw.trim()); continue; }
    const bullet = raw.startsWith("• ");
    const text = bullet ? raw.slice(2).trim() : raw.trim();
    if (!bullet && text.endsWith(":") && text.length < 120) { kicker = text.slice(0, -1); cur = null; continue; }
    if (!bullet) kicker = "";
    cur = { t: "point", kicker: bullet ? kicker : "", text, subs: [] };
    out.push(cur);
  }
  out.push({ t: m.play && (m.play.game || m.play.challenge) ? "go" : "end" });
  return out;
}
function splitHead(text) {
  let x = /^([^:]{3,70}):\s+([\s\S]+)$/.exec(text);
  if (x) return [x[1], x[2]];
  x = /^(.{20,110}?[.?!])\s+([\s\S]{30,})$/.exec(text);
  if (x && text.length > 150) return [x[1], x[2]];
  return ["", text];
}
const PALETTE = ["c0", "c1", "c2", "c3"];
function cardHtml(c, m, i, n, guess) {
  const of = officeOf(MODS.get(m.id)?.e);
  if (c.t === "cover") {
    const pts = buildCards(m).filter((x) => x.t === "point").length;
    return `<div class="sc cover"><p class="kick">${esc(weekOf(m) || "Lesson")} · Lesson</p><h2>${esc(m.short || m.title)}</h2>${m.summary ? `<p class="lead">${esc(m.summary)}</p>` : ""}
      <p class="meta">⏱ ${m.minutes || 5} min · ${pts} cards${m.play && m.play.game ? " · 🎮 game at the end" : ""}</p><p class="hint">Tap or swipe to start →</p></div>`;
  }
  if (c.t === "story") {
    return `<div class="sc story"><p class="kick">🏢 Meanwhile at ${esc(of.company)}…</p><div class="who"><span class="av" aria-hidden="true">${esc(of.avatar)}</span><div><b>${esc(of.bossFull)}</b><small>${esc(of.bossRole)}${of.where ? ` · ${esc(of.where)}` : ""}</small></div></div>
      <blockquote>${esc(c.text)}</blockquote><p class="hint">Let's learn what you need →</p></div>`;
  }
  if (c.t === "guess") {
    const s = c.step;
    const opts = s.type === "sort" ? [["L", s.left], ["R", s.right]] : s.type === "pick" ? s.options.map((o, k) => [String(k), o]) : shuffle(s.accounts).slice(0, 4).map((a) => [a, a]);
    if (s.type === "entry" && !opts.some(([a]) => a === s.dr)) opts[0] = [s.dr, s.dr];
    return `<div class="sc guess"><p class="kick">🤔 Guess first · no score</p><h2>${s.type === "sort" ? esc(s.text) : s.type === "pick" ? esc(s.q) : `${esc(s.event)} (${esc(s.amount)}): which account is debited?`}</h2>
      <p class="lead">Take a guess before the lesson. Trying first helps the lesson stick, even if you're wrong.</p>
      <div class="gopts">${opts.map(([v, l]) => `<button class="ghost light${guess === v ? " picked" : ""}" data-guess="${esc(v)}">${esc(l)}</button>`).join("")}</div>
      ${guess !== undefined ? `<p class="hint">Saved. You'll find out in the game →</p>` : '<p class="hint">Or skip →</p>'}</div>`;
  }
  if (c.t === "go") {
    const g = m.play.game;
    return `<div class="sc go"><p class="kick">Your turn</p><h2>🎮 ${g ? (g.type === "entry" ? "Balance the books" : g.type === "pick" ? "Make the call" : "Swipe to sort") : "Spot the mistake"}</h2><p class="lead">${esc(g ? g.prompt : m.play.challenge.prompt)}</p>
      <button class="big light" data-startgame>Play now</button><p class="hint">For every answer, tap how sure you are: questions you were unsure about come back sooner.</p></div>`;
  }
  if (c.t === "end") {
    return `<div class="sc go"><p class="kick">That's the lesson</p><h2>🎉 Done!</h2><p class="lead">Questions? Tap ✨ Ask Aii and ask in English or Malayalam.</p><button class="big light" data-finish>Finish lesson ✓</button></div>`;
  }
  const [h, body] = splitHead(c.text);
  return `<div class="sc point ${PALETTE[i % PALETTE.length]}"><p class="kick">${c.kicker ? esc(c.kicker) : `${i} of ${n}`}</p>${h ? `<h2>${esc(h)}</h2><p class="body">${esc(body)}</p>` : `<p class="body solo">${esc(body)}</p>`}
    ${c.subs.length ? `<ul>${c.subs.map((s) => `<li>${esc(s.replace(/^[-•]\s*/, ""))}</li>`).join("")}</ul>` : ""}</div>`;
}

function overlay(label) {
  const o = document.createElement("div");
  o.className = "player"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", label);
  document.body.appendChild(o); document.body.classList.add("noscroll");
  const prev = document.activeElement;
  o.close = () => { o.remove(); if (!document.querySelector(".player")) document.body.classList.remove("noscroll"); removeEventListener("keydown", o.keys); if (prev && prev.focus) prev.focus(); };
  return o;
}

// Lesson games: worked example, then a faded one, then full entries; the bonus challenge last.
function lessonGameSteps(m) {
  const steps = lessonSteps(m);
  const entries = steps.filter((s) => s.type === "entry");
  if (entries.length >= 2) { entries[0].mode = "worked"; entries[1].mode = "faded"; }
  return steps;
}

function openPlayer(id) {
  const x = MODS.get(id);
  if (!x) return;
  const { m, e } = x;
  const g = gate(m, e);
  if (g) return toast(`🔒 Reach 80% in every ${g.week} game first`);
  aiCtx = m;
  const cards = buildCards(m);
  const points = cards.filter((c) => c.t === "point").length;
  const o = overlay(m.short || m.title);
  let i = 0, inGame = false, guess;
  o.innerHTML = `<div class="pbar">${cards.map(() => "<i><b></b></i>").join("")}</div>
    <div class="ptop"><span class="small">${esc(m.short || m.title)}</span><button class="x" aria-label="Close lesson">✕</button></div>
    <div class="stage" aria-live="polite"></div>
    <div class="pnav"><button class="ghost sm" data-prev aria-label="Previous card">←</button><span class="small pcount"></span><button class="sm" data-next aria-label="Next card">→</button></div>`;
  const stage = o.querySelector(".stage"), bars = [...o.querySelectorAll(".pbar i")];
  const close = () => { o.close(); render({ keepScroll: true, module: location.hash === "#course" ? id : undefined }); };
  o.querySelector(".x").onclick = close;
  const show = (dir = 0) => {
    i = Math.max(0, Math.min(cards.length - 1, i));
    let pointN = 0;
    for (let k = 0; k <= i; k++) if (cards[k].t === "point") pointN++;
    stage.innerHTML = cardHtml(cards[i], m, pointN, points, guess);
    const card = stage.firstElementChild;
    if (dir && !reduced) card.classList.add(dir > 0 ? "in-r" : "in-l");
    bars.forEach((b, k) => (b.className = k < i ? "done" : k === i ? "now" : ""));
    o.querySelector(".pcount").textContent = `${i + 1} / ${cards.length}`;
    o.querySelector("[data-prev]").disabled = i === 0;
    o.querySelector("[data-next]").disabled = i === cards.length - 1;
    stage.querySelectorAll("[data-guess]").forEach((b) => (b.onclick = (ev) => { ev.stopPropagation(); guess = b.dataset.guess; step(1); }));
    const sg = stage.querySelector("[data-startgame]");
    if (sg) sg.onclick = (ev) => { ev.stopPropagation(); startGame(); };
    const fin = stage.querySelector("[data-finish]");
    if (fin) fin.onclick = async (ev) => { ev.stopPropagation(); await markDone(m.id, 0); result({ score: 0, total: 0, answers: [] }); };
  };
  const step = (d) => { if (inGame) return; const before = i; i += d; if (i !== before && i >= 0 && i < cards.length) show(d); else i = before; };
  o.querySelector("[data-prev]").onclick = () => step(-1);
  o.querySelector("[data-next]").onclick = () => step(1);
  let sx = null, sy = null;
  stage.addEventListener("pointerdown", (ev) => { sx = ev.clientX; sy = ev.clientY; });
  stage.addEventListener("pointerup", (ev) => {
    if (inGame || sx === null || ev.target.closest("button,a,input,textarea")) { sx = null; return; }
    const dx = ev.clientX - sx, dy = ev.clientY - sy; sx = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) return step(dx < 0 ? 1 : -1);
    if (Math.abs(dx) < 10 && Math.abs(dy) < 10) { const r = stage.getBoundingClientRect(); step(ev.clientX < r.left + r.width / 3 ? -1 : 1); }
  });
  o.keys = (ev) => {
    if (document.querySelector(".aii.open") || o !== [...document.querySelectorAll(".player")].pop()) return;
    if (ev.key === "Escape") close();
    else if (!inGame && (ev.key === "ArrowRight" || ev.key === " ")) { ev.preventDefault(); step(1); }
    else if (!inGame && ev.key === "ArrowLeft") step(-1);
  };
  addEventListener("keydown", o.keys);

  const startGame = () => {
    inGame = true;
    o.querySelector(".pnav").hidden = true;
    bars.forEach((b) => (b.className = "done"));
    runSteps(stage, lessonGameSteps(m), async (res) => {
      await saveAnswers(res.answers);
      const main = res.answers.filter((a) => !a.bonus);
      const sc = main.filter((a) => a.correct).length;
      await markDone(m.id, main.length ? Math.round((sc / main.length) * 6) : 0);
      result(res);
    });
  };
  const result = (res) => {
    inGame = true;
    o.querySelector(".pnav").hidden = true;
    const { score, total, answers } = res;
    const all = ordered(e);
    const nextLesson = all.slice(all.indexOf(m) + 1).find((n) => n.kind === "lesson");
    const nextOpen = nextLesson && !gate(nextLesson, e);
    const nextAny = all.slice(all.indexOf(m) + 1).find((n) => isOpen(n, e));
    const ratio = total ? score / total : 1;
    const first = lessonSteps(m)[0];
    const guessRight = guess !== undefined && first ? (first.type === "sort" ? guess === first.side : first.type === "pick" ? guess === String(first.answer) : guess === first.dr) : null;
    const blind = answers.filter((a) => !a.correct && a.conf === "sure").length;
    const explainStep = (answers.find((a) => !a.correct && !a.bonus) || answers[0] || {}).step;
    stage.innerHTML = `<div class="sc result"><div class="big-emoji" aria-hidden="true">${ratio >= 0.8 ? "🏆" : ratio >= 0.5 ? "👍" : "💪"}</div>
      <h2>${total ? `${score} / ${total} correct` : "Lesson complete"}</h2>
      <p class="lead">${ratio >= 0.8 ? `Brilliant! ${esc(officeOf(e).boss)} is impressed.` : ratio >= 0.5 ? "Good going. The ones you missed come back in your daily practice." : "Practice makes perfect. Your misses come back tomorrow, or replay now."}</p>
      ${guessRight !== null ? `<p class="meta">${guessRight ? "🎯 Your guess before the lesson was right!" : "🤔 Before the lesson you guessed wrong. Now you know why."}</p>` : ""}
      ${blind ? `<p class="meta">⚠️ ${plural(blind, "blind spot")}: wrong while sure. They come back first in practice.</p>` : ""}
      <p class="meta">⚡ ${D.stats.xp} XP · 🔥 ${D.stats.streak}-day streak</p>
      ${explainStep ? `<div class="explain"><p class="kick">🧠 Explain it in your own words</p><p class="q">Why is this the answer? “${esc(explainStep.text || explainStep.q || explainStep.event || explainStep.prompt)}”</p>
        <textarea rows="2" aria-label="Your explanation" placeholder="One line, in English or Malayalam…"></textarea>
        <div class="rbtns row2"><button class="light" data-reveal>Compare with the answer</button>${D.aiTutor ? '<button class="ghost light" data-askcheck>✨ Ask Aii to check</button>' : ""}</div><p class="model" hidden></p></div>` : ""}
      <div class="rbtns">${nextLesson ? (nextOpen ? `<button class="big light" data-nextl="${nextLesson.id}">Next lesson ▶</button>` : `<p class="meta">🔒 Next week opens at 80%+ in every game of this week.</p>`) : ""}${nextAny && nextAny !== nextLesson && nextAny.kind !== "lesson" ? `<button class="ghost light" data-nexta="${nextAny.id}">Next: ${esc(KIND[nextAny.kind] || "")}</button>` : ""}
      ${total && D.aiTutor && m.play && m.play.game ? '<button class="ghost light" data-more>✨ 5 new AI questions like these</button>' : ""}
      ${total ? '<button class="ghost light" data-again>Play again</button>' : ""}<button class="ghost light" data-back>Back to course</button></div></div>`;
    if (ratio >= 0.8 && total) confetti(stage);
    const q = (s) => stage.querySelector(s);
    if (q("[data-reveal]")) q("[data-reveal]").onclick = () => { const p = q(".model"); p.hidden = false; p.innerHTML = `<b>Model answer:</b> ${esc(explainStep.why)}`; };
    if (q("[data-askcheck]")) q("[data-askcheck]").onclick = () => {
      const t = q(".explain textarea").value.trim();
      if (!t) return q(".explain textarea").focus();
      openAii(`My explanation for “${explainStep.text || explainStep.q || explainStep.event || explainStep.prompt}”: ${t}\nIs it right? What did I miss?`);
    };
    if (q("[data-nextl]")) q("[data-nextl]").onclick = () => { o.close(); openPlayer(+q("[data-nextl]").dataset.nextl); };
    if (q("[data-nexta]")) q("[data-nexta]").onclick = () => { const nid = +q("[data-nexta]").dataset.nexta; o.close(); location.hash = "#course"; render({ module: nid }); };
    if (q("[data-again]")) q("[data-again]").onclick = () => startGame();
    if (q("[data-more]")) q("[data-more]").onclick = () => moreQuestions(m, stage, () => result(res));
    q("[data-back]").onclick = () => { o.close(); location.hash = "#course"; render({ module: m.id }); };
  };
  show();
  o.querySelector(".x").focus();
}

// AI-made variations: fresh questions on the same idea (not saved as review cards).
async function moreQuestions(m, stage, back) {
  stage.innerHTML = '<div class="sc go"><div class="big-emoji">✨</div><h2>Writing new questions…</h2><p class="lead">Aii is making fresh situations at ${esc(officeOf(MODS.get(m.id)?.e).company)}.</p></div>';
  try {
    const r = await api("POST", `/student/variations/${m.id}`, {});
    const g = r.game;
    const steps = g.type === "sort" ? g.items.map(([text, side, why]) => ({ type: "sort", text, side, why, left: g.left, right: g.right, prompt: g.prompt }))
      : g.type === "pick" ? g.rounds.map((x) => ({ type: "pick", ...x, prompt: g.prompt }))
      : g.rounds.map((x) => ({ type: "entry", ...x, prompt: g.prompt }));
    runSteps(stage, steps, (res) => {
      stage.innerHTML = `<div class="sc result"><div class="big-emoji">${res.score >= res.total * 0.8 ? "🏆" : "👍"}</div><h2>${res.score} / ${res.total} on the AI questions</h2>
        <p class="lead">AI-made questions are for extra practice. If one looks wrong, ask Aii or your coach.</p><div class="rbtns"><button class="big light" data-more2>✨ 5 more</button><button class="ghost light" data-b>Done</button></div></div>`;
      if (res.score >= res.total * 0.8) confetti(stage);
      stage.querySelector("[data-more2]").onclick = () => moreQuestions(m, stage, back);
      stage.querySelector("[data-b]").onclick = back;
    }, { noConf: true });
  } catch (x) {
    stage.innerHTML = `<div class="sc go"><h2>Couldn't make questions</h2><p class="lead">${esc(x.message)}</p><div class="rbtns"><button class="big light" data-b>Back</button></div></div>`;
    stage.querySelector("[data-b]").onclick = back;
  }
}

// ---------------------------------------------------------------- the game engine
// steps: sort | entry (mode: worked, faded or full) | spot. For each answer: confidence, then feedback.
// done({ score, total, answers: [{ module_id, key, correct, conf, bonus, step }] })
function runSteps(stage, steps, done, { noConf = false } = {}) {
  let k = 0, score = 0, total = 0;
  const answers = [];
  const next = () => { k++; if (k < steps.length) show(); else done({ score, total, answers }); };
  const show = () => {
    const s = steps[k];
    const head = `<p class="gp">${s.bonus ? '<span class="bonus">🕵️ Bonus challenge</span>' : ""}${esc(s.prompt)}</p>`;
    const count = `<p class="small gcount">${k + 1} of ${steps.length} · ⭐ ${score}</p>`;
    // After an answer: ask how sure, then show the feedback and record it.
    const answer = (g, correct, feedback, onReveal) => {
      const finish = (conf) => {
        if (s.mode !== "worked") { total++; if (correct) score++; answers.push({ module_id: s.module_id, key: s.key, correct, conf, bonus: !!s.bonus, step: s }); }
        const fb = g.querySelector(".fb");
        fb.className = `fb ${correct ? "ok" : "bad"}`;
        fb.innerHTML = feedback;
        onReveal && onReveal();
        g.querySelector(".gcount").textContent = `${k + 1} of ${steps.length} · ⭐ ${score}`;
        const b = g.querySelector(".gbtns");
        b.innerHTML = `<button class="big" data-n>${k + 1 < steps.length ? "Next →" : "See my score"}</button>`;
        b.querySelector("[data-n]").onclick = next;
        b.querySelector("[data-n]").focus({ preventScroll: true });
      };
      if (noConf || s.mode === "worked") return finish(null);
      const b = g.querySelector(".gbtns");
      b.innerHTML = `<div class="conf"><span class="small">How sure are you?</span><div>${CONF.map(([v, l]) => `<button class="cf-b" data-c="${v}">${l}</button>`).join("")}</div></div>`;
      b.querySelectorAll("[data-c]").forEach((x) => (x.onclick = () => finish(x.dataset.c)));
      b.querySelector("[data-c]").focus({ preventScroll: true });
    };
    if (s.type === "sort") sortStep(s, head, count, answer);
    else if (s.type === "entry") entryStep(s, head, count, answer);
    else if (s.type === "pick") pickStep(s, head, count, answer);
    else spotStep(s, head, count, answer);
  };
  function sortStep(s, head, count, answer) {
    stage.innerHTML = `<div class="game sortg">${head}<div class="bins"><span class="bin l">← ${esc(s.left)}</span><span class="bin r">${esc(s.right)} →</span></div>
      <div class="deck"><div class="scard" tabindex="0" aria-label="${esc(s.text)}. Use the left or right arrow keys.">${esc(s.text)}</div>${steps[k + 1] && steps[k + 1].type === "sort" ? '<div class="scard under"></div>' : ""}</div>
      <div class="fb" role="status"></div><div class="gbtns"><button class="side l" data-s="L">← ${esc(s.left)}</button><button class="side r" data-s="R">${esc(s.right)} →</button></div>${count}</div>`;
    const g = stage.firstElementChild, c = g.querySelector(".scard");
    let answered = false, x0 = null, dx = 0;
    const decide = (side) => {
      if (answered) return;
      answered = true;
      const ok = side === s.side;
      c.style.transform = `translateX(${side === "L" ? -36 : 36}px) rotate(${side === "L" ? -4 : 4}deg)`;
      c.classList.add("picked");
      g.querySelector(`.bin.${side === "L" ? "l" : "r"}`).classList.add("hot");
      answer(g, ok, `<b>${ok ? "✓ Right!" : `✗ It's “${esc(s.side === "L" ? s.left : s.right)}”.`}</b> ${esc(s.why)}`, () => { c.classList.add(side === "L" ? "fly-l" : "fly-r", ok ? "ok" : "bad"); g.querySelectorAll(".bin").forEach((b) => b.classList.remove("hot")); });
    };
    g.querySelectorAll("[data-s]").forEach((b) => (b.onclick = () => decide(b.dataset.s)));
    c.addEventListener("pointerdown", (ev) => { if (answered) return; x0 = ev.clientX; dx = 0; c.setPointerCapture(ev.pointerId); c.classList.add("drag"); });
    c.addEventListener("pointermove", (ev) => {
      if (x0 === null) return;
      dx = ev.clientX - x0;
      c.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`;
      g.querySelector(".bin.l").classList.toggle("hot", dx < -40);
      g.querySelector(".bin.r").classList.toggle("hot", dx > 40);
    });
    const end = () => {
      if (x0 === null) return;
      x0 = null; c.classList.remove("drag");
      g.querySelectorAll(".bin").forEach((b) => b.classList.remove("hot"));
      if (Math.abs(dx) > 80) decide(dx < 0 ? "L" : "R"); else c.style.transform = "";
    };
    c.addEventListener("pointerup", end); c.addEventListener("pointercancel", end);
    g.addEventListener("keydown", (ev) => { if (ev.target.closest(".conf,[data-n]")) return; if (ev.key === "ArrowLeft") { ev.preventDefault(); decide("L"); } else if (ev.key === "ArrowRight") { ev.preventDefault(); decide("R"); } });
    c.focus({ preventScroll: true });
  }
  function entryStep(s, head, count, answer) {
    const worked = s.mode === "worked", faded = s.mode === "faded";
    const accs = shuffle(s.accounts);
    let sel = null;
    const placed = { dr: worked || faded ? s.dr : null, cr: worked ? s.cr : null };
    stage.innerHTML = `<div class="game entryg">${head}
      ${worked ? '<p class="mode">📘 Worked example: study how it\'s done</p>' : faded ? '<p class="mode">✏️ Your turn, half done: the debit is filled in, you add the credit</p>' : ""}
      <div class="ev"><span class="small">Entry</span><b>${esc(s.event)}</b><span class="amt">${esc(s.amount)}</span></div>
      <div class="scale" aria-hidden="true"><div class="beam"><span class="pan pl"><i></i></span><span class="pan pr"><i></i></span></div><div class="fulcrum"></div></div>
      <div class="slots"><div class="slot${faded || worked ? " fixed" : ""}" data-side="dr" tabindex="0" role="button" aria-label="Debit side"><small>Debit (Dr)</small><span class="sv">Drop an account</span></div>
        <div class="slot${worked ? " fixed" : ""}" data-side="cr" tabindex="0" role="button" aria-label="Credit side"><small>Credit (Cr)</small><span class="sv">Drop an account</span></div></div>
      ${worked ? `<div class="fb ok"><b>Why:</b> ${esc(s.why)}</div>` : `<div class="accs">${accs.map((a) => `<button class="acc" draggable="true" data-a="${esc(a)}">${esc(a)}</button>`).join("")}</div><div class="fb" role="status"></div>`}
      <div class="gbtns">${worked ? '<button class="big" data-n>Got it: my turn →</button>' : '<button class="big" data-check disabled>Check entry</button>'}</div>${count}</div>`;
    const g = stage.firstElementChild, beam = g.querySelector(".beam");
    const paint = () => {
      g.querySelectorAll(".slot").forEach((x) => { const v = placed[x.dataset.side]; x.querySelector(".sv").textContent = v || "Drop an account"; x.classList.toggle("full", !!v); });
      g.querySelectorAll(".acc").forEach((b) => { b.hidden = Object.values(placed).includes(b.dataset.a); b.classList.toggle("sel", b.dataset.a === sel); });
      g.querySelector(".pl i").textContent = placed.dr ? s.amount : "";
      g.querySelector(".pr i").textContent = placed.cr ? s.amount : "";
      beam.style.transform = `rotate(${placed.dr && !placed.cr ? -9 : placed.cr && !placed.dr ? 9 : 0}deg)`;
      const chk = g.querySelector("[data-check]");
      if (chk) chk.disabled = !(placed.dr && placed.cr);
    };
    if (worked) {
      paint(); g.querySelector(".scale").classList.add("ok");
      g.querySelector("[data-n]").onclick = next;
      g.querySelector("[data-n]").focus({ preventScroll: true });
      return;
    }
    let lockedIn = false;
    const put = (side, a) => { if (!a || lockedIn || (faded && side === "dr")) return; for (const x of ["dr", "cr"]) if (placed[x] === a && !(faded && x === "dr")) placed[x] = null; placed[side] = a; sel = null; paint(); };
    g.querySelectorAll(".acc").forEach((b) => {
      b.onclick = () => { if (lockedIn) return; sel = sel === b.dataset.a ? null : b.dataset.a; paint(); };
      b.addEventListener("dragstart", (ev) => { ev.dataTransfer.setData("text/plain", b.dataset.a); ev.dataTransfer.effectAllowed = "move"; });
    });
    g.querySelectorAll(".slot").forEach((x) => {
      const act = () => { if (lockedIn || x.classList.contains("fixed")) return; if (sel) put(x.dataset.side, sel); else if (placed[x.dataset.side]) { placed[x.dataset.side] = null; paint(); } };
      x.onclick = act;
      x.onkeydown = (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); act(); } };
      x.addEventListener("dragover", (ev) => { ev.preventDefault(); x.classList.add("hot"); });
      x.addEventListener("dragleave", () => x.classList.remove("hot"));
      x.addEventListener("drop", (ev) => { ev.preventDefault(); x.classList.remove("hot"); put(x.dataset.side, ev.dataTransfer.getData("text/plain")); });
    });
    g.querySelector("[data-check]").onclick = () => {
      if (lockedIn) return;
      lockedIn = true;
      const ok = placed.dr === s.dr && placed.cr === s.cr;
      g.querySelectorAll(".acc").forEach((b) => (b.disabled = true));
      answer(g, ok, `<b>${ok ? "✓ Balanced!" : `✗ The entry is: Dr ${esc(s.dr)}, Cr ${esc(s.cr)}.`}</b> ${esc(s.why)}`, () => {
        g.querySelector(".scale").classList.add(ok ? "ok" : "bad");
        beam.style.transform = ok ? "rotate(0deg)" : "rotate(-9deg)";
        if (!ok && !reduced) g.querySelector(".slots").classList.add("shake");
        g.querySelectorAll(".slot").forEach((x) => x.classList.add(placed[x.dataset.side] === s[x.dataset.side] ? "right" : "wrong"));
      });
    };
    paint();
  }
  function pickStep(s, head, count, answer) {
    const order = shuffle(s.options.map((o, i) => i));
    stage.innerHTML = `<div class="game pickg">${head}<div class="ev pq"><b>${esc(s.q)}</b></div>
      <div class="opts">${order.map((i, n) => `<button class="opt" data-o="${i}"><span class="ol">${"ABCD"[n]}</span><span>${esc(s.options[i])}</span></button>`).join("")}</div>
      <div class="fb" role="status"></div><div class="gbtns"></div>${count}</div>`;
    const g = stage.firstElementChild;
    let done = false;
    g.querySelectorAll("[data-o]").forEach((b) => (b.onclick = () => {
      if (done) return;
      done = true;
      const i = +b.dataset.o, ok = i === s.answer;
      b.classList.add("picked");
      g.querySelectorAll("[data-o]").forEach((x) => (x.disabled = true));
      answer(g, ok, `<b>${ok ? "✓ Good call!" : `✗ Best answer: “${esc(s.options[s.answer])}”.`}</b> ${esc(s.why)}`, () => {
        g.querySelector(`[data-o="${s.answer}"]`).classList.add("right");
        if (!ok) b.classList.add("wrong");
      });
    }));
    g.querySelector("[data-o]").focus({ preventScroll: true });
  }
  function spotStep(s, head, count, answer) {
    const cols = `minmax(0,1.6fr) repeat(${s.header.length - 1},minmax(0,1fr))`;
    stage.innerHTML = `<div class="game spotg">${head}
      <div class="ledger" role="table"><div class="lr lh" role="row">${s.header.map((h) => `<span role="columnheader">${esc(h)}</span>`).join("")}</div>
      ${s.rows.map((r, i) => `<button class="lr" role="row" data-row="${i}" style="grid-template-columns:${cols}">${r.map((c) => `<span role="cell">${esc(c)}</span>`).join("")}</button>`).join("")}</div>
      <div class="fb" role="status"></div><div class="gbtns"><p class="small" style="margin:0;opacity:.8;text-align:center;width:100%">Tap the line with the mistake.</p></div>${count}</div>`;
    const g = stage.firstElementChild;
    g.querySelector(".lh").style.gridTemplateColumns = cols;
    let done = false;
    g.querySelectorAll("[data-row]").forEach((b) => (b.onclick = () => {
      if (done) return;
      done = true;
      const i = +b.dataset.row, ok = i === s.wrong;
      b.classList.add("picked");
      g.querySelectorAll("[data-row]").forEach((x) => (x.disabled = true));
      answer(g, ok, `<b>${ok ? "✓ Found it!" : `✗ The mistake is line ${s.wrong + 1}.`}</b> ${esc(s.why)}`, () => {
        g.querySelector(`[data-row="${s.wrong}"]`).classList.add("wrongrow");
        if (!ok) b.classList.add("missrow");
      });
    }));
  }
  show();
}

// ---------------------------------------------------------------- daily practice (spaced repetition)
function openPractice(e, weakOnly = false) {
  const deck = reviewDeck(e, { weakOnly, size: weakOnly ? 10 : 8 });
  if (!deck.length) return toast(weakOnly ? "No weak cards right now 🎉" : "Practice opens once your lessons are published.");
  const o = overlay(weakOnly ? "Weak cards" : "Daily practice");
  o.innerHTML = `<div class="ptop"><span class="small">${weakOnly ? "🎯 Your weak cards" : "⚡ Daily practice · spaced review"}</span><button class="x" aria-label="Close practice">✕</button></div><div class="stage"></div>`;
  const stage = o.querySelector(".stage");
  const close = () => { o.close(); render({ keepScroll: true }); };
  o.querySelector(".x").onclick = close;
  o.keys = (ev) => { if (ev.key === "Escape" && !document.querySelector(".aii.open")) close(); };
  addEventListener("keydown", o.keys);
  runSteps(stage, deck, async (res) => {
    await saveAnswers(res.answers);
    let gained = 0;
    try { const r = await api("POST", "/student/practice", { score: Math.min(res.score, 8) }); D.stats = r.stats; gained = r.gained; } catch (x) { toast(x.message); }
    if (gained) toast(`+${gained} XP ⚡`);
    const nextDays = res.answers.filter((a) => a.correct).length;
    stage.innerHTML = `<div class="sc result"><div class="big-emoji" aria-hidden="true">${res.score >= res.total * 0.8 ? "🏆" : res.score >= res.total / 2 ? "👍" : "💪"}</div><h2>${res.score} / ${res.total} correct</h2>
      <p class="lead">${gained ? `+${gained} XP. ` : ""}🔥 ${D.stats.streak}-day streak.</p>
      <p class="meta">✅ ${plural(nextDays, "card")} moved up: you'll see ${nextDays === 1 ? "it" : "them"} again in a few days.${res.total - nextDays ? ` ↩️ ${res.total - nextDays} come back tomorrow.` : ""}</p>
      <div class="rbtns"><button class="big light" data-back>Done</button></div></div>`;
    if (res.score >= res.total * 0.8) confetti(stage);
    stage.querySelector("[data-back]").onclick = close;
  });
  o.querySelector(".x").focus();
}

// ---------------------------------------------------------------- weekly reflection
function openReflection(e, week) {
  const o = overlay("Weekly reflection");
  o.innerHTML = `<div class="ptop"><span class="small">🪞 ${esc(week)} reflection</span><button class="x" aria-label="Close">✕</button></div>
    <div class="stage"><form class="sc reflc"><p class="kick">Three quick lines · +10 XP</p><h2>How did ${esc(week)} go?</h2>
      <label for="r1">💡 One thing I learned</label><textarea id="r1" rows="2" maxlength="1000"></textarea>
      <label for="r2">❓ Something that still confuses me</label><textarea id="r2" rows="2" maxlength="1000"></textarea>
      <label for="r3">🛠️ Where I'll use it at work</label><textarea id="r3" rows="2" maxlength="1000"></textarea>
      <p class="small" style="opacity:.8">Your coach reads what confuses the batch and explains it again in a live class.</p>
      <div class="rbtns"><button class="big light">Save reflection</button></div></form></div>`;
  const close = () => { o.close(); render({ keepScroll: true }); };
  o.querySelector(".x").onclick = close;
  o.keys = (ev) => { if (ev.key === "Escape") close(); };
  addEventListener("keydown", o.keys);
  o.querySelector("form").onsubmit = async (ev) => {
    ev.preventDefault();
    const body = { course_id: e.course_id, week_key: week, learned: r1.value.trim(), confused: r2.value.trim(), apply: r3.value.trim() };
    try {
      const r = await api("POST", "/student/reflection", body);
      D.stats = r.stats;
      (e.reflections ||= []).push({ ...body, at: new Date().toISOString() });
      if (r.gained) toast(`+${r.gained} XP ⚡`);
      close();
    } catch (x) { toast(x.message); }
  };
  o.querySelector("#r1").focus();
}

// ---------------------------------------------------------------- chats: AI labs, Ask Aii, the boss's inbox
const STARTER = "Please start the session.";
function loadChat(key) { try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; } }
function saveChat(key, msgs) { try { localStorage.setItem(key, JSON.stringify(msgs.slice(-40))); } catch {} }

function chatBox(box, { key, path, body, starter, placeholder, welcome, chips = [], restartLabel }) {
  box.innerHTML = `<div class="chat"><div class="msgs" aria-live="polite"></div>
    ${chips.length ? `<div class="qchips">${chips.map(([l, t]) => `<button type="button" class="qc" data-t="${esc(t)}">${esc(l)}</button>`).join("")}</div>` : ""}
    <form><textarea aria-label="Your message" placeholder="${esc(placeholder)}" title="Enter sends, Shift+Enter adds a new line" maxlength="4000"></textarea><button>Send</button></form>
    <p class="small mut" style="margin:8px 0 0"><span class="st"></span> <a href="#" class="restart">${restartLabel || (starter ? "Restart this lab" : "Clear chat")}</a></p></div>`;
  const list = box.querySelector(".msgs"), form = box.querySelector("form"), ta = box.querySelector("textarea"), st = box.querySelector(".st");
  let msgs = loadChat(key), busy = false;
  const draw = () => {
    list.innerHTML = (welcome && !msgs.length ? `<div class="msg ai">${esc(welcome)}</div>` : "") + msgs.map((m, i) => (i === 0 && m.content === STARTER ? "" :
      `<div class="msg ${m.role === "assistant" ? "ai" : "you"}${m.role === "assistant" && /\|.*\|/.test(m.content) ? " mono" : ""}">${esc(m.content)}</div>`)).join("") +
      (busy ? '<div class="msg ai mut typing">Thinking<span>.</span><span>.</span><span>.</span></div>' : "");
    list.scrollTop = list.scrollHeight;
  };
  const send = async (text) => {
    if (busy) return;
    msgs.push({ role: "user", content: text }); busy = true; draw(); st.textContent = ""; st.style.color = "";
    try {
      const r = await api("POST", path, { ...body, messages: msgs });
      msgs.push({ role: "assistant", content: r.reply + (r.truncated ? "\n\n(…cut short. Type 'continue' to see the rest.)" : "") });
      saveChat(key, msgs);
      if (typeof r.left === "number" && r.left <= 10) st.textContent = `${r.left} AI messages left today.`;
    } catch (x) {
      msgs.pop(); st.style.color = "var(--bad)"; st.textContent = x.message;
      if (text !== STARTER) ta.value = text;
    }
    busy = false; draw();
  };
  form.onsubmit = (ev) => { ev.preventDefault(); const t = ta.value.trim(); if (!t) return; ta.value = ""; send(t); };
  ta.onkeydown = (ev) => { if (ev.key === "Enter" && !ev.shiftKey) { ev.preventDefault(); form.requestSubmit(); } };
  box.querySelectorAll(".qc").forEach((b) => (b.onclick = () => send(b.dataset.t)));
  box.querySelector(".restart").onclick = (ev) => { ev.preventDefault(); msgs = []; saveChat(key, msgs); draw(); if (starter) send(STARTER); };
  draw();
  if (starter && !msgs.length) send(STARTER);
  return { focus: () => ta.focus(), send };
}
function openLab(box) {
  const id = box.dataset.lab;
  chatBox(box, { key: `aii-lab-${id}`, path: `/student/lab/${id}`, body: {}, starter: true, placeholder: "Type your answer…" });
}

function sheet(title, sub) {
  let p = document.querySelector(".aii");
  if (!p) {
    p = document.createElement("aside");
    p.className = "aii"; p.setAttribute("role", "dialog");
    document.body.appendChild(p);
  }
  p.setAttribute("aria-label", title);
  p.innerHTML = `<header><div><b>${esc(title)}</b><small>${esc(sub)}</small></div><button class="x" aria-label="Close">✕</button></header><div class="aiibody"></div>`;
  p.classList.add("open");
  const shut = () => { p.classList.remove("open"); document.getElementById("fab")?.focus(); };
  p.querySelector(".x").onclick = shut;
  p.onkeydown = (ev) => { if (ev.key === "Escape") { ev.stopPropagation(); shut(); } };
  return p.querySelector(".aiibody");
}
function aiLocked(b, what) {
  const locked = D.enrolments.find((e) => e.locked);
  b.innerHTML = `<div class="aiilock"><p class="big-emoji" aria-hidden="true">✨🔒</p>${locked
    ? `<p><b>${what} unlocks when your enrolment is confirmed.</b></p><p class="small mut">Aii is your AI tutor: it explains any lesson simply, gives real examples, answers in Malayalam and quizzes you. The inbox gives you a real-style task every day.</p>${waBtn(`Hi, I'd like to confirm my enrolment ${locked.ref} for ${locked.course}.`)}`
    : D.enrolments.length ? `<p><b>${what} opens when your coach switches on the AI.</b></p>` : `<p><b>${what} opens once you're enrolled in a course.</b></p>`}</div>`;
  b.closest(".aii").querySelector(".x").focus();
}

const TUTOR_CHIPS = [
  ["💡 Explain simply", "Explain this simply, in 5 short lines."],
  ["🏢 Real example", "Give me a real example from a small business like our lab company."],
  ["🗣️ Malayalam", "Please explain this in simple Malayalam."],
  ["❓ Quiz me", "Quiz me on this, one question at a time."],
  ["🎓 Let me teach you", "Let me teach you this topic. Play a confused beginner: ask me simple follow-up questions, then tell me what I explained well and what I missed."],
];
function openAii(prefill) {
  const m = aiCtx;
  const about = m ? (m.short || m.title) : D.enrolments[0] ? D.enrolments[0].course : "your course";
  const b = sheet("✨ Ask Aii", `About: ${about}`);
  if (!D.aiTutor) return aiLocked(b, "Ask Aii");
  const c = chatBox(b, {
    key: `aii-tutor-${m ? m.id : "course"}`, path: "/student/tutor", body: m ? { module_id: m.id } : {}, starter: false,
    placeholder: "Ask anything, in English or Malayalam…", chips: TUTOR_CHIPS,
    welcome: `Hi ${D.student.name.split(" ")[0]}! I'm Aii, your AI tutor. Ask me anything about “${about}”, or tap a button below.`,
  });
  if (prefill) c.send(prefill); else c.focus();
}
function openInbox() {
  const of = mainOffice();
  const b = sheet(`📥 ${of.boss}'s inbox`, `${of.company} · today's task from ${of.boss}`);
  if (!D.aiTutor) return aiLocked(b, "The inbox");
  chatBox(b, { key: `aii-inbox-${D.today}`, path: "/student/inbox", body: {}, starter: true, placeholder: `Reply to ${of.boss}…`, restartLabel: "Ask for a different task" }).focus();
}

// ---------------------------------------------------------------- sign in
// One screen, one field: email or WhatsApp number. Then either a password, or a 6-digit code by email.
// Students can also tap the one-time login link the team sends on WhatsApp (#login=...).
let MAIL_OK = null;
async function login(mode, pre) {
  D = null;
  document.querySelector(".aii")?.remove();
  if (MAIL_OK === null) MAIL_OK = await fetch("/api/health").then((r) => r.json()).then((h) => !!h.email).catch(() => false);
  pre = pre ?? localStorage.getItem("aii-login-id") ?? "";
  mode = mode || (MAIL_OK ? (localStorage.getItem("aii-login-mode") || "password") : "password");
  const pw = mode === "password" || !MAIL_OK;
  const wa = "https://wa.me/919292004435?text=" + encodeURIComponent("Hi, I need help signing in to the Aii Academy student portal.");
  app.innerHTML = `<div class="auth"><form class="card" id="f" novalidate><h1>Welcome back 👋</h1><p class="mut small">Sign in to continue learning.</p>
    <label for="e">Email or WhatsApp number</label><input id="e" required autocomplete="username" autocapitalize="off" spellcheck="false" placeholder="you@email.com or +91 98470 12345" value="${esc(pre)}">
    ${pw ? `<label for="p">Password</label><div class="pwrow"><input id="p" type="password" required autocomplete="current-password" autocapitalize="off" spellcheck="false"><button type="button" class="ghost" id="eye" aria-label="Show password">Show</button></div>` : ""}
    <div id="codebox" hidden><label for="c">6-digit code from your email</label><input id="c" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="one-time-code" placeholder="6 digits"></div>
    <p class="small" id="msg" role="status"></p>
    <button id="go" style="width:100%;justify-content:center">${pw ? "Sign in" : "Get a login code"}</button>
    ${MAIL_OK ? `<button type="button" class="ghost" id="sw" style="width:100%;justify-content:center;margin-top:10px">${pw ? "Forgot password? Get a login code by email" : "Use my password instead"}</button>` : ""}
    <div class="newacct"><span class="mut small">New to Aii Academy?</span><button type="button" class="ghost" id="su" style="width:100%;justify-content:center">Create an account</button></div>
    <p class="small mut" style="margin:14px 0 0;text-align:center">Stuck? <a href="${wa}" target="_blank" rel="noopener">Message us on WhatsApp</a></p></form></div>`;
  const say = (t, bad) => { msg.style.color = bad ? "var(--bad)" : "var(--ok)"; msg.textContent = t; };
  const keep = () => localStorage.setItem("aii-login-id", e.value.trim());
  document.getElementById("su").onclick = () => signup({ email: e.value.includes("@") ? e.value.trim() : "", phone: e.value.includes("@") ? "" : e.value.trim() });
  if (pw) document.getElementById("eye").onclick = () => { const show = p.type === "password"; p.type = show ? "text" : "password"; eye.textContent = show ? "Hide" : "Show"; p.focus(); };
  if (MAIL_OK) document.getElementById("sw").onclick = () => { const m = pw ? "code" : "password"; localStorage.setItem("aii-login-mode", m); login(m, e.value.trim()); };
  (pre && pw ? p : e).focus();
  let sent = "";
  document.getElementById("f").onsubmit = async (ev) => {
    ev.preventDefault();
    if (!e.value.trim()) { say("Enter your email or WhatsApp number.", true); return e.focus(); }
    if (pw && !p.value) { say("Enter your password.", true); return p.focus(); }
    go.disabled = true;
    try {
      if (pw) { await api("POST", "/student/login", { email: e.value.trim(), password: p.value }); keep(); return home(); }
      if (!sent) {
        const r = await api("POST", "/student/otp/request", { email: e.value.trim() });
        sent = r.email || e.value.trim(); keep(); e.readOnly = true; codebox.hidden = false; c.focus(); go.textContent = "Sign in"; say(r.message);
      } else {
        if (!/^\d{6}$/.test(c.value.trim())) { say("Enter the 6 digits from the email.", true); go.disabled = false; return c.focus(); }
        await api("POST", "/student/otp/verify", { email: sent, code: c.value.trim() }); return home();
      }
    } catch (x) { say(x.status === 503 ? "Email codes are not available right now. Use your password." : x.message, true); }
    go.disabled = false;
  };
  if (!pw) document.getElementById("c").oninput = () => { if (sent && !go.disabled && /^\d{6}$/.test(c.value.trim())) document.getElementById("f").requestSubmit(); };
}

// Create an account: four fields, then straight into the portal.
function signup(pre = {}) {
  D = null;
  const wa = "https://wa.me/919292004435?text=" + encodeURIComponent("Hi, I need help creating my Aii Academy student account.");
  app.innerHTML = `<div class="auth"><form class="card" id="f" novalidate><h1>Create your account</h1><p class="mut small">Takes 30 seconds. If you enrolled on our website, use the same email and WhatsApp number.</p>
    <label for="n">Your name</label><input id="n" required autocomplete="name" value="${esc(pre.name || "")}">
    <label for="e">Email</label><input id="e" type="email" required autocomplete="email" autocapitalize="off" spellcheck="false" value="${esc(pre.email || "")}">
    <label for="w">WhatsApp number</label><input id="w" type="tel" required autocomplete="tel" placeholder="+91 98470 12345 or +971 50 123 4567" value="${esc(pre.phone || "")}">
    <label for="p">Choose a password</label><div class="pwrow"><input id="p" type="password" required minlength="6" autocomplete="new-password" autocapitalize="off" spellcheck="false" placeholder="At least 6 characters"><button type="button" class="ghost" id="eye" aria-label="Show password">Show</button></div>
    <p class="small" id="msg" role="status"></p>
    <button id="go" style="width:100%;justify-content:center">Create account</button>
    <p class="small mut" style="margin:14px 0 0;text-align:center">Already have an account? <a href="#" id="si">Sign in</a><br>Stuck? <a href="${wa}" target="_blank" rel="noopener">Message us on WhatsApp</a></p></form></div>`;
  const q = (id) => document.getElementById(id);
  const say = (t, bad) => { q("msg").style.color = bad ? "var(--bad)" : "var(--ok)"; q("msg").textContent = t; };
  q("eye").onclick = () => { const show = q("p").type === "password"; q("p").type = show ? "text" : "password"; q("eye").textContent = show ? "Hide" : "Show"; };
  q("si").onclick = (ev) => { ev.preventDefault(); login("password", q("e").value.trim() || q("w").value.trim()); };
  (pre.email ? (pre.phone ? q("n") : q("w")) : q("n")).focus();
  q("f").onsubmit = async (ev) => {
    ev.preventDefault();
    const v = { name: q("n").value.trim(), email: q("e").value.trim(), phone: q("w").value.trim(), password: q("p").value };
    if (!v.name) { say("Enter your name.", true); return q("n").focus(); }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) { say("Enter a valid email.", true); return q("e").focus(); }
    if (v.phone.replace(/\D/g, "").length < 8) { say("Enter your WhatsApp number with the country code.", true); return q("w").focus(); }
    if (v.password.trim().length < 6) { say("Choose a password of at least 6 characters.", true); return q("p").focus(); }
    q("go").disabled = true;
    try { await api("POST", "/student/signup", v); localStorage.setItem("aii-login-id", v.email); return home(); }
    catch (x) { say(x.message, true); }
    q("go").disabled = false;
  };
}

// Tapped a login link: #login=<token>
async function linkLogin() {
  const m = location.hash.match(/^#login=([A-Za-z0-9_-]+)/);
  if (!m) return false;
  history.replaceState(null, "", location.pathname);
  try { await api("POST", "/student/link", { token: m[1] }); return true; }
  catch (x) { await login(); const msg = document.getElementById("msg"); if (msg) { msg.style.color = "var(--bad)"; msg.textContent = x.message; } return "shown"; }
}

async function home() {
  try { D = await api("GET", "/student/me"); }
  catch (x) { if (x.status === 401) return login(); app.innerHTML = `<div class="wrap"><div class="card">${esc(x.message)}</div></div>`; return; }
  MODS = new Map(); CARDS = new Map();
  for (const e of D.enrolments) {
    courseWeeks(e); // sets m.short and m.week
    for (const m of ordered(e)) {
      MODS.set(m.id, { m, e });
      if (m.kind === "lesson") for (const step of lessonSteps(m)) CARDS.set(step.key, { m, e, step });
    }
  }
  render();
}
{
  const u = new URLSearchParams(location.search);
  if (u.has("signup")) { history.replaceState(null, "", location.pathname); signup({ name: u.get("name") || "", email: u.get("email") || "", phone: u.get("wa") || "" }); }
  else linkLogin().then((r) => { if (r !== "shown") home(); });
}
})();
