// Aii Tasks for business: post a small job, a trained student does it, an academy coach checks it, you accept it.
(() => {
"use strict";
const app = document.getElementById("app");
const dlg = document.getElementById("dlg");
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const inr = (n) => "₹" + Math.round(Number(n || 0)).toLocaleString("en-IN");
const day = (iso) => (iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "");
const STAR = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="#fff"/><path d="M50 6C54 38 62 46 94 50C62 54 54 62 50 94C46 62 38 54 6 50C38 46 46 38 50 6Z" transform="translate(50 50) scale(.62) translate(-50 -50)" fill="#420490"/></svg>';
let D = null;

async function api(method, path, body) {
  const opt = { method, headers: { "x-requested-with": "aii" }, credentials: "same-origin" };
  if (body !== undefined) { opt.headers["content-type"] = "application/json"; opt.body = JSON.stringify(body); }
  let res;
  try { res = await fetch("/api" + path, opt); } catch { throw new Error("Network error. Check your connection."); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) { const e = new Error(data.error || `Error ${res.status}`); e.status = res.status; throw e; }
  return data;
}
function toast(msg) {
  const t = document.createElement("div");
  t.className = "toast"; t.setAttribute("role", "status"); t.textContent = msg;
  t.style.cssText = "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#17131f;color:#fff;padding:10px 16px;border-radius:10px;z-index:99";
  document.body.appendChild(t); setTimeout(() => t.remove(), 2800);
}
const readFile = (file) => new Promise((ok, bad) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = () => bad(new Error("Couldn't read the file")); r.readAsDataURL(file); });
async function upload(path, files) {
  for (const f of files) {
    if (f.size > 1024 * 1024) throw new Error(`${f.name} is over 1 MB. Zip it or split it.`);
    await api("POST", path, { name: f.name, type: f.type, data: await readFile(f) });
  }
}

// ---------------------------------------------------------------- sign in / sign up
function auth(mode = "signup") {
  const su = mode === "signup";
  app.innerHTML = `<div class="auth"><form class="card" id="af"><h1 style="margin-top:0">Aii Tasks for business</h1>
    <p class="small mut">Small jobs (accounts, sales follow-up, social posts, reports) done by trained Aii Academy students and checked by our coaches. India only for now.</p>
    <div class="authtabs"><button type="button" class="${su ? "on" : ""}" data-m="signup">New business</button><button type="button" class="${su ? "" : "on"}" data-m="login">Sign in</button></div>
    ${su ? `<label for="a_n">Business name</label><input id="a_n" required maxlength="120" autocomplete="organization">
      <label for="a_c">Your name</label><input id="a_c" required maxlength="80" autocomplete="name">
      <label for="a_p">Phone (WhatsApp)</label><input id="a_p" required inputmode="tel" autocomplete="tel" placeholder="+91 98470 12345">
      <label for="a_city">Town or city</label><input id="a_city" maxlength="80" placeholder="e.g. Kottakkal">
      <label for="a_g">GSTIN (optional, for your invoice)</label><input id="a_g" maxlength="15">` : ""}
    <label for="a_e">Email</label><input id="a_e" type="email" required autocomplete="username">
    <label for="a_pw">${su ? "Choose a password (8+ characters)" : "Password"}</label><input id="a_pw" type="password" required ${su ? 'minlength="8" autocomplete="new-password"' : 'autocomplete="current-password"'}>
    <p class="small" id="a_err" style="color:var(--bad)" role="alert"></p>
    <button id="a_go" style="width:100%;justify-content:center">${su ? "Create business account" : "Sign in"}</button>
    ${su ? "" : '<p class="small mut" style="margin-bottom:0">Forgot your password? Message us and we\'ll reset it.</p>'}</form></div>`;
  app.querySelectorAll("[data-m]").forEach((b) => (b.onclick = () => auth(b.dataset.m)));
  const v = (id) => (document.getElementById(id) || {}).value || "";
  document.getElementById("af").onsubmit = async (e) => {
    e.preventDefault();
    const btn = document.getElementById("a_go"); btn.disabled = true;
    try {
      if (su) await api("POST", "/business/signup", { name: v("a_n"), contact: v("a_c"), phone: v("a_p"), city: v("a_city"), gstin: v("a_g"), email: v("a_e"), password: v("a_pw") });
      else await api("POST", "/business/login", { email: v("a_e"), password: v("a_pw") });
      home();
    } catch (x) { document.getElementById("a_err").textContent = x.message; btn.disabled = false; }
  };
}

// ---------------------------------------------------------------- tasks
const STEPS = [["posted", "Checking your task"], ["open", "Live: finding a student"], ["assigned", "A student is working on it"], ["review", "Coach is checking the work"], ["delivered", "Delivered: please review"], ["done", "Done"]];
const stepOf = (s) => (s === "changes" ? 2 : Math.max(0, STEPS.findIndex((x) => x[0] === s)));
const label = (s) => (s === "changes" ? "Changes in progress" : s === "cancelled" ? "Cancelled" : (STEPS.find((x) => x[0] === s) || [s, s])[1]);

function render() {
  const b = D.business;
  const active = D.tasks.filter((t) => !["done", "cancelled"].includes(t.status));
  const closed = D.tasks.filter((t) => ["done", "cancelled"].includes(t.status));
  app.innerHTML = `<header class="shead"><a href="/business/">${STAR}<span>Aii Tasks</span></a><div><span class="small" style="margin-right:10px">${esc(b.name)}</span><button class="sm" id="out">Sign out</button></div></header>
    <main class="wrap">
    <section class="hero"><h1>Get small jobs done by trained students</h1><p>Every job is checked by an Aii Academy coach before you see it. You pay only for work you accept.</p>
      <div class="how"><div><b>1 · Post</b>Pick a task, add details and files.</div><div><b>2 · Price</b>We confirm a fixed price with you.</div><div><b>3 · Work</b>A student who passed that skill does it.</div><div><b>4 · Check</b>A coach checks it; you accept or ask for changes.</div></div></section>
    ${D.tasks.length ? `<h2>Your tasks</h2>${active.map(taskCard).join("") || '<div class="card mut">Nothing in progress.</div>'}
    ${closed.length ? `<details class="card"><summary><b>Finished and cancelled (${closed.length})</b></summary>${closed.map(taskCard).join("")}</details>` : ""}` : ""}
    <div class="card"><h2 style="margin:0 0 4px">Post a task</h2>
      <p class="small mut">Choose the kind of job. Prices shown are a guide; we confirm the final price before the work starts.</p>
      <div class="tpls">${D.templates.map((t) => `<button class="tpl" data-tpl="${esc(t.key)}"><span class="i">${t.icon}</span><b>${esc(t.title)}</b><small>${esc(t.what)}</small><small><b>Guide: ${inr(t.price[0])}–${inr(t.price[1])}</b></small></button>`).join("")}</div></div>
    <p class="small mut">Your files are seen only by the student doing the task and our staff, and the student's access ends when the task closes. Please don't upload passwords or bank logins. Questions? ${D.academy.whatsapp ? `WhatsApp ${esc(D.academy.whatsapp)}.` : ""}</p>
    </main>`;
  document.getElementById("out").onclick = async () => { await api("POST", "/business/logout").catch(() => {}); auth("login"); };
  app.querySelectorAll("[data-tpl]").forEach((x) => (x.onclick = () => postForm(D.templates.find((t) => t.key === x.dataset.tpl))));
  bindTasks();
}
function taskCard(t) {
  const tpl = D.templates.find((x) => x.key === t.template) || { icon: "📌", ask: [] };
  const st = stepOf(t.status);
  return `<section class="card task ${esc(t.status)}" data-task="${t.id}">
    <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><div><p class="small mut" style="margin:0">${tpl.icon} Task #${t.id} · posted ${day(t.created_at)}</p><h3 style="margin:4px 0">${esc(t.title)}</h3></div><span class="pill ${t.status === "done" ? "ok" : t.status === "cancelled" ? "cancelled" : t.status === "delivered" ? "pending" : ""}">${esc(label(t.status))}</span></div>
    ${t.status !== "cancelled" ? `<div class="steps" aria-hidden="true">${STEPS.map((_, i) => `<i class="${i <= st ? "on" : ""}"></i>`).join("")}</div>` : ""}
    <div class="kv">${t.status !== "posted" ? `<span>Price</span><b>${inr(t.price)}${t.biz_paid_at ? " · paid" : ""}</b>` : `<span>Price</span><span>We'll confirm it shortly</span>`}
      ${t.deadline ? `<span>Needed by</span><span>${day(t.deadline)}</span>` : ""}
      ${tpl.ask.map(([k, q]) => (t.answers[k] ? `<span>${esc(q)}</span><span>${esc(t.answers[k])}</span>` : "")).join("")}</div>
    <details style="margin-top:8px"><summary class="small">What you asked for</summary><p style="white-space:pre-wrap">${esc(t.brief)}</p></details>
    ${t.files.length ? `<ul class="files">${t.files.map((f) => `<li><span>${f.who === "business" ? "📎 Your file" : "✅ Delivered"}: ${esc(f.name)}</span><a href="/api/tasks/files/${f.id}">Download</a></li>`).join("")}</ul>` : ""}
    ${t.notes.length ? `<div class="notes">${t.notes.map((n) => `<p class="${n.author === "You" ? "me" : ""}"><b>${esc(n.author)}:</b> ${esc(n.body)}</p>`).join("")}</div>` : ""}
    ${t.status === "done" && t.rating ? `<p class="small">You rated it ${"★".repeat(t.rating)}${t.review ? `: “${esc(t.review)}”` : ""}</p>` : ""}
    <div class="rowb">
      ${t.status === "delivered" ? `<button data-accept>Accept and rate</button><button class="ghost" data-changes>Ask for changes</button>` : ""}
      ${["posted", "open", "assigned", "changes"].includes(t.status) ? `<label class="btn ghost sm" style="cursor:pointer">📎 Add files<input type="file" multiple hidden data-files></label>` : ""}
      ${!["done", "cancelled"].includes(t.status) ? `<button class="ghost sm" data-msg>💬 Message</button>` : ""}
      ${["posted", "open"].includes(t.status) ? `<button class="ghost sm danger" data-cancel>Cancel task</button>` : ""}
    </div></section>`;
}
function bindTasks() {
  app.querySelectorAll("[data-task]").forEach((box) => {
    const id = box.dataset.task, t = D.tasks.find((x) => String(x.id) === id);
    const q = (s) => box.querySelector(s);
    q("[data-files]")?.addEventListener("change", async (e) => {
      try { await upload(`/business/tasks/${id}/files`, [...e.target.files]); toast("Files added"); home(); } catch (x) { toast(x.message); }
    });
    q("[data-msg]")?.addEventListener("click", () => textDialog("Message about this task", "Your message goes to the academy team and the student.", "Send", async (v) => { await api("POST", `/business/tasks/${id}/note`, { body: v }); toast("Sent"); home(); }));
    q("[data-cancel]")?.addEventListener("click", async () => { if (!confirm("Cancel this task?")) return; try { await api("POST", `/business/tasks/${id}/cancel`); home(); } catch (x) { toast(x.message); } });
    q("[data-changes]")?.addEventListener("click", () => textDialog("What should be changed?", "Be specific: which file, which rows, what's wrong.", "Send to the student", async (v) => { await api("POST", `/business/tasks/${id}/changes`, { note: v }); toast("Sent back for changes"); home(); }));
    q("[data-accept]")?.addEventListener("click", () => acceptDialog(t));
  });
}
function textDialog(title, hint, btn, fn) {
  dlg.innerHTML = `<form method="dialog"><h2>${esc(title)}</h2><p class="small mut">${esc(hint)}</p><textarea id="d_t" rows="5" required maxlength="2000"></textarea>
    <p class="small" id="d_e" style="color:var(--bad)"></p><div class="actions"><button type="button" class="ghost" id="d_c">Cancel</button><button>${esc(btn)}</button></div></form>`;
  dlg.querySelector("#d_c").onclick = () => dlg.close();
  dlg.querySelector("form").onsubmit = async (e) => { e.preventDefault(); try { await fn(dlg.querySelector("#d_t").value.trim()); dlg.close(); } catch (x) { dlg.querySelector("#d_e").textContent = x.message; } };
  dlg.showModal(); dlg.querySelector("textarea").focus();
}
function acceptDialog(t) {
  let rating = 0;
  dlg.innerHTML = `<form method="dialog"><h2>Accept "${esc(t.title)}"</h2><p class="small mut">Accepting closes the task. We'll send your invoice for ${inr(t.price)} if you haven't paid yet.</p>
    <p><b>How was the work?</b></p><div class="stars">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-r="${n}" aria-label="${n} star${n > 1 ? "s" : ""}">★</button>`).join("")}</div>
    <label for="d_r">A short review (optional)</label><textarea id="d_r" rows="3" maxlength="1000" placeholder="What was good? What could be better?"></textarea>
    <p class="small mut">Your rating and review can appear on the student's verified work history, with your town but never your business name.</p>
    <p class="small" id="d_e" style="color:var(--bad)"></p><div class="actions"><button type="button" class="ghost" id="d_c">Not yet</button><button>Accept work</button></div></form>`;
  dlg.querySelectorAll("[data-r]").forEach((b) => (b.onclick = () => { rating = +b.dataset.r; dlg.querySelectorAll("[data-r]").forEach((x) => x.classList.toggle("on", +x.dataset.r <= rating)); }));
  dlg.querySelector("#d_c").onclick = () => dlg.close();
  dlg.querySelector("form").onsubmit = async (e) => {
    e.preventDefault();
    if (!rating) { dlg.querySelector("#d_e").textContent = "Tap the stars to rate."; return; }
    try { await api("POST", `/business/tasks/${t.id}/accept`, { rating, review: dlg.querySelector("#d_r").value.trim() }); dlg.close(); toast("Thank you! Task closed."); home(); }
    catch (x) { dlg.querySelector("#d_e").textContent = x.message; }
  };
  dlg.showModal();
}
function postForm(tpl) {
  const min = new Date(Date.now() + 2 * 864e5).toISOString().slice(0, 10);
  dlg.innerHTML = `<form method="dialog"><h2>${tpl.icon} ${esc(tpl.title)}</h2><p class="small mut">${esc(tpl.what)}<br><b>You get:</b> ${esc(tpl.deliver)}</p>
    ${tpl.ask.map(([k, q, ph]) => `<label for="q_${k}">${esc(q)}</label><input id="q_${k}" data-ask="${k}" maxlength="200" placeholder="${esc(ph)}">`).join("")}
    <label for="p_b">What exactly do you need?</label><textarea id="p_b" rows="5" required maxlength="3000" placeholder="Explain the job as you would to a new staff member: the period, the format you want, anything to watch out for."></textarea>
    <label for="p_d">Needed by (optional)</label><input id="p_d" type="date" min="${min}">
    <label for="p_f">Files (optional, up to 1 MB each)</label><input id="p_f" type="file" multiple>
    <p class="small mut">Remove passwords and bank logins from files. Share only what the job needs.</p>
    <p class="small" id="p_e" style="color:var(--bad)" role="alert"></p>
    <div class="actions"><button type="button" class="ghost" id="p_c">Cancel</button><button id="p_go">Post task</button></div></form>`;
  dlg.querySelector("#p_c").onclick = () => dlg.close();
  dlg.querySelector("form").onsubmit = async (e) => {
    e.preventDefault();
    const btn = dlg.querySelector("#p_go"); btn.disabled = true;
    const answers = {};
    dlg.querySelectorAll("[data-ask]").forEach((x) => (answers[x.dataset.ask] = x.value.trim()));
    try {
      const files = [...dlg.querySelector("#p_f").files];
      const big = files.find((f) => f.size > 1024 * 1024);
      if (big) throw new Error(`${big.name} is over 1 MB. Zip it or split it.`);
      const r = await api("POST", "/business/tasks", { template: tpl.key, answers, brief: dlg.querySelector("#p_b").value.trim(), deadline: dlg.querySelector("#p_d").value });
      if (files.length) await upload(`/business/tasks/${r.id}/files`, files);
      dlg.close(); toast("Task posted. We'll confirm the price shortly."); home();
    } catch (x) { dlg.querySelector("#p_e").textContent = x.message; btn.disabled = false; }
  };
  dlg.showModal();
}

async function home() {
  try { D = await api("GET", "/business/me"); render(); }
  catch (x) { if (x.status === 401) return auth(new URLSearchParams(location.search).get("m") === "login" ? "login" : "signup"); app.innerHTML = `<div class="wrap"><div class="card">${esc(x.message)}</div></div>`; }
}
home();
})();
