// Fees, tax, coupons and the enrolment request, shared by the home page (js/app.js) and the course pages
// (courses/course.js). Change a price here and it changes everywhere on the public site.
window.AII = (() => {
  const regions = {
    in: { cur: "₹", code: "INR", locale: "en-IN", tax: 0.18, taxL: "GST 18%", idL: "GSTIN (optional, for business invoice)", pay: ["UPI", "Bank transfer", "Card", "Cash"] },
    ae: { cur: "AED ", code: "AED", locale: "en-US", tax: 0.05, taxL: "VAT 5%", idL: "TRN (optional, for business invoice)", pay: ["Bank transfer", "Card", "Cash"] },
  };
  // id, name, what's included, fee before tax
  const plans = [
    ["self", "Self-paced", "Recordings, lab, AI mentor, skill passport", { in: 4999, ae: 499 }],
    ["live", "Live batch", "Everything + live classes, coach, virtual company, demo day", { in: 14999, ae: 1499 }],
  ];
  const coupons = { LAUNCH20: 0.2 };
  const r2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
  const fmt = (r, n) => regions[r].cur + r2(n).toLocaleString(regions[r].locale, Number.isInteger(r2(n)) ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const quote = (planId, r, coupon) => {
    const plan = plans.find((p) => p[0] === planId), base = plan[3][r];
    const discount = r2(base * (coupons[coupon] || 0)), tax = r2((base - discount) * regions[r].tax);
    return { plan, base, discount, tax, total: r2(base - discount + tax) };
  };
  const newRef = () => "AIA-" + Date.now().toString().slice(-8) + Math.random().toString(36).slice(2, 4).toUpperCase().padEnd(2, "0");
  // Saves the enrolment to the admin console. Throws an Error with a message for the learner.
  // The preferred way to pay goes in the note, which the team sees in the admin console and the alert email.
  const enrol = async ({ pay, note, ...data }) => {
    let r;
    try {
      r = await fetch("/api/public/enrol", { method: "POST", headers: { "content-type": "application/json", "x-requested-with": "aii" },
        body: JSON.stringify({ ...data, term_number: 1, note: [pay && "Preferred payment: " + pay, note].filter(Boolean).join("\n") }) });
    } catch { throw new Error("No internet connection? Please try again in a moment."); }
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error((d.error || "We couldn't save your enrolment.") + " Please try again in a moment.");
  };
  return { regions, plans, coupons, fmt, quote, newRef, enrol, wa: (t) => "https://wa.me/919292004435?text=" + encodeURIComponent(t) };
})();
