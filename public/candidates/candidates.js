// Aii candidates: students' verified work history. A list of everyone who made theirs public, and one profile per link.
// Everything shown here is recorded by the academy (paid tasks a coach checked and a business accepted, and course
// progress); nothing is self-reported except the student's one-line headline and town.
(() => {
"use strict";
const app = document.getElementById("app");
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const month = (d) => (d ? new Date(d + "T00:00:00").toLocaleDateString("en-GB", { month: "short", year: "numeric" }) : "");
const stars = (n) => `<span class="stars" aria-label="${n} out of 5">${"★".repeat(n)}${"☆".repeat(5 - n)}</span>`;
const initials = (n) => String(n).trim().split(/\s+/).map((x) => x[0]).slice(0, 2).join("").toUpperCase();
const STAR = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="#fff"/><path d="M50 6C54 38 62 46 94 50C62 54 54 62 50 94C46 62 38 54 6 50C38 46 46 38 50 6Z" transform="translate(50 50) scale(.62) translate(-50 -50)" fill="#420490"/></svg>';
const header = `<header class="shead"><a href="/candidates/">${STAR}<span>Aii candidates</span></a><nav><a href="/">Aii Academy</a><a href="/business/">Post a paid task</a></nav></header>`;
const waLink = (num, text) => { const d = String(num || "").replace(/\D/g, ""); return d ? `https://wa.me/${d}?text=${encodeURIComponent(text)}` : ""; };

async function get(path) {
  const r = await fetch("/api" + path);
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || "Couldn't load this page.");
  return d;
}

function card(c) {
  return `<a class="cand" href="${esc(c.path)}"><div class="crow"><div class="av">${esc(initials(c.name))}</div><div><h3>${esc(c.name)}</h3>
      <p class="small mut" style="margin:0">${esc(c.headline || c.courses.join(" · "))}${c.city ? ` · ${esc(c.city)}` : ""}</p></div></div>
    <div class="vline" style="margin-top:12px"><span class="ok">✔ ${c.tasks} verified paid task${c.tasks === 1 ? "" : "s"}</span>${c.rating ? `<span>${stars(Math.round(c.rating))} ${c.rating} from ${c.ratings} business${c.ratings === 1 ? "" : "es"}</span>` : ""}</div>
    <div class="vline"><span>📚 ${c.weeksDone} course week${c.weeksDone === 1 ? "" : "s"} finished</span>${c.skills ? `<span>🧩 ${c.skills} skill${c.skills === 1 ? "" : "s"} proven</span>` : ""}</div>
    ${c.portfolio ? `<div class="vline"><span>🗂️ ${c.portfolio} portfolio piece${c.portfolio === 1 ? "" : "s"}</span>${c.availability.length ? `<span>${esc(c.availability.join(" · "))}</span>` : ""}</div>` : ""}
    ${c.latest ? `<p class="small" style="margin:6px 0 0">Latest: ${c.latest.icon} ${esc(c.latest.title)}</p>` : ""}</a>`;
}

async function list() {
  let d;
  try { d = await get("/public/candidates"); } catch (x) { app.innerHTML = `${header}<main class="wrap"><div class="card">${esc(x.message)}</div></main>`; return; }
  const wa = waLink(d.academy.whatsapp, "Hi, I'd like to hire an Aii Academy candidate.");
  app.innerHTML = `${header}<main class="wrap">
    <section class="hero"><span class="tag">Verified work history</span><h1 style="margin-top:10px">Hire for work done, not a certificate</h1>
      <p>These Aii Academy students chose to show their record. Each paid task was checked by an Aii Academy coach and accepted by the business that paid for it. Course progress comes straight from our learning portal.</p>
      <div class="rowb">${wa ? `<a class="btn" style="background:#fff;color:#420490" href="${wa}" target="_blank" rel="noopener">Talk to us about hiring</a>` : ""}<a class="btn ghost" style="background:transparent;color:#fff;border-color:#b9a0f5" href="/business/">Try one first: post a paid task</a></div></section>
    ${d.candidates.length ? `<div class="cgrid">${d.candidates.map(card).join("")}</div>` : '<div class="card"><p class="mut">No public profiles yet. Students can switch theirs on from the Profile tab once they have finished some of their course.</p></div>'}
    <p class="small mut" style="margin-top:16px">Students choose whether their profile is public and can switch it off at any time. We never show their phone or email: ask us and we'll introduce you.</p></main>`;
}

async function profile(slug) {
  let d;
  const pre = document.getElementById("pdata");
  try { d = pre ? JSON.parse(pre.textContent) : await get(`/public/candidate?id=${encodeURIComponent(slug)}`); }
  catch (x) { app.innerHTML = `${header}<main class="wrap"><div class="card"><h2>Profile not available</h2><p>${esc(x.message)}</p><a class="btn" href="/candidates/">See all candidates</a></div></main>`; return; }
  const p = d.profile;
  const weeks = p.training.reduce((a, c) => a + c.weeksDone, 0);
  const skills = p.training.reduce((a, c) => a + c.skills.length, 0);
  const url = location.origin + p.path;
  const wa = waLink(d.academy.whatsapp, `Hi, I'd like to talk about hiring ${p.name} from Aii Academy: ${url}`);
  app.innerHTML = `${header}<main class="wrap">
    <section class="hero"><div class="crow"><div class="av" style="width:60px;height:60px;font-size:24px">${esc(initials(p.name))}</div><div>
      <span class="tag">✔ Verified by ${esc(d.academy.name)}</span><h1 style="margin:6px 0 2px">${esc(p.name)}</h1>
      <p>${esc(p.headline || "Aii Academy student")}${p.city ? ` · ${esc(p.city)}` : ""} · learning with us since ${esc(month(p.since))}</p></div></div>
      <div class="vstats"><div><b>${p.work.length}</b><span>paid tasks delivered</span></div><div><b>${p.rating ? `★ ${p.rating}` : "—"}</b><span>${p.ratings ? `average from ${p.ratings} business${p.ratings === 1 ? "" : "es"}` : "no ratings yet"}</span></div>
        <div><b>${weeks}</b><span>course weeks finished</span></div><div><b>${skills}</b><span>job skills proven</span></div></div>
      <div class="rowb">${wa ? `<a class="btn" style="background:#fff;color:#420490" href="${wa}" target="_blank" rel="noopener">Talk to us about hiring ${esc(p.name.split(" ")[0])}</a>` : ""}<button class="ghost" id="share" style="background:transparent;color:#fff;border-color:#b9a0f5">Share this profile</button></div></section>
    <div class="vnote"><span>🛡️</span><span>This is a work history, not a certificate. Every task below was done for a real, paying business, checked by an Aii Academy coach before delivery and accepted by the business. Ratings and comments are the business's own words. Business names are kept private.</span></div>
    ${p.about || p.tools.length || p.availability.length || p.languages || p.link ? `<section class="card"><h2 style="margin-top:0">About</h2>${p.about ? `<p style="white-space:pre-wrap">${esc(p.about)}</p>` : ""}
      <div class="kv">${p.availability.length ? `<span>Open to</span><b>${esc(p.availability.join(" · "))}</b>` : ""}${p.languages ? `<span>Languages</span><b>${esc(p.languages)}</b>` : ""}${p.link ? `<span>Link</span><a href="${esc(p.link)}" target="_blank" rel="nofollow ugc noopener">${esc(p.link.replace(/^https?:\/\//, "").slice(0, 60))}</a>` : ""}</div>
      ${p.tools.length ? `<div class="chips">${p.tools.map((t) => `<span>${esc(t)}</span>`).join("")}</div>` : ""}</section>` : ""}
    <h2>Verified work</h2>
    ${p.work.map((w) => `<section class="card work"><h3>${w.icon} ${esc(w.title)}</h3>
      <div class="vline"><span class="ok">✔ Coach checked · business accepted</span><span>For a business${w.city ? ` in ${esc(w.city)}` : ""}</span><span>${esc(month(w.done))}</span><span>Ref ${esc(w.ref)}</span></div>
      ${w.skill ? `<p class="small mut" style="margin:0">Skill: ${esc(w.skill)}</p>` : ""}
      ${w.rating ? `<p style="margin:6px 0 0">${stars(w.rating)}</p>` : ""}${w.review ? `<p class="quote">“${esc(w.review)}”</p>` : ""}</section>`).join("") || '<div class="card"><p class="mut" style="margin:0">No paid tasks yet. They appear here as soon as a business accepts one.</p></div>'}
    ${p.portfolio.length ? `<h2>Portfolio</h2><p class="small mut" style="margin-top:-8px">In ${esc(p.name.split(" ")[0])}'s own words. Pieces marked ✔ are course work our portal recorded as finished.</p><div class="pgrid">${p.portfolio.map((x) => `<section class="card pitem">
      ${x.image ? `<a href="${esc(x.image)}" target="_blank" rel="noopener"><img src="${esc(x.image)}" alt="${esc(x.title)}" loading="lazy"></a>` : ""}<div class="pbody"><p class="small mut" style="margin:0">${esc(x.kind)}${x.verified ? ` · <span class="okc">✔ Finished in ${esc(x.course || "the course")}</span>` : ""}</p>
      <h3>${esc(x.title)}</h3>${x.body ? `<p style="white-space:pre-wrap">${esc(x.body)}</p>` : ""}${x.tools.length ? `<div class="chips">${x.tools.map((t) => `<span>${esc(t)}</span>`).join("")}</div>` : ""}
      ${x.link ? `<p class="small" style="margin:10px 0 0"><a href="${esc(x.link)}" target="_blank" rel="nofollow ugc noopener">🔗 See the work</a></p>` : ""}</div></section>`).join("")}</div>` : ""}
    <h2>Verified training</h2>
    ${p.training.map((c) => `<section class="card"><div class="spread"><h3 style="margin:0">${esc(c.course)}</h3>${c.completed ? '<span class="tag ok">Course completed</span>' : ""}</div>
      <div class="bar"><i style="width:${Math.round((c.lessonsDone / Math.max(1, c.lessons)) * 100)}%"></i></div>
      <p class="small mut" style="margin:0">${c.lessonsDone} of ${c.lessons} lessons · ${c.weeksDone} of ${c.weeks} weeks finished</p>
      ${c.skills.length ? `<p class="small" style="margin:10px 0 0"><b>Job skills proven</b> (week finished, can take these paid tasks):</p><div class="chips">${c.skills.map((s) => `<span>${s.icon} ${esc(s.title)}</span>`).join("")}</div>` : ""}</section>`).join("") || '<div class="card"><p class="mut" style="margin:0">No course progress to show yet.</p></div>'}
    <p class="small mut">Ref numbers match our records: quote one when you contact us and we'll confirm it. ${esc(p.name.split(" ")[0])} chose to make this page public and can switch it off at any time.</p>
    <p><a href="/candidates/">← All candidates</a></p></main>`;
  document.getElementById("share").onclick = async () => {
    if (navigator.share) { try { await navigator.share({ title: document.title, url }); } catch {} return; }
    try { await navigator.clipboard.writeText(url); document.getElementById("share").textContent = "Link copied"; } catch { prompt("Copy this link", url); }
  };
}

const old = new URLSearchParams(location.search).get("id");
const fromPath = (/([0-9a-f]{10})\/?$/.exec(location.pathname) || [])[1];
if (old && /^[0-9a-f]{10}$/.test(old)) location.replace("/candidates/" + old);
else if (fromPath) profile(fromPath); else list();
})();
