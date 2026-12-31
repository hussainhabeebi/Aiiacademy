// Aii Academy API: admin LMS backend, student access and public enrolment.
// Runs as a Cloudflare Pages Function. Needs a D1 binding named DB and two secrets:
// ADMIN_SETUP_KEY (to create the first owner account) and ENCRYPTION_KEY (encrypts AI keys).

import {
  HttpError, json, now, str, num, oneOf, email, date, password,
  randomToken, randomPassword, unb64, sha256, safeEqual, hashPassword, verifyPassword,
  encrypt, decrypt, getCookie, setCookie,
} from "../../lib/util.js";
import { SCHEMA, MIGRATIONS, DEFAULT_SETTINGS, seedCourses, loadCurriculum } from "../../lib/schema.js";
import { CURRICULA, officeFor, publicOffice, storyFor } from "../../lib/curriculum/index.js";
import { storyView, squadsOf, festivalOf, STORY_XP } from "../../lib/story.js";
import { aiLabReply, aiCall, monthUsage } from "../../lib/ailab.js";
import { checkPlay, playCards } from "../../lib/play.js";
import { mailConfig, sendMail, otpEmail, testEmail, enrolAlertEmail, noticeEmail } from "../../lib/mail.js";
import { TASK_TEMPLATES, TEMPLATE, COURSE_NAMES } from "../../lib/tasks.js";

const ADMIN_COOKIE = "aii_admin";
const STUDENT_COOKIE = "aii_student";
const ADMIN_TTL = 12 * 3600;
const STUDENT_TTL = 30 * 24 * 3600;
const ROLES = ["owner", "admin", "coach"];
const PROVIDERS = ["anthropic", "openai", "google"];

// ---------------------------------------------------------------- schema
let schemaReady = false;
async function ensureSchema(db) {
  if (schemaReady) return;
  await db.batch(SCHEMA.map((s) => db.prepare(s)));
  for (const m of MIGRATIONS) {
    try { await db.prepare(m).run(); } catch (e) { if (!/duplicate column/i.test(String(e && e.message))) throw e; }
  }
  schemaReady = true;
}

// ---------------------------------------------------------------- router
const routes = [];
const route = (method, pattern, opts, handler) => {
  const keys = [];
  const re = new RegExp("^" + pattern.replace(/:(\w+)/g, (_, k) => (keys.push(k), "(\\d+)")) + "$");
  routes.push({ method, re, keys, opts, handler });
};

export async function onRequest(context) {
  const { request, env } = context;
  try {
    if (!env.DB) throw new HttpError(503, "Database is not connected. Add a D1 binding named DB in Cloudflare Pages settings.");
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "");
    if (request.method !== "GET" && request.method !== "HEAD") {
      // CSRF guard: browsers cannot send this header cross-site without CORS approval.
      if (request.headers.get("x-requested-with") !== "aii") throw new HttpError(403, "Missing request header");
    }
    await ensureSchema(env.DB);
    for (const r of routes) {
      if (r.method !== request.method) continue;
      const m = path.match(r.re);
      if (!m) continue;
      const params = Object.fromEntries(r.keys.map((k, i) => [k, Number(m[i + 1])]));
      const ctx = { req: request, env, db: env.DB, url, params, ip: request.headers.get("cf-connecting-ip") || "local" };
      if (r.opts.admin) {
        ctx.admin = await currentAdmin(ctx);
        if (!ctx.admin) throw new HttpError(401, "Please sign in");
        if (r.opts.roles && !r.opts.roles.includes(ctx.admin.role)) throw new HttpError(403, "Your role cannot do this");
      }
      if (r.opts.student) {
        ctx.student = await currentStudent(ctx);
        if (!ctx.student) throw new HttpError(401, "Please sign in");
      }
      if (request.method !== "GET") {
        const ct = request.headers.get("content-type") || "";
        ctx.body = ct.includes("application/json") ? await request.json().catch(() => ({})) : {};
        if (!ctx.body || typeof ctx.body !== "object") ctx.body = {};
      }
      return await r.handler(ctx);
    }
    throw new HttpError(404, "Not found");
  } catch (e) {
    if (e instanceof HttpError) return json({ error: e.message }, e.status);
    console.error(e);
    const msg = String(e && e.message || e);
    if (/UNIQUE constraint/i.test(msg)) return json({ error: "That already exists (duplicate email, code or reference)" }, 409);
    return json({ error: "Server error" }, 500);
  }
}

// ---------------------------------------------------------------- helpers
const one = (db, sql, ...a) => db.prepare(sql).bind(...a).first();
const all = async (db, sql, ...a) => (await db.prepare(sql).bind(...a).all()).results;
const run = (db, sql, ...a) => db.prepare(sql).bind(...a).run();

async function audit(ctx, action, detail = "") {
  const actor = ctx.admin ? `${ctx.admin.name} <${ctx.admin.email}>` : ctx.student ? `student:${ctx.student.email}` : "public";
  await run(ctx.db, "INSERT INTO audit (actor,action,detail,at) VALUES (?,?,?,?)", actor, action, String(detail).slice(0, 1000), now());
}

async function getSettings(db) {
  const rows = await all(db, "SELECT key,value FROM settings");
  const s = { ...DEFAULT_SETTINGS };
  for (const r of rows) s[r.key] = r.value;
  return s;
}

async function newSession(db, kind, userId, ttl) {
  const token = randomToken();
  const exp = new Date(Date.now() + ttl * 1000).toISOString();
  await run(db, "DELETE FROM sessions WHERE expires_at < ?", now());
  await run(db, "INSERT INTO sessions (token_hash,kind,user_id,expires_at) VALUES (?,?,?,?)", await sha256(token), kind, userId, exp);
  return token;
}
async function sessionUser(ctx, cookie, kind) {
  const token = getCookie(ctx.req, cookie);
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const s = await one(ctx.db, "SELECT user_id FROM sessions WHERE token_hash=? AND kind=? AND expires_at>?", await sha256(token), kind, now());
  return s ? s.user_id : null;
}
async function currentAdmin(ctx) {
  const id = await sessionUser(ctx, ADMIN_COOKIE, "admin");
  if (!id) return null;
  return one(ctx.db, "SELECT id,name,email,role FROM admins WHERE id=? AND active=1", id);
}
async function currentStudent(ctx) {
  const id = await sessionUser(ctx, STUDENT_COOKIE, "student");
  if (!id) return null;
  return one(ctx.db, "SELECT id,name,email,phone,country,status FROM students WHERE id=? AND status='active'", id);
}
async function endSession(ctx, cookie) {
  const token = getCookie(ctx.req, cookie);
  if (token) await run(ctx.db, "DELETE FROM sessions WHERE token_hash=?", await sha256(token));
}

// Simple throttle: by default 8 failed attempts per key in 15 minutes.
async function throttle(ctx, key, limit = 8, message = "Too many attempts. Try again in 15 minutes.") {
  const since = new Date(Date.now() - 15 * 60 * 1000).toISOString();
  await run(ctx.db, "DELETE FROM login_attempts WHERE at < ?", since);
  const r = await one(ctx.db, "SELECT COUNT(*) AS n FROM login_attempts WHERE k=? AND at>=?", key, since);
  if (r.n >= limit) throw new HttpError(429, message);
}
const failAttempt = (ctx, key) => run(ctx.db, "INSERT INTO login_attempts (k,at) VALUES (?,?)", key, now());
const clearAttempts = (ctx, key) => run(ctx.db, "DELETE FROM login_attempts WHERE k=?", key);

// Students sign in with their email or their WhatsApp number. Numbers match on all digits,
// in any format (see samePhone).
// Same phone number in any format: "+971 50 123 4567", "050 123 4567", "00971501234567", "+91 98470 12345", "9847012345".
// Drops the leading 0/00, then the shorter number must be the tail of the longer one, at least 9 digits.
function samePhone(a, b) {
  const n = (x) => String(x || "").replace(/\D/g, "").replace(/^0+/, "");
  const x = n(a), y = n(b);
  if (x.length < 9 || y.length < 9) return false;
  return x.length >= y.length ? x.endsWith(y) : y.endsWith(x);
}
async function findStudent(db, id) {
  const v = typeof id === "string" ? id.trim() : "";
  if (v.includes("@")) return one(db, "SELECT * FROM students WHERE email=?", email(v));
  const d = v.replace(/\D/g, "");
  if (d.length < 8) throw new HttpError(400, "Enter your email or WhatsApp number");
  const rows = await all(db, "SELECT id,phone FROM students WHERE phone IS NOT NULL AND phone<>''");
  const hit = rows.filter((r) => samePhone(r.phone, v));
  return hit.length === 1 ? one(db, "SELECT * FROM students WHERE id=?", hit[0].id) : null;
}
const LINK_DAYS = 7;
async function newLoginLink(ctx, studentId) {
  const token = randomToken(24);
  await run(ctx.db, "DELETE FROM login_links WHERE expires_at < ?", now());
  await run(ctx.db, "INSERT INTO login_links (token_hash,student_id,expires_at) VALUES (?,?,?)", await sha256(token), studentId,
    new Date(Date.now() + LINK_DAYS * 24 * 3600 * 1000).toISOString());
  return `${new URL(ctx.req.url).origin}/student/#login=${token}`;
}

function genRef() {
  return "AIA-" + Date.now().toString().slice(-8) + randomToken(1).toUpperCase();
}

const ADMIN_ONLY = { admin: true, roles: ["owner", "admin"] };
const ANY_STAFF = { admin: true };
const OWNER = { admin: true, roles: ["owner"] };

// ================================================================ public
route("GET", "/api/health", {}, async (ctx) => {
  return json({
    ok: true,
    database: true,
    setupKey: !!ctx.env.ADMIN_SETUP_KEY,
    encryptionKey: !!(ctx.env.ENCRYPTION_KEY && ctx.env.ENCRYPTION_KEY.length >= 16),
    email: mailConfig(ctx.env).configured,
  });
});

// ================================================================ email one-time codes (Resend)
const OTP_MINUTES = 10;
const OTP_MAX_TRIES = 5;
const otpHash = (kind, mail, code) => sha256(`otp|${kind}|${mail}|${code}`);

// Sends a 6-digit code if the account exists and is active. The reply is the same either way,
// so the form can't be used to find out which emails are registered.
async function otpRequest(ctx, kind) {
  let mail;
  if (kind === "student" && typeof ctx.body.email === "string" && !ctx.body.email.includes("@")) {
    const st = await findStudent(ctx.db, ctx.body.email);
    if (!st) throw new HttpError(404, "We couldn't find that WhatsApp number. Try your email, or message us on WhatsApp.");
    mail = st.email;
  } else mail = email(ctx.body.email);
  if (!mailConfig(ctx.env).configured) throw new HttpError(503, "Email login is not set up yet. Use your password, or contact the academy.");
  await throttle(ctx, `otpsend|${kind}|${mail}`, 3);
  await throttle(ctx, `otpsend-ip|${ctx.ip}`, 15);
  await failAttempt(ctx, `otpsend|${kind}|${mail}`);
  await failAttempt(ctx, `otpsend-ip|${ctx.ip}`);
  const acct = kind === "admin"
    ? await one(ctx.db, "SELECT id FROM admins WHERE email=? AND active=1", mail)
    : await one(ctx.db, "SELECT id FROM students WHERE email=? AND status='active'", mail);
  if (acct) {
    const n = crypto.getRandomValues(new Uint32Array(1))[0] % 1000000;
    const code = String(n).padStart(6, "0");
    const exp = new Date(Date.now() + OTP_MINUTES * 60 * 1000).toISOString();
    await run(ctx.db, "INSERT INTO otp_codes (kind,email,code_hash,expires_at,attempts) VALUES (?,?,?,?,0) ON CONFLICT(kind,email) DO UPDATE SET code_hash=excluded.code_hash, expires_at=excluded.expires_at, attempts=0",
      kind, mail, await otpHash(kind, mail, code), exp);
    const s = await getSettings(ctx.db);
    await sendMail(ctx.env, { to: mail, ...otpEmail({ academy: s.academy_name, code, minutes: OTP_MINUTES, who: kind === "admin" ? "admin" : "student portal" }) });
  }
  return json({ ok: true, email: mail, message: `If ${mail} has access, a 6-digit code is on its way. Check your inbox (and spam). It expires in ${OTP_MINUTES} minutes.` });
}
async function otpVerify(ctx, kind) {
  const mail = email(ctx.body.email);
  const code = str(ctx.body.code, { required: true, max: 10, name: "code" }).replace(/\s/g, "");
  const key = `otp|${kind}|${mail}|${ctx.ip}`;
  await throttle(ctx, key);
  const row = await one(ctx.db, "SELECT * FROM otp_codes WHERE kind=? AND email=?", kind, mail);
  if (!row || row.expires_at < now()) throw new HttpError(400, "That code has expired. Ask for a new one.");
  if (row.attempts >= OTP_MAX_TRIES) {
    await run(ctx.db, "DELETE FROM otp_codes WHERE kind=? AND email=?", kind, mail);
    throw new HttpError(429, "Too many wrong codes. Ask for a new one.");
  }
  if (!/^\d{6}$/.test(code) || !safeEqual(await otpHash(kind, mail, code), row.code_hash)) {
    await run(ctx.db, "UPDATE otp_codes SET attempts=attempts+1 WHERE kind=? AND email=?", kind, mail);
    await failAttempt(ctx, key);
    throw new HttpError(401, "That code is not right");
  }
  await run(ctx.db, "DELETE FROM otp_codes WHERE kind=? AND email=?", kind, mail);
  return mail;
}

route("POST", "/api/public/enrol", {}, async (ctx) => {
  const b = ctx.body;
  const name = str(b.name, { required: true, max: 120, name: "name" });
  const mail = email(b.email);
  const phone = str(b.phone, { required: true, max: 40, name: "WhatsApp number" });
  const region = oneOf(b.region, ["in", "ae"], "region", "in");
  const ref = /^AIA-[A-Z0-9]{6,14}$/.test(b.ref || "") ? b.ref : genRef();
  const courseCode = str(b.course_code, { max: 20 });
  const course = courseCode ? await one(ctx.db, "SELECT id,title FROM courses WHERE code=?", courseCode) : null;
  const ts = now();
  let student = await one(ctx.db, "SELECT id FROM students WHERE email=?", mail);
  if (!student) {
    const r = await run(ctx.db, "INSERT INTO students (name,email,phone,country,tax_id,status,created_at) VALUES (?,?,?,?,?,'pending',?)",
      name, mail, phone, region === "in" ? "India" : "UAE", str(b.tax_id, { max: 40 }), ts);
    student = { id: r.meta.last_row_id };
  }
  const dup = await one(ctx.db, "SELECT id FROM enrolments WHERE ref=?", ref);
  if (!dup) {
    await run(ctx.db,
      "INSERT INTO enrolments (ref,student_id,course_id,course_label,term_number,plan,region,amount_payable,coupon,status,source,note,created_at) VALUES (?,?,?,?,?,?,?,?,?,'pending','website',?,?)",
      ref, student.id, course ? course.id : null, str(b.course_label, { max: 160 }) || (course && course.title) || "",
      num(b.term_number, { min: 0, max: 2, def: 1 }), str(b.plan, { max: 40 }), region,
      num(b.amount, { min: 0, max: 1e7, name: "amount" }), str(b.coupon, { max: 30 }), str(b.note, { max: 1000 }), ts);
    await audit(ctx, "enrolment.website", `${ref} ${mail}`);
    // Tell the team by email (if email is set up): the support email in settings, else every owner and admin.
    if (mailConfig(ctx.env).configured) {
      try {
        const s = await getSettings(ctx.db);
        const to = s.support_email ? [s.support_email] : (await all(ctx.db, "SELECT email FROM admins WHERE active=1 AND role IN ('owner','admin')")).map((a) => a.email);
        const cur = region === "in" ? "₹" : "AED ";
        const amt = num(b.amount, { min: 0, max: 1e7, def: 0 });
        const m = enrolAlertEmail({ academy: s.academy_name, ref, name, email: mail, phone, course: str(b.course_label, { max: 160 }) || (course && course.title) || "",
          amount: amt ? cur + Math.round(amt).toLocaleString(region === "in" ? "en-IN" : "en-US") : "", note: str(b.note, { max: 1000 }), adminUrl: `${new URL(ctx.req.url).origin}/admin/#enrolments` });
        for (const t of to.slice(0, 5)) await sendMail(ctx.env, { to: t, ...m });
      } catch (_) { /* the enrolment is saved; the alert is best effort */ }
    }
  }
  return json({ ok: true, ref });
});

// ================================================================ admin auth
route("GET", "/api/admin/setup-status", {}, async (ctx) => {
  const r = await one(ctx.db, "SELECT COUNT(*) AS n FROM admins");
  return json({
    needsSetup: r.n === 0,
    setupKeyConfigured: !!ctx.env.ADMIN_SETUP_KEY,
    encryptionConfigured: !!(ctx.env.ENCRYPTION_KEY && ctx.env.ENCRYPTION_KEY.length >= 16),
  });
});

route("POST", "/api/admin/setup", {}, async (ctx) => {
  const r = await one(ctx.db, "SELECT COUNT(*) AS n FROM admins");
  if (r.n > 0) throw new HttpError(409, "Setup is already done. Sign in instead.");
  if (!ctx.env.ADMIN_SETUP_KEY) throw new HttpError(503, "ADMIN_SETUP_KEY secret is not set in Cloudflare");
  await throttle(ctx, "setup|" + ctx.ip);
  if (!safeEqual(ctx.body.setupKey || "", ctx.env.ADMIN_SETUP_KEY)) {
    await failAttempt(ctx, "setup|" + ctx.ip);
    throw new HttpError(403, "Setup key is wrong");
  }
  const name = str(ctx.body.name, { required: true, max: 120, name: "name" });
  const mail = email(ctx.body.email);
  const ph = await hashPassword(password(ctx.body.password));
  const ts = now();
  const ins = await run(ctx.db, "INSERT INTO admins (name,email,role,pass_hash,created_at) VALUES (?,?,'owner',?,?)", name, mail, ph, ts);
  await ctx.db.batch(Object.entries(DEFAULT_SETTINGS).map(([k, v]) => ctx.db.prepare("INSERT OR IGNORE INTO settings (key,value) VALUES (?,?)").bind(k, v)));
  await seedCourses(ctx.db, ts);
  ctx.admin = { name, email: mail };
  await audit(ctx, "setup.owner_created", mail);
  const token = await newSession(ctx.db, "admin", ins.meta.last_row_id, ADMIN_TTL);
  return json({ ok: true }, 200, { "set-cookie": setCookie(ADMIN_COOKIE, token, ADMIN_TTL) });
});

route("POST", "/api/admin/login", {}, async (ctx) => {
  const mail = email(ctx.body.email);
  const key = `admin|${mail}|${ctx.ip}`;
  await throttle(ctx, key);
  const a = await one(ctx.db, "SELECT * FROM admins WHERE email=? AND active=1", mail);
  if (!a || !(await verifyPassword(ctx.body.password, a.pass_hash))) {
    await failAttempt(ctx, key);
    throw new HttpError(401, "Email or password is wrong");
  }
  await run(ctx.db, "UPDATE admins SET last_login=? WHERE id=?", now(), a.id);
  ctx.admin = a;
  await audit(ctx, "admin.login");
  const token = await newSession(ctx.db, "admin", a.id, ADMIN_TTL);
  return json({ ok: true }, 200, { "set-cookie": setCookie(ADMIN_COOKIE, token, ADMIN_TTL) });
});

route("POST", "/api/admin/otp/request", {}, (ctx) => otpRequest(ctx, "admin"));
route("POST", "/api/admin/otp/verify", {}, async (ctx) => {
  const mail = await otpVerify(ctx, "admin");
  const a = await one(ctx.db, "SELECT * FROM admins WHERE email=? AND active=1", mail);
  if (!a) throw new HttpError(403, "This account is not active");
  await run(ctx.db, "UPDATE admins SET last_login=? WHERE id=?", now(), a.id);
  ctx.admin = a;
  await audit(ctx, "admin.login_email_code");
  const token = await newSession(ctx.db, "admin", a.id, ADMIN_TTL);
  return json({ ok: true }, 200, { "set-cookie": setCookie(ADMIN_COOKIE, token, ADMIN_TTL) });
});

route("POST", "/api/admin/logout", {}, async (ctx) => {
  await endSession(ctx, ADMIN_COOKIE);
  return json({ ok: true }, 200, { "set-cookie": setCookie(ADMIN_COOKIE, "x", 0) });
});

route("GET", "/api/admin/me", ANY_STAFF, async (ctx) => json({ admin: ctx.admin }));

route("POST", "/api/admin/password", ANY_STAFF, async (ctx) => {
  const a = await one(ctx.db, "SELECT pass_hash FROM admins WHERE id=?", ctx.admin.id);
  if (!(await verifyPassword(ctx.body.current, a.pass_hash))) throw new HttpError(400, "Current password is wrong");
  await run(ctx.db, "UPDATE admins SET pass_hash=? WHERE id=?", await hashPassword(password(ctx.body.password)), ctx.admin.id);
  await audit(ctx, "admin.password_changed");
  return json({ ok: true });
});

// ================================================================ dashboard
route("GET", "/api/admin/dashboard", ANY_STAFF, async (ctx) => {
  const db = ctx.db;
  const counts = await one(db, `SELECT
    (SELECT COUNT(*) FROM students) AS students,
    (SELECT COUNT(*) FROM students WHERE status='pending') AS pending,
    (SELECT COUNT(*) FROM students WHERE status='active') AS active,
    (SELECT COUNT(*) FROM courses WHERE status='published') AS courses,
    (SELECT COUNT(*) FROM batches WHERE status IN ('planned','running')) AS batches,
    (SELECT COUNT(*) FROM enrolments WHERE status IN ('pending','confirmed')) AS open_enrolments,
    (SELECT COUNT(*) FROM ai_keys WHERE active=1) AS ai_keys,
    (SELECT COUNT(*) FROM tasks WHERE status IN ('posted','review')) AS tasks`);
  const money = await all(db, `SELECT e.region,
      SUM(e.amount_payable) AS payable,
      SUM(COALESCE((SELECT SUM(p.amount) FROM payments p WHERE p.enrolment_id=e.id),0)) AS paid
    FROM enrolments e WHERE e.status!='cancelled' GROUP BY e.region`);
  const recent = await all(db, `SELECT e.id,e.ref,e.created_at,e.status,e.amount_payable,e.region,s.name,s.phone,
      COALESCE(c.title,e.course_label) AS course FROM enrolments e JOIN students s ON s.id=e.student_id
      LEFT JOIN courses c ON c.id=e.course_id ORDER BY e.id DESC LIMIT 8`);
  return json({ counts, money, recent });
});

// ================================================================ settings
route("GET", "/api/admin/settings", ANY_STAFF, async (ctx) => json({ settings: await getSettings(ctx.db) }));
route("PUT", "/api/admin/settings", ADMIN_ONLY, async (ctx) => {
  const allowed = Object.keys(DEFAULT_SETTINGS);
  const stmts = [];
  for (const [k, v] of Object.entries(ctx.body)) {
    if (!allowed.includes(k)) continue;
    stmts.push(ctx.db.prepare("INSERT INTO settings (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(k, str(v, { max: 300, name: k })));
  }
  if (stmts.length) await ctx.db.batch(stmts);
  await audit(ctx, "settings.updated", Object.keys(ctx.body).join(", "));
  return json({ settings: await getSettings(ctx.db) });
});

// ================================================================ courses, terms, modules
function courseFields(b) {
  return {
    code: str(b.code, { required: true, max: 20, name: "code" }).toLowerCase().replace(/[^a-z0-9-]/g, ""),
    title: str(b.title, { required: true, max: 120, name: "title" }),
    audience: str(b.audience, { max: 120 }),
    summary: str(b.summary, { max: 1000 }),
    lab: str(b.lab, { max: 1000 }),
    status: oneOf(b.status, ["draft", "published", "archived"], "status", "draft"),
    sort: num(b.sort, { min: 0, max: 999 }),
  };
}
route("GET", "/api/admin/courses", ANY_STAFF, async (ctx) => {
  const courses = await all(ctx.db, `SELECT c.*,
      (SELECT COUNT(*) FROM modules m JOIN terms t ON t.id=m.term_id WHERE t.course_id=c.id) AS modules,
      (SELECT COUNT(*) FROM enrolments e WHERE e.course_id=c.id AND e.status!='cancelled') AS enrolments
    FROM courses c ORDER BY c.sort, c.id`);
  return json({ courses });
});
route("POST", "/api/admin/courses", ADMIN_ONLY, async (ctx) => {
  const f = courseFields(ctx.body);
  if (!f.code) throw new HttpError(400, "code must contain letters or numbers");
  const ts = now();
  const r = await run(ctx.db, "INSERT INTO courses (code,title,audience,summary,lab,status,sort,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?)",
    f.code, f.title, f.audience, f.summary, f.lab, f.status, f.sort, ts, ts);
  const id = r.meta.last_row_id;
  await ctx.db.batch([1, 2].map((n) => ctx.db.prepare("INSERT INTO terms (course_id,number,title,weeks) VALUES (?,?,?,6)")
    .bind(id, n, n === 1 ? "Term 1: Core job skills" : "Term 2: AI automation")));
  await audit(ctx, "course.created", f.title);
  return json({ id });
});
route("GET", "/api/admin/courses/:id", ANY_STAFF, async (ctx) => {
  const course = await one(ctx.db, "SELECT * FROM courses WHERE id=?", ctx.params.id);
  if (!course) throw new HttpError(404, "Course not found");
  const terms = await all(ctx.db, "SELECT * FROM terms WHERE course_id=? ORDER BY number", course.id);
  const modules = await all(ctx.db, "SELECT m.* FROM modules m JOIN terms t ON t.id=m.term_id WHERE t.course_id=? ORDER BY m.sort, m.id", course.id);
  for (const t of terms) t.modules = modules.filter((m) => m.term_id === t.id);
  return json({ course, terms, hasCurriculum: !!CURRICULA[course.code] });
});
route("POST", "/api/admin/courses/:id/curriculum", ADMIN_ONLY, async (ctx) => {
  const course = await one(ctx.db, "SELECT id,code,title FROM courses WHERE id=?", ctx.params.id);
  if (!course) throw new HttpError(404, "Course not found");
  const cur = CURRICULA[course.code];
  if (!cur) throw new HttpError(400, "There is no full curriculum for this course yet");
  const n = await loadCurriculum(ctx.db, course.id, cur, now());
  await audit(ctx, "course.curriculum_loaded", `${course.title}: ${n} modules`);
  return json({ ok: true, modules: n });
});
route("PUT", "/api/admin/courses/:id", ADMIN_ONLY, async (ctx) => {
  const f = courseFields(ctx.body);
  await run(ctx.db, "UPDATE courses SET code=?,title=?,audience=?,summary=?,lab=?,status=?,sort=?,updated_at=? WHERE id=?",
    f.code, f.title, f.audience, f.summary, f.lab, f.status, f.sort, now(), ctx.params.id);
  await audit(ctx, "course.updated", f.title);
  return json({ ok: true });
});
route("DELETE", "/api/admin/courses/:id", ADMIN_ONLY, async (ctx) => {
  const used = await one(ctx.db, "SELECT (SELECT COUNT(*) FROM enrolments WHERE course_id=?) + (SELECT COUNT(*) FROM batches WHERE course_id=?) AS n", ctx.params.id, ctx.params.id);
  if (used.n > 0) throw new HttpError(409, "This course has enrolments or batches. Archive it instead.");
  const c = await one(ctx.db, "SELECT title FROM courses WHERE id=?", ctx.params.id);
  await ctx.db.batch([
    ctx.db.prepare("DELETE FROM modules WHERE term_id IN (SELECT id FROM terms WHERE course_id=?)").bind(ctx.params.id),
    ctx.db.prepare("DELETE FROM terms WHERE course_id=?").bind(ctx.params.id),
    ctx.db.prepare("DELETE FROM courses WHERE id=?").bind(ctx.params.id),
  ]);
  await audit(ctx, "course.deleted", c && c.title);
  return json({ ok: true });
});
route("PUT", "/api/admin/terms/:id", ADMIN_ONLY, async (ctx) => {
  const b = ctx.body;
  await run(ctx.db, "UPDATE terms SET title=?,description=?,weeks=?,fee_in=?,fee_ae=?,tools=? WHERE id=?",
    str(b.title, { required: true, max: 120, name: "title" }), str(b.description, { max: 2000 }),
    num(b.weeks, { min: 0, max: 104, name: "weeks" }), num(b.fee_in, { min: 0, max: 1e7, name: "India fee" }),
    num(b.fee_ae, { min: 0, max: 1e7, name: "UAE fee" }), str(b.tools, { max: 1000 }), ctx.params.id);
  await audit(ctx, "term.updated", `term ${ctx.params.id}`);
  return json({ ok: true });
});
function moduleFields(b) {
  const video = str(b.video_url, { max: 500, name: "video URL" });
  if (video && !/^https:\/\//.test(video)) throw new HttpError(400, "video URL must start with https://");
  return {
    title: str(b.title, { required: true, max: 200, name: "title" }),
    kind: oneOf(b.kind, ["lesson", "lab", "task", "check", "project", "live"], "type", "lesson"),
    summary: str(b.summary, { max: 1000 }),
    content: str(b.content, { max: 50000, name: "content" }),
    video_url: video,
    tools: str(b.tools, { max: 500 }),
    minutes: num(b.minutes, { min: 0, max: 10000, name: "minutes" }),
    sort: num(b.sort, { min: 0, max: 9999 }),
    status: oneOf(b.status, ["draft", "published"], "status", "draft"),
    play: checkPlay(b.play),
  };
}
route("POST", "/api/admin/modules", ADMIN_ONLY, async (ctx) => {
  const term = await one(ctx.db, "SELECT id FROM terms WHERE id=?", num(ctx.body.term_id, { min: 1, name: "term" }));
  if (!term) throw new HttpError(404, "Term not found");
  const f = moduleFields(ctx.body);
  const r = await run(ctx.db, "INSERT INTO modules (term_id,title,kind,summary,content,video_url,tools,minutes,sort,status,play) VALUES (?,?,?,?,?,?,?,?,?,?,?)",
    term.id, f.title, f.kind, f.summary, f.content, f.video_url, f.tools, f.minutes, f.sort, f.status, f.play);
  await audit(ctx, "module.created", f.title);
  return json({ id: r.meta.last_row_id });
});
route("PUT", "/api/admin/modules/:id", ADMIN_ONLY, async (ctx) => {
  const f = moduleFields(ctx.body);
  await run(ctx.db, "UPDATE modules SET title=?,kind=?,summary=?,content=?,video_url=?,tools=?,minutes=?,sort=?,status=?,play=? WHERE id=?",
    f.title, f.kind, f.summary, f.content, f.video_url, f.tools, f.minutes, f.sort, f.status, f.play, ctx.params.id);
  await audit(ctx, "module.updated", f.title);
  return json({ ok: true });
});
route("DELETE", "/api/admin/modules/:id", ADMIN_ONLY, async (ctx) => {
  await run(ctx.db, "DELETE FROM modules WHERE id=?", ctx.params.id);
  await audit(ctx, "module.deleted", `module ${ctx.params.id}`);
  return json({ ok: true });
});

// ================================================================ batches
function batchFields(b) {
  return {
    course_id: num(b.course_id, { min: 1, name: "course" }),
    term_number: num(b.term_number, { min: 1, max: 2, name: "term", def: 1 }),
    name: str(b.name, { required: true, max: 120, name: "name" }),
    mode: oneOf(b.mode, ["live", "self"], "mode", "live"),
    start_date: date(b.start_date, "start date"),
    end_date: date(b.end_date, "end date"),
    capacity: num(b.capacity, { min: 1, max: 10000, name: "capacity", def: 30 }),
    coach_id: b.coach_id ? num(b.coach_id, { min: 1, name: "coach" }) : null,
    status: oneOf(b.status, ["planned", "running", "completed", "cancelled"], "status", "planned"),
    schedule: str(b.schedule, { max: 300 }),
  };
}
route("GET", "/api/admin/batches", ANY_STAFF, async (ctx) => {
  const batches = await all(ctx.db, `SELECT b.*, c.title AS course, a.name AS coach,
      (SELECT COUNT(*) FROM enrolments e WHERE e.batch_id=b.id AND e.status!='cancelled') AS enrolled
    FROM batches b JOIN courses c ON c.id=b.course_id LEFT JOIN admins a ON a.id=b.coach_id
    ORDER BY COALESCE(b.start_date,'9999') DESC, b.id DESC`);
  return json({ batches });
});
route("POST", "/api/admin/batches", ADMIN_ONLY, async (ctx) => {
  const f = batchFields(ctx.body);
  const r = await run(ctx.db, "INSERT INTO batches (course_id,term_number,name,mode,start_date,end_date,capacity,coach_id,status,schedule) VALUES (?,?,?,?,?,?,?,?,?,?)",
    f.course_id, f.term_number, f.name, f.mode, f.start_date, f.end_date, f.capacity, f.coach_id, f.status, f.schedule);
  await audit(ctx, "batch.created", f.name);
  return json({ id: r.meta.last_row_id });
});
route("PUT", "/api/admin/batches/:id", ADMIN_ONLY, async (ctx) => {
  const f = batchFields(ctx.body);
  await run(ctx.db, "UPDATE batches SET course_id=?,term_number=?,name=?,mode=?,start_date=?,end_date=?,capacity=?,coach_id=?,status=?,schedule=? WHERE id=?",
    f.course_id, f.term_number, f.name, f.mode, f.start_date, f.end_date, f.capacity, f.coach_id, f.status, f.schedule, ctx.params.id);
  await audit(ctx, "batch.updated", f.name);
  return json({ ok: true });
});
route("DELETE", "/api/admin/batches/:id", ADMIN_ONLY, async (ctx) => {
  const used = await one(ctx.db, "SELECT COUNT(*) AS n FROM enrolments WHERE batch_id=?", ctx.params.id);
  if (used.n > 0) throw new HttpError(409, "Students are assigned to this batch. Move them or cancel the batch instead.");
  await run(ctx.db, "DELETE FROM batches WHERE id=?", ctx.params.id);
  await audit(ctx, "batch.deleted", `batch ${ctx.params.id}`);
  return json({ ok: true });
});

// ================================================================ students
function studentFields(b) {
  return {
    name: str(b.name, { required: true, max: 120, name: "name" }),
    email: email(b.email),
    phone: str(b.phone, { max: 40 }),
    country: str(b.country, { max: 60 }),
    tax_id: str(b.tax_id, { max: 40 }),
    notes: str(b.notes, { max: 2000 }),
  };
}
route("GET", "/api/admin/students", ANY_STAFF, async (ctx) => {
  const status = ctx.url.searchParams.get("status") || "";
  const q = (ctx.url.searchParams.get("q") || "").trim();
  let sql = `SELECT s.id,s.name,s.email,s.phone,s.country,s.status,s.created_at,s.last_login,
      (SELECT COUNT(*) FROM enrolments e WHERE e.student_id=s.id AND e.status!='cancelled') AS enrolments
    FROM students s WHERE 1=1`;
  const args = [];
  if (status) { sql += " AND s.status=?"; args.push(oneOf(status, ["pending", "active", "suspended", "completed"], "status")); }
  if (q) { sql += " AND (s.name LIKE ? OR s.email LIKE ? OR s.phone LIKE ?)"; const like = `%${q.slice(0, 80)}%`; args.push(like, like, like); }
  sql += " ORDER BY s.id DESC LIMIT 500";
  return json({ students: await all(ctx.db, sql, ...args) });
});
route("POST", "/api/admin/students", ADMIN_ONLY, async (ctx) => {
  const f = studentFields(ctx.body);
  const r = await run(ctx.db, "INSERT INTO students (name,email,phone,country,tax_id,notes,status,created_at) VALUES (?,?,?,?,?,?,'pending',?)",
    f.name, f.email, f.phone, f.country, f.tax_id, f.notes, now());
  await audit(ctx, "student.created", f.email);
  return json({ id: r.meta.last_row_id });
});
route("GET", "/api/admin/students/:id", ANY_STAFF, async (ctx) => {
  const student = await one(ctx.db, "SELECT id,name,email,phone,country,tax_id,status,notes,created_at,approved_at,last_login, pass_hash IS NOT NULL AS has_password, profile_on, profile_hidden, profile_slug FROM students WHERE id=?", ctx.params.id);
  if (!student) throw new HttpError(404, "Student not found");
  const enrolments = await all(ctx.db, `SELECT e.*, COALESCE(c.title,e.course_label) AS course, b.name AS batch,
      COALESCE((SELECT SUM(amount) FROM payments p WHERE p.enrolment_id=e.id),0) AS paid
    FROM enrolments e LEFT JOIN courses c ON c.id=e.course_id LEFT JOIN batches b ON b.id=e.batch_id
    WHERE e.student_id=? ORDER BY e.id DESC`, student.id);
  const payments = await all(ctx.db, "SELECT p.*, e.ref FROM payments p JOIN enrolments e ON e.id=p.enrolment_id WHERE e.student_id=? ORDER BY p.paid_on DESC, p.id DESC", student.id);
  return json({ student, enrolments, payments });
});
route("PUT", "/api/admin/students/:id", ADMIN_ONLY, async (ctx) => {
  const f = studentFields(ctx.body);
  await run(ctx.db, "UPDATE students SET name=?,email=?,phone=?,country=?,tax_id=?,notes=? WHERE id=?", f.name, f.email, f.phone, f.country, f.tax_id, f.notes, ctx.params.id);
  await audit(ctx, "student.updated", f.email);
  return json({ ok: true });
});
// Approve / give portal access. Returns a one-time password to share with the student.
route("POST", "/api/admin/students/:id/access", ADMIN_ONLY, async (ctx) => {
  const s = await one(ctx.db, "SELECT id,email FROM students WHERE id=?", ctx.params.id);
  if (!s) throw new HttpError(404, "Student not found");
  const pw = ctx.body.password ? password(ctx.body.password) : randomPassword();
  await run(ctx.db, "UPDATE students SET status='active', pass_hash=?, approved_at=COALESCE(approved_at,?) WHERE id=?", await hashPassword(pw), now(), s.id);
  await run(ctx.db, "DELETE FROM sessions WHERE kind='student' AND user_id=?", s.id);
  await audit(ctx, "student.access_granted", s.email);
  return json({ ok: true, password: pw, email: s.email, link: await newLoginLink(ctx, s.id) });
});
route("POST", "/api/admin/students/:id/link", ADMIN_ONLY, async (ctx) => {
  const s = await one(ctx.db, "SELECT id,email,status,pass_hash FROM students WHERE id=?", ctx.params.id);
  if (!s) throw new HttpError(404, "Student not found");
  if (s.status !== "active") throw new HttpError(400, "Give portal access first; the student's login is not active");
  await audit(ctx, "student.login_link", s.email);
  return json({ ok: true, email: s.email, link: await newLoginLink(ctx, s.id), days: LINK_DAYS });
});
route("POST", "/api/admin/students/:id/status", ADMIN_ONLY, async (ctx) => {
  const st = oneOf(ctx.body.status, ["pending", "active", "suspended", "completed"], "status");
  const s = await one(ctx.db, "SELECT email,pass_hash FROM students WHERE id=?", ctx.params.id);
  if (!s) throw new HttpError(404, "Student not found");
  if (st === "active" && !s.pass_hash) throw new HttpError(400, "Use 'Give portal access' first, to set a password");
  await run(ctx.db, "UPDATE students SET status=? WHERE id=?", st, ctx.params.id);
  if (st !== "active") await run(ctx.db, "DELETE FROM sessions WHERE kind='student' AND user_id=?", ctx.params.id);
  await audit(ctx, "student.status", `${s.email} → ${st}`);
  return json({ ok: true });
});

// ================================================================ enrolments & payments
route("GET", "/api/admin/enrolments", ANY_STAFF, async (ctx) => {
  const status = ctx.url.searchParams.get("status") || "";
  let sql = `SELECT e.*, s.name, s.email, s.phone, COALESCE(c.title,e.course_label) AS course, b.name AS batch,
      COALESCE((SELECT SUM(amount) FROM payments p WHERE p.enrolment_id=e.id),0) AS paid
    FROM enrolments e JOIN students s ON s.id=e.student_id LEFT JOIN courses c ON c.id=e.course_id LEFT JOIN batches b ON b.id=e.batch_id`;
  const args = [];
  if (status) { sql += " WHERE e.status=?"; args.push(oneOf(status, ["pending", "confirmed", "completed", "cancelled"], "status")); }
  sql += " ORDER BY e.id DESC LIMIT 500";
  return json({ enrolments: await all(ctx.db, sql, ...args) });
});
function enrolFields(b) {
  return {
    course_id: b.course_id ? num(b.course_id, { min: 1, name: "course" }) : null,
    term_number: num(b.term_number, { min: 0, max: 2, name: "term", def: 1 }),
    plan: str(b.plan, { max: 40 }),
    batch_id: b.batch_id ? num(b.batch_id, { min: 1, name: "batch" }) : null,
    region: oneOf(b.region, ["in", "ae"], "region", "in"),
    amount_payable: num(b.amount_payable, { min: 0, max: 1e7, name: "amount" }),
    status: oneOf(b.status, ["pending", "confirmed", "completed", "cancelled"], "status", "pending"),
    note: str(b.note, { max: 1000 }),
    full_access: b.full_access === true || b.full_access === 1 || b.full_access === "1" ? 1 : 0,
  };
}
route("POST", "/api/admin/enrolments", ADMIN_ONLY, async (ctx) => {
  const sid = num(ctx.body.student_id, { min: 1, name: "student" });
  if (!sid || !(await one(ctx.db, "SELECT id FROM students WHERE id=? AND status='active'", sid))) throw new HttpError(400, "Choose an active student");
  if (!(await one(ctx.db, "SELECT id FROM students WHERE id=?", sid))) throw new HttpError(404, "Student not found");
  const f = enrolFields(ctx.body);
  const ref = genRef();
  await run(ctx.db, "INSERT INTO enrolments (ref,student_id,course_id,term_number,plan,batch_id,region,amount_payable,status,source,note,created_at,full_access) VALUES (?,?,?,?,?,?,?,?,?,'admin',?,?,?)",
    ref, sid, f.course_id, f.term_number, f.plan, f.batch_id, f.region, f.amount_payable, f.status, f.note, now(), f.full_access);
  await audit(ctx, "enrolment.created", ref);
  return json({ ref });
});
route("PUT", "/api/admin/enrolments/:id", ADMIN_ONLY, async (ctx) => {
  const f = enrolFields(ctx.body);
  await run(ctx.db, "UPDATE enrolments SET course_id=?,term_number=?,plan=?,batch_id=?,region=?,amount_payable=?,status=?,note=?,full_access=? WHERE id=?",
    f.course_id, f.term_number, f.plan, f.batch_id, f.region, f.amount_payable, f.status, f.note, f.full_access, ctx.params.id);
  await audit(ctx, "enrolment.updated", `enrolment ${ctx.params.id} ${f.status}${f.full_access ? ", full access" : ""}`);
  return json({ ok: true });
});
route("POST", "/api/admin/payments", ADMIN_ONLY, async (ctx) => {
  const b = ctx.body;
  const e = await one(ctx.db, "SELECT id,ref FROM enrolments WHERE id=?", num(b.enrolment_id, { min: 1, name: "enrolment" }));
  if (!e) throw new HttpError(404, "Enrolment not found");
  const amount = num(b.amount, { min: 0.01, max: 1e7, name: "amount" });
  await run(ctx.db, "INSERT INTO payments (enrolment_id,amount,method,paid_on,reference,note,recorded_by,created_at) VALUES (?,?,?,?,?,?,?,?)",
    e.id, amount, oneOf(b.method, ["upi", "bank", "cash", "card", "cheque", "other"], "method", "upi"),
    date(b.paid_on, "payment date") || now().slice(0, 10), str(b.reference, { max: 120 }), str(b.note, { max: 500 }), ctx.admin.id, now());
  await audit(ctx, "payment.recorded", `${e.ref} ${amount}`);
  return json({ ok: true });
});
route("DELETE", "/api/admin/payments/:id", ADMIN_ONLY, async (ctx) => {
  const p = await one(ctx.db, "SELECT p.amount, e.ref FROM payments p JOIN enrolments e ON e.id=p.enrolment_id WHERE p.id=?", ctx.params.id);
  if (!p) throw new HttpError(404, "Payment not found");
  await run(ctx.db, "DELETE FROM payments WHERE id=?", ctx.params.id);
  await audit(ctx, "payment.deleted", `${p.ref} ${p.amount}`);
  return json({ ok: true });
});

// ================================================================ AI keys and models
route("GET", "/api/admin/ai", ADMIN_ONLY, async (ctx) => {
  const keys = await all(ctx.db, "SELECT k.id,k.provider,k.label,k.last4,k.active,k.created_at,k.last_tested,k.last_status,a.name AS created_by FROM ai_keys k LEFT JOIN admins a ON a.id=k.created_by ORDER BY k.id DESC");
  const s = await getSettings(ctx.db);
  const settings = Object.fromEntries(Object.entries(s).filter(([k]) => k.startsWith("ai_")));
  return json({ keys, settings, usage: await monthUsage(ctx.db), encryptionConfigured: !!(ctx.env.ENCRYPTION_KEY && ctx.env.ENCRYPTION_KEY.length >= 16) });
});
route("POST", "/api/admin/ai/keys", ADMIN_ONLY, async (ctx) => {
  const provider = oneOf(ctx.body.provider, PROVIDERS, "provider");
  const key = str(ctx.body.key, { required: true, max: 400, name: "API key" });
  if (/\s/.test(key) || key.length < 20) throw new HttpError(400, "That does not look like an API key");
  const keyEnc = await encrypt(ctx.env.ENCRYPTION_KEY, key);
  const r = await run(ctx.db, "INSERT INTO ai_keys (provider,label,key_enc,last4,active,created_by,created_at) VALUES (?,?,?,?,1,?,?)",
    provider, str(ctx.body.label, { max: 80 }), keyEnc, key.slice(-4), ctx.admin.id, now());
  // Only one active key per provider.
  await run(ctx.db, "UPDATE ai_keys SET active=0 WHERE provider=? AND id!=?", provider, r.meta.last_row_id);
  await audit(ctx, "ai.key_added", `${provider} …${key.slice(-4)}`);
  return json({ id: r.meta.last_row_id });
});
route("POST", "/api/admin/ai/keys/:id/activate", ADMIN_ONLY, async (ctx) => {
  const k = await one(ctx.db, "SELECT provider,last4 FROM ai_keys WHERE id=?", ctx.params.id);
  if (!k) throw new HttpError(404, "Key not found");
  await run(ctx.db, "UPDATE ai_keys SET active=(id=?) WHERE provider=?", ctx.params.id, k.provider);
  await audit(ctx, "ai.key_activated", `${k.provider} …${k.last4}`);
  return json({ ok: true });
});
route("DELETE", "/api/admin/ai/keys/:id", ADMIN_ONLY, async (ctx) => {
  const k = await one(ctx.db, "SELECT provider,last4 FROM ai_keys WHERE id=?", ctx.params.id);
  if (!k) throw new HttpError(404, "Key not found");
  await run(ctx.db, "DELETE FROM ai_keys WHERE id=?", ctx.params.id);
  await audit(ctx, "ai.key_deleted", `${k.provider} …${k.last4}`);
  return json({ ok: true });
});
// Checks a stored key by listing the provider's models (no tokens are spent).
route("POST", "/api/admin/ai/keys/:id/test", ADMIN_ONLY, async (ctx) => {
  const k = await one(ctx.db, "SELECT * FROM ai_keys WHERE id=?", ctx.params.id);
  if (!k) throw new HttpError(404, "Key not found");
  const key = await decrypt(ctx.env.ENCRYPTION_KEY, k.key_enc);
  let res;
  try {
    if (k.provider === "anthropic") {
      res = await fetch("https://api.anthropic.com/v1/models?limit=20", { headers: { "x-api-key": key, "anthropic-version": "2026-10-21" } });
    } else if (k.provider === "openai") {
      res = await fetch("https://api.openai.com/v1/models", { headers: { authorization: `Bearer ${key}` } });
    } else {
      res = await fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=20", { headers: { "x-goog-api-key": key } });
    }
  } catch (e) {
    res = null;
  }
  let status, models = [];
  if (!res) status = "Could not reach the provider";
  else if (res.ok) {
    const data = await res.json().catch(() => ({}));
    models = (data.data || data.models || []).map((m) => m.id || m.name).filter(Boolean).slice(0, 20);
    status = "OK";
  } else status = res.status === 401 || res.status === 403 ? "Key rejected by provider" : `Provider error ${res.status}`;
  await run(ctx.db, "UPDATE ai_keys SET last_tested=?, last_status=? WHERE id=?", now(), status, k.id);
  await audit(ctx, "ai.key_tested", `${k.provider} …${k.last4}: ${status}`);
  return json({ status, models });
});
route("PUT", "/api/admin/ai/settings", ADMIN_ONLY, async (ctx) => {
  const b = ctx.body;
  const model = (v, n) => {
    v = str(v, { max: 80, name: n });
    if (v && !/^[a-zA-Z0-9._:\/-]+$/.test(v)) throw new HttpError(400, `${n} has invalid characters`);
    return v;
  };
  const vals = {
    ai_model_mentor: model(b.ai_model_mentor, "Mentor model"),
    ai_model_grader: model(b.ai_model_grader, "Grader model"),
    ai_model_roleplay: model(b.ai_model_roleplay, "Role-play model"),
    ai_monthly_budget_usd: String(num(b.ai_monthly_budget_usd, { min: 0, max: 1e6, name: "budget" })),
    ai_mentor_enabled: b.ai_mentor_enabled ? "1" : "0",
  };
  await ctx.db.batch(Object.entries(vals).map(([k, v]) =>
    ctx.db.prepare("INSERT INTO settings (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(k, v)));
  await audit(ctx, "ai.settings_updated");
  return json({ ok: true });
});

// ================================================================ staff accounts
route("GET", "/api/admin/admins", ADMIN_ONLY, async (ctx) => {
  return json({ admins: await all(ctx.db, "SELECT id,name,email,role,active,created_at,last_login FROM admins ORDER BY id") });
});
route("POST", "/api/admin/admins", OWNER, async (ctx) => {
  const name = str(ctx.body.name, { required: true, max: 120, name: "name" });
  const mail = email(ctx.body.email);
  const role = oneOf(ctx.body.role, ROLES, "role", "admin");
  const pw = ctx.body.password ? password(ctx.body.password) : randomPassword();
  await run(ctx.db, "INSERT INTO admins (name,email,role,pass_hash,created_at) VALUES (?,?,?,?,?)", name, mail, role, await hashPassword(pw), now());
  await audit(ctx, "staff.created", `${mail} (${role})`);
  return json({ ok: true, password: pw });
});
route("PUT", "/api/admin/admins/:id", OWNER, async (ctx) => {
  const role = oneOf(ctx.body.role, ROLES, "role");
  const active = ctx.body.active ? 1 : 0;
  if (ctx.params.id === ctx.admin.id && (role !== "owner" || !active)) throw new HttpError(400, "You cannot remove your own owner access");
  await run(ctx.db, "UPDATE admins SET role=?, active=? WHERE id=?", role, active, ctx.params.id);
  if (!active) await run(ctx.db, "DELETE FROM sessions WHERE kind='admin' AND user_id=?", ctx.params.id);
  await audit(ctx, "staff.updated", `admin ${ctx.params.id}: ${role}, ${active ? "active" : "disabled"}`);
  return json({ ok: true });
});
route("POST", "/api/admin/admins/:id/reset-password", OWNER, async (ctx) => {
  const pw = randomPassword();
  await run(ctx.db, "UPDATE admins SET pass_hash=? WHERE id=?", await hashPassword(pw), ctx.params.id);
  await run(ctx.db, "DELETE FROM sessions WHERE kind='admin' AND user_id=?", ctx.params.id);
  await audit(ctx, "staff.password_reset", `admin ${ctx.params.id}`);
  return json({ ok: true, password: pw });
});

route("GET", "/api/admin/mail", ANY_STAFF, async (ctx) => json(mailConfig(ctx.env)));
route("POST", "/api/admin/mail/test", ADMIN_ONLY, async (ctx) => {
  await throttle(ctx, `mailtest|${ctx.admin.id}`, 5);
  await failAttempt(ctx, `mailtest|${ctx.admin.id}`);
  const s = await getSettings(ctx.db);
  const id = await sendMail(ctx.env, { to: ctx.admin.email, ...testEmail({ academy: s.academy_name }) });
  await audit(ctx, "mail.test_sent", ctx.admin.email);
  return json({ ok: true, id, to: ctx.admin.email });
});

route("GET", "/api/admin/audit", ADMIN_ONLY, async (ctx) => {
  return json({ entries: await all(ctx.db, "SELECT * FROM audit ORDER BY id DESC LIMIT 300") });
});

// ================================================================ student portal
route("POST", "/api/student/login", {}, async (ctx) => {
  const id = str(ctx.body.email, { required: true, max: 200, name: "email or WhatsApp number" }).toLowerCase().replace(/\s/g, "");
  const key = `student|${id}|${ctx.ip}`;
  const codes = mailConfig(ctx.env).configured;
  await throttle(ctx, key, 10, `Too many wrong tries. ${codes ? "Use \"Get a login code\", or ask" : "Ask"} us on WhatsApp for a one-tap login link, or try again in 15 minutes.`);
  const s = await findStudent(ctx.db, ctx.body.email);
  const raw = typeof ctx.body.password === "string" ? ctx.body.password : "";
  const ok = s && s.pass_hash && ((await verifyPassword(raw, s.pass_hash)) || (raw.trim() !== raw && (await verifyPassword(raw.trim(), s.pass_hash))));
  if (!ok) {
    await failAttempt(ctx, key);
    throw new HttpError(401, `That email/number or password doesn't match. Check for typos${codes ? ", or use \"Get a login code\"" : ", or ask us on WhatsApp for a login link"}.`);
  }
  await clearAttempts(ctx, key);
  if (s.status !== "active") throw new HttpError(403, s.status === "pending" ? "Your access is not active yet. Our team will confirm on WhatsApp." : "Your access is not active. Please contact the academy.");
  await run(ctx.db, "UPDATE students SET last_login=? WHERE id=?", now(), s.id);
  const token = await newSession(ctx.db, "student", s.id, STUDENT_TTL);
  return json({ ok: true }, 200, { "set-cookie": setCookie(STUDENT_COOKIE, token, STUDENT_TTL) });
});
route("POST", "/api/student/otp/request", {}, (ctx) => otpRequest(ctx, "student"));
route("POST", "/api/student/otp/verify", {}, async (ctx) => {
  const mail = await otpVerify(ctx, "student");
  const s = await one(ctx.db, "SELECT id FROM students WHERE email=? AND status='active'", mail);
  if (!s) throw new HttpError(403, "Your access is not active. Please contact the academy.");
  await run(ctx.db, "UPDATE students SET last_login=? WHERE id=?", now(), s.id);
  const token = await newSession(ctx.db, "student", s.id, STUDENT_TTL);
  return json({ ok: true }, 200, { "set-cookie": setCookie(STUDENT_COOKIE, token, STUDENT_TTL) });
});
// Self sign-up: name, email, WhatsApp number and a password the student picks. The login works at once;
// courses still open only when an enrolment is confirmed (pending ones show the preview).
// Someone who enrolled on the website (account without a password) can claim it with the same email and number.
route("POST", "/api/student/signup", {}, async (ctx) => {
  const b = ctx.body;
  await throttle(ctx, `signup|${ctx.ip}`, 6, "Too many sign-ups from this connection. Try again in 15 minutes.");
  const name = str(b.name, { required: true, max: 120, name: "name" });
  const mail = email(b.email);
  const phone = str(b.phone, { required: true, max: 40, name: "WhatsApp number" });
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 8) throw new HttpError(400, "Enter your WhatsApp number with the country code, e.g. +91 98470 12345");
  const pw = typeof b.password === "string" ? b.password.trim() : "";
  if (pw.length < 6) throw new HttpError(400, "Choose a password of at least 6 characters");
  if (pw.length > 200) throw new HttpError(400, "password is too long");
  await failAttempt(ctx, `signup|${ctx.ip}`);
  const other = await findStudent(ctx.db, phone).catch(() => null);
  if (other && other.email.toLowerCase() !== mail) throw new HttpError(409, "This WhatsApp number is already on another account. Sign in with it, or message us on WhatsApp.");
  let st = await one(ctx.db, "SELECT * FROM students WHERE email=?", mail);
  if (st) {
    if (st.pass_hash) throw new HttpError(409, "You already have an account. Sign in instead (use \"Forgot password\" if you need to).");
    if (st.status === "suspended" || st.status === "completed") throw new HttpError(403, "Your access is not active. Please contact the academy.");
    if (st.phone && !samePhone(st.phone, phone)) throw new HttpError(409, "Use the same WhatsApp number you enrolled with, or message us on WhatsApp.");
    await run(ctx.db, "UPDATE students SET pass_hash=?, status='active', phone=COALESCE(NULLIF(phone,''),?) WHERE id=?", await hashPassword(pw), phone, st.id);
    await audit(ctx, "student.signup_claimed", mail);
  } else {
    const country = digits.startsWith("971") || digits.startsWith("00971") ? "UAE" : "India";
    const r = await run(ctx.db, "INSERT INTO students (name,email,phone,country,status,pass_hash,created_at) VALUES (?,?,?,?,'active',?,?)",
      name, mail, phone, country, await hashPassword(pw), now());
    st = { id: r.meta.last_row_id };
    await audit(ctx, "student.signup", mail);
  }
  await run(ctx.db, "UPDATE students SET last_login=? WHERE id=?", now(), st.id);
  const t = await newSession(ctx.db, "student", st.id, STUDENT_TTL);
  return json({ ok: true }, 200, { "set-cookie": setCookie(STUDENT_COOKIE, t, STUDENT_TTL) });
});

// One-tap login link (sent by the team on WhatsApp). Single use, valid for LINK_DAYS days.
// The token sits after "#" in the link, so link previews never send it to the server.
route("POST", "/api/student/link", {}, async (ctx) => {
  await throttle(ctx, `link|${ctx.ip}`, 10);
  const token = str(ctx.body.token, { required: true, max: 100, name: "token" });
  const h = await sha256(token);
  const row = await one(ctx.db, "SELECT * FROM login_links WHERE token_hash=?", h);
  if (!row || row.expires_at < now()) {
    await failAttempt(ctx, `link|${ctx.ip}`);
    throw new HttpError(400, "This login link has expired or was already used. Sign in below, or ask us on WhatsApp for a new link.");
  }
  await run(ctx.db, "DELETE FROM login_links WHERE token_hash=?", h);
  const s = await one(ctx.db, "SELECT id,status FROM students WHERE id=?", row.student_id);
  if (!s || s.status !== "active") throw new HttpError(403, "Your access is not active. Please contact the academy.");
  await run(ctx.db, "UPDATE students SET last_login=? WHERE id=?", now(), s.id);
  const t = await newSession(ctx.db, "student", s.id, STUDENT_TTL);
  return json({ ok: true }, 200, { "set-cookie": setCookie(STUDENT_COOKIE, t, STUDENT_TTL) });
});
route("POST", "/api/student/logout", {}, async (ctx) => {
  await endSession(ctx, STUDENT_COOKIE);
  return json({ ok: true }, 200, { "set-cookie": setCookie(STUDENT_COOKIE, "x", 0) });
});
route("GET", "/api/student/me", { student: true }, async (ctx) => {
  // Confirmed enrolments open their term(s); "full access" (set by an admin) opens every module of the course,
  // whatever the status. Pending ones (fee not yet confirmed) show the course intro,
  // the full curriculum and the lessons; live class links, AI labs, AI checks and projects stay locked.
  const enrolments = await all(ctx.db, `SELECT e.id,e.ref,e.course_id,e.term_number,e.plan,e.region,e.amount_payable,e.status,e.full_access,
      COALESCE(c.title,e.course_label) AS course, c.code AS course_code, c.summary AS course_summary, c.lab AS course_lab, c.audience,
      b.name AS batch, b.start_date, b.schedule,
      COALESCE((SELECT SUM(amount) FROM payments p WHERE p.enrolment_id=e.id),0) AS paid
    FROM enrolments e LEFT JOIN courses c ON c.id=e.course_id LEFT JOIN batches b ON b.id=e.batch_id
    WHERE e.student_id=? AND e.status IN ('confirmed','completed','pending') ORDER BY (e.status='pending'), e.id`, ctx.student.id);
  for (const e of enrolments) {
    e.full_access = !!e.full_access;
    e.locked = e.status === "pending" && !e.full_access;
    e.office = publicOffice(e.course_code);
    if (!e.course_id) { e.terms = []; continue; }
    const terms = await all(ctx.db, "SELECT id,number,title,description,weeks,tools FROM terms WHERE course_id=? AND (?=1 OR ?=0 OR number=?) ORDER BY number",
      e.course_id, e.locked || e.full_access ? 1 : 0, e.term_number, e.term_number);
    for (const t of terms) {
      t.modules = await all(ctx.db, `SELECT id,title,kind,summary,
          CASE WHEN kind IN ('lab','task','check') OR (?=1 AND kind='project') THEN '' ELSE content END AS content,
          CASE WHEN ?=1 THEN NULL ELSE video_url END AS video_url, tools, minutes, CASE WHEN kind='lesson' THEN play END AS play
        FROM modules WHERE term_id=? AND status='published' ORDER BY sort,id`, e.locked ? 1 : 0, e.locked ? 1 : 0, t.id);
    }
    const done = new Set((await all(ctx.db, "SELECT module_key FROM progress WHERE student_id=? AND course_id=?", ctx.student.id, e.course_id)).map((r) => r.module_key));
    const scores = new Map((await all(ctx.db, "SELECT module_key,score FROM progress WHERE student_id=? AND course_id=?", ctx.student.id, e.course_id)).map((r) => [r.module_key, r.score]));
    for (const t of terms) for (const m of t.modules) {
      m.done = done.has(m.title);
      m.score = scores.has(m.title) ? scores.get(m.title) : null;
      try { m.play = m.play ? JSON.parse(m.play) : null; } catch { m.play = null; }
    }
    e.terms = terms;
    e.cards = await all(ctx.db, "SELECT card_key AS k,lesson_key AS l,box,due,right_n AS r,wrong_n AS w,blind FROM card_state WHERE student_id=? AND course_id=?", ctx.student.id, e.course_id);
    e.reflections = await all(ctx.db, "SELECT week_key,learned,confused,apply,at FROM reflections WHERE student_id=? AND course_id=? ORDER BY at", ctx.student.id, e.course_id);
    const state = new Map((await all(ctx.db, "SELECT k,v FROM story_state WHERE student_id=? AND course_id=?", ctx.student.id, e.course_id)).map((r) => [r.k, r.v]));
    e.story = storyView(storyFor(e.course_code), state);
  }
  let catalog = [];
  if (!enrolments.length) {
    catalog = await all(ctx.db, "SELECT code,title,audience,summary FROM courses WHERE status='published' ORDER BY sort,id");
  }
  const s = await getSettings(ctx.db);
  const aiLabs = s.ai_mentor_enabled === "1";
  const me = await one(ctx.db, "SELECT leaderboard,about FROM students WHERE id=?", ctx.student.id);
  let about = {};
  try { about = JSON.parse((me && me.about) || "{}") || {}; } catch {}
  return json({ student: { ...ctx.student, leaderboard: !!(me && me.leaderboard), about }, enrolments, catalog, academy: { name: s.academy_name, whatsapp: s.whatsapp }, aiLabs,
    aiTutor: aiLabs && enrolments.some((e) => e.course_id && !e.locked), masteryGate: s.mastery_gate === "1", chapterDrops: s.chapter_drops === "1",
    festival: festivalOf(s, today()), today: today(), stats: await studentStats(ctx.db, ctx.student.id) });
});
// ---------------------------------------------------------------- progress, XP and streaks
const XP = { lesson: 10, live: 20, lab: 30, task: 30, check: 15, project: 100 };
// Study days roll over at 19:00 UTC: about midnight in the UAE and India.
const today = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
// Returns the XP actually added: a running festival event multiplies it.
async function addActivity(db, sid, xp = 0, practice = 0) {
  if (xp > 0) {
    const f = festivalOf(await getSettings(db), today());
    if (f) xp = Math.round(xp * f.x);
  }
  await run(db, `INSERT INTO activity (student_id,day,xp,practice) VALUES (?,?,?,?)
    ON CONFLICT(student_id,day) DO UPDATE SET xp=xp+excluded.xp, practice=MAX(practice,excluded.practice)`, sid, today(), xp, practice);
  return xp;
}
async function studentStats(db, sid) {
  const days = await all(db, "SELECT day,xp,practice FROM activity WHERE student_id=? ORDER BY day DESC LIMIT 400", sid);
  const total = await one(db, "SELECT COALESCE(SUM(xp),0) AS xp FROM activity WHERE student_id=?", sid);
  const set = new Set(days.map((d) => d.day));
  const iso = (x) => x.toISOString().slice(0, 10);
  const weekOf = (x) => { const y = new Date(x); y.setUTCDate(y.getUTCDate() - ((y.getUTCDay() + 6) % 7)); return iso(y); }; // Monday
  const d = new Date(today() + "T00:00:00Z");
  if (!set.has(today())) d.setUTCDate(d.getUTCDate() - 1); // a streak stays alive until the end of today
  // A streak freeze: one missed day a week (Monday to Sunday) doesn't break the streak.
  let streak = 0;
  const frozen = new Set();
  for (let guard = 0; guard < 800; guard++) {
    if (set.has(iso(d))) { streak++; d.setUTCDate(d.getUTCDate() - 1); continue; }
    const prev = new Date(d); prev.setUTCDate(prev.getUTCDate() - 1);
    if (streak > 0 && !frozen.has(weekOf(d)) && set.has(iso(prev))) { frozen.add(weekOf(d)); d.setUTCDate(d.getUTCDate() - 1); continue; }
    break;
  }
  let best = 0, run = 0, prevDay = null;
  for (const x of [...days].reverse()) { run = prevDay && Date.parse(x.day) - Date.parse(prevDay) === 864e5 ? run + 1 : 1; best = Math.max(best, run); prevDay = x.day; }
  const t = days.find((x) => x.day === today());
  const weekXp = days.filter((x) => x.day > iso(new Date(Date.parse(today()) - 7 * 864e5))).reduce((a, x) => a + x.xp, 0);
  const first = await one(db, "SELECT MIN(day) AS day FROM activity WHERE student_id=?", sid);
  return { xp: total.xp, weekXp, since: (first && first.day) || today(), best: Math.max(best, streak), streak, activeToday: !!t, practiceToday: !!(t && t.practice), freezeLeft: !frozen.has(weekOf(new Date(today() + "T00:00:00Z"))) };
}
// The module, its course, and whether this student has it fully open (confirmed term or full access) or only previews it.
async function studentModule(ctx, id) {
  const m = await one(ctx.db, `SELECT m.id,m.title,m.kind,m.summary,m.content,m.tools,t.number AS term_number,t.title AS term,c.id AS course_id,c.title AS course,c.code AS course_code
    FROM modules m JOIN terms t ON t.id=m.term_id JOIN courses c ON c.id=t.course_id WHERE m.id=? AND m.status='published'`, id);
  if (!m) throw new HttpError(404, "Module not found");
  const open = await one(ctx.db, `SELECT id FROM enrolments WHERE student_id=? AND course_id=? AND (
      (status IN ('confirmed','completed') AND (term_number=0 OR term_number=?)) OR (full_access=1 AND status!='cancelled'))`,
    ctx.student.id, m.course_id, m.term_number);
  const preview = open ? null : await one(ctx.db, "SELECT id FROM enrolments WHERE student_id=? AND course_id=? AND status='pending'", ctx.student.id, m.course_id);
  if (!open && !preview) throw new HttpError(403, "This module is not part of your enrolment");
  return { m, open: !!open };
}
route("POST", "/api/student/progress/:id", { student: true }, async (ctx) => {
  const { m, open } = await studentModule(ctx, ctx.params.id);
  if (!open && m.kind !== "lesson") throw new HttpError(403, "This unlocks when your enrolment is confirmed");
  const score = num(ctx.body.score, { min: 0, max: 20, name: "score" });
  const r = await run(ctx.db, "INSERT OR IGNORE INTO progress (student_id,course_id,module_key,score,done_at) VALUES (?,?,?,?,?)",
    ctx.student.id, m.course_id, m.title, score, now());
  let gained = r.meta.changes ? (XP[m.kind] || 10) + (m.kind === "lesson" ? 2 * Math.min(score, 6) : 0) : 0;
  // Variable reward: sometimes a surprise bonus for finishing something new.
  const bonus = r.meta.changes && Math.random() < 1 / 6 ? 5 + Math.floor(Math.random() * 11) : 0;
  gained += bonus;
  if (!r.meta.changes) await run(ctx.db, "UPDATE progress SET score=MAX(COALESCE(score,0),?) WHERE student_id=? AND course_id=? AND module_key=?", score, ctx.student.id, m.course_id, m.title);
  gained = await addActivity(ctx.db, ctx.student.id, gained);
  return json({ ok: true, gained, bonus, stats: await studentStats(ctx.db, ctx.student.id) });
});
// Daily 5-minute practice: XP once a day.
route("POST", "/api/student/practice", { student: true }, async (ctx) => {
  const score = num(ctx.body.score, { min: 0, max: 10, name: "score" });
  const st = await studentStats(ctx.db, ctx.student.id);
  const gained = await addActivity(ctx.db, ctx.student.id, st.practiceToday ? 0 : 5 + 2 * score, 1);
  return json({ ok: true, gained, stats: await studentStats(ctx.db, ctx.student.id) });
});
// Ask Aii: a tutor chat about the module the student is on (or the course), for students with an open enrolment.
route("POST", "/api/student/tutor", { student: true }, async (ctx) => {
  let m;
  if (ctx.body.module_id) {
    const r = await studentModule(ctx, num(ctx.body.module_id, { min: 1, name: "module" }));
    if (!r.open) throw new HttpError(403, "Ask Aii unlocks when your enrolment is confirmed.");
    m = r.m;
  } else {
    const c = await one(ctx.db, `SELECT c.id AS course_id, c.title AS course, c.code AS course_code, c.summary FROM enrolments e JOIN courses c ON c.id=e.course_id
      WHERE e.student_id=? AND (e.status IN ('confirmed','completed') OR (e.full_access=1 AND e.status!='cancelled')) ORDER BY e.id LIMIT 1`, ctx.student.id);
    if (!c) throw new HttpError(403, "Ask Aii unlocks when your enrolment is confirmed.");
    m = { ...c, title: c.course, kind: "course", term: "", content: "" };
  }
  m.profile = await learnerProfile(ctx.db, ctx.student.id, m.course_id);
  // "Make it about me": the learner's own job, city and business, so examples fit their life.
  const ab = await one(ctx.db, "SELECT about FROM students WHERE id=?", ctx.student.id);
  try {
    const a = JSON.parse((ab && ab.about) || "{}") || {};
    const line = [a.role && `works as / wants to be: ${a.role}`, a.city && `lives in: ${a.city}`, a.business && `business or employer type: ${a.business}`, a.goal && `goal: ${a.goal}`].filter(Boolean).join("; ");
    if (line) m.profile = [m.profile, `About the learner (use for examples): ${line}`].filter(Boolean).join("\n");
  } catch {}
  m.office = officeFor(m.course_code);
  const reply = await aiLabReply(ctx, m, ctx.body.messages, "tutor");
  await addActivity(ctx.db, ctx.student.id);
  return json(reply);
});
// ---------------------------------------------------------------- coach dashboard: learning analytics
route("GET", "/api/admin/learning", ANY_STAFF, async (ctx) => {
  const courses = await all(ctx.db, "SELECT id,title FROM courses ORDER BY sort,id");
  const courseId = Number(ctx.url.searchParams.get("course")) || (courses[0] && courses[0].id);
  const batchId = Number(ctx.url.searchParams.get("batch")) || null;
  if (!courseId) return json({ courses, batches: [], students: [], hardest: [], lessons: [], reflections: [] });
  const batches = await all(ctx.db, "SELECT id,name FROM batches WHERE course_id=? ORDER BY id DESC", courseId);
  const lessonMods = await all(ctx.db, `SELECT m.title, m.play FROM modules m JOIN terms t ON t.id=m.term_id WHERE t.course_id=? AND m.status='published' AND m.kind='lesson' ORDER BY t.number, m.sort`, courseId);
  let totalCards = 0;
  for (const m of lessonMods) { try { totalCards += playCards(JSON.parse(m.play || "null")).length; } catch {} }
  const studs = await all(ctx.db, `SELECT DISTINCT s.id, s.name, s.email, s.phone, e.status, b.name AS batch FROM enrolments e JOIN students s ON s.id=e.student_id LEFT JOIN batches b ON b.id=e.batch_id
    WHERE e.course_id=? AND e.status!='cancelled' AND (? IS NULL OR e.batch_id=?) ORDER BY s.name`, courseId, batchId, batchId);
  const ids = studs.map((x) => x.id);
  const inList = ids.length ? ids.join(",") : "0"; // integers from the database
  const progress = await all(ctx.db, `SELECT p.student_id, p.module_key, p.score FROM progress p WHERE p.course_id=? AND p.student_id IN (${inList})`, courseId);
  const cards = await all(ctx.db, `SELECT student_id, card_key, lesson_key, box, right_n, wrong_n, blind FROM card_state WHERE course_id=? AND student_id IN (${inList})`, courseId);
  const lastDay = await all(ctx.db, `SELECT student_id, MAX(day) AS day FROM activity WHERE student_id IN (${inList}) GROUP BY student_id`);
  const lessonSet = new Set(lessonMods.map((m) => m.title));
  const day = today();
  const students = [];
  for (const st of studs) {
    const pr = progress.filter((x) => x.student_id === st.id && lessonSet.has(x.module_key));
    const cs = cards.filter((x) => x.student_id === st.id);
    const stats = await studentStats(ctx.db, st.id);
    const last = (lastDay.find((x) => x.student_id === st.id) || {}).day || null;
    const daysAway = last ? Math.round((Date.parse(day) - Date.parse(last)) / 864e5) : null;
    const avgScore = pr.length ? Math.round((pr.reduce((a, x) => a + (x.score || 0), 0) / pr.length / 6) * 100) : null;
    const mastery = totalCards ? Math.round((cs.reduce((a, x) => a + Math.min(x.box - 1, 2) / 2, 0) / totalCards) * 100) : 0;
    const byLesson = {};
    for (const c of cs) { const b = (byLesson[c.lesson_key] ||= { n: 0, box: 0, blind: 0 }); b.n++; b.box += c.box; b.blind += c.blind; }
    const weak = Object.entries(byLesson).filter(([, v]) => v.box / v.n < 1.8 || v.blind).map(([k]) => k.replace(/^(Week \d+|Intro) · /, ""));
    const flags = [];
    if (daysAway === null) flags.push("Not started");
    else if (daysAway >= 3) flags.push(`Away ${daysAway} days`);
    if (avgScore !== null && avgScore < 50 && pr.length >= 2) flags.push("Low game scores");
    const blind = cs.reduce((a, x) => a + x.blind, 0);
    if (blind >= 3) flags.push(`${blind} blind spots`);
    students.push({ id: st.id, name: st.name, phone: st.phone, status: st.status, batch: st.batch, xp: stats.xp, streak: stats.streak, last, daysAway,
      lessons: pr.length, totalLessons: lessonMods.length, avgScore, mastery, blind, weak: weak.slice(0, 5), flags });
  }
  const agg = {};
  for (const c of cards) { const a = (agg[c.card_key] ||= { card: c.card_key, lesson: c.lesson_key, right: 0, wrong: 0, students: 0, blind: 0 }); a.right += c.right_n; a.wrong += c.wrong_n; a.students++; a.blind += c.blind; }
  const hardest = Object.values(agg).filter((a) => a.right + a.wrong >= 3).map((a) => ({ ...a, wrongRate: Math.round((a.wrong / (a.right + a.wrong)) * 100) }))
    .sort((a, b) => b.wrongRate - a.wrongRate || b.wrong - a.wrong).slice(0, 15);
  const lessons = lessonMods.map((m) => {
    const pr = progress.filter((x) => x.module_key === m.title);
    return { title: m.title, done: pr.length, avgScore: pr.length ? Math.round((pr.reduce((a, x) => a + (x.score || 0), 0) / pr.length / 6) * 100) : null };
  });
  const reflections = await all(ctx.db, `SELECT r.week_key, r.learned, r.confused, r.apply, r.at, s.name FROM reflections r JOIN students s ON s.id=r.student_id
    WHERE r.course_id=? AND r.student_id IN (${inList}) ORDER BY r.at DESC LIMIT 30`, courseId);
  return json({ courses, batches, courseId, batchId, students, hardest, lessons, reflections, totalCards });
});

// ---------------------------------------------------------------- spaced repetition (Leitner boxes)
// Every game question is a card. Right moves it up a box (reviewed later), wrong sends it back to box 1 (tomorrow).
// A right answer marked "guess" stays where it is. Wrong but "sure" is a blind spot, reviewed first.
const BOX_DAYS = [0, 1, 3, 7, 14, 30];
const addDays = (day, n) => new Date(Date.parse(day + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);
route("POST", "/api/student/answers", { student: true }, async (ctx) => {
  const list = Array.isArray(ctx.body.answers) ? ctx.body.answers.slice(0, 40) : [];
  if (!list.length) throw new HttpError(400, "No answers");
  const mods = new Map();
  const stmts = [];
  const day = today();
  for (const a of list) {
    const id = num(a.module_id, { min: 1, name: "module" });
    if (!mods.has(id)) {
      const { m } = await studentModule(ctx, id);
      const row = await one(ctx.db, "SELECT play FROM modules WHERE id=?", id);
      let keys = [];
      try { keys = playCards(JSON.parse(row.play || "null")); } catch {}
      mods.set(id, { m, keys: new Set(keys) });
    }
    const { m, keys } = mods.get(id);
    const key = String(a.key || "").slice(0, 300);
    if (!keys.has(key)) continue; // only the lesson's own questions
    const right = a.correct === true, conf = ["sure", "unsure", "guess"].includes(a.conf) ? a.conf : null;
    const old = await one(ctx.db, "SELECT box,blind FROM card_state WHERE student_id=? AND course_id=? AND card_key=?", ctx.student.id, m.course_id, key);
    const box = !right ? 1 : conf === "guess" ? Math.max(1, old ? old.box : 1) : Math.min(5, (old ? old.box : 1) + 1);
    const blind = !right && conf === "sure" ? 1 : right ? 0 : old ? old.blind : 0;
    stmts.push(ctx.db.prepare(`INSERT INTO card_state (student_id,course_id,card_key,lesson_key,box,due,right_n,wrong_n,conf,blind,last_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)
      ON CONFLICT(student_id,course_id,card_key) DO UPDATE SET lesson_key=excluded.lesson_key, box=excluded.box, due=excluded.due,
        right_n=right_n+excluded.right_n, wrong_n=wrong_n+excluded.wrong_n, conf=excluded.conf, blind=excluded.blind, last_at=excluded.last_at`)
      .bind(ctx.student.id, m.course_id, key, m.title, box, addDays(day, BOX_DAYS[box]), right ? 1 : 0, right ? 0 : 1, conf, blind, now()));
  }
  if (stmts.length) await ctx.db.batch(stmts);
  await addActivity(ctx.db, ctx.student.id);
  return json({ ok: true, saved: stmts.length });
});
// Strong and weak lessons from the review cards, for the AI labs and tutor.
async function learnerProfile(db, sid, courseId) {
  const rows = await all(db, `SELECT lesson_key, AVG(box) AS box, SUM(wrong_n) AS w, SUM(right_n) AS r, SUM(blind) AS blind
    FROM card_state WHERE student_id=? AND course_id=? GROUP BY lesson_key`, sid, courseId);
  if (!rows.length) return "";
  const name = (k) => k.replace(/^(Week \d+|Intro) · /, "");
  const weak = rows.filter((x) => x.box < 1.8 || x.blind > 0).map((x) => name(x.lesson_key) + (x.blind ? " (confidently wrong at times)" : ""));
  const strong = rows.filter((x) => x.box >= 3 && !x.blind).map((x) => name(x.lesson_key));
  return [weak.length ? `Weak: ${weak.slice(0, 8).join("; ")}` : "", strong.length ? `Strong: ${strong.slice(0, 8).join("; ")}` : ""].filter(Boolean).join("\n");
}

// ---------------------------------------------------------------- weekly reflection, leaderboard, settings
route("POST", "/api/student/reflection", { student: true }, async (ctx) => {
  const courseId = num(ctx.body.course_id, { min: 1, name: "course" });
  const e = await one(ctx.db, "SELECT id FROM enrolments WHERE student_id=? AND course_id=? AND status!='cancelled'", ctx.student.id, courseId);
  if (!e) throw new HttpError(403, "Not your course");
  const week = str(ctx.body.week_key, { required: true, max: 40, name: "week" });
  const f = { learned: str(ctx.body.learned, { max: 1000 }), confused: str(ctx.body.confused, { max: 1000 }), apply: str(ctx.body.apply, { max: 1000 }) };
  if (!f.learned && !f.confused && !f.apply) throw new HttpError(400, "Write at least one line");
  const r = await run(ctx.db, "INSERT OR IGNORE INTO reflections (student_id,course_id,week_key,learned,confused,apply,at) VALUES (?,?,?,?,?,?,?)",
    ctx.student.id, courseId, week, f.learned, f.confused, f.apply, now());
  if (!r.meta.changes) await run(ctx.db, "UPDATE reflections SET learned=?,confused=?,apply=?,at=? WHERE student_id=? AND course_id=? AND week_key=?",
    f.learned, f.confused, f.apply, now(), ctx.student.id, courseId, week);
  const gained = await addActivity(ctx.db, ctx.student.id, r.meta.changes ? 10 : 0);
  return json({ ok: true, gained, stats: await studentStats(ctx.db, ctx.student.id) });
});
route("POST", "/api/student/settings", { student: true }, async (ctx) => {
  if ("leaderboard" in ctx.body) await run(ctx.db, "UPDATE students SET leaderboard=? WHERE id=?", ctx.body.leaderboard ? 1 : 0, ctx.student.id);
  if (ctx.body.about && typeof ctx.body.about === "object") {
    const a = ctx.body.about;
    const about = { role: str(a.role, { max: 80, name: "role" }), city: str(a.city, { max: 60, name: "city" }), business: str(a.business, { max: 100, name: "business" }), goal: str(a.goal, { max: 120, name: "goal" }) };
    await run(ctx.db, "UPDATE students SET about=? WHERE id=?", JSON.stringify(about), ctx.student.id);
  }
  return json({ ok: true });
});
// This week's XP among classmates who opted in: the same batch, or the same course when there is no batch.
route("GET", "/api/student/leaderboard", { student: true }, async (ctx) => {
  const e = await one(ctx.db, "SELECT course_id,batch_id FROM enrolments WHERE student_id=? AND status IN ('confirmed','completed','pending') AND course_id IS NOT NULL ORDER BY (status='pending'), id LIMIT 1", ctx.student.id);
  if (!e) return json({ rows: [], scope: "" });
  const since = addDays(today(), -6);
  const rows = await all(ctx.db, `SELECT s.id, s.name, COALESCE((SELECT SUM(xp) FROM activity a WHERE a.student_id=s.id AND a.day>=?),0) AS xp
    FROM students s WHERE s.leaderboard=1 AND s.id IN (SELECT student_id FROM enrolments WHERE status!='cancelled' AND course_id=? AND (? IS NULL OR batch_id=?))
    ORDER BY xp DESC, s.name LIMIT 50`, since, e.course_id, e.batch_id, e.batch_id);
  const short = (n) => { const p = String(n).trim().split(/\s+/); return p[0] + (p.length > 1 ? ` ${p[p.length - 1][0].toUpperCase()}.` : ""); };
  return json({ scope: e.batch_id ? "batch" : "course", rows: rows.slice(0, 10).map((r, i) => ({ rank: i + 1, name: short(r.name), xp: r.xp, me: r.id === ctx.student.id })),
    myRank: rows.findIndex((r) => r.id === ctx.student.id) + 1 || null });
});

// ---------------------------------------------------------------- the story layer: cases, decisions, missions, the AI junior, paid tasks
async function storyCourse(ctx, courseId) {
  const e = await one(ctx.db, `SELECT e.course_id, e.batch_id, c.code FROM enrolments e JOIN courses c ON c.id=e.course_id
    WHERE e.student_id=? AND e.course_id=? AND e.status IN ('confirmed','completed','pending') ORDER BY (e.status='pending'), e.id LIMIT 1`, ctx.student.id, courseId);
  if (!e) throw new HttpError(403, "Not your course");
  const story = storyFor(e.code);
  if (!story) throw new HttpError(404, "This course has no story yet");
  return { e, story };
}
// A chapter's case, decision, mission, intern question and paid task open once the week's lessons are done.
async function weekLessonsDone(ctx, courseId, week) {
  const r = await one(ctx.db, `SELECT COUNT(*) AS n, SUM(CASE WHEN p.module_key IS NULL THEN 0 ELSE 1 END) AS d
    FROM modules m JOIN terms t ON t.id=m.term_id LEFT JOIN progress p ON p.student_id=? AND p.course_id=t.course_id AND p.module_key=m.title
    WHERE t.course_id=? AND m.status='published' AND m.kind='lesson' AND m.title LIKE ?`, ctx.student.id, courseId, `Week ${week} · %`);
  return r && r.n > 0 && r.d >= r.n;
}
const getState = async (ctx, courseId, k) => { const r = await one(ctx.db, "SELECT v FROM story_state WHERE student_id=? AND course_id=? AND k=?", ctx.student.id, courseId, k); return r ? r.v : null; };
const setState = (ctx, courseId, k, v) => run(ctx.db, `INSERT INTO story_state (student_id,course_id,k,v,at) VALUES (?,?,?,?,?)
  ON CONFLICT(student_id,course_id,k) DO UPDATE SET v=excluded.v, at=excluded.at`, ctx.student.id, courseId, k, v, now());

route("POST", "/api/student/story", { student: true }, async (ctx) => {
  const courseId = num(ctx.body.course_id, { min: 1, name: "course" });
  const { e, story } = await storyCourse(ctx, courseId);
  const kind = oneOf(ctx.body.kind, ["case", "decision", "mission", "teach", "gig"], "kind");
  let gained = 0, out = {};
  if (kind === "decision") {
    const d = story.decisions.find((x) => x.id === ctx.body.id);
    if (!d) throw new HttpError(404, "Decision not found");
    if (!(await weekLessonsDone(ctx, courseId, d.week))) throw new HttpError(403, `Finish week ${d.week}'s lessons first`);
    const choice = num(ctx.body.choice, { min: 0, max: d.options.length - 1, name: "choice" });
    let chose = await getState(ctx, courseId, `dec:${d.id}`);
    if (chose == null) { await setState(ctx, courseId, `dec:${d.id}`, String(choice)); chose = String(choice); gained = STORY_XP.decision; }
    const o = d.options[+chose];
    // How the batch (or course) split: the "duel" view.
    const rows = await all(ctx.db, `SELECT v, COUNT(*) AS n FROM story_state WHERE course_id=? AND k=?
      AND student_id IN (SELECT student_id FROM enrolments WHERE course_id=? AND status!='cancelled' AND (? IS NULL OR batch_id=?)) GROUP BY v`,
      courseId, `dec:${d.id}`, courseId, e.batch_id, e.batch_id);
    const total = rows.reduce((a, r) => a + r.n, 0);
    out = { chose: +chose, result: o.result, effect: o.effect, split: d.options.map((_, i) => { const r = rows.find((x) => +x.v === i); return total ? Math.round(((r ? r.n : 0) / total) * 100) : 0; }), voters: total };
  } else {
    const week = num(ctx.body.week, { min: 1, max: 52, name: "week" });
    const w = story.weeks.find((x) => x.week === week);
    if (!w) throw new HttpError(404, "Chapter not found");
    if (!(await weekLessonsDone(ctx, courseId, week))) throw new HttpError(403, `Finish week ${week}'s lessons first`);
    if (kind === "case") {
      if ((await getState(ctx, courseId, `case:${week}`)) === "1") return json({ ok: true, correct: true, answer: w.case.answer, reveal: w.case.reveal, gained: 0 });
      const pick = num(ctx.body.answer, { min: 0, max: w.case.options.length - 1, name: "answer" });
      const tries = +((await getState(ctx, courseId, `casetry:${week}`)) || 0) + 1;
      await setState(ctx, courseId, `casetry:${week}`, String(tries));
      const correct = pick === w.case.answer;
      if (correct) { await setState(ctx, courseId, `case:${week}`, "1"); gained = tries === 1 ? STORY_XP.case : STORY_XP.caseLate; }
      out = { correct, tries, answer: correct ? w.case.answer : null, reveal: correct ? w.case.reveal : null };
    } else if (kind === "teach") {
      if ((await getState(ctx, courseId, `teach:${week}`)) === "1") return json({ ok: true, correct: true, answer: w.teach.answer, thanks: w.teach.thanks, gained: 0 });
      const pick = num(ctx.body.answer, { min: 0, max: w.teach.options.length - 1, name: "answer" });
      const correct = pick === w.teach.answer;
      if (correct) { await setState(ctx, courseId, `teach:${week}`, "1"); gained = STORY_XP.teach; }
      out = { correct, answer: correct ? w.teach.answer : null, thanks: correct ? w.teach.thanks : null };
    } else if (kind === "mission") {
      const note = str(ctx.body.note, { required: true, max: 600, name: "note" });
      if (note.length < 5) throw new HttpError(400, "Write a line about what you did");
      if ((await getState(ctx, courseId, `mis:${week}`)) == null) gained = STORY_XP.mission;
      await setState(ctx, courseId, `mis:${week}`, note);
      out = { note };
    } else {
      if ((await getState(ctx, courseId, `gig:${week}`)) == null) { await setState(ctx, courseId, `gig:${week}`, "1"); gained = STORY_XP.gig; }
    }
  }
  gained = await addActivity(ctx.db, ctx.student.id, gained);
  return json({ ok: true, ...out, gained, stats: await studentStats(ctx.db, ctx.student.id) });
});

// The mistake museum: the questions this course's students miss most (anonymous counts).
route("GET", "/api/student/museum", { student: true }, async (ctx) => {
  const courseId = num(ctx.url.searchParams.get("course"), { min: 1, name: "course" });
  await storyCourse(ctx, courseId);
  const rows = await all(ctx.db, `SELECT card_key AS k, lesson_key AS l, SUM(wrong_n) AS misses, COUNT(DISTINCT student_id) AS people,
      MAX(CASE WHEN student_id=? AND wrong_n>0 THEN 1 ELSE 0 END) AS mine
    FROM card_state WHERE course_id=? AND wrong_n>0 GROUP BY card_key, lesson_key ORDER BY misses DESC, people DESC LIMIT 6`, ctx.student.id, courseId);
  return json({ rows: rows.map((r) => ({ ...r, mine: !!r.mine })) });
});

// Squads of four: everyone in the batch (or course) is in one. Names show only for students on the leaderboard.
route("GET", "/api/student/squad", { student: true }, async (ctx) => {
  const e = await one(ctx.db, "SELECT course_id,batch_id FROM enrolments WHERE student_id=? AND status IN ('confirmed','completed','pending') AND course_id IS NOT NULL ORDER BY (status='pending'), id LIMIT 1", ctx.student.id);
  if (!e) return json({ squad: null });
  const since = addDays(today(), -6);
  const people = await all(ctx.db, `SELECT s.id, s.name, s.leaderboard, COALESCE((SELECT SUM(xp) FROM activity a WHERE a.student_id=s.id AND a.day>=?),0) AS xp
    FROM students s WHERE s.id IN (SELECT student_id FROM enrolments WHERE status!='cancelled' AND course_id=? AND (? IS NULL OR batch_id=?)) ORDER BY s.id`,
    since, e.course_id, e.batch_id, e.batch_id);
  const byId = new Map(people.map((p) => [p.id, p]));
  const short = (n) => { const p = String(n).trim().split(/\s+/); return p[0] + (p.length > 1 ? ` ${p[p.length - 1][0].toUpperCase()}.` : ""); };
  const squads = squadsOf(people.map((p) => p.id)).map((g) => ({ ...g, xp: g.members.reduce((a, id) => a + byId.get(id).xp, 0) }));
  const ranked = [...squads].sort((a, b) => b.xp - a.xp);
  const mine = squads.find((g) => g.members.includes(ctx.student.id));
  if (!mine) return json({ squad: null });
  return json({
    squad: { name: mine.name, xp: mine.xp, rank: ranked.indexOf(mine) + 1, of: squads.length,
      members: mine.members.map((id) => { const p = byId.get(id); return { name: id === ctx.student.id ? "You" : p.leaderboard ? short(p.name) : "Squadmate", xp: p.xp, me: id === ctx.student.id }; }) },
    top: ranked.slice(0, 5).map((g) => ({ name: g.name, xp: g.xp, mine: g === mine })),
  });
});

// The home page's top three: all-time points of students who switched the leaderboard on. First name and initial only.
route("GET", "/api/public/top", {}, async (ctx) => {
  const rows = await all(ctx.db, `SELECT s.name, SUM(a.xp) AS xp,
      (SELECT COALESCE(c.title, e.course_label) FROM enrolments e LEFT JOIN courses c ON c.id=e.course_id WHERE e.student_id=s.id AND e.status!='cancelled' ORDER BY e.id LIMIT 1) AS course
    FROM students s JOIN activity a ON a.student_id=s.id WHERE s.leaderboard=1 AND s.status='active' GROUP BY s.id HAVING SUM(a.xp) > 0 ORDER BY xp DESC, s.id LIMIT 3`);
  const short = (n) => { const p = String(n).trim().split(/\s+/); return p[0] + (p.length > 1 ? ` ${p[p.length - 1][0].toUpperCase()}.` : ""); };
  const s = await getSettings(ctx.db);
  return json({ top: rows.map((r, i) => ({ rank: i + 1, name: short(r.name), course: r.course || "", xp: r.xp })), festival: festivalOf(s, today()) }, 200, { "cache-control": "public, max-age=300" });
});

// ================================================================ Verified work history and portfolio: a student's public profile
// Off by default. A student switches it on from their Profile tab and gets a link to share; a second switch (on by
// default) lists them on /candidates/ and lets search engines find the page. The page keeps two kinds of content
// apart: what the academy verified (paid tasks a coach checked and a business accepted, course progress, course work
// finished in the portal) and the student's own portfolio (their words, photos and links). No contact details:
// employers ask the academy.
const parseJSON = (v, d) => { try { return v ? JSON.parse(v) : d; } catch { return d; } };
const PROFILE_VISIBLE = "s.profile_on=1 AND s.profile_hidden=0 AND s.status IN ('active','completed') AND s.profile_slug IS NOT NULL";
const PROFILE_LISTED = PROFILE_VISIBLE + " AND s.profile_index=1";
const AVAILABILITY = ["Full-time", "Part-time", "Freelance", "Internship", "Remote"];
const PORTFOLIO_KINDS = ["Project", "Course work", "Freelance", "Job", "Volunteer", "Other"];
const MAX_PORTFOLIO = 12, MAX_IMAGE = 450 * 1024;
const nameSlug = (n) => String(n || "").toLowerCase().normalize("NFKD").replace(/[^\x00-\x7f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
const profilePath = (name, slug) => `/candidates/${[nameSlug(name), slug].filter(Boolean).join("-")}`;

async function trainingOf(db, sid) {
  const rows = await all(db, `SELECT c.id, c.code, c.title, m.title AS lesson, (p.module_key IS NOT NULL) AS done,
      (SELECT MAX(e.status='completed') FROM enrolments e WHERE e.student_id=? AND e.course_id=c.id) AS completed
    FROM courses c JOIN terms t ON t.course_id=c.id JOIN modules m ON m.term_id=t.id
    LEFT JOIN progress p ON p.student_id=? AND p.course_id=c.id AND p.module_key=m.title
    WHERE c.id IN (SELECT course_id FROM enrolments WHERE student_id=? AND status!='cancelled') AND m.status='published' AND m.kind='lesson'
    ORDER BY c.sort, c.id, t.number, m.sort, m.id`, sid, sid, sid);
  const courses = new Map();
  for (const r of rows) {
    const c = courses.get(r.id) || { code: r.code, course: r.title, completed: !!r.completed, lessons: 0, lessonsDone: 0, weeks: new Map() };
    c.lessons++; if (r.done) c.lessonsDone++;
    const w = /^Week (\d+) ·/.exec(r.lesson);
    if (w) { const k = +w[1]; const x = c.weeks.get(k) || { n: 0, d: 0 }; x.n++; if (r.done) x.d++; c.weeks.set(k, x); }
    courses.set(r.id, c);
  }
  return [...courses.values()].map((c) => {
    const done = [...c.weeks].filter(([, x]) => x.d >= x.n).map(([k]) => k);
    return { course: c.course, completed: c.completed, lessons: c.lessons, lessonsDone: c.lessonsDone, weeks: c.weeks.size, weeksDone: done.length,
      skills: TASK_TEMPLATES.filter((t) => t.course === c.code && done.includes(t.week)).map((t) => ({ icon: t.icon, title: t.title })) };
  }).filter((c) => c.lessonsDone > 0);
}
async function workOf(db, sid) {
  const rows = await all(db, `SELECT t.id, t.template, t.rating, t.review, t.done_at, b.city FROM tasks t JOIN businesses b ON b.id=t.business_id
    WHERE t.student_id=? AND t.status='done' ORDER BY t.done_at DESC, t.id DESC`, sid);
  return rows.map((t) => { const tpl = TEMPLATE.get(t.template) || {};
    return { ref: "AT-" + String(t.id).padStart(5, "0"), icon: tpl.icon || "📌", title: tpl.title || "Paid task", skill: tpl.course ? `${COURSE_NAMES[tpl.course]} · week ${tpl.week}` : "",
      city: t.city || "", done: (t.done_at || "").slice(0, 10), rating: t.rating || null, review: t.review || "" }; });
}
// Portfolio items. "verified" means the item is a piece of course work the portal recorded as finished.
async function portfolioOf(db, sid) {
  const rows = await all(db, `SELECT pi.id, pi.kind, pi.title, pi.body, pi.tools, pi.link, pi.image_type IS NOT NULL AS has_image, pi.updated_at, c.title AS course,
      (pi.module_key IS NOT NULL AND EXISTS (SELECT 1 FROM progress p WHERE p.student_id=pi.student_id AND p.course_id=pi.course_id AND p.module_key=pi.module_key)) AS verified
    FROM portfolio_items pi LEFT JOIN courses c ON c.id=pi.course_id WHERE pi.student_id=? ORDER BY pi.sort, pi.id`, sid);
  return rows.map((r) => ({ id: r.id, kind: r.kind, title: r.title, body: r.body || "", tools: r.tools ? r.tools.split(",").map((x) => x.trim()).filter(Boolean) : [],
    link: r.link || "", image: r.has_image ? `/api/public/portfolio-image/${r.id}?v=${encodeURIComponent(r.updated_at || "")}` : "", verified: !!r.verified, course: r.verified ? r.course || "" : "" }));
}
async function profileOf(db, s) {
  const p = parseJSON(s.profile, {});
  const [work, training, portfolio] = await Promise.all([workOf(db, s.id), trainingOf(db, s.id), portfolioOf(db, s.id)]);
  const rated = work.filter((w) => w.rating);
  return { slug: s.profile_slug, path: s.profile_slug ? profilePath(s.name, s.profile_slug) : "", name: s.name, headline: p.headline || "", city: p.city || "",
    about: p.about || "", availability: p.availability || [], languages: p.languages || "", tools: p.tools || [], link: p.link || "", since: (s.created_at || "").slice(0, 10),
    rating: rated.length ? Math.round((rated.reduce((a, w) => a + w.rating, 0) / rated.length) * 10) / 10 : null, ratings: rated.length, work, training, portfolio };
}
const profileCard = (p) => ({ slug: p.slug, path: p.path, name: p.name, headline: p.headline, city: p.city, tasks: p.work.length, rating: p.rating, ratings: p.ratings,
  courses: p.training.map((c) => c.course), weeksDone: p.training.reduce((a, c) => a + c.weeksDone, 0), skills: p.training.reduce((a, c) => a + c.skills.length, 0),
  portfolio: p.portfolio.length, availability: p.availability, latest: p.work[0] ? { icon: p.work[0].icon, title: p.work[0].title } : null });
const httpsLink = (v, name) => { const s = str(v, { max: 300, name }); if (s && !/^https?:\/\/[^\s<>"]+\.[^\s<>"]+$/i.test(s)) throw new HttpError(400, `${name[0].toUpperCase() + name.slice(1)} must be a web address starting with https://`); return s; };
const toolList = (v) => (Array.isArray(v) ? v : String(v || "").split(",")).map((x) => String(x).trim().slice(0, 40)).filter(Boolean).slice(0, 15);

route("GET", "/api/student/profile", { student: true }, async (ctx) => {
  const s = await one(ctx.db, "SELECT id,name,created_at,profile_on,profile_index,profile_hidden,profile_slug,profile,about FROM students WHERE id=?", ctx.student.id);
  const p = parseJSON(s.profile, {});
  if (!p.city) p.city = parseJSON(s.about, {}).city || "";
  const view = await profileOf(ctx.db, { ...s, profile: JSON.stringify(p) });
  return json({ on: !!s.profile_on, index: s.profile_on ? !!s.profile_index : true, hidden: !!s.profile_hidden, slug: s.profile_slug || "", path: view.path,
    headline: view.headline, city: view.city, about: view.about, availability: view.availability, languages: view.languages, tools: view.tools, link: view.link,
    availabilityOptions: AVAILABILITY, view });
});
route("POST", "/api/student/profile", { student: true }, async (ctx) => {
  const b = ctx.body, on = !!b.on, index = b.index === undefined ? true : !!b.index;
  const p = { headline: str(b.headline, { max: 140, name: "headline" }), city: str(b.city, { max: 60, name: "city" }), about: str(b.about, { max: 800, name: "about you" }),
    availability: (Array.isArray(b.availability) ? b.availability : []).filter((x) => AVAILABILITY.includes(x)), languages: str(b.languages, { max: 100, name: "languages" }),
    tools: toolList(b.tools), link: httpsLink(b.link, "link") };
  const s = await one(ctx.db, "SELECT profile_slug FROM students WHERE id=?", ctx.student.id);
  let slug = s && s.profile_slug;
  if (on && !slug) slug = randomToken(5);
  await run(ctx.db, "UPDATE students SET profile_on=?, profile_index=?, profile=?, profile_slug=? WHERE id=?", on ? 1 : 0, index ? 1 : 0, JSON.stringify(p), slug || null, ctx.student.id);
  return json({ ok: true, on, index, slug: slug || "", path: slug ? profilePath(ctx.student.name, slug) : "" });
});

// ---------------------------------------------------------------- portfolio
// Course work the student finished that isn't in their portfolio yet: one tap adds it, marked as verified.
async function portfolioSuggestions(db, sid) {
  return all(db, `SELECT c.id AS course_id, c.title AS course, m.title AS module_key, m.kind, m.summary FROM progress p
      JOIN courses c ON c.id=p.course_id JOIN terms t ON t.course_id=c.id JOIN modules m ON m.term_id=t.id AND m.title=p.module_key
    WHERE p.student_id=? AND m.kind IN ('lab','task','project') AND NOT EXISTS (SELECT 1 FROM portfolio_items pi WHERE pi.student_id=p.student_id AND pi.course_id=p.course_id AND pi.module_key=p.module_key)
    ORDER BY p.done_at DESC LIMIT 20`, sid);
}
function portfolioFields(b) {
  const f = { kind: PORTFOLIO_KINDS.includes(b.kind) ? b.kind : "Project", title: str(b.title, { required: true, max: 100, name: "title" }),
    body: str(b.body, { max: 1200, name: "description" }), tools: toolList(b.tools).join(", "), link: httpsLink(b.link, "link") };
  let image;
  if (typeof b.image === "string" && b.image) {
    const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(b.image);
    if (!m) throw new HttpError(400, "The picture must be a JPEG, PNG or WebP image");
    if (Math.floor((m[2].length * 3) / 4) > MAX_IMAGE) throw new HttpError(413, "The picture is too large. Try a smaller one.");
    image = { type: m[1], data: m[2] };
  } else if (b.removeImage) image = null;
  return { f, image };
}
async function ownItem(ctx) {
  const it = await one(ctx.db, "SELECT * FROM portfolio_items WHERE id=? AND student_id=?", ctx.params.id, ctx.student.id);
  if (!it) throw new HttpError(404, "Portfolio item not found");
  return it;
}
const portfolioReply = async (ctx) => json({ ok: true, items: await portfolioOf(ctx.db, ctx.student.id), suggestions: await portfolioSuggestions(ctx.db, ctx.student.id) });
route("GET", "/api/student/portfolio", { student: true }, async (ctx) => {
  const s = await getSettings(ctx.db);
  return json({ items: await portfolioOf(ctx.db, ctx.student.id), suggestions: await portfolioSuggestions(ctx.db, ctx.student.id), kinds: PORTFOLIO_KINDS, max: MAX_PORTFOLIO, ai: s.ai_mentor_enabled === "1" });
});
route("POST", "/api/student/portfolio", { student: true }, async (ctx) => {
  const n = await one(ctx.db, "SELECT COUNT(*) AS n, COALESCE(MAX(sort),0) AS top FROM portfolio_items WHERE student_id=?", ctx.student.id);
  if (n.n >= MAX_PORTFOLIO) throw new HttpError(400, `Up to ${MAX_PORTFOLIO} portfolio items. Remove one to add another.`);
  const { f, image } = portfolioFields(ctx.body);
  let course = null, mod = null;
  if (ctx.body.course_id && ctx.body.module_key) {
    const done = await one(ctx.db, "SELECT course_id, module_key FROM progress WHERE student_id=? AND course_id=? AND module_key=?", ctx.student.id, num(ctx.body.course_id), String(ctx.body.module_key));
    if (!done) throw new HttpError(400, "That course work isn't finished yet");
    const dup = await one(ctx.db, "SELECT id FROM portfolio_items WHERE student_id=? AND course_id=? AND module_key=?", ctx.student.id, done.course_id, done.module_key);
    if (dup) throw new HttpError(409, "That course work is already in your portfolio");
    course = done.course_id; mod = done.module_key;
  }
  await run(ctx.db, `INSERT INTO portfolio_items (student_id,kind,title,body,tools,link,course_id,module_key,image,image_type,sort,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    ctx.student.id, f.kind, f.title, f.body, f.tools, f.link, course, mod, image ? image.data : null, image ? image.type : null, n.top + 1, now(), now());
  return portfolioReply(ctx);
});
route("PUT", "/api/student/portfolio/:id", { student: true }, async (ctx) => {
  const it = await ownItem(ctx);
  const { f, image } = portfolioFields(ctx.body);
  await run(ctx.db, "UPDATE portfolio_items SET kind=?,title=?,body=?,tools=?,link=?,updated_at=? WHERE id=?", f.kind, f.title, f.body, f.tools, f.link, now(), it.id);
  if (image !== undefined) await run(ctx.db, "UPDATE portfolio_items SET image=?, image_type=? WHERE id=?", image ? image.data : null, image ? image.type : null, it.id);
  return portfolioReply(ctx);
});
route("DELETE", "/api/student/portfolio/:id", { student: true }, async (ctx) => {
  const it = await ownItem(ctx);
  await run(ctx.db, "DELETE FROM portfolio_items WHERE id=?", it.id);
  return portfolioReply(ctx);
});
route("POST", "/api/student/portfolio/:id/move", { student: true }, async (ctx) => {
  const it = await ownItem(ctx);
  const rows = await all(ctx.db, "SELECT id FROM portfolio_items WHERE student_id=? ORDER BY sort, id", ctx.student.id);
  const ids = rows.map((r) => r.id), i = ids.indexOf(it.id), j = i + (ctx.body.dir === "up" ? -1 : 1);
  if (j >= 0 && j < ids.length) { [ids[i], ids[j]] = [ids[j], ids[i]]; await ctx.db.batch(ids.map((id, k) => ctx.db.prepare("UPDATE portfolio_items SET sort=? WHERE id=?").bind(k + 1, id))); }
  return portfolioReply(ctx);
});
// "Help me write": turns rough notes into a short portfolio description. Uses only what the student wrote.
route("POST", "/api/student/portfolio/write", { student: true }, async (ctx) => {
  const notes = str(ctx.body.notes, { required: true, max: 1500, name: "notes" });
  const title = str(ctx.body.title, { max: 100 }), kind = PORTFOLIO_KINDS.includes(ctx.body.kind) ? ctx.body.kind : "Project";
  const r = await aiCall(ctx, (s) => ({
    model: s.ai_model_mentor || "claude-haiku-5-5", maxTokens: 500,
    system: `You help students in India and the UAE write portfolio entries that employers read. Rewrite the student's rough notes as a portfolio description: 2 to 4 short sentences, first person, plain simple English. Say what the job or problem was, what they did, the tools they used, and the result. Use ONLY facts in the notes. Never invent numbers, clients, employers, results or tools. If the notes are in Malayalam, Hindi, Arabic or mixed language, write it in English. No headings, no bullet points, no quotes around it. Reply with only the description.`,
    messages: [{ role: "user", content: `Kind: ${kind}\nTitle: ${title || "(none)"}\nMy notes:\n${notes}` }],
  }));
  if (r.refused || !r.text) throw new HttpError(422, "Couldn't write that one. Add a few more details and try again.");
  return json({ text: r.text.replace(/^["“]|["”]$/g, "").slice(0, 1200), left: r.left });
});
// Pictures: public when the owner's profile is, and always to the owner.
route("GET", "/api/public/portfolio-image/:id", {}, async (ctx) => {
  const it = await one(ctx.db, `SELECT pi.student_id, pi.image, pi.image_type, (${PROFILE_VISIBLE}) AS pub FROM portfolio_items pi JOIN students s ON s.id=pi.student_id WHERE pi.id=?`, ctx.params.id);
  if (!it || !it.image) throw new HttpError(404, "Not found");
  if (!it.pub) { const me = await currentStudent(ctx); if (!me || me.id !== it.student_id) throw new HttpError(404, "Not found"); }
  return new Response(unb64(it.image), { headers: { "content-type": it.image_type, "cache-control": it.pub ? "public, max-age=86400" : "private, no-store", "x-content-type-options": "nosniff" } });
});

// ---------------------------------------------------------------- public candidates
// The directory: students who chose to be listed and have something to show. Most verified work first.
async function listedCandidates(db) {
  const rows = await all(db, `SELECT s.id,s.name,s.created_at,s.profile_slug,s.profile,
      (SELECT COUNT(*) FROM tasks t WHERE t.student_id=s.id AND t.status='done') AS tasks,
      (SELECT COUNT(*) FROM progress p WHERE p.student_id=s.id) AS done,
      (SELECT COUNT(*) FROM portfolio_items pi WHERE pi.student_id=s.id) AS items
    FROM students s WHERE ${PROFILE_LISTED} ORDER BY tasks DESC, items DESC, done DESC, s.id LIMIT 60`);
  const cards = [];
  for (const r of rows) { const p = await profileOf(db, r); if (p.work.length || p.training.length || p.portfolio.length) cards.push(profileCard(p)); }
  return cards;
}
route("GET", "/api/public/candidates", {}, async (ctx) => {
  const s = await getSettings(ctx.db);
  return json({ candidates: await listedCandidates(ctx.db), academy: { name: s.academy_name, whatsapp: s.whatsapp } }, 200, { "cache-control": "public, max-age=300" });
});
async function visibleProfile(db, slug) {
  if (!/^[0-9a-f]{10}$/.test(slug)) return null;
  return one(db, `SELECT s.id,s.name,s.created_at,s.profile_slug,s.profile,s.profile_index FROM students s WHERE s.profile_slug=? AND ${PROFILE_VISIBLE}`, slug);
}
route("GET", "/api/public/candidate", {}, async (ctx) => {
  const s = await visibleProfile(ctx.db, String(ctx.url.searchParams.get("id") || ""));
  if (!s) throw new HttpError(404, "This profile isn't public right now.");
  const st = await getSettings(ctx.db);
  return json({ profile: { ...(await profileOf(ctx.db, s)), listed: !!s.profile_index }, academy: { name: st.academy_name, whatsapp: st.whatsapp } }, 200, { "cache-control": "public, max-age=120" });
});
// Staff can take a profile down (and put it back). The student's own switch stays as they set it.
route("POST", "/api/admin/students/:id/profile", ADMIN_ONLY, async (ctx) => {
  const hidden = ctx.body.hidden ? 1 : 0;
  const r = await run(ctx.db, "UPDATE students SET profile_hidden=? WHERE id=?", hidden, ctx.params.id);
  if (!r.meta.changes) throw new HttpError(404, "Student not found");
  await audit(ctx, hidden ? "profile.hide" : "profile.show", `student #${ctx.params.id}`);
  return json({ ok: true });
});

// ---------------------------------------------------------------- server-rendered pages for search engines
// /candidates/<name>-<id> is built here so search engines get the title, description, structured data and the
// content itself without running JavaScript. The page's script then takes over with the same data.
const hesc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const jsonForScript = (v) => JSON.stringify(v).replace(/</g, "\\u003c").replace(/[\u2028\u2029]/g, " ");
export async function candidatePage(request, env) {
  const url = new URL(request.url);
  const db = env.DB;
  await ensureSchema(db);
  const st = await getSettings(db);
  const origin = st.domain ? `https://${st.domain}` : url.origin;
  const tpl = await (await env.ASSETS.fetch(new Request(new URL("/candidates/", url)))).text();
  const slug = (/([0-9a-f]{10})\/?$/.exec(url.pathname) || [])[1] || "";
  const s = await visibleProfile(db, slug);
  const html = (status, head, body, robots, extra = {}) => new Response(
    tpl.replace(/<meta name="robots"[^>]*>/, `<meta name="robots" content="${robots}">`).replace(/<title>[\s\S]*?<\/title>(\s*<meta name="description"[^>]*>)?/, head)
      .replace(/<div id="app">[\s\S]*?<\/div>\s*(?=<script)/, `<div id="app">${body}</div>\n`),
    { status, headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": robots, "cache-control": "public, max-age=300", ...extra } });
  if (!s) return html(404, `<title>Profile not available · ${hesc(st.academy_name)}</title>`, `<main class="wrap"><div class="card"><h1>Profile not available</h1><p>This profile isn't public right now.</p><a class="btn" href="/candidates/">See all candidates</a></div></main>`, "noindex");
  const p = await profileOf(db, s);
  if (url.pathname !== p.path) return Response.redirect(origin + p.path, 301);
  const canonical = origin + p.path;
  const skills = [...new Set([...p.tools, ...p.training.flatMap((c) => c.skills.map((k) => k.title)), ...p.work.map((w) => w.title)])].slice(0, 20);
  const title = `${p.name}${p.headline ? ` · ${p.headline}` : ""}${p.city ? ` · ${p.city}` : ""}`;
  const bits = [p.work.length ? `${p.work.length} verified paid task${p.work.length === 1 ? "" : "s"}` : "", p.rating ? `rated ${p.rating}/5 by businesses` : "",
    p.portfolio.length ? `${p.portfolio.length} portfolio piece${p.portfolio.length === 1 ? "" : "s"}` : "", ...p.training.map((c) => `${c.course} (${c.weeksDone} of ${c.weeks} weeks)`)].filter(Boolean);
  const desc = (p.about || `${p.name} is an ${st.academy_name} candidate${p.city ? ` in ${p.city}` : ""}.`).slice(0, 160 - Math.min(80, bits.join(", ").length)) + (bits.length ? ` ${bits.join(", ")}.` : "");
  const ld = { "@context": "https://schema.org", "@type": "ProfilePage", url: canonical, name: title, mainEntity: { "@type": "Person", name: p.name, url: canonical,
    ...(p.headline ? { jobTitle: p.headline } : {}), ...(p.about ? { description: p.about } : {}), ...(p.city ? { address: { "@type": "PostalAddress", addressLocality: p.city } } : {}),
    ...(skills.length ? { knowsAbout: skills } : {}), ...(p.languages ? { knowsLanguage: p.languages.split(/[,/]/).map((x) => x.trim()).filter(Boolean) } : {}),
    affiliation: { "@type": "EducationalOrganization", name: st.academy_name, url: origin + "/" } } };
  const img = p.portfolio.find((x) => x.image);
  const head = `<title>${hesc(title)} · ${hesc(st.academy_name)} candidate</title>
<meta name="description" content="${hesc(desc)}">
<link rel="canonical" href="${hesc(canonical)}">
<meta property="og:type" content="profile"><meta property="og:title" content="${hesc(title)}"><meta property="og:description" content="${hesc(desc)}"><meta property="og:url" content="${hesc(canonical)}">
<meta property="og:image" content="${hesc(img ? origin + img.image : origin + "/assets/aii-academy-logo.png")}"><meta name="twitter:card" content="summary">
<script type="application/ld+json">${jsonForScript(ld)}</script>`;
  const body = `<main class="wrap"><article><h1>${hesc(p.name)}</h1><p>${hesc(p.headline)}${p.city ? ` · ${hesc(p.city)}` : ""}</p>${p.about ? `<p>${hesc(p.about)}</p>` : ""}
${p.work.length ? `<h2>Verified work</h2><ul>${p.work.map((w) => `<li>${hesc(w.title)}${w.city ? ` for a business in ${hesc(w.city)}` : ""}${w.rating ? `, rated ${w.rating}/5` : ""}${w.review ? `: “${hesc(w.review)}”` : ""}</li>`).join("")}</ul>` : ""}
${p.portfolio.length ? `<h2>Portfolio</h2><ul>${p.portfolio.map((x) => `<li><b>${hesc(x.title)}</b> (${hesc(x.kind)})${x.body ? `: ${hesc(x.body)}` : ""}</li>`).join("")}</ul>` : ""}
${p.training.length ? `<h2>Training</h2><ul>${p.training.map((c) => `<li>${hesc(c.course)}: ${c.weeksDone} of ${c.weeks} weeks finished</li>`).join("")}</ul>` : ""}
${skills.length ? `<h2>Skills</h2><p>${skills.map(hesc).join(", ")}</p>` : ""}</article></main>
<script type="application/json" id="pdata">${jsonForScript({ profile: { ...p, listed: !!s.profile_index }, academy: { name: st.academy_name, whatsapp: st.whatsapp } })}</script>`;
  return html(200, head, body, s.profile_index ? "index, follow" : "noindex");
}
export async function sitemap(request, env) {
  const db = env.DB;
  await ensureSchema(db);
  const st = await getSettings(db);
  const origin = st.domain ? `https://${st.domain}` : new URL(request.url).origin;
  const rows = await all(db, `SELECT s.name, s.profile_slug, COALESCE((SELECT MAX(updated_at) FROM portfolio_items pi WHERE pi.student_id=s.id),
      (SELECT MAX(done_at) FROM tasks t WHERE t.student_id=s.id AND t.status='done')) AS changed FROM students s WHERE ${PROFILE_LISTED} LIMIT 5000`);
  const u = (loc, last) => `<url><loc>${hesc(origin + loc)}</loc>${last ? `<lastmod>${hesc(String(last).slice(0, 10))}</lastmod>` : ""}</url>`;
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${u("/")}${u("/courses/ai-accounts-officer/")}${u("/candidates/")}${rows.map((r) => u(profilePath(r.name, r.profile_slug), r.changed)).join("")}</urlset>`;
  return new Response(xml, { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" } });
}

// ================================================================ Aii Tasks: part-time paid tasks (India only)
// Businesses post a task from a template; an admin checks it, sets the price and opens it; an eligible student
// takes it, uploads the work and submits; a coach reviews it and delivers it; the business accepts (and rates) or
// asks for changes. Money moves outside the app: the academy invoices the business and pays the student by UPI or
// bank, and records both here. Businesses never see the student's contact details, and students see only the
// business's name and city.
const BIZ_COOKIE = "aii_biz";
const BIZ_TTL = 30 * 24 * 3600;
const MAX_FILE = 1024 * 1024; // 1 MB per file (stored in D1)
const MAX_FILES = 8;
const ACTIVE_LIMIT = 2; // tasks a student can hold at once

async function currentBusiness(ctx) {
  const id = await sessionUser(ctx, BIZ_COOKIE, "business");
  if (!id) return null;
  return one(ctx.db, "SELECT id,name,contact,email,phone,city,gstin,status FROM businesses WHERE id=? AND status='active'", id);
}
async function needBusiness(ctx) {
  const b = await currentBusiness(ctx);
  if (!b) throw new HttpError(401, "Please sign in");
  return b;
}
const tplPublic = (t) => ({ key: t.key, course: t.course, courseName: COURSE_NAMES[t.course], week: t.week, icon: t.icon, title: t.title, what: t.what, deliver: t.deliver, ask: t.ask, price: t.price });
async function taskNotify(ctx, to, title, lines, path, linkLabel) {
  if (!mailConfig(ctx.env).configured || !to) return;
  try {
    const s = await getSettings(ctx.db);
    await sendMail(ctx.env, { to, ...noticeEmail({ academy: s.academy_name, title, lines, link: `${new URL(ctx.req.url).origin}${path}`, linkLabel }) });
  } catch (_) { /* best effort */ }
}
async function staffEmails(ctx) {
  const s = await getSettings(ctx.db);
  return s.support_email ? [s.support_email] : (await all(ctx.db, "SELECT email FROM admins WHERE active=1 AND role IN ('owner','admin')")).map((a) => a.email).slice(0, 5);
}
async function taskFiles(ctx, taskId) {
  return all(ctx.db, "SELECT id,who,name,type,size,at FROM task_files WHERE task_id=? ORDER BY id", taskId);
}
async function taskNotes(ctx, taskId, forStudent) {
  // Students see coach notes and the business's notes, without the business contact's name.
  const rows = await all(ctx.db, "SELECT who,author,body,at FROM task_notes WHERE task_id=? ORDER BY id", taskId);
  return forStudent ? rows.map((r) => ({ ...r, author: r.who === "business" ? "Business" : r.who === "student" ? "You" : "Coach" })) : rows;
}
async function addFile(ctx, task, who) {
  const name = str(ctx.body.name, { required: true, max: 120, name: "file name" }).replace(/[\\/:*?"<>|]+/g, "_");
  const type = str(ctx.body.type, { max: 100 }) || "application/octet-stream";
  const data = typeof ctx.body.data === "string" ? ctx.body.data.replace(/^data:[^,]*,/, "") : "";
  if (!data || !/^[A-Za-z0-9+/=\s]+$/.test(data)) throw new HttpError(400, "File missing");
  const size = Math.floor((data.replace(/\s/g, "").length * 3) / 4);
  if (size > MAX_FILE) throw new HttpError(413, "Each file can be up to 1 MB. Zip it or split it.");
  const n = await one(ctx.db, "SELECT COUNT(*) AS n FROM task_files WHERE task_id=?", task.id);
  if (n.n >= MAX_FILES) throw new HttpError(400, `Up to ${MAX_FILES} files per task`);
  await run(ctx.db, "INSERT INTO task_files (task_id,who,name,type,size,data,at) VALUES (?,?,?,?,?,?,?)", task.id, who, name, type, size, data.replace(/\s/g, ""), now());
  return json({ ok: true, files: await taskFiles(ctx, task.id) });
}
// Can this student take this kind of task? Indian enrolment, confirmed (or full access), and the week's lessons done.
async function taskEligibility(ctx, sid, tpl) {
  const e = await one(ctx.db, `SELECT e.course_id FROM enrolments e JOIN courses c ON c.id=e.course_id WHERE e.student_id=? AND c.code=? AND e.region='in'
    AND (e.status IN ('confirmed','completed') OR (e.full_access=1 AND e.status!='cancelled')) LIMIT 1`, sid, tpl.course);
  if (!e) return { ok: false, why: `Needs a confirmed ${COURSE_NAMES[tpl.course]} enrolment (India)` };
  const st = { student: { id: sid } };
  if (!(await weekLessonsDone({ ...ctx, ...st }, e.course_id, tpl.week))) return { ok: false, why: `Finish week ${tpl.week}'s lessons of ${COURSE_NAMES[tpl.course]}` };
  return { ok: true };
}

// ---------------------------------------------------------------- public
route("GET", "/api/public/task-templates", {}, async () => json({ templates: TASK_TEMPLATES.map(tplPublic) }, 200, { "cache-control": "public, max-age=3600" }));

// ---------------------------------------------------------------- business accounts
route("POST", "/api/business/signup", {}, async (ctx) => {
  await throttle(ctx, `bizsignup|${ctx.ip}`, 5, "Too many sign-ups from here. Try again in 15 minutes.");
  const b = ctx.body;
  const f = {
    name: str(b.name, { required: true, max: 120, name: "business name" }),
    contact: str(b.contact, { required: true, max: 80, name: "your name" }),
    email: email(b.email),
    phone: str(b.phone, { required: true, max: 30, name: "phone" }),
    city: str(b.city, { max: 80 }),
    gstin: str(b.gstin, { max: 20 }).toUpperCase(),
  };
  if (f.phone.replace(/\D/g, "").length < 10) throw new HttpError(400, "Enter a valid phone number");
  if (f.gstin && !/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]$/.test(f.gstin)) throw new HttpError(400, "That GSTIN doesn't look right (15 characters), or leave it empty");
  const pw = password(b.password);
  if (await one(ctx.db, "SELECT id FROM businesses WHERE email=?", f.email)) throw new HttpError(409, "There's already a business account with this email. Sign in instead.");
  await failAttempt(ctx, `bizsignup|${ctx.ip}`);
  const r = await run(ctx.db, "INSERT INTO businesses (name,contact,email,phone,city,gstin,pass_hash,status,created_at,last_login) VALUES (?,?,?,?,?,?,?,?,?,?)",
    f.name, f.contact, f.email, f.phone, f.city, f.gstin, await hashPassword(pw), "active", now(), now());
  const id = r.meta.last_row_id;
  await audit(ctx, "business.signup", `${f.name} <${f.email}>`);
  const token = await newSession(ctx.db, "business", id, BIZ_TTL);
  return json({ ok: true }, 200, { "set-cookie": setCookie(BIZ_COOKIE, token, BIZ_TTL) });
});
route("POST", "/api/business/login", {}, async (ctx) => {
  const mail = email(ctx.body.email);
  const key = `biz|${mail}|${ctx.ip}`;
  await throttle(ctx, key, 10, "Too many wrong tries. Try again in 15 minutes, or ask us for a new password.");
  const b = await one(ctx.db, "SELECT id,pass_hash,status FROM businesses WHERE email=?", mail);
  const raw = typeof ctx.body.password === "string" ? ctx.body.password : "";
  if (!b || !(await verifyPassword(raw, b.pass_hash))) { await failAttempt(ctx, key); throw new HttpError(401, "That email or password doesn't match."); }
  await clearAttempts(ctx, key);
  if (b.status !== "active") throw new HttpError(403, "This business account is not active. Please contact the academy.");
  await run(ctx.db, "UPDATE businesses SET last_login=? WHERE id=?", now(), b.id);
  const token = await newSession(ctx.db, "business", b.id, BIZ_TTL);
  return json({ ok: true }, 200, { "set-cookie": setCookie(BIZ_COOKIE, token, BIZ_TTL) });
});
route("POST", "/api/business/logout", {}, async (ctx) => {
  await endSession(ctx, BIZ_COOKIE);
  return json({ ok: true }, 200, { "set-cookie": setCookie(BIZ_COOKIE, "", 0) });
});
route("GET", "/api/business/me", {}, async (ctx) => {
  const b = await needBusiness(ctx);
  const tasks = await all(ctx.db, `SELECT id,template,title,brief,answers,deadline,status,price,coach_note,rating,review,created_at,delivered_at,done_at,biz_paid_at,
      CASE WHEN student_id IS NULL THEN 0 ELSE 1 END AS has_student FROM tasks WHERE business_id=? ORDER BY id DESC`, b.id);
  for (const t of tasks) {
    try { t.answers = JSON.parse(t.answers || "{}"); } catch { t.answers = {}; }
    // The business sees the student's files only once a coach has delivered them.
    t.files = (await taskFiles(ctx, t.id)).filter((f) => f.who === "business" || ["delivered", "changes", "done"].includes(t.status));
    t.notes = (await taskNotes(ctx, t.id)).map((n) => ({ ...n, author: n.who === "business" ? "You" : n.who === "student" ? "Student" : "Aii Academy" }));
  }
  const s = await getSettings(ctx.db);
  return json({ business: b, tasks, templates: TASK_TEMPLATES.map(tplPublic), academy: { name: s.academy_name, whatsapp: s.whatsapp } });
});
route("POST", "/api/business/tasks", {}, async (ctx) => {
  const b = await needBusiness(ctx);
  const tpl = TEMPLATE.get(ctx.body.template);
  if (!tpl) throw new HttpError(400, "Choose a task type");
  const open = await one(ctx.db, "SELECT COUNT(*) AS n FROM tasks WHERE business_id=? AND status IN ('posted','open','assigned','review','changes')", b.id);
  if (open.n >= 10) throw new HttpError(429, "You have 10 tasks in progress. Wait for some to finish, or talk to us.");
  const answers = {};
  for (const [k, label] of tpl.ask) answers[k] = str(ctx.body.answers && ctx.body.answers[k], { max: 200, name: label });
  const brief = str(ctx.body.brief, { required: true, max: 3000, name: "what you need" });
  const deadline = ctx.body.deadline ? date(ctx.body.deadline) : null;
  const title = str(ctx.body.title, { max: 120 }) || tpl.title;
  const r = await run(ctx.db, "INSERT INTO tasks (business_id,template,title,brief,answers,deadline,status,price,created_at) VALUES (?,?,?,?,?,?,?,?,?)",
    b.id, tpl.key, title, brief, JSON.stringify(answers), deadline, "posted", tpl.price[0], now());
  await audit(ctx, "task.posted", `#${r.meta.last_row_id} ${title} by ${b.name}`);
  for (const to of await staffEmails(ctx)) await taskNotify(ctx, to, `New task posted: ${title}`, [`${b.name}${b.city ? `, ${b.city}` : ""} posted a task.`, "Check it, set the price and open it for students."], "/admin/#/tasks", "Open tasks");
  return json({ ok: true, id: r.meta.last_row_id });
});
async function bizTask(ctx) {
  const b = await needBusiness(ctx);
  const t = await one(ctx.db, "SELECT * FROM tasks WHERE id=? AND business_id=?", ctx.params.id, b.id);
  if (!t) throw new HttpError(404, "Task not found");
  return { b, t };
}
route("POST", "/api/business/tasks/:id/files", {}, async (ctx) => {
  const { t } = await bizTask(ctx);
  if (!["posted", "open", "assigned", "changes"].includes(t.status)) throw new HttpError(400, "Files can't be added at this stage");
  return addFile(ctx, t, "business");
});
route("POST", "/api/business/tasks/:id/note", {}, async (ctx) => {
  const { b, t } = await bizTask(ctx);
  if (["done", "cancelled"].includes(t.status)) throw new HttpError(400, "This task is closed");
  await run(ctx.db, "INSERT INTO task_notes (task_id,who,author,body,at) VALUES (?,?,?,?,?)", t.id, "business", b.contact, str(ctx.body.body, { required: true, max: 2000, name: "message" }), now());
  return json({ ok: true });
});
route("POST", "/api/business/tasks/:id/cancel", {}, async (ctx) => {
  const { t } = await bizTask(ctx);
  if (!["posted", "open"].includes(t.status)) throw new HttpError(400, "A student is already working on this. Message us to cancel.");
  await run(ctx.db, "UPDATE tasks SET status='cancelled' WHERE id=?", t.id);
  return json({ ok: true });
});
route("POST", "/api/business/tasks/:id/changes", {}, async (ctx) => {
  const { b, t } = await bizTask(ctx);
  if (t.status !== "delivered") throw new HttpError(400, "You can ask for changes once the work is delivered");
  const note = str(ctx.body.note, { required: true, max: 2000, name: "what to change" });
  await run(ctx.db, "UPDATE tasks SET status='changes' WHERE id=?", t.id);
  await run(ctx.db, "INSERT INTO task_notes (task_id,who,author,body,at) VALUES (?,?,?,?,?)", t.id, "business", b.contact, `Changes requested: ${note}`, now());
  const st = t.student_id && (await one(ctx.db, "SELECT email FROM students WHERE id=?", t.student_id));
  if (st) await taskNotify(ctx, st.email, `Changes requested: ${t.title}`, ["The business asked for changes. Open the task to see what to fix."], "/student/#tasks", "Open my tasks");
  return json({ ok: true });
});
route("POST", "/api/business/tasks/:id/accept", {}, async (ctx) => {
  const { t } = await bizTask(ctx);
  if (t.status !== "delivered") throw new HttpError(400, "Nothing to accept yet");
  const rating = num(ctx.body.rating, { min: 1, max: 5, name: "rating" });
  if (!rating) throw new HttpError(400, "Give a rating from 1 to 5");
  await run(ctx.db, "UPDATE tasks SET status='done', done_at=?, rating=?, review=? WHERE id=?", now(), rating, str(ctx.body.review, { max: 1000 }), t.id);
  await audit(ctx, "task.done", `#${t.id} rated ${rating}`);
  const st = t.student_id && (await one(ctx.db, "SELECT email FROM students WHERE id=?", t.student_id));
  if (st) await taskNotify(ctx, st.email, `Task accepted: ${t.title}`, [`The business accepted your work and rated it ${rating} out of 5.`, "Your payout is recorded once the academy pays it."], "/student/#tasks", "Open my tasks");
  return json({ ok: true });
});

// Files: the business that owns the task, the student doing it (until it closes), and staff.
route("GET", "/api/tasks/files/:id", {}, async (ctx) => {
  const f = await one(ctx.db, "SELECT f.*, t.business_id, t.student_id, t.status FROM task_files f JOIN tasks t ON t.id=f.task_id WHERE f.id=?", ctx.params.id);
  if (!f) throw new HttpError(404, "File not found");
  let ok = !!(await currentAdmin(ctx));
  if (!ok) { const b = await currentBusiness(ctx); ok = !!b && b.id === f.business_id && (f.who === "business" || ["delivered", "changes", "done"].includes(f.status)); }
  if (!ok) { const s = await currentStudent(ctx); ok = !!s && s.id === f.student_id && (f.who === "student" || !["done", "cancelled"].includes(f.status)); }
  if (!ok) throw new HttpError(403, "You can't open this file");
  const bin = Uint8Array.from(atob(f.data), (c) => c.charCodeAt(0));
  return new Response(bin, { headers: { "content-type": "application/octet-stream", "content-disposition": `attachment; filename="${f.name.replace(/[^\w.\- ()]+/g, "_")}"`, "cache-control": "no-store", "x-content-type-options": "nosniff" } });
});

// ---------------------------------------------------------------- students
route("GET", "/api/student/tasks", { student: true }, async (ctx) => {
  const sid = ctx.student.id;
  const india = await one(ctx.db, "SELECT id FROM enrolments WHERE student_id=? AND region='in' AND status!='cancelled' LIMIT 1", sid);
  const me = await one(ctx.db, "SELECT upi FROM students WHERE id=?", sid);
  const mine = await all(ctx.db, `SELECT t.id,t.template,t.title,t.brief,t.answers,t.deadline,t.status,t.payout,t.coach_note,t.rating,t.review,t.assigned_at,t.done_at,t.paid_at,t.paid_method,t.paid_ref,
      b.name AS business, b.city FROM tasks t JOIN businesses b ON b.id=t.business_id WHERE t.student_id=? ORDER BY t.id DESC`, sid);
  for (const t of mine) {
    try { t.answers = JSON.parse(t.answers || "{}"); } catch { t.answers = {}; }
    t.files = (await taskFiles(ctx, t.id)).filter((f) => f.who === "student" || !["done", "cancelled"].includes(t.status));
    t.notes = await taskNotes(ctx, t.id, true);
  }
  let open = [];
  if (india) {
    const rows = await all(ctx.db, `SELECT t.id,t.template,t.title,t.brief,t.answers,t.deadline,t.payout,t.opened_at,b.name AS business,b.city FROM tasks t JOIN businesses b ON b.id=t.business_id
      WHERE t.status='open' AND t.student_id IS NULL ORDER BY t.opened_at DESC LIMIT 50`);
    for (const t of rows) {
      const tpl = TEMPLATE.get(t.template);
      if (!tpl) continue;
      try { t.answers = JSON.parse(t.answers || "{}"); } catch { t.answers = {}; }
      const el = await taskEligibility(ctx, sid, tpl);
      open.push({ ...t, eligible: el.ok, why: el.why || "" });
    }
  }
  const earned = mine.filter((t) => t.status === "done").reduce((a, t) => a + t.payout, 0);
  const paid = mine.filter((t) => t.paid_at).reduce((a, t) => a + t.payout, 0);
  return json({ india: !!india, upi: (me && me.upi) || "", open, mine, earned, paid, templates: TASK_TEMPLATES.map(tplPublic), activeLimit: ACTIVE_LIMIT });
});
route("POST", "/api/student/upi", { student: true }, async (ctx) => {
  const upi = str(ctx.body.upi, { max: 60, name: "UPI ID" });
  if (upi && !/^[\w.\-]{2,}@[a-zA-Z][\w.\-]{1,}$/.test(upi)) throw new HttpError(400, "That doesn't look like a UPI ID (like name@okbank)");
  await run(ctx.db, "UPDATE students SET upi=? WHERE id=?", upi || null, ctx.student.id);
  return json({ ok: true });
});
async function studentTask(ctx) {
  const t = await one(ctx.db, "SELECT * FROM tasks WHERE id=? AND student_id=?", ctx.params.id, ctx.student.id);
  if (!t) throw new HttpError(404, "Task not found");
  return t;
}
route("POST", "/api/student/tasks/:id/take", { student: true }, async (ctx) => {
  const t = await one(ctx.db, "SELECT * FROM tasks WHERE id=?", ctx.params.id);
  if (!t || t.status !== "open" || t.student_id) throw new HttpError(409, "Someone else just took this task");
  const tpl = TEMPLATE.get(t.template);
  const el = await taskEligibility(ctx, ctx.student.id, tpl);
  if (!el.ok) throw new HttpError(403, el.why);
  const active = await one(ctx.db, "SELECT COUNT(*) AS n FROM tasks WHERE student_id=? AND status IN ('assigned','review','changes')", ctx.student.id);
  if (active.n >= ACTIVE_LIMIT) throw new HttpError(429, `You can hold ${ACTIVE_LIMIT} tasks at a time. Finish one first.`);
  const r = await run(ctx.db, "UPDATE tasks SET status='assigned', student_id=?, assigned_at=? WHERE id=? AND status='open' AND student_id IS NULL", ctx.student.id, now(), t.id);
  if (!r.meta.changes) throw new HttpError(409, "Someone else just took this task");
  await audit(ctx, "task.taken", `#${t.id}`);
  return json({ ok: true });
});
route("POST", "/api/student/tasks/:id/drop", { student: true }, async (ctx) => {
  const t = await studentTask(ctx);
  if (t.status !== "assigned") throw new HttpError(400, "You can only give back a task before you submit it");
  await run(ctx.db, "UPDATE tasks SET status='open', student_id=NULL, assigned_at=NULL WHERE id=?", t.id);
  await run(ctx.db, "DELETE FROM task_files WHERE task_id=? AND who='student'", t.id);
  return json({ ok: true });
});
route("POST", "/api/student/tasks/:id/files", { student: true }, async (ctx) => {
  const t = await studentTask(ctx);
  if (!["assigned", "changes"].includes(t.status)) throw new HttpError(400, "Files can't be added at this stage");
  return addFile(ctx, t, "student");
});
route("POST", "/api/student/tasks/:id/note", { student: true }, async (ctx) => {
  const t = await studentTask(ctx);
  if (["done", "cancelled"].includes(t.status)) throw new HttpError(400, "This task is closed");
  await run(ctx.db, "INSERT INTO task_notes (task_id,who,author,body,at) VALUES (?,?,?,?,?)", t.id, "student", ctx.student.name, str(ctx.body.body, { required: true, max: 2000, name: "message" }), now());
  return json({ ok: true });
});
route("POST", "/api/student/tasks/:id/submit", { student: true }, async (ctx) => {
  const t = await studentTask(ctx);
  if (!["assigned", "changes"].includes(t.status)) throw new HttpError(400, "This task isn't waiting for your work");
  const n = await one(ctx.db, "SELECT COUNT(*) AS n FROM task_files WHERE task_id=? AND who='student'", t.id);
  if (!n.n) throw new HttpError(400, "Upload your work first");
  const note = str(ctx.body.note, { max: 2000 });
  if (note) await run(ctx.db, "INSERT INTO task_notes (task_id,who,author,body,at) VALUES (?,?,?,?,?)", t.id, "student", ctx.student.name, note, now());
  await run(ctx.db, "UPDATE tasks SET status='review', submitted_at=? WHERE id=?", now(), t.id);
  for (const to of await staffEmails(ctx)) await taskNotify(ctx, to, `Ready for review: ${t.title}`, [`${ctx.student.name} submitted task #${t.id}. Check it before it goes to the business.`], "/admin/#/tasks", "Review it");
  return json({ ok: true });
});

// ---------------------------------------------------------------- admin
route("GET", "/api/admin/tasks", ANY_STAFF, async (ctx) => {
  const status = ctx.url.searchParams.get("status") || "";
  const tasks = await all(ctx.db, `SELECT t.id,t.template,t.title,t.status,t.price,t.payout,t.deadline,t.created_at,t.rating,t.biz_paid_at,t.paid_at,
      b.name AS business, b.city, s.name AS student FROM tasks t JOIN businesses b ON b.id=t.business_id LEFT JOIN students s ON s.id=t.student_id
    WHERE (?='' OR t.status=?) ORDER BY CASE t.status WHEN 'posted' THEN 0 WHEN 'review' THEN 1 WHEN 'changes' THEN 2 ELSE 3 END, t.id DESC LIMIT 300`, status, status);
  const counts = await all(ctx.db, "SELECT status, COUNT(*) AS n FROM tasks GROUP BY status");
  const owed = await one(ctx.db, "SELECT COALESCE(SUM(payout),0) AS owed, COUNT(*) AS n FROM tasks WHERE status='done' AND paid_at IS NULL");
  const unbilled = await one(ctx.db, "SELECT COALESCE(SUM(price),0) AS due, COUNT(*) AS n FROM tasks WHERE status IN ('delivered','done') AND biz_paid_at IS NULL");
  const s = await getSettings(ctx.db);
  return json({ tasks, counts, owed, unbilled, share: Number(s.tasks_share) || 0 });
});
route("GET", "/api/admin/tasks/:id", ANY_STAFF, async (ctx) => {
  const t = await one(ctx.db, `SELECT t.*, b.name AS business, b.contact, b.email AS biz_email, b.phone AS biz_phone, b.city, b.gstin,
      s.name AS student, s.email AS student_email, s.phone AS student_phone, s.upi AS student_upi
    FROM tasks t JOIN businesses b ON b.id=t.business_id LEFT JOIN students s ON s.id=t.student_id WHERE t.id=?`, ctx.params.id);
  if (!t) throw new HttpError(404, "Task not found");
  try { t.answers = JSON.parse(t.answers || "{}"); } catch { t.answers = {}; }
  t.files = await taskFiles(ctx, t.id);
  t.notes = await taskNotes(ctx, t.id);
  const tpl = TEMPLATE.get(t.template);
  // Students who could take it: an Indian enrolment in the course.
  const cands = tpl ? await all(ctx.db, `SELECT DISTINCT s.id, s.name, s.email FROM students s JOIN enrolments e ON e.student_id=s.id JOIN courses c ON c.id=e.course_id
      WHERE c.code=? AND e.region='in' AND s.status='active' AND (e.status IN ('confirmed','completed') OR (e.full_access=1 AND e.status!='cancelled')) ORDER BY s.name LIMIT 200`, tpl.course) : [];
  const eligible = [];
  for (const c of cands) { const el = await taskEligibility(ctx, c.id, tpl); eligible.push({ ...c, ok: el.ok, why: el.why || "" }); }
  const s = await getSettings(ctx.db);
  return json({ task: t, template: tpl ? tplPublic(tpl) : null, eligible, share: Number(s.tasks_share) || 0 });
});
async function adminTask(ctx) {
  const t = await one(ctx.db, "SELECT * FROM tasks WHERE id=?", ctx.params.id);
  if (!t) throw new HttpError(404, "Task not found");
  return t;
}
route("PUT", "/api/admin/tasks/:id", ADMIN_ONLY, async (ctx) => {
  const t = await adminTask(ctx);
  if (["done", "cancelled"].includes(t.status)) throw new HttpError(400, "This task is closed");
  const price = num(ctx.body.price, { min: 0, max: 1e6, name: "price" });
  const s = await getSettings(ctx.db);
  const payout = ctx.body.payout !== undefined && ctx.body.payout !== "" ? num(ctx.body.payout, { min: 0, max: price, name: "student payout" }) : Math.round(price * (100 - (Number(s.tasks_share) || 0)) / 100);
  await run(ctx.db, "UPDATE tasks SET title=?, brief=?, deadline=?, price=?, payout=? WHERE id=?",
    str(ctx.body.title, { required: true, max: 120, name: "title" }), str(ctx.body.brief, { required: true, max: 3000, name: "brief" }), ctx.body.deadline ? date(ctx.body.deadline) : null, price, payout, t.id);
  await audit(ctx, "task.updated", `#${t.id} price ${price} payout ${payout}`);
  return json({ ok: true });
});
route("POST", "/api/admin/tasks/:id/open", ADMIN_ONLY, async (ctx) => {
  const t = await adminTask(ctx);
  if (t.status !== "posted") throw new HttpError(400, "Only new tasks can be opened");
  if (!(t.price > 0) || !(t.payout > 0)) throw new HttpError(400, "Set the price and the student payout first");
  await run(ctx.db, "UPDATE tasks SET status='open', opened_at=? WHERE id=?", now(), t.id);
  await audit(ctx, "task.opened", `#${t.id}`);
  const b = await one(ctx.db, "SELECT email FROM businesses WHERE id=?", t.business_id);
  await taskNotify(ctx, b.email, `Your task is live: ${t.title}`, [`Price agreed: ₹${Math.round(t.price).toLocaleString("en-IN")}. A trained student will pick it up, and an academy coach checks the work before you get it.`], "/business/", "Open your tasks");
  return json({ ok: true });
});
route("POST", "/api/admin/tasks/:id/assign", ADMIN_ONLY, async (ctx) => {
  const t = await adminTask(ctx);
  if (!["posted", "open", "assigned"].includes(t.status)) throw new HttpError(400, "This task can't be reassigned now");
  if (!(t.price > 0) || !(t.payout > 0)) throw new HttpError(400, "Set the price and the student payout first");
  const sid = num(ctx.body.student_id, { min: 1, name: "student" });
  if (!sid || !(await one(ctx.db, "SELECT id FROM students WHERE id=? AND status='active'", sid))) throw new HttpError(400, "Choose an active student");
  const el = await taskEligibility(ctx, sid, TEMPLATE.get(t.template));
  if (!el.ok && !ctx.body.override) throw new HttpError(400, `${el.why}. Tick "assign anyway" to override.`);
  if (t.student_id && t.student_id !== sid) await run(ctx.db, "DELETE FROM task_files WHERE task_id=? AND who='student'", t.id);
  await run(ctx.db, "UPDATE tasks SET status='assigned', student_id=?, assigned_at=?, opened_at=COALESCE(opened_at,?) WHERE id=?", sid, now(), now(), t.id);
  await audit(ctx, "task.assigned", `#${t.id} to student ${sid}`);
  const st = await one(ctx.db, "SELECT email FROM students WHERE id=?", sid);
  if (st) await taskNotify(ctx, st.email, `New paid task for you: ${t.title}`, [`Payout: ₹${Math.round(t.payout).toLocaleString("en-IN")} once the business accepts it.`], "/student/#tasks", "Open my tasks");
  return json({ ok: true });
});
route("POST", "/api/admin/tasks/:id/review", ANY_STAFF, async (ctx) => {
  const t = await adminTask(ctx);
  if (t.status !== "review") throw new HttpError(400, "Nothing to review");
  const note = str(ctx.body.note, { max: 2000 });
  if (ctx.body.approve) {
    await run(ctx.db, "UPDATE tasks SET status='delivered', delivered_at=?, coach_note=? WHERE id=?", now(), note, t.id);
    if (note) await run(ctx.db, "INSERT INTO task_notes (task_id,who,author,body,at) VALUES (?,?,?,?,?)", t.id, "coach", ctx.admin.name, note, now());
    const b = await one(ctx.db, "SELECT email FROM businesses WHERE id=?", t.business_id);
    await taskNotify(ctx, b.email, `Work delivered: ${t.title}`, ["Your task is done and checked by an academy coach. Download it, then accept it or ask for changes."], "/business/", "See the work");
  } else {
    if (!note) throw new HttpError(400, "Tell the student what to fix");
    await run(ctx.db, "UPDATE tasks SET status='changes', coach_note=? WHERE id=?", note, t.id);
    await run(ctx.db, "INSERT INTO task_notes (task_id,who,author,body,at) VALUES (?,?,?,?,?)", t.id, "coach", ctx.admin.name, `Coach review: ${note}`, now());
    const st = await one(ctx.db, "SELECT email FROM students WHERE id=?", t.student_id);
    if (st) await taskNotify(ctx, st.email, `Fixes needed: ${t.title}`, ["Your coach checked your work and asked for a few fixes before it goes to the business."], "/student/#tasks", "Open my tasks");
  }
  await audit(ctx, ctx.body.approve ? "task.delivered" : "task.sent_back", `#${t.id}`);
  return json({ ok: true });
});
route("POST", "/api/admin/tasks/:id/note", ANY_STAFF, async (ctx) => {
  const t = await adminTask(ctx);
  await run(ctx.db, "INSERT INTO task_notes (task_id,who,author,body,at) VALUES (?,?,?,?,?)", t.id, "coach", ctx.admin.name, str(ctx.body.body, { required: true, max: 2000, name: "message" }), now());
  return json({ ok: true });
});
route("POST", "/api/admin/tasks/:id/cancel", ADMIN_ONLY, async (ctx) => {
  const t = await adminTask(ctx);
  if (t.status === "done") throw new HttpError(400, "A finished task can't be cancelled");
  await run(ctx.db, "UPDATE tasks SET status='cancelled' WHERE id=?", t.id);
  await audit(ctx, "task.cancelled", `#${t.id}`);
  return json({ ok: true });
});
// Money, recorded by hand: the business paid the academy; the academy paid the student.
route("POST", "/api/admin/tasks/:id/business-paid", ADMIN_ONLY, async (ctx) => {
  const t = await adminTask(ctx);
  if (["posted", "cancelled"].includes(t.status)) throw new HttpError(400, "This task has no agreed price yet");
  await run(ctx.db, "UPDATE tasks SET biz_paid_at=?, biz_paid_ref=? WHERE id=?", date(ctx.body.paid_on || today()), str(ctx.body.reference, { max: 120 }), t.id);
  await audit(ctx, "task.business_paid", `#${t.id} ${t.price}`);
  return json({ ok: true });
});
route("POST", "/api/admin/tasks/:id/payout", ADMIN_ONLY, async (ctx) => {
  const t = await adminTask(ctx);
  if (t.status !== "done") throw new HttpError(400, "Pay the student after the business accepts the work");
  if (t.paid_at) throw new HttpError(409, "This payout is already recorded");
  const method = oneOf(ctx.body.method, ["upi", "bank", "cash", "other"], "method", "upi");
  await run(ctx.db, "UPDATE tasks SET paid_at=?, paid_method=?, paid_ref=? WHERE id=?", date(ctx.body.paid_on || today()), method, str(ctx.body.reference, { required: true, max: 120, name: "payment reference" }), t.id);
  await audit(ctx, "task.student_paid", `#${t.id} ${t.payout} ${method}`);
  const st = await one(ctx.db, "SELECT email FROM students WHERE id=?", t.student_id);
  if (st) await taskNotify(ctx, st.email, `Payout sent: ₹${Math.round(t.payout).toLocaleString("en-IN")}`, [`For "${t.title}". Reference: ${str(ctx.body.reference, { max: 120 })}.`], "/student/#tasks", "Open my tasks");
  return json({ ok: true });
});
route("GET", "/api/admin/businesses", ANY_STAFF, async (ctx) => {
  const rows = await all(ctx.db, `SELECT b.id,b.name,b.contact,b.email,b.phone,b.city,b.gstin,b.status,b.created_at,b.last_login,
      (SELECT COUNT(*) FROM tasks t WHERE t.business_id=b.id) AS tasks, (SELECT COALESCE(SUM(price),0) FROM tasks t WHERE t.business_id=b.id AND t.status='done') AS billed
    FROM businesses b ORDER BY b.id DESC LIMIT 500`);
  return json({ businesses: rows });
});
route("POST", "/api/admin/businesses/:id/password", ADMIN_ONLY, async (ctx) => {
  const b = await one(ctx.db, "SELECT id,name FROM businesses WHERE id=?", ctx.params.id);
  if (!b) throw new HttpError(404, "Business not found");
  const pw = randomPassword();
  await run(ctx.db, "UPDATE businesses SET pass_hash=? WHERE id=?", await hashPassword(pw), b.id);
  await run(ctx.db, "DELETE FROM sessions WHERE kind='business' AND user_id=?", b.id);
  await audit(ctx, "business.password_reset", b.name);
  return json({ password: pw });
});
route("PUT", "/api/admin/businesses/:id", ADMIN_ONLY, async (ctx) => {
  const status = oneOf(ctx.body.status, ["active", "blocked"], "status");
  await run(ctx.db, "UPDATE businesses SET status=? WHERE id=?", status, ctx.params.id);
  if (status === "blocked") await run(ctx.db, "DELETE FROM sessions WHERE kind='business' AND user_id=?", ctx.params.id);
  await audit(ctx, "business.status", `${ctx.params.id} ${status}`);
  return json({ ok: true });
});

// ---------------------------------------------------------------- the boss's inbox (AI job simulation)
// The course's lab boss (Rahim at Al Noor Trading for accounts, and so on) sends a realistic task based on recent lessons.
route("POST", "/api/student/inbox", { student: true }, async (ctx) => {
  const e = await one(ctx.db, `SELECT e.course_id, c.title AS course, c.code AS course_code FROM enrolments e JOIN courses c ON c.id=e.course_id
    WHERE e.student_id=? AND (e.status IN ('confirmed','completed') OR (e.full_access=1 AND e.status!='cancelled')) ORDER BY e.id LIMIT 1`, ctx.student.id);
  if (!e) throw new HttpError(403, "The inbox opens when your enrolment is confirmed.");
  const o = officeFor(e.course_code);
  const done = await all(ctx.db, "SELECT module_key FROM progress WHERE student_id=? AND course_id=? AND module_key LIKE 'Week %' ORDER BY done_at DESC LIMIT 6", ctx.student.id, e.course_id);
  const topics = done.map((d) => d.module_key).join("; ") || "the course's first week";
  const m = {
    kind: "task", course: e.course, course_id: e.course_id, term: "", title: `${o.boss}'s inbox (daily job simulation)`, summary: "", office: o,
    content: [
      `Lab company: ${o.company} (${o.where}). ${o.brief}`,
      `You are ${o.bossFull}, ${o.bossRole}, and the learner is your ${o.you}.`,
      `Base today's work on what the learner has studied recently: ${topics}.`,
      `Start by sending ONE realistic message as ${o.boss}, written like a real WhatsApp or email from a busy manager: a concrete request with sample data (a few records, a short report, a customer or client message, figures to check) and a deadline (e.g. 'before 4 pm'). Sometimes include a small problem to notice (a wrong figure, a missing detail, a risky shortcut).`,
      `Then react like a real boss: ask a follow-up, push back once if the answer is vague, and accept good work. Stay in character as ${o.boss}; keep it short.`,
      "After 3 to 5 exchanges, step out of character and give a short review: a score out of 10, what was done well, and one thing to improve.",
    ].join("\n"),
  };
  m.profile = await learnerProfile(ctx.db, ctx.student.id, e.course_id);
  const reply = await aiLabReply(ctx, m, ctx.body.messages);
  await addActivity(ctx.db, ctx.student.id);
  return json(reply);
});

// ---------------------------------------------------------------- AI-made practice questions
// "5 new questions like this": AI writes fresh sort items or journal entries for a lesson the student has played.
route("POST", "/api/student/variations/:id", { student: true }, async (ctx) => {
  const { m, open } = await studentModule(ctx, ctx.params.id);
  if (!open) throw new HttpError(403, "New AI questions unlock when your enrolment is confirmed.");
  const row = await one(ctx.db, "SELECT play FROM modules WHERE id=?", m.id);
  let play = null;
  try { play = JSON.parse(row.play || "null"); } catch {}
  const g = play && play.game;
  if (!g) throw new HttpError(400, "This lesson has no game");
  const example = g.type === "sort"
    ? `{"type":"sort","prompt":${JSON.stringify(g.prompt)},"left":${JSON.stringify(g.left)},"right":${JSON.stringify(g.right)},"items":[["text","L","why"], ...5 items]}`
    : g.type === "pick" ? `{"type":"pick","prompt":${JSON.stringify(g.prompt)},"rounds":[{"q":"a concrete situation or question","options":["2 to 4 options"],"answer":0,"why":"why the answer is best"}, ...4 rounds, vary the answer index]}`
    : `{"type":"entry","prompt":${JSON.stringify(g.prompt)},"rounds":[{"event":"...","amount":"AED 1,000","accounts":["4 accounts, including dr and cr"],"dr":"...","cr":"...","why":"..."}, ...3 rounds]}`;
  const o = officeFor(m.course_code);
  const r = await aiCall(ctx, (s) => ({
    model: s.ai_model_grader || s.ai_model_mentor || "claude-haiku-5-5",
    maxTokens: 2000,
    system: `You write practice questions for the course "${m.course}" for learners in Kerala and the UAE. Lesson: ${m.title}. ${m.summary || ""}
Lesson notes:
${(m.content || "").slice(0, 3000)}

Existing game (don't repeat its items):
${JSON.stringify(g).slice(0, 3000)}

Write NEW questions of the same kind, testing the same ideas with different, realistic situations at ${o.company} (${o.where}). ${o.brief} Be strictly correct: double-check each answer. Keep the same labels. Each "why" is one short sentence. Reply with only a JSON object in this shape, nothing else:
${example}`,
    messages: [{ role: "user", content: "Write the new questions now." }],
  }));
  const raw = (r.text || "").replace(/^[^{]*/, "").replace(/[^}]*$/, "");
  let game;
  try { game = JSON.parse(checkPlay({ game: JSON.parse(raw) })).game; } catch { throw new HttpError(502, "The AI's questions didn't come out right. Try again."); }
  if (g.type === "sort" && (game.left !== g.left || game.right !== g.right)) { game.left = g.left; game.right = g.right; }
  await addActivity(ctx.db, ctx.student.id);
  return json({ game, left: r.left });
});

// AI live lab: the student chats with the AI that runs the module's lab, check or task brief.
route("POST", "/api/student/lab/:id", { student: true }, async (ctx) => {
  const m = await one(ctx.db, `SELECT m.id,m.title,m.kind,m.summary,m.content,m.tools,t.number AS term_number,t.title AS term,c.id AS course_id,c.title AS course,c.code AS course_code
    FROM modules m JOIN terms t ON t.id=m.term_id JOIN courses c ON c.id=t.course_id WHERE m.id=? AND m.status='published'`, ctx.params.id);
  if (!m || !["lab", "task", "check"].includes(m.kind)) throw new HttpError(404, "Lab not found");
  const enrolled = await one(ctx.db, `SELECT id FROM enrolments WHERE student_id=? AND course_id=? AND (
      (status IN ('confirmed','completed') AND (term_number=0 OR term_number=?)) OR (full_access=1 AND status!='cancelled'))`,
    ctx.student.id, m.course_id, m.term_number);
  if (!enrolled) throw new HttpError(403, "This lab is not part of your enrolment");
  m.profile = await learnerProfile(ctx.db, ctx.student.id, m.course_id);
  m.office = officeFor(m.course_code);
  const reply = await aiLabReply(ctx, m, ctx.body.messages);
  await addActivity(ctx.db, ctx.student.id);
  return json(reply);
});
route("POST", "/api/student/password", { student: true }, async (ctx) => {
  const s = await one(ctx.db, "SELECT pass_hash FROM students WHERE id=?", ctx.student.id);
  if (!(await verifyPassword(ctx.body.current, s.pass_hash))) throw new HttpError(400, "Current password is wrong");
  await run(ctx.db, "UPDATE students SET pass_hash=? WHERE id=?", await hashPassword(password(ctx.body.password)), ctx.student.id);
  return json({ ok: true });
});
