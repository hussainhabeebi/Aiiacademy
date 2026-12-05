// Email through Resend (https://resend.com). Configured at worker level:
//   RESEND_API_KEY  secret, set in the Cloudflare dashboard
//   MAIL_FROM       sender, e.g. "Aii Academy <login@aiiacademy.in>" (domain verified in Resend)
//   MAIL_REPLY_TO   optional reply-to address
//   RESEND_API_BASE optional, only for local testing (defaults to https://api.resend.com)
import { HttpError } from "./util.js";

export function mailConfig(env) {
  return {
    configured: !!(env.RESEND_API_KEY && env.MAIL_FROM),
    hasKey: !!env.RESEND_API_KEY,
    from: env.MAIL_FROM || "",
    replyTo: env.MAIL_REPLY_TO || "",
  };
}

export async function sendMail(env, { to, subject, html, text }) {
  const cfg = mailConfig(env);
  if (!cfg.configured) throw new HttpError(503, "Email is not set up. Add RESEND_API_KEY and MAIL_FROM in Cloudflare.");
  const body = { from: cfg.from, to: [to], subject, html, text };
  if (cfg.replyTo) body.reply_to = cfg.replyTo;
  let res;
  try {
    res = await fetch((env.RESEND_API_BASE || "https://api.resend.com") + "/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch (e) {
    throw new HttpError(502, "Could not reach the email service");
  }
  if (!res.ok) {
    const d = await res.json().catch(() => ({}));
    console.error("Resend error", res.status, d);
    const why = res.status === 401 || res.status === 403 ? "the API key was rejected" : d.message ? String(d.message).slice(0, 200) : `error ${res.status}`;
    throw new HttpError(502, `Email could not be sent: ${why}`);
  }
  const d = await res.json().catch(() => ({}));
  return d.id || "";
}

const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export function otpEmail({ academy, code, minutes, who }) {
  const subject = `${code} is your ${academy} login code`;
  const text = `Your ${academy} ${who} login code is ${code}.\n\nIt expires in ${minutes} minutes. If you didn't ask for it, you can ignore this email.`;
  const html = `<!doctype html><html><body style="margin:0;background:#f6f4fa;font-family:Arial,Helvetica,sans-serif;color:#17131f">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:460px;background:#ffffff;border-radius:14px;overflow:hidden">
<tr><td style="background:#420490;color:#ffffff;padding:18px 24px;font-size:20px;font-weight:bold">${esc(academy)}</td></tr>
<tr><td style="padding:24px">
<p style="margin:0 0 12px;font-size:16px">Your ${esc(who)} login code:</p>
<p style="margin:0 0 16px;font-size:34px;letter-spacing:8px;font-weight:bold;color:#420490">${esc(code)}</p>
<p style="margin:0 0 8px;font-size:14px;color:#686475">It expires in ${minutes} minutes. Never share this code with anyone.</p>
<p style="margin:0;font-size:14px;color:#686475">If you didn't ask for this code, you can ignore this email.</p>
</td></tr></table></td></tr></table></body></html>`;
  return { subject, text, html };
}

export function testEmail({ academy }) {
  return {
    subject: `${academy}: test email`,
    text: `This is a test email from the ${academy} admin console. Email login codes will be sent the same way.`,
    html: `<p>This is a test email from the <b>${esc(academy)}</b> admin console.</p><p>Email login codes will be sent the same way.</p>`,
  };
}

// Sent to the academy team when someone enrols on the website.
export function enrolAlertEmail({ academy, ref, name, email, phone, course, amount, note, adminUrl }) {
  const esc = (v) => String(v ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const rows = [["Reference", ref], ["Name", name], ["Email", email], ["WhatsApp", phone], ["Course", course], ["Amount payable", amount], ["Note", note]].filter((r) => r[1]);
  return {
    subject: `New enrolment: ${name}, ${course} (${ref})`,
    text: `New enrolment at ${academy}\n\n${rows.map((r) => `${r[0]}: ${r[1]}`).join("\n")}\n\nOpen the admin console: ${adminUrl}`,
    html: `<p>New enrolment at ${esc(academy)}</p><table cellpadding="4">${rows.map((r) => `<tr><td style="color:#666">${esc(r[0])}</td><td><b>${esc(r[1])}</b></td></tr>`).join("")}</table><p><a href="${esc(adminUrl)}">Open the admin console</a></p>`,
  };
}

// A short notice (task updates and the like): a title, a few lines and one button.
export function noticeEmail({ academy, title, lines, link, linkLabel }) {
  const text = `${title}\n\n${lines.join("\n")}${link ? `\n\n${linkLabel || "Open"}: ${link}` : ""}`;
  const html = `<!doctype html><html><body style="margin:0;background:#f6f4fa;font-family:Arial,Helvetica,sans-serif;color:#17131f">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:14px;overflow:hidden">
<tr><td style="background:#420490;color:#ffffff;padding:18px 24px;font-size:20px;font-weight:bold">${esc(academy)}</td></tr>
<tr><td style="padding:24px"><p style="margin:0 0 14px;font-size:18px;font-weight:bold">${esc(title)}</p>
${lines.map((l) => `<p style="margin:0 0 8px;font-size:15px">${esc(l)}</p>`).join("")}
${link ? `<p style="margin:18px 0 0"><a href="${esc(link)}" style="background:#420490;color:#ffffff;padding:12px 18px;border-radius:10px;text-decoration:none;font-weight:bold">${esc(linkLabel || "Open")}</a></p>` : ""}
</td></tr></table></td></tr></table></body></html>`;
  return { subject: title, text, html };
}
