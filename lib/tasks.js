// Aii Tasks: small paid jobs that businesses post and trained students do, checked by an academy coach.
// India only for now (students with an Indian enrolment). The academy collects from the business and pays the
// student by hand (UPI or bank) and records it in the admin console.
//
// Each template is a job a course trains for. A student can take it once their course is confirmed (India)
// and they have finished every lesson of the week named in `week`. `price` is the suggested price in INR
// for the business; the admin sets the final price before the task opens.

export const TASK_TEMPLATES = [
  // AI Accounts Officer
  { key: "bank-reco", course: "acc", week: 2, icon: "🏦", title: "Bank reconciliation for one month",
    what: "Match a month of bank statement lines with your books and list every difference to fix.",
    deliver: "A reconciliation sheet (Excel) with matched lines, differences and suggested entries.",
    ask: [["lines", "About how many bank lines a month?", "e.g. 150"], ["software", "Accounting software you use", "e.g. Tally Prime, Zoho, Excel"]], price: [800, 2500] },
  { key: "ledger-entry", course: "acc", week: 1, icon: "🧾", title: "Enter bills and vouchers",
    what: "Enter a batch of purchase and sales bills, receipts and payments as vouchers, checked against the documents.",
    deliver: "Entries in an Excel import sheet (or your format) with a list of unclear bills.",
    ask: [["count", "How many bills or vouchers?", "e.g. 80"], ["software", "Accounting software you use", "e.g. Tally Prime"]], price: [500, 2000] },
  { key: "excel-clean", course: "acc", week: 3, icon: "🧹", title: "Clean and combine Excel data",
    what: "Clean messy exports (dates, duplicates, spellings) and combine them into one tidy table with a pivot summary.",
    deliver: "A cleaned Excel file with one table, a pivot summary and notes on what changed.",
    ask: [["rows", "About how many rows and files?", "e.g. 3 files, 2,000 rows"]], price: [600, 2000] },
  { key: "gst-check", course: "acc", week: 10, icon: "📑", title: "GST working file check before filing",
    what: "Check a month's sales and purchase register for wrong GST rates, missing GSTINs and IGST/CGST mix-ups.",
    deliver: "A checked working file with a list of issues for your accountant to confirm.",
    ask: [["invoices", "About how many invoices a month?", "e.g. 200"]], price: [1000, 3000] },
  { key: "dashboard", course: "acc", week: 5, icon: "📊", title: "Sales and expense dashboard",
    what: "Turn your monthly data into a simple dashboard: sales, top customers, expenses and cash trend.",
    deliver: "A Power BI or Excel dashboard file and a one-page guide to refresh it.",
    ask: [["data", "What data do you have?", "e.g. Tally exports for 12 months"]], price: [1500, 4000] },
  // AI Sales Officer
  { key: "lead-followup", course: "sal", week: 3, icon: "📞", title: "Follow up a list of leads",
    what: "Write and send polite follow-up messages to leads who already contacted you, and record who is interested.",
    deliver: "An updated lead sheet with status, next step and notes for each lead.",
    ask: [["leads", "How many leads?", "e.g. 50"], ["product", "What do you sell?", "e.g. interior fit-outs"]], price: [800, 2500] },
  { key: "crm-clean", course: "sal", week: 5, icon: "🗂️", title: "Clean up your CRM or lead sheet",
    what: "Remove duplicates, fill missing stages and fix phone formats so the pipeline shows real numbers.",
    deliver: "A cleaned CRM export or sheet and a short pipeline summary.",
    ask: [["records", "How many records?", "e.g. 1,200"], ["crm", "Which CRM or sheet?", "e.g. Zoho CRM, Google Sheets"]], price: [800, 2500] },
  { key: "quote-proposal", course: "sal", week: 4, icon: "📝", title: "Quotation and proposal template",
    what: "Build a clean quotation and a one-page proposal template you can reuse for every customer.",
    deliver: "An editable quotation and proposal template (Word, Google Docs or Excel).",
    ask: [["product", "What do you sell?", "e.g. CCTV installation"]], price: [700, 2000] },
  // AI Marketing
  { key: "content-month", course: "mkt", week: 2, icon: "🗓️", title: "A month of social media posts",
    what: "Plan a monthly content calendar and design posts in Canva in your brand style, with captions.",
    deliver: "A content calendar and ready-to-post designs with captions (you post them).",
    ask: [["posts", "How many posts?", "e.g. 12"], ["platforms", "Which platforms?", "e.g. Instagram, Facebook"]], price: [1500, 4000] },
  { key: "gbp-setup", course: "mkt", week: 5, icon: "📍", title: "Google Business Profile tidy-up",
    what: "Improve your Google Business Profile: categories, description, photos plan, FAQs and replies to reviews.",
    deliver: "A checklist of changes made or to make, and drafted review replies (you approve and post).",
    ask: [["business", "Business name and area", "e.g. a bakery in Kottakkal"]], price: [700, 2000] },
  { key: "whatsapp-campaign", course: "mkt", week: 4, icon: "💬", title: "WhatsApp campaign to opted-in customers",
    what: "Write a festival or offer campaign for customers who agreed to get messages, with the template and a results sheet.",
    deliver: "Approved message templates, the send plan and a results sheet (you or your team send).",
    ask: [["contacts", "How many opted-in contacts?", "e.g. 400"], ["offer", "What's the offer or occasion?", "e.g. Onam sale"]], price: [800, 2500] },
  // AI Business Manager
  { key: "cashflow", course: "biz", week: 1, icon: "💰", title: "13-week cash-flow forecast",
    what: "Build a simple 13-week cash-flow forecast from your sales, bills and loan payments.",
    deliver: "An Excel forecast with weekly cash in, cash out and the lowest cash week highlighted.",
    ask: [["data", "What numbers can you share?", "e.g. last 3 months' sales and bills"]], price: [1200, 3500] },
  { key: "sop", course: "biz", week: 2, icon: "📋", title: "Write an SOP for one process",
    what: "Talk to the person who does the work and write a clear step-by-step SOP with a checklist.",
    deliver: "A 1-3 page SOP and checklist (English, Malayalam on request).",
    ask: [["process", "Which process?", "e.g. opening and closing the shop"]], price: [800, 2500] },
  { key: "kpi-sheet", course: "biz", week: 5, icon: "🎯", title: "Monthly KPI scorecard",
    what: "Choose 6-8 KPIs for your business and build an Excel scorecard you can update each month.",
    deliver: "A KPI scorecard file with targets, formulas and a guide.",
    ask: [["business", "What kind of business?", "e.g. clinic with 2 branches"]], price: [1000, 3000] },
  // AI Startup Consultant
  { key: "competitor-study", course: "sup", week: 2, icon: "🔎", title: "Competitor and market study",
    what: "Research 5-8 competitors (prices, offers, reviews, channels) and size your local market.",
    deliver: "A short market brief with a competitor table and sources.",
    ask: [["idea", "Your product or idea", "e.g. home tuition app in Malappuram"]], price: [1200, 3500] },
  { key: "pitch-deck", course: "sup", week: 5, icon: "🎤", title: "Pitch deck clean-up",
    what: "Restructure and tighten your pitch deck so the problem, numbers and ask are clear and honest.",
    deliver: "An edited deck (Google Slides or PowerPoint) and a list of claims to verify.",
    ask: [["stage", "Your stage", "e.g. 30 paying customers, raising a seed round"]], price: [1500, 4000] },
];

export const TEMPLATE = new Map(TASK_TEMPLATES.map((t) => [t.key, t]));
export const COURSE_NAMES = { acc: "AI Accounts Officer", sal: "AI Sales Officer", mkt: "AI Marketing", biz: "AI Business Manager", sup: "AI Startup Consultant" };

// open: students can take it · assigned: a student is doing it · review: the student sent it, a coach checks
// delivered: the coach sent it to the business · changes: the business asked for changes · done: accepted
export const TASK_STATUSES = ["posted", "open", "assigned", "review", "delivered", "changes", "done", "cancelled"];
