// Aii Academy student portal: sign in, see enrolled courses, modules, batch and fee status.
(() => {
"use strict";
const app = document.getElementById("app");
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const cur = (r, n) => (r === "ae" ? "AED " : "₹") + Number(n || 0).toLocaleString(r === "ae" ? "en-US" : "en-IN", { maximumFractionDigits: 2 });
const STAR = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="#fff"/><path d="M50 6C54 38 62 46 94 50C62 54 54 62 50 94C46 62 38 54 6 50C38 46 46 38 50 6Z" transform="translate(50 50) scale(.62) translate(-50 -50)" fill="#420490"/><path d="M50 30C52 44 56 48 70 50C56 52 52 56 50 70C48 56 44 52 30 50C44 48 48 44 50 30Z" transform="translate(50 50) scale(.62) translate(-50 -50)" fill="#fff"/></svg>';
const KIND = { lesson: "Lesson", lab: "AI live lab", task: "AI task", check: "AI check", live: "Live class", project: "Project" };
const AI_KINDS = ["lab", "task", "check"];
const START = { lab: "Start the AI live lab", task: "Start with the AI", check: "Start today's AI check" };

// Group modules by their "Week N · " title prefix. Modules without one stay in their own group.
function weeks(mods, aiLabs, locked) {
  const groups = [];
  for (const m of mods) {
    const w = /^(Week \d+|Intro) · /.exec(m.title);
    const key = w ? (w[1] === "Intro" ? "Start here: course intro" : w[1]) : "";
    let g = groups[groups.length - 1];
    if (!g || g.key !== key) groups.push((g = { key, mods: [] }));
    g.mods.push({ ...m, short: w ? m.title.slice(w[0].length) : m.title });
  }
  const one = (m) => `<details class="m" data-id="${m.id}"><summary><span><span class="tag ${esc(m.kind)}">${locked && (AI_KINDS.includes(m.kind) || m.kind === "project") ? "🔒 " : ""}${KIND[m.kind] || esc(m.kind)}</span>${esc(m.short)}</span><span class="small mut nw">${m.minutes ? `${m.minutes} min` : ""}</span></summary><div class="body">
    ${m.summary ? `<p><b>${esc(m.summary)}</b></p>` : ""}
    ${locked && (AI_KINDS.includes(m.kind) || m.kind === "project") ? `<p class="small mut">🔒 Unlocks when your enrolment is confirmed.</p>` : ""}
    ${locked && m.kind === "live" ? '<p class="small mut">🔒 The class link and recording unlock when your enrolment is confirmed. Here is the class plan:</p>' : ""}
    ${m.video_url ? `<p><a class="btn" href="${esc(m.video_url)}" target="_blank" rel="noopener">${m.kind === "live" ? "Join the live class / watch the recording" : "Watch the video"}</a></p>` : m.kind === "live" && !locked ? '<p class="small mut">Your coach adds the class link and the recording here.</p>' : ""}
    ${AI_KINDS.includes(m.kind) ? "" : `<div class="txt">${esc(m.content || "Content coming soon.")}</div>`}${m.tools ? `<p class="small mut">Tools: ${esc(m.tools)}</p>` : ""}
    ${AI_KINDS.includes(m.kind) && !locked ? (aiLabs ? `<div class="lab" data-lab="${m.id}" data-kind="${esc(m.kind)}"><button class="startlab">${START[m.kind]}</button></div>` : '<p class="small mut">AI labs open when your coach switches them on.</p>') : ""}
  </div></details>`;
  if (groups.length === 1 && !groups[0].key) return groups[0].mods.map(one).join("");
  return groups.map((g, i) => {
    const count = (k) => g.mods.filter((m) => m.kind === k).length;
    const bits = [[count("lesson"), "lesson"], [count("live"), "live class"], [count("lab") + count("task"), "AI lab"], [count("check"), "AI check"], [count("project"), "project"]].filter(([n]) => n).map(([n, l]) => `${n} ${l}${n > 1 ? (l.endsWith("s") ? "es" : "s") : ""}`).join(" · ");
    return `<details class="wk"${i === 0 ? " open" : ""}><summary><h3>${esc(g.key || "More")}</h3><span class="small mut">${bits}</span></summary>${g.mods.map(one).join("")}</details>`;
  }).join("");
}

// ------------------------------------------------------------- AI live lab chat
const STARTER = "Please start the session.";
const store = (id) => `aii-lab-${id}`;
function loadChat(id) { try { return JSON.parse(localStorage.getItem(store(id))) || []; } catch { return []; } }
function saveChat(id, msgs) { try { localStorage.setItem(store(id), JSON.stringify(msgs.slice(-40))); } catch {} }

function openLab(box) {
  const id = box.dataset.lab;
  box.innerHTML = `<div class="chat"><div class="msgs" aria-live="polite"></div>
    <form><label class="sr" for="in${id}" style="position:absolute;left:-9999px">Your answer</label><textarea id="in${id}" placeholder="Type your answer…" title="Enter sends, Shift+Enter adds a new line" maxlength="4000"></textarea><button>Send</button></form>
    <p class="small mut" style="margin:8px 0 0"><span class="st"></span> <a href="#" class="restart">Restart this lab</a></p></div>`;
  const list = box.querySelector(".msgs"), form = box.querySelector("form"), ta = box.querySelector("textarea"), st = box.querySelector(".st");
  let msgs = loadChat(id), busy = false;
  const render = () => {
    list.innerHTML = msgs.map((m, i) => (i === 0 && m.content === STARTER ? "" :
      `<div class="msg ${m.role === "assistant" ? "ai" : "me"}${m.role === "assistant" && /\|.*\|/.test(m.content) ? " mono" : ""}">${esc(m.content)}</div>`)).join("") +
      (busy ? '<div class="msg ai mut">Thinking…</div>' : "");
    list.scrollTop = list.scrollHeight;
  };
  const send = async (text) => {
    if (busy) return;
    msgs.push({ role: "user", content: text }); busy = true; render(); st.textContent = "";
    try {
      const r = await api("POST", `/student/lab/${id}`, { messages: msgs });
      msgs.push({ role: "assistant", content: r.reply + (r.truncated ? "\n\n(…cut short. Type 'continue' to see the rest.)" : "") });
      saveChat(id, msgs);
      if (typeof r.left === "number" && r.left <= 10) st.textContent = `${r.left} AI messages left today.`;
    } catch (x) {
      msgs.pop(); st.style.color = "var(--bad)"; st.textContent = x.message;
      if (text !== STARTER) ta.value = text;
    }
    busy = false; render();
  };
  form.onsubmit = (ev) => { ev.preventDefault(); const t = ta.value.trim(); if (!t) return; ta.value = ""; send(t); };
  ta.onkeydown = (ev) => { if (ev.key === "Enter" && !ev.shiftKey) { ev.preventDefault(); form.requestSubmit(); } };
  box.querySelector(".restart").onclick = (ev) => { ev.preventDefault(); msgs = []; saveChat(id, msgs); render(); send(STARTER); };
  render();
  if (!msgs.length) send(STARTER);
}

async function api(method, path, body) {
  const opt = { method, headers: { "x-requested-with": "aii" }, credentials: "same-origin" };
  if (body) { opt.headers["content-type"] = "application/json"; opt.body = JSON.stringify(body); }
  const res = await fetch("/api" + path, opt);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) { const e = new Error(data.error || `Error ${res.status}`); e.status = res.status; throw e; }
  return data;
}

function login(mode = "code", pre = "") {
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
  let d;
  try { d = await api("GET", "/student/me"); } catch (x) { if (x.status === 401) return login(); app.innerHTML = `<div class="wrap"><div class="card">${esc(x.message)}</div></div>`; return; }
  const first = d.student.name.split(" ")[0];
  const wa = (d.academy.whatsapp || "").replace(/[^\d]/g, "");
  const waBtn = (text) => (wa ? `<a class="btn" href="https://wa.me/${wa}?text=${encodeURIComponent(text)}" target="_blank" rel="noopener">Message us on WhatsApp</a>` : "");
  const enrol = d.enrolments.map((e) => {
    const bal = Math.max(0, e.amount_payable - e.paid);
    const status = e.locked ? `<span class="pill pending">Awaiting confirmation${bal > 0 ? ` · fee ${cur(e.region, bal)}` : ""}</span>`
      : `<span class="pill ${bal > 0 ? "pending" : "ok"}">${bal > 0 ? `Fee due ${cur(e.region, bal)}` : "Fee paid"}</span>`;
    const intro = (e.course_summary || e.terms.length) ? `<div class="intro"><h3 style="margin-top:16px">About this course</h3>
        ${e.course_summary ? `<p>${esc(e.course_summary)}</p>` : ""}
        ${e.course_lab ? `<p class="small"><b>Your lab:</b> ${esc(e.course_lab)}</p>` : ""}
        ${e.terms.length ? `<ul class="small">${e.terms.map((t) => `<li><b>${esc(t.title)}</b>${t.weeks ? ` · ${t.weeks} weeks` : ""}${t.description ? `<br>${esc(t.description)}` : ""}</li>`).join("")}</ul>` : ""}</div>` : "";
    return `<div class="card"><div class="spread"><div><h2 style="margin:0">${esc(e.course)}</h2><p class="small mut" style="margin:4px 0 0">Ref ${esc(e.ref)}${e.batch ? ` · Batch ${esc(e.batch)}` : ""}${e.start_date ? ` · starts ${esc(e.start_date)}` : ""}${e.schedule ? ` · ${esc(e.schedule)}` : ""}</p></div>${status}</div>
      ${e.locked ? `<div class="notice" style="margin-top:14px"><b>Preview access.</b> Read the course intro and all lessons now. Live classes, AI labs, AI checks and the capstone unlock as soon as our team confirms your enrolment and fee.<div style="margin-top:10px">${waBtn(`Hi, I'd like to confirm my enrolment ${e.ref} for ${e.course}.`)}</div></div>` : ""}
      ${intro}
      ${e.terms.map((t) => `<h3 style="margin-top:18px">${esc(t.title)}</h3>${t.tools ? `<p class="small mut" style="margin-top:-4px">Tools: ${esc(t.tools)}</p>` : ""}
        ${t.modules.length ? weeks(t.modules, d.aiLabs, e.locked) : '<p class="mut small">Modules will appear here as your coach publishes them.</p>'}`).join("")}</div>`;
  }).join("");
  const catalog = (d.catalog || []).map((c) => `<div class="card"><h2 style="margin:0">${esc(c.title)}</h2><p class="small mut" style="margin:4px 0 0">${esc(c.audience || "")}</p>${c.summary ? `<p>${esc(c.summary)}</p>` : ""}<a class="btn" href="/#checkout">Enrol</a></div>`).join("");
  app.innerHTML = `<header class="shead"><a href="/student/">${STAR}${esc(d.academy.name)}</a><button class="sm" id="out">Sign out</button></header>
    <div class="wrap"><h1>Hi ${esc(first)}</h1>
    ${enrol || `<div class="card"><h2>Choose your course</h2><p>You're not enrolled in a course yet. Look through the courses below and enrol on the website, or message us and we'll set it up for you.</p>${waBtn("Hi, I'd like to enrol in a course.")}</div>${catalog}`}
    <form class="card" id="pw"><h2>Change password</h2><div class="grid g2"><div><label for="p1">Current password</label><input id="p1" type="password" required autocomplete="current-password"></div><div><label for="p2">New password (8+ characters)</label><input id="p2" type="password" minlength="8" required autocomplete="new-password"></div></div><p class="small" id="pmsg" role="status"></p><button>Change password</button></form></div>`;
  app.querySelectorAll(".startlab").forEach((b) => (b.onclick = () => openLab(b.parentElement)));
  document.getElementById("out").onclick = async () => { await api("POST", "/student/logout").catch(() => {}); login(); };
  document.getElementById("pw").onsubmit = async (ev) => {
    ev.preventDefault();
    try { await api("POST", "/student/password", { current: p1.value, password: p2.value }); pmsg.style.color = "var(--ok)"; pmsg.textContent = "Password changed."; ev.target.reset(); }
    catch (x) { pmsg.style.color = "var(--bad)"; pmsg.textContent = x.message; }
  };
}
home();
})();
