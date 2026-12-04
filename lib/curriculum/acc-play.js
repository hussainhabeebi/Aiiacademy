// Story and game for every lesson of AI Accounts Officer, shown as swipeable story cards on the student portal.
// The running story: you are the new accounts assistant at Al Noor Trading (Dubai) and its branch Noor Traders (Kochi),
// working for the owner, Rahim. Each lesson opens with something landing on your desk.
//
// Games:
//   sort:  { type: "sort", prompt, left, right, items: [[text, "L" | "R", why], ...] }  (swipe left or right)
//   entry: { type: "entry", prompt, rounds: [{ event, amount, accounts: [...], dr, cr, why }] }  (drag to debit and credit)
// Some lessons also have a bonus challenge (CHALLENGES below):
//   spot:  { type: "spot", prompt, header: [...], rows: [[...], ...], wrong: rowIndex, why }  (tap the wrong row)
// Keys are the module titles. Admins can edit any lesson's story and game in the console (Interactive JSON field).

const sort = (prompt, left, right, items) => ({ type: "sort", prompt, left, right, items });
const entry = (prompt, rounds) => ({ type: "entry", prompt, rounds });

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
  "Week 6 · What AI can and can't do in finance": {
    story: "Rahim read that \"AI will replace accountants\". He asks you to show him what AI is actually good at, and where it's risky.",
    game: sort("AI is good at it, or be careful?", "AI is good at", "Careful: needs you", [
      ["Drafting a payment reminder", "L", "Language tasks are a strength."],
      ["Summarising a 40-page contract", "L", "Good, and then check key clauses."],
      ["Exact arithmetic on 500 lines, unchecked", "R", "AI can slip on numbers: use Excel and reconcile."],
      ["Knowing this month's tax rule changes", "R", "AI may be outdated: check FTA or CBIC."],
      ["Categorising bank lines into expense heads", "L", "Great first pass; you review."],
      ["Deciding what is legally deductible", "R", "A professional judgement."],
    ]),
  },
  "Week 6 · Prompting for accountants": {
    story: "Role, task, context, format: the 4-part prompt. Rahim's prompts get poor answers. Can you spot why?",
    game: sort("Strong 4-part prompt, or weak?", "Strong", "Weak", [
      ["\"You're a UAE accountant. Classify these 20 bank lines into my expense heads (list below). Table: date, narration, head, reason.\"", "L", "Role, task, context and format."],
      ["\"classify these\"", "R", "No role, context or format."],
      ["\"Write a polite reminder to Zain Stores for INV-204, AED 8,400, 45 days overdue. Under 80 words.\"", "L", "Specific and bounded."],
      ["\"write email\"", "R", "Too vague."],
      ["\"Act as a GST expert. Compare this GSTR-1 summary with my sales register. List mismatches in a table.\"", "L", "Clear and checkable."],
      ["\"is my gst ok?\"", "R", "AI can't know without data and a task."],
    ]),
  },
  "Week 6 · Checking AI output": {
    story: "AI prepared March's expense summary in 30 seconds. Before Rahim sees it, run your 5-point check.",
    game: sort("Passes the check, or fails?", "Passes", "Fails", [
      ["AI total matches the ledger total", "L", "Reconciled back to the books."],
      ["AI added a supplier that isn't in our books", "R", "Made up: investigate."],
      ["VAT is 5% of the net amount", "L", "The correct UAE rate."],
      ["AI says UAE VAT is 7.5%", "R", "Wrong rate."],
      ["Debits equal credits in AI's journal", "L", "It balances."],
      ["AI's bank total is AED 30 off the statement", "R", "Find the difference before you use it."],
    ]),
  },
  "Week 6 · AI tools for finance and data privacy": {
    story: "A colleague pastes a client's passport and bank details into a free chatbot. Rahim asks you to write the team's AI privacy rules.",
    game: sort("OK to paste into AI, or keep it private?", "OK to paste", "Keep private", [
      ["Masked bank lines (no account numbers)", "L", "Masked data is fine."],
      ["A customer's Emirates ID copy", "R", "Personal ID: never."],
      ["A sample invoice from the lab company", "L", "Practice data."],
      ["A client's passport and bank details", "R", "Never."],
      ["Our chart of accounts list", "L", "Low risk, no personal data."],
      ["Tally login passwords", "R", "Never share credentials."],
    ]),
  },

  // ------------------------------------------------------------------ week 7
  "Week 7 · How OCR works and extracting invoice data": {
    story: "200 supplier bills arrive as PDFs and photos. OCR will read them, but which fields do you actually need?",
    game: sort("Must capture, or not needed for the entry?", "Must capture", "Not needed", [
      ["Supplier TRN or GSTIN", "L", "Needed for input tax."],
      ["Invoice date", "L", "Needed for the period."],
      ["The colour of the supplier's logo", "R", "Irrelevant."],
      ["VAT amount on the invoice", "L", "Needed for the VAT return."],
      ["Marketing slogan in the footer", "R", "Irrelevant."],
      ["Invoice total", "L", "Needed for the entry."],
    ]),
  },
  "Week 7 · From document to entry, and controls": {
    story: "OCR has read the bills. Some can post straight away; some smell wrong. You decide.",
    game: sort("Post it, or hold for review?", "Post it", "Hold for review", [
      ["Known supplier, total matches the PO, VAT correct", "L", "Clean: post."],
      ["Same invoice number as a bill paid last month", "R", "Possible duplicate."],
      ["New supplier with no TRN, AED 48,000", "R", "Verify the supplier first."],
      ["OCR confidence 99%, matches the delivery note", "L", "Post."],
      ["Bank details changed on the invoice", "R", "A classic fraud sign: confirm by phone."],
      ["Routine monthly internet bill, same amount", "L", "Post."],
    ]),
  },
  "Week 7 · Bank statements, other documents and WhatsApp capture": {
    story: "Kochi's manager sends bank PDFs and receipt photos on WhatsApp. Convert them to lines. In or out?",
    game: sort("Money in or money out?", "Receipt (in)", "Payment (out)", [
      ["NEFT from Zain Stores", "L", "A customer paid."],
      ["POS charge at ENOC fuel", "R", "Spent on fuel."],
      ["Cash deposit at the branch", "L", "Money in."],
      ["WPS salary transfer", "R", "Salaries paid."],
      ["Refund from Gulf Supplies", "L", "Money back in."],
      ["DEWA bill payment", "R", "Utility paid."],
    ]),
  },

  // ------------------------------------------------------------------ week 8
  "Week 8 · Accounts receivable with AI": {
    story: "Cash is tight. Rahim says: \"Chase everyone!\" But a good follow-up ladder treats customers differently.",
    game: sort("Friendly reminder, or escalate to a call?", "Friendly reminder", "Escalate (call the owner)", [
      ["5 days overdue, a good customer", "L", "A polite reminder with a payment link."],
      ["90 days overdue, 3 reminders ignored", "R", "Time for a call and a firm plan."],
      ["Due tomorrow", "L", "A friendly pre-due reminder."],
      ["Cheque bounced", "R", "Call straight away."],
      ["15 days overdue, first time", "L", "A reminder."],
      ["Customer disputes the amount", "R", "Talk it through and fix the dispute."],
    ]),
  },
  "Week 8 · Accounts payable": {
    story: "Payment run day. Before any money goes out, run the three-way match: PO, goods received, invoice.",
    game: sort("Matched: pay. Mismatch: hold.", "Pay", "Hold", [
      ["PO 100 units, GRN 100, invoice 100 at the PO price", "L", "All three match."],
      ["PO 100, GRN 80, invoice 100", "R", "Billed for goods not received."],
      ["Invoice price higher than the PO", "R", "Query the price."],
      ["All three match, due this week", "L", "Pay on the due date."],
      ["Invoice with no PO", "R", "Get approval first."],
      ["Supplier statement agrees with our ledger", "L", "Safe to pay."],
    ]),
  },
  "Week 8 · Bank reconciliation with AI and cash flow forecasting": {
    story: "Rahim asks: \"Can we afford new stock in week 3?\" Build the 13-week cash forecast. Each item is cash in or cash out.",
    game: sort("Cash in or cash out?", "Cash in", "Cash out", [
      ["Zain Stores pays AED 20,000 in week 3", "L", "Expected receipt."],
      ["Shop rent due in week 1", "R", "Payment."],
      ["VAT payment to the FTA on the 28th", "R", "Payment."],
      ["Bank loan disbursement", "L", "Money in (a liability, but cash in)."],
      ["Salaries in week 4", "R", "Payment."],
      ["Customer advance for a big order", "L", "Receipt."],
    ]),
  },

  // ------------------------------------------------------------------ week 9
  "Week 9 · UAE VAT, corporate tax and e-invoicing": {
    story: "Dubai's VAT return is due on the 28th. Rahim's sales include exports and rent. Which rate applies?",
    game: sort("Standard-rated 5%, or zero-rated or exempt?", "Standard 5%", "Zero-rated or exempt", [
      ["Sale of goods within Dubai", "L", "Standard-rated."],
      ["Export of goods to a customer outside the GCC", "R", "Zero-rated with export evidence."],
      ["Commercial office rent in Dubai", "L", "Standard-rated."],
      ["Residential rent", "R", "Exempt (most cases). Confirm the rule on the FTA site."],
      ["Restaurant bill", "L", "Standard-rated."],
      ["International transport of goods", "R", "Zero-rated."],
    ]),
  },
  "Week 9 · India GST and TDS working files": {
    story: "Noor Traders in Kochi sells across India. Which GST goes on each invoice?",
    game: sort("Same state (CGST + SGST), or another state (IGST)?", "CGST + SGST", "IGST", [
      ["Kochi to a customer in Thrissur", "L", "Both in Kerala: intra-state."],
      ["Kochi to a customer in Chennai", "R", "Tamil Nadu: inter-state."],
      ["Kochi to Kozhikode", "L", "Intra-state."],
      ["Kochi to Bengaluru", "R", "Karnataka: inter-state."],
      ["Supplier in Ernakulam billing us in Kochi", "L", "Same state."],
      ["Supplier in Mumbai", "R", "Maharashtra: IGST."],
    ]),
  },
  "Week 9 · AI checks and audit trail": {
    story: "The auditors arrive next week. They'll ask: \"How do you know this is right?\" Your audit trail answers.",
    game: sort("Keep for the audit trail, or not needed?", "Keep it", "Not needed", [
      ["Who approved each payment, and when", "L", "Approval evidence."],
      ["The original invoice PDF", "L", "Source document."],
      ["The AI prompt and output used for a VAT working", "L", "Shows how the figures were made."],
      ["A random screenshot of your desktop", "R", "Not evidence."],
      ["The log of edited entries", "L", "Change history."],
      ["Personal WhatsApp chats", "R", "Not business records."],
    ]),
  },

  // ------------------------------------------------------------------ week 10
  "Week 10 · n8n basics and triggers": {
    story: "Rahim says: \"Every morning someone checks the inbox for bills. Can a robot do it?\" Meet n8n. First: what starts a workflow?",
    game: sort("Trigger (starts it), or action node?", "Trigger", "Action", [
      ["Every day at 9 am", "L", "Schedule trigger."],
      ["New email with an invoice attached", "L", "Email trigger."],
      ["Send a WhatsApp reminder", "R", "An action."],
      ["Write a row to Google Sheets", "R", "An action."],
      ["A form is submitted", "L", "Form trigger."],
      ["Call an API with HTTP Request", "R", "An action."],
    ]),
  },
  "Week 10 · Key nodes for finance": {
    story: "Your bill-reader workflow needs to decide things and talk to other systems. Which node does the job?",
    game: sort("IF node (decide), or HTTP Request (talk to a system)?", "IF / Switch", "HTTP Request", [
      ["Only continue when the amount is over 10,000", "L", "A condition."],
      ["Send data to the Zoho Books API", "R", "API call."],
      ["Branch: overdue or not", "L", "IF or Switch."],
      ["Fetch today's exchange rate", "R", "API call."],
      ["Check if the TRN is empty", "L", "A condition."],
      ["Post a voucher to ERPNext", "R", "API call."],
    ]),
  },
  "Week 10 · Ready-to-use accounting workflows and running safely": {
    story: "Your first automation is ready to go live on Rahim's real books. Safety first.",
    game: sort("Safe practice, or risky?", "Safe", "Risky", [
      ["Test with sample data first", "L", "Always."],
      ["Auto-pay supplier bills with no approval", "R", "Payments need a human approval."],
      ["Log every run", "L", "So you can trace errors."],
      ["Store API keys in n8n credentials", "L", "The safe place."],
      ["Paste the API key into a Code node", "R", "It leaks in exports and screenshots."],
      ["Run on the live company without a backup", "R", "Back up first."],
    ]),
  },

  // ------------------------------------------------------------------ week 11
  "Week 11 · Tally Prime integration": {
    story: "Kochi runs on Tally Prime. Your automation will create vouchers, so it must pick the right type.",
    game: sort("Sales voucher or payment voucher?", "Sales voucher", "Payment voucher", [
      ["Invoice to Zain Stores", "L", "A sale."],
      ["Rent paid by bank", "R", "A payment."],
      ["Credit sale of goods", "L", "A sale."],
      ["Salary paid", "R", "A payment."],
      ["Cash sale", "L", "A sale."],
      ["Paid Gulf Supplies", "R", "A payment."],
    ]),
  },
  "Week 11 · ERPNext integration": {
    story: "Dubai is moving to ERPNext. Before you import anything, separate master data from transactions.",
    game: sort("Master data or transaction?", "Master data", "Transaction", [
      ["Customer", "L", "A master record."],
      ["Sales Invoice", "R", "A transaction."],
      ["Item", "L", "Master."],
      ["Payment Entry", "R", "Transaction."],
      ["Supplier", "L", "Master."],
      ["Journal Entry", "R", "Transaction."],
    ]),
  },
  "Week 11 · AI accountant workflow: from upload to Tally sync": {
    story: "Upload 200 bills, AI reads and maps them, one click syncs to Tally. But where do you stay in the loop?",
    game: sort("Let the automation do it, or a human checks?", "Automation", "Human checks", [
      ["Read 200 bills and extract the fields", "L", "Machine work."],
      ["Map a known supplier to its usual ledger", "L", "A learned rule."],
      ["Approve a new mapping for an unusual bill", "R", "Your judgement."],
      ["Sync approved vouchers to Tally", "L", "Automation."],
      ["A blurry handwritten bill at 60% confidence", "R", "Review it."],
      ["Decide if a bill is personal or business", "R", "Judgement."],
    ]),
  },
  "Week 11 · Other AI possibilities and the automation catalogue": {
    story: "Rahim wants an AI that warns him when something looks off. Train your eye: anomaly or normal?",
    game: sort("Flag it as an anomaly, or normal?", "Anomaly", "Normal", [
      ["The same bill paid twice", "L", "Duplicate payment."],
      ["Monthly internet bill of AED 399", "R", "Routine."],
      ["11 pm Friday payment to a brand-new supplier", "L", "Unusual timing and payee."],
      ["Rent paid on the 1st, as usual", "R", "Routine."],
      ["An expense 10 times the usual amount", "L", "Investigate."],
      ["Salary run on the 28th", "R", "Routine."],
    ]),
  },

  // ------------------------------------------------------------------ week 12
  "Week 12 · Capstone brief": {
    story: "Final week. Rahim hands you the keys: \"Close this month on your own, and automate one task.\" What's in scope?",
    game: sort("Part of your capstone, or not required?", "In the capstone", "Not required", [
      ["Bank reconciliation for the capstone month", "L", "Core of the close."],
      ["VAT or GST working file", "L", "Required."],
      ["Power BI dashboard", "L", "Required."],
      ["One n8n automation", "L", "Required."],
      ["Writing new accounting software", "R", "Not needed."],
      ["Filing a real company's tax return", "R", "Lab data only."],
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
  "Week 6 · Checking AI output": spot("AI summarised March expenses. Check it against the ledger. Which line is wrong?", ["Expense head", "AI says (AED)", "Ledger (AED)"], [
    ["Rent", "8,000", "8,000"],
    ["Salaries", "30,000", "30,000"],
    ["Utilities", "2,150", "2,150"],
    ["Fuel", "1,980", "1,890"],
  ], 3, "Fuel is 90 out: 1,980 vs 1,890. Swapped digits always make a difference divisible by 9, a classic sign of a transposition error."),
  "Week 7 · From document to entry, and controls": spot("OCR read today's bills. Which one should not be posted?", ["Supplier", "Invoice no.", "Amount"], [
    ["Gulf Supplies", "GS-551", "AED 4,200"],
    ["Emirates Paper", "EP-88", "AED 1,150"],
    ["Gulf Supplies", "GS-551", "AED 4,200"],
    ["DEWA", "DW-0325", "AED 2,310"],
  ], 2, "Same supplier, same invoice number, same amount as line 1: a duplicate. Hold it and check before paying twice."),
  "Week 8 · Accounts payable": spot("Three-way match before the payment run. Which bill must be held?", ["Bill", "PO qty", "Received (GRN)", "Invoiced"], [
    ["GS-101", "100", "100", "100"],
    ["GS-102", "50", "50", "50"],
    ["GS-103", "80", "60", "80"],
    ["GS-104", "20", "20", "20"],
  ], 2, "Only 60 received but 80 invoiced. Pay for 60, or ask the supplier for a credit note for the other 20."),
  "Week 9 · India GST and TDS working files": spot("Noor Traders, Kochi (Kerala). Which invoice has the wrong GST?", ["Invoice", "Customer's state", "Tax charged"], [
    ["NT-201", "Kerala (Thrissur)", "CGST 9% + SGST 9%"],
    ["NT-202", "Tamil Nadu (Chennai)", "IGST 18%"],
    ["NT-203", "Kerala (Kozhikode)", "IGST 18%"],
    ["NT-204", "Karnataka (Bengaluru)", "IGST 18%"],
  ], 2, "Kozhikode is in Kerala, the same state as Kochi: intra-state, so CGST 9% + SGST 9%, not IGST."),
};
for (const [title, c] of Object.entries(CHALLENGES)) if (ACC_PLAY[title]) ACC_PLAY[title].challenge = c;
