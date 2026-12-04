// Aii Academy student portal: Today (streak, XP, continue, daily practice, week rings), Course (weeks and modules),
// story-card lessons with a game at the end, AI live labs, and the "Ask Aii" tutor.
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
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

let D = null; // GET /student/me
let MODS = new Map(); // module id -> { m, e }
let aiCtx = null; // the module "Ask Aii" talks about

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
const isOpen = (m, e) => !e.locked || m.kind === "lesson";

function toast(text) {
  const t = document.createElement("div");
  t.className = "xpt"; t.textContent = text; t.setAttribute("role", "status");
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
// Group modules by their "Week N · " / "Intro · " title prefix.
function groupWeeks(mods) {
  const groups = [];
  for (const m of mods) {
    const w = /^(Week \d+|Intro) · /.exec(m.title);
    const key = w ? (w[1] === "Intro" ? "Start here" : w[1]) : "More";
    let g = groups[groups.length - 1];
    if (!g || g.key !== key) groups.push((g = { key, mods: [] }));
    m.short = w ? m.title.slice(w[0].length) : m.title;
    g.mods.push(m);
  }
  return groups;
}
function courseWeeks(e) { return e.terms.flatMap((t) => groupWeeks(t.modules).map((g) => ({ ...g, term: t, id: `${e.id}-${t.number}-${g.key.replace(/\W+/g, "")}` }))); }
function ordered(e) { return e.terms.flatMap((t) => t.modules); }
function nextUp(e) { return ordered(e).find((m) => !m.done && isOpen(m, e)); }

function ring(pct, size = 54, label = "") {
  const r = size / 2 - 5, c = 2 * Math.PI * r;
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="bg"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="fg${pct >= 1 ? " full" : ""}" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - Math.min(1, pct))}" transform="rotate(-90 ${size / 2} ${size / 2})"/><text x="50%" y="53%" dominant-baseline="middle" text-anchor="middle">${label}</text></svg>`;
}

// ---------------------------------------------------------------- shell and tabs
const TABS = [["today", "🏠", "Today"], ["course", "📚", "Course"], ["me", "👤", "Profile"]];
function tabNow() { const h = location.hash.slice(1); return TABS.some((t) => t[0] === h) ? h : "today"; }

function shell() {
  const st = D.stats, lv = level(st.xp);
  app.innerHTML = `<header class="shead"><a href="#today">${STAR}<span>${esc(D.academy.name)}</span></a>
      <div class="hright"><span class="chip fire" title="Study streak">🔥 ${st.streak}</span><span class="chip xp" title="Level ${lv.n}: ${esc(lv.name)}">⚡ ${st.xp} XP</span><button class="sm" id="out">Sign out</button></div></header>
    <nav class="tabs" aria-label="Sections">${TABS.map(([k, i, l]) => `<a href="#${k}" data-tab="${k}"><span aria-hidden="true">${i}</span>${l}</a>`).join("")}</nav>
    <main class="wrap" id="view"></main>
    <button class="fab" id="fab" aria-haspopup="dialog">✨ Ask Aii</button>`;
  document.getElementById("out").onclick = async () => { await api("POST", "/student/logout").catch(() => {}); login(); };
  document.getElementById("fab").onclick = openAii;
}
function render(opts = {}) {
  if (!D) return;
  if (!document.getElementById("view")) shell();
  const tab = tabNow();
  document.querySelectorAll(".tabs a").forEach((a) => a.classList.toggle("on", a.dataset.tab === tab));
  const st = D.stats;
  document.querySelector(".chip.fire").textContent = `🔥 ${st.streak}`;
  document.querySelector(".chip.xp").textContent = `⚡ ${st.xp} XP`;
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
  return `<div class="notice"><b>Preview access.</b> Play every lesson now. Live classes, AI labs, AI checks, Ask Aii and the capstone unlock as soon as our team confirms your enrolment and fee.<div style="margin-top:10px">${waBtn(`Hi, I'd like to confirm my enrolment ${e.ref} for ${e.course}.`)}</div></div>`;
}

// ---------------------------------------------------------------- Today
function renderToday(view) {
  const st = D.stats, lv = level(st.xp);
  const first = D.student.name.split(" ")[0];
  const hour = new Date().getHours();
  const hi = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const hero = `<section class="hero"><div class="htop"><div><p class="hi">${hi}, ${esc(first)} 👋</p><h1>${st.activeToday ? "Nice work today." : st.streak ? "Keep your streak alive!" : "Let's start learning."}</h1></div>
      <div class="flame${st.activeToday ? " lit" : ""}" title="Study streak"><b>🔥 ${st.streak}</b><small>day streak</small></div></div>
    <div class="lv"><div class="spread"><b>Level ${lv.n} · ${esc(lv.name)}</b><span class="small">${st.xp} XP${lv.next ? ` · ${lv.next[0] - st.xp} to ${esc(lv.next[1])}` : " · top level"}</span></div><div class="bar"><i style="width:${Math.round(lv.pct * 100)}%"></i></div></div></section>`;
  if (!D.enrolments.length) {
    const catalog = (D.catalog || []).map((c) => `<div class="card"><h2 style="margin:0">${esc(c.title)}</h2><p class="small mut" style="margin:4px 0 0">${esc(c.audience || "")}</p>${c.summary ? `<p>${esc(c.summary)}</p>` : ""}<a class="btn" href="/#checkout">Enrol</a></div>`).join("");
    view.innerHTML = `${hero}<div class="card"><h2>Choose your course</h2><p>You're not enrolled in a course yet. Look through the courses below and enrol on the website, or message us and we'll set it up for you.</p>${waBtn("Hi, I'd like to enrol in a course.")}</div>${catalog}`;
    return;
  }
  const e = D.enrolments[0];
  const nx = nextUp(e);
  const all = ordered(e), doneN = all.filter((m) => m.done).length;
  const cont = nx ? `<section class="card cont k-${esc(nx.kind)}"><p class="eyebrow">${doneN ? "Continue where you left off" : "Start here"}</p>
      <div class="crow"><div><span class="tag ${esc(nx.kind)}">${KIND[nx.kind] || esc(nx.kind)}</span><h2>${esc(nx.short || nx.title)}</h2><p class="small mut">${esc(weekOf(nx))}${nx.minutes ? ` · ${nx.minutes} min` : ""}${nx.play && nx.play.game ? " · 🎮 game" : ""}</p></div>
      <button class="big" data-go="${nx.id}">${nx.kind === "lesson" ? "▶ Play" : "Open"}</button></div></section>`
    : all.length ? `<section class="card cont"><p class="eyebrow">All caught up</p><h2>🎉 You've finished everything that's open.</h2></section>` : "";
  const practice = `<section class="card prac"><div class="crow"><div><p class="eyebrow">Daily 5-minute practice</p><h2>${st.practiceToday ? "✓ Done for today" : "5 quick swipes"}</h2><p class="small mut">${st.practiceToday ? "Come back tomorrow for a new set." : "Mixed questions from your lessons. Earns up to +15 XP and keeps your streak."}</p></div>
      <button class="${st.practiceToday ? "ghost" : "big"}" id="prac">${st.practiceToday ? "Practise again" : "Start"}</button></div></section>`;
  const live = all.find((m) => m.kind === "live" && !m.done);
  const liveCard = live ? `<section class="card livec"><div class="crow"><div><p class="eyebrow"><span class="dot"></span> Next live class</p><h2>${esc(live.short || live.title)}</h2><p class="small mut">${esc(weekOf(live))}${e.schedule ? ` · ${esc(e.schedule)}` : ""}</p></div>
      ${live.video_url ? `<a class="btn big" href="${esc(live.video_url)}" target="_blank" rel="noopener">Join</a>` : `<button class="ghost" data-go="${live.id}">See plan</button>`}</div>
      ${e.locked ? '<p class="small mut" style="margin:8px 0 0">🔒 The class link unlocks when your enrolment is confirmed.</p>' : live.video_url ? "" : '<p class="small mut" style="margin:8px 0 0">Your coach adds the link here before class.</p>'}</section>` : "";
  const weeks = courseWeeks(e);
  const rings = `<section class="card"><div class="spread"><h2 style="margin:0">Your weeks</h2><span class="small mut">${doneN} of ${all.length} done</span></div>
    <div class="rings">${weeks.map((g) => { const d = g.mods.filter((m) => m.done).length; return `<button class="rw" data-week="${g.id}" title="${esc(g.key)}: ${d} of ${g.mods.length} done">${ring(d / g.mods.length, 58, g.key === "Start here" ? "★" : g.key.replace("Week ", ""))}<small>${esc(g.key === "Start here" ? "Intro" : g.key)}</small></button>`; }).join("")}</div></section>`;
  view.innerHTML = `${hero}${e.locked ? lockedNote(e) : ""}${cont}<div class="two">${practice}${liveCard}</div>${rings}`;
  view.querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => go(+b.dataset.go)));
  view.querySelectorAll("[data-week]").forEach((b) => (b.onclick = () => { location.hash = "#course"; render({ week: b.dataset.week }); }));
  view.querySelector("#prac").onclick = openPractice;
}
function weekOf(m) { const w = /^(Week \d+|Intro) · /.exec(m.title); return w ? (w[1] === "Intro" ? "Course intro" : w[1]) : ""; }
// Open a module: lessons play as story cards; anything else opens in the course list.
function go(id) {
  const x = MODS.get(id);
  if (!x) return;
  if (x.m.kind === "lesson") return openPlayer(id);
  if (location.hash !== "#course") history.replaceState(null, "", "#course");
  render({ module: id });
}

// ---------------------------------------------------------------- Course
function moduleHtml(m, e) {
  const lockAi = e.locked && (AI_KINDS.includes(m.kind) || m.kind === "project");
  const cards = m.kind === "lesson" ? buildCards(m) : [];
  const nPoints = cards.filter((c) => c.t === "point").length;
  let body = "";
  if (m.kind === "lesson") {
    body = `${m.summary ? `<p><b>${esc(m.summary)}</b></p>` : ""}
      <button class="big play" data-play="${m.id}">▶ ${m.done ? "Play again" : "Play lesson"}<small>${nPoints} cards${m.play && m.play.game ? " · 🎮 game" : ""}</small></button>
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
  return `<details class="m k-${esc(m.kind)}${m.done ? " done" : ""}" data-id="${m.id}"><summary><span class="ck" aria-label="${m.done ? "Done" : "Not done"}">${m.done ? "✓" : ""}</span><span class="mt"><span class="tag ${esc(m.kind)}">${lockAi ? "🔒 " : ""}${KIND[m.kind] || esc(m.kind)}</span>${esc(m.short || m.title)}</span><span class="small mut nw">${m.minutes ? `${m.minutes} min` : ""}</span></summary>
    <div class="body">${body}${m.tools ? `<p class="small mut">Tools: ${esc(m.tools)}</p>` : ""}</div></details>`;
}
function renderCourse(view, opts) {
  if (!D.enrolments.length) { location.hash = "#today"; return; }
  view.innerHTML = D.enrolments.map((e) => {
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
          const open = opts.week ? opts.week === g.id : opts.module ? g.mods.some((m) => m.id === opts.module) : nx ? g.mods.includes(nx) : g === weeks[0];
          return `<details class="wk" id="wk-${g.id}"${open ? " open" : ""}><summary>${ring(d / g.mods.length, 40, g.key === "Start here" ? "★" : g.key.replace("Week ", ""))}<div class="wkt"><h3>${esc(g.key === "Start here" ? "Start here: course intro" : g.key)}</h3><span class="small mut">${bits}</span></div><span class="small mut nw">${d}/${g.mods.length}</span></summary>
            ${g.mods.map((m) => moduleHtml(m, e)).join("")}</details>`;
        }).join("") : '<p class="mut small">Modules will appear here as your coach publishes them.</p>'}`;
    }).join("");
    return `<div class="card course"><div class="spread"><div><h2 style="margin:0">${esc(e.course)}</h2><p class="small mut" style="margin:4px 0 0">Ref ${esc(e.ref)}${e.batch ? ` · Batch ${esc(e.batch)}` : ""}${e.start_date ? ` · starts ${esc(e.start_date)}` : ""}${e.schedule ? ` · ${esc(e.schedule)}` : ""}</p></div>${status}</div>
      ${e.locked ? lockedNote(e) : ""}${intro}${termHtml}</div>`;
  }).join("");
  view.querySelectorAll("details.m").forEach((d) => d.addEventListener("toggle", () => { if (d.open) aiCtx = MODS.get(+d.dataset.id)?.m || aiCtx; }));
  view.querySelectorAll("[data-play]").forEach((b) => (b.onclick = () => openPlayer(+b.dataset.play)));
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
    if (x) x.m.done = true;
    if (r.gained) toast(`+${r.gained} XP ⚡`);
    return r;
  } catch (x) { toast(x.message); return null; }
}

// ---------------------------------------------------------------- Profile
function renderMe(view) {
  const st = D.stats, lv = level(st.xp);
  const all = D.enrolments.flatMap(ordered);
  const lessons = all.filter((m) => m.kind === "lesson");
  view.innerHTML = `<div class="card"><h2>${esc(D.student.name)}</h2><p class="small mut" style="margin-top:-6px">${esc(D.student.email)}</p>
      <div class="stats"><div><b>${st.xp}</b><span>XP</span></div><div><b>🔥 ${st.streak}</b><span>day streak</span></div><div><b>${lessons.filter((m) => m.done).length}/${lessons.length}</b><span>lessons</span></div><div><b>${lv.n}</b><span>${esc(lv.name)}</span></div></div>
      <h3 style="margin-top:18px">Career levels</h3><ol class="levels">${LEVELS.map(([x, n], i) => `<li class="${i + 1 <= lv.n ? "got" : ""}"><b>${esc(n)}</b><span class="small mut">${x} XP</span></li>`).join("")}</ol>
      <p class="small mut">Earn XP by playing lessons (more for a good game score), attending live classes, finishing AI labs and checks, and the daily practice.</p></div>
    <form class="card" id="pw"><h2>Change password</h2><div class="grid g2"><div><label for="p1">Current password</label><input id="p1" type="password" required autocomplete="current-password"></div><div><label for="p2">New password (8+ characters)</label><input id="p2" type="password" minlength="8" required autocomplete="new-password"></div></div><p class="small" id="pmsg" role="status"></p><button>Change password</button></form>`;
  document.getElementById("pw").onsubmit = async (ev) => {
    ev.preventDefault();
    const msg = document.getElementById("pmsg");
    try { await api("POST", "/student/password", { current: p1.value, password: p2.value }); msg.style.color = "var(--ok)"; msg.textContent = "Password changed."; ev.target.reset(); }
    catch (x) { msg.style.color = "var(--bad)"; msg.textContent = x.message; }
  };
}

// ---------------------------------------------------------------- story-card lessons
// Cards: cover, the Al Noor Trading story, one card per point of the lesson, then the game.
function buildCards(m) {
  const out = [{ t: "cover" }];
  if (m.play && m.play.story) out.push({ t: "story", text: m.play.story });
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
  if (m.play && m.play.game) out.push({ t: "go" });
  else out.push({ t: "end" });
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
function cardHtml(c, m, i, n) {
  if (c.t === "cover") {
    const pts = buildCards(m).filter((x) => x.t === "point").length;
    return `<div class="sc cover"><p class="kick">${esc(weekOf(m) || "Lesson")} · Lesson</p><h2>${esc(m.short || m.title)}</h2>${m.summary ? `<p class="lead">${esc(m.summary)}</p>` : ""}
      <p class="meta">⏱ ${m.minutes || 5} min · ${pts} cards${m.play && m.play.game ? " · 🎮 game at the end" : ""}</p><p class="hint">Tap or swipe to start →</p></div>`;
  }
  if (c.t === "story") {
    return `<div class="sc story"><p class="kick">🏪 Meanwhile at Al Noor Trading…</p><div class="who"><span class="av" aria-hidden="true">👨🏽‍💼</span><div><b>Rahim</b><small>Owner, Al Noor Trading · Dubai &amp; Kochi</small></div></div>
      <blockquote>${esc(c.text)}</blockquote><p class="hint">Let's learn what you need →</p></div>`;
  }
  if (c.t === "go") {
    return `<div class="sc go"><p class="kick">Your turn</p><h2>🎮 ${m.play.game.type === "entry" ? "Balance the books" : "Swipe to sort"}</h2><p class="lead">${esc(m.play.game.prompt)}</p>
      <button class="big light" data-startgame>Play now</button><p class="hint">${m.play.game.type === "entry" ? "Drag or tap accounts onto the debit and credit sides." : "Swipe each card left or right, or tap the buttons."}</p></div>`;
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
  o.close = () => { o.remove(); document.body.classList.remove("noscroll"); removeEventListener("keydown", o.keys); if (prev && prev.focus) prev.focus(); };
  return o;
}

function openPlayer(id) {
  const x = MODS.get(id);
  if (!x) return;
  const { m, e } = x;
  aiCtx = m;
  const cards = buildCards(m);
  const points = cards.filter((c) => c.t === "point").length;
  const o = overlay(m.short || m.title);
  let i = 0, inGame = false;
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
    stage.innerHTML = cardHtml(cards[i], m, pointN, points);
    const card = stage.firstElementChild;
    if (dir && !reduced) card.classList.add(dir > 0 ? "in-r" : "in-l");
    bars.forEach((b, k) => (b.className = k < i ? "done" : k === i ? "now" : ""));
    o.querySelector(".pcount").textContent = `${i + 1} / ${cards.length}`;
    o.querySelector("[data-prev]").disabled = i === 0;
    o.querySelector("[data-next]").disabled = i === cards.length - 1;
    const sg = stage.querySelector("[data-startgame]");
    if (sg) sg.onclick = (ev) => { ev.stopPropagation(); startGame(); };
    const fin = stage.querySelector("[data-finish]");
    if (fin) fin.onclick = async (ev) => { ev.stopPropagation(); await markDone(m.id, 0); result(0, 0); };
  };
  const step = (d) => { if (inGame) return; const before = i; i += d; if (i !== before && i >= 0 && i < cards.length) show(d); else i = before; };
  o.querySelector("[data-prev]").onclick = () => step(-1);
  o.querySelector("[data-next]").onclick = () => step(1);
  // Tap the left third to go back, anywhere else to go on; swipe works too.
  let sx = null, sy = null;
  stage.addEventListener("pointerdown", (ev) => { sx = ev.clientX; sy = ev.clientY; });
  stage.addEventListener("pointerup", (ev) => {
    if (inGame || sx === null || ev.target.closest("button,a,input,textarea")) { sx = null; return; }
    const dx = ev.clientX - sx, dy = ev.clientY - sy; sx = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) return step(dx < 0 ? 1 : -1);
    if (Math.abs(dx) < 10 && Math.abs(dy) < 10) { const r = stage.getBoundingClientRect(); step(ev.clientX < r.left + r.width / 3 ? -1 : 1); }
  });
  o.keys = (ev) => {
    if (document.querySelector(".aii.open")) return;
    if (ev.key === "Escape") close();
    else if (!inGame && (ev.key === "ArrowRight" || ev.key === " ")) { ev.preventDefault(); step(1); }
    else if (!inGame && ev.key === "ArrowLeft") step(-1);
  };
  addEventListener("keydown", o.keys);

  const startGame = () => {
    inGame = true;
    o.querySelector(".pnav").hidden = true;
    bars.forEach((b) => (b.className = "done"));
    const g = m.play.game;
    const fin = async (score, total) => {
      const scaled = total ? Math.round((score / total) * 6) : 0;
      await markDone(m.id, scaled);
      result(score, total);
    };
    if (g.type === "entry") runEntry(stage, g, fin);
    else runSort(stage, g.prompt, g.items.map(([text, side, why]) => ({ text, side, why, left: g.left, right: g.right })), fin);
  };
  const result = (score, total) => {
    inGame = true;
    o.querySelector(".pnav").hidden = true;
    const all = ordered(e);
    const nextLesson = all.slice(all.indexOf(m) + 1).find((n) => n.kind === "lesson");
    const nextAny = all.slice(all.indexOf(m) + 1).find((n) => isOpen(n, e));
    const ratio = total ? score / total : 1;
    stage.innerHTML = `<div class="sc result"><div class="big-emoji" aria-hidden="true">${ratio >= 0.8 ? "🏆" : ratio >= 0.5 ? "👍" : "💪"}</div>
      <h2>${total ? `${score} / ${total} correct` : "Lesson complete"}</h2>
      <p class="lead">${ratio >= 0.8 ? "Brilliant! Rahim is impressed." : ratio >= 0.5 ? "Good going. One more read of the tricky ones and you've got it." : "Practice makes perfect. Try again, or ask Aii to explain."}</p>
      <p class="meta">⚡ ${D.stats.xp} XP · 🔥 ${D.stats.streak}-day streak</p>
      <div class="rbtns">${nextLesson ? `<button class="big light" data-nextl="${nextLesson.id}">Next lesson ▶</button>` : ""}${nextAny && nextAny !== nextLesson && nextAny.kind !== "lesson" ? `<button class="ghost light" data-nexta="${nextAny.id}">Next: ${esc(KIND[nextAny.kind] || "")}</button>` : ""}
      ${total ? '<button class="ghost light" data-again>Play again</button>' : ""}<button class="ghost light" data-back>Back to course</button></div></div>`;
    if (ratio >= 0.8) confetti(stage);
    const q = (s) => stage.querySelector(s);
    if (q("[data-nextl]")) q("[data-nextl]").onclick = () => { o.close(); openPlayer(+q("[data-nextl]").dataset.nextl); };
    if (q("[data-nexta]")) q("[data-nexta]").onclick = () => { const nid = +q("[data-nexta]").dataset.nexta; o.close(); location.hash = "#course"; render({ module: nid }); };
    if (q("[data-again]")) q("[data-again]").onclick = () => { inGame = false; startGame(); };
    q("[data-back]").onclick = () => { o.close(); location.hash = "#course"; render({ module: m.id }); };
  };
  show();
  o.querySelector(".x").focus();
}

// ---------------------------------------------------------------- games
// Swipe-to-sort. items: [{ text, side: "L"|"R", why, left, right }]
function runSort(stage, prompt, items, done) {
  let k = 0, score = 0, answered = false;
  stage.innerHTML = `<div class="game sortg"><p class="gp">${esc(prompt)}</p>
    <div class="bins"><span class="bin l"></span><span class="bin r"></span></div>
    <div class="deck"></div><div class="fb" role="status"></div>
    <div class="gbtns"><button class="side l" data-s="L"></button><button class="side r" data-s="R"></button></div>
    <p class="small gcount"></p></div>`;
  const g = stage.firstElementChild, deck = g.querySelector(".deck"), fb = g.querySelector(".fb"), btns = g.querySelector(".gbtns");
  const card = () => {
    const it = items[k];
    answered = false;
    g.querySelector(".bin.l").textContent = `← ${it.left}`;
    g.querySelector(".bin.r").textContent = `${it.right} →`;
    btns.innerHTML = `<button class="side l" data-s="L">← ${esc(it.left)}</button><button class="side r" data-s="R">${esc(it.right)} →</button>`;
    btns.querySelectorAll("[data-s]").forEach((b) => (b.onclick = () => decide(b.dataset.s)));
    fb.className = "fb"; fb.innerHTML = "";
    deck.innerHTML = `<div class="scard" tabindex="0" aria-label="${esc(it.text)}. Use the left or right arrow keys.">${esc(it.text)}</div>${items[k + 1] ? '<div class="scard under"></div>' : ""}`;
    g.querySelector(".gcount").textContent = `${k + 1} of ${items.length} · ⭐ ${score}`;
    const c = deck.querySelector(".scard");
    let x0 = null, dx = 0;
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
      if (Math.abs(dx) > 80) decide(dx < 0 ? "L" : "R");
      else c.style.transform = "";
    };
    c.addEventListener("pointerup", end); c.addEventListener("pointercancel", end);
    c.focus({ preventScroll: true });
  };
  const decide = (s) => {
    if (answered) return;
    answered = true;
    const it = items[k], ok = s === it.side, c = deck.querySelector(".scard");
    if (ok) score++;
    c.classList.add(s === "L" ? "fly-l" : "fly-r", ok ? "ok" : "bad");
    fb.className = `fb ${ok ? "ok" : "bad"}`;
    fb.innerHTML = `<b>${ok ? "✓ Right!" : `✗ It's “${esc(it.side === "L" ? it.left : it.right)}”.`}</b> ${esc(it.why)}`;
    g.querySelector(".gcount").textContent = `${k + 1} of ${items.length} · ⭐ ${score}`;
    btns.innerHTML = `<button class="big" data-n>${k + 1 < items.length ? "Next →" : "See my score"}</button>`;
    const n = btns.querySelector("[data-n]");
    n.onclick = () => { k++; if (k < items.length) card(); else done(score, items.length); };
    n.focus({ preventScroll: true });
  };
  g.addEventListener("keydown", (ev) => {
    if (answered) return;
    if (ev.key === "ArrowLeft") { ev.preventDefault(); decide("L"); }
    else if (ev.key === "ArrowRight") { ev.preventDefault(); decide("R"); }
  });
  card();
}

// Drag-to-balance journal entries. game: { prompt, rounds: [{ event, amount, accounts, dr, cr, why }] }
function runEntry(stage, game, done) {
  let k = 0, score = 0;
  const round = () => {
    const r = game.rounds[k];
    const accs = [...r.accounts].sort(() => Math.random() - 0.5);
    let sel = null;
    const placed = { dr: null, cr: null };
    stage.innerHTML = `<div class="game entryg"><p class="gp">${esc(game.prompt)}</p>
      <div class="ev"><span class="small">Entry ${k + 1} of ${game.rounds.length}</span><b>${esc(r.event)}</b><span class="amt">${esc(r.amount)}</span></div>
      <div class="scale" aria-hidden="true"><div class="beam"><span class="pan pl"><i></i></span><span class="pan pr"><i></i></span></div><div class="fulcrum"></div></div>
      <div class="slots"><div class="slot" data-side="dr" tabindex="0" role="button" aria-label="Debit side"><small>Debit (Dr)</small><span class="sv">Drop an account</span></div>
        <div class="slot" data-side="cr" tabindex="0" role="button" aria-label="Credit side"><small>Credit (Cr)</small><span class="sv">Drop an account</span></div></div>
      <div class="accs">${accs.map((a) => `<button class="acc" draggable="true" data-a="${esc(a)}">${esc(a)}</button>`).join("")}</div>
      <div class="fb" role="status"></div><div class="gbtns"><button class="big" data-check disabled>Check entry</button></div>
      <p class="small gcount">⭐ ${score}</p></div>`;
    const g = stage.firstElementChild, beam = g.querySelector(".beam"), fb = g.querySelector(".fb"), chk = g.querySelector("[data-check]");
    const paint = () => {
      g.querySelectorAll(".slot").forEach((s) => {
        const v = placed[s.dataset.side];
        s.querySelector(".sv").textContent = v || "Drop an account";
        s.classList.toggle("full", !!v);
      });
      g.querySelectorAll(".acc").forEach((b) => { b.hidden = Object.values(placed).includes(b.dataset.a); b.classList.toggle("sel", b.dataset.a === sel); });
      g.querySelector(".pl i").textContent = placed.dr ? r.amount : "";
      g.querySelector(".pr i").textContent = placed.cr ? r.amount : "";
      beam.style.transform = `rotate(${placed.dr && !placed.cr ? -9 : placed.cr && !placed.dr ? 9 : 0}deg)`;
      chk.disabled = !(placed.dr && placed.cr);
    };
    const put = (side, a) => { if (!a) return; for (const s of ["dr", "cr"]) if (placed[s] === a) placed[s] = null; placed[side] = a; sel = null; paint(); };
    g.querySelectorAll(".acc").forEach((b) => {
      b.onclick = () => { sel = sel === b.dataset.a ? null : b.dataset.a; paint(); };
      b.addEventListener("dragstart", (ev) => { ev.dataTransfer.setData("text/plain", b.dataset.a); ev.dataTransfer.effectAllowed = "move"; });
    });
    g.querySelectorAll(".slot").forEach((s) => {
      const act = () => { if (chk.dataset.locked) return; if (sel) put(s.dataset.side, sel); else if (placed[s.dataset.side]) { placed[s.dataset.side] = null; paint(); } };
      s.onclick = act;
      s.onkeydown = (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); act(); } };
      s.addEventListener("dragover", (ev) => { ev.preventDefault(); s.classList.add("hot"); });
      s.addEventListener("dragleave", () => s.classList.remove("hot"));
      s.addEventListener("drop", (ev) => { ev.preventDefault(); s.classList.remove("hot"); put(s.dataset.side, ev.dataTransfer.getData("text/plain")); });
    });
    chk.onclick = () => {
      if (chk.dataset.locked) return;
      chk.dataset.locked = "1";
      const ok = placed.dr === r.dr && placed.cr === r.cr;
      if (ok) score++;
      g.querySelector(".scale").classList.add(ok ? "ok" : "bad");
      beam.style.transform = ok ? "rotate(0deg)" : "rotate(-9deg)";
      if (!ok && !reduced) { g.querySelector(".slots").classList.add("shake"); }
      g.querySelectorAll(".slot").forEach((s) => s.classList.add(placed[s.dataset.side] === r[s.dataset.side] ? "right" : "wrong"));
      g.querySelectorAll(".acc").forEach((b) => (b.disabled = true));
      fb.className = `fb ${ok ? "ok" : "bad"}`;
      fb.innerHTML = `<b>${ok ? "✓ Balanced!" : `✗ The entry is: Dr ${esc(r.dr)}, Cr ${esc(r.cr)}.`}</b> ${esc(r.why)}`;
      g.querySelector(".gcount").textContent = `⭐ ${score}`;
      g.querySelector(".gbtns").innerHTML = `<button class="big" data-n>${k + 1 < game.rounds.length ? "Next entry →" : "See my score"}</button>`;
      const n = g.querySelector("[data-n]");
      n.onclick = () => { k++; if (k < game.rounds.length) round(); else done(score, game.rounds.length); };
      n.focus({ preventScroll: true });
    };
    paint();
  };
  round();
}

// ---------------------------------------------------------------- daily practice
function openPractice() {
  const pool = [];
  for (const e of D.enrolments) for (const m of ordered(e)) {
    const g = m.play && m.play.game;
    if (g && g.type === "sort") for (const [text, side, why] of g.items) pool.push({ text, side, why, left: g.left, right: g.right, done: m.done, prompt: g.prompt });
  }
  if (!pool.length) return toast("Practice opens once your lessons are published.");
  const doneItems = pool.filter((p) => p.done);
  const src = doneItems.length >= 5 ? doneItems : pool.slice(0, Math.max(5, Math.min(pool.length, 24)));
  // The same 5 questions all day: shuffle with today's date as the seed.
  let seed = [...new Date().toISOString().slice(0, 10)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  const pick = [...src].sort(() => rnd() - 0.5).slice(0, 5);
  const o = overlay("Daily practice");
  o.innerHTML = `<div class="ptop"><span class="small">⚡ Daily 5-minute practice</span><button class="x" aria-label="Close practice">✕</button></div><div class="stage"></div>`;
  const stage = o.querySelector(".stage");
  const close = () => { o.close(); render({ keepScroll: true }); };
  o.querySelector(".x").onclick = close;
  o.keys = (ev) => { if (ev.key === "Escape" && !document.querySelector(".aii.open")) close(); };
  addEventListener("keydown", o.keys);
  runSort(stage, "Mixed questions from your lessons. Swipe or tap.", pick, async (score, total) => {
    let gained = 0;
    try { const r = await api("POST", "/student/practice", { score }); D.stats = r.stats; gained = r.gained; } catch (x) { toast(x.message); }
    if (gained) toast(`+${gained} XP ⚡`);
    stage.innerHTML = `<div class="sc result"><div class="big-emoji" aria-hidden="true">${score >= 4 ? "🏆" : score >= 3 ? "👍" : "💪"}</div><h2>${score} / ${total} correct</h2>
      <p class="lead">${gained ? `+${gained} XP. ` : "Practice XP is once a day. "}🔥 ${D.stats.streak}-day streak.</p><div class="rbtns"><button class="big light" data-back>Done</button></div></div>`;
    if (score >= 4) confetti(stage);
    stage.querySelector("[data-back]").onclick = close;
  });
  o.querySelector(".x").focus();
}

// ---------------------------------------------------------------- AI live lab chat
const STARTER = "Please start the session.";
const store = (id) => `aii-lab-${id}`;
function loadChat(key) { try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; } }
function saveChat(key, msgs) { try { localStorage.setItem(key, JSON.stringify(msgs.slice(-40))); } catch {} }

function chatBox(box, { key, path, body, starter, placeholder, welcome, chips = [] }) {
  box.innerHTML = `<div class="chat"><div class="msgs" aria-live="polite"></div>
    ${chips.length ? `<div class="qchips">${chips.map(([l, t]) => `<button type="button" class="qc" data-t="${esc(t)}">${esc(l)}</button>`).join("")}</div>` : ""}
    <form><textarea aria-label="Your message" placeholder="${esc(placeholder)}" title="Enter sends, Shift+Enter adds a new line" maxlength="4000"></textarea><button>Send</button></form>
    <p class="small mut" style="margin:8px 0 0"><span class="st"></span> <a href="#" class="restart">${starter ? "Restart this lab" : "Clear chat"}</a></p></div>`;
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
  return { focus: () => ta.focus() };
}
function openLab(box) {
  const id = box.dataset.lab;
  chatBox(box, { key: store(id), path: `/student/lab/${id}`, body: {}, starter: true, placeholder: "Type your answer…" });
}

// ---------------------------------------------------------------- Ask Aii tutor
const TUTOR_CHIPS = [
  ["💡 Explain simply", "Explain this simply, in 5 short lines."],
  ["🏪 Shop example", "Give me an example from a small shop or trading company."],
  ["🗣️ Malayalam", "Please explain this in simple Malayalam."],
  ["❓ Quiz me", "Quiz me on this, one question at a time."],
];
function openAii() {
  let p = document.querySelector(".aii");
  if (!p) {
    p = document.createElement("aside");
    p.className = "aii"; p.setAttribute("role", "dialog"); p.setAttribute("aria-label", "Ask Aii, your AI tutor");
    document.body.appendChild(p);
  }
  const m = aiCtx;
  const about = m ? (m.short || m.title) : D.enrolments[0] ? D.enrolments[0].course : "your course";
  p.innerHTML = `<header><div><b>✨ Ask Aii</b><small>About: ${esc(about)}</small></div><button class="x" aria-label="Close Ask Aii">✕</button></header><div class="aiibody"></div>`;
  p.classList.add("open");
  const shut = () => { p.classList.remove("open"); document.getElementById("fab")?.focus(); };
  p.querySelector(".x").onclick = shut;
  p.onkeydown = (ev) => { if (ev.key === "Escape") { ev.stopPropagation(); shut(); } };
  const b = p.querySelector(".aiibody");
  if (!D.aiTutor) {
    const locked = D.enrolments.find((e) => e.locked);
    b.innerHTML = `<div class="aiilock"><p class="big-emoji" aria-hidden="true">✨🔒</p>${locked
      ? `<p><b>Ask Aii unlocks when your enrolment is confirmed.</b></p><p class="small mut">Aii is your AI tutor: it explains any lesson simply, gives shop examples, answers in Malayalam and quizzes you.</p>${waBtn(`Hi, I'd like to confirm my enrolment ${locked.ref} for ${locked.course}.`)}`
      : D.enrolments.length ? "<p><b>Ask Aii opens when your coach switches on the AI.</b></p>" : "<p><b>Ask Aii opens once you're enrolled in a course.</b></p>"}</div>`;
    p.querySelector(".x").focus();
    return;
  }
  const c = chatBox(b, {
    key: `aii-tutor-${m ? m.id : "course"}`, path: "/student/tutor", body: m ? { module_id: m.id } : {}, starter: false,
    placeholder: "Ask anything, in English or Malayalam…", chips: TUTOR_CHIPS,
    welcome: `Hi ${D.student.name.split(" ")[0]}! I'm Aii, your AI tutor. Ask me anything about “${about}”, or tap a button below.`,
  });
  c.focus();
}

// ---------------------------------------------------------------- sign in
function login(mode = "code", pre = "") {
  D = null;
  document.querySelector(".aii")?.remove();
  const pw = mode === "password";
  app.innerHTML = `<div class="auth"><form class="card" id="f"><h1>Student portal</h1><p class="mut small">${pw ? "Sign in with the email and password the Aii Academy team sent you." : "Enter the email you enrolled with and we'll email you a 6-digit login code."}</p>
    <label for="e">Email</label><input id="e" type="email" required autocomplete="username" value="${esc(pre)}">
    ${pw ? '<label for="p">Password</label><input id="p" type="password" required autocomplete="current-password">' : ""}
    <div id="codebox" hidden><label for="c">6-digit code</label><input id="c" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="one-time-code"></div>
    <p class="small" id="msg" role="status"></p>
    <button id="go" style="width:100%;justify-content:center">${pw ? "Sign in" : "Email me a code"}</button>
    <p class="small" style="text-align:center"><a href="#" id="sw">${pw ? "Sign in with an email code instead" : "Sign in with a password instead"}</a></p>
    <p class="small mut" style="margin-bottom:0">Not enrolled yet? <a href="/#checkout">Enrol here</a>. Trouble signing in? Message us on WhatsApp.</p></form></div>`;
  const say = (t, bad) => { msg.style.color = bad ? "var(--bad)" : "var(--ok)"; msg.textContent = t; };
  document.getElementById("sw").onclick = (ev) => { ev.preventDefault(); login(pw ? "code" : "password", e.value); };
  let sent = false;
  document.getElementById("f").onsubmit = async (ev) => {
    ev.preventDefault(); go.disabled = true;
    try {
      if (pw) { await api("POST", "/student/login", { email: e.value, password: p.value }); return home(); }
      if (!sent) {
        const r = await api("POST", "/student/otp/request", { email: e.value });
        sent = true; e.readOnly = true; codebox.hidden = false; c.required = true; c.focus(); go.textContent = "Sign in"; say(r.message);
      } else { await api("POST", "/student/otp/verify", { email: e.value, code: c.value.trim() }); return home(); }
    } catch (x) { say(x.status === 503 ? "Email codes are not available right now. Sign in with your password." : x.message, true); }
    go.disabled = false;
  };
}

async function home() {
  try { D = await api("GET", "/student/me"); }
  catch (x) { if (x.status === 401) return login(); app.innerHTML = `<div class="wrap"><div class="card">${esc(x.message)}</div></div>`; return; }
  MODS = new Map();
  for (const e of D.enrolments) for (const m of ordered(e)) MODS.set(m.id, { m, e });
  for (const e of D.enrolments) courseWeeks(e); // sets m.short
  render();
}
home();
})();
