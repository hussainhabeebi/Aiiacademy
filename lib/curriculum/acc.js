// AI Accounts Officer: full 12-week curriculum (from the course outline, 4 Dec 2026).
// Term 1 = Part A (weeks 1-2) + Part B (weeks 3-5). Term 2 = Part C (weeks 6-11) + capstone (week 12).
// Every week: lessons for each topic, two live classes (explain, practise, explore),
// an AI live lab, and an AI daily check. Lab, task and check modules run with the AI on the student portal:
// their content is the brief the AI follows, so edit it in the admin console to change the lab.

import { ACC_PLAY } from "./acc-play.js";

const L = (week, title, summary, points, tools = "", minutes = 25) => ({
  kind: "lesson", title: `Week ${week} · ${title}`, summary, minutes, tools,
  content: points.map((p) => (p.startsWith("  ") ? p : `• ${p}`)).join("\n"),
});

const LIVE = (week, n, title, { explain, practise, explore }, tools = "") => ({
  kind: "live", title: week === "Intro" ? `Intro · Live orientation: ${title}` : `Week ${week} · Live class ${n}: ${title}`, minutes: week === "Intro" ? 60 : 90, tools,
  summary: week === "Intro" ? "60-minute live orientation before week 1. The recording is added here after the session." : "90-minute live class: explain, practise together, explore. Recording and recap are added here after the class.",
  content: [
    "EXPLAIN (25 min): the coach walks through",
    ...explain.map((x) => `• ${x}`),
    "",
    "PRACTISE TOGETHER (45 min): everyone does it live in their lab company",
    ...practise.map((x) => `• ${x}`),
    "",
    "EXPLORE (20 min): questions to try with AI and discuss",
    ...explore.map((x) => `• ${x}`),
    "",
    week === "Intro" ? "Before the session: read the three intro lessons." : "Before class: read this week's lessons. After class: do the AI live lab.",
  ].join("\n"),
});

const LAB = (week, title, summary, brief, tools = "", minutes = 60) => ({
  kind: "lab", title: `Week ${week} · AI live lab: ${title}`, summary, minutes, tools, content: brief.join("\n"),
});

const TASK = (week, title, summary, brief, tools = "", minutes = 45) => ({
  kind: "task", title: `Week ${week} · ${title}`, summary, minutes, tools, content: brief.join("\n"),
});

const CHECK = (week, topic, questions) => ({
  kind: "check", title: `Week ${week} · Daily checks: ${topic}`, minutes: 10, tools: "AI quizmaster",
  summary: "Three quick questions a day on yesterday's topic. The AI asks, marks and explains.",
  content: [
    "Ask these one at a time (mix the order, three per sitting). Mark each answer, explain the right answer in two or three lines, then give a score out of 3.",
    ...questions.map((q, i) => `${i + 1}. ${q}`),
  ].join("\n"),
});

const LAB_CO = "Lab company: Al Noor Trading (general trading, Dubai, VAT registered) with an India branch, Noor Traders, Kochi (GST registered). Amounts in AED or INR as the task says.";

// --------------------------------------------------------------------------- INTRO
const intro = [
  {
    kind: "lesson", title: "Intro · Welcome and how this course works", minutes: 15, tools: "",
    summary: "What you'll be able to do after 12 weeks, how a week runs, and how the AI labs work.",
    content: [
      "AI Accounts Officer teaches accounting from the basics, then Excel and Power BI, then how to do the same work faster with AI, OCR, n8n and Tally or ERPNext. You always do a task by hand first, then with AI, so you can tell when the AI is wrong.",
      "",
      "After 12 weeks you can:",
      "• Explain and apply core accounting: double entry, journals, ledgers, trial balance, final accounts",
      "• Close a month for a small company, by hand and with AI",
      "• Capture invoices and receipts automatically and post correct entries",
      "• Reconcile bank statements quickly and spot errors, including errors AI makes",
      "• Prepare UAE VAT and India GST working files with AI checks",
      "• Build Excel models and Power BI dashboards and explain them to a manager",
      "• Run receivables and payables follow-ups, and automate tasks with n8n connected to Tally and ERPNext",
      "• Work safely with AI: protect client data and check every output",
      "",
      "A normal week (about 6 hours):",
      "• Lessons to read (about 2 hours)",
      "• 2 live classes of 90 minutes: explain, practise together, explore",
      "• 1 AI live lab in the lab company, with an AI boss, customers or reviewer who checks your work",
      "• AI daily checks: three quick questions on yesterday's topic",
      "",
      "Your lab company: Al Noor Trading (Dubai) and Noor Traders (Kochi), with a year of sample ledgers, bills and bank statements. You never use real client data in the labs.",
      "",
      "Certificate: no final exam. Your skill passport fills up as you prove each skill in labs and the capstone, with links to your work and QR verification.",
    ].join("\n"),
  },
  {
    kind: "lesson", title: "Intro · Job opportunities after this course", minutes: 15, tools: "",
    summary: "The roles this course prepares you for in Kerala, India and the UAE, and how AI skills help you stand out.",
    content: [
      "Roles you can apply for:",
      "• Accounts Assistant / Accounts Executive: data entry, vouchers in Tally, bank reconciliation, GST or VAT working files",
      "• Accounts Officer / Accountant: month-end close, receivables and payables, final accounts, MIS reports",
      "• AR or AP Executive (collections, supplier payments): follow-ups, ageing, payment runs",
      "• GST or VAT Executive / Tax Assistant: return working files, input credit matching, audit support",
      "• MIS / Finance Reporting Executive: Excel models, Power BI dashboards, management reports",
      "• Bookkeeper for small businesses, or a freelance or remote bookkeeper for several clients",
      "• Finance Automation Assistant / AI Accounting Specialist: OCR bill capture, n8n workflows, Tally and ERPNext integration (a newer role, growing in firms that adopt AI)",
      "• Accounts staff in audit and accounting firms, and in GCC companies hiring from Kerala",
      "",
      "Where the jobs are:",
      "• Kerala and the rest of India: trading companies, distributors, retail chains, hospitals, schools, CA and audit firms, startups",
      "• UAE and GCC: general trading companies, logistics, retail, real estate and accounting firms (UAE VAT and corporate tax skills matter here)",
      "• Remote: bookkeeping and reporting for small businesses in India, the GCC, the UK and elsewhere",
      "",
      "Rough pay guide (indicative only; it varies a lot by city, company and experience, so always check current job listings):",
      "• Kerala, fresher accounts assistant: about ₹15,000-25,000 a month",
      "• Kerala, accountant with Tally, GST and Excel, 2-5 years: about ₹25,000-45,000 a month",
      "• UAE, accounts assistant or accountant: about AED 3,500-8,000 a month, more with experience and VAT or ERP skills",
      "• Freelance bookkeeping: often paid per client per month, once your skills are verified",
      "",
      "What makes you stand out:",
      "• You can do the accounting by hand AND automate it: most candidates can only do one",
      "• A skill passport with proof of real work (labs, dashboards, a working n8n automation)",
      "• Tally Prime plus ERPNext, Excel plus Power BI, UAE VAT plus India GST",
      "",
      "Career help in the course: AI role-play interviews, CV and LinkedIn review with AI, a career explorer for Kerala and UAE roles, paid freelance micro-tasks once your skills are verified, and employer introductions as partner companies sign up.",
    ].join("\n"),
  },
  {
    kind: "lesson", title: "Intro · How much time AI and automation save", minutes: 15, tools: "",
    summary: "Typical time for common accounts tasks done by hand versus with AI and automation, for a small company.",
    content: [
      "Typical time for a small trading company (about 100-150 bills and 400-600 bank lines a month). These are estimates; your own numbers depend on the company, the tools and the quality of documents. In week 11 you measure your own time saved.",
      "",
      "Task | By hand | With AI and automation",
      "• Entering 100 purchase bills | 5-6 hours | about 1 hour (OCR capture + your review)",
      "• Bank reconciliation, one account, one month | 4-6 hours | about 1 hour (auto-matching + checking the exceptions)",
      "• Daily receivables reminders | 45-60 minutes a day | about 10 minutes a day (n8n sends them, you handle replies)",
      "• Supplier statement reconciliation, 10 suppliers | 3-4 hours | about 1 hour",
      "• VAT or GST working file | 1 day | 2-3 hours (AI flags wrong tax codes and missing invoices)",
      "• Month-end MIS report and commentary | 1 day | 1-2 hours (Power BI refresh + AI-drafted commentary you edit)",
      "• Journal entries from 50 narrations | 2 hours | about 30 minutes (AI drafts, you apply the 5-point check)",
      "• Expense claims from WhatsApp photos | 2 hours a week | about 20 minutes a week",
      "",
      "Put together, routine work that takes about 8-10 working days a month by hand can drop to about 3-4 days. The time you save goes to checking, analysing and talking to customers and managers: the work that gets accountants promoted.",
      "",
      "Two rules that come with the time savings:",
      "• A person approves anything that posts entries, pays money or files tax",
      "• You check AI output every time: totals, dates, accounts, tax and the source document",
    ].join("\n"),
  },
  LIVE("Intro", 0, "course tour, careers and your first AI lab", {
    explain: ["How the 12 weeks fit together", "Jobs this course leads to, in Kerala, India and the UAE", "Where AI saves the most time, and where it can't be trusted"],
    practise: ["Tour the student portal and the lab company", "Try a first AI daily check together"],
    explore: ["Which role do you want in a year? What would you automate first in that job?"],
  }),
];

// --------------------------------------------------------------------------- TERM 1
const term1 = [
  ...intro,
  // ---------------- Week 1: Accounting basics
  L(1, "What accounting is and why it matters", "Bookkeeping, accounting and auditing; who uses accounts; the core concepts.", [
    "Bookkeeping records transactions; accounting classifies, summarises and explains them; auditing independently checks them.",
    "Users of accounts: owners (profit), banks (can you repay?), tax authorities (VAT, GST, corporate tax), investors and suppliers (is it safe to deal with you?).",
    "Business entity: the business is separate from its owner. The owner's personal rent is not a business expense.",
    "Going concern: we assume the business continues, so assets are shown at cost, not at fire-sale value.",
    "Accrual: record income when earned and expenses when incurred, not when cash moves.",
    "Consistency: use the same method every period (for example the same depreciation method).",
    "Prudence: don't overstate income or assets; provide for likely losses.",
  ]),
  L(1, "The accounting equation", "Assets = Liabilities + Capital, and why every transaction keeps it in balance.", [
    "Assets = Liabilities + Capital. What the business owns is funded by what it owes to others and to its owner.",
    "Owner brings AED 100,000 cash: assets +100,000, capital +100,000.",
    "Buys goods on credit for AED 20,000: assets (stock) +20,000, liabilities (supplier) +20,000.",
    "Pays rent AED 5,000: assets (cash) -5,000, capital -5,000 (expenses reduce profit, and profit belongs to capital).",
    "Practice: take any transaction and say which two sides of the equation move. If it doesn't balance, the entry is wrong.",
  ]),
  L(1, "Types of accounts and the golden rules", "Assets, liabilities, capital, income, expenses; personal, real and nominal accounts.", [
    "Five types: assets, liabilities, capital, income, expenses.",
    "Modern rule: assets and expenses increase with a debit; liabilities, capital and income increase with a credit.",
    "Golden rules (traditional, used in Tally training):",
    "  Personal account (customer, supplier, bank, owner): debit the receiver, credit the giver.",
    "  Real account (cash, stock, furniture): debit what comes in, credit what goes out.",
    "  Nominal account (rent, salary, sales, commission): debit all expenses and losses, credit all incomes and gains.",
    "Both systems give the same answer; use whichever helps you think faster.",
  ]),
  L(1, "Double-entry bookkeeping", "Debit and credit with 20 everyday transactions; cash vs credit.", [
    "Every transaction has at least one debit and one credit of equal value.",
    "Cash sale AED 2,100 incl. 5% VAT: Dr Cash 2,100 / Cr Sales 2,000 / Cr Output VAT 100.",
    "Credit purchase INR 11,800 incl. 18% GST (intra-state): Dr Purchases 10,000 / Dr Input CGST 900 / Dr Input SGST 900 / Cr Supplier 11,800.",
    "Pay supplier by bank: Dr Supplier / Cr Bank. Receive from customer: Dr Bank / Cr Customer.",
    "Cash transactions touch cash or bank at once; credit transactions create a customer (receivable) or supplier (payable) balance first.",
    "Practice set: 20 transactions (capital, loan, purchases, sales, returns, rent, salary, drawings, bank charges, fixed asset purchase) in the lab.",
  ], "Tally Prime"),
  L(1, "Source documents", "The paper trail behind every entry.", [
    "Sales invoice and purchase invoice (with TRN or GSTIN, date, number, tax).",
    "Receipt (money received) and payment voucher (money paid).",
    "Purchase order (what we asked for) and delivery note (what arrived).",
    "Debit note (we send to a supplier when returning goods) and credit note (we send to a customer for returns or discounts).",
    "Bank statement: the bank's record of our account.",
    "Rule: no document, no entry. Every voucher should link to its document.",
  ]),
  L(1, "Journal and ledger", "Writing journal entries and posting to ledgers; balancing ledger accounts.", [
    "Journal: date, accounts debited and credited, amounts, narration (what and why).",
    "Ledger: one page (account) per item, collecting every debit and credit for it.",
    "Posting: each journal line goes to its ledger account, with a reference back to the journal.",
    "Balancing: total both sides, put the difference on the smaller side as 'balance c/d', bring it down as 'balance b/d'.",
    "Good narration example: 'Being goods sold to Gulf Mart on credit, Inv S-1043, 5% VAT'.",
  ]),
  L(1, "Subsidiary books", "Cash book (single, double, petty cash), sales, purchase and returns books.", [
    "Single-column cash book: cash only. Double-column: cash and bank side by side, with contra entries (C) for cash deposited or withdrawn.",
    "Petty cash book on the imprest system: a fixed float (e.g. AED 1,000), topped up at month-end by the amount spent.",
    "Sales book and purchase book: credit sales and purchases of goods only.",
    "Sales returns (returns inward) and purchase returns (returns outward) books.",
    "Totals of subsidiary books are posted to the ledger monthly; individual parties are posted daily.",
  ]),
  L(1, "Trial balance", "Preparing it, and the errors it does and doesn't reveal.", [
    "List every ledger balance: debits in one column, credits in the other. Totals must agree.",
    "Errors the trial balance shows: one-sided posting, wrong amount on one side, casting (addition) errors.",
    "Errors it does NOT show: omission (entry missed totally), commission (right amount, wrong party), principle (expense posted as asset), compensating errors, complete reversal.",
    "A suspense account holds the difference temporarily until the error is found and corrected.",
  ]),
  LIVE(1, 1, "Accounts, the equation and double entry", {
    explain: ["Accounting concepts with Kerala and Dubai shop examples", "The accounting equation", "Golden rules vs modern rules"],
    practise: ["Classify 20 accounts as asset, liability, capital, income or expense", "Journalise 10 transactions together", "Check the equation after each one"],
    explore: ["Ask an AI assistant to journalise 'paid electricity AED 840 by card' and check it", "Why does prudence matter for a bank lending to us?"],
  }, "Whiteboard, Excel"),
  LIVE(1, 2, "Books, trial balance and Tally Prime", {
    explain: ["Source documents to journal to ledger", "Cash book and petty cash", "Trial balance errors"],
    practise: ["Post the week's entries into ledgers and a trial balance", "Create the lab company in Tally Prime and enter 10 vouchers"],
    explore: ["Plant one error in a partner's trial balance; can they find it?", "Which Tally voucher type fits each transaction?"],
  }, "Tally Prime"),
  LAB(1, "One month of transactions", "Record a month for a small trading company with the AI boss checking every entry.", [
    LAB_CO,
    "You are the AI boss (finance manager) on the learner's first week. Give the learner one month of 20 transactions for a new small trading business, one or two at a time: capital introduced, bank loan, cash and credit purchases with VAT, cash and credit sales with VAT, a sales return, rent, salaries, electricity, bank charges, drawings, a laptop purchase.",
    "For each, the learner writes the journal entry (accounts, Dr/Cr, amounts, narration). Check it: right accounts, right side, VAT split, amounts add up. If wrong, ask a hint question first; show the correct entry after a second miss.",
    "After all 20, ask the learner to list the ledger balances and a trial balance. Check the totals agree.",
    "Finish with a score out of 20, the two rules they missed most, and a reminder to repeat the month in Tally Prime.",
  ], "Tally Prime"),
  CHECK(1, "accounting basics", [
    "Which concept stops the owner's home rent being a business expense?",
    "Owner introduces AED 50,000 into the bank. Which two parts of the accounting equation change?",
    "Golden rule for a real account?",
    "Journalise: goods sold on credit to Gulf Mart AED 4,200 including 5% VAT.",
    "What is a contra entry in a double-column cash book?",
    "Name two errors that a trial balance will not reveal.",
    "What document do we send a customer when they return goods?",
    "Petty cash float is AED 1,000 and AED 730 was spent. How much is the month-end top-up?",
  ]),

  // ---------------- Week 2: Core accounting
  L(2, "Accounts receivable and payable", "Customer and supplier ledgers, ageing, payment follow-up.", [
    "Receivables: what customers owe us. Payables: what we owe suppliers.",
    "Each party has its own ledger; the control account in the trial balance equals the sum of all party balances.",
    "Ageing: split each balance by days since invoice date or due date: 0-30, 31-60, 61-90, 90+.",
    "Follow-up starts with the oldest and largest balances. Record every promise to pay.",
  ]),
  L(2, "Bank reconciliation statement", "Why bank and book balances differ, and preparing a BRS by hand.", [
    "Timing differences: cheques issued but not presented; deposits not yet credited.",
    "Items in the bank not yet in our books: bank charges, interest, direct deposits by customers, standing orders.",
    "Errors: in our books or the bank's.",
    "Steps: tick matching items, update the cash book for bank-only items, then reconcile the updated cash book balance to the bank statement balance using the timing items.",
  ]),
  L(2, "Inventory basics", "Stock records, FIFO and weighted average, closing stock.", [
    "Stock card: receipts, issues and balance in quantity and value.",
    "FIFO: the oldest units are sold first, so closing stock is valued at the latest prices.",
    "Weighted average: recompute the average cost after each purchase; issues go out at that average.",
    "Closing stock is valued at the lower of cost and net realisable value (prudence).",
  ]),
  L(2, "Fixed assets and depreciation", "Straight-line and written-down value; the asset register.", [
    "Capital expenditure (an asset that lasts more than a year) vs revenue expenditure (an expense now).",
    "Straight-line: (cost - residual value) / useful life, the same every year.",
    "Written-down value (WDV): a fixed % of the opening book value, so the charge falls each year.",
    "Asset register: asset, tag number, location, cost, date, method, rate, accumulated depreciation, book value.",
    "Entry: Dr Depreciation expense / Cr Accumulated depreciation.",
  ]),
  L(2, "Adjustments and accruals", "Prepaid and outstanding expenses, accrued and unearned income, provisions, bad debts.", [
    "Outstanding expense (owed, not yet paid): Dr Expense / Cr Accrued expenses.",
    "Prepaid expense (paid for a future period): Dr Prepaid / Cr Expense.",
    "Accrued income (earned, not invoiced): Dr Accrued income / Cr Income. Unearned income (received in advance): Dr Income / Cr Unearned income.",
    "Bad debts written off: Dr Bad debts / Cr Customer. Provision for doubtful debts: Dr Bad debts expense / Cr Provision.",
  ]),
  L(2, "Final accounts", "Trading account, profit and loss, balance sheet; intro to cash flow.", [
    "Trading account: sales less cost of goods sold (opening stock + purchases - closing stock) = gross profit.",
    "Profit and loss: gross profit less operating expenses plus other income = net profit.",
    "Balance sheet: assets = liabilities + capital (opening capital + net profit - drawings).",
    "Cash flow statement: cash from operating, investing and financing activities; explains why profit is not the same as cash.",
  ]),
  L(2, "Payroll basics", "Salary components; UAE WPS and gratuity; India PF, ESI and TDS on salary.", [
    "Components: basic, allowances (housing, transport), overtime, deductions.",
    "UAE: salaries paid through the Wage Protection System (WPS) via a bank or exchange; end-of-service gratuity of 21 days' basic pay per year for the first 5 years and 30 days per year after.",
    "India: PF 12% of basic from employee and 12% from employer (on the wage ceiling unless higher by choice); ESI 0.75% employee and 3.25% employer where gross pay is within the ESI limit; TDS on salary deducted monthly from estimated annual tax.",
    "Always check current rates and limits on the official portals before payroll runs.",
  ]),
  L(2, "Tax basics", "UAE VAT and corporate tax; India GST and TDS.", [
    "UAE VAT: standard 5%; output VAT on sales less input VAT on purchases = VAT payable. Some supplies are zero-rated or exempt.",
    "UAE corporate tax: 9% on taxable income above AED 375,000; keep records that support every figure.",
    "India GST: intra-state sale = CGST + SGST; inter-state = IGST. Input tax credit (ITC) offsets output tax when the supplier has filed and the invoice appears in GSTR-2B.",
    "India TDS: tax deducted at source on payments such as contractor fees, rent and professional fees, deposited and reported quarterly.",
  ]),
  L(2, "Month-end close checklist", "The standard close steps every company follows.", [
    "1. All sales and purchase invoices entered; cut-off checked.",
    "2. Bank, cash and card accounts reconciled.",
    "3. Receivables and payables reviewed; supplier statements reconciled.",
    "4. Accruals, prepayments, depreciation and provisions posted.",
    "5. Payroll and VAT/GST entries posted and reconciled to returns.",
    "6. Stock counted or valued.",
    "7. Trial balance reviewed; unusual balances explained.",
    "8. Management report (P&L, balance sheet, cash, ageing) sent.",
  ]),
  L(2, "Ethics and controls", "Approvals, segregation of duties, document retention, confidentiality.", [
    "Approvals: no payment without an approved invoice and approval limits.",
    "Segregation of duties: the person who creates a supplier should not be the one who pays them.",
    "Document retention: keep records for the legal period (check the UAE and India rules for your entity).",
    "Confidentiality: salaries, client data and bank details are never shared outside the people who need them, and never pasted into a public AI tool.",
  ]),
  LIVE(2, 1, "Receivables, payables, bank and stock", {
    explain: ["Party ledgers and ageing", "Bank reconciliation", "FIFO vs weighted average"],
    practise: ["Prepare a BRS from a sample bank statement and cash book", "Value closing stock both ways and compare profit"],
    explore: ["Ask AI to explain why a deposit is 'in transit'; is the answer right?", "What would a customer ageing tell a bank manager?"],
  }, "Excel, Tally Prime"),
  LIVE(2, 2, "Adjustments, final accounts, payroll and tax", {
    explain: ["Adjustments with examples", "Building final accounts from a trial balance", "Payroll and tax basics for UAE and India"],
    practise: ["Post 8 adjustments and prepare final accounts together", "Calculate gratuity for a 7-year employee"],
    explore: ["Ask AI for today's UAE corporate tax threshold, then check it on the official site", "Which close steps could software do for us?"],
  }, "Excel, Tally Prime"),
  LAB(2, "Month-end close and final accounts", "Complete a month-end close for the lab company, with the AI boss reviewing.", [
    LAB_CO,
    "You are the AI boss. Give the learner an unadjusted trial balance for Al Noor Trading at month-end (about 15 accounts, totals agreeing) and these items one at a time: 2 outstanding expenses, 1 prepaid rent, depreciation (one straight-line, one WDV), a bad debt write-off, a provision for doubtful debts, closing stock, and a short bank reconciliation with 3 differences.",
    "The learner posts each adjustment and then prepares the trading account, profit and loss and balance sheet. Check each step. Make sure the balance sheet balances; if not, help them trace the difference.",
    "Ask two 'manager' questions: why profit differs from the cash movement, and which receivable worries them most.",
    "Score out of 10 and list what to revise.",
  ], "Excel, Tally Prime"),
  TASK(2, "Part A placement check (AI)", "Pass to continue to Part B; if not, the mentor gives a 1-week recap path.", [
    "You are the placement examiner. Ask 12 questions, one at a time, covering: concepts, double entry with VAT and GST, journal to ledger, trial balance errors, BRS, depreciation, adjustments, final accounts, payroll basics and tax basics.",
    "Mix question types: journal entries, short calculations, 'what's wrong with this entry'.",
    "Mark each answer right or wrong with a one-line reason. Don't reveal answers until the learner has answered.",
    "Pass mark: 9 out of 12. At the end, say PASS or RECAP. For RECAP, give a 5-day recap plan naming the weak topics.",
  ], "AI examiner", 30),
  CHECK(2, "core accounting", [
    "Cheques issued AED 3,000 not yet presented. In the BRS starting from the cash book balance, add or subtract?",
    "Under FIFO in rising prices, is closing stock higher or lower than under weighted average?",
    "WDV at 20% on AED 50,000: depreciation in year 2?",
    "Journalise rent of AED 6,000 paid for next month.",
    "How many days' basic pay is gratuity for each of the first 5 years in the UAE?",
    "Intra-state sale in Kerala of INR 10,000 at 18% GST: what tax lines appear on the invoice?",
    "Name the first three month-end close steps.",
    "Why should the person who adds suppliers not approve payments?",
  ]),

  // ---------------- Week 3: Excel for accountants
  L(3, "Excel essentials", "Workbook setup, references, formats for INR lakh/crore and AED, shortcuts.", [
    "One sheet per purpose: Data, Lookups, Workings, Report. Named ranges for key inputs such as the VAT rate.",
    "References: relative (A1), absolute ($A$1), mixed ($A1, A$1). Use F4 to cycle.",
    "Formats: AED #,##0.00; INR lakh/crore with [>=10000000]##\\,##\\,##\\,##0;[>=100000]##\\,##\\,##0;##,##0; dates as dd-mmm-yyyy.",
    "Shortcuts: Ctrl+Arrow (jump), Ctrl+Shift+Arrow (select), Ctrl+T (table), Alt+= (AutoSum), Ctrl+; (today), F2 (edit).",
  ], "Excel"),
  L(3, "Data entry and cleanup", "Validation lists, remove duplicates, Text to Columns, Flash Fill, cleaning exports.", [
    "Data validation drop-downs for account codes and cost centres stop typing errors.",
    "Remove Duplicates (choose the columns that define a duplicate, such as supplier + invoice number).",
    "Text to Columns splits narrations; Flash Fill learns a pattern from two examples.",
    "Cleaning ERP and bank exports: TRIM extra spaces, VALUE for numbers stored as text, DATEVALUE or Text to Columns for wrong date formats, Find and Replace for stray characters.",
  ], "Excel"),
  L(3, "Tables, sorting, filtering and conditional formatting", "Structured references, slicers, Advanced Filter, highlighting.", [
    "Convert a range to a Table (Ctrl+T): it grows automatically, has a totals row, and formulas use names like Sales[Amount].",
    "Slicers make filters clickable for managers.",
    "Advanced Filter extracts rows by several conditions to another place.",
    "Conditional formatting: overdue invoices in red (due date < TODAY()), duplicates, negative balances.",
  ], "Excel"),
  L(3, "Pivot tables and pivot charts", "Sales by customer and month, expenses by category, ageing buckets.", [
    "Pivot from a Table so new rows are included on refresh.",
    "Rows = customer, columns = month (group dates by month), values = sum of amount.",
    "Calculated fields (e.g. margin = sales - cost) and value filters (top 10 customers).",
    "Ageing buckets: add a 'Days overdue' column, then group it 0-30, 31-60, 61-90, 90+.",
  ], "Excel"),
  L(3, "Power Query basics", "Import statements, CSVs and folders; append and merge; one-click monthly refresh.", [
    "Data > Get Data: from a file, a folder of monthly CSVs, or a PDF bank statement.",
    "Steps are recorded: change types, remove columns, split, filter. Next month just Refresh.",
    "Append = stack months together. Merge = join two tables on a key (like XLOOKUP for whole tables).",
  ], "Excel Power Query"),
  L(3, "Protection, review and Excel with AI", "Locking formulas, tracking changes, versions; Copilot, ChatGPT or Claude for formulas.", [
    "Lock formula cells and protect the sheet; leave input cells unlocked.",
    "Keep versions with dates in the file name or use version history; never overwrite last month's file.",
    "AI can write and explain formulas, suggest cleanup steps and summarise a sheet. Always test its formula on a few rows you can check by hand.",
    "Never paste client names, bank details or salaries into a public AI tool; use anonymised samples.",
  ], "Excel, Copilot, ChatGPT, Claude"),
  LIVE(3, 1, "Excel setup, cleanup and tables", {
    explain: ["Workbook structure and references", "Cleaning a real bank export", "Tables and conditional formatting"],
    practise: ["Clean 200 rows of a messy ERP export together", "Build a drop-down for account codes"],
    explore: ["Ask AI for a formula that converts '05/12/26' text to a date; test it", "What breaks when someone types into a formula cell?"],
  }, "Excel"),
  LIVE(3, 2, "Pivots, Power Query and Excel with AI", {
    explain: ["Pivot tables for finance", "Power Query monthly refresh", "Using AI safely with spreadsheets"],
    practise: ["Build a sales-by-customer-by-month pivot", "Combine three monthly bank CSVs with Power Query"],
    explore: ["Ask AI to summarise the pivot for a manager in 3 bullet points; is anything invented?"],
  }, "Excel Power Query"),
  LAB(3, "Clean, refreshable transaction register", "Turn messy bank and ERP exports into a clean register, with AI reviewing your steps.", [
    LAB_CO,
    "You are a senior accountant reviewing the learner's Excel work. Give a sample of 15 messy rows (as a plain text table) from a bank export and an ERP export: extra spaces, numbers stored as text, mixed date formats (05/12/2026, 2026-12-05, 5 Dec 26), duplicate rows, debit/credit in one column with 'Dr'/'Cr' text.",
    "Ask the learner, step by step, how they would clean it: which Excel feature or formula for each problem, and how they would make it refresh next month with Power Query.",
    "Check each formula they write by working it on 2-3 sample rows. Point out anything that would break on new data.",
    "End by asking them to describe the final register columns. Score out of 10.",
  ], "Excel Power Query"),
  CHECK(3, "Excel for accountants", [
    "What does the $ in $B$2 do?",
    "Which feature removes the spaces in '  Gulf Mart '?",
    "Why build a pivot from a Table instead of a plain range?",
    "How do you show overdue invoices in red automatically?",
    "Power Query: what is the difference between Append and Merge?",
    "Name one thing you must never paste into a public AI tool.",
  ]),

  // ---------------- Week 4: Excel functions and formulas
  L(4, "Maths, counting and logic functions", "SUMIFS, SUBTOTAL, ROUND, COUNTIFS, AVERAGEIFS, IF, IFS, IFERROR, SWITCH.", [
    "SUMIF/SUMIFS: totals by account and month, e.g. =SUMIFS(GL[Amount],GL[Account],\"Rent\",GL[Month],\"Dec\").",
    "SUBTOTAL/AGGREGATE: totals that respect filters. ROUND/ROUNDUP/ROUNDDOWN for tax; ABS for differences.",
    "COUNTIFS: open invoices per customer; AVERAGEIFS: average days to pay; MAX/MIN for limits.",
    "IF/IFS/AND/OR/NOT: overdue flags, VAT applicable or not. IFERROR/IFNA keep reports clean. SWITCH maps codes to names.",
  ], "Excel"),
  L(4, "Lookup and text functions", "XLOOKUP, INDEX+MATCH, XMATCH; LEFT, MID, TRIM, TEXTJOIN, SUBSTITUTE, VALUE.", [
    "XLOOKUP matches invoices to payments and pulls customer details: =XLOOKUP(A2,Pay[Invoice],Pay[Amount],\"Not paid\").",
    "INDEX+MATCH for older Excel; VLOOKUP/HLOOKUP to read others' files.",
    "Text: LEFT/RIGHT/MID to split invoice numbers; TRIM/CLEAN narrations; UPPER/PROPER names; CONCAT/TEXTJOIN to build references; TEXT to format; SUBSTITUTE/VALUE to fix numbers stored as text.",
  ], "Excel"),
  L(4, "Date, dynamic array, financial and check functions", "EOMONTH, NETWORKDAYS; FILTER, UNIQUE, LET, LAMBDA; PMT, NPV, XIRR, SLN, DB; ISNUMBER, EXACT.", [
    "Dates: TODAY, EOMONTH (month-end), EDATE (due dates), DATEDIF, NETWORKDAYS (working days), YEAR, MONTH.",
    "Dynamic arrays: FILTER (live overdue list), SORT/SORTBY, UNIQUE (customer list), SEQUENCE, LET (name parts of a formula), LAMBDA (reusable custom functions).",
    "Financial: PMT/IPMT/PPMT (loan schedule), NPV/IRR/XNPV/XIRR (investment checks), FV/PV, SLN and DB (depreciation).",
    "Checks before posting: ISNUMBER (text numbers), ISBLANK, ISERROR, EXACT (mismatched references).",
  ], "Excel"),
  L(4, "Accounting templates", "Ageing, bank matcher, VAT/GST file, depreciation, loan, payroll, TB mapping.", [
    "Receivables and payables ageing: days = TODAY()-due date; bucket with IFS; summarise with a pivot.",
    "Bank reconciliation matcher: XLOOKUP on amount + date window or reference; flag differences.",
    "VAT and GST working file: tax calculated from net amounts and rates, with checks against invoice totals.",
    "Depreciation schedule (SLN and WDV) and loan amortisation (PMT, IPMT, PPMT).",
    "Payroll sheet with UAE gratuity and India PF/ESI calculations.",
    "Monthly trial balance mapped to P&L and balance sheet lines with SUMIFS on a mapping table.",
  ], "Excel"),
  LIVE(4, 1, "Formulas every accountant uses", {
    explain: ["SUMIFS, COUNTIFS and IFS", "XLOOKUP vs INDEX+MATCH", "Text and date cleanup formulas"],
    practise: ["Build totals by account and month", "Match 50 invoices to payments with XLOOKUP"],
    explore: ["Ask AI to explain a long nested IF and rewrite it with IFS or SWITCH; compare results"],
  }, "Excel"),
  LIVE(4, 2, "Templates: ageing, bank matcher, loan and depreciation", {
    explain: ["Ageing buckets", "Bank matcher logic", "PMT, SLN and DB"],
    practise: ["Build the receivables ageing template live", "Build a 12-month loan schedule"],
    explore: ["Ask AI to audit your ageing formula for edge cases (credit notes, blank dates)"],
  }, "Excel"),
  LAB(4, "Ageing report and bank matcher, audited with AI", "Build both templates; the AI checks and explains every formula.", [
    LAB_CO,
    "You are a formula reviewer and finance trainer. Step 1: give 12 open invoices (customer, invoice no, invoice date, due date, amount, AED) and today's date. Ask the learner for the formulas for days overdue and the ageing bucket, then the bucket totals. Check them by calculating 3 rows yourself.",
    "Step 2: give 10 bank lines and 10 cash book lines with 3 unmatched items and 1 amount difference. Ask for the XLOOKUP-based matcher and the difference flag. Check the logic and point out edge cases (duplicate amounts, dates off by a day).",
    "Step 3: ask the learner to paste any formula they are unsure of; explain it in plain words and suggest a safer version.",
    "Score out of 10.",
  ], "Excel"),
  CHECK(4, "functions and formulas", [
    "Write a SUMIFS that totals 'Rent' for December from a table GL.",
    "What does XLOOKUP return if nothing matches and you give a 4th argument?",
    "EOMONTH(\"15-Feb-2026\",0) returns which date?",
    "Which function lists unique customers that update automatically?",
    "PMT for a loan: what are the three main inputs?",
    "Which function finds numbers stored as text?",
  ]),

  // ---------------- Week 5: Power BI for finance
  L(5, "Getting data in and Power Query in Power BI", "Desktop setup; Excel, CSV, SQL and ERP exports; cleaning and refresh.", [
    "Install Power BI Desktop (Windows). Get Data from Excel, CSV, a folder, SQL or ERP exports.",
    "Power Query in Power BI works like Excel's: clean, merge, append, then Close & Apply.",
    "Build it once on a folder; next month drop the new file in and refresh.",
  ], "Power BI"),
  L(5, "Data modelling", "Fact and dimension tables, relationships, a date table.", [
    "Fact table: transactions (date, account, customer, amount).",
    "Dimension tables: accounts (with P&L mapping), customers, dates.",
    "Relationships: one-to-many from dimension to fact. A proper date table enables time intelligence.",
  ], "Power BI"),
  L(5, "DAX for accountants", "Measures, CALCULATE, time intelligence, margin and variance.", [
    "Measures (calculated on the fly) vs calculated columns (stored per row). Prefer measures for totals.",
    "Sales = SUM(Fact[Amount]); Gross margin % = DIVIDE([Gross profit],[Sales]).",
    "CALCULATE changes the filter: Rent = CALCULATE([Amount], Accounts[Name]=\"Rent\").",
    "Time intelligence: TOTALYTD, SAMEPERIODLASTYEAR, DATESMTD. Month-on-month growth with DIVIDE.",
  ], "Power BI"),
  L(5, "Finance dashboards, publishing and AI in Power BI", "P&L, cash, ageing, budget vs actual; sharing; Copilot and Q&A.", [
    "Dashboard pages: P&L, cash flow, receivables and payables ageing, expense analysis, budget vs actual.",
    "Visuals: cards for KPIs, line and bar charts, matrix for P&L, slicers, drill-through to detail.",
    "Publish to Power BI Service, schedule refresh, share with managers; row-level security so a branch sees only its data.",
    "AI: Q&A and Copilot answer plain-English questions; smart narratives write commentary. Check every figure they quote.",
  ], "Power BI"),
  LIVE(5, 1, "Data in, model and DAX", {
    explain: ["Loading and cleaning ledger exports", "Star schema for finance", "Core DAX measures"],
    practise: ["Build the model for the lab company", "Write Sales, Gross profit, GM% and YTD measures"],
    explore: ["Ask AI to write a budget vs actual variance measure; test it against Excel"],
  }, "Power BI"),
  LIVE(5, 2, "Dashboards and presenting", {
    explain: ["Designing a 3-page finance dashboard", "Publishing and security"],
    practise: ["Build the P&L page together", "Add slicers and drill-through"],
    explore: ["Use Q&A to ask 'top 5 expenses last quarter' and check it", "How would you explain a margin drop to the boss?"],
  }, "Power BI"),
  LAB(5, "Present your dashboard to the AI boss", "Build a 3-page finance dashboard, then answer the AI boss's questions.", [
    LAB_CO,
    "You are the AI boss (General Manager, busy, direct). The learner has built a 3-page Power BI dashboard (P&L, cash and ageing, expenses and budget vs actual) for Al Noor Trading.",
    "First ask them to describe each page and the key numbers (they type them in). Then ask 6 sharp manager questions, one at a time, such as: why did gross margin fall this month, which customers should we stop giving credit, what is our cash runway, which expense grew fastest and why.",
    "Also ask them to write two DAX measures you name (for example YTD sales and month-on-month growth %) and check them.",
    "Judge clarity, accuracy and whether they answered the actual question. Score out of 10 with feedback on presenting.",
  ], "Power BI"),
  CHECK(5, "Power BI for finance", [
    "Fact table or dimension table: the customer list?",
    "Why do you need a date table?",
    "Measure or calculated column for total sales?",
    "Write a DAX measure for gross margin % using DIVIDE.",
    "What does row-level security do?",
    "Copilot says expenses rose 40%. What do you do before reporting it?",
  ]),
];

// --------------------------------------------------------------------------- TERM 2
const term2 = [
  // ---------------- Week 6: AI in accounting
  L(6, "What AI can and can't do in finance", "Generative AI vs machine learning vs rules; where AI fails.", [
    "Rule-based automation: fixed if-then rules (e.g. every DEWA bill goes to Utilities). Reliable, but only for what you wrote.",
    "Machine learning: learns patterns from history (auto-coding, payment prediction).",
    "Generative AI (ChatGPT, Claude, Gemini, Copilot): reads and writes language and documents.",
    "Where AI fails: wrong totals, invented figures, outdated tax rules, confident but wrong entries. You stay responsible for every number.",
  ], "ChatGPT, Claude, Gemini, Copilot"),
  L(6, "Prompting for accountants", "The 4-part prompt and a prompt library.", [
    "Role: 'You are an accounts assistant for a UAE trading company.'",
    "Data: paste the narrations, ledger or figures (anonymised).",
    "Task: 'Write journal entries for each line, with 5% VAT where applicable.'",
    "Output format with checks: 'Return a table: date, Dr account, Cr account, net, VAT, total. Then confirm debits equal credits.'",
    "Library: journal entries from narrations; ledger explanations; variance commentary; client emails; audit query replies.",
  ], "ChatGPT, Claude"),
  L(6, "Checking AI output", "The 5-point check and reconciling back to the ledger.", [
    "1. Totals: do debits equal credits and match the source total?",
    "2. Dates: right period, no invented dates.",
    "3. Accounts: real accounts from our chart of accounts.",
    "4. Tax: right rate, right treatment (standard, zero-rated, exempt, reverse charge).",
    "5. Source document: every line traces to a real document.",
    "Then reconcile the AI result back to the ledger or bank before posting.",
  ]),
  L(6, "AI tools for finance and data privacy", "ChatGPT, Claude, Gemini, Copilot; AI in Zoho Books, Odoo, Tally add-ons; ethics.", [
    "General assistants for daily work: drafting, explaining, analysing.",
    "AI inside accounting software: Zoho Books autoscan and categorisation, Odoo AI, Tally add-ons.",
    "NextAi Accountant: bookkeeping by WhatsApp message.",
    "Privacy: never put client names, bank details, IDs or salaries into public AI tools; anonymise; follow the company AI policy; know UAE and India data protection basics (consent, purpose, security).",
  ], "Zoho Books, Odoo, Tally, NextAi Accountant"),
  LIVE(6, 1, "AI basics and prompting", {
    explain: ["Rules vs ML vs generative AI", "The 4-part prompt"],
    practise: ["Write prompts that turn 10 narrations into journal entries", "Compare answers from two AI tools"],
    explore: ["Ask AI for UAE corporate tax rules; mark what you must verify", "Where would you never use AI in accounts?"],
  }, "ChatGPT, Claude, Gemini"),
  LIVE(6, 2, "Checking AI and working safely", {
    explain: ["The 5-point check", "Anonymising data"],
    practise: ["Check 20 AI-drafted entries together", "Anonymise a customer ledger before using AI"],
    explore: ["Try AI features in Zoho Books or Tally add-ons", "Draft a one-page AI policy for a small firm"],
  }),
  LAB(6, "Find the 3 entries the AI got wrong", "The AI drafts 20 journal entries from Part A transactions; you find its mistakes.", [
    LAB_CO,
    "You play an AI assistant whose work is being checked. Present 20 transactions (narrations) and your drafted journal entries for each, as a numbered table. Deliberately make exactly 3 mistakes of different kinds (for example: wrong VAT amount, expense posted as an asset, wrong party or reversed sides). Don't reveal which.",
    "The learner applies the 5-point check and names the wrong entries with the correction.",
    "Confirm each correct find, say 'not that one' for wrong guesses with a hint after two misses. When all 3 are found or the learner gives up, reveal and explain them.",
    "Then ask: write the prompt you would use next time so the AI makes fewer errors. Review it against the 4-part prompt. Score out of 10.",
  ], "ChatGPT, Claude"),
  CHECK(6, "AI in accounting", [
    "Name the 4 parts of a good accounting prompt.",
    "List the 5-point check for AI output.",
    "Rule, machine learning or generative AI: 'every DEWA bill goes to Utilities'?",
    "Give two ways AI typically fails in finance.",
    "What must you do with a client's bank statement before using a public AI tool?",
  ]),

  // ---------------- Week 7: OCR and document automation
  L(7, "How OCR works and extracting invoice data", "Classic OCR vs AI extraction; fields; tools.", [
    "Classic OCR turns pixels into text; AI document extraction understands fields (supplier, total, tax). Scan quality matters: straight, sharp, full page.",
    "Handles printed bills, handwritten receipts, Arabic and Malayalam text with varying accuracy.",
    "Fields to extract: supplier, TRN or GSTIN, invoice number, date, line items, tax, totals.",
    "Tools: Google Document AI, Azure Document Intelligence, AWS Textract, Nanonets, Zoho Books autoscan, LLM vision models.",
  ], "Document AI, Textract, Nanonets, Zoho Books"),
  L(7, "From document to entry, and controls", "Mapping to ledgers and tax codes, review queues, fake and duplicate bills.", [
    "Map supplier to ledger, tax to tax code; auto-post purchase and expense entries.",
    "Confidence scores: low-confidence fields go to a human review queue.",
    "Controls: duplicate check (supplier + invoice number + amount), fake bill signs, TRN format (15 digits, starts with 100), GSTIN format (15 characters: state code, PAN, entity, Z, check digit), recalculate tax and totals.",
  ]),
  L(7, "Bank statements, other documents and WhatsApp capture", "PDF statements to Excel; receipts, delivery notes, POs; NextAi Accountant.", [
    "Extract PDF bank statements to Excel (Power Query or an OCR tool); check opening + movements = closing.",
    "Receipts, delivery notes and purchase orders feed the three-way match later.",
    "WhatsApp capture: staff snap a bill; NextAi Accountant reads it and posts the entry for approval.",
  ], "NextAi Accountant"),
  LIVE(7, 1, "OCR and extraction", {
    explain: ["OCR vs AI extraction", "Field mapping", "Confidence and review queues"],
    practise: ["Extract 10 sample bills with an OCR tool and an LLM vision model; compare"],
    explore: ["Try a handwritten Malayalam receipt; what fails?"],
  }, "OCR tools, LLM vision"),
  LIVE(7, 2, "Controls and WhatsApp capture", {
    explain: ["Duplicate and fake bill checks", "TRN and GSTIN checks"],
    practise: ["Build an Excel duplicate checker", "Capture a bill via WhatsApp into NextAi Accountant"],
    explore: ["What would make you reject an auto-posted entry?"],
  }, "NextAi Accountant, Excel"),
  LAB(7, "Capture bills and catch the planted errors", "Post OCR-extracted bills and catch duplicates, bad TRNs and wrong tax codes.", [
    LAB_CO,
    "You are the OCR system's output plus a supervisor. Present 15 extracted bills as a table (supplier, TRN or GSTIN, invoice no, date, net, tax, total, suggested ledger, confidence %). Plant: 2 duplicates (one exact, one with a slightly different invoice number format), 1 invalid TRN, 1 wrong tax amount, 1 wrong ledger suggestion, 2 low-confidence fields.",
    "The learner decides for each bill: post, correct then post, or reject, with the journal entry for posted ones.",
    "Check each decision. At the end, list any planted problem they missed and why it matters.",
    "Score out of 10 and suggest one automatic control that would have caught each miss.",
  ], "OCR tools, NextAi Accountant"),
  CHECK(7, "OCR and documents", [
    "What makes a duplicate bill check reliable?",
    "How many digits is a UAE TRN?",
    "What goes to a human review queue?",
    "Name two AI document extraction tools.",
    "How do you check a bank statement extraction is complete?",
  ]),

  // ---------------- Week 8: Payables and receivables follow-up
  L(8, "Accounts receivable with AI", "Credit terms, ageing priorities, the follow-up ladder, reminders with payment links.", [
    "Customer master: credit limit and payment terms. Ageing priority: largest and oldest first.",
    "Follow-up ladder: friendly reminder before due date; reminder on due date; firm at 7 days; call at 15 days; escalation at 30 days.",
    "AI writes reminders by customer and tone, in English, Malayalam or Arabic.",
    "Automated WhatsApp and email reminders with payment links (Razorpay, Stripe, UPI).",
    "Record promises to pay and disputes; match receipts to invoices. Collection dashboard: DSO, overdue %, collected this week.",
  ], "Leadvyne, Razorpay, Stripe"),
  L(8, "Accounts payable", "Three-way match, payment scheduling, supplier statements, approvals, AP dashboard.", [
    "Supplier master and payment terms.",
    "Three-way match: purchase order = delivery note = invoice (quantity and price) before paying.",
    "Payment scheduling by due date, early-payment discount and cash position.",
    "Supplier statement reconciliation; approval workflows and payment runs; AI answers supplier queries.",
    "AP dashboard: DPO, due this week, early-payment discounts available.",
  ], "ERPNext, Excel"),
  L(8, "Bank reconciliation with AI and cash flow forecasting", "Auto-matching rules; 13-week forecast with AI commentary.", [
    "Auto-matching rules: exact amount + reference; recurring items; bank charges; leave unmatched items in a review list.",
    "13-week cash forecast: opening cash + expected receipts (from AR ageing and promises) - planned payments (AP, payroll, VAT) = closing cash each week.",
    "AI writes the commentary: risks, the weeks cash dips, actions.",
  ], "Excel, Zoho Books"),
  LIVE(8, 1, "Receivables follow-up", {
    explain: ["The follow-up ladder", "Writing reminders with AI", "DSO and collection dashboard"],
    practise: ["Write 5 reminders in 3 tones and 2 languages", "Set up a payment link reminder in Leadvyne"],
    explore: ["How would you handle a disputed invoice by WhatsApp?"],
  }, "Leadvyne"),
  LIVE(8, 2, "Payables, bank matching and cash forecast", {
    explain: ["Three-way match", "Payment run planning", "13-week forecast"],
    practise: ["Plan a payment run with limited cash", "Build the 13-week forecast template"],
    explore: ["Ask AI to comment on the forecast; what did it miss?"],
  }, "Excel, ERPNext"),
  LAB(8, "A month of follow-ups with 5 difficult customers", "Run AR follow-ups and an AP payment run in the SimOffice company.", [
    LAB_CO,
    "You play 5 difficult customers of Al Noor Trading, one at a time, each with an overdue invoice: (1) always promises and never pays, (2) disputes the price, (3) says the goods were damaged, (4) is polite but cash-strapped and asks for instalments, (5) is angry about repeated reminders. Stay in character, in the language the learner writes in.",
    "The learner chases each one: firm but polite, records the outcome (promise date, dispute, plan).",
    "Then switch to the AI boss: give 6 supplier invoices due this week and available cash that covers only part. The learner proposes a payment run with reasons (due dates, discounts, relationships).",
    "Feedback on tone, firmness, accuracy and records. Score out of 10.",
  ], "Leadvyne, Excel"),
  CHECK(8, "payables and receivables", [
    "What are the 5 steps of the follow-up ladder?",
    "What is DSO and how is it calculated?",
    "What three documents does a three-way match compare?",
    "Cash is short: which invoices do you pay first?",
    "What goes into a 13-week cash forecast?",
  ]),

  // ---------------- Week 9: VAT, GST and compliance with AI
  L(9, "UAE VAT, corporate tax and e-invoicing", "VAT return working files, reverse charge, corporate tax records, e-invoicing basics.", [
    "VAT return working file: output VAT on sales (by emirate), input VAT on purchases, adjustments, reverse charge on imports and services from abroad (account for output and input VAT).",
    "Corporate tax: 9% above AED 375,000 taxable income; keep records, adjustments and the basis for every figure.",
    "E-invoicing: structured electronic invoices are being phased in; check the Ministry of Finance and FTA for current dates and scope.",
  ], "Excel, Zoho Books"),
  L(9, "India GST and TDS working files", "GSTR-1, GSTR-3B, ITC matching with GSTR-2B; TDS files.", [
    "GSTR-1: outward supplies (B2B by GSTIN, B2C summary, credit notes).",
    "GSTR-3B: monthly summary of outward tax, ITC claimed and tax paid.",
    "Match the purchase register with GSTR-2B: claim ITC only where the supplier's invoice appears; chase the rest.",
    "TDS working file: section, party, PAN, amount, rate, TDS, due date, challan.",
  ], "Excel, Tally Prime"),
  L(9, "AI checks and audit trail", "Wrong tax codes, missing invoices, mismatches; documentation for audits.", [
    "AI checks: tax code vs supplier location, zero-rated sales without export proof, missing invoice numbers in a sequence, 2B mismatches, VAT on exempt items.",
    "Audit trail: link every return figure to the working file, the working file to the ledger, the ledger to documents.",
  ]),
  LIVE(9, 1, "UAE VAT and corporate tax", {
    explain: ["VAT return boxes and working file", "Reverse charge", "Corporate tax records"],
    practise: ["Build the VAT working file from the lab company's registers"],
    explore: ["Ask AI about a reverse charge case; verify against FTA guidance"],
  }, "Excel"),
  LIVE(9, 2, "India GST, TDS and AI checks", {
    explain: ["GSTR-1 and 3B", "2B matching", "TDS working files"],
    practise: ["Match a purchase register with a GSTR-2B extract", "Use AI to flag suspicious tax codes"],
    explore: ["What audit questions would a tax officer ask about your file?"],
  }, "Excel, Tally Prime"),
  LAB(9, "VAT and GST working files with AI checks", "Prepare a VAT and a GST working file; the AI tax reviewer finds the problems.", [
    LAB_CO,
    "You are a tax reviewer. Part 1 (UAE): give a short sales register (8 lines, incl. one zero-rated export and one sale with wrong VAT) and purchase register (8 lines, incl. one import of services needing reverse charge and one bill with no TRN). The learner calculates output VAT, input VAT, reverse charge and net payable, and flags problems.",
    "Part 2 (India): give a purchase register (8 lines) and a GSTR-2B extract (6 lines). The learner works out ITC claimable, ITC to hold, and lists suppliers to chase; then outward tax for GSTR-3B from a 6-line sales register (mix of CGST/SGST and IGST).",
    "Check every figure, show the correct working when wrong.",
    "Score out of 10 and remind them to verify rates and rules on official sites.",
  ], "Excel"),
  CHECK(9, "VAT, GST and compliance", [
    "Import of consulting services into the UAE: what VAT treatment?",
    "Can you claim ITC if the invoice is missing from GSTR-2B?",
    "GSTR-1 vs GSTR-3B: what does each report?",
    "Inter-state sale in India: which GST applies?",
    "What links a return figure to its documents?",
  ]),

  // ---------------- Week 10: Automation with n8n
  L(10, "n8n basics and triggers", "Workflows, nodes, credentials, executions, JSON; schedule, webhook, email, Drive and form triggers.", [
    "n8n is an open-source workflow automation tool, cloud or self-hosted.",
    "A workflow is a chain of nodes; a trigger starts it; credentials store logins; executions show each run.",
    "Data moves between nodes as JSON: {\"invoice\": \"S-1043\", \"amount\": 4200}. Expressions like {{$json.amount}} read it.",
    "Triggers: schedule (daily, month-end), webhook, new email, new file in Google Drive, form submission.",
  ], "n8n"),
  L(10, "Key nodes for finance", "Gmail/Outlook, Sheets/Excel, Drive, HTTP Request, IF, Switch, Merge, Code; WhatsApp; AI nodes.", [
    "Gmail and Outlook, Google Sheets and Excel, Google Drive, HTTP Request (any API), IF and Switch (decisions), Merge, Code (small JavaScript).",
    "WhatsApp messages through the WhatsApp Business API or Leadvyne.",
    "AI Agent and OpenAI or Anthropic nodes to read, classify and write.",
  ], "n8n, Leadvyne"),
  L(10, "Ready-to-use accounting workflows and running safely", "Five workflows and the safety rules.", [
    "Bill arrives by email → OCR extracts data → AI checks it → entry posted to ERPNext or Tally → bill filed in Drive.",
    "Every morning → pull overdue invoices → send WhatsApp reminders → log replies in a sheet.",
    "Month-end → export trial balance → build MIS in Sheets → email the summary to the manager.",
    "Bank statement uploaded → match with ledger → list unmatched items for review.",
    "Supplier statement received → compare with payables → flag differences.",
    "Safety: error handling and alerts, a human approval step before posting or paying, logs, test data before live data, API keys kept in credentials, never in nodes.",
  ], "n8n"),
  LIVE(10, 1, "Your first n8n workflows", {
    explain: ["Nodes, triggers and JSON", "Expressions"],
    practise: ["Build: new row in Sheets → WhatsApp message", "Build: schedule → HTTP request → IF → email"],
    explore: ["What happens when a node fails? Add an error workflow"],
  }, "n8n"),
  LIVE(10, 2, "Bill capture and receivables reminders", {
    explain: ["Bill capture design with approval", "Daily reminder design"],
    practise: ["Build the bill capture workflow up to the approval step", "Build the daily reminder workflow on test data"],
    explore: ["Where must a human approve? What should be logged?"],
  }, "n8n, Leadvyne"),
  LAB(10, "Design and debug two n8n workflows", "Bill capture to entry, and the daily receivables reminder, reviewed by an AI automation lead.", [
    LAB_CO,
    "You are a senior automation engineer reviewing the learner's n8n designs. Workflow 1: bill capture to entry. Ask the learner to list the nodes in order (trigger, extraction, AI check, IF on confidence, approval, posting to ERPNext or Tally, filing in Drive, log), with the key settings for each.",
    "Give a sample JSON output from the extraction node and ask for the expressions they would use to map fields (supplier, TRN, total, VAT) and the IF condition for review.",
    "Workflow 2: daily receivables reminder: schedule, fetch overdue invoices, filter by ladder step, compose message (AI), send via WhatsApp/Leadvyne, log reply.",
    "Then present one failed execution (an error message) and ask them to diagnose it.",
    "Check safety: approval before posting, error alerts, test vs live, credentials. Score out of 10.",
  ], "n8n, Leadvyne, ERPNext"),
  CHECK(10, "n8n automation", [
    "What starts an n8n workflow?",
    "Write the expression for the amount field from the previous node's JSON.",
    "Which node makes a yes/no decision?",
    "Where must a human approve in a bill capture workflow?",
    "Where should API keys be stored in n8n?",
  ]),

  // ---------------- Week 11: Tally, ERPNext and AI accountant workflow
  L(11, "Tally Prime integration", "XML over HTTP, ODBC, Excel import; exports; vouchers from n8n; TDL; controls.", [
    "Tally shares data by XML over HTTP (Tally runs as a server on port 9000), ODBC, and Excel import.",
    "Export masters, vouchers and reports to Excel, Power BI and dashboards.",
    "Import vouchers from Excel and from OCR output; send data from n8n to Tally with XML requests.",
    "TDL basics: what customisations are possible. Common connectors and add-ons, and when to use them.",
    "Controls: backups before imports, duplicate checks, voucher numbering.",
  ], "Tally Prime, n8n"),
  L(11, "ERPNext integration", "Basics, REST API, Data Import, webhooks, connections, server scripts, migration from Tally.", [
    "ERPNext basics: chart of accounts, customers, suppliers, sales and purchase invoices, payment entries.",
    "REST API: API key and secret (header Authorization: token key:secret); read and create records, e.g. /api/resource/Sales Invoice.",
    "Data Import tool for bulk uploads; webhooks send data out when an invoice is submitted.",
    "Connect ERPNext with n8n, WhatsApp and Power BI; server scripts and notifications for simple automations.",
    "Migrating data from Tally to ERPNext: masters first, opening balances, then open items.",
  ], "ERPNext, n8n"),
  L(11, "AI accountant workflow: from upload to Tally sync", "Connect, bulk upload, read handwritten bills, auto-map, one-click sync.", [
    "1. Connect to the accounting tool: link the AI accountant to Tally Prime (or ERPNext, Zoho Books); pull masters (ledgers, groups, parties, stock items, tax codes); open the dashboard (cash, receivables, payables, expense trends).",
    "2. Bulk upload statements and bills: PDF, Excel, images, email forwards, WhatsApp; multi-bank and multi-company; progress tracking and an exceptions list.",
    "3. Read handwritten and poor-quality bills: AI vision reads handwritten bills, thermal receipts and phone photos; low-confidence fields go to review (practice set of 30 Kerala and UAE bills).",
    "4. Auto-map transactions: each bank line and bill to ledger, party and tax code; the AI learns from corrections; rules for rent, salaries, bank charges, utilities; exceptions for new parties, unusual amounts, missing GSTIN/TRN.",
    "5. One-click sync: review and approve, then push vouchers to Tally (XML) or ERPNext (API); duplicate checks; sync log; undo and correction workflow.",
    "Each batch also tests NextAi Accountant and gives feedback on Aiingo's own tool.",
  ], "NextAi Accountant, Tally Prime, ERPNext"),
  L(11, "Other AI possibilities and the automation catalogue", "Anomaly detection, forecasting, close assistant, audit support, agents; rules for every automation.", [
    "Anomaly and fraud detection: unusual payments, split bills, duplicate vendors, new vendors with employee bank details.",
    "Cash flow and sales forecasting; AI month-end close assistant; audit sampling and query replies.",
    "Expense management by WhatsApp; contract and lease reading (IFRS 16 data); voice and chat bookkeeping ('Post AED 500 fuel expense').",
    "AI agents that run a whole task with human approval: collect, post, reconcile, report. Natural-language reporting. Payroll checks and WPS validation. Tax research with source links.",
    "Rules for every automation: a human approves anything that posts entries, pays money or files tax; every automation keeps a log; test on sample data first; never send client data to unapproved tools.",
  ]),
  LIVE(11, 1, "Tally and ERPNext integration", {
    explain: ["Tally XML on port 9000", "ERPNext REST API and webhooks"],
    practise: ["Export Tally data to Power BI", "Create a Sales Invoice in an ERPNext test site through the API from n8n"],
    explore: ["Plan a Tally to ERPNext migration for a small firm"],
  }, "Tally Prime, ERPNext, n8n"),
  LIVE(11, 2, "AI accountant workflow end to end", {
    explain: ["The five steps from upload to sync", "Exceptions and review"],
    practise: ["Process a month of bank statements and bills in NextAi Accountant and sync to Tally"],
    explore: ["Compare with another AI accountant tool: what is faster, what is riskier?"],
  }, "NextAi Accountant, Tally Prime"),
  LAB(11, "Push automated entries into Tally and ERPNext", "Write the Tally XML and ERPNext API request for real entries; the AI integration lead checks them.", [
    LAB_CO,
    "You are an integration lead. Give the learner 3 transactions (a purchase with VAT, a sales invoice, a bank charge). For the first, ask for the Tally XML voucher request (ENVELOPE/HEADER/BODY, voucher type, date, ledger entries with ISDEEMEDPOSITIVE and amounts). For the second, ask for the ERPNext API request (method, URL /api/resource/Sales Invoice, auth header format, JSON body with customer, posting_date, items, taxes).",
    "Check structure, signs, totals and required fields. Explain any error as Tally or ERPNext would report it.",
    "Then ask how they would prevent duplicates and what the sync log should record.",
    "Score out of 10.",
  ], "Tally Prime, ERPNext, n8n"),
  LAB(11, "AI accountant batch: bank lines and bills", "Map a batch of bank lines and bills to ledgers, handle exceptions, approve the sync.", [
    LAB_CO,
    "You are the AI accountant tool plus the reviewer. Show a batch of 12 bank statement lines and 6 bills (two of them 'handwritten' with low-confidence fields) with your suggested ledger, party and tax code for each.",
    "Plant: 2 wrong mappings, 1 duplicate between a bill and a bank line, 1 new party, 1 unusual amount, 1 missing TRN.",
    "The learner reviews each line: approve, correct, or send to exceptions, and says what rule they would add so it maps right next time.",
    "At the end, report time saved vs doing it by hand (ask them to estimate) and what still needed a human. Score out of 10.",
  ], "NextAi Accountant, Tally Prime"),
  CHECK(11, "Tally, ERPNext and AI accountant tools", [
    "On which port does Tally Prime listen for XML requests by default?",
    "Write the ERPNext API URL to create a sales invoice.",
    "What must happen before a one-click sync posts vouchers?",
    "Name three exceptions an AI accountant tool should flag.",
    "Give one fraud signal an anomaly check can find.",
  ]),

  // ---------------- Week 12: Capstone
  L(12, "Capstone brief", "A full month-end close in the AI SimOffice, plus one automated task.", [
    "1. Record the month's transactions, using AI capture where it helps.",
    "2. Reconcile bank accounts, receivables and payables.",
    "3. Post adjustments and prepare final accounts.",
    "4. Prepare the VAT or GST working file.",
    "5. Automate one task end to end in n8n, posting into Tally or ERPNext (bill capture to posting, or the daily receivables reminder).",
    "6. Present the Power BI dashboard and the automation to a coach and the AI boss: what was saved, what was checked, what could go wrong.",
    "Graded by a coach with a rubric. Proof of work goes into your skill passport.",
  ], "Tally Prime, ERPNext, n8n, Power BI", 20),
  LIVE(12, 1, "Capstone clinic", {
    explain: ["Rubric walkthrough", "Common close mistakes"],
    practise: ["Work on your close with coach help", "Fix automation errors together"],
    explore: ["Peer review: swap dashboards and ask a tough question"],
  }),
  LIVE(12, 2, "Capstone presentations", {
    explain: ["How to present to a manager in 5 minutes"],
    practise: ["Each learner presents the close, dashboard and automation"],
    explore: ["What would you automate next in a real job?"],
  }),
  {
    kind: "project", title: "Week 12 · Capstone: month-end close and one automation", minutes: 480, tools: "Tally Prime, ERPNext, n8n, Power BI, Excel",
    summary: "Your full month-end close in the SimOffice company, with one task automated. Coach-graded.",
    content: [
      "Deliverables (upload links in the portal or send to your coach):",
      "• Transaction register and trial balance",
      "• Bank, receivables and payables reconciliations",
      "• Adjustments and final accounts",
      "• VAT or GST working file",
      "• n8n workflow export (JSON) and a short screen recording of it running on test data",
      "• Power BI dashboard (3 pages) and a one-page summary: time saved, checks done, risks",
    ].join("\n"),
  },
  TASK(12, "AI boss review of your capstone", "Present your close and automation to the AI boss before the coach review.", [
    LAB_CO,
    "You are the AI boss (CFO of the SimOffice company). The learner presents their capstone: month-end close figures, reconciliations, VAT/GST file, Power BI dashboard and one n8n automation.",
    "Ask them to summarise each in a few lines (they type the key figures). Then ask 8 hard questions, one at a time: about unexplained balances, cut-off, a reconciliation difference, a tax risk, what the automation does when OCR is wrong, who approves, what the logs show, and what time was saved.",
    "Be demanding but fair. At the end give a readiness verdict (Ready / Almost / Not yet), 3 strengths and 3 fixes before the coach review.",
  ], "AI boss"),
  TASK(12, "AI job interview: accounts officer", "A realistic interview for an accounts officer role in Kerala or the UAE.", [
    "You are a hiring manager interviewing for an Accounts Officer role (ask the learner first: Kerala or UAE company, and the company type). Conduct a 20-minute style interview, one question at a time:",
    "2 background questions; 4 technical questions (journal with VAT/GST, BRS, month-end close, a tax question for the chosen country); 2 Excel/Power BI questions; 2 AI and automation questions (how they check AI output, an automation they built); 1 situation question (a missed deadline or an error found late); then ask if they have questions and discuss expected salary realistically.",
    "Follow up when an answer is vague. At the end, give a hire / maybe / no-hire verdict with specific feedback for each answer and tips for real interviews.",
  ], "AI interviewer"),
];

// Story cards and a game for each lesson (lib/curriculum/acc-play.js).
for (const m of [...term1, ...term2]) if (ACC_PLAY[m.title]) m.play = ACC_PLAY[m.title];

export const ACC_OFFICE = {
  company: "Al Noor Trading",
  where: "Dubai and Kochi",
  boss: "Rahim",
  bossFull: "Rahim",
  bossRole: "Owner, Al Noor Trading",
  avatar: "👨🏽‍💼",
  you: "new accounts assistant",
  brief: "Al Noor Trading is a general trading company in Dubai (VAT registered) owned by Rahim, with a branch, Noor Traders, in Kochi (GST registered). Customers include Zain Stores; suppliers include Gulf Supplies. Amounts in AED or INR.",
  subject: "accounting, Excel, Power BI, AI in finance and this course",
  checks: "debits equal credits, tax at the right rate, totals add up, the right accounts",
  rules: [
    "Show journal entries as Dr and Cr lines, and check that debits equal credits.",
    "Tax rates and rules change: when a rule matters, tell the learner to confirm it on the official FTA, CBIC or GST portal.",
    "If they ask for Malayalam, keep accounting terms in English.",
  ],
};

export const ACC_CURRICULUM = {
  code: "acc", office: ACC_OFFICE,
  summary: "A 12-week course: accounting from the basics, then Excel and Power BI, then doing the same work faster and safer with AI, OCR, n8n, Tally and ERPNext. Two live classes a week, an AI live lab every week, and a capstone month-end close.",
  lab: "Al Noor Trading (Dubai) and Noor Traders (Kochi): a lab company with a year of sample ledgers, bills and bank statements. AI SimOffice with an AI boss, difficult customers and an AI reviewer for every lab.",
  terms: [
    {
      number: 1, weeks: 5,
      title: "Term 1: Accounting, Excel and Power BI (weeks 1-5)",
      description: "Part A (weeks 1-2): accounting basics and the core of the job, done by hand and in Tally Prime, ending with a placement check. Part B (weeks 3-5): Excel and Power BI for accountants, using the lab company's own ledgers.",
      tools: "Tally Prime, Excel, Power Query, Power BI, AI assistants",
      modules: term1,
    },
    {
      number: 2, weeks: 7,
      title: "Term 2: AI and automation in accounting (weeks 6-12)",
      description: "Part C (weeks 6-11): every Term 1 task again with AI: prompting and checking AI, OCR, receivables and payables follow-up, VAT and GST, n8n automation, Tally and ERPNext integration and the AI accountant workflow. Week 12: capstone month-end close, AI boss review and AI job interview.",
      tools: "ChatGPT, Claude, Gemini, Copilot, OCR tools, NextAi Accountant, Zoho Books, n8n, Leadvyne, Tally Prime, ERPNext, Power BI",
      modules: term2,
    },
  ],
};

