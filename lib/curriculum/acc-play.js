// Story and game for every lesson of AI Accounts Officer, shown as swipeable story cards on the student portal.
// The running story: you are the new accounts assistant at Al Noor Trading (Dubai) and its branch Noor Traders (Kochi),
// working for the owner, Rahim. Each lesson opens with something landing on your desk.
// In Term 2 (weeks 6-12) you set up NextAiERP for Rahim and run the same work with AI.
//
// Games:
//   sort:  { type: "sort", prompt, left, right, items: [[text, "L" | "R", why], ...] }  (swipe left or right)
//   entry: { type: "entry", prompt, rounds: [{ event, amount, accounts: [...], dr, cr, why }] }  (drag to debit and credit)
//   pick:  { type: "pick", prompt, rounds: [{ q, options: [...], answer: index, why }] }  (choose the best option)
// Some lessons also have a bonus challenge (CHALLENGES below):
//   spot:  { type: "spot", prompt, header: [...], rows: [[...], ...], wrong: rowIndex, why }  (tap the wrong row)
// Keys are the module titles. Admins can edit any lesson's story and game in the console (Interactive JSON field).

const sort = (prompt, left, right, items) => ({ type: "sort", prompt, left, right, items });
const entry = (prompt, rounds) => ({ type: "entry", prompt, rounds });
const pick = (prompt, rounds) => ({ type: "pick", prompt, rounds });

export const ACC_PLAY = {
  // ------------------------------------------------------------------ intro
  "Intro · Welcome and how this course works": {
    story: "Welcome to Al Noor Trading! Rahim runs a general trading shop in Dubai and a branch, Noor Traders, in Kochi. You've just joined as his new accounts assistant. Every lesson, something lands on your desk.",
    game: sort("Myth or true? Swipe each one.", "Myth", "True", [
      ["AI will do all the accounting, so I can skip the basics", "L", "AI makes mistakes. You learn each task by hand first so you can catch them."],
      ["You do each task by hand first, then with AI", "R", "That's how every week runs: by hand, then faster with AI."],
      ["Every week has two live classes", "R", "One to explain, one to practise and explore together."],
      ["The AI labs mark your answers and explain them", "R", "The AI plays your boss, a customer or a reviewer and checks every answer."],
      ["It's fine to paste a real client's bank details into an AI lab", "L", "Never. Use the lab company's sample data."],
      ["The capstone is a full month-end close", "R", "Week 12: close a month for the lab company, plus one automation."],
    ]),
  },
  "Intro · Job opportunities after this course": {
    story: "Rahim says: \"When you finish, I'll write you a reference. But where will you go next?\" Let's map your career ladder.",
    game: sort("Fresher role or a step up later?", "Start here (fresher)", "Grow into (2-4 years)", [
      ["Accounts assistant", "L", "The classic first role: entries, bills, bank and filing."],
      ["Billing or invoicing executive", "L", "Raising invoices and tracking receipts is a common first job."],
      ["AP or AR executive", "L", "Payables or receivables desks hire freshers who know ageing and follow-up."],
      ["Senior accountant", "R", "Needs a few years of month-end closes behind you."],
      ["Finance automation specialist", "R", "Your AI and n8n skills grow into this once you know the books well."],
      ["Accounts manager", "R", "Leads a team and signs off the close: a later step."],
    ]),
  },
  "Intro · How much time AI and automation save": {
    story: "It's the 1st of the month. Rahim drops 200 supplier bills and three bank statements on your desk: \"Can you finish by Friday?\" With AI, yes, if you know what to hand over.",
    game: sort("Big AI time-saver, or still needs your judgement?", "AI saves big time", "Needs your judgement", [
      ["Typing 200 invoices from PDFs", "L", "OCR and AI extraction read them in minutes. You review."],
      ["Matching 500 bank lines to the books", "L", "Auto-matching handles most lines; you check the leftovers."],
      ["Writing 30 polite payment reminders", "L", "AI drafts them all; you check names and amounts."],
      ["Deciding if a doubtful debt is really bad", "R", "That's a judgement call about the customer, not a typing job."],
      ["Approving a large supplier payment", "R", "Approvals stay with people. That's a control."],
      ["Signing off the VAT return", "R", "You're responsible for the return, whatever tool prepared it."],
    ]),
  },

  // ------------------------------------------------------------------ week 1
  "Week 1 · What accounting is and why it matters": {
    story: "Day one. Rahim hands you a pile: \"Book all of these as shop expenses.\" Look closer. Some of them are his family's bills.",
    game: sort("Shop expense or Rahim's personal cost?", "Business expense", "Owner's personal (drawings)", [
      ["Shop rent in Deira", "L", "The shop is the business, so its rent is a business expense."],
      ["Rahim's family flat rent", "R", "Business entity: the owner's home costs are drawings, not expenses."],
      ["Fuel for the delivery van", "L", "The van serves the business."],
      ["Rahim's children's school fees", "R", "Personal, even if paid from the shop account. Book it as drawings."],
      ["Warehouse electricity bill", "L", "Used to run the business."],
      ["Family holiday flight tickets", "R", "Personal: drawings."],
    ]),
  },
  "Week 1 · The accounting equation": {
    story: "Rahim asks: \"What do we own, and what do we owe?\" Assets = Liabilities + Capital. Sort his list so the equation balances.",
    game: sort("Something we own, or something we owe?", "Asset (we own)", "Liability (we owe)", [
      ["Cash in the bank", "L", "Money the business holds: an asset."],
      ["Stock of goods in the warehouse", "L", "Goods for sale are an asset."],
      ["Loan from the bank", "R", "We must repay it: a liability."],
      ["Amount owed to Gulf Supplies", "R", "A supplier we haven't paid: a liability (creditor)."],
      ["Money Zain Stores owes us", "L", "A customer who owes us: an asset (debtor)."],
      ["VAT collected, not yet paid to the FTA", "R", "It belongs to the government until we pay it: a liability."],
    ]),
  },
  "Week 1 · Types of accounts and the golden rules": {
    story: "Rahim's old accountant left notes saying \"Dr what comes in, Cr what goes out.\" Time to use the golden rules on today's transactions.",
    game: entry("Drag each account to the debit or credit side.", [
      { event: "Paid shop rent in cash", amount: "AED 8,000", accounts: ["Rent", "Cash", "Capital", "Sales"], dr: "Rent", cr: "Cash", why: "Nominal: debit all expenses (Rent). Real: credit what goes out (Cash)." },
      { event: "Received commission into the bank", amount: "AED 1,200", accounts: ["Bank", "Commission received", "Rent", "Purchases"], dr: "Bank", cr: "Commission received", why: "Real: debit what comes in (Bank). Nominal: credit all income (Commission)." },
      { event: "Bought office furniture, paid by bank", amount: "AED 6,500", accounts: ["Furniture", "Bank", "Purchases", "Capital"], dr: "Furniture", cr: "Bank", why: "Real: debit what comes in (Furniture), credit what goes out (Bank). Furniture isn't Purchases: it's not stock for sale." },
    ]),
  },
  "Week 1 · Double-entry bookkeeping": {
    story: "Al Noor Trading's first week: Rahim puts in his money, buys stock and makes the first sale. Every transaction has two sides. Your job is to find them.",
    game: entry("Every entry has a debit and a credit. Drag them into place.", [
      { event: "Rahim brings cash into the business", amount: "AED 50,000", accounts: ["Cash", "Capital", "Sales", "Loan"], dr: "Cash", cr: "Capital", why: "Cash comes in (debit). The business now owes Rahim his capital (credit)." },
      { event: "Bought goods on credit from Gulf Supplies", amount: "AED 12,000", accounts: ["Purchases", "Gulf Supplies", "Cash", "Sales"], dr: "Purchases", cr: "Gulf Supplies", why: "Purchases is an expense (debit). Gulf Supplies is the giver, now a creditor (credit)." },
      { event: "Sold goods for cash", amount: "AED 3,000", accounts: ["Cash", "Sales", "Purchases", "Capital"], dr: "Cash", cr: "Sales", why: "Cash comes in (debit). Sales is income (credit)." },
    ]),
  },
  "Week 1 · Source documents": {
    story: "A courier drops a stack of papers. Rahim says: \"No entry without a document.\" Sort them before you book anything.",
    game: sort("Does it belong to the sales side or the purchase side?", "Sales side", "Purchase side", [
      ["Tax invoice we issued to Zain Stores", "L", "We sold, so it's a sales document."],
      ["Bill from Gulf Supplies", "R", "We bought, so it's a purchase document."],
      ["Delivery note for goods we sent out", "L", "Proves our goods left to a customer."],
      ["Purchase order we sent to a supplier", "R", "Our order to buy."],
      ["Credit note we gave a customer for returned goods", "L", "It reduces a sale: sales returns."],
      ["Goods received note for stock that arrived", "R", "Proves the purchased stock arrived."],
    ]),
  },
  "Week 1 · Journal and ledger": {
    story: "Rahim pays a supplier and a customer finally pays up. Journal it first, then post to the ledgers.",
    game: entry("Make the journal entry for each event.", [
      { event: "Stock bought on credit from Gulf Supplies, invoice GS-221", amount: "AED 7,500", accounts: ["Purchases", "Gulf Supplies", "Bank", "Sales"], dr: "Purchases", cr: "Gulf Supplies", why: "Purchases debit; the supplier is credited until paid." },
      { event: "Paid Gulf Supplies in full by bank", amount: "AED 12,000", accounts: ["Gulf Supplies", "Bank", "Purchases", "Capital"], dr: "Gulf Supplies", cr: "Bank", why: "Paying clears the creditor (debit the supplier); money leaves the bank (credit)." },
      { event: "Zain Stores paid us by bank transfer", amount: "AED 5,000", accounts: ["Bank", "Zain Stores", "Sales", "Cash"], dr: "Bank", cr: "Zain Stores", why: "Money into the bank (debit); the debtor's balance goes down (credit Zain Stores). Not Sales: that was booked when we invoiced." },
    ]),
  },
  "Week 1 · Subsidiary books": {
    story: "Recording every small entry in one journal is slow. Rahim's shop uses a cash book and day books. Where does each one go?",
    game: sort("Cash book or a day book?", "Cash book", "Sales / purchase / returns book", [
      ["Cash sale of AED 500", "L", "Cash moved, so it goes in the cash book."],
      ["Credit sale to Zain Stores", "R", "No cash yet: sales book."],
      ["Rent paid by cheque", "L", "Bank column of the cash book."],
      ["Credit purchase from Gulf Supplies", "R", "No cash yet: purchase book."],
      ["Taxi fare from petty cash", "L", "Petty cash book (a kind of cash book)."],
      ["Goods returned by a credit customer", "R", "Sales returns book."],
    ]),
  },
  "Week 1 · Trial balance": {
    story: "Month end. The trial balance balances, and Rahim smiles. But you know a balanced TB can still hide mistakes.",
    game: sort("What happens to the trial balance?", "Still balances (hidden error)", "Won't balance", [
      ["A transaction was missed completely", "L", "Error of omission: neither side was posted, so the totals still agree."],
      ["The debit was posted, the credit forgotten", "R", "One-sided posting: the totals differ."],
      ["Rent booked to the Salaries account", "L", "Wrong account, right amounts on both sides: it still balances."],
      ["AED 540 posted as 450 on one side only", "R", "One side is wrong, so the totals differ by 90."],
      ["The same wrong amount on both sides", "L", "Error of original entry: it balances, but it's wrong."],
      ["A ledger column was added up wrong", "R", "Casting error: the balance carried to the TB is wrong."],
    ]),
  },

  // ------------------------------------------------------------------ week 2
  "Week 2 · Accounts receivable and payable": {
    story: "Rahim asks: \"Who owes us, and who do we owe?\" Your ageing report starts with sorting the list right.",
    game: sort("Receivable or payable?", "Receivable (they owe us)", "Payable (we owe them)", [
      ["Zain Stores bought on 30-day credit", "L", "A customer who owes us."],
      ["Electricity bill received, not yet paid", "R", "We owe the utility."],
      ["Gulf Supplies' bill due next week", "R", "We owe the supplier."],
      ["Commission we earned, not yet received", "L", "Someone owes us."],
      ["March staff salary, unpaid", "R", "We owe the staff."],
      ["Customer invoice 60 days overdue", "L", "Still a receivable, and time to follow up."],
    ]),
  },
  "Week 2 · Bank reconciliation statement": {
    story: "The bank statement says AED 41,250. The cash book says AED 43,900. Rahim wants to know why before lunch.",
    game: sort("Fix the cash book, or wait for the bank?", "Update the cash book", "Timing (bank will catch up)", [
      ["Bank charges of AED 25", "L", "The bank already took them; book them in the cash book."],
      ["Cheque issued, not yet presented", "R", "The supplier hasn't banked it yet: a timing difference."],
      ["Deposit made on the 31st, not yet credited", "R", "Deposit in transit: the bank will show it next month."],
      ["Interest credited by the bank", "L", "Book it in the cash book."],
      ["Customer paid straight into the bank, not recorded", "L", "We didn't know: book it now."],
      ["Cheque deposited late on the last day", "R", "It will clear in the next statement."],
    ]),
  },
  "Week 2 · Inventory basics": {
    story: "Stock count day at the warehouse. Rahim asks: \"Why is closing stock lower than last month?\" Track what moved it.",
    game: sort("Does it raise or lower closing stock?", "Raises stock", "Lowers stock", [
      ["Goods purchased from Gulf Supplies", "L", "More goods in the warehouse."],
      ["Goods sold to Zain Stores", "R", "Goods left the warehouse."],
      ["Damaged goods written off", "R", "They're gone from usable stock."],
      ["Goods returned by a customer", "L", "They come back into stock."],
      ["Goods returned to a supplier", "R", "They leave our warehouse."],
      ["Free samples given away", "R", "Stock out, with no sale."],
    ]),
  },
  "Week 2 · Fixed assets and depreciation": {
    story: "Rahim bought a van, an air conditioner and some printer ink this month. \"Expense all of it?\" Not so fast.",
    game: sort("Capital (fixed asset) or revenue (expense)?", "Fixed asset", "Expense", [
      ["New delivery van", "L", "Used for years: capitalise it and depreciate it."],
      ["Fuel for the van", "R", "Used up now: an expense."],
      ["New air conditioner for the shop", "L", "Lasts years: a fixed asset."],
      ["Repair of the air conditioner", "R", "Keeps it working: an expense."],
      ["Laptop for the accounts desk", "L", "A fixed asset (computer equipment)."],
      ["Printer ink", "R", "A consumable: an expense."],
    ]),
  },
  "Week 2 · Adjustments and accruals": {
    story: "March close. Some bills are paid early and some haven't arrived yet. Rahim wants March's profit to be right.",
    game: sort("Prepaid (asset) or outstanding (liability)?", "Prepaid (asset)", "Outstanding (liability)", [
      ["Rent paid in March for April", "L", "Paid ahead for a future month: prepaid."],
      ["March salary to be paid on 5 April", "R", "Belongs to March, unpaid: outstanding."],
      ["Annual insurance paid, 9 months still to run", "L", "The unused part is prepaid."],
      ["March electricity, the bill comes in April", "R", "Accrue it in March: outstanding."],
      ["Next year's software subscription, paid now", "L", "Prepaid."],
      ["This year's audit fee, not yet paid", "R", "Outstanding: accrue it."],
    ]),
  },
  "Week 2 · Final accounts": {
    story: "Rahim's bank wants final accounts for a loan. Each balance from the trial balance goes to one place. Which one?",
    game: sort("Profit and loss, or balance sheet?", "Profit and loss", "Balance sheet", [
      ["Sales", "L", "Income: profit and loss."],
      ["Rent expense", "L", "Expense: profit and loss."],
      ["Bank balance", "R", "An asset: balance sheet."],
      ["Depreciation for the year", "L", "An expense: profit and loss."],
      ["Bank loan", "R", "A liability: balance sheet."],
      ["Capital", "R", "Owner's equity: balance sheet."],
    ]),
  },
  "Week 2 · Payroll basics": {
    story: "Payday in two places: Dubai staff and Kochi staff. The rules are different. Rahim asks you to check which rule applies where.",
    game: sort("UAE or India?", "UAE", "India", [
      ["Salaries paid through WPS", "L", "The UAE Wage Protection System."],
      ["End-of-service gratuity", "L", "UAE labour law gratuity."],
      ["PF contribution of 12%", "R", "India Provident Fund."],
      ["ESI for lower-paid staff", "R", "India Employees' State Insurance."],
      ["TDS deducted on salary", "R", "India income tax at source."],
      ["No personal income tax on salary", "L", "The UAE doesn't tax salaries. Confirm current rules on official sites."],
    ]),
  },
  "Week 2 · Tax basics": {
    story: "Dubai files VAT, Kochi files GST, and Rahim keeps mixing them up. Sort the terms so he doesn't.",
    game: sort("UAE or India?", "UAE", "India", [
      ["VAT at 5%", "L", "The UAE standard VAT rate."],
      ["GSTR-3B return", "R", "India's GST summary return."],
      ["Corporate tax at 9% above AED 375,000", "L", "UAE corporate tax."],
      ["GSTIN", "R", "India's GST registration number."],
      ["TRN", "L", "The UAE tax registration number."],
      ["TDS on a contractor payment", "R", "India's tax deducted at source."],
    ]),
  },
  "Week 2 · Month-end close checklist": {
    story: "First month-end close. Rahim's nephew offers \"shortcuts\" to finish early. Which are real close steps?",
    game: sort("A real close step, or don't do it?", "Close step ✔", "Don't do it ✘", [
      ["Bank reconciliation", "L", "Every close starts with cash."],
      ["Accrue unpaid expenses", "L", "So the month's costs are complete."],
      ["Book depreciation", "L", "A standard month-end entry."],
      ["Edit last year's signed accounts", "R", "Never. Fix errors in the current period with an adjustment."],
      ["Delete an invoice so the bank matches", "R", "That hides the real difference. Investigate it."],
      ["Review the receivables ageing", "L", "Spot bad debts and follow-ups."],
    ]),
  },
  "Week 2 · Ethics and controls": {
    story: "A new supplier emails: \"Urgent, pay today to our new bank account.\" Rahim is travelling. Good controls protect you here.",
    game: sort("Good control or red flag?", "Good control", "Red flag", [
      ["Two signatures for payments over AED 20,000", "L", "Segregation of duties."],
      ["The same person creates and approves payments", "R", "No second check: fraud risk."],
      ["Sharing the bank password on WhatsApp", "R", "Never share credentials."],
      ["Supplier bank changes confirmed by a phone call", "L", "Stops fake-invoice fraud."],
      ["Backdating a bill because the boss asked", "R", "That's falsifying records."],
      ["Monthly supplier statement reconciliation", "L", "Catches missing or duplicate bills."],
    ]),
  },

  // ------------------------------------------------------------------ week 3
  "Week 3 · Excel essentials": {
    story: "Rahim's sales sheet breaks every time someone copies a formula down. The VAT rate cell keeps moving. Time to fix the references.",
    game: sort("When you copy the formula, does this part move or stay fixed?", "Moves (relative)", "Stays fixed (absolute)", [
      ["B2", "L", "No $ signs: it shifts as you copy."],
      ["$F$1", "R", "$ before the column and row locks it."],
      ["The VAT rate cell everyone uses", "R", "Lock it, or use a name like VAT_Rate."],
      ["Each row's own quantity", "L", "It should move row by row."],
      ["A named range like VAT_Rate", "R", "Names always point to the same cell."],
      ["C5", "L", "Relative."],
    ]),
  },
  "Week 3 · Data entry and cleanup": {
    story: "Kochi sent their customer export. Some names have extra spaces, dates are text, and one invoice appears twice. Clean before you analyse.",
    game: sort("Ready to use, or clean it first?", "Ready", "Clean it first", [
      ["Zain Stores", "L", "Clean text."],
      ["\"  zain stores \" with extra spaces", "R", "TRIM it and fix the capitals."],
      ["A date stored as text \"12/03/2026\"", "R", "Convert to a real date (Text to Columns or DATEVALUE)."],
      ["1250.00 stored as a number", "L", "Good: a number."],
      ["Invoice INV-104 listed twice", "R", "Remove the duplicate."],
      ["Customer code ZS001", "L", "Consistent code."],
    ]),
  },
  "Week 3 · Tables, sorting, filtering and conditional formatting": {
    story: "Rahim wants to see only Zain Stores' invoices, and the late ones in red. Which tool does what?",
    game: sort("Filter or sort, or conditional formatting?", "Filter or sort", "Conditional formatting", [
      ["Show only Zain Stores' invoices", "L", "Filter."],
      ["Highlight invoices over 90 days in red", "R", "Conditional formatting rule."],
      ["List customers from A to Z", "L", "Sort."],
      ["Colour negative balances", "R", "Conditional formatting."],
      ["Show only March", "L", "Filter (or a slicer on a table)."],
      ["Data bars on sales amounts", "R", "Conditional formatting."],
    ]),
  },
  "Week 3 · Pivot tables and pivot charts": {
    story: "\"Sales by customer, by month, on one page. In 5 minutes.\" A pivot table does it. Where does each field go?",
    game: sort("Rows or columns (group by), or values (sum or count)?", "Rows / columns", "Values", [
      ["Customer name", "L", "Group by customer."],
      ["Invoice amount", "R", "Sum it."],
      ["Month", "L", "Group by month (columns)."],
      ["Number of invoices", "R", "A count."],
      ["Expense category", "L", "Group by category."],
      ["VAT amount", "R", "Sum it."],
    ]),
  },
  "Week 3 · Power Query basics": {
    story: "Every month you download 12 bank CSVs and clean them the same way. Rahim asks: \"Can't it just refresh?\" It can.",
    game: sort("A repeatable Power Query step, or a manual one-off?", "Power Query (repeats)", "Manual in the sheet", [
      ["Append 12 monthly bank CSVs from a folder", "L", "Folder query: drop new files in and refresh."],
      ["Remove blank rows on every import", "L", "A saved step that runs each refresh."],
      ["A one-off note typed in a cell", "R", "Manual."],
      ["Merge the customer list with invoices", "L", "A merge query."],
      ["A manual adjustment typed by hand", "R", "Manual, so document it."],
      ["Change a column's type to date", "L", "A saved step."],
    ]),
  },
  "Week 3 · Protection, review and Excel with AI": {
    story: "You ask AI for a formula and get nonsense. The problem is the prompt. Which prompts will work?",
    game: sort("Good prompt, or weak or unsafe?", "Good prompt", "Weak or unsafe", [
      ["\"Write a formula: sum column D where B is 'Zain Stores' and C is in March 2026\"", "L", "Clear columns, condition and goal."],
      ["\"fix my excel\"", "R", "No context: AI will guess."],
      ["\"XLOOKUP the price for the code in A2 from table Prices; return 0 if missing\"", "L", "Specific, with the fallback."],
      ["Pasting a client's full bank statement with account numbers", "R", "Unsafe: mask private data."],
      ["\"Explain this formula step by step: =SUMIFS(D:D,B:B,\"Zain\")\"", "L", "A great way to learn."],
      ["\"make a formula\"", "R", "Too vague."],
    ]),
  },

  // ------------------------------------------------------------------ week 4
  "Week 4 · Maths, counting and logic functions": {
    story: "Rahim fires off questions: \"How much did Zain buy? How many bills are overdue?\" Pick the right function fast.",
    game: sort("Total (SUMIFS) or count (COUNTIFS)?", "SUMIFS (total)", "COUNTIFS (how many)", [
      ["Total sales to Zain Stores", "L", "An amount: SUMIFS."],
      ["How many invoices are overdue", "R", "A number of items: COUNTIFS."],
      ["Total VAT in March", "L", "SUMIFS with a date condition."],
      ["Number of customers in Dubai", "R", "COUNTIFS."],
      ["Unpaid bills total from Gulf Supplies", "L", "SUMIFS."],
      ["How many bills are over AED 10,000", "R", "COUNTIFS with \">10000\"."],
    ]),
  },
  "Week 4 · Lookup and text functions": {
    story: "Two sheets that don't talk to each other, and messy codes like \"INV-2041\". Lookups and text functions to the rescue.",
    game: sort("Lookup or text function?", "XLOOKUP (find it)", "Text function", [
      ["Find a customer's credit limit by code", "L", "XLOOKUP."],
      ["Pull \"INV\" out of \"INV-2041\"", "R", "LEFT."],
      ["Get the price of item code A12", "L", "XLOOKUP."],
      ["Remove extra spaces from names", "R", "TRIM."],
      ["Find the supplier name for a TRN", "L", "XLOOKUP."],
      ["Join first and last name", "R", "TEXTJOIN or &."],
    ]),
  },
  "Week 4 · Date, dynamic array, financial and check functions": {
    story: "Rahim's new loan, due dates and depreciation all in one sheet. Which function family do you reach for?",
    game: sort("Date function or financial function?", "Date", "Financial", [
      ["Last day of the month", "L", "EOMONTH."],
      ["Monthly loan instalment", "R", "PMT."],
      ["Working days between two dates", "L", "NETWORKDAYS."],
      ["Straight-line depreciation per year", "R", "SLN."],
      ["Due date 30 days after the invoice", "L", "Invoice date + 30, or WORKDAY."],
      ["Return on irregular cash flows", "R", "XIRR."],
    ]),
  },
  "Week 4 · Accounting templates": {
    story: "You're building Rahim a toolkit of templates. Which one answers each question?",
    game: sort("Ageing report or bank matcher?", "Ageing report", "Bank matcher", [
      ["Which customers are 90+ days late", "L", "Ageing."],
      ["Match bank lines to cash book entries", "R", "Bank matcher."],
      ["Buckets: 0-30, 31-60, 61-90, 90+", "L", "Ageing."],
      ["Payments in the books but not on the statement", "R", "Bank matcher."],
      ["The overdue chase list", "L", "Ageing."],
      ["Bank charges not yet booked", "R", "Bank matcher."],
    ]),
  },

  // ------------------------------------------------------------------ week 5
  "Week 5 · Getting data in and Power Query in Power BI": {
    story: "Rahim wants a dashboard on his phone. First, get Dubai's and Kochi's messy exports into Power BI.",
    game: sort("Clean it in Power Query, or build it in the report?", "Power Query", "Report", [
      ["Remove junk header rows from the bank export", "L", "Cleaning: Power Query."],
      ["Bar chart of sales by month", "R", "A visual: report."],
      ["Turn text dates into real dates", "L", "Power Query."],
      ["Slicer for branch", "R", "Report."],
      ["Append the Kochi and Dubai files", "L", "Power Query."],
      ["Card showing total sales", "R", "Report."],
    ]),
  },
  "Week 5 · Data modelling": {
    story: "The dashboard shows wrong totals. The problem isn't the chart: it's the model. Fact or dimension?",
    game: sort("Fact table or dimension table?", "Fact (events, many rows)", "Dimension (lists to slice by)", [
      ["Every sales invoice line", "L", "Transactions: fact."],
      ["Customer list", "R", "Describes who: dimension."],
      ["Every bank transaction", "L", "Fact."],
      ["Date table", "R", "Dimension: slice by month and year."],
      ["Chart of accounts", "R", "Dimension."],
      ["General ledger entries", "L", "Fact."],
    ]),
  },
  "Week 5 · DAX for accountants": {
    story: "Rahim asks for margin %, last year's sales and budget variance. Measures or columns?",
    game: sort("Measure or calculated column?", "Measure", "Calculated column", [
      ["Total Sales = SUM(Sales[Amount])", "L", "Aggregates on the fly: measure."],
      ["Gross margin %", "L", "A ratio of totals: measure."],
      ["Line amount = Qty × Price", "R", "Per row: column (or do it in Power Query)."],
      ["Sales last year (SAMEPERIODLASTYEAR)", "L", "Time intelligence: measure."],
      ["Invoice month from the invoice date", "R", "Per row: column."],
      ["Budget vs actual variance", "L", "Measure."],
    ]),
  },
  "Week 5 · Finance dashboards, publishing and AI in Power BI": {
    story: "Your dashboard is ready for Rahim's Monday meeting. Would he understand it in 10 seconds?",
    game: sort("Good dashboard choice or bad?", "Good", "Bad", [
      ["One page: sales, cash, ageing, budget vs actual", "L", "The key numbers at a glance."],
      ["15 pie charts on one page", "R", "Too much: nobody can read it."],
      ["Titles with the period: \"Sales, March 2026\"", "L", "Clear context."],
      ["3D charts with no labels", "R", "Hard to read."],
      ["Slicers for branch and month", "L", "Easy filtering."],
      ["Publishing the report publicly on the web", "R", "Finance data must stay private."],
    ]),
  },

  // ------------------------------------------------------------------ week 6
  "Week 6 · AI accounting and what stays your job": {
    story: "Term 2 starts with news: Rahim has signed up for NextAiERP. \"So the AI does the accounts now and I can stop paying you?\" he jokes. Show him what the AI does, and what still needs you.",
    game: sort("NextAiERP does it, or still your job?", "NextAiERP does it", "Still your job", [
      ["Reading 80 supplier bills that came in on WhatsApp", "L", "Capture and reading are machine work. You review what it read."],
      ["Mapping this month's DEWA bill to Electricity and water", "L", "A mapping it has learnt from the company's own ledger list."],
      ["Sending Rahim the morning list of who owes us", "L", "The daily receivables report goes out on its own."],
      ["Approving the vouchers before they reach Tally", "R", "NextAiERP never posts without the accountant's approval."],
      ["Deciding if Rahim's family flight is a business expense", "R", "A judgement call: the business entity rule from week 1."],
      ["Answering the auditor about the year's books", "R", "Responsibility stays with the accountant, whatever tool did the work."],
    ]),
  },
  "Week 6 · The 5-step loop and the 5-point AI check": {
    story: "The first bill arrives in NextAiERP: a WhatsApp photo from the Gulf Supplies driver. Rahim watches over your shoulder as it goes through capture, read, map, check, post.",
    game: pick("Follow the bill through the loop.", [
      { q: "The driver's photo has just landed in NextAiERP. Which step of the loop is that?", options: ["Capture", "Map", "Post"], answer: 0, why: "Capture is the document coming in: WhatsApp, email, upload, statement or order sheet. Reading and mapping come next." },
      { q: "The AI read the bill as AED 4,000 + VAT 200 = AED 4,020. Which point of the check catches it?", options: ["Dates", "Totals", "Source document"], answer: 1, why: "4,000 + 200 = 4,200, not 4,020. The totals check makes sure lines and tax add up before anything posts." },
      { q: "The AI mapped the bill to 'Supplies expense', a ledger that isn't in Al Noor's chart of accounts. What do you do?", options: ["Approve it: the AI knows best", "Create that ledger so the entry fits", "Remap it to the real ledger, Purchases, then approve"], answer: 2, why: "The accounts check: entries use the company's own ledgers. Don't create ledgers to fit a mistake; correct the mapping." },
      { q: "Everything checks out. When does the voucher reach Tally?", options: ["As soon as the AI has read it", "After you approve it"], answer: 1, why: "Post is the last step and happens only after the accountant approves. NextAiERP never posts without it." },
    ]),
  },
  "Week 6 · Prompting for accountants and data privacy": {
    story: "A new trainee wants to paste Kochi's salary sheet into a free chatbot \"to check the PF\". Rahim asks you to set the rules on what goes into public AI tools.",
    game: sort("Safe for a public AI tool, or keep it inside the company's systems?", "Safe (anonymised)", "Keep it private", [
      ["Ten bank narrations with names replaced by Customer A, B and C", "L", "Anonymised: no names, no account numbers."],
      ["Rahim's personal IBAN and account number", "R", "Bank details never go into public tools."],
      ["A general question: how does reverse charge work on imported services?", "L", "No client data at all."],
      ["The Kochi salary list with staff names and PAN numbers", "R", "Named salaries and ID numbers stay private."],
      ["The NextAiERP login and the Zoho Books API key", "R", "Credentials never leave the company's systems."],
      ["A made-up practice invoice from the lab company", "L", "Practice data is safe to use."],
    ]),
  },
  "Week 6 · NextAiERP setup: company, WhatsApp, users and approvers": {
    story: "Setup day. Rahim drops his trade licence, VAT certificate and Noor Traders' GST certificate on your desk: \"Put us into NextAiERP. And I approve anything big.\"",
    game: pick("Set up the company right the first time.", [
      { q: "The form shows Al Noor's TRN as 10034567891230. What's wrong?", options: ["Nothing: it starts with 100", "It has 14 digits; a UAE TRN has 15", "A TRN should start with 200"], answer: 1, why: "A UAE TRN has 15 digits and starts with 100. This one has 14, so a digit is missing. Check the VAT certificate before saving." },
      { q: "Which GSTIN has the right format for Noor Traders in Kochi?", options: ["29ABCDE1234F1Z5", "32ABCDE1234F1Z5", "32ABCDE1234F1Z"], answer: 1, why: "Kerala's state code is 32, and a GSTIN has 15 characters: state code, 10-character PAN, entity number, Z and a check character. 29 is Karnataka; the last one has only 14 characters." },
      { q: "Who should approve a new supplier's first bill of AED 30,000?", options: ["Rahim, as he asked", "The staff member who sent the bill", "Nobody: the AI checks it"], answer: 0, why: "Approval rules set who approves what, by amount and type. Rahim wants anything big and every new supplier; a sender never approves their own document." },
      { q: "Which access fits the external auditor?", options: ["Accountant access, so they can fix entries", "Owner access, so they see everything", "Read-only access to the books and documents"], answer: 2, why: "Role-based access: the auditor sees what they need to audit but doesn't post or approve." },
    ]),
  },
  "Week 6 · Connect your software and pull ledgers and parties": {
    story: "Al Noor runs on Tally Prime, Rahim's cousin uses BUSY, and a friend in Sharjah is on Xero. \"Will NextAiERP work with all of them?\" Yes, but not all the same way.",
    game: sort("How does NextAiERP connect: API sync, or an import file?", "API / direct sync", "Import file", [
      ["Zoho Books", "L", "Zoho Books API: invoices, bills, payments, contacts and bank transactions sync after approval."],
      ["BUSY", "R", "An Excel import file in BUSY's format, for vouchers and masters."],
      ["Xero", "L", "Xero API: invoices, bills, payments and bank transactions."],
      ["Tally ERP 9", "R", "An XML import file for vouchers and masters."],
      ["Marg", "R", "An Excel or CSV import file for vouchers."],
      ["Odoo", "L", "Odoo API: invoices, bills, payments and journals."],
    ]),
  },

  // ------------------------------------------------------------------ week 7
  "Week 7 · Invoicing by WhatsApp and from orders": {
    story: "7:40 am. Rahim WhatsApps from the warehouse: \"Invoice Zain Stores 25 boxes at 400.\" NextAiERP has already drafted it. Before you approve, check it.",
    game: pick("Check the drafts before you approve.", [
      { q: "The draft shows 25 boxes × AED 400. What should the total be with 5% VAT?", options: ["AED 10,000", "AED 10,400", "AED 10,500"], answer: 2, why: "25 × 400 = 10,000 net; 5% VAT = 500; total AED 10,500." },
      { q: "Kochi gets the same kind of message for a customer in Thrissur. What GST goes on the draft?", options: ["CGST + SGST", "IGST", "No GST"], answer: 0, why: "Kochi and Thrissur are both in Kerala: an intra-state sale, so CGST + SGST." },
      { q: "The draft is addressed to 'Zain Store LLC', a different customer from Zain Stores. What do you do?", options: ["Approve: the names are close enough", "Correct the customer to Zain Stores, then approve"], answer: 1, why: "Similar names are a common AI slip. Fix the party before approval or the receivable sits on the wrong customer." },
      { q: "Zain Stores emails a 12-line purchase order. What's the fastest safe way to invoice it?", options: ["Upload the PO, let AI draft the invoice, check it against the PO and approve", "Type all 12 lines into a new invoice", "Forward the PO to the customer as the invoice"], answer: 0, why: "Invoice from orders: AI turns an order sheet, PO or email into a draft. You still check quantities and rates against the PO." },
    ]),
  },
  "Week 7 · Sending invoices and e-invoice readiness": {
    story: "Zain Stores' accountant calls: \"Your invoice has no TRN on it. We can't claim the VAT.\" Rahim asks you to make sure no invoice leaves without the right fields.",
    game: sort("Ready to issue, or held for a missing field?", "Ready to issue", "Held: fix first", [
      ["Kochi B2B invoice with GSTIN, place of supply Kerala and HSN codes", "L", "All the readiness fields are there."],
      ["Kochi B2B invoice with no HSN code on the items", "R", "HSN is required: add it to the item master."],
      ["Dubai tax invoice showing our TRN, the VAT rate and the VAT amount", "L", "The key UAE tax invoice fields are there."],
      ["Invoice to a Chennai customer with the place of supply left blank", "R", "Place of supply decides CGST + SGST or IGST. It can't be blank."],
      ["B2B invoice to a GST-registered customer, but their GSTIN is missing", "R", "Without the customer's GSTIN the B2B invoice isn't ready."],
      ["Dubai invoice to a VAT-registered customer with their TRN shown", "L", "The registered customer's TRN is on it, so they can claim input VAT."],
    ]),
  },
  "Week 7 · Receipt matching and the daily receivables report": {
    story: "The bank feed shows 9 customer receipts this morning. NextAiERP matched 6; 3 wait for you. Rahim wants his \"who owes us\" message by 9.",
    game: pick("Match what the AI couldn't.", [
      { q: "Zain Stores paid AED 15,750 quoting INV-301, INV-302 and INV-305, which add up to exactly that. What do you do?", options: ["Match it to the oldest invoice only", "Match the one payment to all three invoices", "Leave it unapplied"], answer: 1, why: "One payment can clear several invoices. Allocate it to all three so nothing is left floating." },
      { q: "A customer paid AED 9,950 against an AED 10,000 invoice; the bank note says 'charges 50'. How do you close it?", options: ["Record 9,950 received and 50 to bank charges, clearing the invoice", "Leave 50 open on the invoice for ever", "Write off the whole invoice"], answer: 0, why: "The customer's bank took a charge. If the company accepts it, book 9,950 received + 50 bank charges and the invoice is cleared." },
      { q: "AED 3,000 arrived with no reference and no name. What's the right step?", options: ["Book it as sales", "Match it to any open 3,000 invoice", "Hold it as unidentified and find out who paid"], answer: 2, why: "Never guess. Unidentified receipts wait in a holding account until you know who paid, then you allocate them." },
      { q: "Rahim's report shows DSO up from 38 to 52 days. What does that mean?", options: ["Customers are taking longer to pay", "Customers are paying faster"], answer: 0, why: "DSO = receivables ÷ credit sales × days. A rise means collections are slowing: look at the overdue list and the reminders." },
    ]),
  },
  "Week 7 · Payment reminders, promises to pay and payment links": {
    story: "Five customers are overdue and Rahim wants the money without losing the customers. Set the reminder steps and let NextAiERP write them in English, Malayalam or Arabic.",
    game: sort("Send the next reminder, or pause and let a person handle it?", "Next reminder step", "Pause or hand to a person", [
      ["Invoice due in 3 days, customer always pays on time", "L", "The before-due step: a friendly note with the payment link."],
      ["Invoice due today, no payment yet", "L", "The on-due-date step."],
      ["Customer says the goods arrived damaged", "R", "A dispute: pause reminders and sort it out first."],
      ["7 days late and no reply so far", "L", "The 7-days-late step, a little firmer."],
      ["Past the 15-days-late step and still silent", "R", "Escalation to the owner: Rahim decides what's next."],
      ["Customer replied 'will pay Friday' on Tuesday", "R", "A promise to pay is logged and followed up if Friday passes with no money, not chased again today."],
    ]),
  },

  // ------------------------------------------------------------------ week 8
  "Week 8 · Bill capture and reading, including handwritten bills": {
    story: "Month end: 50 bills in a shoebox, plus 12 on WhatsApp from Kochi, three of them handwritten. Rahim: \"Can the AI read Raju's handwriting? I can't.\"",
    game: pick("Get the bills in and read them right.", [
      { q: "What's the fastest way to get 50 paper bills into NextAiERP?", options: ["Type each one into Tally", "Wait for staff to WhatsApp them one by one", "Scan or photograph them and upload them as one batch"], answer: 2, why: "Bill capture takes many at once. Upload the batch, then review what AI read." },
      { q: "A handwritten bill's total is highlighted at 58% confidence. What do you do?", options: ["Compare it with the image, and ask for a clearer copy if you can't read it", "Approve it: the AI read something"], answer: 0, why: "Low-confidence fields come to you. Check against the image; if it's unreadable, get a better copy rather than guess." },
      { q: "AI read: items 1,200 + 800, subtotal 2,000, VAT 100, total 2,100. Does the reading hold together?", options: ["No: VAT should be 200", "Yes: it adds up at 5%"], answer: 1, why: "1,200 + 800 = 2,000; 5% of 2,000 = 100; 2,000 + 100 = 2,100. It adds up, so move on to mapping." },
      { q: "Which field must be read from a Dubai bill before you can claim the input VAT?", options: ["The delivery driver's name", "The supplier's TRN", "The supplier's logo"], answer: 1, why: "Input VAT needs a valid tax invoice, which shows the supplier's TRN." },
    ]),
  },
  "Week 8 · Auto-mapping that learns from your corrections": {
    story: "The AI mapped 40 of today's bills on its own. Rahim looks at the list: \"Why is my new laptop in Office expenses?\" Correct it once, and it learns.",
    game: sort("Approve the AI mapping, or correct it?", "Approve", "Correct it", [
      ["DEWA bill mapped to Electricity and water", "L", "The right ledger for a utility bill."],
      ["50 bags of rice from Gulf Supplies mapped to Purchases", "L", "Stock for resale goes to Purchases."],
      ["A new laptop for the accounts desk mapped to Office expenses", "R", "A laptop lasts years: Computer equipment, a fixed asset."],
      ["Deira shop rent mapped to Rent with cost centre Kochi", "R", "Right ledger, wrong cost centre: Deira is Dubai."],
      ["Printer paper from Emirates Paper mapped to Printing and stationery", "L", "A consumable: an expense."],
      ["Rahim's personal mobile bill mapped to Telephone", "R", "Personal: Rahim's drawings, not a business expense."],
    ]),
  },
  "Week 8 · Duplicate and fraud checks, and the three-way match": {
    story: "An email from \"Gulf Supplies\": \"Our bank has changed, please pay today's AED 38,000 to the new account.\" NextAiERP has flagged it red. Rahim is in a meeting.",
    game: pick("Clear the red flags safely.", [
      { q: "What do you do about the changed bank details?", options: ["Pay: the email has Gulf Supplies' name on it", "Reply to the email to confirm", "Call Gulf Supplies on the number already in our records"], answer: 2, why: "Changed bank details is a classic fraud signal. Confirm by phone on a number you already have; replying may reach the fraudster." },
      { q: "Gulf Supplies bills GS-551 and GS551, both AED 4,200, same date. What is it?", options: ["A likely duplicate, written differently", "Two separate bills"], answer: 0, why: "Same supplier, same amount, same date, same number apart from a dash: hold the second one and check." },
      { q: "PO 80 units, delivery note 60, bill 80. What do you approve?", options: ["All 80", "60, and ask for a credit note for 20 (or hold the bill)", "Nothing: block the supplier"], answer: 1, why: "The three-way match shows only 60 arrived. Pay for what was received." },
      { q: "A brand-new supplier's first bill is AED 48,000 with no TRN. Which flags apply?", options: ["None: new suppliers are normal", "New supplier, unusual amount and missing tax number"], answer: 1, why: "All three are on NextAiERP's fraud check list. Verify the supplier and get a valid tax invoice before approving." },
    ]),
  },
  "Week 8 · Supplier statements, payment planning and payment advice": {
    story: "Friday payment run. AED 120,000 of bills are due, the bank has AED 90,000, and Gulf Supplies' statement doesn't agree with our ledger. Rahim: \"Who do we pay?\"",
    game: sort("Pay in this week's run, or hold for now?", "Pay this week", "Hold or later", [
      ["Bill due Thursday from the supplier of most of our rice", "L", "Due now, and a supplier we can't do without."],
      ["AED 50,000 bill with 2% off if paid within 10 days", "L", "Paying early saves AED 1,000 if cash allows."],
      ["A bill on the supplier's statement that isn't in our books", "R", "Get and approve the bill first; never pay from a statement alone."],
      ["Bill due in 45 days with no discount", "R", "Pay nearer the due date."],
      ["Kochi staff salaries due on the 1st", "L", "Salaries and statutory dues come first."],
      ["A bill our ledger shows as already paid", "R", "Possible double payment: reconcile with the supplier first."],
    ]),
  },

  // ------------------------------------------------------------------ week 9
  "Week 9 · Bank statement import, line reading and auto-categorise": {
    story: "Three months of statements from two banks, in PDF and CSV. Rahim: \"Last year this took Ali a week.\" Import them and let the rules handle the routine lines.",
    game: sort("Can a rule map this bank line, or does it need you?", "A rule can map it", "Needs you", [
      ["'BANK CHARGES Q1' AED 52.50", "L", "A bank charges rule maps it to Bank charges."],
      ["'DEWA 2049381' AED 2,310", "L", "A utilities rule: Electricity and water."],
      ["'WPS SALARY MAR' AED 61,400", "L", "A salaries rule clears Salaries payable."],
      ["'TRF 4,500' with no name at all", "R", "No party and no reason: find out before mapping."],
      ["A first-ever payment to an account name we don't know", "R", "A new payee: check who it is."],
      ["'ATM CASH WDL' AED 5,000 on a staff card", "R", "Who took the cash, and for what? Petty cash top-up or an advance?"],
    ]),
  },
  "Week 9 · Bank reconciliation, contra detection and cash control": {
    story: "The Dubai account shows AED 212,400 on the statement and AED 205,900 in the books. NextAiERP matched 390 lines; a few are left. Rahim's cash message goes out at 9.",
    game: pick("Clear what's left before 9.", [
      { q: "AED 20,000 moved from the current account to the deposit account. How is it booked?", options: ["Income in the deposit account", "A contra transfer between our own accounts", "An expense in the current account"], answer: 1, why: "Contra detection: money moving between our own banks is neither income nor expense." },
      { q: "A cheque for AED 6,500 to Gulf Supplies is in the books but not on the statement. What is it?", options: ["A timing difference: cheque not yet presented", "An error: delete it from the books"], answer: 0, why: "It's already deducted in the books; the bank will show it when the supplier banks it. 205,900 + 6,500 = 212,400 explains the whole difference." },
      { q: "Petty cash is AED 1,800 in the books but AED 1,650 in the box. What does the daily cash check do?", options: ["Nothing: small amounts don't matter", "Moves 150 from the bank", "Flags the AED 150 shortage for you to explain"], answer: 2, why: "Cash book control checks the cash balance every day, so a shortage is found the same day, not at month-end." },
      { q: "Which unmatched items need an explanation before you sign off the month?", options: ["Only items over AED 10,000", "Every one of them"], answer: 1, why: "Every unmatched item is explained: timing, book it, contra or investigate. Small items can hide errors too." },
    ]),
  },
  "Week 9 · Expense claims, policy checks and petty cash": {
    story: "Raju the driver sends a fuel receipt photo at 11 pm on Saturday; a salesman sends his third lunch claim this week. NextAiERP has drafted the entries. Check them.",
    game: entry("Drag each account to the debit or credit side of the AI's draft.", [
      { event: "Driver's fuel receipt (valid tax invoice) paid from petty cash; net AED 200, the VAT goes to input VAT", amount: "AED 210", accounts: ["Fuel", "Petty cash", "Sales", "Bank"], dr: "Fuel", cr: "Petty cash", why: "Fuel is the expense (debit AED 200, plus AED 10 to input VAT); petty cash paid it (credit AED 210)." },
      { event: "Salesman's client lunch, paid from his own pocket, approved for reimbursement", amount: "AED 315", accounts: ["Entertainment", "Salesman (employee payable)", "Petty cash", "Capital"], dr: "Entertainment", cr: "Salesman (employee payable)", why: "The lunch is the expense (debit). We owe the salesman until we reimburse him (credit)." },
      { event: "Petty cash topped up from the bank", amount: "AED 2,000", accounts: ["Petty cash", "Bank", "Fuel", "Sales"], dr: "Petty cash", cr: "Bank", why: "A contra: money moves from the bank (credit) into the petty cash box (debit). No expense yet." },
    ]),
  },
  "Week 9 · Payroll inputs, checks and outputs": {
    story: "Payroll week. Kochi attendance arrives on WhatsApp, Dubai overtime in an Excel sheet. NextAiERP flags three things before anyone is paid.",
    game: pick("Check the payroll before it goes out.", [
      { q: "Anu's basic salary is ₹20,000. What is her employee PF at 12%?", options: ["₹2,000", "₹2,400", "₹1,800"], answer: 1, why: "12% × ₹20,000 = ₹2,400. Confirm current PF rules on the EPFO site." },
      { q: "The same name and bank account appear twice on the Dubai list. What's the flag?", options: ["Duplicate employee: check before paying", "An overtime spike", "A new joiner"], answer: 0, why: "Two lines, one person: a duplicate employee check stops a double salary or a ghost employee." },
      { q: "A Kochi helper's overtime jumped from 6 hours to 60. What do you do?", options: ["Pay it: the sheet says 60", "Delete the overtime", "Confirm with the manager and attendance record before approving"], answer: 2, why: "An overtime spike may be a typing error (6.0 vs 60) or real. Check the source before you approve." },
      { q: "What goes to the bank to pay Dubai salaries?", options: ["The GSTR-3B summary", "The WPS salary file", "The PF figures"], answer: 1, why: "UAE salaries are paid through the Wage Protection System, so the WPS file must match the approved payroll." },
    ]),
  },
  "Week 9 · Stock from bills, stock alerts and stock count": {
    story: "Stock count day in Kochi. The storekeeper fills the count sheet on his phone and NextAiERP lists 8 differences. Rahim: \"Just write them all off.\" Not yet.",
    game: sort("Find the missing entry or fix, or write off with Rahim's approval?", "Find the entry or fix", "Write off (with approval)", [
      ["Books 120 cartons, count 100, and a sale of 20 cartons is still in drafts", "L", "The sale isn't posted yet: approve it, don't write off."],
      ["Books 50 tins, count 74, and a supplier bill for 24 tins is still unread", "L", "An unbooked receipt: process the bill."],
      ["12 bags of sugar soaked by a roof leak, photos attached", "R", "Real damage: write off with Rahim's approval."],
      ["Count 240 pieces, books 10, item kept in cartons of 24", "L", "A unit mix-up: 10 cartons × 24 = 240. Fix the unit, not the stock."],
      ["Recounted twice, 3 cartons missing, no entry explains it", "R", "A loss: write off with approval and tighten stock control."],
      ["An item showing -5 in stock after yesterday's sale", "L", "Negative stock: a sale before the purchase was booked, or the wrong item code."],
    ]),
  },

  // ------------------------------------------------------------------ week 10
  "Week 10 · Tax code checks and tax number validation": {
    story: "Overnight NextAiERP held 6 invoices and 4 new parties for tax checks. Rahim: \"Why is the AI blocking my sales?\" Let's see what it caught.",
    game: pick("Is the tax data right?", [
      { q: "Which of these has a valid UAE TRN format?", options: ["300345678912340", "10034567891234", "100345678912340"], answer: 2, why: "A UAE TRN has 15 digits and starts with 100. The first starts with 300; the second has only 14 digits." },
      { q: "A new customer's GSTIN starts with 33. Where is it registered?", options: ["Kerala", "Tamil Nadu", "Karnataka"], answer: 1, why: "33 is Tamil Nadu. Kerala is 32 and Karnataka is 29, so a Kochi sale to this customer is inter-state: IGST." },
      { q: "Noor Traders buys from a supplier in Mumbai. Which tax should the bill show?", options: ["IGST", "CGST + SGST"], answer: 0, why: "Maharashtra to Kerala is inter-state, so IGST." },
      { q: "A Dubai sale to a customer in Kenya is coded zero-rated, but no export proof is attached. What does the check do?", options: ["Accept it as zero-rated", "Change it to exempt", "Hold it until export evidence is attached"], answer: 2, why: "Exports can be zero-rated only with evidence that the goods left the UAE. Without it, 5% may be due. Confirm the rules on the FTA site." },
    ]),
  },
  "Week 10 · India GST and TDS working files": {
    story: "GSTR-3B is due on the 20th. NextAiERP has matched Noor Traders' purchase register with GSTR-2B: 46 bills match, 5 don't. Rahim: \"Just claim them all.\"",
    game: sort("Claim the ITC this month, or hold and chase?", "Claim ITC", "Hold and chase", [
      ["Bill that appears in GSTR-2B with the same GSTIN and amount", "L", "In 2B and matching: claim."],
      ["Bill missing from GSTR-2B", "R", "The supplier hasn't reported it: hold and chase."],
      ["2B shows ₹18,000 tax but our register shows ₹1,800", "R", "A mismatch, probably a typing error: find out which is right before claiming."],
      ["Bill with the supplier's GSTIN typed wrong in our register", "R", "Fix the GSTIN in the master, then match again."],
      ["Ernakulam supplier's bill in 2B, CGST and SGST as booked", "L", "Matches: claim."],
      ["Bengaluru supplier's IGST bill in 2B, amounts agree", "L", "Matches: claim."],
    ]),
  },
  "Week 10 · UAE VAT working file and corporate tax basics": {
    story: "Al Noor's quarterly VAT return is due by the 28th and NextAiERP has built the working file. Rahim also asks: \"Do we pay corporate tax this year?\"",
    game: pick("Check the working file and the tax.", [
      { q: "Standard-rated sales of AED 120,000 this quarter. What is the output VAT?", options: ["AED 6,000", "AED 600", "AED 12,000"], answer: 0, why: "5% × 120,000 = AED 6,000." },
      { q: "Al Noor imported AED 10,000 of consulting from India. What does reverse charge need?", options: ["No VAT at all", "Input VAT of 500 only", "Output VAT of 500 and input VAT of 500"], answer: 2, why: "Under reverse charge the recipient accounts for the output VAT and, where eligible, recovers the same amount as input VAT." },
      { q: "Taxable income is AED 500,000. Corporate tax is 0% up to AED 375,000 and 9% above. How much?", options: ["AED 45,000", "AED 11,250", "AED 33,750"], answer: 1, why: "9% × (500,000 − 375,000) = 9% × 125,000 = AED 11,250. Confirm current rules on the FTA site." },
      { q: "A purchase bill shows VAT but no supplier TRN. Can you claim that input VAT?", options: ["Not until you have a valid tax invoice", "Yes, the VAT is shown"], answer: 0, why: "Input VAT needs a valid tax invoice, which carries the supplier's TRN. Ask the supplier for a proper one." },
    ]),
  },
  "Week 10 · E-invoicing readiness, the tax calendar and notice replies": {
    story: "A GST notice arrives for Noor Traders the same week Dubai's VAT return is due. Rahim: \"Can the AI answer the notice?\" It can draft; you check. First, get the deadlines straight.",
    game: sort("Which country's deadline is it?", "UAE", "India", [
      ["VAT return and payment within 28 days of the tax period end", "L", "UAE VAT."],
      ["GSTR-1 by the 11th of the next month for monthly filers", "R", "India GST."],
      ["GSTR-3B by the 20th of the next month for monthly filers", "R", "India GST."],
      ["TDS deposited by the 7th of the next month (March's by 30 April)", "R", "India TDS."],
      ["Corporate tax return within 9 months of the financial year end", "L", "UAE corporate tax. Confirm on the FTA site."],
      ["IRN and QR code from the e-invoice portal on B2B invoices above the turnover limit", "R", "India e-invoicing."],
    ]),
  },

  // ------------------------------------------------------------------ week 11
  "Week 11 · Ask on WhatsApp, same-day reports and the MIS pack": {
    story: "Rahim is at the airport and asks NextAiERP on WhatsApp: \"What was profit last month? Top 5 expenses this quarter?\" He forwards you the answers: \"Is this right?\"",
    game: pick("Check before Rahim acts on it.", [
      { q: "NextAiERP says gross margin was 25% on sales of AED 420,000. What gross profit is that?", options: ["AED 105,000", "AED 42,000", "AED 25,000"], answer: 0, why: "25% × 420,000 = AED 105,000." },
      { q: "The MIS commentary says 'Expenses rose due to seasonality.' What should you do?", options: ["Leave it: AI wrote it", "Replace it with the real reason from the ledger, e.g. new warehouse rent of AED 3,000"], answer: 1, why: "AI says what changed; you add why, from the books. Vague reasons don't help Rahim decide." },
      { q: "Rahim's Kochi partner thinks Dubai's profit hides Kochi's losses. Which report settles it?", options: ["The supplier ageing", "The partner and branch report: profit by branch", "The tax calendar"], answer: 1, why: "Partner and branch reports show profit by branch, project or partner share, to avoid disputes." },
      { q: "The finance team wants the numbers in their own Power BI dashboard. How?", options: ["Screenshot the WhatsApp answers", "Retype the P&L every month", "Use the Excel or Power BI export"], answer: 2, why: "NextAiERP exports data for teams with their own dashboards, like the one you built in week 5." },
    ]),
  },
  "Week 11 · Month-end close with AI: checklist, accruals and TB review": {
    story: "It's the 3rd and Rahim wants the month closed by the 5th. NextAiERP's close checklist shows 4 open steps, and the trial balance review has flagged a few lines.",
    game: sort("Looks normal, or flag it before closing?", "Looks normal", "Flag before closing", [
      ["Debit balance of AED 3,200 on Gulf Supplies", "R", "A supplier normally has a credit balance: an overpayment or a missing bill."],
      ["Suspense account with AED 1,150 still in it", "R", "Suspense must be cleared before closing."],
      ["Petty cash showing minus AED 240", "R", "Cash can't be negative: an entry is missing or wrong."],
      ["Rent expense of AED 8,000, same as every month", "L", "Routine."],
      ["Accrued electricity of AED 2,300 based on last month's bill", "L", "A reasonable accrual, reversed next month."],
      ["Depreciation at the usual monthly amount", "L", "A routine month-end entry."],
    ]),
  },
  "Week 11 · AI Manager and controls": {
    story: "Rahim travels for two weeks. He makes you an approver and tells the AI Manager to chase everyone: \"And tell me if anything looks strange.\"",
    game: pick("Keep control while Rahim is away.", [
      { q: "Two bills from a new supplier, AED 4,900 each, on the same day, just under the AED 5,000 approval limit. What is it?", options: ["A split-bill anomaly alert", "Normal business"], answer: 0, why: "Splitting a bill to stay under an approval limit is a classic anomaly. Check it and send it to Rahim." },
      { q: "The auditor asks who approved the AED 38,000 payment on 12 March. Where do you look?", options: ["Ask around the office", "The audit trail", "Old WhatsApp chats"], answer: 1, why: "The audit trail logs every AI action and every human approval, with who and when." },
      { q: "You assign 'Get the March statement from Gulf Supplies' to the purchase assistant. What does the AI Manager do?", options: ["Pays Gulf Supplies", "Closes the task after a day", "Follows up on WhatsApp and reports each stage to management"], answer: 2, why: "The AI Manager follows up with the responsible person and reports progress until the task is done." },
      { q: "A staff member who only sends bills asks to see the full P&L. What does role-based access say?", options: ["Staff see only what they need for their work", "Everyone sees everything"], answer: 0, why: "Owner, accountant, staff and auditor each see only what they should." },
    ]),
  },
  "Week 11 · Software guides: Tally, BUSY, Zoho, QuickBooks, Xero, Odoo, ERPNext, Excel": {
    story: "Three of Rahim's friends want NextAiERP: one on Tally Prime, one on BUSY, one on Zoho Books. Rahim volunteers you to explain. Start with Tally, the one Al Noor uses.",
    game: sort("With Tally Prime: done in NextAiERP, or still in Tally?", "In NextAiERP", "Still in Tally", [
      ["Reading this month's 200 supplier bills", "L", "AI reading happens in NextAiERP."],
      ["Mapping bank lines to Al Noor's ledgers", "L", "NextAiERP maps them, then pushes approved vouchers."],
      ["Approving vouchers before they are pushed", "L", "Approval happens in NextAiERP before the sync."],
      ["The final review of the books", "R", "Still done in Tally."],
      ["Statutory reports and filing", "R", "Still done in Tally."],
      ["Switching on the HTTP server in Advanced Configuration", "R", "A one-time setup inside Tally so NextAiERP can connect."],
    ]),
  },
  "Week 11 · Moving off old software, and going further with n8n and Leadvyne": {
    story: "Rahim's cousin runs his shop on Tally ERP 9 and a pile of Excel sheets: \"Move me to NextAiERP from 1 April.\" Where do you start?",
    game: pick("Plan the move.", [
      { q: "What goes into NextAiERP first?", options: ["Open bills", "Masters: chart of accounts, parties, items, tax codes", "Opening balances"], answer: 1, why: "Masters first, then opening balances, then open bills. Balances and bills need the ledgers and parties to exist." },
      { q: "The opening TB in NextAiERP is AED 1,200 different from Tally's closing TB on 31 March. What now?", options: ["Find the difference before going live", "Put it in suspense and go live"], answer: 0, why: "A migration isn't done until the opening TB equals the old closing TB. Find the 1,200 first." },
      { q: "Open customer bills total AED 84,000 and the debtors balance is AED 84,000. What does that confirm?", options: ["Nothing useful", "Stock was moved correctly", "Open receivables came across completely"], answer: 2, why: "Open bills should add up to the debtor balance: it proves the open items match the opening balance." },
      { q: "He also wants a custom monthly report emailed to his bank, which NextAiERP doesn't make. What's a sensible path?", options: ["An n8n workflow reading through the ERPNext REST API, tested on sample data", "Give the bank the owner's NextAiERP login"], answer: 0, why: "n8n can build custom automations through the REST API, with logs and testing. Never share logins." },
    ]),
  },

  // ------------------------------------------------------------------ week 12
  "Week 12 · Capstone brief": {
    story: "Final week. Rahim: \"Run one full month on your own: WhatsApp in, reports out, connected to the software you picked. And show me how much time it saved.\"",
    game: sort("Part of your capstone, or not required?", "In the capstone", "Not required", [
      ["Sales invoices drafted from WhatsApp messages and approved", "L", "Sales and receivables, done for the capstone month."],
      ["Bills captured, mapped and checked, with a payment run", "L", "Purchases and payables."],
      ["Bank reconciled with every unmatched item explained", "L", "Bank and cash."],
      ["A before/after time log", "L", "Required: minutes by hand vs in NextAiERP."],
      ["Migrating Al Noor to a different accounting software", "R", "You connect to the software you chose; no migration needed."],
      ["Filing a return on the real FTA or GST portal", "R", "Practice company only: prepare the file, don't file it."],
    ]),
  },
};

// Bonus "spot the mistake" challenges: accountants spend real jobs finding errors, so train exactly that.
const spot = (prompt, header, rows, wrong, why) => ({ type: "spot", prompt, header, rows, wrong, why });
const CHALLENGES = {
  "Week 1 · Double-entry bookkeeping": spot("Your colleague journalised these. One entry is wrong. Tap it.", ["Transaction", "Debit", "Credit"], [
    ["Rahim brings in cash, AED 50,000", "Cash", "Capital"],
    ["Bought goods on credit from Gulf Supplies", "Purchases", "Gulf Supplies"],
    ["Paid shop rent by bank", "Bank", "Rent"],
    ["Sold goods for cash", "Cash", "Sales"],
  ], 2, "It's reversed. Rent is an expense, so debit Rent; money leaves the bank, so credit Bank."),
  "Week 1 · Trial balance": spot("This trial balance won't agree. Which line is in the wrong column?", ["Account", "Debit (AED)", "Credit (AED)"], [
    ["Cash", "12,000", ""],
    ["Purchases", "25,000", ""],
    ["Rent", "", "3,000"],
    ["Sales", "", "22,000"],
    ["Capital", "", "18,000"],
  ], 2, "Rent is an expense, so it has a debit balance. As listed, debits are 37,000 and credits 43,000: a difference of 6,000, exactly twice 3,000. A difference of twice an amount is the classic sign of that amount sitting in the wrong column. Moved, both sides are 40,000."),
  "Week 2 · Bank reconciliation statement": spot("A trainee listed how to treat each difference. One treatment is wrong.", ["Item", "Treatment"], [
    ["Bank charges AED 25", "Deduct in the cash book"],
    ["Interest credited AED 60", "Add in the cash book"],
    ["Cheque issued, not yet presented", "Deduct again in the cash book"],
    ["Customer paid directly into the bank", "Add in the cash book"],
  ], 2, "The cheque is already deducted in the cash book. It's a timing difference: show it on the BRS (deduct it from the bank statement balance), don't book it again."),
  "Week 2 · Fixed assets and depreciation": spot("Van: cost AED 80,000, 5 years, no residual value, straight-line. Which year's book value is wrong?", ["Year", "Depreciation", "Book value"], [
    ["Year 1", "16,000", "64,000"],
    ["Year 2", "16,000", "48,000"],
    ["Year 3", "16,000", "34,000"],
    ["Year 4", "16,000", "16,000"],
  ], 2, "48,000 − 16,000 = 32,000, not 34,000. Straight-line takes the same 16,000 every year."),
  "Week 2 · Tax basics": spot("A Dubai sales invoice at 5% VAT. Which line has the wrong VAT?", ["Item", "Net (AED)", "VAT 5%", "Total"], [
    ["Rice, 50 bags", "5,000", "250", "5,250"],
    ["Oil, 20 tins", "2,400", "120", "2,520"],
    ["Sugar, 30 bags", "3,000", "300", "3,300"],
    ["Delivery", "200", "10", "210"],
  ], 2, "5% of 3,000 is 150, so the total is 3,150. Someone used 10%."),
  "Week 2 · Payroll basics": spot("Kochi payroll: employee PF at 12% of basic. Which line is wrong?", ["Employee", "Basic", "PF 12%"], [
    ["Anu", "₹15,000", "₹1,800"],
    ["Rahul", "₹20,000", "₹2,400"],
    ["Meera", "₹25,000", "₹2,500"],
    ["Joseph", "₹12,000", "₹1,440"],
  ], 2, "12% of ₹25,000 is ₹3,000. ₹2,500 is 10%. (PF wage ceilings and rules change: confirm current rules on the EPFO site.)"),
  "Week 4 · Maths, counting and logic functions": spot("Which formula doesn't do what its task says?", ["Task", "Formula"], [
    ["Total sales to Zain Stores", "=SUMIFS(D:D,B:B,\"Zain Stores\")"],
    ["How many invoices are overdue", "=COUNTIFS(E:E,\">30\")"],
    ["Round VAT to 2 decimals", "=ROUND(F2,2)"],
    ["How many invoices are over 10,000", "=SUMIFS(D:D,D:D,\">10000\")"],
  ], 3, "SUMIFS adds the amounts. To count invoices use =COUNTIFS(D:D,\">10000\")."),
  "Week 7 · Payment reminders, promises to pay and payment links": spot("INV-410 to Zain Stores is due on 10 March. Which reminder date is wrong?", ["Reminder step", "Date sent"], [
    ["Before due", "7 March"],
    ["On the due date", "10 March"],
    ["7 days late", "17 March"],
    ["15 days late", "20 March"],
    ["Escalation to Rahim", "After 25 March, if still unpaid"],
  ], 3, "15 days after 10 March is 25 March, not 20 March. The steps count from the due date: before due, on the due date, +7 days (17 March), +15 days (25 March), then escalation to the owner."),
  "Week 8 · Auto-mapping that learns from your corrections": spot("NextAiERP mapped today's bills. Which mapping is wrong?", ["Supplier", "Bill for", "AI ledger"], [
    ["DEWA", "Warehouse electricity, March", "Electricity and water"],
    ["Gulf Supplies", "50 bags of basmati rice for resale", "Purchases"],
    ["Emirates Paper", "A4 paper and toner", "Printing and stationery"],
    ["City Computers", "Laptop for the accounts desk", "Repairs and maintenance"],
    ["Al Fahidi Properties", "Shop rent, Deira, April", "Rent"],
  ], 3, "A laptop lasts years: it's a fixed asset (Computer equipment), depreciated over its life, not an expense. Correct it once and NextAiERP remembers the rule."),
  "Week 9 · Bank reconciliation, contra detection and cash control": spot("NextAiERP's bank reconciliation. One line is marked matched but shouldn't be. Tap it.", ["Bank line", "Book entry", "Status"], [
    ["DEWA 2049381, AED 2,310", "DEWA bill, AED 2,310", "Matched"],
    ["TRF FROM ZAIN STORES, AED 15,750", "Receipt from Zain Stores, AED 15,750", "Matched"],
    ["TRF TO DEPOSIT A/C, AED 20,000", "Contra to deposit account, AED 20,000", "Matched (contra)"],
    ["CHQ 4471 GULF SUPPLIES, AED 4,725", "Payment to Gulf Supplies, chq 4471, AED 4,275", "Matched"],
    ["BANK CHARGES, AED 52.50", "Bank charges, AED 52.50", "Matched"],
  ], 3, "4,725 on the bank vs 4,275 in the books: different amounts can't be a match. The difference of 450 is divisible by 9, the sign of swapped digits. Check the cheque and correct the book entry."),
  "Week 9 · Payroll inputs, checks and outputs": spot("Kochi payroll: employee PF at 12% of basic (company policy). Which line is wrong?", ["Employee", "Basic (₹)", "Gross (₹)", "PF 12% (₹)"], [
    ["Anu", "14,000", "20,000", "1,680"],
    ["Vishnu", "18,000", "26,000", "2,160"],
    ["Fathima", "22,000", "30,000", "3,600"],
    ["Joseph", "12,500", "17,000", "1,500"],
  ], 2, "12% of Fathima's basic ₹22,000 is ₹2,640. ₹3,600 is 12% of her gross ₹30,000: PF is worked on basic (plus DA), not gross. Confirm current PF rules and the wage ceiling on the EPFO site."),
  "Week 10 · UAE VAT working file and corporate tax basics": spot("Al Noor's VAT working file for the quarter. Which line is wrong?", ["Line", "Amount (AED)", "VAT (AED)"], [
    ["Standard-rated sales, Dubai", "120,000", "6,000"],
    ["Zero-rated exports (export proof held)", "30,000", "1,500"],
    ["Standard-rated purchases with valid tax invoices", "80,000", "4,000"],
    ["Reverse charge: consulting imported from India", "10,000", "500 output, 500 input"],
    ["Net VAT payable", "", "2,000"],
  ], 1, "Zero-rated exports carry 0% VAT, so the VAT is 0, not 1,500. The net is 6,000 + 500 output − 4,000 − 500 input = 2,000, which is right once the export line shows 0."),
  "Week 11 · Ask on WhatsApp, same-day reports and the MIS pack": spot("The AI-drafted MIS pack for Rahim. Which change figure is wrong?", ["Figure", "This month (AED)", "Last month (AED)", "Change"], [
    ["Sales", "420,000", "400,000", "+5.0%"],
    ["Gross profit", "105,000", "96,000", "+9.4%"],
    ["Gross margin", "25.0%", "24.0%", "+1.0 pt"],
    ["Expenses", "63,000", "60,000", "+5.0%"],
    ["Net profit", "42,000", "36,000", "+20.0%"],
  ], 4, "42,000 − 36,000 = 6,000, and 6,000 ÷ 36,000 = 16.7%, not 20%. Check every % the AI quotes before the MIS pack goes to Rahim."),
};
for (const [title, c] of Object.entries(CHALLENGES)) if (ACC_PLAY[title]) ACC_PLAY[title].challenge = c;
