// Aii Academy student portal: sign in, see enrolled courses, modules, batch and fee status.
(() => {
"use strict";
const app = document.getElementById("app");
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const cur = (r, n) => (r === "ae" ? "AED " : "₹") + Number(n || 0).toLocaleString(r === "ae" ? "en-US" : "en-IN", { maximumFractionDigits: 2 });
const STAR = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="#fff"/><path d="M50 6C54 38 62 46 94 50C62 54 54 62 50 94C46 62 38 54 6 50C38 46 46 38 50 6Z" transform="translate(50 50) scale(.62) translate(-50 -50)" fill="#420490"/><path d="M50 30C52 44 56 48 70 50C56 52 52 56 50 70C48 56 44 52 30 50C44 48 48 44 50 30Z" transform="translate(50 50) scale(.62) translate(-50 -50)" fill="#fff"/></svg>';
const KIND = { lesson: "Lesson", lab: "Lab", task: "AI boss task", check: "Daily check", live: "Live class", project: "Project" };

async function api(method, path, body) {
  const opt = { method, headers: { "x-requested-with": "aii" }, credentials: "same-origin" };
  if (body) { opt.headers["content-type"] = "application/json"; opt.body = JSON.stringify(body); }
  const res = await fetch("/api" + path, opt);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) { const e = new Error(data.error || `Error ${res.status}`); e.status = res.status; throw e; }
  return data;
}

function login() {
  app.innerHTML = `<div class="auth"><form class="card" id="f"><h1>Student portal</h1><p class="mut small">Sign in with the email and password the Aii Academy team sent you on WhatsApp.</p>
    <label for="e">Email</label><input id="e" type="email" required autocomplete="username">
    <label for="p">Password</label><input id="p" type="password" required autocomplete="current-password">
    <p class="small" id="err" style="color:var(--bad)" role="alert"></p>
    <button style="width:100%;justify-content:center">Sign in</button>
    <p class="small mut" style="margin-bottom:0">Not enrolled yet? <a href="/#checkout">Enrol here</a>. Forgot your password? Message us on WhatsApp.</p></form></div>`;
  document.getElementById("f").onsubmit = async (ev) => {
    ev.preventDefault();
    try { await api("POST", "/student/login", { email: e.value, password: p.value }); home(); } catch (x) { err.textContent = x.message; }
  };
}

async function home() {
  let d;
  try { d = await api("GET", "/student/me"); } catch (x) { if (x.status === 401) return login(); app.innerHTML = `<div class="wrap"><div class="card">${esc(x.message)}</div></div>`; return; }
  const first = d.student.name.split(" ")[0];
  const wa = (d.academy.whatsapp || "").replace(/[^\d]/g, "");
  const enrol = d.enrolments.map((e) => {
    const bal = Math.max(0, e.amount_payable - e.paid);
    return `<div class="card"><div class="spread"><div><h2 style="margin:0">${esc(e.course)}</h2><p class="small mut" style="margin:4px 0 0">Ref ${esc(e.ref)}${e.batch ? ` · Batch ${esc(e.batch)}` : ""}${e.start_date ? ` · starts ${esc(e.start_date)}` : ""}${e.schedule ? ` · ${esc(e.schedule)}` : ""}</p></div>
      <span class="pill ${bal > 0 ? "pending" : "ok"}">${bal > 0 ? `Fee due ${cur(e.region, bal)}` : "Fee paid"}</span></div>
      ${e.terms.map((t) => `<h3 style="margin-top:18px">${esc(t.title)}</h3>${t.tools ? `<p class="small mut" style="margin-top:-4px">Tools: ${esc(t.tools)}</p>` : ""}
        ${t.modules.map((m, i) => `<details class="m"><summary><span>${i + 1}. ${esc(m.title)}</span><span class="small mut">${KIND[m.kind] || ""}${m.minutes ? ` · ${m.minutes} min` : ""}</span></summary><div class="body">${m.summary ? `<p><b>${esc(m.summary)}</b></p>` : ""}${m.video_url ? `<p><a href="${esc(m.video_url)}" target="_blank" rel="noopener">Watch the video</a></p>` : ""}${esc(m.content || "Content coming soon.")}${m.tools ? `\n\nTools: ${esc(m.tools)}` : ""}</div></details>`).join("") || '<p class="mut small">Modules will appear here as your coach publishes them.</p>'}`).join("")}</div>`;
  }).join("");
  app.innerHTML = `<header class="shead"><a href="/student/">${STAR}${esc(d.academy.name)}</a><button class="sm" id="out">Sign out</button></header>
    <div class="wrap"><h1>Hi ${esc(first)}</h1>
    ${enrol || `<div class="card"><h2>Your course will appear here</h2><p>Once our team confirms your enrolment, your course, batch and lessons show up on this page.</p>${wa ? `<a class="btn" href="https://wa.me/${wa}" target="_blank" rel="noopener">Message us on WhatsApp</a>` : ""}</div>`}
    <form class="card" id="pw"><h2>Change password</h2><div class="grid g2"><div><label for="p1">Current password</label><input id="p1" type="password" required autocomplete="current-password"></div><div><label for="p2">New password (8+ characters)</label><input id="p2" type="password" minlength="8" required autocomplete="new-password"></div></div><p class="small" id="pmsg" role="status"></p><button>Change password</button></form></div>`;
  document.getElementById("out").onclick = async () => { await api("POST", "/student/logout").catch(() => {}); login(); };
  document.getElementById("pw").onsubmit = async (ev) => {
    ev.preventDefault();
    try { await api("POST", "/student/password", { current: p1.value, password: p2.value }); pmsg.style.color = "var(--ok)"; pmsg.textContent = "Password changed."; ev.target.reset(); }
    catch (x) { pmsg.style.color = "var(--bad)"; pmsg.textContent = x.message; }
  };
}
home();
})();
