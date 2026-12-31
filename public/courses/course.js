// Course landing pages: fees, enrolment form and confirmation, trainers and student proof.
// The page sets <body data-course="acc" data-title="AI Accounts Officer">. Fees come from /js/enrol.js, people from /js/people.js.
(() => {
  const $ = (id) => document.getElementById(id), { regions, plans, coupons, fmt, quote } = AII;
  const { course, title } = document.body.dataset;
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeUrl = (u) => (/^(https:\/\/|\/(?!\/))/.test(u || "") ? esc(u) : "");
  let region = "in", plan = "live", coupon = "";

  const draw = () => {
    const R = regions[region], q = quote(plan, region, coupon), live = quote("live", region);
    document.querySelectorAll("[data-region]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.region === region));
    $("f-region").value = region;
    $("h-fee").textContent = fmt(region, live.base);
    $("h-tax").textContent = `+ ${R.taxL} = ${fmt(region, live.total)} in total`;
    $("h-self").textContent = `Self-paced from ${fmt(region, quote("self", region).base)} + ${R.taxL.split(" ")[0]}`;
    $("plans").innerHTML = plans.map(([id, name, what]) => {
      const p = quote(id, region);
      return `<div class="card planc${id === "live" ? " best" : ""}"><h3>${name}</h3><p class="mut">${what}</p><div class="amt">${fmt(region, p.base)}</div>
<div class="row"><span>${R.taxL}</span><span class="nw">${fmt(region, p.tax)}</span></div><div class="row tot"><span>You pay</span><span class="nw">${fmt(region, p.total)}</span></div>
<a class="btn${id === "live" ? " glow" : " ghost"}" href="#enrol" data-plan="${id}">Choose ${name.toLowerCase()}</a></div>`;
    }).join("");
    $("pay-ways").textContent = R.pay.join(", ");
    $("plan-opts").innerHTML = plans.map(([id, name, what, fee]) => `<label class="opt"><input type="radio" name="plan" value="${id}"${id === plan ? " checked" : ""}><span><b>${name} · ${fmt(region, fee[region])}</b><span class="mut">${what}</span></span></label>`).join("");
    $("s-item").textContent = `${title}, ${q.plan[1]}`; $("s-base").textContent = fmt(region, q.base);
    $("s-disc-row").hidden = !q.discount; $("s-disc-l").textContent = `Coupon ${coupon}`; $("s-disc").textContent = "− " + fmt(region, q.discount);
    $("s-tax-l").textContent = R.taxL; $("s-tax").textContent = fmt(region, q.tax); $("s-tot").textContent = fmt(region, q.total);
    $("paybtn").textContent = `Submit enrolment · ${fmt(region, q.total)}`;
    $("st-plan").textContent = `${q.plan[1]}, ${R.taxL.split(" ")[0]} included`; $("st-fee").textContent = fmt(region, q.total);
  };
  const setRegion = (r) => {
    region = r; $("f-tax-l").textContent = regions[r].idL;
    $("f-pay").innerHTML = regions[r].pay.map((x) => `<option>${x}</option>`).join("");
    draw();
  };
  document.addEventListener("click", (e) => {
    const r = e.target.closest("[data-region]"), p = e.target.closest("[data-plan]");
    if (r) setRegion(r.dataset.region);
    if (p) { plan = p.dataset.plan; draw(); }
  });
  $("f-region").onchange = (e) => setRegion(e.target.value);
  $("plan-opts").addEventListener("change", (e) => { plan = e.target.value; draw(); $("plan-opts").querySelector(":checked").focus(); });
  $("cp-go").onclick = () => {
    const v = $("f-cp").value.trim().toUpperCase(), ok = Object.hasOwn(coupons, v);
    coupon = ok ? v : "";
    $("cp-msg").textContent = ok ? `${coupons[v] * 100}% discount applied.` : v ? "That code isn't valid." : "Enter a code first.";
    draw();
  };

  $("pay").addEventListener("submit", async (e) => {
    e.preventDefault();
    const v = (id) => $(id).value.trim(), q = quote(plan, region, coupon), ref = AII.newRef(), label = `${title}, ${q.plan[1]}`, amount = fmt(region, q.total), pay = v("f-pay"), btn = $("paybtn");
    btn.disabled = true; btn.textContent = "Submitting…"; $("pay-err").textContent = "";
    try {
      await AII.enrol({ ref, name: v("f-name"), email: v("f-mail"), phone: v("f-wa"), region, tax_id: v("f-tax"), course_code: course, course_label: label, plan: q.plan[1], amount: q.total, coupon, pay, note: v("f-note") });
    } catch (x) { $("pay-err").textContent = x.message; return; } finally { btn.disabled = false; draw(); }
    $("r-h").textContent = `Thank you, ${v("f-name").split(/\s+/)[0]}! Your enrolment is received.`;
    $("r-id").textContent = ref; $("r-c").textContent = label; $("r-p").textContent = pay; $("r-a").textContent = amount;
    $("r-su").href = "/student/?signup=1&" + new URLSearchParams({ name: v("f-name"), email: v("f-mail"), wa: v("f-wa") });
    $("r-wa").href = AII.wa(["Hi, I just enrolled at Aii Academy.", "Reference: " + ref, "Name: " + v("f-name"), "Course: " + label, "Amount payable: " + amount].join("\n"));
    $("enrol-form").hidden = true; $("done").hidden = false; $("stick").hidden = true;
    $("enrol").scrollIntoView(); $("r-h").focus({ preventScroll: true });
  });

  // The phone fee bar hides while the enrolment section is on screen.
  new IntersectionObserver(([x]) => $("stick").classList.toggle("off", x.isIntersecting)).observe($("enrol"));

  // Trainers and stories (js/people.js), and students with verified paid work. Hidden until there is something real to show.
  const mine = (list) => list.filter((x) => x.courses.includes(course)), img = (x) => (safeUrl(x.photo) ? `<img src="${safeUrl(x.photo)}" alt="${esc(x.name)}" loading="lazy">` : "<span></span>");
  const link = (u, t) => (safeUrl(u) ? `<a class="btn ghost sm" href="${safeUrl(u)}" target="_blank" rel="noopener">${t}</a>` : "");
  const trainers = mine(AII_PEOPLE.trainers), stories = mine(AII_PEOPLE.stories);
  if (trainers.length) {
    $("trainer-list").innerHTML = trainers.map((t) => `<div class="card pcard">${img(t)}<div><h3>${esc(t.name)}</h3><p class="mut">${esc(t.role)}</p><p>${esc(t.experience)}</p><div class="toolrow">${(t.expertise || []).map((x) => `<span>${esc(x)}</span>`).join("")}</div><br>${link(t.video, "Watch the introduction")}</div></div>`).join("");
    $("trainers").hidden = false;
  }
  const show = (html) => { $("story-list").insertAdjacentHTML("beforeend", html); $("stories").hidden = false; };
  if (stories.length) show(stories.map((s) => `<div class="card pcard">${img(s)}<div><p>“${esc(s.quote)}”</p><b>${esc(s.name)}</b><p class="mut">${esc(s.detail)}</p>${link(s.project, "See the project")}</div></div>`).join(""));
  fetch("/api/public/candidates").then((r) => (r.ok ? r.json() : null)).then((r) => {
    const c = ((r && r.candidates) || []).filter((x) => x.courses.includes(title) && x.tasks > 0).slice(0, 3);
    if (c.length) show(c.map((x) => `<a class="card cand" href="${safeUrl(x.path)}"><h3>${esc(x.name)}</h3><p class="mut">${esc(x.headline || title)}</p><span class="cv-ok">✔ ${x.tasks} verified paid task${x.tasks === 1 ? "" : "s"}</span>${x.rating ? ` <span class="cv-st">★ ${esc(x.rating)}</span>` : ""}</a>`).join(""));
  }).catch(() => {});

  // Structured data for search engines, with the same fees as the page.
  const ld = document.createElement("script"); ld.type = "application/ld+json";
  ld.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "Course", name: title, description: document.querySelector("meta[name=description]").content, url: document.querySelector("link[rel=canonical]").href,
    provider: { "@type": "EducationalOrganization", name: "Aii Academy", url: "https://aiiacademy.in/" },
    offers: Object.entries(regions).flatMap(([r, x]) => plans.map((p) => ({ "@type": "Offer", category: "Paid", name: p[1], price: p[3][r], priceCurrency: x.code }))),
    hasCourseInstance: { "@type": "CourseInstance", courseMode: "Online", courseSchedule: { "@type": "Schedule", repeatFrequency: "Weekly", repeatCount: 12, duration: "PT6H" } } });
  document.head.append(ld);
  $("yr").textContent = new Date().getFullYear();
  setRegion("in");
})();
