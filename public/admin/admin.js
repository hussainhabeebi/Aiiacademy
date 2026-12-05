// Aii Academy admin console (no framework). Talks to /api/admin/*.
(() => {
"use strict";
const app = document.getElementById("app");
const dlg = document.getElementById("dlg");
const S = { me: null, settings: {}, counts: {} };

// ------------------------------------------------------------ helpers
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const cur = (region, n) => (region === "ae" ? "AED " : "₹") + Number(n || 0).toLocaleString(region === "ae" ? "en-US" : "en-IN", { maximumFractionDigits: 2 });
const day = (iso) => (iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—");
const when = (iso) => (iso ? new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "—");
const pill = (s, label) => `<span class="pill ${esc(s)}">${esc(label || s)}</span>`;
const termLabel = (n) => (Number(n) === 0 ? "Term 1 + 2" : `Term ${n}`);
const canEdit = () => S.me && (S.me.role === "owner" || S.me.role === "admin");
const STAR_LIGHT = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="#420490"/><path d="M50 6C54 38 62 46 94 50C62 54 54 62 50 94C46 62 38 54 6 50C38 46 46 38 50 6Z" transform="translate(50 50) scale(.62) translate(-50 -50)" fill="#fff"/><path d="M50 30C52 44 56 48 70 50C56 52 52 56 50 70C48 56 44 52 30 50C44 48 48 44 50 30Z" transform="translate(50 50) scale(.62) translate(-50 -50)" fill="#420490"/></svg>';
const STAR = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="#fff"/><path d="M50 6C54 38 62 46 94 50C62 54 54 62 50 94C46 62 38 54 6 50C38 46 46 38 50 6Z" transform="translate(50 50) scale(.62) translate(-50 -50)" fill="#420490"/><path d="M50 30C52 44 56 48 70 50C56 52 52 56 50 70C48 56 44 52 30 50C44 48 48 44 50 30Z" transform="translate(50 50) scale(.62) translate(-50 -50)" fill="#fff"/></svg>';

async function api(method, path, body) {
  const opt = { method, headers: { "x-requested-with": "aii" }, credentials: "same-origin" };
  if (body !== undefined) { opt.headers["content-type"] = "application/json"; opt.body = JSON.stringify(body); }
  let res;
  try { res = await fetch("/api" + path, opt); } catch { throw new Error("Network error. Check your connection."); }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && !path.includes("/login") && !path.includes("/setup") && !path.includes("/otp/")) { S.me = null; renderAuth(); throw new Error(data.error || "Please sign in"); }
  if (!res.ok) { const e = new Error(data.error || `Error ${res.status}`); e.status = res.status; throw e; }
  return data;
}
function toast(msg, err) {
  const t = document.createElement("div");
  t.className = "toast" + (err ? " err" : "");
  t.setAttribute("role", err ? "alert" : "status");
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), err ? 6000 : 3000);
}
// Phone number for wa.me links: digits with the country code. Numbers saved without one get +91,
// or +971 for UAE students (UAE mobiles are 9 digits starting with 5, or 05... locally).
function waNum(phone, country) {
  let d = String(phone || "").replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  const uae = /uae|emirates/i.test(country || "");
  if (d.startsWith("0")) d = (uae ? "971" : "91") + d.replace(/^0+/, "");
  else if (d.length === 9 && d.startsWith("5")) d = "971" + d;
  else if (d.length === 10) d = (uae && d.startsWith("5") ? "971" : "91") + d;
  return d.length >= 11 ? d : "";
}
const guard = (fn) => async (...a) => { try { await fn(...a); } catch (e) { toast(e.message, true); } };

// Generic form dialog. fields: {name,label,type,options,value,hint,required,full,placeholder}
function formDialog({ title, intro = "", fields, submitLabel = "Save", onSubmit, danger }) {
  const f = fields.map((x) => {
    const id = "f_" + x.name;
    const req = x.required ? " required" : "";
    const ph = x.placeholder ? ` placeholder="${esc(x.placeholder)}"` : "";
    let input;
    if (x.type === "select") input = `<select id="${id}" name="${x.name}"${req}>${x.options.map((o) => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}"${String(v) === String(x.value ?? "") ? " selected" : ""}>${esc(l)}</option>`; }).join("")}</select>`;
    else if (x.type === "textarea") input = `<textarea id="${id}" name="${x.name}" rows="${x.rows || 4}"${req}${ph}>${esc(x.value)}</textarea>`;
    else if (x.type === "checkbox") return `<label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="${id}" name="${x.name}" style="width:18px;min-height:18px"${x.value ? " checked" : ""}> ${esc(x.label)}</label>`;
    else input = `<input id="${id}" name="${x.name}" type="${x.type || "text"}" value="${esc(x.value)}"${req}${ph}${x.type === "number" ? ' step="any" min="0"' : ""}${x.list ? ` list="${x.list}"` : ""} autocomplete="off">`;
    return `<div${x.full === false ? "" : ""}><label for="${id}">${esc(x.label)}</label>${input}${x.hint ? `<div class="hint">${esc(x.hint)}</div>` : ""}</div>`;
  }).join("");
  dlg.innerHTML = `<form method="dialog"><h2>${esc(title)}</h2>${intro}<div class="grid g2" style="gap:0 14px">${f}</div><p class="small" id="dlg_err" style="color:var(--bad)" role="alert"></p><div class="actions"><button type="button" class="ghost" id="dlg_cancel">Cancel</button><button type="submit"${danger ? ' class="danger"' : ""}>${esc(submitLabel)}</button></div></form>`;
  dlg.querySelectorAll("textarea").forEach((t) => (t.closest("div").style.gridColumn = "1/-1"));
  dlg.querySelector("#dlg_cancel").onclick = () => dlg.close();
  dlg.querySelector("form").onsubmit = async (e) => {
    e.preventDefault();
    const vals = {};
    for (const x of fields) {
      const el = dlg.querySelector("#f_" + x.name);
      vals[x.name] = x.type === "checkbox" ? el.checked : el.value;
    }
    const btn = dlg.querySelector("button[type=submit]");
    btn.disabled = true;
    try { await onSubmit(vals); dlg.close(); } catch (err) { dlg.querySelector("#dlg_err").textContent = err.message; } finally { btn.disabled = false; }
  };
  dlg.showModal();
  const first = dlg.querySelector("input,select,textarea");
  if (first) first.focus();
}
function confirmDialog(title, text, label, fn) {
  formDialog({ title, intro: `<p>${esc(text)}</p>`, fields: [], submitLabel: label, danger: true, onSubmit: fn });
}
function secretDialog(title, html) {
  dlg.innerHTML = `<form method="dialog"><h2>${esc(title)}</h2>${html}<div class="actions"><button>Done</button></div></form>`;
  dlg.querySelectorAll("[data-copy]").forEach((b) => (b.onclick = (e) => { e.preventDefault(); navigator.clipboard?.writeText(b.dataset.copy).then(() => (b.textContent = "Copied")); }));
  dlg.showModal();
}

// ------------------------------------------------------------ auth screens
async function renderAuth() {
  let st = { needsSetup: false };
  try { st = await api("GET", "/admin/setup-status"); } catch (e) { app.innerHTML = `<div class="auth"><div class="card"><h2>Admin is not ready</h2><p>${esc(e.message)}</p><p class="small mut">See the README section "Admin backend setup".</p></div></div>`; return; }
  if (st.needsSetup) {
    app.innerHTML = `<div class="auth"><form class="card" id="setup"><div class="brand" style="color:var(--ink);padding:0 0 10px">${STAR_LIGHT}Aii Academy admin</div>
      <h1>First-time setup</h1><p class="mut small">Create the owner account. You need the setup key you saved in Cloudflare as <code>ADMIN_SETUP_KEY</code>.</p>
      ${st.setupKeyConfigured ? "" : '<div class="notice">ADMIN_SETUP_KEY is not set in Cloudflare yet. Add it, redeploy, then reload this page.</div>'}
      ${st.encryptionConfigured ? "" : '<div class="notice">ENCRYPTION_KEY is not set yet. You can finish setup, but AI keys can only be saved once it is set.</div>'}
      <label for="s_key">Setup key</label><input id="s_key" type="password" required autocomplete="off">
      <label for="s_name">Your name</label><input id="s_name" required autocomplete="name">
      <label for="s_email">Email</label><input id="s_email" type="email" required autocomplete="email">
      <label for="s_pw">Password (8+ characters)</label><input id="s_pw" type="password" minlength="8" required autocomplete="new-password">
      <p class="small" id="s_err" style="color:var(--bad)" role="alert"></p>
      <button style="width:100%;justify-content:center">Create owner account</button></form></div>`;
    document.getElementById("setup").onsubmit = async (e) => {
      e.preventDefault();
      try {
        await api("POST", "/admin/setup", { setupKey: s_key.value, name: s_name.value, email: s_email.value, password: s_pw.value });
        boot();
      } catch (err) { s_err.textContent = err.message; }
    };
    return;
  }
  loginForm();
}

function loginForm(mode = "password", pre = "") {
  const pw = mode === "password";
  app.innerHTML = `<div class="auth"><form class="card" id="login"><h1>Aii Academy admin</h1><p class="mut small">${pw ? "Sign in to manage courses, students, fees and AI." : "We'll email a 6-digit login code to your staff email."}</p>
    <label for="l_email">Email</label><input id="l_email" type="email" required autocomplete="username" value="${esc(pre)}">
    ${pw ? '<label for="l_pw">Password</label><input id="l_pw" type="password" required autocomplete="current-password">' : ""}
    <div id="l_codebox" hidden><label for="l_code">6-digit code</label><input id="l_code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="one-time-code"></div>
    <p class="small" id="l_err" role="status"></p>
    <button id="l_go" style="width:100%;justify-content:center">${pw ? "Sign in" : "Email me a code"}</button>
    <p class="small" style="text-align:center"><a href="#" id="l_sw">${pw ? "Sign in with an email code instead" : "Sign in with a password instead"}</a></p>
    <p class="small mut" style="margin-bottom:0">Forgot your password? Use an email code, or ask the academy owner to reset it.</p></form></div>`;
  const say = (t, bad) => { l_err.style.color = bad ? "var(--bad)" : "var(--ok)"; l_err.textContent = t; };
  document.getElementById("l_sw").onclick = (e) => { e.preventDefault(); loginForm(pw ? "code" : "password", l_email.value); };
  let sent = false;
  document.getElementById("login").onsubmit = async (e) => {
    e.preventDefault(); l_go.disabled = true;
    try {
      if (pw) { await api("POST", "/admin/login", { email: l_email.value, password: l_pw.value }); return boot(); }
      if (!sent) {
        const r = await api("POST", "/admin/otp/request", { email: l_email.value });
        sent = true; l_email.readOnly = true; l_codebox.hidden = false; l_code.required = true; l_code.focus(); l_go.textContent = "Sign in"; say(r.message);
      } else { await api("POST", "/admin/otp/verify", { email: l_email.value, code: l_code.value.trim() }); return boot(); }
    } catch (err) { say(err.status === 503 ? "Email codes are not set up yet. Sign in with your password." : err.message, true); }
    l_go.disabled = false;
  };
}

// ------------------------------------------------------------ shell
const NAV = [
  ["Overview", [["dashboard", "Dashboard"]]],
  ["Learners", [["students", "Students", "pending"], ["enrolments", "Enrolments & fees"], ["batches", "Batches"]]],
  ["Learning", [["courses", "Courses"], ["learning", "Learning insights"]]],
  ["Aii Tasks", [["tasks", "Paid tasks", "tasks"], ["businesses", "Businesses"]]],
  ["Platform", [["ai", "AI & tokens", null, true], ["staff", "Staff", null, true], ["settings", "Settings"], ["audit", "Activity log", null, true]]],
];
function shell(active, content) {
  const nav = NAV.map(([h, items]) => `<h4>${h}</h4>` + items.filter((i) => !i[3] || canEdit()).map(([k, l, c]) =>
    `<a href="#/${k}" class="${active === k ? "on" : ""}"${active === k ? ' aria-current="page"' : ""}>${l}${c && S.counts[c] ? `<span class="count">${S.counts[c]}</span>` : ""}</a>`).join("")).join("");
  app.innerHTML = `<div class="layout"><aside class="side"><a class="brand" href="#/dashboard">${STAR}<span>Aii Academy<small>Admin console</small></span></a><nav class="nav" aria-label="Admin">${nav}</nav>
    <div class="me">${esc(S.me.name)}<br><span class="small">${esc(S.me.email)} · ${esc(S.me.role)}</span><br><button class="sm" id="logout">Sign out</button></div></aside><main id="main">${content}</main></div>`;
  document.getElementById("logout").onclick = guard(async () => { await api("POST", "/admin/logout"); S.me = null; renderAuth(); });
  return document.getElementById("main");
}

// ------------------------------------------------------------ pages
const pages = {};

pages.dashboard = async () => {
  const d = await api("GET", "/admin/dashboard");
  S.counts = d.counts;
  const c = d.counts;
  const money = d.money.map((m) => `<div class="card stat"><span>${m.region === "ae" ? "UAE (AED)" : "India (INR)"} fees</span><b>${cur(m.region, m.paid)}</b><span>collected of ${cur(m.region, m.payable)} · outstanding <strong>${cur(m.region, m.payable - m.paid)}</strong></span></div>`).join("");
  const checks = [
    [S.settings.whatsapp, "WhatsApp number set", "#/settings"],
    [c.courses > 0, "At least one published course", "#/courses"],
    [c.batches > 0, "A batch is planned", "#/batches"],
    [c.ai_keys > 0, "AI key added and tested", "#/ai"],
  ];
  const m = shell("dashboard", `<div class="top"><h1>Dashboard</h1><a class="btn ghost" href="/" target="_blank" rel="noopener">Open website</a></div>
    <div class="grid g4">
      <a class="card stat" href="#/students?status=pending" style="text-decoration:none;color:inherit"><span>New registrations</span><b>${c.pending}</b><span>waiting for approval</span></a>
      <div class="card stat"><span>Active students</span><b>${c.active}</b><span>of ${c.students} total</span></div>
      <div class="card stat"><span>Open enrolments</span><b>${c.open_enrolments}</b><span>pending or confirmed</span></div>
      <div class="card stat"><span>Published courses</span><b>${c.courses}</b><span>${c.batches} active batches</span></div>
    </div>
    <div class="grid g2">${money || '<div class="card mut">No fees recorded yet.</div>'}</div>
    <div class="grid g2" style="align-items:start">
      <div><h2>Latest enrolments</h2><div class="tablewrap"><table><thead><tr><th>Ref</th><th>Student</th><th>Course</th><th class="right">Amount</th><th>Status</th></tr></thead><tbody>
      ${d.recent.map((r) => `<tr><td class="nw">${esc(r.ref)}<div class="small mut">${day(r.created_at)}</div></td><td>${esc(r.name)}<div class="small mut">${esc(r.phone)}</div></td><td>${esc(r.course)}</td><td class="right nw">${cur(r.region, r.amount_payable)}</td><td>${pill(r.status)}</td></tr>`).join("") || '<tr><td colspan="5" class="mut">No enrolments yet. Website enrolments appear here automatically.</td></tr>'}
      </tbody></table></div></div>
      <div class="card"><h2>Setup checklist</h2>${checks.map(([ok, t, h]) => `<p style="margin:6px 0">${ok ? pill("ok", "Done") : pill("pending", "To do")} <a href="${h}">${t}</a></p>`).join("")}</div>
    </div>`);
};

pages.students = async (q) => {
  const status = q.get("status") || "";
  const search = q.get("q") || "";
  const d = await api("GET", `/admin/students?status=${encodeURIComponent(status)}&q=${encodeURIComponent(search)}`);
  const tabs = [["", "All"], ["pending", "Pending"], ["active", "Active"], ["suspended", "Suspended"], ["completed", "Completed"]];
  const m = shell("students", `<div class="top"><h1>Students</h1>${canEdit() ? '<button id="add">Add student</button>' : ""}</div>
    <div class="filters"><div class="tabs" role="group" aria-label="Filter by status">${tabs.map(([v, l]) => `<button class="${status === v ? "on" : ""}" data-st="${v}">${l}</button>`).join("")}</div>
    <form id="sf" class="row"><input id="sq" type="search" placeholder="Search name, email or phone" value="${esc(search)}" aria-label="Search students"><button class="ghost">Search</button></form></div>
    <div class="tablewrap"><table><thead><tr><th>Name</th><th>Contact</th><th>Country</th><th>Status</th><th>Enrolments</th><th>Registered</th><th>Last login</th></tr></thead><tbody>
    ${d.students.map((s) => `<tr class="click" data-id="${s.id}" tabindex="0"><td><b>${esc(s.name)}</b></td><td>${esc(s.email)}<div class="small mut">${esc(s.phone)}</div></td><td>${esc(s.country)}</td><td>${pill(s.status)}</td><td>${s.enrolments}</td><td class="nw">${day(s.created_at)}</td><td class="nw">${when(s.last_login)}</td></tr>`).join("") || '<tr><td colspan="7" class="mut">No students found.</td></tr>'}
    </tbody></table></div>`);
  m.querySelectorAll("[data-st]").forEach((b) => (b.onclick = () => (location.hash = `#/students?status=${b.dataset.st}`)));
  m.querySelector("#sf").onsubmit = (e) => { e.preventDefault(); location.hash = `#/students?status=${status}&q=${encodeURIComponent(sq.value)}`; };
  m.querySelectorAll("tr[data-id]").forEach((r) => { const go = () => (location.hash = `#/student/${r.dataset.id}`); r.onclick = go; r.onkeydown = (e) => e.key === "Enter" && go(); });
  const add = m.querySelector("#add");
  if (add) add.onclick = () => studentForm();
};
function studentForm(s = {}) {
  formDialog({
    title: s.id ? "Edit student" : "Add student",
    fields: [
      { name: "name", label: "Full name", value: s.name, required: true },
      { name: "email", label: "Email", type: "email", value: s.email, required: true },
      { name: "phone", label: "WhatsApp number", value: s.phone, placeholder: "+91 or +971" },
      { name: "country", label: "Country", type: "select", options: ["India", "UAE", "Other"], value: s.country || "India" },
      { name: "tax_id", label: "GSTIN / TRN (optional)", value: s.tax_id },
      { name: "notes", label: "Notes", type: "textarea", value: s.notes },
    ],
    onSubmit: async (v) => {
      if (s.id) { await api("PUT", `/admin/students/${s.id}`, v); toast("Student updated"); route(); }
      else { const r = await api("POST", "/admin/students", v); toast("Student added"); location.hash = `#/student/${r.id}`; }
    },
  });
}

async function loadLookups() {
  const [c, b] = await Promise.all([api("GET", "/admin/courses"), api("GET", "/admin/batches")]);
  return { courses: c.courses, batches: b.batches };
}
function enrolForm(e, studentId, lk) {
  formDialog({
    title: e.id ? `Edit enrolment ${e.ref}` : "Add enrolment",
    fields: [
      { name: "course_id", label: "Course", type: "select", options: [["", "— choose —"], ...lk.courses.map((c) => [c.id, c.title])], value: e.course_id, required: true },
      { name: "term_number", label: "Term", type: "select", options: [[1, "Term 1"], [2, "Term 2"], [0, "Term 1 + 2"]], value: e.term_number ?? 1 },
      { name: "plan", label: "Plan", type: "select", options: [["live", "Live batch"], ["self", "Self-paced"], ["Live batch", "Live batch (website)"], ["Self-paced", "Self-paced (website)"]], value: e.plan || "live" },
      { name: "batch_id", label: "Batch", type: "select", options: [["", "Not assigned"], ...lk.batches.map((b) => [b.id, `${b.name} · ${b.course}`])], value: e.batch_id || "" },
      { name: "region", label: "Billing country", type: "select", options: [["in", "India (INR, GST)"], ["ae", "UAE (AED, VAT)"]], value: e.region || "in" },
      { name: "amount_payable", label: "Amount payable (incl. tax)", type: "number", value: e.amount_payable ?? "", required: true },
      { name: "status", label: "Status", type: "select", options: ["pending", "confirmed", "completed", "cancelled"], value: e.status || "pending", hint: "Pending: the student previews the intro and lessons. Confirmed: their term(s) open fully. Cancelled: hidden." },
      { name: "full_access", label: "Full access: open every module of the course (both terms, live class links, AI labs, checks and capstone), even before the fee is confirmed", type: "checkbox", value: !!e.full_access },
      { name: "note", label: "Note", type: "textarea", value: e.note },
    ],
    onSubmit: async (v) => {
      if (e.id) await api("PUT", `/admin/enrolments/${e.id}`, v);
      else await api("POST", "/admin/enrolments", { ...v, student_id: studentId });
      toast("Enrolment saved"); route();
    },
  });
}
function paymentForm(e) {
  const bal = Math.max(0, (e.amount_payable || 0) - (e.paid || 0));
  formDialog({
    title: `Record payment · ${e.ref}`,
    intro: `<p class="small mut">Payable ${cur(e.region, e.amount_payable)} · paid ${cur(e.region, e.paid)} · balance <b>${cur(e.region, bal)}</b></p>`,
    fields: [
      { name: "amount", label: `Amount received (${e.region === "ae" ? "AED" : "INR"})`, type: "number", value: bal || "", required: true },
      { name: "method", label: "Method", type: "select", options: [["upi", "UPI"], ["bank", "Bank transfer"], ["cash", "Cash"], ["card", "Card"], ["cheque", "Cheque"], ["other", "Other"]] },
      { name: "paid_on", label: "Date received", type: "date", value: new Date().toISOString().slice(0, 10), required: true },
      { name: "reference", label: "Transaction / receipt reference", placeholder: "UPI ref, cheque no." },
      { name: "note", label: "Note", type: "textarea" },
    ],
    submitLabel: "Record payment",
    onSubmit: async (v) => { await api("POST", "/admin/payments", { ...v, enrolment_id: e.id }); toast("Payment recorded"); route(); },
  });
}
function payStatus(e) {
  if (e.status === "cancelled") return pill("cancelled");
  if (e.paid >= e.amount_payable && e.amount_payable > 0) return pill("paid", "Paid");
  if (e.paid > 0) return pill("partial", "Part paid");
  return pill("unpaid", "Unpaid");
}

pages.student = async (q, id) => {
  const [d, lk] = await Promise.all([api("GET", `/admin/students/${id}`), loadLookups()]);
  const s = d.student;
  const wa = waNum(s.phone, s.country);
  const m = shell("students", `<div class="top"><div><a href="#/students" class="small">← Students</a><h1 style="margin-top:6px">${esc(s.name)} ${pill(s.status)}</h1></div>
    <div class="row">${canEdit() ? `<button class="ghost" id="edit">Edit details</button>` : ""}${wa ? `<a class="btn ghost" href="https://wa.me/${wa}" target="_blank" rel="noopener">WhatsApp</a>` : ""}</div></div>
    <div class="grid g2" style="align-items:start">
      <div class="card"><h2>Details</h2>
        <p style="margin:4px 0"><span class="mut">Email</span><br>${esc(s.email)}</p><p style="margin:4px 0"><span class="mut">WhatsApp</span><br>${esc(s.phone || "—")}</p>
        <p style="margin:4px 0"><span class="mut">Country</span><br>${esc(s.country || "—")}${s.tax_id ? ` · GSTIN/TRN ${esc(s.tax_id)}` : ""}</p>
        <p style="margin:4px 0"><span class="mut">Registered</span><br>${when(s.created_at)}${s.approved_at ? ` · access given ${day(s.approved_at)}` : ""}</p>
        ${s.notes ? `<p style="margin:4px 0"><span class="mut">Notes</span><br>${esc(s.notes)}</p>` : ""}</div>
      <div class="card"><h2>Portal access</h2>
        <p class="small mut">${s.status === "active" ? `Active. Last login ${when(s.last_login)}.` : s.status === "pending" ? "Not approved yet. Give access once the fee is confirmed (or earlier if you allow)." : `Access is ${esc(s.status)}.`}</p>
        ${canEdit() ? `<div class="row">
          ${s.status === "active" ? '<button id="link">Send login link</button>' : ""}
          <button id="access" class="${s.status === "active" ? "ghost" : ""}">${s.has_password ? "Reset password" : "Give portal access"}</button>
          ${s.status === "active" ? '<button class="danger" data-status="suspended">Suspend</button><button class="ghost" data-status="completed">Mark completed</button>' : ""}
          ${(s.status === "suspended" || s.status === "completed") && s.has_password ? '<button class="ghost" data-status="active">Reactivate</button>' : ""}
        </div>` : ""}</div>
      <div class="card"><h2>Public work history</h2>
        <p class="small mut">${s.profile_on ? (s.profile_hidden ? "The student made it public, but staff have hidden it." : "Public: listed on Aii candidates.") : "Private. The student can make it public from their Profile tab."}</p>
        <div class="row">${s.profile_slug && s.profile_on && !s.profile_hidden ? `<a class="btn ghost" href="/candidates/?id=${esc(s.profile_slug)}" target="_blank" rel="noopener">View public page</a>` : ""}
        ${canEdit() && s.profile_on ? `<button class="${s.profile_hidden ? "" : "danger"}" id="pubhide">${s.profile_hidden ? "Show it again" : "Hide it"}</button>` : ""}</div></div>
    </div>
    <div class="spread"><h2>Enrolments</h2>${canEdit() ? '<button id="addEnrol" class="ghost">Add enrolment</button>' : ""}</div>
    <div class="tablewrap" style="margin-bottom:16px"><table><thead><tr><th>Ref</th><th>Course</th><th>Batch</th><th class="right">Payable</th><th class="right">Paid</th><th>Fee</th><th>Status</th><th></th></tr></thead><tbody>
    ${d.enrolments.map((e, i) => `<tr><td class="nw">${esc(e.ref)}<div class="small mut">${esc(e.source)} · ${day(e.created_at)}</div></td><td>${esc(e.course)}<div class="small mut">${termLabel(e.term_number)} · ${esc(e.plan || "")}</div></td><td>${esc(e.batch || "—")}</td><td class="right nw">${cur(e.region, e.amount_payable)}</td><td class="right nw">${cur(e.region, e.paid)}</td><td>${payStatus(e)}</td><td>${pill(e.status)}${e.full_access ? ` ${pill("ok", "Full access")}` : ""}</td>
      <td class="nw">${canEdit() ? `<button class="sm" data-pay="${i}">Payment</button> <button class="sm ghost" data-edit="${i}">Edit</button>` : ""}</td></tr>`).join("") || '<tr><td colspan="8" class="mut">No enrolments.</td></tr>'}
    </tbody></table></div>
    <h2>Payments</h2>
    <div class="tablewrap"><table><thead><tr><th>Date</th><th>Enrolment</th><th class="right">Amount</th><th>Method</th><th>Reference</th><th></th></tr></thead><tbody>
    ${d.payments.map((p) => { const e = d.enrolments.find((x) => x.id === p.enrolment_id) || {}; return `<tr><td class="nw">${esc(p.paid_on)}</td><td>${esc(p.ref)}</td><td class="right nw">${cur(e.region, p.amount)}</td><td>${esc(p.method)}</td><td>${esc(p.reference || "")}${p.note ? `<div class="small mut">${esc(p.note)}</div>` : ""}</td><td>${canEdit() ? `<button class="sm danger" data-delpay="${p.id}">Delete</button>` : ""}</td></tr>`; }).join("") || '<tr><td colspan="6" class="mut">No payments recorded.</td></tr>'}
    </tbody></table></div>`);
  if (!canEdit()) return;
  m.querySelector("#edit").onclick = () => studentForm(s);
  if (m.querySelector("#pubhide")) m.querySelector("#pubhide").onclick = guard(async () => { await api("POST", `/admin/students/${s.id}/profile`, { hidden: !s.profile_hidden }); toast(s.profile_hidden ? "Profile shown" : "Profile hidden"); route(); });
  m.querySelector("#addEnrol").onclick = () => enrolForm({}, s.id, lk);
  m.querySelectorAll("[data-edit]").forEach((b) => (b.onclick = () => enrolForm(d.enrolments[b.dataset.edit], s.id, lk)));
  m.querySelectorAll("[data-pay]").forEach((b) => (b.onclick = () => paymentForm(d.enrolments[b.dataset.pay])));
  m.querySelectorAll("[data-delpay]").forEach((b) => (b.onclick = () => confirmDialog("Delete payment?", "This removes the payment record. The activity log keeps a note of it.", "Delete", async () => { await api("DELETE", `/admin/payments/${b.dataset.delpay}`); toast("Payment deleted"); route(); })));
  m.querySelectorAll("[data-status]").forEach((b) => (b.onclick = guard(async () => { await api("POST", `/admin/students/${s.id}/status`, { status: b.dataset.status }); toast("Status updated"); route(); })));
  if (m.querySelector("#link")) m.querySelector("#link").onclick = guard(async () => {
    const r = await api("POST", `/admin/students/${s.id}/link`);
    const msg = `Hi ${s.name.split(" ")[0]}, here's your Aii Academy login link. Tap it to sign in (works once, for ${r.days} days):\n${r.link}`;
    secretDialog("Login link ready", `<p>Send this to the student. One tap signs them in; it works once and expires in ${r.days} days. Their password doesn't change.</p><div class="secret">${esc(r.link)}</div>
      <div class="row" style="margin-top:12px"><button class="ghost" data-copy="${esc(msg)}">Copy message</button>${wa ? `<a class="btn" href="https://wa.me/${wa}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">Send on WhatsApp</a>` : ""}</div>`);
  });
  m.querySelector("#access").onclick = () => formDialog({
    title: s.has_password ? "Reset portal password" : "Give portal access",
    intro: `<p class="small mut">This activates ${esc(s.name)}'s student login. Leave the password empty to generate one. You'll see it once, to send on WhatsApp.</p>`,
    fields: [{ name: "password", label: "Password (optional, 8+ characters)", type: "text" }],
    submitLabel: s.has_password ? "Reset password" : "Give access",
    onSubmit: async (v) => {
      const r = await api("POST", `/admin/students/${s.id}/access`, v.password ? v : {});
      const msg = `Hi ${s.name.split(" ")[0]}, your Aii Academy portal is ready 🎉\n\nTap to sign in (works once, for 7 days):\n${r.link}\n\nNext time, sign in at ${location.origin}/student/ with your email or WhatsApp number and this password:\n${r.password}`;
      setTimeout(() => secretDialog("Access ready", `<p>Send this to the student. The link signs them in with one tap; the password is for next time. Neither is shown again.</p><p class="small mut">One-tap login link</p><div class="secret">${esc(r.link)}</div><p class="small mut">Email</p><div class="secret">${esc(r.email)}</div><p class="small mut">Password</p><div class="secret">${esc(r.password)}</div>
        <div class="row" style="margin-top:12px"><button class="ghost" data-copy="${esc(msg)}">Copy message</button>${wa ? `<a class="btn" href="https://wa.me/${wa}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">Send on WhatsApp</a>` : ""}</div>`), 50);
      route();
    },
  });
};

pages.enrolments = async (q) => {
  const status = q.get("status") || "";
  const d = await api("GET", `/admin/enrolments?status=${encodeURIComponent(status)}`);
  const tabs = [["", "All"], ["pending", "Pending"], ["confirmed", "Confirmed"], ["completed", "Completed"], ["cancelled", "Cancelled"]];
  const totals = {};
  for (const e of d.enrolments) if (e.status !== "cancelled") { const t = (totals[e.region] ||= { p: 0, r: 0 }); t.p += e.amount_payable; t.r += e.paid; }
  const m = shell("enrolments", `<div class="top"><h1>Enrolments & fees</h1></div>
    <p class="mut small">Fees are collected manually. Record each payment here when it's received. Website enrolments arrive as <b>pending</b>.</p>
    <div class="grid g3">${Object.entries(totals).map(([r, t]) => `<div class="card stat"><span>${r === "ae" ? "UAE" : "India"} · this list</span><b>${cur(r, t.p - t.r)}</b><span>outstanding · ${cur(r, t.r)} collected of ${cur(r, t.p)}</span></div>`).join("")}</div>
    <div class="filters"><div class="tabs" role="group" aria-label="Filter by status">${tabs.map(([v, l]) => `<button class="${status === v ? "on" : ""}" data-st="${v}">${l}</button>`).join("")}</div></div>
    <div class="tablewrap"><table><thead><tr><th>Ref</th><th>Student</th><th>Course</th><th>Batch</th><th class="right">Payable</th><th class="right">Balance</th><th>Fee</th><th>Status</th><th></th></tr></thead><tbody>
    ${d.enrolments.map((e, i) => `<tr><td class="nw">${esc(e.ref)}<div class="small mut">${day(e.created_at)} · ${esc(e.source)}</div></td><td><a href="#/student/${e.student_id}">${esc(e.name)}</a><div class="small mut">${esc(e.phone)}</div></td><td>${esc(e.course)}<div class="small mut">${termLabel(e.term_number)}${e.plan ? " · " + esc(e.plan) : ""}${e.coupon ? " · " + esc(e.coupon) : ""}</div></td><td>${esc(e.batch || "—")}</td>
      <td class="right nw">${cur(e.region, e.amount_payable)}</td><td class="right nw">${cur(e.region, Math.max(0, e.amount_payable - e.paid))}</td><td>${payStatus(e)}</td><td>${pill(e.status)}${e.full_access ? ` ${pill("ok", "Full access")}` : ""}</td>
      <td class="nw">${canEdit() ? `<button class="sm" data-pay="${i}">Payment</button> <button class="sm ghost" data-edit="${i}">Edit</button>` : ""}</td></tr>`).join("") || '<tr><td colspan="9" class="mut">No enrolments.</td></tr>'}
    </tbody></table></div>`);
  m.querySelectorAll("[data-st]").forEach((b) => (b.onclick = () => (location.hash = `#/enrolments?status=${b.dataset.st}`)));
  if (!canEdit()) return;
  const lk = await loadLookups();
  m.querySelectorAll("[data-edit]").forEach((b) => (b.onclick = () => enrolForm(d.enrolments[b.dataset.edit], null, lk)));
  m.querySelectorAll("[data-pay]").forEach((b) => (b.onclick = () => paymentForm(d.enrolments[b.dataset.pay])));
};

pages.courses = async () => {
  const d = await api("GET", "/admin/courses");
  const m = shell("courses", `<div class="top"><h1>Courses</h1>${canEdit() ? '<button id="add">Add course</button>' : ""}</div>
    <p class="mut small">Each course has Term 1 (core job skills) and Term 2 (AI automation). Open a course to edit its terms, fees and modules.</p>
    <div class="tablewrap"><table><thead><tr><th>Course</th><th>Code</th><th>Modules</th><th>Enrolments</th><th>Status</th><th>Updated</th></tr></thead><tbody>
    ${d.courses.map((c) => `<tr class="click" data-id="${c.id}" tabindex="0"><td><b>${esc(c.title)}</b><div class="small mut">${esc(c.audience || "")}</div></td><td>${esc(c.code)}</td><td>${c.modules}</td><td>${c.enrolments}</td><td>${pill(c.status)}</td><td class="nw">${day(c.updated_at)}</td></tr>`).join("") || '<tr><td colspan="6" class="mut">No courses yet.</td></tr>'}
    </tbody></table></div>`);
  m.querySelectorAll("tr[data-id]").forEach((r) => { const go = () => (location.hash = `#/course/${r.dataset.id}`); r.onclick = go; r.onkeydown = (e) => e.key === "Enter" && go(); });
  const add = m.querySelector("#add");
  if (add) add.onclick = () => courseForm();
};
function courseForm(c = {}) {
  formDialog({
    title: c.id ? "Edit course" : "Add course",
    fields: [
      { name: "title", label: "Course title", value: c.title, required: true, placeholder: "AI Accounts Officer" },
      { name: "code", label: "Short code", value: c.code, required: true, hint: "Lowercase letters/numbers, e.g. acc. Used by the website form." },
      { name: "audience", label: "Audience", value: c.audience, placeholder: "For accountants" },
      { name: "status", label: "Status", type: "select", options: ["draft", "published", "archived"], value: c.status || "draft" },
      { name: "sort", label: "Display order", type: "number", value: c.sort ?? 0 },
      { name: "summary", label: "Summary", type: "textarea", value: c.summary },
      { name: "lab", label: "Virtual lab / company", type: "textarea", value: c.lab, rows: 3 },
    ],
    onSubmit: async (v) => {
      if (c.id) { await api("PUT", `/admin/courses/${c.id}`, v); toast("Course saved"); route(); }
      else { const r = await api("POST", "/admin/courses", v); toast("Course created with Term 1 and Term 2"); location.hash = `#/course/${r.id}`; }
    },
  });
}
function moduleForm(m, termId) {
  formDialog({
    title: m.id ? "Edit module" : "Add module",
    fields: [
      { name: "title", label: "Title", value: m.title, required: true },
      { name: "kind", label: "Type", type: "select", options: [["lesson", "Lesson"], ["lab", "Lab (planted mistakes)"], ["task", "AI boss task"], ["check", "Daily check / quiz"], ["live", "Live class"], ["project", "Project / capstone"]], value: m.kind || "lesson" },
      { name: "minutes", label: "Minutes", type: "number", value: m.minutes ?? 0 },
      { name: "sort", label: "Order", type: "number", value: m.sort ?? 0 },
      { name: "status", label: "Status", type: "select", options: [["draft", "Draft (hidden from students)"], ["published", "Published"]], value: m.status || "draft" },
      { name: "video_url", label: "Video URL (https://)", value: m.video_url, placeholder: "https://…" },
      { name: "tools", label: "Tools used", value: m.tools, placeholder: "Tally Prime, ChatGPT, n8n" },
      { name: "summary", label: "Short summary", type: "textarea", value: m.summary, rows: 2 },
      { name: "content", label: "Lesson content / instructions (shown to students and used by the AI mentor)", type: "textarea", value: m.content, rows: 10 },
      { name: "play", label: "Interactive story and game (JSON, lessons only, optional)", type: "textarea", value: m.play ? JSON.stringify(JSON.parse(m.play), null, 1) : "", rows: 6,
        hint: 'Shown as story cards with a game at the end. {"story": "…", "game": {"type": "sort", "prompt": "…", "left": "…", "right": "…", "items": [["text", "L", "why"]]}} or a game of type "pick" with rounds of {q, options: [2-4], answer: 0-based, why}, or "entry" with rounds of {event, amount, accounts, dr, cr, why}. Optional "challenge": {"type": "spot", "prompt", "header": [...], "rows": [[...]], "wrong": 0-based, "why"}. Leave empty for plain story cards.' },
    ],
    onSubmit: async (v) => {
      if (m.id) await api("PUT", `/admin/modules/${m.id}`, v);
      else await api("POST", "/admin/modules", { ...v, term_id: termId });
      toast("Module saved"); route();
    },
  });
}
pages.course = async (q, id) => {
  const d = await api("GET", `/admin/courses/${id}`);
  const c = d.course;
  const KIND = { lesson: "Lesson", lab: "Lab", task: "AI boss task", check: "Check", live: "Live class", project: "Project" };
  const m = shell("courses", `<div class="top"><div><a href="#/courses" class="small">← Courses</a><h1 style="margin-top:6px">${esc(c.title)} ${pill(c.status)}</h1><p class="mut small" style="margin:0">${esc(c.code)} · ${esc(c.audience || "")}</p></div>
    ${canEdit() ? `<div class="row">${d.hasCurriculum ? '<button id="loadcur">Load full curriculum</button>' : ""}<button class="ghost" id="edit">Edit course</button><button class="danger" id="del">Delete</button></div>` : ""}</div>
    <div class="card"><p style="margin-top:0">${esc(c.summary || "No summary yet.")}</p><p class="small mut" style="margin:0"><b>Virtual lab:</b> ${esc(c.lab || "—")}</p></div>
    ${d.terms.map((t) => `<div class="card"><div class="spread"><div><h2 style="margin:0">${esc(t.title)}</h2><p class="small mut" style="margin:4px 0 0">${t.weeks} weeks · India ${cur("in", t.fee_in)} · UAE ${cur("ae", t.fee_ae)} (before tax)</p></div>
      ${canEdit() ? `<div class="row"><button class="sm ghost" data-term="${t.id}">Edit term & fees</button><button class="sm" data-addmod="${t.id}">Add module</button></div>` : ""}</div>
      ${t.description ? `<p class="small" style="margin:10px 0 0">${esc(t.description)}</p>` : ""}${t.tools ? `<p class="small mut" style="margin:6px 0 0"><b>Tools:</b> ${esc(t.tools)}</p>` : ""}
      <div style="margin-top:12px">${t.modules.map((x) => `<div class="mod"><div><b>${x.sort + 1}. ${esc(x.title)}</b><span class="small mut">${KIND[x.kind] || esc(x.kind)}${x.minutes ? ` · ${x.minutes} min` : ""}${x.video_url ? " · video" : ""}${x.content ? " · content" : " · no content yet"}${x.play ? " · game" : ""}${x.tools ? " · " + esc(x.tools) : ""}</span></div>
        <div class="row">${pill(x.status)}${canEdit() ? `<button class="sm ghost" data-mod="${x.id}">Edit</button><button class="sm ghost" data-pub="${x.id}">${x.status === "published" ? "Unpublish" : "Publish"}</button><button class="sm danger" data-delmod="${x.id}" aria-label="Delete ${esc(x.title)}">Delete</button>` : ""}</div></div>`).join("") || '<p class="mut small">No modules yet.</p>'}</div></div>`).join("")}`);
  if (!canEdit()) return;
  const mods = d.terms.flatMap((t) => t.modules);
  m.querySelector("#edit").onclick = () => courseForm(c);
  const lc = m.querySelector("#loadcur");
  if (lc) lc.onclick = () => confirmDialog("Load the full curriculum?", `This replaces every module of "${c.title}" with the full 12-week curriculum: lessons, two live classes a week, AI live labs, AI daily checks and the capstone, all published. Term titles, weeks and tools are updated; fees stay as they are. Any modules you added or edited by hand are removed.`, "Replace and load", async () => {
    const r = await api("POST", `/admin/courses/${c.id}/curriculum`); toast(`Loaded ${r.modules} modules`); route();
  });
  m.querySelector("#del").onclick = () => confirmDialog("Delete course?", `Delete "${c.title}" with all its terms and modules? Courses with enrolments or batches can't be deleted; archive them instead.`, "Delete course", async () => { await api("DELETE", `/admin/courses/${c.id}`); toast("Course deleted"); location.hash = "#/courses"; });
  m.querySelectorAll("[data-addmod]").forEach((b) => (b.onclick = () => { const t = d.terms.find((x) => x.id == b.dataset.addmod); moduleForm({ sort: t.modules.length }, t.id); }));
  m.querySelectorAll("[data-mod]").forEach((b) => (b.onclick = () => moduleForm(mods.find((x) => x.id == b.dataset.mod))));
  m.querySelectorAll("[data-pub]").forEach((b) => (b.onclick = guard(async () => { const x = mods.find((y) => y.id == b.dataset.pub); await api("PUT", `/admin/modules/${x.id}`, { ...x, status: x.status === "published" ? "draft" : "published" }); route(); })));
  m.querySelectorAll("[data-delmod]").forEach((b) => (b.onclick = () => confirmDialog("Delete module?", "This removes the module and its content.", "Delete", async () => { await api("DELETE", `/admin/modules/${b.dataset.delmod}`); toast("Module deleted"); route(); })));
  m.querySelectorAll("[data-term]").forEach((b) => (b.onclick = () => {
    const t = d.terms.find((x) => x.id == b.dataset.term);
    formDialog({
      title: `Edit ${t.title}`,
      fields: [
        { name: "title", label: "Term title", value: t.title, required: true },
        { name: "weeks", label: "Length (weeks)", type: "number", value: t.weeks },
        { name: "fee_in", label: "Fee India (INR, before GST)", type: "number", value: t.fee_in },
        { name: "fee_ae", label: "Fee UAE (AED, before VAT)", type: "number", value: t.fee_ae },
        { name: "tools", label: "AI tools and ERP systems", type: "textarea", value: t.tools, rows: 3 },
        { name: "description", label: "Description", type: "textarea", value: t.description, rows: 3 },
      ],
      onSubmit: async (v) => { await api("PUT", `/admin/terms/${t.id}`, v); toast("Term saved"); route(); },
    });
  }));
};

pages.batches = async () => {
  const [d, c, staff] = await Promise.all([api("GET", "/admin/batches"), api("GET", "/admin/courses"), canEdit() ? api("GET", "/admin/admins") : { admins: [] }]);
  const m = shell("batches", `<div class="top"><h1>Batches</h1>${canEdit() ? '<button id="add">Add batch</button>' : ""}</div>
    <div class="tablewrap"><table><thead><tr><th>Batch</th><th>Course</th><th>Mode</th><th>Dates</th><th>Seats</th><th>Coach</th><th>Status</th><th></th></tr></thead><tbody>
    ${d.batches.map((b, i) => `<tr><td><b>${esc(b.name)}</b>${b.schedule ? `<div class="small mut">${esc(b.schedule)}</div>` : ""}</td><td>${esc(b.course)}<div class="small mut">Term ${b.term_number}</div></td><td>${b.mode === "self" ? "Self-paced" : "Live"}</td><td class="nw">${esc(b.start_date || "—")} → ${esc(b.end_date || "—")}</td><td>${b.enrolled} / ${b.capacity}</td><td>${esc(b.coach || "—")}</td><td>${pill(b.status)}</td>
      <td class="nw">${canEdit() ? `<button class="sm ghost" data-edit="${i}">Edit</button> <button class="sm danger" data-del="${b.id}">Delete</button>` : ""}</td></tr>`).join("") || '<tr><td colspan="8" class="mut">No batches yet.</td></tr>'}
    </tbody></table></div>`);
  if (!canEdit()) return;
  const form = (b = {}) => formDialog({
    title: b.id ? "Edit batch" : "Add batch",
    fields: [
      { name: "name", label: "Batch name", value: b.name, required: true, placeholder: "ACC-T1 Jan 2027 Kochi evening" },
      { name: "course_id", label: "Course", type: "select", options: c.courses.map((x) => [x.id, x.title]), value: b.course_id },
      { name: "term_number", label: "Term", type: "select", options: [[1, "Term 1"], [2, "Term 2"]], value: b.term_number || 1 },
      { name: "mode", label: "Mode", type: "select", options: [["live", "Live batch"], ["self", "Self-paced"]], value: b.mode || "live" },
      { name: "start_date", label: "Start date", type: "date", value: b.start_date || "" },
      { name: "end_date", label: "End date", type: "date", value: b.end_date || "" },
      { name: "capacity", label: "Seats", type: "number", value: b.capacity || 30 },
      { name: "coach_id", label: "Coach", type: "select", options: [["", "Not assigned"], ...staff.admins.filter((a) => a.active).map((a) => [a.id, `${a.name} (${a.role})`])], value: b.coach_id || "" },
      { name: "status", label: "Status", type: "select", options: ["planned", "running", "completed", "cancelled"], value: b.status || "planned" },
      { name: "schedule", label: "Class schedule", value: b.schedule, placeholder: "Mon/Wed/Fri 8–9 pm IST" },
    ],
    onSubmit: async (v) => { if (b.id) await api("PUT", `/admin/batches/${b.id}`, v); else await api("POST", "/admin/batches", v); toast("Batch saved"); route(); },
  });
  m.querySelector("#add").onclick = () => form();
  m.querySelectorAll("[data-edit]").forEach((x) => (x.onclick = () => form(d.batches[x.dataset.edit])));
  m.querySelectorAll("[data-del]").forEach((x) => (x.onclick = () => confirmDialog("Delete batch?", "Batches with students can't be deleted; set them to cancelled instead.", "Delete", async () => { await api("DELETE", `/admin/batches/${x.dataset.del}`); toast("Batch deleted"); route(); })));
};

pages.ai = async () => {
  const d = await api("GET", "/admin/ai");
  const P = { anthropic: "Anthropic (Claude)", openai: "OpenAI", google: "Google (Gemini)" };
  const s = d.settings;
  const m = shell("ai", `<div class="top"><h1>AI & tokens</h1></div>
    ${d.encryptionConfigured ? '<div class="notice ok">Keys are encrypted before they are stored, and are never shown again after saving.</div>' : '<div class="notice">ENCRYPTION_KEY is not set in Cloudflare, so API keys can\'t be saved yet. See the README.</div>'}
    <div class="spread"><h2>API keys</h2>${d.encryptionConfigured ? '<button id="add">Add API key</button>' : ""}</div>
    <div class="tablewrap" style="margin-bottom:16px"><table><thead><tr><th>Provider</th><th>Label</th><th>Key</th><th>In use</th><th>Last test</th><th>Added</th><th></th></tr></thead><tbody>
    ${d.keys.map((k) => `<tr><td>${esc(P[k.provider] || k.provider)}</td><td>${esc(k.label || "—")}</td><td class="nw">••••${esc(k.last4)}</td><td>${k.active ? pill("ok", "Active") : pill("draft", "Inactive")}</td><td>${k.last_status ? pill(k.last_status === "OK" ? "ok" : "bad", k.last_status) : '<span class="mut small">Not tested</span>'}<div class="small mut">${when(k.last_tested)}</div></td><td class="nw">${day(k.created_at)}<div class="small mut">${esc(k.created_by || "")}</div></td>
      <td class="nw"><button class="sm" data-test="${k.id}">Test</button> ${k.active ? "" : `<button class="sm ghost" data-act="${k.id}">Use this</button> `}<button class="sm danger" data-del="${k.id}">Delete</button></td></tr>`).join("") || '<tr><td colspan="7" class="mut">No API keys yet.</td></tr>'}
    </tbody></table></div>
    <form class="card" id="models"><h2>Models and limits</h2>
      <p class="small mut">Which model each AI role uses. The AI mentor, grader and role-play coach will call the active key of the matching provider.</p>
      <datalist id="models-list"><option value="claude-haiku-5-5"><option value="claude-haiku-4-5"><option value="claude-sonnet-5-5"><option value="claude-opus-5-5"></datalist>
      <div class="grid g3">
        <div><label for="m1">AI mentor and tutor</label><input id="m1" name="ai_model_mentor" list="models-list" value="${esc(s.ai_model_mentor)}"></div>
        <div><label for="m2">AI grader (lab scoring)</label><input id="m2" name="ai_model_grader" list="models-list" value="${esc(s.ai_model_grader)}"></div>
        <div><label for="m3">AI role-play, boss and customers</label><input id="m3" name="ai_model_roleplay" list="models-list" value="${esc(s.ai_model_roleplay)}"></div>
        <div><label for="m4">Monthly budget (USD)</label><input id="m4" name="ai_monthly_budget_usd" type="number" min="0" value="${esc(s.ai_monthly_budget_usd)}"><div class="hint">Also set a spend limit in the provider's own console.</div></div>
      </div>
      <label style="display:flex;gap:8px;align-items:center;font-weight:500;margin-top:14px"><input type="checkbox" name="ai_mentor_enabled" style="width:18px;min-height:18px"${s.ai_mentor_enabled === "1" ? " checked" : ""}> Turn on AI live labs and the AI mentor for students</label>
      <p class="small mut" style="margin:8px 0 0">AI live labs use the active Anthropic key. This month so far: ${d.usage.requests} AI replies, about $${Number(d.usage.cost_usd).toFixed(2)} of the $${esc(s.ai_monthly_budget_usd)} budget. Labs pause when the budget is used up, and each student can send up to 80 lab messages a day.</p>
      <button style="margin-top:12px">Save AI settings</button></form>`);
  const add = m.querySelector("#add");
  if (add) add.onclick = () => formDialog({
    title: "Add API key",
    intro: '<p class="small mut">Paste a key from the provider\'s console. Adding a key makes it the active one for that provider.</p>',
    fields: [
      { name: "provider", label: "Provider", type: "select", options: Object.entries(P) },
      { name: "label", label: "Label", placeholder: "Production key" },
      { name: "key", label: "API key", type: "password", required: true },
    ],
    submitLabel: "Save key",
    onSubmit: async (v) => { await api("POST", "/admin/ai/keys", v); toast("Key saved and encrypted. Press Test to check it."); route(); },
  });
  m.querySelectorAll("[data-test]").forEach((b) => (b.onclick = guard(async () => { b.disabled = true; b.textContent = "Testing…"; const r = await api("POST", `/admin/ai/keys/${b.dataset.test}/test`); toast(r.status === "OK" ? `Key works. ${r.models.length} models available.` : r.status, r.status !== "OK"); route(); })));
  m.querySelectorAll("[data-act]").forEach((b) => (b.onclick = guard(async () => { await api("POST", `/admin/ai/keys/${b.dataset.act}/activate`); toast("Key is now in use"); route(); })));
  m.querySelectorAll("[data-del]").forEach((b) => (b.onclick = () => confirmDialog("Delete API key?", "The key is removed from Aii Academy. Also revoke it in the provider's console if it's no longer needed.", "Delete key", async () => { await api("DELETE", `/admin/ai/keys/${b.dataset.del}`); toast("Key deleted"); route(); })));
  m.querySelector("#models").onsubmit = guard(async (e) => {
    e.preventDefault();
    const f = e.target;
    await api("PUT", "/admin/ai/settings", { ai_model_mentor: f.ai_model_mentor.value, ai_model_grader: f.ai_model_grader.value, ai_model_roleplay: f.ai_model_roleplay.value, ai_monthly_budget_usd: f.ai_monthly_budget_usd.value, ai_mentor_enabled: f.ai_mentor_enabled.checked });
    toast("AI settings saved");
  });
};

pages.staff = async () => {
  const d = await api("GET", "/admin/admins");
  const owner = S.me.role === "owner";
  const m = shell("staff", `<div class="top"><h1>Staff</h1>${owner ? '<button id="add">Add staff</button>' : ""}</div>
    <p class="small mut"><b>Owner</b>: everything, including staff. <b>Admin</b>: courses, students, fees, AI. <b>Coach</b>: can view students, batches and courses.</p>
    <div class="tablewrap"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Last login</th><th></th></tr></thead><tbody>
    ${d.admins.map((a, i) => `<tr><td><b>${esc(a.name)}</b></td><td>${esc(a.email)}</td><td>${esc(a.role)}</td><td>${a.active ? pill("active") : pill("suspended", "disabled")}</td><td class="nw">${when(a.last_login)}</td>
      <td class="nw">${owner ? `<button class="sm ghost" data-edit="${i}">Edit</button> <button class="sm ghost" data-reset="${a.id}">Reset password</button>` : ""}</td></tr>`).join("")}
    </tbody></table></div>`);
  if (!owner) return;
  m.querySelector("#add").onclick = () => formDialog({
    title: "Add staff member",
    fields: [
      { name: "name", label: "Name", required: true },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "role", label: "Role", type: "select", options: ["coach", "admin", "owner"] },
    ],
    onSubmit: async (v) => { const r = await api("POST", "/admin/admins", v); setTimeout(() => secretDialog("Staff account created", `<p>Share this password with ${esc(v.name)}. It is not shown again.</p><div class="secret">${esc(r.password)}</div><p class="small mut">Admin login: ${esc(location.origin)}/admin/</p>`), 50); route(); },
  });
  m.querySelectorAll("[data-edit]").forEach((b) => (b.onclick = () => { const a = d.admins[b.dataset.edit]; formDialog({
    title: `Edit ${a.name}`,
    fields: [{ name: "role", label: "Role", type: "select", options: ["coach", "admin", "owner"], value: a.role }, { name: "active", label: "Account active", type: "checkbox", value: !!a.active }],
    onSubmit: async (v) => { await api("PUT", `/admin/admins/${a.id}`, v); toast("Saved"); route(); },
  }); }));
  m.querySelectorAll("[data-reset]").forEach((b) => (b.onclick = () => confirmDialog("Reset password?", "A new password is generated and the person is signed out.", "Reset", async () => { const r = await api("POST", `/admin/admins/${b.dataset.reset}/reset-password`); setTimeout(() => secretDialog("New password", `<div class="secret">${esc(r.password)}</div>`), 50); })));
};

pages.settings = async () => {
  const [d, mail] = await Promise.all([api("GET", "/admin/settings"), api("GET", "/admin/mail")]);
  S.settings = d.settings;
  const s = d.settings;
  const f = [["academy_name", "Academy name"], ["tagline", "Tagline"], ["domain", "Website domain"], ["whatsapp", "WhatsApp number"], ["support_email", "Support email"], ["gst_rate", "GST rate % (India)"], ["vat_rate", "VAT rate % (UAE)"], ["tasks_share", "Aii Tasks: academy share % of each task"]];
  const m = shell("settings", `<div class="top"><h1>Settings</h1></div>
    <form class="card" id="sf"><h2>Academy</h2><div class="grid g2" style="gap:0 14px">${f.map(([k, l]) => `<div><label for="st_${k}">${l}</label><input id="st_${k}" name="${k}" value="${esc(s[k])}"${canEdit() ? "" : " disabled"}></div>`).join("")}</div>
    <p class="hint">The public website still has its own copy of the WhatsApp number and prices. Change both until the site reads them from here.</p>
    ${canEdit() ? '<button style="margin-top:12px">Save settings</button>' : ""}</form>
    <form class="card" id="lf"><h2>Learning</h2>
      <label style="display:flex;gap:8px;align-items:flex-start;font-weight:500"><input type="checkbox" name="mastery_gate" style="width:auto;min-height:0;margin-top:3px"${s.mastery_gate === "1" ? " checked" : ""}${canEdit() ? "" : " disabled"}>
      <span><b>Mastery learning:</b> a week's lessons open only after the student scores 80% or more in every game of the week before. Live classes, labs and checks are not affected.</span></label>
      <label style="display:flex;gap:8px;align-items:flex-start;font-weight:500;margin-top:12px"><input type="checkbox" name="chapter_drops" style="width:auto;min-height:0;margin-top:3px"${s.chapter_drops === "1" ? " checked" : ""}${canEdit() ? "" : " disabled"}>
      <span><b>Chapter drops:</b> each week's lessons open on its day, one week after the batch's start date (week 1 on the start date), with a countdown, like a new episode. Students without a batch start date are not affected.</span></label>
      <h3 style="margin:18px 0 4px">🎉 Festival event</h3>
      <p class="small mut" style="margin:0 0 8px">While it runs, every point students earn is multiplied, and a banner shows on the student portal and the home page. Leave the name empty for no event.</p>
      <div class="grid g2" style="gap:0 14px">
        <div><label for="fe_n">Event name</label><input id="fe_n" name="festival_name" maxlength="60" placeholder="e.g. Onam Sprint" value="${esc(s.festival_name || "")}"${canEdit() ? "" : " disabled"}></div>
        <div><label for="fe_x">Points multiplier</label><select id="fe_x" name="festival_xp"${canEdit() ? "" : " disabled"}>${["1.5", "2", "3"].map((x) => `<option${String(s.festival_xp) === x ? " selected" : ""}>${x}</option>`).join("")}</select></div>
        <div><label for="fe_s">Starts</label><input id="fe_s" name="festival_start" type="date" value="${esc(s.festival_start || "")}"${canEdit() ? "" : " disabled"}></div>
        <div><label for="fe_e">Ends (last day)</label><input id="fe_e" name="festival_end" type="date" value="${esc(s.festival_end || "")}"${canEdit() ? "" : " disabled"}></div>
      </div>
      <label for="fe_t">Message for students (optional)</label><input id="fe_t" name="festival_note" maxlength="200" placeholder="e.g. Double points all week. Finish a chapter before Thiruvonam!" value="${esc(s.festival_note || "")}"${canEdit() ? "" : " disabled"}>
      ${canEdit() ? '<button style="margin-top:12px">Save</button>' : ""}</form>
    <div class="card"><div class="spread"><h2 style="margin:0">Email login codes (Resend)</h2>${mail.configured ? pill("confirmed", "Connected") : '<span class="pill pending">Not set up</span>'}</div>
      <p class="small mut">Students and staff can sign in with a 6-digit code sent by email. These settings live in Cloudflare (Workers &amp; Pages → aiiacademy → Settings → Variables and secrets), not in the database.</p>
      <table><tbody>
        <tr><td>RESEND_API_KEY <span class="small mut">(secret)</span></td><td>${mail.hasKey ? "Set" : "<b>Missing</b>"}</td></tr>
        <tr><td>MAIL_FROM</td><td>${mail.from ? esc(mail.from) : "<b>Missing</b> — e.g. Aii Academy &lt;login@aiiacademy.in&gt;"}</td></tr>
        <tr><td>MAIL_REPLY_TO <span class="small mut">(optional)</span></td><td>${mail.replyTo ? esc(mail.replyTo) : "—"}</td></tr>
      </tbody></table>
      ${canEdit() && mail.configured ? '<button id="mt" class="ghost" style="margin-top:12px">Send test email to me</button>' : ""}</div>
    <form class="card" id="pw"><h2>My password</h2><div class="grid g3"><div><label for="p1">Current password</label><input id="p1" type="password" required autocomplete="current-password"></div><div><label for="p2">New password (8+)</label><input id="p2" type="password" minlength="8" required autocomplete="new-password"></div></div><button style="margin-top:12px">Change password</button></form>`);
  m.querySelector("#sf").onsubmit = guard(async (e) => { e.preventDefault(); const v = {}; f.forEach(([k]) => (v[k] = e.target[k].value)); const r = await api("PUT", "/admin/settings", v); S.settings = r.settings; toast("Settings saved"); });
  m.querySelector("#lf").onsubmit = guard(async (e) => { e.preventDefault(); const r = await api("PUT", "/admin/settings", { mastery_gate: e.target.mastery_gate.checked ? "1" : "0", chapter_drops: e.target.chapter_drops.checked ? "1" : "0",
    festival_name: e.target.festival_name.value.trim(), festival_xp: e.target.festival_xp.value, festival_start: e.target.festival_start.value, festival_end: e.target.festival_end.value, festival_note: e.target.festival_note.value.trim() }); S.settings = r.settings; toast("Saved"); });
  const mt = m.querySelector("#mt");
  if (mt) mt.onclick = guard(async () => { mt.disabled = true; try { const r = await api("POST", "/admin/mail/test"); toast(`Test email sent to ${r.to}`); } finally { mt.disabled = false; } });
  m.querySelector("#pw").onsubmit = guard(async (e) => { e.preventDefault(); await api("POST", "/admin/password", { current: p1.value, password: p2.value }); e.target.reset(); toast("Password changed"); });
};

// Coach dashboard: who is stuck, which questions the batch gets wrong, and what students say confuses them.
pages.learning = async (q) => {
  const qs = new URLSearchParams();
  if (q.get("course")) qs.set("course", q.get("course"));
  if (q.get("batch")) qs.set("batch", q.get("batch"));
  const d = await api("GET", `/admin/learning?${qs}`);
  const short = (t) => String(t || "").replace(/^(Week \d+|Intro) · /, "");
  const needs = d.students.filter((x) => x.flags.length);
  const pct = (n) => (n === null || n === undefined ? "—" : `${n}%`);
  const bar = (n) => `<div style="background:#eee8f7;border-radius:99px;height:8px;width:90px;display:inline-block;vertical-align:middle"><div style="height:8px;border-radius:99px;width:${Math.min(100, n || 0)}%;background:${(n || 0) >= 70 ? "#1f7a3a" : (n || 0) >= 40 ? "#c98a00" : "#b3261e"}"></div></div>`;
  const row = (x) => { const wa = waNum(x.phone, x.country); return `<tr class="click" data-st="${x.id}"><td>${esc(x.name)}<div class="small mut">${esc(x.batch || "No batch")} · ${esc(x.status)}</div></td>
    <td>${x.flags.map((f) => pill("bad", f)).join(" ") || pill("ok", "On track")}</td>
    <td class="nw">${x.lessons}/${x.totalLessons}</td><td class="nw">${pct(x.avgScore)}</td><td class="nw">${bar(x.mastery)} ${x.mastery}%</td>
    <td class="nw">🔥 ${x.streak}<div class="small mut">${x.last ? `last ${esc(x.last)}` : "never"}</div></td><td class="nw">${x.xp}</td>
    <td class="small">${x.weak.map(esc).join(", ") || "—"}</td><td>${wa ? `<a class="btn sm ghost" href="https://wa.me/${wa}" target="_blank" rel="noopener">WhatsApp</a>` : ""}</td></tr>`; };
  const m = shell("learning", `<div class="top"><div><h1>Learning insights</h1><p class="small mut" style="margin:0">Progress, mastery and blind spots from the student portal's lessons, games and reviews.</p></div>
    <div class="row"><select id="lc" aria-label="Course">${d.courses.map((c) => `<option value="${c.id}"${c.id === d.courseId ? " selected" : ""}>${esc(c.title)}</option>`).join("")}</select>
    <select id="lb" aria-label="Batch"><option value="">All batches</option>${d.batches.map((b) => `<option value="${b.id}"${b.id === d.batchId ? " selected" : ""}>${esc(b.name)}</option>`).join("")}</select></div></div>
    <div class="grid g4" style="margin-bottom:16px">
      <div class="card stat"><b>${d.students.length}</b><span>students</span></div>
      <div class="card stat"><b>${needs.length}</b><span>need attention</span></div>
      <div class="card stat"><b>${d.students.length ? Math.round(d.students.reduce((a, x) => a + x.mastery, 0) / d.students.length) : 0}%</b><span>average mastery</span></div>
      <div class="card stat"><b>${d.students.filter((x) => x.daysAway !== null && x.daysAway <= 1).length}</b><span>active today or yesterday</span></div></div>
    <h2>Students</h2><p class="small mut" style="margin-top:-6px">Mastery: how much of the course's ${d.totalCards} review questions the student has answered right at spaced intervals. Blind spots: answered wrong while marked "sure". Weak topics feed into the AI labs and tutor automatically.</p>
    <div class="tablewrap" style="margin-bottom:18px"><table><thead><tr><th>Student</th><th>Flags</th><th>Lessons</th><th>Game score</th><th>Mastery</th><th>Streak</th><th>XP</th><th>Weak topics</th><th></th></tr></thead><tbody>
      ${[...needs, ...d.students.filter((x) => !x.flags.length)].map(row).join("") || '<tr><td colspan="9" class="mut">No students in this course yet.</td></tr>'}</tbody></table></div>
    <div class="grid g2" style="align-items:start">
      <div><h2>Hardest questions</h2><p class="small mut" style="margin-top:-6px">Questions the batch gets wrong most (3+ answers). Cover these in the next live class.</p>
        <div class="tablewrap"><table><thead><tr><th>Question</th><th class="right">Wrong</th><th class="right">Blind</th></tr></thead><tbody>
        ${d.hardest.map((h) => `<tr><td>${esc(h.card)}<div class="small mut">${esc(short(h.lesson))}</div></td><td class="right nw">${h.wrongRate}%<div class="small mut">${h.wrong}/${h.right + h.wrong}</div></td><td class="right">${h.blind || ""}</td></tr>`).join("") || '<tr><td colspan="3" class="mut">Not enough answers yet.</td></tr>'}</tbody></table></div></div>
      <div><h2>What students say confuses them</h2><p class="small mut" style="margin-top:-6px">From the weekly reflection.</p>
        ${d.reflections.map((r) => `<div class="card" style="padding:12px;margin-bottom:8px"><div class="spread"><b>${esc(r.name)}</b><span class="small mut">${esc(short(r.week_key))} · ${when(r.at)}</span></div>
          ${r.confused ? `<p style="margin:6px 0"><span class="mut small">Confused:</span> ${esc(r.confused)}</p>` : ""}${r.learned ? `<p class="small" style="margin:4px 0"><span class="mut">Learned:</span> ${esc(r.learned)}</p>` : ""}${r.apply ? `<p class="small" style="margin:4px 0"><span class="mut">Will use it:</span> ${esc(r.apply)}</p>` : ""}</div>`).join("") || '<p class="mut small">No reflections yet.</p>'}</div></div>
    <h2 style="margin-top:8px">Lessons</h2><div class="tablewrap"><table><thead><tr><th>Lesson</th><th class="right">Finished by</th><th class="right">Avg game score</th></tr></thead><tbody>
      ${d.lessons.map((l) => `<tr><td>${esc(l.title)}</td><td class="right">${l.done}</td><td class="right">${pct(l.avgScore)}</td></tr>`).join("")}</tbody></table></div>`);
  const go = () => { location.hash = `#/learning?course=${m.querySelector("#lc").value}${m.querySelector("#lb").value ? `&batch=${m.querySelector("#lb").value}` : ""}`; };
  m.querySelector("#lc").onchange = () => { m.querySelector("#lb").value = ""; go(); };
  m.querySelector("#lb").onchange = go;
  m.querySelectorAll("[data-st]").forEach((r) => (r.onclick = (ev) => { if (!ev.target.closest("a")) location.hash = `#/student/${r.dataset.st}`; }));
};

pages.audit = async () => {
  const d = await api("GET", "/admin/audit");
  shell("audit", `<div class="top"><h1>Activity log</h1></div><div class="tablewrap"><table><thead><tr><th>When</th><th>Who</th><th>Action</th><th>Detail</th></tr></thead><tbody>
    ${d.entries.map((a) => `<tr><td class="nw">${when(a.at)}</td><td>${esc(a.actor)}</td><td>${esc(a.action)}</td><td>${esc(a.detail)}</td></tr>`).join("") || '<tr><td colspan="4" class="mut">Nothing yet.</td></tr>'}
    </tbody></table></div>`);
};

// ------------------------------------------------------------ routing
// ------------------------------------------------------------ Aii Tasks (paid tasks from businesses, India only)
const TASK_LABEL = { posted: "New: set price", open: "Open to students", assigned: "Student working", review: "Needs coach review", delivered: "With the business", changes: "Changes requested", done: "Done", cancelled: "Cancelled" };
const taskPill = (s) => pill(s === "done" ? "ok" : s === "cancelled" ? "cancelled" : ["posted", "review"].includes(s) ? "pending" : "", TASK_LABEL[s] || s);
const inr = (n) => cur("in", n);
pages.tasks = async (q) => {
  const status = q.get("status") || "";
  const d = await api("GET", `/admin/tasks?status=${encodeURIComponent(status)}`);
  const n = (s) => (d.counts.find((c) => c.status === s) || { n: 0 }).n;
  const tabs = [["", "All"], ["posted", `New (${n("posted")})`], ["review", `To review (${n("review")})`], ["open", "Open"], ["assigned", "In progress"], ["delivered", "With business"], ["done", "Done"], ["cancelled", "Cancelled"]];
  const m = shell("tasks", `<div class="top"><h1>Aii Tasks</h1><a class="btn ghost" href="/business/" target="_blank" rel="noopener">Open business portal</a></div>
    <p class="mut small">Businesses post small paid jobs; you set the price and open them; trained students (India) take them; a coach reviews the work before it goes to the business. Money moves outside the app: invoice the business, pay the student by UPI or bank, then record both here. Academy share: <b>${d.share}%</b> (Settings).</p>
    <div class="grid g3"><div class="card stat"><span>To pay students</span><b>${inr(d.owed.owed)}</b><span>${d.owed.n} accepted task${d.owed.n === 1 ? "" : "s"} not paid out</span></div>
      <div class="card stat"><span>To collect from businesses</span><b>${inr(d.unbilled.due)}</b><span>${d.unbilled.n} delivered task${d.unbilled.n === 1 ? "" : "s"} not marked paid</span></div>
      <div class="card stat"><span>Needs you</span><b>${n("posted") + n("review")}</b><span>${n("posted")} to price · ${n("review")} to review</span></div></div>
    <div class="filters"><div class="tabs" role="group" aria-label="Filter by status">${tabs.map(([v, l]) => `<button class="${status === v ? "on" : ""}" data-st="${v}">${l}</button>`).join("")}</div></div>
    <div class="tablewrap"><table><thead><tr><th>#</th><th>Task</th><th>Business</th><th>Student</th><th class="right">Price</th><th class="right">Payout</th><th>Status</th><th>Money</th></tr></thead><tbody>
    ${d.tasks.map((t) => `<tr class="click" data-id="${t.id}" tabindex="0"><td>${t.id}</td><td><b>${esc(t.title)}</b><div class="small mut">${day(t.created_at)}${t.deadline ? ` · due ${day(t.deadline)}` : ""}</div></td><td>${esc(t.business)}<div class="small mut">${esc(t.city || "")}</div></td><td>${esc(t.student || "—")}</td>
      <td class="right nw">${t.status === "posted" ? '<span class="mut">—</span>' : inr(t.price)}</td><td class="right nw">${t.status === "posted" ? '<span class="mut">—</span>' : inr(t.payout)}</td><td>${taskPill(t.status)}${t.rating ? ` <span class="small">${"★".repeat(t.rating)}</span>` : ""}</td>
      <td class="small nw">${t.biz_paid_at ? "✓ Business paid" : ["delivered", "done"].includes(t.status) ? "Collect" : ""}<br>${t.paid_at ? "✓ Student paid" : t.status === "done" ? "<b>Pay student</b>" : ""}</td></tr>`).join("") || '<tr><td colspan="8" class="mut">No tasks yet. Share the business portal link (/business/) with your clients.</td></tr>'}
    </tbody></table></div>`);
  m.querySelectorAll("[data-st]").forEach((b) => (b.onclick = () => (location.hash = `#/tasks?status=${b.dataset.st}`)));
  m.querySelectorAll("tr.click").forEach((r) => { const go = () => (location.hash = `#/task/${r.dataset.id}`); r.onclick = go; r.onkeydown = (e) => { if (e.key === "Enter") go(); }; });
};
pages.task = async (q, id) => {
  const d = await api("GET", `/admin/tasks/${id}`);
  const t = d.task, tpl = d.template || { title: t.template, ask: [], price: [0, 0], courseName: "", week: "" };
  const closed = ["done", "cancelled"].includes(t.status);
  const m = shell("tasks", `<div class="top"><h1>#${t.id} · ${esc(t.title)}</h1><a class="btn ghost" href="#/tasks">← All tasks</a></div>
    <div class="grid g2" style="align-items:start"><div>
    <div class="card"><p>${taskPill(t.status)} <span class="small mut">posted ${when(t.created_at)}</span></p>
      <table><tbody>
        <tr><td>Type</td><td>${esc(tpl.title)}<div class="small mut">Needs ${esc(tpl.courseName)}, week ${esc(tpl.week)} finished · guide ${inr(tpl.price[0])}–${inr(tpl.price[1])}</div></td></tr>
        ${tpl.ask.map(([k, qq]) => `<tr><td>${esc(qq)}</td><td>${esc(t.answers[k] || "—")}</td></tr>`).join("")}
        <tr><td>Needed by</td><td>${t.deadline ? day(t.deadline) : "—"}</td></tr>
        <tr><td>Price / payout</td><td><b>${inr(t.price)}</b> / <b>${inr(t.payout)}</b> to the student</td></tr>
      </tbody></table>
      <p style="white-space:pre-wrap;background:var(--soft);padding:10px 12px;border-radius:10px">${esc(t.brief)}</p>
      ${canEdit() && !closed ? `<button class="ghost sm" id="edit">Edit title, brief, price, payout</button>` : ""}</div>
    <div class="card"><h2>Files</h2>${t.files.length ? `<ul>${t.files.map((f) => `<li>${f.who === "business" ? "📎 Business" : "🎓 Student"}: <a href="/api/tasks/files/${f.id}">${esc(f.name)}</a> <span class="small mut">${Math.ceil(f.size / 1024)} KB · ${when(f.at)}</span></li>`).join("")}</ul>` : '<p class="mut small">No files.</p>'}</div>
    <div class="card"><h2>Messages</h2>${t.notes.map((n) => `<p style="margin:0 0 8px"><b>${esc(n.who === "coach" ? `Coach ${n.author}` : n.who === "business" ? `Business · ${n.author}` : `Student · ${n.author}`)}:</b> ${esc(n.body)} <span class="small mut">${when(n.at)}</span></p>`).join("") || '<p class="mut small">No messages.</p>'}
      ${closed ? "" : `<form id="nf" class="row"><input id="nt" placeholder="Message to the business and student" maxlength="2000" required><button>Send</button></form>`}</div>
    </div><div>
    ${t.status === "posted" && canEdit() ? `<div class="card" style="border-color:var(--brand)"><h2>1 · Set the price and open it</h2><p class="small mut">Confirm the price with the business (phone or WhatsApp), then open it to eligible students or assign one directly.</p>
      <form id="of" class="grid g2" style="gap:0 14px"><div><label for="o_p">Price to business (₹)</label><input id="o_p" type="number" min="1" step="1" required value="${t.price || tpl.price[0]}"></div>
      <div><label for="o_s">Student payout (₹)</label><input id="o_s" type="number" min="1" step="1" value="${Math.round((t.price || tpl.price[0]) * (100 - d.share) / 100)}"><div class="hint">${100 - d.share}% by default</div></div>
      <div style="grid-column:1/-1"><button>Save price and open to students</button></div></form></div>` : ""}
    ${t.status === "review" ? `<div class="card" style="border-color:var(--brand)"><h2>Coach review</h2><p class="small mut">Open the student's files. Approve to send them to the business, or send back with what to fix.</p>
      <textarea id="rv" rows="3" placeholder="Note (required when sending back; optional when approving: shown to the business)"></textarea>
      <div class="row" style="margin-top:8px"><button id="ok">✓ Approve and deliver</button><button class="ghost" id="back">Send back to the student</button></div></div>` : ""}
    <div class="card"><h2>Student</h2>${t.student ? `<p><b>${esc(t.student)}</b><br><span class="small">${esc(t.student_email)} · ${esc(t.student_phone || "")}</span><br><span class="small">UPI: ${t.student_upi ? `<b>${esc(t.student_upi)}</b>` : '<span style="color:var(--bad)">not added yet</span>'}</span></p>` : '<p class="mut small">Nobody yet.</p>'}
      ${canEdit() && ["posted", "open", "assigned"].includes(t.status) ? `<form id="af"><label for="a_s">${t.student ? "Reassign to" : "Assign to"}</label><select id="a_s">${d.eligible.map((s) => `<option value="${s.id}">${esc(s.name)} ${s.ok ? "✓ ready" : `· ${esc(s.why)}`}</option>`).join("") || "<option value=''>No students in this course (India)</option>"}</select>
        <label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="a_o" style="width:18px;min-height:18px"> Assign anyway, even if not ready</label><button class="ghost" style="margin-top:8px">Assign</button></form>` : ""}</div>
    <div class="card"><h2>Business</h2><p><b>${esc(t.business)}</b>${t.city ? `, ${esc(t.city)}` : ""}<br><span class="small">${esc(t.contact)} · ${esc(t.biz_phone)} · ${esc(t.biz_email)}${t.gstin ? ` · GSTIN ${esc(t.gstin)}` : ""}</span></p>
      ${t.rating ? `<p>Rating: ${"★".repeat(t.rating)}${t.review ? ` “${esc(t.review)}”` : ""}</p>` : ""}</div>
    <div class="card"><h2>Money</h2>
      <p>Business → academy: ${t.biz_paid_at ? `✓ ${inr(t.price)} received ${day(t.biz_paid_at)}${t.biz_paid_ref ? ` · ${esc(t.biz_paid_ref)}` : ""}` : `<b>${inr(t.price)}</b> not marked received`}</p>
      ${canEdit() && !t.biz_paid_at && !["posted", "cancelled"].includes(t.status) ? '<button class="ghost sm" id="bp">Record business payment</button>' : ""}
      <p style="margin-top:14px">Academy → student: ${t.paid_at ? `✓ ${inr(t.payout)} paid ${day(t.paid_at)} by ${esc(t.paid_method)} · ${esc(t.paid_ref)}` : t.status === "done" ? `<b>${inr(t.payout)}</b> to pay${t.student_upi ? ` to UPI ${esc(t.student_upi)}` : ""}` : `${inr(t.payout)} after the business accepts`}</p>
      ${canEdit() && t.status === "done" && !t.paid_at ? '<button id="sp">Record payout to student</button>' : ""}</div>
    ${canEdit() && !closed ? '<button class="danger sm" id="cx">Cancel task</button>' : ""}
    </div></div>`);
  const reload = () => pages.task(q, id);
  const $ = (s) => m.querySelector(s);
  $("#edit")?.addEventListener("click", () => formDialog({ title: `Edit task #${t.id}`, fields: [
    { name: "title", label: "Title", value: t.title, required: true }, { name: "deadline", label: "Needed by", type: "date", value: t.deadline || "" },
    { name: "price", label: "Price to business (₹)", type: "number", value: t.price, required: true }, { name: "payout", label: "Student payout (₹)", type: "number", value: t.payout },
    { name: "brief", label: "Brief", type: "textarea", value: t.brief, required: true }],
    onSubmit: async (v) => { await api("PUT", `/admin/tasks/${t.id}`, v); toast("Saved"); reload(); } }));
  $("#o_p")?.addEventListener("input", () => { $("#o_s").value = Math.round((Number($("#o_p").value) || 0) * (100 - d.share) / 100); });
  $("#of")?.addEventListener("submit", guard(async (e) => {
    e.preventDefault();
    await api("PUT", `/admin/tasks/${t.id}`, { title: t.title, brief: t.brief, deadline: t.deadline || "", price: $("#o_p").value, payout: $("#o_s").value });
    await api("POST", `/admin/tasks/${t.id}/open`); toast("Open to students"); reload();
  }));
  $("#ok")?.addEventListener("click", guard(async () => { await api("POST", `/admin/tasks/${t.id}/review`, { approve: true, note: $("#rv").value.trim() }); toast("Delivered to the business"); reload(); }));
  $("#back")?.addEventListener("click", guard(async () => { await api("POST", `/admin/tasks/${t.id}/review`, { approve: false, note: $("#rv").value.trim() }); toast("Sent back to the student"); reload(); }));
  $("#af")?.addEventListener("submit", guard(async (e) => { e.preventDefault(); await api("POST", `/admin/tasks/${t.id}/assign`, { student_id: $("#a_s").value, override: $("#a_o").checked }); toast("Assigned"); reload(); }));
  $("#nf")?.addEventListener("submit", guard(async (e) => { e.preventDefault(); await api("POST", `/admin/tasks/${t.id}/note`, { body: $("#nt").value }); reload(); }));
  $("#bp")?.addEventListener("click", () => formDialog({ title: "Payment received from the business", fields: [
    { name: "paid_on", label: "Date received", type: "date", value: new Date().toISOString().slice(0, 10), required: true }, { name: "reference", label: "UPI / bank / invoice reference" }],
    submitLabel: "Record", onSubmit: async (v) => { await api("POST", `/admin/tasks/${t.id}/business-paid`, v); toast("Recorded"); reload(); } }));
  $("#sp")?.addEventListener("click", () => formDialog({ title: `Pay ${t.student}: ${inr(t.payout)}`,
    intro: `<p class="small mut">Send the money first (UPI ${esc(t.student_upi || "not added")}), then record it here. The student sees it in their Tasks tab.</p>`,
    fields: [{ name: "method", label: "Method", type: "select", options: [["upi", "UPI"], ["bank", "Bank transfer"], ["cash", "Cash"], ["other", "Other"]] },
      { name: "paid_on", label: "Date paid", type: "date", value: new Date().toISOString().slice(0, 10), required: true }, { name: "reference", label: "Transaction reference", required: true, placeholder: "UPI ref no." }],
    submitLabel: "Record payout", onSubmit: async (v) => { await api("POST", `/admin/tasks/${t.id}/payout`, v); toast("Payout recorded"); reload(); } }));
  $("#cx")?.addEventListener("click", () => confirmDialog("Cancel this task?", "The business and student will see it as cancelled.", "Cancel task", async () => { await api("POST", `/admin/tasks/${t.id}/cancel`); toast("Cancelled"); reload(); }));
};
pages.businesses = async () => {
  const d = await api("GET", "/admin/businesses");
  const m = shell("businesses", `<div class="top"><h1>Businesses</h1><a class="btn ghost" href="/business/" target="_blank" rel="noopener">Business portal</a></div>
    <p class="small mut">Businesses sign up themselves at <b>/business/</b>. Their tasks wait for you to price and open them.</p>
    <div class="tablewrap"><table><thead><tr><th>Business</th><th>Contact</th><th>Tasks</th><th class="right">Billed (done)</th><th>Status</th><th>Joined</th><th></th></tr></thead><tbody>
    ${d.businesses.map((b, i) => `<tr><td><b>${esc(b.name)}</b><div class="small mut">${esc(b.city || "")}${b.gstin ? ` · ${esc(b.gstin)}` : ""}</div></td><td>${esc(b.contact)}<div class="small mut">${esc(b.phone)} · ${esc(b.email)}</div></td><td>${b.tasks}</td><td class="right">${inr(b.billed)}</td><td>${pill(b.status)}</td><td class="nw">${day(b.created_at)}</td>
      <td class="nw">${canEdit() ? `<button class="sm ghost" data-pw="${i}">New password</button> <button class="sm ghost" data-st="${i}">${b.status === "active" ? "Block" : "Unblock"}</button>` : ""}</td></tr>`).join("") || '<tr><td colspan="7" class="mut">No businesses yet.</td></tr>'}
    </tbody></table></div>`);
  m.querySelectorAll("[data-pw]").forEach((x) => (x.onclick = guard(async () => { const b = d.businesses[x.dataset.pw]; const r = await api("POST", `/admin/businesses/${b.id}/password`); alert(`New password for ${b.name}:\n\n${r.password}\n\nSend it to ${b.contact} on WhatsApp. They sign in at ${location.origin}/business/`); })));
  m.querySelectorAll("[data-st]").forEach((x) => (x.onclick = guard(async () => { const b = d.businesses[x.dataset.st]; await api("PUT", `/admin/businesses/${b.id}`, { status: b.status === "active" ? "blocked" : "active" }); pages.businesses(); })));
};

async function route() {
  if (!S.me) return;
  const h = location.hash.replace(/^#\/?/, "") || "dashboard";
  const [path, qs] = h.split("?");
  const [name, id] = path.split("/");
  const q = new URLSearchParams(qs || "");
  const page = pages[name] || pages.dashboard;
  try { await page(q, id); } catch (e) { if (S.me) { shell(name, `<div class="card"><h2>Something went wrong</h2><p>${esc(e.message)}</p></div>`); } }
  if (name !== "dashboard") api("GET", "/admin/dashboard").then((d) => {
    S.counts = d.counts;
    const a = document.querySelector('.nav a[href="#/students"]');
    if (!a) return;
    a.querySelector(".count")?.remove();
    if (d.counts.pending) a.insertAdjacentHTML("beforeend", `<span class="count">${d.counts.pending}</span>`);
  }).catch(() => {});
  document.getElementById("main")?.focus?.();
}
addEventListener("hashchange", route);

async function boot() {
  try {
    const r = await api("GET", "/admin/me");
    S.me = r.admin;
    const [st, dash] = await Promise.all([api("GET", "/admin/settings"), api("GET", "/admin/dashboard")]);
    S.settings = st.settings;
    S.counts = dash.counts;
    route();
  } catch { if (!S.me) renderAuth(); }
}
boot();
})();
