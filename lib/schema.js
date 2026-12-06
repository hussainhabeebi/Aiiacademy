import { CURRICULA } from "./curriculum/index.js";
// Database schema (Cloudflare D1 / SQLite). Created automatically on first API call.
// migrations/0001_init.sql holds the same statements for running by hand.

export const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS admins (id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE COLLATE NOCASE, role TEXT NOT NULL DEFAULT 'admin', pass_hash TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL, last_login TEXT)`,
  `CREATE TABLE IF NOT EXISTS students (id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE COLLATE NOCASE, phone TEXT, country TEXT, tax_id TEXT, status TEXT NOT NULL DEFAULT 'pending', pass_hash TEXT, notes TEXT, created_at TEXT NOT NULL, approved_at TEXT, last_login TEXT, leaderboard INTEGER NOT NULL DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, kind TEXT NOT NULL, user_id INTEGER NOT NULL, expires_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS login_attempts (k TEXT NOT NULL, at TEXT NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS idx_login_attempts ON login_attempts(k, at)`,
  `CREATE TABLE IF NOT EXISTS otp_codes (kind TEXT NOT NULL, email TEXT NOT NULL COLLATE NOCASE, code_hash TEXT NOT NULL, expires_at TEXT NOT NULL, attempts INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (kind, email))`,
  `CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT)`,
  `CREATE TABLE IF NOT EXISTS courses (id INTEGER PRIMARY KEY, code TEXT NOT NULL UNIQUE, title TEXT NOT NULL, audience TEXT, summary TEXT, lab TEXT, status TEXT NOT NULL DEFAULT 'draft', sort INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS terms (id INTEGER PRIMARY KEY, course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE, number INTEGER NOT NULL, title TEXT NOT NULL, description TEXT, weeks INTEGER NOT NULL DEFAULT 0, fee_in REAL NOT NULL DEFAULT 0, fee_ae REAL NOT NULL DEFAULT 0, tools TEXT, UNIQUE(course_id, number))`,
  `CREATE TABLE IF NOT EXISTS modules (id INTEGER PRIMARY KEY, term_id INTEGER NOT NULL REFERENCES terms(id) ON DELETE CASCADE, title TEXT NOT NULL, kind TEXT NOT NULL DEFAULT 'lesson', summary TEXT, content TEXT, video_url TEXT, tools TEXT, minutes INTEGER NOT NULL DEFAULT 0, sort INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'draft', play TEXT)`,
  `CREATE TABLE IF NOT EXISTS batches (id INTEGER PRIMARY KEY, course_id INTEGER NOT NULL REFERENCES courses(id), term_number INTEGER NOT NULL DEFAULT 1, name TEXT NOT NULL, mode TEXT NOT NULL DEFAULT 'live', start_date TEXT, end_date TEXT, capacity INTEGER NOT NULL DEFAULT 30, coach_id INTEGER REFERENCES admins(id), status TEXT NOT NULL DEFAULT 'planned', schedule TEXT)`,
  `CREATE TABLE IF NOT EXISTS enrolments (id INTEGER PRIMARY KEY, ref TEXT NOT NULL UNIQUE, student_id INTEGER NOT NULL REFERENCES students(id), course_id INTEGER REFERENCES courses(id), course_label TEXT, term_number INTEGER NOT NULL DEFAULT 1, plan TEXT, batch_id INTEGER REFERENCES batches(id), region TEXT NOT NULL DEFAULT 'in', amount_payable REAL NOT NULL DEFAULT 0, coupon TEXT, status TEXT NOT NULL DEFAULT 'pending', source TEXT NOT NULL DEFAULT 'admin', note TEXT, created_at TEXT NOT NULL, full_access INTEGER NOT NULL DEFAULT 0)`,
  `CREATE INDEX IF NOT EXISTS idx_enrol_student ON enrolments(student_id)`,
  `CREATE TABLE IF NOT EXISTS payments (id INTEGER PRIMARY KEY, enrolment_id INTEGER NOT NULL REFERENCES enrolments(id) ON DELETE CASCADE, amount REAL NOT NULL, method TEXT NOT NULL, paid_on TEXT NOT NULL, reference TEXT, note TEXT, recorded_by INTEGER, created_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS ai_keys (id INTEGER PRIMARY KEY, provider TEXT NOT NULL, label TEXT, key_enc TEXT NOT NULL, last4 TEXT, active INTEGER NOT NULL DEFAULT 1, created_by INTEGER, created_at TEXT NOT NULL, last_tested TEXT, last_status TEXT)`,
  `CREATE TABLE IF NOT EXISTS ai_usage (month TEXT PRIMARY KEY, requests INTEGER NOT NULL DEFAULT 0, input_tokens INTEGER NOT NULL DEFAULT 0, output_tokens INTEGER NOT NULL DEFAULT 0, cost_usd REAL NOT NULL DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS ai_student_daily (student_id INTEGER NOT NULL, day TEXT NOT NULL, messages INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (student_id, day))`,
  `CREATE TABLE IF NOT EXISTS progress (student_id INTEGER NOT NULL, course_id INTEGER NOT NULL, module_key TEXT NOT NULL, score INTEGER, done_at TEXT NOT NULL, PRIMARY KEY (student_id, course_id, module_key))`,
  `CREATE TABLE IF NOT EXISTS activity (student_id INTEGER NOT NULL, day TEXT NOT NULL, xp INTEGER NOT NULL DEFAULT 0, practice INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (student_id, day))`,
  `CREATE TABLE IF NOT EXISTS card_state (student_id INTEGER NOT NULL, course_id INTEGER NOT NULL, card_key TEXT NOT NULL, lesson_key TEXT NOT NULL, box INTEGER NOT NULL DEFAULT 1, due TEXT NOT NULL, right_n INTEGER NOT NULL DEFAULT 0, wrong_n INTEGER NOT NULL DEFAULT 0, conf TEXT, blind INTEGER NOT NULL DEFAULT 0, last_at TEXT NOT NULL, PRIMARY KEY (student_id, course_id, card_key))`,
  `CREATE TABLE IF NOT EXISTS reflections (student_id INTEGER NOT NULL, course_id INTEGER NOT NULL, week_key TEXT NOT NULL, learned TEXT, confused TEXT, apply TEXT, at TEXT NOT NULL, PRIMARY KEY (student_id, course_id, week_key))`,
  `CREATE TABLE IF NOT EXISTS audit (id INTEGER PRIMARY KEY, actor TEXT, action TEXT NOT NULL, detail TEXT, at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS login_links (token_hash TEXT PRIMARY KEY, student_id INTEGER NOT NULL, expires_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS businesses (id INTEGER PRIMARY KEY, name TEXT NOT NULL, contact TEXT NOT NULL, email TEXT NOT NULL UNIQUE COLLATE NOCASE, phone TEXT NOT NULL, city TEXT, gstin TEXT, pass_hash TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'active', created_at TEXT NOT NULL, last_login TEXT)`,
  `CREATE TABLE IF NOT EXISTS tasks (id INTEGER PRIMARY KEY, business_id INTEGER NOT NULL REFERENCES businesses(id), template TEXT NOT NULL, title TEXT NOT NULL, brief TEXT, answers TEXT, deadline TEXT, status TEXT NOT NULL DEFAULT 'posted', price REAL NOT NULL DEFAULT 0, payout REAL NOT NULL DEFAULT 0, student_id INTEGER REFERENCES students(id), coach_note TEXT, rating INTEGER, review TEXT, created_at TEXT NOT NULL, opened_at TEXT, assigned_at TEXT, submitted_at TEXT, delivered_at TEXT, done_at TEXT, biz_paid_at TEXT, biz_paid_ref TEXT, paid_at TEXT, paid_method TEXT, paid_ref TEXT)`,
  `CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status)`,
  `CREATE TABLE IF NOT EXISTS task_files (id INTEGER PRIMARY KEY, task_id INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE, who TEXT NOT NULL, name TEXT NOT NULL, type TEXT, size INTEGER NOT NULL, data TEXT NOT NULL, at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS task_notes (id INTEGER PRIMARY KEY, task_id INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE, who TEXT NOT NULL, author TEXT, body TEXT NOT NULL, at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS portfolio_items (id INTEGER PRIMARY KEY, student_id INTEGER NOT NULL REFERENCES students(id), kind TEXT NOT NULL, title TEXT NOT NULL, body TEXT, tools TEXT, link TEXT, course_id INTEGER, module_key TEXT, image TEXT, image_type TEXT, sort INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS idx_portfolio_student ON portfolio_items(student_id, sort)`,
  `CREATE TABLE IF NOT EXISTS story_state (student_id INTEGER NOT NULL, course_id INTEGER NOT NULL, k TEXT NOT NULL, v TEXT, at TEXT NOT NULL, PRIMARY KEY (student_id, course_id, k))`,
];

// Columns added after launch. Each runs once per worker start; "duplicate column" errors mean it is already done.
export const MIGRATIONS = [
  "ALTER TABLE enrolments ADD COLUMN full_access INTEGER NOT NULL DEFAULT 0",
  "ALTER TABLE modules ADD COLUMN play TEXT",
  "ALTER TABLE students ADD COLUMN leaderboard INTEGER NOT NULL DEFAULT 0",
  "ALTER TABLE students ADD COLUMN about TEXT",
  "ALTER TABLE students ADD COLUMN upi TEXT",
  "ALTER TABLE students ADD COLUMN profile_on INTEGER NOT NULL DEFAULT 0",
  "ALTER TABLE students ADD COLUMN profile_hidden INTEGER NOT NULL DEFAULT 0",
  "ALTER TABLE students ADD COLUMN profile_slug TEXT",
  "ALTER TABLE students ADD COLUMN profile TEXT",
  "CREATE UNIQUE INDEX IF NOT EXISTS idx_students_profile_slug ON students(profile_slug)",
  "ALTER TABLE students ADD COLUMN profile_index INTEGER NOT NULL DEFAULT 0",
];

export const DEFAULT_SETTINGS = {
  academy_name: "Aii Academy",
  tagline: "Orchestrating Data with Intelligence",
  domain: "aiiacademy.in",
  whatsapp: "+91 92920 04435",
  support_email: "",
  gst_rate: "18",
  vat_rate: "5",
  self_paced_discount: "0",
  ai_model_mentor: "claude-haiku-5-5",
  ai_model_grader: "claude-haiku-5-5",
  ai_model_roleplay: "claude-haiku-5-5",
  ai_monthly_budget_usd: "50",
  ai_mentor_enabled: "0",
  mastery_gate: "0",
  chapter_drops: "0",
  festival_name: "",
  festival_start: "",
  festival_end: "",
  festival_xp: "2",
  festival_note: "",
  tasks_share: "20",
};

// Starter catalogue: the five courses with Term 1 (core job) and Term 2 (AI automation).
// Term 1 fee = the current live-batch price on the public site; Term 2 fee is set by the admin.
const T1 = "Term 1: Core job skills";
const T2 = "Term 2: AI automation";
export const SEED_COURSES = [
  {
    code: "acc", title: "AI Accounts Officer", audience: "For accountants",
    summary: "Do the accounts job end to end, then automate each task with AI and ERP systems.",
    lab: "Virtual trading company with ledgers, bills, bank statements and planted mistakes.",
    t1tools: "Tally Prime, Zoho Books, QuickBooks, ERPNext, Excel",
    t2tools: "NextAiERP, ChatGPT, Claude, Tally Prime, BUSY, Zoho Books, QuickBooks, Xero, Odoo, ERPNext, Excel, Power BI",
    t1: ["Accounting basics, double entry, chart of accounts", "Invoice and bill entry", "Bank reconciliation", "Receivables and payables, follow-ups", "GST and VAT returns", "Payroll basics", "Monthly management reports and month-end close"],
    t2: ["AI accounting basics and NextAiERP setup, connected to your own software", "Sales and receivables automation: WhatsApp invoices, receipt matching, payment reminders", "Purchases and payables: bill reading incl. handwritten, auto-mapping, three-way match", "Bank and cash automation, bank reconciliation", "Expenses, payroll and inventory automation", "Tax and compliance: GST, TDS, UAE VAT working files", "Reports, MIS pack and month-end close", "AI Manager, approvals and audit trail", "Capstone: run a full month from WhatsApp to final reports"],
  },
  {
    code: "sal", title: "AI Sales Officer", audience: "For sales teams",
    summary: "Master the sales process, then automate leads, follow-ups and proposals.",
    lab: "Virtual agency with a CRM of 200 leads, a WhatsApp inbox and AI customers.",
    t1tools: "Leadvyne, Zoho CRM, HubSpot, ERPNext (quotations)",
    t2tools: "Leadvyne AI agents, ChatGPT, Claude, Perplexity, call recording and AI summaries, WATI, Interakt, Zoho CRM, HubSpot, n8n",
    t1: ["Sales process, product knowledge, customer types", "Lead capture and qualification", "Calls and WhatsApp follow-up", "Quotations and proposals", "Pipeline and CRM discipline", "Objection handling and negotiation"],
    t2: ["AI prospect research and personalised outreach with guardrails", "AI sales agent on WhatsApp (Leadvyne) that qualifies and books", "Conversation intelligence: AI call summaries and self-coaching", "Social and WhatsApp selling, payment links, multilingual scripts", "AI lead scoring, CRM hygiene and honest forecasting", "Daily AI role-play: objections and negotiation", "Capstone: a real outreach campaign with a real pipeline"],
  },
  {
    code: "mkt", title: "AI Marketing Officer", audience: "For marketers and creators",
    summary: "Learn marketing fundamentals, then run AI-powered content, ads and journeys.",
    lab: "Virtual restaurant or clinic brand with a simulated ads account.",
    t1tools: "Meta Business Suite, Google Ads, Canva, Leadvyne, Google Business Profile, GA4",
    t2tools: "ChatGPT, Claude, Perplexity, Gemini, Canva AI, CapCut, HeyGen, Meta Advantage+, Google Performance Max, Leadvyne AI agents, n8n, Make, Looker Studio",
    t1: ["Marketing basics, customer profiles, brand, Kerala and UAE festivals", "Content, reels and creators (ASCI and UAE influencer rules)", "Meta and Google ads, Advantage+ and Performance Max basics, delivery app listings", "WhatsApp commerce and email with consent (DPDP, UAE data law)", "Website, SEO, Google Business Profile and tracking with first-party data"],
    t2: ["AI customer insights and the brand voice file", "AI creative at scale with brand guardrails, in Malayalam, Arabic and English", "Working with Advantage+ and Performance Max, weekly creative tests", "WhatsApp AI chat agents and marketing agents on Leadvyne", "AI search visibility: getting recommended by ChatGPT, Perplexity and Google AI", "Measuring honestly, dashboards and an agency client simulation", "Capstone: a real small-budget live campaign and portfolio"],
  },
  {
    code: "biz", title: "AI Business Manager", audience: "For owners and managers",
    summary: "Run the business basics well, then automate operations with ERP and AI.",
    lab: "Simulated 15-person company with KPIs, cash flow and staff issues.",
    t1tools: "Excel, Zoho One basics, ERPNext, Leadvyne",
    t2tools: "NextAiERP AI Manager, ERPNext, Leadvyne, ChatGPT, Claude, Copilot, Power BI, Looker Studio, n8n",
    t1: ["Business basics, planning, cash flow", "SOPs, workflows and delegation", "Inventory, purchasing and sales operations", "Hiring and managing people", "KPIs and meetings"],
    t2: ["Finding where AI pays: process maps and AI ROI", "AI copilots and the NextAiERP AI Manager for follow-ups", "AI cash-flow forecasts, pricing and KPI dashboards", "Operations and customer service with AI and ERP", "AI policy, team adoption and change management", "Risk: AI mistakes, fraud, deepfakes and approvals", "Capstone: an AI transformation plan with one automation live"],
  },
  {
    code: "sup", title: "AI Startup Consultant", audience: "For founders and consultants",
    summary: "Learn to validate and plan startups, then consult with AI research and no-code tools.",
    lab: "Three AI founders as clients and a panel of AI investors.",
    t1tools: "Excel, Notion, Canva",
    t2tools: "Perplexity, ChatGPT, Claude, Gemini, AI app builders (Lovable, Bolt, Replit), Glide, Bubble, Leadvyne, Excel",
    t1: ["Idea validation and customer interviews", "Market size and competitor analysis", "Business model and financial projections", "Pitch decks", "Going to market"],
    t2: ["AI research and honest customer discovery", "Market sizing and competitor maps with verified sources", "Unit economics and financial models with AI checks", "AI-built MVPs and WhatsApp-first products", "Pitch decks, investor rehearsal and funding options in India and the UAE", "AI go-to-market and the consulting practice", "Capstone: a real consulting engagement with a working MVP"],
  },
];

// Replace a course's terms and modules with a full curriculum (lib/curriculum). Term fees are kept.
export async function loadCurriculum(db, courseId, cur, ts) {
  await db.prepare("UPDATE courses SET summary=?, lab=?, updated_at=? WHERE id=?").bind(cur.summary, cur.lab, ts, courseId).run();
  let count = 0;
  for (const t of cur.terms) {
    let term = await db.prepare("SELECT id FROM terms WHERE course_id=? AND number=?").bind(courseId, t.number).first();
    if (term) {
      await db.prepare("UPDATE terms SET title=?, description=?, weeks=?, tools=? WHERE id=?").bind(t.title, t.description, t.weeks, t.tools, term.id).run();
    } else {
      const r = await db.prepare("INSERT INTO terms (course_id,number,title,description,weeks,fee_in,fee_ae,tools) VALUES (?,?,?,?,?,?,?,?)")
        .bind(courseId, t.number, t.title, t.description, t.weeks, t.number === 1 ? 14999 : 0, t.number === 1 ? 1499 : 0, t.tools).run();
      term = { id: r.meta.last_row_id };
    }
    const stmts = [db.prepare("DELETE FROM modules WHERE term_id=?").bind(term.id)];
    t.modules.forEach((m, i) => stmts.push(db.prepare(
      "INSERT INTO modules (term_id,title,kind,summary,content,video_url,tools,minutes,sort,status,play) VALUES (?,?,?,?,?,NULL,?,?,?,'published',?)"
    ).bind(term.id, m.title, m.kind, m.summary || "", m.content || "", m.tools || "", m.minutes || 0, i, m.play ? JSON.stringify(m.play) : null)));
    await db.batch(stmts);
    count += t.modules.length;
  }
  return count;
}

export async function seedCourses(db, ts) {
  const existing = await db.prepare("SELECT COUNT(*) AS n FROM courses").first();
  if (existing.n > 0) return;
  let sort = 0;
  for (const c of SEED_COURSES) {
    const r = await db
      .prepare("INSERT INTO courses (code,title,audience,summary,lab,status,sort,created_at,updated_at) VALUES (?,?,?,?,?,'published',?,?,?)")
      .bind(c.code, c.title, c.audience, c.summary, c.lab, sort++, ts, ts)
      .run();
    const cid = r.meta.last_row_id;
    if (CURRICULA[c.code]) { await loadCurriculum(db, cid, CURRICULA[c.code], ts); continue; }
    for (const [n, title, tools, mods, fin, fae] of [
      [1, T1, c.t1tools, c.t1, 14999, 1499],
      [2, T2, c.t2tools, c.t2, 0, 0],
    ]) {
      const t = await db
        .prepare("INSERT INTO terms (course_id,number,title,description,weeks,fee_in,fee_ae,tools) VALUES (?,?,?,?,?,?,?,?)")
        .bind(cid, n, title, n === 1 ? "The basics and core of the job, done by hand in the virtual company." : "Each Term 1 task again: by hand, with AI, then fully automated.", 6, fin, fae, tools)
        .run();
      const tid = t.meta.last_row_id;
      await db.batch(
        mods.map((m, i) =>
          db
            .prepare("INSERT INTO modules (term_id,title,kind,summary,minutes,sort,status) VALUES (?,?,?,?,?,?,'draft')")
            .bind(tid, m, /capstone/i.test(m) ? "project" : "lesson", "", 0, i)
        )
      );
    }
  }
}
