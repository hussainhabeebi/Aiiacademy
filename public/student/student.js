// Aii Academy student portal.
// Today: streak (with a weekly freeze), XP and career level, continue, spaced-repetition practice, the boss's inbox,
//   weekly reflection, the next live class, a leaderboard and week rings.
// Course: weeks and modules (optional mastery gate). Lessons play as story cards: a scene at the course's lab company
//   (each course has its own office and boss, e.office), a "guess first" question, the lesson points, then games
//   (swipe to sort, pick the best move, balance the books with worked and faded examples, spot the mistake) with a confidence rating on every answer. Every question becomes a review
//   card in Leitner boxes. Afterwards: explain it in your own words, AI-made extra questions, next lesson.
// Story: the course as a series (chapters, case files, decisions and Company Pulse, races, missions, the AI junior, paid tasks,
//   skill cards, squads, mistake museum, audio recaps).
// Profile: past self, make-it-about-me, skill map, badges, portfolio, reflections, leaderboard opt-in. Ask Aii tutor everywhere.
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
// Chapter drops (when the academy turns them on): each week opens on its day, counted from the batch's start date.
function dropOf(m, e) {
  if (!D.chapterDrops || !e.start_date || m.kind !== "lesson") return null;
  const n = weekNum(m.week);
  if (!n) return null;
  const term = e.terms.find((t) => t.number === (e.term_number || 1)) || e.terms[0];
  const first = term ? Math.min(...groupWeeks(term.modules).map((g) => weekNum(g.key)).filter(Boolean)) : 1;
  if (!isFinite(first) || n < first) return null;
  const day = new Date(Date.parse(e.start_date + "T00:00:00Z") + (n - first) * 7 * 864e5).toISOString().slice(0, 10);
  return day > D.today ? day : null;
}
const daysTo = (day) => Math.max(1, Math.round((Date.parse(day) - Date.parse(D.today)) / 864e5));
function gate(m, e) {
  const drop = dropOf(m, e);
  if (drop) return { drop, week: m.week, behind: [] };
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
const TABS = [["today", "🏠", "Today"], ["story", "🎬", "Story"], ["course", "📚", "Course"], ["tasks", "💼", "Tasks"], ["me", "👤", "Profile"]];
// Paid tasks are for students with an Indian enrolment (for now).
const hasTasks = () => !!(D && D.enrolments.some((e) => e.region === "in"));
const myTabs = () => TABS.filter((t) => t[0] !== "tasks" || hasTasks());
function tabNow() { const h = location.hash.slice(1); return myTabs().some((t) => t[0] === h) ? h : "today"; }

function shell() {
  app.innerHTML = `<header class="shead"><a href="#today">${STAR}<span>${esc(D.academy.name)}</span></a>
      <div class="hright"><span class="chip fire" title="Study streak"></span><span class="chip xp"></span><button class="sm" id="out">Sign out</button></div></header>
    <nav class="tabs" aria-label="Sections">${myTabs().map(([k, i, l]) => `<a href="#${k}" data-tab="${k}"><span aria-hidden="true">${i}</span>${l}</a>`).join("")}</nav>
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
  else if (tab === "story") renderStory(view);
  else if (tab === "tasks") renderTasks(view);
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
  const gq = gated && gate(gated, e);
  const gateNote = !gq ? "" : gq.drop ? `<section class="card drop"><p class="eyebrow">🎬 Next chapter drops in</p><h2>${plural(daysTo(gq.drop), "day")}</h2><p class="small mut">${esc(gated.week)} opens on ${esc(gq.drop)}. Until then: practise, solve the case file, do your field mission.</p></section>`
    : nx ? `<p class="small mut" style="margin:-6px 0 14px">🔒 ${esc(gated.week)} lessons open after 80% in every ${esc(gq.week)} game.</p>` : "";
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
  view.innerHTML = `${festivalBanner()}${hero}${warn}${e.locked ? lockedNote(e) : ""}${cont}${gateNote}${storyTeaser(e)}<div class="two">${practice}${inbox || liveCard}</div>${inbox ? `<div class="two">${liveCard}${reflect}</div>` : reflect}${board}${rings}`;
  view.querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => go(+b.dataset.go)));
  view.querySelector("[data-tostory]")?.addEventListener("click", () => { location.hash = "#story"; });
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
      ${g && g.drop ? `<p class="gatemsg">🎬 This chapter drops on ${esc(g.drop)} (in ${plural(daysTo(g.drop), "day")}).</p>` : g ? `<p class="gatemsg">🔒 Opens after 80% in every ${esc(g.week)} game. Replay: ${g.behind.map((x) => `<a href="#" data-play="${x.id}">${esc(x.short)}</a>`).join(", ")}</p>`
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
    ["🗂️", "Detective", "Solve 3 case files", D.enrolments.some((e) => e.story && e.story.weeks.filter((w) => w.case.solved).length >= 3)],
    ["🧑‍🏫", "Mentor", "Get your AI junior promoted", D.enrolments.some((e) => e.story && e.story.intern.taught >= 3)],
    ["🧭", "Explorer", "Finish 3 field missions", D.enrolments.some((e) => e.story && e.story.weeks.filter((w) => w.mission.done).length >= 3)],
  ];
}
// The student's public profile: verified work history plus their own portfolio. Private until they switch it on;
// a second switch (on by default) lists them on /candidates/ and lets Google find the page.
async function publicProfileCard(box) {
  let P;
  try { P = await api("GET", "/student/profile"); } catch (x) { box.innerHTML = `<p class="small mut">${esc(x.message)}</p>`; return; }
  const v = P.view, url = P.path ? location.origin + P.path : "";
  const weeks = v.training.reduce((a, c) => a + c.weeksDone, 0), skills = v.training.reduce((a, c) => a + c.skills.length, 0);
  const msg = `My verified work history and portfolio at Aii Academy: ${url}`;
  const live = P.on && url && !P.hidden;
  box.innerHTML = `<p class="eyebrow">🛡️ Verified work history</p><h2 style="margin:0 0 4px">Your public profile</h2>
    <p class="small mut">Not a certificate: a page employers can trust. It shows what the academy verified (paid tasks a coach checked and a business accepted, your course progress) next to your own portfolio. Your phone and email are never shown; employers contact the academy.</p>
    <div class="stats"><div><b>${v.work.length}</b><span>paid tasks</span></div><div><b>${v.rating ? `★ ${v.rating}` : "—"}</b><span>business rating</span></div><div><b>${weeks}</b><span>weeks finished</span></div><div><b>${v.portfolio.length || skills}</b><span>${v.portfolio.length ? "portfolio pieces" : "job skills proven"}</span></div></div>
    ${live ? `<div class="rowb" style="margin:0 0 12px"><a class="btn sm" href="${url}" target="_blank" rel="noopener">View my public page</a><button class="ghost sm" id="pub_copy">Copy link</button><a class="btn ghost sm" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">Share on WhatsApp</a></div>` : ""}
    ${P.on && P.hidden ? '<p class="small" style="color:var(--bad)">The academy has paused your public profile. Message us if you think this is a mistake.</p>' : ""}
    <form id="pubf"><label class="tog"><input type="checkbox" id="pub_on"${P.on ? " checked" : ""}> <span><b>Make my profile public</b> (shows my full name)</span></label>
      <label class="tog" style="margin-top:8px"><input type="checkbox" id="pub_ix"${P.index ? " checked" : ""}> <span>List me on Aii candidates and let Google find my profile. Untick to share it only by link.</span></label>
      <div class="grid g2" style="margin-top:6px"><div><label for="pub_h">One line about you</label><input id="pub_h" maxlength="140" value="${esc(P.headline)}" placeholder="e.g. Accounts assistant · Tally and GST"></div>
      <div><label for="pub_c">Town or city</label><input id="pub_c" maxlength="60" value="${esc(P.city)}" placeholder="e.g. Malappuram"></div></div>
      <label for="pub_a">About you <span class="mut small">(a few lines: what you're good at, what work you want)</span></label><textarea id="pub_a" rows="3" maxlength="800" placeholder="e.g. I'm finishing the AI Accounts Officer course. I like making messy sheets tidy and I'm looking for part-time accounts work near Malappuram.">${esc(P.about)}</textarea>
      <label>Open to</label><div class="pills" id="pub_av">${P.availabilityOptions.map((o) => `<label class="pill2"><input type="checkbox" value="${esc(o)}"${P.availability.includes(o) ? " checked" : ""}><span>${esc(o)}</span></label>`).join("")}</div>
      <div class="grid g2"><div><label for="pub_t">Tools you use <span class="mut small">(commas between)</span></label><input id="pub_t" maxlength="400" value="${esc(P.tools.join(", "))}" placeholder="e.g. Tally Prime, Excel, Canva, ChatGPT"></div>
      <div><label for="pub_l">Languages</label><input id="pub_l" maxlength="100" value="${esc(P.languages)}" placeholder="e.g. Malayalam, English, Hindi"></div></div>
      <label for="pub_k">A link (optional)</label><input id="pub_k" maxlength="300" value="${esc(P.link)}" placeholder="https://linkedin.com/in/…" inputmode="url">
      <button style="margin-top:12px">Save profile</button></form>`;
  box.querySelector("#pubf").onsubmit = async (ev) => {
    ev.preventDefault();
    const q = (s) => box.querySelector(s).value.trim(), on = box.querySelector("#pub_on").checked;
    try {
      await api("POST", "/student/profile", { on, index: box.querySelector("#pub_ix").checked, headline: q("#pub_h"), city: q("#pub_c"), about: q("#pub_a"), tools: q("#pub_t"), languages: q("#pub_l"), link: q("#pub_k"),
        availability: [...box.querySelectorAll("#pub_av input:checked")].map((x) => x.value) });
      toast(on ? "Profile saved. It's public." : "Saved. Your profile is private."); publicProfileCard(box);
    } catch (x) { toast(x.message); }
  };
  const cp = box.querySelector("#pub_copy");
  if (cp) cp.onclick = async () => { try { await navigator.clipboard.writeText(url); toast("Link copied"); } catch { prompt("Copy your link", url); } };
}

// ---------------------------------------------------------------- my portfolio (shown on the public profile)
// Phone photos are big: shrink to 1400px JPEG in the browser so uploads are quick and fit the limit.
function shrinkImage(file) {
  return new Promise((ok, bad) => {
    const img = new Image(), u = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, 1400 / Math.max(img.width, img.height)), c = document.createElement("canvas");
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(u);
      let q = 0.85, d = c.toDataURL("image/jpeg", q);
      while (d.length > 590000 && q > 0.35) { q -= 0.15; d = c.toDataURL("image/jpeg", q); }
      ok(d);
    };
    img.onerror = () => { URL.revokeObjectURL(u); bad(new Error("That file isn't a picture we can read")); };
    img.src = u;
  });
}
const shortMod = (t) => String(t || "").replace(/^Week \d+ · /, "");
async function portfolioCard(box) {
  let F;
  try { F = await api("GET", "/student/portfolio"); } catch (x) { box.innerHTML = `<p class="small mut">${esc(x.message)}</p>`; return; }
  const draw = () => {
    box.innerHTML = `<div class="spread"><h2 style="margin:0">🗂️ My portfolio</h2>${F.items.length < F.max ? '<button class="sm" data-add>+ Add work</button>' : ""}</div>
      <p class="small mut">Show what you can do: a sheet you built, a post you designed, a report, your course project. Add a photo or screenshot and a few lines. It appears on your public profile.</p>
      ${F.suggestions.length ? `<p class="small" style="margin:10px 0 6px"><b>Quick add</b> from work you finished in the course (marked ✔ verified):</p><div class="pills">${F.suggestions.slice(0, 8).map((s, i) => `<button type="button" class="pill2 sug" data-sug="${i}">＋ ${esc(shortMod(s.module_key))}</button>`).join("")}</div>` : ""}
      ${F.items.length ? `<ul class="pflist">${F.items.map((x, i) => `<li data-id="${x.id}">${x.image ? `<img src="${esc(x.image)}" alt="">` : `<span class="pfph">${x.verified ? "✔" : "🗂️"}</span>`}
        <div class="pft"><b>${esc(x.title)}</b><span class="small mut">${esc(x.kind)}${x.verified ? " · ✔ verified course work" : ""}${x.link ? " · 🔗" : ""}</span></div>
        <div class="pfb"><button class="ghost sm" data-up aria-label="Move up"${i ? "" : " disabled"}>↑</button><button class="ghost sm" data-down aria-label="Move down"${i < F.items.length - 1 ? "" : " disabled"}>↓</button><button class="ghost sm" data-edit>Edit</button></div></li>`).join("")}</ul>`
        : '<p class="small mut" style="margin:10px 0 0">Nothing here yet. Tap “+ Add work”: a title, a photo and two lines is enough. ✨ Help me write turns your rough notes into a clear description.</p>'}`;
    box.querySelector("[data-add]")?.addEventListener("click", () => editor({}));
    box.querySelectorAll("[data-sug]").forEach((b) => (b.onclick = () => { const s = F.suggestions[b.dataset.sug];
      editor({ kind: "Course work", title: shortMod(s.module_key), body: s.summary || "", course_id: s.course_id, module_key: s.module_key, fromCourse: s.course }); }));
    box.querySelectorAll(".pflist li").forEach((li) => {
      const id = +li.dataset.id, item = F.items.find((x) => x.id === id);
      li.querySelector("[data-edit]").onclick = () => editor(item);
      const mv = async (dir) => { try { Object.assign(F, await api("POST", `/student/portfolio/${id}/move`, { dir })); draw(); } catch (x) { toast(x.message); } };
      li.querySelector("[data-up]").onclick = () => mv("up");
      li.querySelector("[data-down]").onclick = () => mv("down");
    });
  };
  const editor = (it) => {
    const dlg = document.createElement("dialog");
    dlg.className = "pdlg";
    let image, undo = null;
    dlg.innerHTML = `<form method="dialog"><div class="spread"><h2 style="margin:0">${it.id ? "Edit work" : "Add work"}</h2><button type="button" class="ghost sm" data-x aria-label="Close">✕</button></div>
      ${it.fromCourse || it.verified ? `<p class="small okline">✔ Finished in ${esc(it.fromCourse || it.course || "the course")}: shown as verified course work.</p>` : ""}
      <div class="grid g2"><div><label for="pe_k">Kind</label><select id="pe_k">${F.kinds.map((k) => `<option${k === (it.kind || "Project") ? " selected" : ""}>${esc(k)}</option>`).join("")}</select></div>
      <div><label for="pe_t">Title</label><input id="pe_t" maxlength="100" required value="${esc(it.title)}" placeholder="e.g. Stock sheet for a hardware shop"></div></div>
      <label for="pe_b">What did you do? <span class="small mut">Rough notes are fine</span></label>
      <textarea id="pe_b" rows="5" maxlength="1200" placeholder="e.g. my uncle's shop had stock in a notebook. made excel sheet with item, qty, reorder level. used conditional formatting red when low. now he checks it every week">${esc(it.body)}</textarea>
      ${F.ai ? '<div class="rowb" style="margin-top:6px"><button type="button" class="ghost sm" data-ai>✨ Help me write</button><button type="button" class="ghost sm" data-undo hidden>Undo</button><span class="small mut" data-aimsg></span></div>' : ""}
      <div class="grid g2"><div><label for="pe_o">Tools used</label><input id="pe_o" maxlength="400" value="${esc((it.tools || []).join ? (it.tools || []).join(", ") : it.tools || "")}" placeholder="e.g. Excel, Canva"></div>
      <div><label for="pe_l">Link (optional)</label><input id="pe_l" maxlength="300" inputmode="url" value="${esc(it.link)}" placeholder="https://drive.google.com/…"></div></div>
      <label>Photo or screenshot (optional)</label><div class="pepic">${it.image ? `<img src="${esc(it.image)}" alt="">` : ""}<label class="btn ghost sm" style="cursor:pointer">📷 ${it.image ? "Change" : "Add"} picture<input type="file" accept="image/*" hidden data-pic></label>${it.image ? '<button type="button" class="ghost sm" data-nopic>Remove</button>' : ""}</div>
      <p class="small mut">Don't upload a client's private data: blur names, phone numbers and amounts if needed.</p>
      <p class="small" data-err style="color:var(--bad)" role="alert"></p>
      <div class="rowb">${it.id ? '<button type="button" class="danger sm" data-del>Delete</button>' : ""}<span style="flex:1"></span><button type="button" class="ghost" data-x>Cancel</button><button data-save>Save</button></div></form>`;
    document.body.appendChild(dlg);
    const q = (s) => dlg.querySelector(s), close = () => { dlg.close(); dlg.remove(); };
    dlg.querySelectorAll("[data-x]").forEach((b) => (b.onclick = close));
    dlg.addEventListener("cancel", () => setTimeout(() => dlg.remove(), 0));
    q("[data-pic]").onchange = async (e) => {
      const f = e.target.files[0]; if (!f) return;
      try { image = await shrinkImage(f); const box2 = q(".pepic"); let im = box2.querySelector("img"); if (!im) { im = document.createElement("img"); box2.prepend(im); } im.src = image; }
      catch (x) { q("[data-err]").textContent = x.message; }
    };
    q("[data-nopic]")?.addEventListener("click", (e) => { image = null; q(".pepic img")?.remove(); e.target.remove(); });
    q("[data-ai]")?.addEventListener("click", async (e) => {
      const notes = q("#pe_b").value.trim();
      if (notes.length < 15) { q("[data-aimsg]").textContent = "Write a few rough lines first."; return; }
      e.target.disabled = true; q("[data-aimsg]").textContent = "Writing…";
      try { const r = await api("POST", "/student/portfolio/write", { notes, title: q("#pe_t").value.trim(), kind: q("#pe_k").value });
        undo = notes; q("#pe_b").value = r.text; q("[data-undo]").hidden = false; q("[data-aimsg]").textContent = "Check it says only what you did, then edit if needed."; }
      catch (x) { q("[data-aimsg]").textContent = x.message; }
      e.target.disabled = false;
    });
    q("[data-undo]")?.addEventListener("click", (e) => { if (undo !== null) { q("#pe_b").value = undo; undo = null; e.target.hidden = true; q("[data-aimsg]").textContent = ""; } });
    q("[data-del]")?.addEventListener("click", async () => {
      if (!confirm("Delete this portfolio item?")) return;
      try { Object.assign(F, await api("DELETE", `/student/portfolio/${it.id}`)); close(); draw(); toast("Deleted"); } catch (x) { q("[data-err]").textContent = x.message; }
    });
    q("form").onsubmit = async (e) => {
      e.preventDefault();
      const body = { kind: q("#pe_k").value, title: q("#pe_t").value.trim(), body: q("#pe_b").value.trim(), tools: q("#pe_o").value, link: q("#pe_l").value.trim() };
      if (image) body.image = image; else if (image === null) body.removeImage = true;
      if (!it.id && it.module_key) { body.course_id = it.course_id; body.module_key = it.module_key; }
      q("[data-save]").disabled = true;
      try { Object.assign(F, await api(it.id ? "PUT" : "POST", it.id ? `/student/portfolio/${it.id}` : "/student/portfolio", body)); close(); draw(); toast("Saved to your portfolio"); }
      catch (x) { q("[data-err]").textContent = x.message; q("[data-save]").disabled = false; }
    };
    dlg.showModal();
  };
  draw();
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
  const refl = D.enrolments.flatMap((x) => x.reflections || []);
  view.innerHTML = `<div class="card"><h2>${esc(D.student.name)}</h2><p class="small mut" style="margin-top:-6px">${esc(D.student.email)}</p>
      <div class="stats"><div><b>${st.xp}</b><span>XP</span></div><div><b>🔥 ${st.streak}</b><span>day streak · best ${st.best}</span></div><div><b>${lessons.filter((m) => m.done).length}/${lessons.length}</b><span>lessons</span></div><div><b>${lv.n}</b><span>${esc(lv.name)}</span></div></div></div>
    <section class="card" id="pubp"><p class="eyebrow">🛡️ Verified work history</p><p class="small mut">Loading…</p></section>
    ${e ? pastSelf(e) : ""}${aboutForm()}
    <div class="card"><h2>Badges</h2><div class="badges">${bs.map(([i, n, how, got]) => `<div class="bd${got ? " got" : ""}" title="${esc(how)}"><span>${i}</span><b>${esc(n)}</b><small>${esc(how)}</small></div>`).join("")}</div></div>
    ${skills ? `<div class="card"><h2>Skill map</h2><p class="small mut" style="margin-top:-6px">Mastery grows when you answer a lesson's questions right again on later days. ⚠️ marks a blind spot: answered wrong while sure. Ask Aii and the AI labs use this map to pitch tasks at your level.</p>${skills}</div>` : ""}
    <div class="card"><h2>Career levels</h2><ol class="levels">${LEVELS.map(([x, n], i) => `<li class="${i + 1 <= lv.n ? "got" : ""}"><b>${esc(n)}</b><span class="small mut">${x} XP</span></li>`).join("")}</ol>
      <p class="small mut">Earn XP by playing lessons (more for a good score), attending live classes, finishing AI labs and checks, daily practice and weekly reflections. Sometimes there's a surprise bonus.</p></div>
    <section class="card" id="pfol"><h2>🗂️ My portfolio</h2><p class="small mut">Loading…</p></section>
    ${refl.length ? `<div class="card"><h2>My reflections</h2>${refl.map((r) => `<div class="rf"><b>${esc(r.week_key)}</b>${r.learned ? `<p><span class="mut">Learned:</span> ${esc(r.learned)}</p>` : ""}${r.confused ? `<p><span class="mut">Confused:</span> ${esc(r.confused)}</p>` : ""}${r.apply ? `<p><span class="mut">Will use it:</span> ${esc(r.apply)}</p>` : ""}</div>`).join("")}</div>` : ""}
    <div class="card"><h2>Leaderboard</h2><label class="tog"><input type="checkbox" id="lbt"${D.student.leaderboard ? " checked" : ""}> <span>Show me on my batch's weekly leaderboard (first name and initial only)</span></label></div>
    <form class="card" id="pw"><h2>Change password</h2><div class="grid g2"><div><label for="p1">Current password</label><input id="p1" type="password" required autocomplete="current-password"></div><div><label for="p2">New password (8+ characters)</label><input id="p2" type="password" minlength="8" required autocomplete="new-password"></div></div><p class="small" id="pmsg" role="status"></p><button>Change password</button></form>`;
  bindAbout(view);
  publicProfileCard(view.querySelector("#pubp"));
  portfolioCard(view.querySelector("#pfol"));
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
  if (g) return toast(g.drop ? `🎬 ${g.week} drops on ${g.drop}` : `🔒 Reach 80% in every ${g.week} game first`);
  aiCtx = m;
  const cards = buildCards(m);
  const points = cards.filter((c) => c.t === "point").length;
  const o = overlay(m.short || m.title);
  let i = 0, inGame = false, guess;
  o.innerHTML = `<div class="pbar">${cards.map(() => "<i><b></b></i>").join("")}</div>
    <div class="ptop"><button class="x" data-listen aria-label="Listen to this card" title="Listen">🔊</button><span class="small">${esc(m.short || m.title)}</span><button class="x" data-close aria-label="Close lesson">✕</button></div>
    <div class="stage" aria-live="polite"></div>
    <div class="pnav"><button class="ghost sm" data-prev aria-label="Previous card">←</button><span class="small pcount"></span><button class="sm" data-next aria-label="Next card">→</button></div>`;
  const stage = o.querySelector(".stage"), bars = [...o.querySelectorAll(".pbar i")];
  const close = () => { o.close(); render({ keepScroll: true, module: location.hash === "#course" ? id : undefined }); };
  o.querySelector("[data-close]").onclick = () => { if ("speechSynthesis" in window) speechSynthesis.cancel(); close(); };
  o.querySelector("[data-listen]").onclick = () => speak(stage.innerText.replace(/Tap or swipe to start →/, ""));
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
      <div class="rbtns">${nextLesson ? (nextOpen ? `<button class="big light" data-nextl="${nextLesson.id}">Next lesson ▶</button>` : `<p class="meta">${gate(nextLesson, e).drop ? `🎬 The next chapter drops on ${esc(gate(nextLesson, e).drop)}.` : "🔒 Next week opens at 80%+ in every game of this week."}</p>`) : ""}${nextAny && nextAny !== nextLesson && nextAny.kind !== "lesson" ? `<button class="ghost light" data-nexta="${nextAny.id}">Next: ${esc(KIND[nextAny.kind] || "")}</button>` : ""}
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
  o.querySelector("[data-close]").focus();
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

// ---------------------------------------------------------------- the story: the course as a series
// Chapters (one per week) with "previously" and a cliffhanger, a mystery case file whose clues open lesson by lesson,
// choose-your-path decisions that move the Company Pulse and echo in later chapters (with how the batch split),
// hand-vs-AI races and an hours-saved counter, a field mission, the AI junior the student trains, a paid task
// to offer a real business, collectible skill cards, squads and the mistake museum.
const weekNum = (key) => { const x = /^Week (\d+)$/.exec(key || ""); return x ? +x[1] : 0; };
function chapters(e) {
  const S = e.story;
  if (!S) return [];
  const byWeek = new Map(courseWeeks(e).filter((g) => weekNum(g.key)).map((g) => [weekNum(g.key), g]));
  return S.weeks.map((w) => {
    const g = byWeek.get(w.week);
    const lessons = g ? g.mods.filter((m) => m.kind === "lesson") : [];
    const done = lessons.filter((m) => m.done).length;
    const finished = lessons.length > 0 && done === lessons.length;
    return { ...w, g, lessons, done, finished, clues: lessons.length ? Math.min(3, Math.floor((done / lessons.length) * 3 + 1e-9)) : 0, decision: S.decisions.find((d) => d.week === w.week) };
  });
}
function currentChapter(e) {
  const ch = chapters(e);
  return ch.find((c) => !c.finished) || ch[ch.length - 1];
}
const hoursSaved = (e) => chapters(e).filter((c) => c.finished).reduce((a, c) => a + (c.race.hand - c.race.ai), 0);
const fmtHours = (min) => (min >= 60 ? `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ""}` : `${min} min`);
const INTERN_RANKS = ["Trainee", "Junior", "Associate", "Senior", "Team lead"];
const internRank = (n) => INTERN_RANKS[Math.min(INTERN_RANKS.length - 1, Math.floor(n / 3))];

// Audio episodes: the browser reads the chapter aloud. Malayalam needs a Malayalam voice on the device.
function speak(text, lang = "en-IN") {
  if (!("speechSynthesis" in window)) { toast("Audio isn't available in this browser"); return false; }
  speechSynthesis.cancel();
  const voices = speechSynthesis.getVoices();
  const voice = voices.find((v) => v.lang === lang) || voices.find((v) => v.lang.startsWith(lang.slice(0, 2)));
  if (lang.startsWith("ml") && !voice) { toast("No Malayalam voice on this device. Read it below."); return false; }
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang; if (voice) u.voice = voice; u.rate = lang.startsWith("ml") ? 0.9 : 0.95;
  speechSynthesis.speak(u);
  return true;
}
if ("speechSynthesis" in window) speechSynthesis.getVoices();

function festivalBanner() {
  const f = D.festival;
  return f ? `<div class="fest"><b>🎉 ${esc(f.name)}: ${f.x}× points</b><span>${esc(f.note || "Every point you earn counts extra while it runs.")} Ends ${esc(f.end)}.</span></div>` : "";
}
function pulseHtml(S, compact) {
  const icon = { cash: "💰", trust: "🤝", team: "💪" };
  return `<div class="pulse${compact ? " sm" : ""}">${["cash", "trust", "team"].map((k) => { const v = S.pulse[k];
    return `<div class="pm"><span>${icon[k]} ${esc(S.labels[k])}</span><div class="pbarx"><i style="width:${v}%" class="${v >= 60 ? "hi" : v >= 40 ? "mid" : "lo"}"></i></div><b>${v}</b></div>`; }).join("")}</div>`;
}

// The compact chapter card on Today.
function storyTeaser(e) {
  const S = e.story;
  if (!S) return "";
  const c = currentChapter(e);
  const pending = chapters(e).filter((x) => x.finished && ((x.decision && x.decision.chose == null) || !x.case.solved || !x.teach.done)).length;
  return `<section class="card ep" data-tostory><div class="crow"><div><p class="eyebrow">🎬 Chapter ${c.week} · ${esc(officeOf(e).company)}</p><h2>${esc(c.title)}</h2>
      <p class="small mut">${esc(c.previously)}</p></div><button class="big">Open</button></div>
    <div class="epfoot"><span>🔎 ${c.clues}/3 clues</span><span>⏱ ${fmtHours(hoursSaved(e))} saved with AI</span>${pending ? `<span class="hot">⚡ ${plural(pending, "thing")} waiting</span>` : ""}</div>
    ${pulseHtml(S, true)}</section>`;
}

function renderStory(view) {
  const e = D.enrolments[0];
  if (!e || !e.story) { view.innerHTML = `${festivalBanner()}<div class="card"><h2>The story</h2><p>Your course's story opens here once you're enrolled.</p></div>`; return; }
  const S = e.story, of = officeOf(e), ch = chapters(e), c = currentChapter(e);
  const echoes = S.echoes.filter((x) => x.week === c.week);
  const saved = hoursSaved(e);
  const decisionsDue = ch.filter((x) => x.finished && x.decision && x.decision.chose == null).map((x) => x.decision);
  const teachDue = ch.filter((x) => x.finished && !x.teach.done);
  const caseDue = ch.filter((x) => x.finished && !x.case.solved && x.week !== c.week);
  const head = `<section class="card epi"><p class="eyebrow">🎬 ${esc(e.course)} · Chapter ${c.week} of ${ch.length}</p><h1>${esc(c.title)}</h1>
      <p>${esc(c.previously)}</p>
      ${echoes.map((x) => `<p class="echo">↩️ <b>Because of your choice (${esc(x.from)}):</b> ${esc(x.text)}</p>`).join("")}
      <div class="rowb"><button class="ghost sm" data-say="en">🔊 Listen</button><button class="ghost sm" data-say="ml">🔊 മലയാളം</button>${c.finished ? "" : `<button class="sm" data-go="${(c.lessons.find((m) => !m.done) || c.lessons[0] || {}).id || ""}">▶ Continue chapter (${c.done}/${c.lessons.length})</button>`}</div>
      <details class="mltext"><summary>Read the Malayalam recap</summary><p lang="ml">${esc(c.ml)}</p></details>
      ${c.finished ? `<div class="cliff"><p class="kick">To be continued…</p><p>${esc(c.hook)}</p></div>` : ""}</section>`;
  const pulse = `<section class="card"><div class="spread"><h2 style="margin:0">📈 Company Pulse · ${esc(of.company)}</h2></div><p class="small mut">Your decisions, solved cases, missions and paid tasks move these. They start at 50.</p>${pulseHtml(S)}</section>`;
  const decisions = decisionsDue.map((d) => `<section class="card dec" data-dec="${esc(d.id)}"><p class="eyebrow">🔀 Your call · ${esc(of.boss)} needs a decision</p><h2>${esc(d.title)}</h2><p>${esc(d.situation)}</p>
      <div class="opts">${d.options.map((o, i) => `<button class="opt" data-choice="${i}">${esc(o)}</button>`).join("")}</div><p class="small mut">No right answer. It changes what happens later. +10 XP</p></section>`).join("");
  const caseCard = (x, open) => {
    const k = x.case;
    const clues = k.clues.map((t, i) => (i < x.clues || x.finished ? `<li>🔎 ${esc(t)}</li>` : `<li class="lockd">🔒 Clue ${i + 1}: finish another lesson of week ${x.week}</li>`)).join("");
    return `<section class="card case${k.solved ? " solved" : ""}" data-case="${x.week}"><p class="eyebrow">🗂️ Case file · week ${x.week}${k.solved ? " · ✅ solved" : ""}</p><h2>${esc(k.title)}</h2><p>${esc(k.brief)}</p><ul class="clues">${clues}</ul>
      ${k.solved ? `<p class="reveal"><b>Solved:</b> ${esc(k.options[k.answer])}. ${esc(k.reveal)}</p>`
        : x.finished ? `<p class="q"><b>${esc(k.q)}</b></p><div class="opts">${k.options.map((o, i) => `<button class="opt" data-ans="${i}">${esc(o)}</button>`).join("")}</div><p class="small mut">First try +25 XP${k.tries ? ` · ${plural(k.tries, "try")} so far` : ""}</p>`
        : open ? `<p class="small mut">Solve it when you've finished this week's lessons: every lesson opens a clue.</p>` : ""}</section>`;
  };
  const race = `<section class="card race"><p class="eyebrow">🏁 Hand vs AI · chapter ${c.week}</p><h2>${esc(c.race.task)}</h2>
      <div class="lane"><span>✍️ By hand</span><div class="track"><i class="hand" style="--t:${c.race.hand}"></i></div><b>${fmtHours(c.race.hand)}</b></div>
      <div class="lane"><span>🤖 With AI</span><div class="track"><i class="ai" style="width:${Math.max(4, Math.round((c.race.ai / c.race.hand) * 100))}%"></i></div><b>${fmtHours(c.race.ai)}</b></div>
      <p class="saved">⏱ <b>${fmtHours(saved)}</b> saved so far across ${plural(ch.filter((x) => x.finished).length, "finished chapter")}, if you do each task once with the AI method.</p></section>`;
  const intern = `<section class="card intern"><div class="who"><span class="av" aria-hidden="true">${esc(S.intern.avatar)}</span><div><b>${esc(S.intern.name)} · AI ${esc(internRank(S.intern.taught))}</b><small>${esc(S.intern.intro)}</small></div></div>
      <p class="small mut">Taught ${S.intern.taught} of ${ch.length}. Every 3 corrections, ${esc(S.intern.name)} is promoted.</p>
      ${teachDue.slice(0, 1).map((x) => `<div class="teach" data-teach="${x.week}"><p class="bubble">“${esc(x.teach.claim)}”</p><p class="small"><b>Correct ${esc(S.intern.name)}:</b></p><div class="opts">${x.teach.options.map((o, i) => `<button class="opt" data-ans="${i}">${esc(o)}</button>`).join("")}</div></div>`).join("")
        || `<p class="small">${c.finished ? "All caught up." : `${esc(S.intern.name)} has a new question when you finish chapter ${c.week}.`}</p>`}</section>`;
  const mx = c.mission;
  const mission = `<section class="card mission" data-mis="${c.week}"><p class="eyebrow">🧭 Field mission · chapter ${c.week} · +20 XP</p><h2>${esc(mx.title)}</h2><ol>${mx.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
      ${mx.done ? `<p class="reveal">✅ Done: ${esc(mx.note)}</p>` : c.finished ? `<label class="small" for="misnote"><b>Proof:</b> ${esc(mx.proof)}</label><textarea id="misnote" rows="2" maxlength="600"></textarea><button class="sm" data-misdone>Submit mission</button>` : `<p class="small mut">Do it this week. You can submit it when the chapter's lessons are done. Proof: ${esc(mx.proof)}</p>`}</section>`;
  const gigs = ch.filter((x) => x.finished);
  const gx = gigs[gigs.length - 1];
  const gig = gx ? `<section class="card gig" data-gig="${gx.week}"><p class="eyebrow">💼 Paid task unlocked · after chapter ${gx.week}</p><h2>${esc(gx.gig.title)}</h2>
      <p><b>Who needs it:</b> ${esc(gx.gig.client)}</p><p><b>You deliver:</b> ${esc(gx.gig.deliver)}</p><p class="bubble">${esc(gx.gig.pitch)}</p>
      <div class="rowb"><button class="ghost sm" data-copy>📋 Copy pitch</button>${gx.gig.done ? '<span class="small">✅ You offered it</span>' : '<button class="sm" data-offered>I offered it to someone · +10 XP</button>'}</div>
      <p class="small mut">Set your own price, agree it before you start, and never ask for passwords or bank logins.</p></section>`
    : `<section class="card gig"><p class="eyebrow">💼 Paid tasks</p><p class="small mut">Finish a chapter to unlock a small real job you can offer a local business.</p></section>`;
  const cards = `<section class="card"><h2>🃏 Skill cards</h2><p class="small mut" style="margin-top:-6px">One for every chapter you finish. Tap to save or share.</p>
      <div class="sks">${ch.map((x) => `<button class="skc${x.finished ? " got" : ""}" ${x.finished ? `data-card="${x.week}"` : "disabled"}><small>Ch ${x.week}</small><b>${esc(x.finished ? x.card.skill : "???")}</b></button>`).join("")}</div></section>`;
  view.innerHTML = `${festivalBanner()}${head}${decisions}${caseCard(c, true)}${caseDue.map((x) => caseCard(x)).join("")}${pulse}<div class="two">${race}${intern}</div><div class="two">${mission}${gig}</div>
    <section class="card" id="squad"><p class="eyebrow">👥 Your squad</p><p class="small mut">Loading…</p></section>
    <section class="card" id="museum"><p class="eyebrow">🏛️ Mistake museum</p><p class="small mut">Loading…</p></section>${cards}`;
  const post = async (body, btns) => {
    btns.forEach((b) => (b.disabled = true));
    try { const r = await api("POST", "/student/story", { course_id: e.course_id, ...body }); D.stats = r.stats; if (r.gained) toast(`+${r.gained} XP`); return r; }
    catch (x) { toast(x.message); btns.forEach((b) => (b.disabled = false)); return null; }
  };
  view.querySelectorAll("[data-go]").forEach((b) => b.dataset.go && (b.onclick = () => go(+b.dataset.go)));
  view.querySelector('[data-say="en"]').onclick = () => speak(`Chapter ${c.week}. ${c.title}. ${c.previously} ${echoes.map((x) => x.text).join(" ")} ${c.finished ? `To be continued. ${c.hook}` : ""}`);
  view.querySelector('[data-say="ml"]').onclick = () => { if (!speak(c.ml, "ml-IN")) view.querySelector(".mltext").open = true; };
  view.querySelectorAll("[data-dec]").forEach((box) => box.querySelectorAll("[data-choice]").forEach((b) => (b.onclick = async () => {
    const d = S.decisions.find((x) => x.id === box.dataset.dec);
    const r = await post({ kind: "decision", id: d.id, choice: +b.dataset.choice }, [...box.querySelectorAll("button")]);
    if (!r) return;
    d.chose = r.chose; d.result = r.result; d.effect = r.effect;
    for (const k of ["cash", "trust", "team"]) S.pulse[k] = Math.max(0, Math.min(100, S.pulse[k] + (r.effect[k] || 0)));
    const fx = ["cash", "trust", "team"].filter((k) => r.effect[k]).map((k) => `${esc(S.labels[k])} ${r.effect[k] > 0 ? "+" : ""}${r.effect[k]}`).join(" · ");
    box.innerHTML = `<p class="eyebrow">🔀 You decided</p><h2>${esc(d.options[r.chose])}</h2><p>${esc(r.result)}</p>${fx ? `<p class="small"><b>Pulse:</b> ${fx}</p>` : ""}
      <div class="split">${d.options.map((o, i) => `<div class="${i === r.chose ? "mine" : ""}"><span>${esc(o)}</span><div class="pbarx"><i style="width:${r.split[i]}%"></i></div><b>${r.split[i]}%</b></div>`).join("")}</div>
      <p class="small mut">${r.voters > 1 ? `How ${plural(r.voters, "classmate")} decided (you included).` : "You're the first in your batch to decide."} The consequences show up in a later chapter…</p>`;
    D.enrolments[0].story = S;
  })));
  view.querySelectorAll("[data-case]").forEach((box) => box.querySelectorAll("[data-ans]").forEach((b) => (b.onclick = async () => {
    const wk = +box.dataset.case, x = S.weeks.find((w) => w.week === wk);
    const r = await post({ kind: "case", week: wk, answer: +b.dataset.ans }, [b]);
    if (!r) return;
    if (r.correct) {
      Object.assign(x.case, { solved: true, answer: r.answer, reveal: r.reveal }); S.pulse.trust = Math.min(100, S.pulse.trust + 2);
      confetti(box); setTimeout(() => render({ keepScroll: true }), 900);
    } else { b.classList.add("bad"); x.case.tries = r.tries; toast("Not quite. Look at the clues again."); }
  })));
  view.querySelectorAll("[data-teach]").forEach((box) => box.querySelectorAll("[data-ans]").forEach((b) => (b.onclick = async () => {
    const wk = +box.dataset.teach, x = S.weeks.find((w) => w.week === wk);
    const r = await post({ kind: "teach", week: wk, answer: +b.dataset.ans }, [b]);
    if (!r) return;
    if (r.correct) {
      const before = internRank(S.intern.taught);
      Object.assign(x.teach, { done: true, answer: r.answer, thanks: r.thanks }); S.intern.taught++;
      box.innerHTML = `<p class="bubble">“${esc(r.thanks)}”</p>`;
      if (internRank(S.intern.taught) !== before) { toast(`🎉 ${S.intern.name} was promoted to ${internRank(S.intern.taught)}!`, true); confetti(box); }
      setTimeout(() => render({ keepScroll: true }), 1800);
    } else { b.classList.add("bad"); toast(`That's not it. ${S.intern.name} is still confused.`); }
  })));
  const md = view.querySelector("[data-misdone]");
  if (md) md.onclick = async () => {
    const note = view.querySelector("#misnote").value.trim();
    if (note.length < 5) return view.querySelector("#misnote").focus();
    const r = await post({ kind: "mission", week: c.week, note }, [md]);
    if (r) { Object.assign(S.weeks.find((w) => w.week === c.week).mission, { done: true, note }); S.pulse.team = Math.min(100, S.pulse.team + 2); render({ keepScroll: true }); }
  };
  const gb = view.querySelector("[data-gig]");
  if (gb) {
    gb.querySelector("[data-copy]").onclick = () => navigator.clipboard?.writeText(gx.gig.pitch).then(() => toast("Pitch copied"), () => toast("Couldn't copy"));
    const of2 = gb.querySelector("[data-offered]");
    if (of2) of2.onclick = async () => { const r = await post({ kind: "gig", week: gx.week }, [of2]); if (r) { S.weeks.find((w) => w.week === gx.week).gig.done = true; S.pulse.cash = Math.min(100, S.pulse.cash + 2); render({ keepScroll: true }); } };
  }
  view.querySelectorAll("[data-card]").forEach((b) => (b.onclick = () => skillCard(e, ch.find((x) => x.week === +b.dataset.card))));
  loadSquad(view.querySelector("#squad"));
  loadMuseum(view.querySelector("#museum"), e);
}

async function loadSquad(box) {
  try {
    const r = await api("GET", "/student/squad");
    if (!r.squad) return box.remove();
    const q = r.squad;
    box.innerHTML = `<div class="spread"><p class="eyebrow" style="margin:0">👥 Squad ${esc(q.name)} · #${q.rank} of ${q.of}</p><b>${q.xp} XP this week</b></div>
      <ol class="board">${q.members.map((m) => `<li class="${m.me ? "me-row" : ""}"><span class="nm">${esc(m.name)}</span><b>${m.xp} XP</b></li>`).join("")}</ol>
      ${r.top.length > 1 ? `<p class="small mut" style="margin:8px 0 4px">Squad race this week:</p><div class="sqr">${r.top.map((g) => `<span class="${g.mine ? "mine" : ""}">${esc(g.name)} ${g.xp}</span>`).join("")}</div>` : ""}
      <p class="small mut" style="margin:6px 0 0">Squads of four from your batch. Every point you earn lifts your squad. Names show only for classmates on the leaderboard.</p>`;
  } catch { box.remove(); }
}
async function loadMuseum(box, e) {
  try {
    const r = await api("GET", `/student/museum?course=${e.course_id}`);
    const rows = r.rows.map((x) => ({ ...x, c: CARDS.get(x.k) })).filter((x) => x.c);
    box.innerHTML = `<p class="eyebrow">🏛️ Mistake museum</p><h2 style="margin-top:0">The questions your course gets wrong most</h2>
      ${rows.length ? `<ol class="museum">${rows.map((x) => { const s = x.c.step; return `<li><p>${esc(s.text || s.q || s.event || s.prompt)}</p><p class="small mut">Missed ${plural(x.misses, "time")} by ${plural(x.people, "student")}${x.mine ? " · you too" : ""} · ${esc(x.c.m.short || x.c.m.title)}</p>${s.why ? `<details><summary>Why people slip</summary><p class="small">${esc(s.why)}</p></details>` : ""}</li>`; }).join("")}</ol>`
        : '<p class="small mut">Nothing here yet. Mistakes are how everyone learns: the most-missed questions will show up here.</p>'}`;
  } catch { box.remove(); }
}

// A collectible skill card as an image (1080 × 1350) to save or share.
function skillCard(e, c) {
  const cv = document.createElement("canvas");
  cv.width = 1080; cv.height = 1350;
  const g = cv.getContext("2d");
  const grad = g.createLinearGradient(0, 0, 1080, 1350);
  grad.addColorStop(0, "#1a0b3d"); grad.addColorStop(0.55, "#420490"); grad.addColorStop(1, "#0f766e");
  g.fillStyle = grad; g.fillRect(0, 0, 1080, 1350);
  g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 6; g.strokeRect(40, 40, 1000, 1270);
  const wrap = (text, x, y, max, lh) => { let line = ""; for (const w of String(text).split(" ")) { const t = line ? `${line} ${w}` : w; if (g.measureText(t).width > max && line) { g.fillText(line, x, y); line = w; y += lh; } else line = t; } g.fillText(line, x, y); return y + lh; };
  g.fillStyle = "#fff"; g.textAlign = "center";
  g.font = "600 40px system-ui, sans-serif"; g.fillText(D.academy.name.toUpperCase(), 540, 140);
  g.font = "400 34px system-ui, sans-serif"; g.fillStyle = "rgba(255,255,255,.8)"; g.fillText(`${e.course} · Chapter ${c.week}`, 540, 200);
  g.font = "200px system-ui, sans-serif"; g.fillText("🃏", 540, 470);
  g.fillStyle = "#ffd166"; g.font = "800 84px system-ui, sans-serif"; let y = wrap(c.card.skill, 540, 640, 900, 96);
  g.fillStyle = "#fff"; g.font = "italic 400 44px system-ui, sans-serif"; y = wrap(`“${c.card.line}”`, 540, y + 30, 880, 58);
  g.font = "600 46px system-ui, sans-serif"; g.fillText(D.student.name, 540, 1130);
  g.font = "400 32px system-ui, sans-serif"; g.fillStyle = "rgba(255,255,255,.75)"; g.fillText(`Episode: ${c.title} · ${D.today}`, 540, 1185);
  g.fillText((location.host || "aiiacademy.in").replace(/^www\./, ""), 540, 1260);
  const url = cv.toDataURL("image/png");
  const b = sheet(`🃏 ${c.card.skill}`, `Chapter ${c.week} skill card`);
  b.innerHTML = `<img src="${url}" alt="Skill card: ${esc(c.card.skill)}" style="width:100%;border-radius:14px"><div class="rowb" style="margin-top:12px"><button data-share>📤 Share</button><a class="btn ghost" download="skill-card-ch${c.week}.png" href="${url}">⬇️ Save image</a></div>`;
  b.querySelector("[data-share]").onclick = () => cv.toBlob(async (blob) => {
    const file = new File([blob], `skill-card-ch${c.week}.png`, { type: "image/png" });
    const text = `I just unlocked "${c.card.skill}" at ${D.academy.name} 🃏`;
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], text });
      else if (navigator.share) await navigator.share({ text, url: location.origin });
      else toast("Sharing isn't available here: save the image instead");
    } catch {}
  });
}

// Past self: you on day one vs now.
function pastSelf(e) {
  const st = D.stats, all = ordered(e), lessons = all.filter((m) => m.kind === "lesson");
  const days = Math.max(1, Math.round((Date.parse(D.today) - Date.parse(st.since || D.today)) / 864e5) + 1);
  const refl = e.reflections || [];
  const firstR = refl[0], lastR = refl[refl.length - 1];
  const ch = e.story ? chapters(e) : [];
  const solved = ch.filter((x) => x.case.solved).length;
  const mastered = (e.cards || []).filter((c) => c.box >= 3).length;
  return `<div class="card past"><h2>🪞 You, then and now</h2><div class="vs"><div><small>Day 1 · ${esc(st.since || D.today)}</small><b>0</b><span>lessons</span><b>0</b><span>XP</span><b>0</b><span>cases solved</span></div><span class="arrow" aria-hidden="true">→</span>
    <div class="now"><small>Today · day ${days}</small><b>${lessons.filter((m) => m.done).length}</b><span>lessons</span><b>${st.xp}</b><span>XP</span><b>${solved}</b><span>cases solved</span></div></div>
    <p class="small">${mastered ? `🧠 ${plural(mastered, "question")} you now answer from memory.` : ""}${e.story ? ` ⏱ ${fmtHours(hoursSaved(e))} of work you can now do faster with AI.` : ""}</p>
    ${firstR && lastR && firstR !== lastR ? `<div class="rfvs"><p><span class="mut">${esc(firstR.week_key)}, you wrote:</span> “${esc(firstR.learned || firstR.apply || firstR.confused)}”</p><p><span class="mut">${esc(lastR.week_key)}, you wrote:</span> “${esc(lastR.learned || lastR.apply || lastR.confused)}”</p></div>` : ""}</div>`;
}
function aboutForm() {
  const a = D.student.about || {};
  return `<form class="card" id="about"><h2>✨ Make it about me</h2><p class="small mut" style="margin-top:-6px">Ask Aii and the AI labs use this to give examples from your own life and work. Keep it general: no private or client details.</p>
    <div class="grid g2"><div><label for="ab1">Your job, or the job you want</label><input id="ab1" name="role" maxlength="80" value="${esc(a.role)}" placeholder="e.g. accountant in a textile shop"></div>
    <div><label for="ab2">Your town or city</label><input id="ab2" name="city" maxlength="60" value="${esc(a.city)}" placeholder="e.g. Malappuram"></div>
    <div><label for="ab3">A business you know well</label><input id="ab3" name="business" maxlength="100" value="${esc(a.business)}" placeholder="e.g. my uncle's hardware store"></div>
    <div><label for="ab4">Your goal</label><input id="ab4" name="goal" maxlength="120" value="${esc(a.goal)}" placeholder="e.g. a job in Dubai in 6 months"></div></div>
    <button style="margin-top:10px">Save</button>${D.aiTutor ? ' <button type="button" class="ghost" id="abtry">Try it: explain my course with my example</button>' : ""}</form>`;
}
function bindAbout(view) {
  const f = view.querySelector("#about");
  if (!f) return;
  f.onsubmit = async (ev) => {
    ev.preventDefault();
    const about = { role: f.role.value.trim(), city: f.city.value.trim(), business: f.business.value.trim(), goal: f.goal.value.trim() };
    try { await api("POST", "/student/settings", { about }); D.student.about = about; toast("Saved: your examples will fit your life"); } catch (x) { toast(x.message); }
  };
  view.querySelector("#abtry")?.addEventListener("click", () => { aiCtx = null; openAii("Make it about me: using my job, town and the business I know, explain one key idea from this week of my course with an example from my own life."); });
}

// ---------------------------------------------------------------- Aii Tasks: real paid tasks from businesses (India only)
const inr = (n) => "₹" + Math.round(Number(n || 0)).toLocaleString("en-IN");
const TSTAT = { assigned: "Working on it", review: "Coach is checking", delivered: "With the business", changes: "Changes requested", done: "Accepted", cancelled: "Cancelled" };
const readFile = (file) => new Promise((ok, bad) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = () => bad(new Error("Couldn't read the file")); r.readAsDataURL(file); });
async function renderTasks(view) {
  view.innerHTML = '<div class="card"><p class="mut">Loading tasks…</p></div>';
  let T;
  try { T = await api("GET", "/student/tasks"); } catch (x) { view.innerHTML = `<div class="card">${esc(x.message)}</div>`; return; }
  if (!T.india) { view.innerHTML = `<div class="card"><h2>💼 Paid tasks</h2><p>Paid tasks from businesses are open to students in India for now.</p></div>`; return; }
  const active = T.mine.filter((t) => ["assigned", "review", "delivered", "changes"].includes(t.status));
  const past = T.mine.filter((t) => ["done", "cancelled"].includes(t.status));
  const ready = T.open.filter((t) => t.eligible), later = T.open.filter((t) => !t.eligible);
  const tplOf = (k) => T.templates.find((x) => x.key === k) || { icon: "📌", ask: [] };
  const mineCard = (t) => { const tpl = tplOf(t.template);
    return `<section class="card ptask" data-t="${t.id}"><div class="spread"><p class="eyebrow" style="margin:0">${tpl.icon} ${esc(t.business)}${t.city ? ` · ${esc(t.city)}` : ""}</p><span class="tag ${t.status === "changes" ? "live" : ""}">${esc(TSTAT[t.status] || t.status)}</span></div>
      <h2>${esc(t.title)}</h2><p class="small"><b>Your payout: ${inr(t.payout)}</b>${t.deadline ? ` · needed by ${esc(t.deadline)}` : ""}</p>
      <details${["assigned", "changes"].includes(t.status) ? " open" : ""}><summary class="small">The brief</summary><p style="white-space:pre-wrap">${esc(t.brief)}</p>${tpl.ask.map(([k, q]) => (t.answers[k] ? `<p class="small"><span class="mut">${esc(q)}</span> ${esc(t.answers[k])}</p>` : "")).join("")}</details>
      ${t.files.length ? `<ul class="tfiles">${t.files.map((f) => `<li><span>${f.who === "business" ? "📎 From the business" : "📤 Your upload"}: ${esc(f.name)}</span><a href="/api/tasks/files/${f.id}">Download</a></li>`).join("")}</ul>` : ""}
      ${t.notes.length ? `<div class="tnotes">${t.notes.map((n) => `<p><b>${esc(n.author)}:</b> ${esc(n.body)}</p>`).join("")}</div>` : ""}
      ${t.status === "done" ? `<p class="reveal">${t.rating ? `${"★".repeat(t.rating)} from the business${t.review ? `: “${esc(t.review)}”` : ""}<br>` : ""}${t.paid_at ? `✅ Paid ${inr(t.payout)} on ${esc(t.paid_at)} by ${esc(t.paid_method)} · ref ${esc(t.paid_ref)}` : "⏳ Payout pending: the academy pays by UPI or bank and records it here."}</p>` : ""}
      ${["assigned", "changes"].includes(t.status) ? `<div class="rowb"><label class="btn ghost sm" style="cursor:pointer">📤 Upload work<input type="file" multiple hidden data-up></label><button class="sm" data-submit>Submit for coach check</button><button class="ghost sm" data-msg>💬 Ask a question</button>${t.status === "assigned" ? '<button class="ghost sm" data-drop>Give it back</button>' : ""}</div>` : ""}
      ${["review", "delivered"].includes(t.status) ? '<div class="rowb"><button class="ghost sm" data-msg>💬 Message</button></div>' : ""}</section>`; };
  const openCard = (t) => { const tpl = tplOf(t.template);
    return `<section class="card ptask${t.eligible ? "" : " dim"}" data-o="${t.id}"><p class="eyebrow">${tpl.icon} ${esc(t.business)}${t.city ? ` · ${esc(t.city)}` : ""}</p><h2>${esc(t.title)}</h2>
      <p class="small"><b>Payout ${inr(t.payout)}</b>${t.deadline ? ` · needed by ${esc(t.deadline)}` : ""}</p><p class="small">${esc(t.brief.length > 220 ? t.brief.slice(0, 220) + "…" : t.brief)}</p>
      ${t.eligible ? '<button data-take>Take this task</button>' : `<p class="small mut">🔒 ${esc(t.why)}</p>`}</section>`; };
  view.innerHTML = `<section class="card earn"><div class="spread"><div><p class="eyebrow">💼 Aii Tasks · paid work</p><h2 style="margin:0">${inr(T.earned)} earned</h2><p class="small mut">${inr(T.paid)} paid out so far</p></div></div>
      <form id="upi" class="rowb"><label class="small" for="upiin"><b>Your UPI ID for payouts</b></label><input id="upiin" value="${esc(T.upi)}" placeholder="name@okbank" maxlength="60" style="flex:1;min-width:180px"><button class="ghost sm">Save</button></form>
      <p class="small" style="margin:8px 0 0">🛡️ Every accepted task goes on your <a href="#me">verified work history</a>: a public page employers can trust, if you switch it on.</p><p class="small mut" style="margin:8px 0 0">Real tasks from businesses. Take one that matches what you've learned, upload your work, and a coach checks it before the business sees it. You're paid after the business accepts it. Keep their files private: don't share or reuse them.</p></section>
    ${active.length ? `<h2>My tasks</h2>${active.map(mineCard).join("")}` : ""}
    <h2>Open tasks${ready.length ? ` · ${ready.length} for you` : ""}</h2>
    ${ready.map(openCard).join("") || `<div class="card"><p class="small mut">${T.open.length ? "No open task matches your finished weeks yet. Keep going: each finished week unlocks more kinds of task." : "No open tasks right now. New ones appear here when businesses post them."}</p></div>`}
    ${later.length ? `<details class="card"><summary><b>Unlock later (${later.length})</b></summary>${later.map(openCard).join("")}</details>` : ""}
    ${past.length ? `<details class="card"><summary><b>Finished (${past.length})</b></summary>${past.map(mineCard).join("")}</details>` : ""}
    <div class="card"><h2>Kinds of task you can unlock</h2><ul class="small">${T.templates.map((t) => `<li>${t.icon} <b>${esc(t.title)}</b>: ${esc(t.courseName)}, finish week ${t.week}</li>`).join("")}</ul></div>`;
  const reload = () => renderTasks(view);
  view.querySelector("#upi").onsubmit = async (e) => { e.preventDefault(); try { await api("POST", "/student/upi", { upi: view.querySelector("#upiin").value.trim() }); toast("UPI ID saved"); } catch (x) { toast(x.message); } };
  view.querySelectorAll("[data-o] [data-take]").forEach((b) => (b.onclick = async () => {
    const id = b.closest("[data-o]").dataset.o;
    if (!confirm(`Take this task? You can hold ${T.activeLimit} at a time. Do it well and on time: the business is real.`)) return;
    b.disabled = true;
    try { await api("POST", `/student/tasks/${id}/take`); toast("It's yours. Read the brief and download the files."); reload(); } catch (x) { toast(x.message); b.disabled = false; reload(); }
  }));
  view.querySelectorAll("[data-t]").forEach((box) => {
    const id = box.dataset.t, q = (s) => box.querySelector(s);
    q("[data-up]")?.addEventListener("change", async (e) => {
      try {
        for (const f of e.target.files) {
          if (f.size > 1024 * 1024) throw new Error(`${f.name} is over 1 MB. Zip it or split it.`);
          await api("POST", `/student/tasks/${id}/files`, { name: f.name, type: f.type, data: await readFile(f) });
        }
        toast("Uploaded"); reload();
      } catch (x) { toast(x.message); }
    });
    q("[data-submit]")?.addEventListener("click", async () => {
      const note = prompt("A note for the coach (optional): what you did, anything to check");
      if (note === null) return;
      try { await api("POST", `/student/tasks/${id}/submit`, { note }); toast("Sent for the coach check"); reload(); } catch (x) { toast(x.message); }
    });
    q("[data-msg]")?.addEventListener("click", async () => {
      const body = prompt("Your message (the academy team and the business see it)");
      if (!body || !body.trim()) return;
      try { await api("POST", `/student/tasks/${id}/note`, { body }); reload(); } catch (x) { toast(x.message); }
    });
    q("[data-drop]")?.addEventListener("click", async () => {
      if (!confirm("Give this task back? Your uploads are removed and another student can take it.")) return;
      try { await api("POST", `/student/tasks/${id}/drop`); reload(); } catch (x) { toast(x.message); }
    });
  });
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
