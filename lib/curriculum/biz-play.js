// Story and game for every lesson of AI Business Manager, shown as swipeable story cards on the student portal.
// The running story: you join Coastline Furniture (workshop in Aluva, showrooms in Kochi and Sharjah) as the new
// operations manager, working for the MD, Thomas Varghese, with Shibu (workshop), Nisha (accounts) and Imran (Sharjah).
// You start by fixing cash and chaos by hand, then bring in AI copilots, agents and automation, and finish with
// Coastline's AI transformation plan, one automation running and measured, and your portfolio.
//
// Games:
//   sort: { type: "sort", prompt, left, right, items: [[text, "L" | "R", why], ...] }  (swipe left or right)
//   pick: { type: "pick", prompt, rounds: [{ q, options: [...], answer: index, why }] }  (choose the best option)
// Some lessons also have a bonus challenge (CHALLENGES below):
//   spot: { type: "spot", prompt, header: [...], rows: [[...], ...], wrong: rowIndex, why }  (tap the wrong row)
// Keys are the module titles. Admins can edit any lesson's story and game in the console (Interactive JSON field).

const sort = (prompt, left, right, items) => ({ type: "sort", prompt, left, right, items });
const pick = (prompt, rounds) => ({ type: "pick", prompt, rounds });
const spot = (prompt, header, rows, wrong, why) => ({ type: "spot", prompt, header, rows, wrong, why });

export const BIZ_PLAY = {
  // ------------------------------------------------------------------ intro
  "Intro · Welcome and how this course works": {
    story: "Welcome to Coastline Furniture! Thomas Varghese runs a furniture workshop in Aluva and showrooms in Kochi and Sharjah. You've just joined as his new operations manager. On day one he says: \"Everything here runs on WhatsApp and my memory. Help me fix that.\"",
    game: sort("Myth or true? Swipe each one.", "Myth", "True", [
      ["AI can run the business, so a manager doesn't need to learn cash flow or SOPs", "L", "AI gets numbers and facts wrong. You learn each task by hand first so you can catch it."],
      ["Each task is done by hand first, then with AI, then automated", "R", "That's how the course runs: Term 1 by hand, Term 2 with AI and automation."],
      ["Every week has two live classes and an AI live lab", "R", "Two classes to explain and practise, and a lab where the AI plays Thomas, staff or clients."],
      ["The AI labs check your numbers and explain mistakes", "R", "The AI boss marks every step and gives hints before showing the answer."],
      ["It's fine to paste a real company's salary sheet into a public AI tool for practice", "L", "Never. Use Coastline's sample data or anonymised data."],
      ["The capstone is an AI transformation plan for a real business, with one automation actually running", "R", "Week 12: a full plan, an implemented automation with before and after numbers, and your portfolio."],
    ]),
  },
  "Intro · Job opportunities after this course": {
    story: "Thomas smiles: \"My last operations manager went to a Dubai fit-out company for double the pay. Learn well here and you'll have choices too.\" Let's map the five roles this course can take you to.",
    game: pick("Match the person to the role.", [
      { q: "Mariam, a fresher in Kochi, wants a first job keeping daily and monthly reports flowing and checking ERP data. Which role fits best?", options: ["Business analyst", "MIS or operations executive", "Family-business successor", "AI and automation lead"], answer: 1, why: "MIS and operations executives keep the reports and data flowing. It is a common first role and a path to analyst or manager." },
      { q: "A Sharjah trading company wants someone to find where AI pays, build the ROI case, set up agents and write the AI use policy. Which role is that?", options: ["AI and automation lead", "Showroom salesperson", "MIS executive", "Accounts assistant"], answer: 0, why: "That is the AI and automation lead: often a new role in SMEs, sometimes combined with operations." },
      { q: "Which role turns ERP and CRM data into dashboards and honest answers, such as margin by branch or a cash scenario?", options: ["Operations manager", "Workshop supervisor", "Business analyst", "Delivery driver"], answer: 2, why: "The business analyst works with the data: dashboards, analysis, scenarios and process maps before changes." },
      { q: "Arjun will take over his father's hardware distribution business in Thrissur in two years. What is the best use of this course for him?", options: ["Learn only the AI tools and skip Term 1", "Hand everything to an AI agent", "Wait until he takes over", "Work through his own business's numbers and processes, and build an AI plan with a 90-day roll-out"], answer: 3, why: "Successors gain most by applying each week to their own business: cash, processes, people, then AI one step at a time. AI without the basics just speeds up the mess." },
    ]),
  },
  "Intro · How much time AI and automation save": {
    story: "It's Monday. Thomas wants the weekly cash update, three purchase approvals, a shortlist from 100 CVs and his monthly report, all by Friday. Nisha laughs: \"Last manager took two weeks for that.\" With AI, you can do it, if you know what to hand over.",
    game: sort("Big time-saver for AI and automation, or still your judgement?", "AI saves big time", "Needs your judgement", [
      ["Turning a won deal into an ERP sales order", "L", "An integration copies the fields with no typing."],
      ["First draft of an SOP from a voice note", "L", "AI writes the draft in minutes; you test it with the people who do the job."],
      ["Chasing staff on WhatsApp for task updates", "L", "The NextAiERP AI Manager follows up and reports; you read the report and act."],
      ["Deciding whether to keep supplying a hotel that pays late", "R", "A business judgement about risk and the relationship."],
      ["Telling a polisher his job is at risk", "R", "Performance talks are human conversations."],
      ["Choosing who to hire from a shortlist", "R", "AI can screen; a person decides, and owns the decision."],
    ]),
  },
  // ------------------------------------------------------------------ week 1
  "Week 1 · How a small business makes money": {
    story: "Your first morning. Thomas drops last month's figures on your desk: sales INR 28 lakh. \"Good month, no? Then why is the bank balance so low?\" First, find out what Coastline actually earns.",
    game: pick("Work out Coastline's numbers.", [
      { q: "Revenue is 28 lakh and direct costs (timber, foam, fabric, workshop wages) are 16.8 lakh. What is the gross margin?", options: ["60%", "16.8%", "40%", "11.2%"], answer: 2, why: "Gross profit = 28 - 16.8 = 11.2 lakh. Gross margin = 11.2 / 28 = 40%. 60% is the direct-cost share, not the margin." },
      { q: "Gross profit is 11.2 lakh and overheads are 9.8 lakh. What is operating profit as a % of revenue (28 lakh)?", options: ["5%", "40%", "35%", "14%"], answer: 0, why: "Operating profit = 11.2 - 9.8 = 1.4 lakh. 1.4 / 28 = 5%. A thin margin: a small cost rise can wipe it out." },
      { q: "Which of these is a direct cost of a sofa, not an overhead?", options: ["Kochi showroom rent", "Instagram ads", "Nisha's salary", "Foam and fabric used in the sofa"], answer: 3, why: "Direct costs vary with each piece made. Rent, ads and office salaries are overheads that stay roughly the same each month." },
      { q: "Timber prices rise and direct costs go up by 1.5 lakh a month with no price change. What happens to the 1.4 lakh operating profit?", options: ["It stays the same", "It becomes a 0.1 lakh loss", "It falls to 1.25 lakh", "It doubles"], answer: 1, why: "1.4 - 1.5 = -0.1 lakh. With a 5% profit margin, a cost rise of about 5% of sales turns profit into a loss." },
    ]),
  },
  "Week 1 · Break-even and pricing a job": {
    story: "Imran calls from Sharjah: \"A customer wants a teak dining set. Shibu says it costs 50,000 to make. I'll add 40% and quote 70,000, OK?\" Thomas looks at you. Is it OK?",
    game: pick("Price it right and know your break-even.", [
      { q: "A dining set costs 50,000 to make. Thomas wants a 40% gross margin. What price before tax?", options: ["About 83,333 (round to 83,500)", "70,000", "90,000", "54,000"], answer: 0, why: "Price = cost / (1 - margin) = 50,000 / 0.6 = 83,333. 70,000 is a 40% markup, which gives only a 28.6% margin." },
      { q: "Imran quotes 70,000 for the 50,000 set. What gross margin does Coastline actually get?", options: ["40%", "20%", "28.6%", "33%"], answer: 2, why: "Profit 20,000 / price 70,000 = 28.6%. Markup is measured on cost, margin on price." },
      { q: "Overheads are 9.8 lakh a month and gross margin is 40%. What are break-even sales?", options: ["13.7 lakh", "24.5 lakh", "28 lakh", "39.2 lakh"], answer: 1, why: "Break-even = fixed costs / margin % = 9.8 / 0.40 = 24.5 lakh. Below that, Coastline loses money." },
      { q: "Sales are 28 lakh and break-even is 24.5 lakh. What is the margin of safety?", options: ["24.5 lakh", "3.5 lakh, or 14.3% of sales", "12.5 lakh", "3.5 lakh, or 12.5% of sales"], answer: 3, why: "28 - 24.5 = 3.5 lakh. As a share of actual sales: 3.5 / 28 = 12.5%. 14.3% divides by break-even instead of sales." },
    ]),
  },
  "Week 1 · Planning: annual goals and a monthly budget": {
    story: "Thomas hands you a napkin: \"Next year: 3.6 crore, more hotels, less stress.\" He wants it as a real plan by Friday. Which of his ideas are plan-ready?",
    game: sort("Is it a usable plan item or a wish?", "Usable plan item", "Just a wish", [
      ["Revenue 3.6 crore next year, budgeted month by month with Onam and wedding season peaks", "L", "A number, a time frame and seasonality: you can track it."],
      ["Grow a lot", "R", "No number and no date: nobody can tell if it worked."],
      ["Debtor days below 40 by June, owned by Nisha", "L", "Specific, dated and owned."],
      ["Divide the yearly target by 12 for each month", "R", "Furniture sales are seasonal. Equal months make every variance meaningless."],
      ["Sharjah: AED 60,000 sales a month, variance over 10% explained in the monthly review", "L", "A target plus a rule for what happens when it's missed."],
      ["Make the workshop more efficient somehow", "R", "Needs a measure, such as rework below 3% or output per carpenter."],
    ]),
  },
  "Week 1 · Profit is not cash: the cash cycle": {
    story: "It's the 28th. Wages are due on the 1st and the bank shows 3 lakh. Nisha sighs: \"Sea Pearl Hotels still owes us 18 lakh from August.\" Thomas asks you: what is tying up our cash?",
    game: sort("Does it free cash or tie up cash?", "Frees cash", "Ties up cash", [
      ["Taking a 40% advance on every custom order", "L", "Cash comes in before you spend on materials."],
      ["Giving Sea Pearl Hotels 90 days to pay", "R", "Raises debtor days: you fund the hotel's furniture for three months."],
      ["Agreeing 45-day terms with Malabar Timbers instead of 30", "L", "Longer creditor days keep cash in the bank longer."],
      ["Buying 6 months of teak because the price is good", "R", "Stock days rise: cash sits in the timber yard."],
      ["Invoicing on the delivery day, not at month-end", "L", "The payment clock starts earlier."],
      ["Keeping 2-year-old display sofas in the showroom", "R", "Dead stock is cash that can't be used."],
    ]),
  },
  "Week 1 · A 13-week cash-flow forecast": {
    story: "Thomas: \"Tell me now which week we'll be short, not on the morning of payday.\" Nisha sends you receivables, bills and the salary dates. Time to build the 13-week forecast.",
    game: pick("Build and use the forecast.", [
      { q: "Opening cash 6.0 lakh, receipts 7.5 lakh, payments 9.2 lakh. What is closing cash?", options: ["22.7 lakh", "7.7 lakh", "4.3 lakh", "-1.7 lakh"], answer: 2, why: "Closing = opening + receipts - payments = 6.0 + 7.5 - 9.2 = 4.3 lakh, and that becomes next week's opening cash." },
      { q: "Sea Pearl's invoice is due in week 2, but they always pay about 4 weeks late. Where do you put the receipt?", options: ["Week 6, when they really pay", "Week 2, the due date", "Leave it out completely", "Split it across weeks 2 to 6"], answer: 0, why: "A forecast uses the expected payment date. Putting it on the due date makes weeks 2-5 look safer than they are." },
      { q: "Week 7 closing cash is 3.2 lakh and the buffer is 5 lakh. What is the best first move?", options: ["Wait and see what happens", "Take a personal loan from Thomas", "Delay salaries by a week", "List actions now: chase a debtor, ask for an advance, move a non-urgent purchase"], answer: 3, why: "The point of the forecast is time to act. Delaying wages hurts trust and may break the law; act on collections and timing first." },
    ]),
  },
  // ------------------------------------------------------------------ week 2
  "Week 2 · Mapping how work really flows": {
    story: "Shibu storms in: \"The sofa was ready in 3 days. Why did the customer wait 12?\" You grab a marker and walk the order from showroom to delivery with everyone involved.",
    game: sort("Good mapping habit or a mapping mistake?", "Good habit", "Mistake", [
      ["Walk the process with the people who actually do it", "L", "Reality differs from what managers remember."],
      ["Draw the process from memory in Thomas's office", "R", "You'll map how it should work, not how it does."],
      ["Mark every handoff between people", "L", "Most errors and delays happen when work changes hands."],
      ["Record waiting time between steps, not just work time", "L", "The 9 days of waiting were the real problem, not the 3 days of work."],
      ["Automate the messy process first, then simplify", "R", "Automating a bad process just makes mistakes faster. Remove and simplify first."],
      ["Ignore decisions and only draw tasks", "R", "Decision points (approve fabric? advance paid?) are where work stalls."],
    ]),
  },
  "Week 2 · Writing an SOP people actually follow": {
    story: "Thomas forwards a 14-page 'SOP' from a consultant. Nobody has read it. \"Write me one the showroom will actually use,\" he says.",
    game: pick("Make the SOP usable.", [
      { q: "Which is the best SOP step for the showroom?", options: ["Advances should ideally be collected where possible", "3. Take a 40% advance and give the customer a receipt.", "Payment matters must be handled appropriately", "See accounts for advance policy"], answer: 1, why: "One numbered action starting with a verb, with the number and the proof. The others are vague and can't be checked." },
      { q: "You finished the 'custom order' SOP. What's the best test before rolling it out?", options: ["Give it to a new salesperson, watch them follow it, fix what confuses them", "Ask Thomas to sign it", "Email it to all staff", "Ask AI if it looks complete"], answer: 0, why: "Only a real person following it shows the gaps. Sign-off and emails don't test anything." },
      { q: "Polishers keep skipping the dust-off step. What do you add to the SOP?", options: ["Bold red capitals", "A longer paragraph on polishing history", "A short 'why': dust under the lacquer causes rejects", "Nothing, just warn them"], answer: 2, why: "Add the reason only where people skip a step; knowing why makes them follow it. A photo of a correct finish helps too." },
    ]),
  },
  "Week 2 · Who decides: RACI and approval limits": {
    story: "Shibu ordered 2 lakh of teak on WhatsApp because \"Thomas said OK on the phone\". Nisha says nobody approved it. Thomas says he meant 'OK, get a quote'. Time for clear rules.",
    game: pick("Who decides?", [
      { q: "Coastline's limits: up to 25,000 the operations manager; 25,001-2,00,000 Thomas; above 2 lakh Thomas with a second quote. Who approves a 1.6 lakh plywood order?", options: ["Shibu", "Thomas", "The operations manager", "Thomas with a second quote"], answer: 1, why: "1.6 lakh is in the 25,001-2,00,000 band, so Thomas approves. A second quote is needed only above 2 lakh." },
      { q: "In RACI, how many people should be 'Accountable' for 'delivery date met'?", options: ["Everyone involved", "Two, to share the load", "None, it's a team effort", "Exactly one"], answer: 3, why: "One accountable owner. When two people own it, each assumes the other is on it." },
      { q: "Nisha approves supplier bills. Should she also release the payments?", options: ["Yes, it's faster", "Yes, if the amount is small", "No, split it: separate approval and payment", "Only for Malabar Timbers"], answer: 2, why: "Segregation of duties: one person approving and paying can hide errors or fraud. Split the roles, even in a small company." },
      { q: "A salesperson wants to give 12% off to close a sale. Staff can give 5%, the showroom manager 10%. What happens?", options: ["It needs Thomas's approval", "The salesperson gives it", "The showroom manager approves it", "Discounts are never allowed"], answer: 0, why: "12% is above both limits, so it goes to Thomas. Limits only work if exceptions go up, not around." },
    ]),
  },
  "Week 2 · Delegating and following up": {
    story: "You've been here a week and you're doing everyone's work. Thomas warns: \"If you do it all yourself, you'll burn out like the last one.\" Time to hand things over properly.",
    game: sort("Good delegation or poor delegation?", "Good", "Poor", [
      ["Sharjah stock count done, variances explained, by Thursday 5 pm", "L", "Clear outcome, standard and deadline."],
      ["Can someone look at the stock sometime?", "R", "No owner, no outcome, no date."],
      ["Copying a task given on WhatsApp into the task list the same day", "L", "Chats scroll away; the list is where tasks are tracked."],
      ["Taking the task back the first time Imran hits a problem", "R", "Coach him through it; taking it back teaches him to wait for you."],
      ["Agreeing a mid-way check-in for a big task", "L", "You catch problems early without hovering."],
      ["Giving a new hire full freedom on a task they've never done", "R", "New staff need clear instructions first; freedom grows with experience."],
    ]),
  },
  // ------------------------------------------------------------------ week 3
  "Week 3 · Inventory basics and stock counts": {
    story: "First stock count at Aluva. The system says 120 foam sheets; Shibu's team counts 84. Thomas: \"Where did 36 sheets go?\" You start with what to count and how often.",
    game: sort("Tight control (A item) or simple control (C item)?", "A item: tight control", "C item: simple rules", [
      ["Teak timber", "L", "Few lines, a big share of stock value: count weekly."],
      ["Screws and nails", "R", "Many items, low value: simple min/max and a quarterly count."],
      ["Upholstery foam sheets", "L", "High value and fast moving: count weekly and watch variances."],
      ["Sandpaper", "R", "Cheap and plentiful: low risk."],
      ["Imported upholstery fabric for Sharjah", "L", "Expensive with long lead times: control tightly."],
      ["Glue tubes", "R", "Low value; a simple reorder rule is enough."],
    ]),
  },
  "Week 3 · Reorder levels and safety stock": {
    story: "Foam ran out again. Six sofas are half-made and a customer's wedding is in two weeks. Shibu: \"I order when I see the pile is small.\" Let's give him a number instead.",
    game: pick("Set the reorder levels.", [
      { q: "Foam: usage 6 sheets a day, supplier lead time 5 days, safety stock 10. What is the reorder level?", options: ["30", "16", "60", "40"], answer: 3, why: "Reorder level = usage x lead time + safety stock = 6 x 5 + 10 = 40. 30 has no safety stock." },
      { q: "Fabric: 20 metres a day, lead time 7 days, safety stock 40 metres. Reorder level?", options: ["140 metres", "180 metres", "67 metres", "280 metres"], answer: 1, why: "20 x 7 = 140, plus 40 safety stock = 180 metres." },
      { q: "You want each foam order to cover 2 weeks at 6 sheets a day. How many do you order?", options: ["84", "60", "40", "12"], answer: 0, why: "6 x 14 days = 84 sheets, checked against supplier minimums and the cash forecast." },
      { q: "Sharjah's imported fabric takes 30 days instead of 7. What happens to its reorder level?", options: ["It goes down", "It stays the same", "It goes up", "Reorder levels don't apply to imports"], answer: 2, why: "Longer lead time means more usage while you wait, so you must reorder earlier, at a higher level." },
    ]),
  },
  "Week 3 · Stock turns and dead stock": {
    story: "Imran sends photos of the Sharjah store room: sofas wrapped in plastic since 2024. \"Nobody wants them. But they cost us AED 90,000.\" Thomas wants a plan.",
    game: sort("Good move for slow or dead stock, or a bad move?", "Good move", "Bad move", [
      ["Bundle the old dining chairs with new tables in a showroom offer", "L", "Moves old stock while still selling new pieces."],
      ["Transfer slow Sharjah sofas to Kochi, where that style sells", "L", "Stock sells where demand is; check transport cost first."],
      ["Order more of the same style to get a better rate", "R", "More slow stock ties up more cash."],
      ["Sell at cost to clear and free the cash", "L", "Recovering cash beats storing furniture that loses value."],
      ["Leave it; it might sell someday", "R", "Dead stock costs space, cash and condition every month."],
      ["Rework old frames into a new design", "L", "Turns dead stock into sellable pieces at a low extra cost."],
    ]),
  },
  "Week 3 · Purchasing: from request to payment": {
    story: "Nisha holds up a Malabar Timbers invoice for 50 cubic feet of teak. Shibu's goods-received note says 46. \"Do I pay it? They're calling twice a day.\"",
    game: pick("Run purchasing properly.", [
      { q: "PO: 50 cubic feet teak at INR 3,200. GRN: 46 received. Invoice: 50. What do you pay (before GST)?", options: ["1,60,000", "1,47,200", "Nothing until they send 50", "1,28,000"], answer: 1, why: "Pay only what was ordered and received: 46 x 3,200 = 1,47,200. Ask for the balance or a credit note for the other 4." },
      { q: "Which three documents does the three-way match compare?", options: ["Quote, PO, invoice", "Invoice, bank statement, receipt", "Material request, quote, payment", "PO, goods received note, supplier invoice"], answer: 3, why: "What we ordered (PO), what arrived (GRN) and what we're billed (invoice) must agree before payment." },
      { q: "Two plywood quotes: A at 1,450 a sheet, 30 days credit, delivered; B at 1,400 a sheet, cash on order, transport extra 3,000. You need 100 sheets. Which is better overall?", options: ["B, it's cheaper per sheet", "They're exactly the same", "A: B costs 1,43,000 with cash upfront vs A's 1,45,000 on 30 days' credit", "Neither, always use the old supplier"], answer: 2, why: "B = 1,40,000 + 3,000 = 1,43,000, paid upfront. A = 1,45,000 with 30 days to pay. For tight cash, 2,000 more for a month's credit is usually worth it." },
      { q: "Malabar Timbers emails: \"Our bank has changed. Please pay the 1,47,200 into this new account.\" What do you do?", options: ["Pay into the new account; the email looks genuine", "Call Malabar on the number already on file, and have a second person approve the change", "Reply to the same email to ask if it's real", "Split the payment between the old and new accounts"], answer: 1, why: "Fraudsters fake supplier emails. Replying to the email reaches the fraudster; only a call-back on the known number and a second approver are safe." },
    ]),
  },
  "Week 3 · Sales operations: from enquiry to cash": {
    story: "Sea Pearl Hotels wants 60 room sets for a new property in Fort Kochi: about 36 lakh. Thomas is thrilled. Nisha is pale: \"They paid the last order 75 days late.\" How do you take the order safely?",
    game: pick("Run order-to-cash.", [
      { q: "Which payment terms are best for the 36 lakh Sea Pearl order?", options: ["Milestones: 30% with the PO, 60% on delivery, 10% after the snag list", "100% after delivery, as before", "100% advance", "Whatever they offer"], answer: 0, why: "Milestones fund materials, keep the client happy and cut risk. 100% advance is unrealistic for a hotel; 100% after delivery is how cash got tight." },
      { q: "Kochi showroom: 120 walk-ins, 18 orders. What is the conversion rate?", options: ["18%", "6.7%", "85%", "15%"], answer: 3, why: "18 / 120 = 0.15 = 15%." },
      { q: "A salesperson promises delivery in 10 days. Shibu's workshop is booked for 3 weeks. What should have happened?", options: ["Nothing, the workshop must work faster", "Check workshop load before promising a date", "Promise 10 days and apologise later", "Let the customer pick any date"], answer: 1, why: "Promise only what operations can deliver. A broken promise costs more than a longer, honest date." },
      { q: "Where should a new WhatsApp enquiry be recorded so it isn't lost?", options: ["In Leadvyne, with stage, value, next step and owner", "In the salesperson's phone", "On a sticky note", "In the ERPNext stock ledger"], answer: 0, why: "Leadvyne tracks every enquiry in one pipeline, so follow-ups don't depend on one person's phone." },
    ]),
  },
  // ------------------------------------------------------------------ week 4
  "Week 4 · Planning a role and writing a job description": {
    story: "Shibu is overloaded and Thomas says: \"Hire an assistant supervisor. Put an ad on Facebook: young, male, energetic.\" You suggest writing a proper JD first.",
    game: sort("Good JD line or a line to fix?", "Good line", "Fix it", [
      ["Keep daily output records for 8 carpenters and report delays by 10 am", "L", "An outcome you can check."],
      ["Male candidates aged 25-30 only", "R", "Unfair and often unlawful; it says nothing about ability."],
      ["Must-have: 4+ years supervising a furniture or joinery workshop", "L", "A real requirement for this job."],
      ["Responsible for various workshop duties as assigned", "R", "Vague: candidates can't tell what the job is."],
      ["Must have an MBA", "R", "An inflated must-have that shuts out good workshop leaders."],
      ["Reports to: Workshop Supervisor (Shibu). Location: Aluva, 6 days a week", "L", "Clear reporting line, place and hours."],
    ]),
  },
  "Week 4 · Interviewing and choosing fairly": {
    story: "Three candidates for assistant supervisor. Thomas liked the first one because \"he's from my home town\". You want a fairer way to choose.",
    game: pick("Run a fair interview.", [
      { q: "Which question best tests how a candidate handles delays?", options: ["Are you good under pressure?", "Do you like deadlines?", "Tell me about a time an order was going to be late. What did you do, and what happened?", "Where do you see yourself in 10 years?"], answer: 2, why: "A behaviour question asks for a real past example, which predicts future behaviour. Yes/no questions get rehearsed answers." },
      { q: "Which question must you NOT ask?", options: ["What's your notice period?", "Are you planning to get married soon?", "What finishes have you worked with?", "Can you work Saturdays as the job needs?"], answer: 1, why: "Marriage plans, pregnancy, religion and caste have nothing to do with the job and lead to unfair decisions." },
      { q: "Two interviewers disagree on a candidate. What's the fairest process?", options: ["The senior person decides", "Pick whoever spoke first", "Hire both", "Each scores separately against the scorecard first, then they discuss the evidence"], answer: 3, why: "Scoring separately first stops one person's view taking over; then you compare evidence, not impressions." },
      { q: "Best way to check a polisher's real skill?", options: ["Ask him to describe polishing", "Look at his certificates only", "A work test: finish a sample panel", "Ask a friend of his"], answer: 2, why: "A work sample shows real skill directly. Talking about a skill isn't the same as doing it." },
    ]),
  },
  "Week 4 · Onboarding and the first 90 days": {
    story: "Anil, the new assistant supervisor, arrives on Monday. Nobody knew he was coming, there's no uniform, and Shibu is at a client site. You remember your own messy first day.",
    game: sort("Part of a good onboarding, or a mistake?", "Good onboarding", "Mistake", [
      ["Offer letter signed and tools ready before Day 1", "L", "The new hire starts working, not waiting."],
      ["A safety briefing on machines and fire exits on Day 1", "L", "A workshop has real hazards; safety comes first."],
      ["Leave him to 'pick it up' by watching", "R", "Without a plan and a buddy, learning is slow and full of bad habits."],
      ["A buddy for the first weeks", "L", "Someone to ask, so he doesn't guess."],
      ["Skip the probation review because he seems fine", "R", "The review protects both sides and must happen before probation ends."],
      ["A 30-60-90 plan: learn, do with support, do alone", "L", "Clear steps to full productivity."],
    ]),
  },
  "Week 4 · Performance talks and fair warnings": {
    story: "Rafeek, a skilled polisher, has been late 6 times this month and the Sea Pearl chairs left without a quality check on his watch. Thomas: \"Just fire him.\" You think there's a better first step.",
    game: pick("Handle performance fairly.", [
      { q: "Which is SBI feedback?", options: ["On Tuesday the Sea Pearl chairs left without the quality check; the hotel found 6 scratched and is holding payment.", "You're always careless.", "Everyone is unhappy with you.", "Try harder next time."], answer: 0, why: "Situation (Tuesday's delivery), Behaviour (no quality check), Impact (scratches, payment held). Specific and about actions, not character." },
      { q: "Rafeek is late again after a clear talk and an agreed date. What's the next fair step?", options: ["Dismiss him today", "Ignore it, he's skilled", "Shout at him in front of the team", "A written warning, with notes of the earlier talk"], answer: 3, why: "A fair process goes step by step: clear expectation, written warning, final warning, with records. It also protects the company legally." },
      { q: "Where should you correct Rafeek's mistake?", options: ["In the daily huddle, so others learn", "In private, soon after it happens", "In the annual review", "On the staff WhatsApp group"], answer: 1, why: "Correct in private and soon. Public criticism humiliates; waiting months makes feedback useless." },
    ]),
  },
  "Week 4 · Labour basics in India and the UAE": {
    story: "Imran wants to hire in Sharjah, and Thomas asks if the Aluva workshop staff are 'properly on paper'. You make a list of what must be right in each country, and what to check with an expert.",
    game: sort("Matches the general rule, or wrong?", "Matches the rule", "Wrong", [
      ["UAE salaries are paid through the Wage Protection System (WPS)", "L", "Employers pay wages through WPS via a bank or exchange."],
      ["UAE probation can be any length the company likes", "R", "UAE law caps probation at 6 months."],
      ["Give every Indian employee a written appointment letter", "L", "It sets role, pay, hours, leave and notice, and avoids disputes."],
      ["Statutory schemes like ESI and PF apply to every company of any size", "R", "They depend on employee-count and wage thresholds; check whether Coastline is covered."],
      ["Keep visa and work permit dates with renewal reminders", "L", "Expired permits bring fines and stop people working."],
      ["A lesson summary is enough legal advice for a dismissal", "R", "Rules change; check current law or an HR consultant before acting."],
    ]),
  },
  // ------------------------------------------------------------------ week 5
  "Week 5 · Choosing KPIs that matter": {
    story: "Thomas has 43 numbers in his Excel 'dashboard' and still can't tell if the month is good. \"Give me the ten that matter,\" he says.",
    game: sort("Leading KPI (predicts) or lagging KPI (shows the result)?", "Leading", "Lagging", [
      ["Enquiries this week", "L", "More enquiries now means more orders later."],
      ["Last month's net profit", "R", "A result, known only after the month ends."],
      ["Quotes sent this week", "L", "Predicts orders in the coming weeks."],
      ["Debtor days at month-end", "R", "Shows how collection went."],
      ["Order backlog in workshop days", "L", "Warns of late deliveries before they happen."],
      ["Gross margin % for the quarter", "R", "A result of past pricing and costs."],
    ]),
  },
  "Week 5 · A KPI scorecard in Excel": {
    story: "You build Coastline's first weekly scorecard. On-time delivery reads 92%, 88%, 81%, 76%. Shibu says, \"Just a bad week.\" Is it?",
    game: pick("Read the scorecard.", [
      { q: "On-time delivery: 92%, 88%, 81%, 76% over four weeks. What does it show?", options: ["A falling trend: find the cause now", "One bad week, ignore it", "Good performance", "Not enough data to say anything"], answer: 0, why: "Four weeks falling in a row is a pattern, not noise. Ask why (a polishing queue?) before customers complain." },
      { q: "Rule: green on target, amber within 10%, red worse. Sales target 28 lakh, actual 26.2 lakh. Status?", options: ["Green", "Red", "Amber", "Can't tell"], answer: 2, why: "Shortfall 1.8 lakh / 28 = 6.4%, within 10%, so amber." },
      { q: "45 orders delivered this month, 36 by the promised date. On-time delivery %?", options: ["36%", "80%", "125%", "20%"], answer: 1, why: "36 / 45 = 0.8 = 80%." },
      { q: "Nisha and Imran calculate conversion rate differently and get different numbers. What fixes it?", options: ["Average the two", "Stop tracking it", "Use the higher number", "One written definition: formula, source, owner"], answer: 3, why: "Every KPI needs one formula, one source and one owner, or meetings become arguments about numbers." },
    ]),
  },
  "Week 5 · Running meetings that lead to action": {
    story: "Coastline's Monday meeting runs 2 hours, ends with \"OK, let's see\", and nothing happens. Thomas asks you to run the next one.",
    game: sort("Helps the meeting lead to action, or wastes it?", "Leads to action", "Wastes it", [
      ["Start with last week's action log", "L", "People know their actions will be checked."],
      ["Review every green KPI in detail", "R", "Spend the time on red and amber, where action is needed."],
      ["Each action gets one owner and a due date", "L", "Without both, nothing moves."],
      ["Send the agenda a day ahead", "L", "People come prepared with facts."],
      ["Reopen last week's decision because someone missed the meeting", "R", "Write decisions down with the reason so they stick."],
      ["Hold a meeting even when there's nothing to decide", "R", "Send an update instead and save an hour."],
    ]),
  },
  "Week 5 · The monthly review with the MD": {
    story: "Your first monthly review with Thomas. Sales are down, margin is down, and a big Sea Pearl payment is late. You're tempted to bury the bad news on page 4.",
    game: pick("Write a review Thomas trusts.", [
      { q: "Margin fell from 40% to 37%. What's the best line for the report?", options: ["Margin was slightly soft this month.", "Margin dropped because of the market.", "Margin 37% vs 40% target: rework rose to 7% from polishing defects; fix in place with Shibu, review in 2 weeks.", "Leave margin out this month."], answer: 2, why: "Number vs target, the cause, the action, the owner and a date. The others hide or blame." },
      { q: "Where should the Sea Pearl 18 lakh overdue go?", options: ["Under risks, with the action and what you need from Thomas", "Hide it until it's paid", "A footnote on page 4", "Only mention it if asked"], answer: 0, why: "Early bad news is cheaper. Thomas may need to call Sea Pearl's owner himself, so it belongs under risks and asks." },
      { q: "Your report's sales figure doesn't match the ERPNext report. What do you do?", options: ["Use whichever is higher", "Round both", "Send it anyway", "Find the difference, fix it or explain it in the report"], answer: 3, why: "Numbers must tie to their source. One unexplained difference makes the whole report hard to trust." },
    ]),
  },
  // ------------------------------------------------------------------ week 6
  "Week 6 · AI for managers: copilots, agents and their limits": {
    story: "Term 2 starts. Thomas has been reading about AI agents: \"Can an agent just run Coastline now?\" Nisha rolls her eyes. You sort out what AI should and shouldn't do here.",
    game: sort("Good use of AI, or a risky use?", "Good use", "Risky use", [
      ["Drafting an SOP from Shibu's voice note, then testing it", "L", "AI drafts fast; people check and test."],
      ["Letting an AI agent decide which supplier to pay first", "R", "Payments need a named person who knows the relationships and the cash."],
      ["Explaining why cash fell this week, from the forecast data", "L", "AI is good at explaining numbers you give it; you check the logic."],
      ["Asking AI for today's UAE labour rule and acting without checking", "R", "AI can be outdated or wrong. Check official sources."],
      ["Pasting the staff salary sheet into a free public AI tool", "R", "Confidential data must stay in approved tools or be anonymised."],
      ["Writing 20 polite payment reminders for you to review", "L", "A typing job AI does well, with your review of names and amounts."],
    ]),
  },
  "Week 6 · Finding where AI pays: map the work": {
    story: "Thomas forwards three AI sales pitches before breakfast. \"Which one first?\" Instead of the brochures, you pull out the Term 1 process maps and Nisha's timesheet.",
    game: pick("Find where AI pays at Coastline.", [
      { q: "Which Coastline task is the best first candidate for AI?", options: ["Deciding the discount on a big hotel tender", "Entering about 300 supplier bills a month", "Choosing who to promote to supervisor", "Hiring two people a year"], answer: 1, why: "High-volume, repetitive, rule-based work pays first. Tender discounts and promotions are judgement calls about money and people; hiring twice a year is too rare to pay back." },
      { q: "Nisha enters 300 bills a month at 4 minutes each. How many hours a month is that?", options: ["12 hours", "120 hours", "20 hours", "75 hours"], answer: 2, why: "300 x 4 = 1,200 minutes. 1,200 / 60 = 20 hours a month." },
      { q: "Shibu and the showroom disagree on how order-to-delivery works, and every order goes differently. What comes first?", options: ["Agree and simplify the process, then automate it", "Automate it now to force discipline", "Buy an AI tool that guesses the process", "Leave it and automate something else forever"], answer: 0, why: "Automating a messy process only makes mistakes faster. Agree the steps, remove waste, then automate." },
      { q: "Your list has 14 AI ideas. How many go into the first ROI case?", options: ["All 14, to look ambitious", "None until competitors move", "Only the cheapest one", "The best 2-3, scored on hours saved, errors, cash impact, ease and risk"], answer: 3, why: "A short list gets done and measured. Fourteen at once overloads staff and hides which idea actually paid." },
    ]),
  },
  "Week 6 · A simple AI ROI case": {
    story: "Thomas liked the NextAiERP demo. \"Nice. But what does it cost, and when do I get my money back?\" Nisha gives you her hours, the vendor gives you prices, and you open a blank Excel sheet.",
    game: pick("Build the ROI case.", [
      { q: "A person costs INR 64,000 a month for 160 working hours. What is the cost per hour?", options: ["INR 250", "INR 640", "INR 400", "INR 160"], answer: 2, why: "64,000 / 160 = 400 an hour. Use the full monthly cost of the person, not just basic pay." },
      { q: "AI saves 30 hours a month at INR 400 an hour, and the tool costs INR 3,000 a month. What is the net monthly gain?", options: ["9,000", "12,000", "15,000", "3,000"], answer: 0, why: "Saving = 30 x 400 = 12,000. Take off the monthly tool cost: 12,000 - 3,000 = 9,000." },
      { q: "Setup costs 40,000 and training 14,000, both one-off. The net monthly gain is 9,000. What is the payback?", options: ["4.4 months", "6 months", "12 months", "1.5 months"], answer: 1, why: "(40,000 + 14,000) / 9,000 = 6 months. 4.4 months forgets the training cost." },
      { q: "Why show Thomas a cautious case with only half the hours saved?", options: ["To make the numbers look bigger", "A bank requires it by law", "Because AI always fails", "Hour estimates are often too hopeful; if half the saving still pays back acceptably, the decision is safer"], answer: 3, why: "At 15 hours the gain is 6,000 - 3,000 = 3,000 a month and payback is 18 months. Thomas decides knowing both cases." },
    ]),
  },
  "Week 6 · Pilot, measure before and after, then scale": {
    story: "Thomas wants NextAiERP in all three sites on Monday. You ask for six weeks with Aluva purchases only, and a stopwatch on Nisha's desk for the next three weeks first.",
    game: sort("Good pilot practice, or a mistake?", "Good practice", "Mistake", [
      ["Timing minutes per bill and counting errors for 3 weeks before switching the AI on", "L", "That is the baseline. Without it you can't prove any saving."],
      ["Starting the pilot in Aluva, Kochi and Sharjah on the same day", "R", "Too much at once. One site keeps problems small and lessons clear."],
      ["Counting the time staff spend checking AI output as part of the 'after' time", "L", "Review time is real work; leaving it out inflates the saving."],
      ["Deciding what counts as success after seeing the results", "R", "That's moving the goalposts. Agree the decision rule before you start."],
      ["Before: 4 minutes a bill. After: 1 minute. Reporting a 75% time saving per bill", "L", "(4 - 1) / 4 = 75%. A correct, measured claim."],
      ["Stopping measurement once the pilot is declared a success", "R", "Savings fade when people drift back to old habits. Keep measuring monthly."],
    ]),
  },
  "Week 6 · An AI use policy and governance basics": {
    story: "Nisha wants to paste the full receivables list, with phone numbers and GSTINs, into a free AI chat \"just to save time\". Thomas hears about it and says: \"Write the rules down before someone does something worse.\"",
    game: sort("Allowed by a good AI use policy, or not?", "Allowed", "Not allowed", [
      ["Renaming customers 'Client A, B, C' before using a public AI tool", "L", "Anonymising keeps the analysis and protects customers."],
      ["Pasting staff salaries into a personal ChatGPT account", "R", "Salaries are confidential, and a personal account is not an approved tool."],
      ["An AI agent paying a supplier because the bill matched the PO", "R", "AI may prepare a payment; a named person approves it."],
      ["Telling customers they're chatting with an AI assistant and offering a person", "L", "Disclosure builds trust and lets people reach a human."],
      ["Keeping a register of each AI tool: purpose, data used, owner and approver", "L", "Basic governance: you know what runs, on what data, and who answers for it."],
      ["Staff installing any AI app they find useful without telling anyone", "R", "New tools go through the approved-tools process so data stays safe."],
    ]),
  },
  // ------------------------------------------------------------------ week 7
  "Week 7 · Your AI daily briefing and meeting notes": {
    story: "Your 7:30 am AI briefing says cash is fine and three approvals are waiting. Then the Monday meeting is recorded and the AI sends notes in 2 minutes. Nisha frowns: \"It says Imran will call Sea Pearl. I said I would.\"",
    game: sort("Good AI-notes practice, or a mistake?", "Good practice", "Mistake", [
      ["Tell everyone the meeting is recorded and why", "L", "Consent and trust come first."],
      ["Send the AI notes without checking owners and dates", "R", "AI mixes up who said what and invents dates."],
      ["Prompt: use only what was said, mark unclear owners [OWNER?]", "L", "Stops the AI filling gaps with guesses."],
      ["The morning briefing flags a 70% sales drop as a possible data problem before explaining it", "L", "Big swings are often a failed export. Check before the AI invents a reason."],
      ["Record a disciplinary meeting and auto-share the AI summary", "R", "Sensitive HR meetings need care, consent and a person's written record."],
      ["Letting the briefing fill a missing KPI with its best guess", "R", "A guessed number looks real. The briefing should say the data is missing."],
    ]),
  },
  "Week 7 · The NextAiERP AI Manager: follow-ups on WhatsApp": {
    story: "You spent 50 minutes yesterday phoning people about tasks. Thomas: \"NextAiERP has this AI Manager. Let it do the chasing, and you do the managing.\" You load this week's tasks.",
    game: pick("Use the AI Manager well.", [
      { q: "Which task is ready for the AI Manager to follow up?", options: ["Look into stock", "Imran: Sharjah stock count done and variances explained, by Thursday 5 pm", "Someone call Sea Pearl", "Fix the workshop"], answer: 1, why: "One owner, a clear outcome and a due date. The others have no owner, no outcome or no date, so the follow-up would be useless." },
      { q: "The AI Manager reports Shibu's polishing task late three weeks running. What do you do?", options: ["Forward the report to the staff group", "Set the agent to message him every hour", "Talk to Shibu about why: the agent reports, you manage", "Remove the task from the list"], answer: 2, why: "Repeated delays have a cause (capacity, materials, priorities). Find it in a conversation; more messages or public shaming won't fix it." },
      { q: "Should the AI Manager follow up a written warning given to Rafeek?", options: ["No: personal and disciplinary matters are handled by a person", "Yes, it saves time", "Yes, but only on weekends", "Only if Thomas is travelling"], answer: 0, why: "The agent chases agreed work tasks. Warnings and personal matters need a manager's direct, private conversation." },
      { q: "Workshop staff say the WhatsApp follow-ups feel like being watched. Best first step?", options: ["Ignore it, they'll get used to it", "Switch it off for good", "Make the messages stricter", "Explain it only follows agreed tasks, and agree the timing of messages with them"], answer: 3, why: "Explaining the purpose and adjusting with the team keeps the benefit and the trust. Ignoring the concern turns it into resistance." },
    ]),
  },
  "Week 7 · AI-written SOPs": {
    story: "Shibu hates writing. So you ask him for a 5-minute WhatsApp voice note, in Malayalam, on how the polishing is done. Ten minutes later the AI has a draft SOP. It looks perfect. Too perfect?",
    game: sort("Good AI-SOP practice, or a mistake?", "Good practice", "Mistake", [
      ["Ask the AI to mark unclear steps as [CHECK]", "L", "Gaps become visible instead of being filled with guesses."],
      ["Publish the AI draft without Shibu reading it", "R", "The AI may invent steps, times or chemicals."],
      ["Make a one-page Malayalam checklist for the workshop wall", "L", "Staff use short checklists in their own language."],
      ["Keep the AI's step 'apply 3 coats, dry 2 hours' though Shibu never said it", "R", "An invented detail. Remove it or confirm it with Shibu."],
      ["Test the SOP with a new polisher before rolling it out", "L", "AI makes writing fast; testing makes it right."],
      ["Leave out masks and ventilation because Shibu didn't mention them", "R", "Safety steps must be there; ask Shibu and add them."],
    ]),
  },
  "Week 7 · Agents for approvals, reminders and reports": {
    story: "Thomas is in Dubai for a week and purchase requests are piling up on WhatsApp. You build an approval agent that reaches his phone with one tap, and a Monday report that writes itself.",
    game: pick("Build the approval and report agents.", [
      { q: "A 25,001 purchase request arrives. Where should the flow send it?", options: ["Operations manager", "Thomas", "Thomas plus a second quote", "Auto-approve it"], answer: 1, why: "Coastline's band for Thomas is 25,001 to 2,00,000. The operations manager's limit is up to 25,000." },
      { q: "Thomas hasn't answered an approval request for 48 hours. What should the flow do?", options: ["Send it to the delegate approver you named", "Approve it automatically", "Delete the request", "Nothing"], answer: 0, why: "A reminder at 24 hours, then the named delegate, keeps work moving without bypassing the control. Approving on silence defeats the point." },
      { q: "Why save who approved, when, and their comment?", options: ["To fill space", "The flow needs it to run", "It's the audit trail: proof of who decided what", "For marketing"], answer: 2, why: "An audit trail shows the control worked and settles disputes later." },
      { q: "Thomas taps Approve on WhatsApp. Where must that decision also be recorded?", options: ["Nowhere, WhatsApp keeps it", "On a sticky note", "In Thomas's email", "In NextAiERP or the ERP, with the time and the approver"], answer: 3, why: "Chats get deleted or lost. The ERP record is the official one." },
    ]),
  },
  // ------------------------------------------------------------------ week 8
  "Week 8 · AI bookkeeping and collections in NextAiERP": {
    story: "Month-end. Nisha usually types 300 bills over three evenings. This time NextAiERP has read them by lunch. \"So I just click post?\" she asks. Not quite.",
    game: sort("Good practice, or risky?", "Good practice", "Risky", [
      ["Checking supplier, invoice number, amount, tax and ledger on each AI-read bill", "L", "A quick review catches misreads before they reach the books."],
      ["Posting an AI-read bill whose invoice number is already in the system", "R", "A likely duplicate. Hold it and check before anything is paid."],
      ["Clearing the unmatched bank lines every week", "L", "Small unmatched lists are easy to explain; big ones hide errors."],
      ["Parking unexplained bank lines in a suspense ledger until year-end", "R", "They get forgotten and can hide mistakes or fraud."],
      ["Handing Sea Pearl's large overdue account to a person instead of more automated reminders", "L", "Big accounts and disputes need a relationship, not another message."],
      ["Sending WhatsApp payment reminders to every customer at midnight", "R", "Bad timing annoys customers. Set sensible hours and polite wording."],
    ]),
  },
  "Week 8 · AI cash-flow forecasts": {
    story: "Monday, 9 am. Instead of 3 hours in Excel, you export the bank statement, NextAiERP ageing and payables, and ask the AI to build the forecast. It's done in 4 minutes. Now the real work: checking it.",
    game: pick("Use AI for the forecast, safely.", [
      { q: "Which prompt is best?", options: ["Make a cash forecast.", "Build a 13-week forecast from these tables; place receipts by each customer's average days late; show formulas; flag weeks below INR 5 lakh.", "Will we have enough cash?", "Predict our cash using your knowledge of furniture companies."], answer: 1, why: "Role, data, task, format and checks. Vague prompts leave the AI to guess, and asking it to use its own knowledge of furniture companies invites invented numbers." },
      { q: "The AI forecast shows a 3 lakh receipt from 'Lulu Interiors'. There's no such customer in your ageing. What do you do?", options: ["Remove it and check for other invented lines", "Keep it, AI knows best", "Halve it", "Ask Thomas if he knows them"], answer: 0, why: "An invented receipt is a classic AI error. Remove it and recheck everything against the source reports." },
      { q: "Week 5: opening 4.0, receipts 6.5, payments 7.2 lakh. The AI says closing is 3.9 lakh. Correct?", options: ["Yes", "No, it should be 17.7 lakh", "No, it should be 3.3 lakh", "No, it should be 4.7 lakh"], answer: 2, why: "4.0 + 6.5 - 7.2 = 3.3 lakh. Always recheck closing = opening + receipts - payments for every week." },
      { q: "Sales are 28 lakh a month. Cutting debtor days from 45 to 35 frees roughly how much cash?", options: ["0.93 lakh", "28 lakh", "3.5 lakh", "9.3 lakh"], answer: 3, why: "Each debtor day is about 28 / 30 = 0.93 lakh. Ten days x 0.93 = about 9.3 lakh (receivables fall from 42 lakh to about 32.7 lakh). 0.93 lakh is only one day." },
    ]),
  },
  "Week 8 · Scenarios and what-ifs": {
    story: "Thomas: \"What if Sea Pearl pays 6 weeks late again? What if we ask hotels for 30% upfront and they walk?\" You build a scenario panel he can play with himself.",
    game: pick("Test the what-ifs.", [
      { q: "Base case week-4 closing cash is 7 lakh, including Sea Pearl's 18 lakh. That receipt slips 6 weeks. New week-4 closing?", options: ["7 lakh", "25 lakh", "-18 lakh", "-11 lakh"], answer: 3, why: "7 - 18 = -11 lakh. The weeks after also stay 18 lakh lower until the money arrives: plan now." },
      { q: "Which input usually moves Coastline's cash most?", options: ["The electricity bill", "Stationery costs", "The big client's payment date and the advance policy", "The internet bill"], answer: 2, why: "Sensitivity: test each input. Large, uncertain receipts and advance terms swing cash far more than small fixed bills." },
      { q: "Which is a good trigger-and-action rule?", options: ["If forecast cash is below 5 lakh for 2 weeks: stop non-urgent purchases and call Sea Pearl's finance head", "Worry if cash looks low", "Check cash sometimes", "Ask AI what to do when cash is low"], answer: 0, why: "A clear trigger (number and time) and a clear action, decided before the crisis." },
    ]),
  },
  "Week 8 · Margin by product and branch, and pricing tests": {
    story: "The AI's margin table lands at 9 pm. Coastline's total looks fine, but one line makes Thomas sit up: \"Is Sharjah making money or not?\" And Imran wants to raise sofa prices.",
    game: pick("Find the real margins and test a price.", [
      { q: "Sharjah: revenue 8 lakh, direct costs 5.2 lakh. What is its gross margin?", options: ["35%", "65%", "42%", "28%"], answer: 0, why: "Gross profit = 8 - 5.2 = 2.8 lakh. 2.8 / 8 = 35%. 65% is the direct-cost share; 42% is Kochi's margin." },
      { q: "Sharjah's gross profit is 2.8 lakh and its own showroom costs are 2.6 lakh. What does it leave towards shared overheads?", options: ["2.8 lakh", "5.4 lakh", "0.2 lakh", "Nothing; it makes a loss"], answer: 2, why: "2.8 - 2.6 = 0.2 lakh. It covers its own costs but adds little; 5.4 lakh is Kochi's figure." },
      { q: "A sofa costs 39,000. The price rises from 60,000 to 63,000. Coastline sells 40 a month today. How many must it sell to earn the same gross profit?", options: ["38", "40", "42", "35"], answer: 3, why: "Today: 40 x 21,000 = 8,40,000. New profit per sofa 24,000. 8,40,000 / 24,000 = 35 sofas, so up to 5 fewer sales leaves you no worse off." },
      { q: "Imran tries the higher price in Sharjah for one week and sells 2 more sofas. What now?", options: ["Roll it out everywhere today", "Keep the test running 4-6 weeks and compare with Kochi and last year's same weeks", "Cancel the test", "Ask AI to decide"], answer: 1, why: "One week of a few sofas is too small to judge. A longer test with a comparison tells you if the price really works." },
    ]),
  },
  "Week 8 · Compliance awareness: GST, e-invoicing, VAT and corporate tax": {
    story: "An AI chatbot told Nisha, very confidently, that Coastline \"doesn't need e-invoicing\". Thomas: \"Is that true?\" You realise nobody has checked the tax rules since the Sharjah showroom opened.",
    game: sort("Sound compliance habit, or a risk?", "Sound habit", "Risk", [
      ["Confirming an e-invoicing rule on the official portal and with the accountant", "L", "Official sources and a professional are the right check; rules and limits change."],
      ["Acting on an AI chatbot's answer about a tax threshold", "R", "AI can be outdated or wrong about tax. Confirm before acting."],
      ["UAE tax invoices showing the supplier's TRN", "L", "A UAE tax invoice must show the supplier's tax registration number."],
      ["Claiming input tax credit on a bill the supplier never reported", "R", "In India, credit depends on the supplier reporting the bill; check before claiming."],
      ["A filing calendar with reminders for GST and VAT returns", "L", "Late returns bring penalties; reminders are an easy AI or ERP win."],
      ["Deleting old bills after one year to save space", "R", "Both countries require records to be kept for several years. Check the period."],
    ]),
  },
  // ------------------------------------------------------------------ week 9
  "Week 9 · Choosing an ERP for a small company": {
    story: "Three ERP vendors want a meeting with Thomas this week. One pitches ERPNext with NextAiERP on top; each says theirs is \"perfect for furniture\". Thomas: \"You pick. I'll sign.\"",
    game: pick("Choose wisely.", [
      { q: "What should you compare first?", options: ["Needs (manufacturing, INR and AED, GST and VAT), 5-year total cost and local support", "Which demo looked nicest", "Which vendor is the biggest brand", "Which one AI recommends"], answer: 0, why: "Fit, total cost and support decide success. A nice demo or a big name doesn't." },
      { q: "In what order should Coastline roll out the ERP?", options: ["Manufacturing first, masters last", "Everything on one day", "Accounts only, forever", "Clean item and customer masters, then purchasing and stock, then sales, then manufacturing"], answer: 3, why: "Clean master data first; every later module depends on it." },
      { q: "Which pair fits a small budget best?", options: ["SAP Business One and Dynamics 365", "ERPNext and Odoo", "A custom-built ERP", "Three different ERPs, one per site"], answer: 1, why: "ERPNext (open source) and Odoo (Community or modular Enterprise) usually cost less for 15 users. Business Central and SAP B1 suit bigger budgets." },
      { q: "How long should Excel and the ERP run side by side?", options: ["About one month, then switch off the Excel copy", "Forever, just in case", "Not at all", "Until staff ask to stop"], answer: 0, why: "A short parallel run catches setup errors. Running both for too long means two versions of the truth." },
    ]),
  },
  "Week 9 · AI inventory and purchase planning": {
    story: "ERPNext goes live in the Aluva store. On day 2 it raises a request for 400 hinges and zero foam. Shibu: \"Your system is mad.\" You check the setup.",
    game: sort("Correct reordering setup, or a mistake that will cause bad orders?", "Correct", "Causes bad orders", [
      ["Re-order level and quantity set per item and warehouse", "L", "Aluva and Sharjah use stock differently; each needs its own levels."],
      ["Foam set up in 'pieces' while stock is counted in 'sheets'", "R", "A unit mismatch makes the system think stock is higher or lower than it is."],
      ["Staff issue materials to jobs without a Stock Entry", "R", "System stock stays too high, so reorders never trigger."],
      ["Daily human review of auto Material Requests", "L", "Catches odd requests before they become POs."],
      ["Using Term 1 usage and lead-time maths for the levels", "L", "Automation is only as good as the numbers you give it."],
      ["Setting all reorder levels to 100 to save time", "R", "Every item has different usage and lead times."],
    ]),
  },
  "Week 9 · Production scheduling and quality checks with AI": {
    story: "Three hotel orders and a wedding set all need polishing next week. Shibu says \"Impossible.\" The AI's draft schedule says it all fits. Who's right?",
    game: pick("Plan the workshop's week.", [
      { q: "Polishing capacity is 2 polishers x 8 hours x 6 days. How many hours a week?", options: ["16", "48", "96", "112"], answer: 2, why: "2 x 8 x 6 = 96 hours. 48 counts only one polisher." },
      { q: "120 polishing hours are booked against 96 hours of capacity. What is the load?", options: ["125%", "80%", "24%", "100%"], answer: 0, why: "120 / 96 = 1.25 = 125%. More is booked than the polishers can do, so something must move. 80% divides the wrong way." },
      { q: "The AI schedule gives Rafeek a delicate teak finish he has never done before. What happens?", options: ["Follow the AI; it optimised the plan", "Shibu adjusts it: he knows who is best at which job", "Cancel the order", "Ask the customer to choose the polisher"], answer: 1, why: "AI drafts from hours and dates; it doesn't know people's skills. The supervisor's judgement makes the plan workable." },
      { q: "An AI photo check flags no defects on 40 hotel chairs. Can they ship?", options: ["Yes, the AI passed them", "Yes, if the hotel agrees", "Ship half now and half later", "Only after a person does the quality check and signs off"], answer: 3, why: "AI can help spot visible defects, but a person passes or fails the furniture. The Sea Pearl scratched-chair story is why." },
    ]),
  },
  "Week 9 · Customer service on WhatsApp with AI in Leadvyne": {
    story: "Imran's Sharjah enquiries arrive at 11 pm and wait until morning. You switch on Leadvyne's WhatsApp AI assistant. On day one it tells a customer that delivery to Al Ain is free. It isn't.",
    game: sort("Let the AI assistant answer, or hand it to a person?", "AI answers", "Hand to a person", [
      ["What time does the Kochi showroom open on Friday?", "L", "A routine fact from the checked knowledge base."],
      ["A customer angry that her sofa arrived scratched", "R", "Complaints need a person who can apologise and fix it."],
      ["Can I see the dining set catalogue?", "L", "Sharing the approved catalogue is routine."],
      ["Will you give 15% off if I order three sets?", "R", "Discounts follow the approval matrix; a person decides."],
      ["What is the status of my order SO-0452?", "L", "Order status from the system is routine, if the data is up to date."],
      ["I want a refund of my advance", "R", "Refunds involve money and policy: hand over with the chat history."],
    ]),
  },
  "Week 9 · Leadvyne to ERPNext: won deal to sales order": {
    story: "A Sea Pearl order was won on WhatsApp, re-typed with the wrong fabric code, and Shibu heard three days later. Build day. You connect a Leadvyne webhook to n8n and a test ERPNext site. The first test creates a perfect Sales Order. The second creates two.",
    game: pick("Build the integration.", [
      { q: "Which ERPNext API call creates the Sales Order?", options: ["GET /api/resource/Sales Order", "DELETE /api/resource/Customer", "POST /api/resource/Item", "POST /api/resource/Sales Order"], answer: 3, why: "POST creates a record; GET only reads." },
      { q: "The webhook fired twice and created two orders. What fixes it?", options: ["Turn off the webhook", "Delete duplicates every Friday", "Before creating, check if a Sales Order already has this Leadvyne deal ID", "Ask Leadvyne to send less"], answer: 2, why: "Store the deal ID on the order and check it first, so a repeated message can't create a duplicate." },
      { q: "The customer isn't in ERPNext yet. What should the flow do?", options: ["Search by phone or tax ID; create the Customer if missing, then the Sales Order", "Stop with an error", "Create the order without a customer", "Email Thomas"], answer: 0, why: "Search first to avoid duplicate customers, then create only when truly new." },
      { q: "Should the new Sales Order be submitted automatically in the first months?", options: ["Yes, always", "Only for Sea Pearl", "Only on Fridays", "No: keep it as Draft for a person to submit until the flow is proven"], answer: 3, why: "A human check at first catches mapping errors before the workshop starts building." },
    ]),
  },
  // ------------------------------------------------------------------ week 10
  "Week 10 · Hiring with AI, fairly": {
    story: "120 CVs arrive for the Sharjah role. The AI can score them in minutes. Thomas says \"Great, let it reject the bottom 100.\" You explain why a person must stay in the loop.",
    game: pick("Screen fairly.", [
      { q: "What do you do before the AI sees any CV?", options: ["Nothing", "Ask the AI what a good candidate looks like", "Set criteria from the JD and remove name, photo, age, gender, religion and marital status", "Sort by university"], answer: 2, why: "Criteria come from the job, not the AI. Removing personal details reduces bias." },
      { q: "The AI scores a candidate 3/10 because of a 2-year career gap. What do you do?", options: ["Check the evidence: a gap alone says nothing about skill; review against the criteria", "Accept it", "Reject all CVs with gaps", "Ask the AI to be stricter"], answer: 0, why: "Gaps happen for caring duties, illness or visa issues. Unless the criteria require recent experience, it isn't a fair reason to reject." },
      { q: "Pass rates: 40% of men but 12% of women pass the AI screen. What does this suggest?", options: ["Women are weaker candidates", "It's random", "Nothing, AI is neutral", "The criteria or the AI may be biased: investigate"], answer: 3, why: "A big gap between groups is a warning sign. Check the criteria and the AI's reasons before using its results." },
      { q: "A CV for the Sharjah role looks perfect, with a sales certificate from an institute you can't find anywhere. What do you do?", options: ["Accept it; AI-polished CVs are normal now", "Check with the issuer, call past employers on numbers you find yourself, and use a work test", "Reject the candidate at once", "Ask the candidate to send another certificate"], answer: 1, why: "AI makes fake CVs and certificates easy, but don't assume guilt either. Verify independently, and let a work test show real skill." },
    ]),
  },
  "Week 10 · Onboarding and training with AI-made SOPs": {
    story: "Fathima accepts the Sharjah offer. In the past, onboarding meant Imran remembering things. This time, one status change in the system starts the whole flow.",
    game: sort("Good step for the automated onboarding flow, or not?", "Good step", "Not a good step", [
      ["Trigger the flow when status becomes 'Offer accepted'", "L", "A clear event starts everything on time."],
      ["WhatsApp welcome through Leadvyne with the Day 1 plan", "L", "A friendly, useful first touch."],
      ["Auto-send her full salary details to the staff group", "R", "Confidential; never broadcast pay."],
      ["Reminders for visa, work permit and Emirates ID steps with due dates", "L", "UAE steps have deadlines; missing them causes fines and delays."],
      ["A short quiz made by AI from the showroom SOP, checked by Imran before use", "L", "AI-made training is fast; the person who knows the job checks it."],
      ["Let a chatbot answer her questions on leave and warnings", "R", "HR policy questions go to a person, not an automated reply."],
    ]),
  },
  "Week 10 · Performance with data, judgement by people": {
    story: "Review time. The AI Manager's report shows Rafeek closed only 60% of his tasks on time, and his rework is the highest in the workshop. Thomas: \"The data says it all.\" Does it?",
    game: pick("Use data, keep judgement.", [
      { q: "Rafeek's rework is 9% against a team average of 4%. What do you do first?", options: ["Give him a warning based on the number", "Check which jobs he gets: he may be doing the hardest finishes", "Cut his pay", "Ask AI to rate him"], answer: 1, why: "Numbers need context. If he gets the hardest teak finishes, the comparison is unfair. Ask why before you judge." },
      { q: "AI drafts Rafeek's review summary from the data. What next?", options: ["You check it, add context and discuss it with him face to face", "Send it straight to him", "Post it on the staff group", "Let it set his increment automatically"], answer: 0, why: "AI can draft; the manager checks, adds context and has the conversation. Ratings and pay are people decisions." },
      { q: "Thomas suggests reading staff WhatsApp chats to see who is 'really working'. Your advice?", options: ["Good idea, it's company time", "Do it only for the workshop", "Ask AI to summarise their chats", "No: secret monitoring breaks trust and may break data protection law; use agreed work data and tell staff what is used"], answer: 3, why: "Use agreed work data openly. Reading private chats damages trust and creates legal risk." },
    ]),
  },
  "Week 10 · Staff and customer data: DPDP Act and UAE law": {
    story: "A showroom laptop with a full Leadvyne customer export goes missing in Kochi. Thomas: \"Is that a big deal?\" It is, and you realise Coastline has no written data rules.",
    game: sort("Good data practice, or a risk?", "Good practice", "Risk", [
      ["Giving each showroom access only to its own branch's customers", "L", "Role-based access limits the damage if an account or device is lost."],
      ["Keeping copies of every staff passport in a shared WhatsApp group", "R", "ID documents need restricted, secure storage, not a group chat."],
      ["Collecting customers' dates of birth 'just in case'", "R", "Collect only what you need for a stated purpose."],
      ["Deleting rejected candidates' CVs after the period in your policy", "L", "Don't keep personal data longer than needed."],
      ["Checking whether an AI tool uses your data to train its models", "L", "Know where data goes before you use a tool."],
      ["Emailing the full customer export to a personal Gmail to work from home", "R", "Company data leaves company control. Use approved, secured access."],
    ]),
  },
  "Week 10 · Getting your team to use AI": {
    story: "Two weeks after NextAiERP went live, Nisha is still typing bills by hand \"to be safe\", and Shibu jokes that the AI will replace the carpenters next. Thomas: \"Why aren't they using it?\"",
    game: pick("Bring the team along.", [
      { q: "Nisha keeps typing bills by hand after NextAiERP went live. Best first step?", options: ["Ask her why and what worries her, then fix that", "Give her a written warning", "Remove her Excel access tonight", "Ask Thomas to order her"], answer: 0, why: "Resistance usually has a reason: fear of errors, no training, or extra work. Find it and fix it before using authority." },
      { q: "A polisher asks: \"Will AI take my job?\" Which answer is honest and helpful?", options: ["Of course not, never", "Yes, soon", "AI takes the typing and chasing, not your craft; here is what changes for you and what we'll do with the time saved", "Don't worry about it"], answer: 2, why: "Honest and specific beats false promises or silence. People accept change they understand." },
      { q: "Who makes the best AI champion for the Kochi showroom?", options: ["The MD", "An outside consultant", "The newest hire", "A keen, respected showroom person who learns first and helps others"], answer: 3, why: "Champions work best inside the team: colleagues trust them and they know the daily work." },
      { q: "Which number best shows the team has adopted NextAiERP?", options: ["Licences bought", "Bills actually processed through NextAiERP each week", "Number of training slides", "Hours the vendor spent on setup"], answer: 1, why: "Measure use, not purchases. If bills still go round the old way, the licences are wasted." },
    ]),
  },
  // ------------------------------------------------------------------ week 11
  "Week 11 · Live KPI dashboards with AI commentary": {
    story: "Thomas: \"I want to open my phone at 8 am and know if we're OK, without calling anyone.\" You connect NextAiERP, Leadvyne and the bank export to Power BI, with AI commentary under each page.",
    game: pick("Build the dashboard right.", [
      { q: "Which DAX measure gives gross margin %?", options: ["DIVIDE([Gross profit], [Revenue])", "SUM(Revenue)", "[Revenue] - [Cost]", "AVERAGE(Margin)"], answer: 0, why: "Gross margin % = gross profit / revenue. DIVIDE also handles a zero revenue safely." },
      { q: "The dashboard says on-time is 85%; your Term 1 scorecard says 80% for the same month. Why does it matter?", options: ["It doesn't", "Power BI is always right", "Different definitions cause arguments; use one formula everywhere", "Average them"], answer: 2, why: "If the dashboard and the report disagree, people argue about numbers instead of acting. Same definition, same source." },
      { q: "Imran should see only Sharjah data. What do you use?", options: ["A separate Excel file", "Row-level security", "Ask him not to look", "Screenshots on WhatsApp"], answer: 1, why: "Row-level security filters data by user, inside the same report." },
      { q: "You ask Copilot \"Which 5 products lost margin this quarter?\" and get a neat list. What do you check?", options: ["Nothing, it's from our own data", "Only the spelling", "Whether AI is allowed to answer", "Which data, date range and filters it used, and one product by hand"], answer: 3, why: "Plain-language answers can use the wrong period or filter. Check the basis and test one line yourself." },
    ]),
  },
  "Week 11 · Honest analysis: cause, chance and small samples": {
    story: "The AI commentary on Thomas's dashboard says: \"WhatsApp follow-ups caused a 20% jump in Sharjah sales.\" Imran is delighted. You notice it was also the month before Ramadan.",
    game: sort("Honest conclusion, or misleading?", "Honest", "Misleading", [
      ["WhatsApp follow-ups caused the 20% Sharjah sales rise", "R", "It was also the month before Ramadan. Other causes are possible."],
      ["Sales rose 20%; follow-ups may have helped, and Ramadan timing may also explain it", "L", "States what the data can and can't show."],
      ["Complaints went from 1 in 10 deliveries to 3 in 10, so quality has collapsed", "R", "With 10 deliveries a week, that swing can be chance. Look at several weeks."],
      ["Kochi with the new price vs Sharjah without, over 6 weeks, compared with last year", "L", "A comparison group and enough time make a fair test."],
      ["The average order is 1 lakh, so most customers spend about 1 lakh", "R", "One 18 lakh hotel order can pull the average far above a typical order."],
      ["Not enough data yet: we'll review after six more weeks", "L", "Saying what you don't know yet builds trust."],
    ]),
  },
  "Week 11 · AI mistakes and fraud: fake invoices, bank changes and deepfakes": {
    story: "Thursday payment run. An email from 'Malabar Timbers' has new bank details, and Nisha gets a voice note that sounds exactly like Thomas: \"Transfer 2.4 lakh now, I'll explain later.\" Thomas is on a flight to Dubai.",
    game: sort("Stop and verify, or OK to go ahead?", "Stop and verify", "OK to go ahead", [
      ["A voice note from 'Thomas' asking for an urgent transfer to a new account", "L", "Voices can be cloned. No payment on a voice note alone; verify on a known number."],
      ["A supplier's email with new bank details just before a payment", "L", "The most common fraud. Call back on the number on file; a second person approves."],
      ["A bill that passed the three-way match, unchanged bank details, approved by the named person", "R", "All the controls have worked; pay it."],
      ["An invoice whose number was already paid last month", "L", "A likely duplicate. Hold and check."],
      ["A first invoice from a new supplier with no PO", "L", "No PO means nobody ordered it through the system. Check before paying."],
      ["Monthly rent to the same landlord account, approved as usual", "R", "Known payee, unchanged details, normal approval."],
    ]),
  },
  "Week 11 · Cyber basics, vendor lock-in and audit trails": {
    story: "Imran's email is hacked and a fake 'invoice' goes to three Sharjah customers. The same week an AI vendor announces a 40% price rise. Thomas: \"Are we safe, and are we stuck?\"",
    game: pick("Stay safe and stay in control.", [
      { q: "Which step most reduces the risk of hacked email and ERP accounts?", options: ["Longer email signatures", "Two-step login and one account per person", "Changing passwords every day", "One shared admin login for everyone"], answer: 1, why: "Two-step login stops most stolen-password attacks, and personal accounts make actions traceable. Shared logins do the opposite." },
      { q: "Before signing with a new AI tool, which lock-in check matters most?", options: ["The logo", "The number of features", "Whether you can export all your data in a usable format, and what could replace the tool", "Whether competitors use it"], answer: 2, why: "If you can't get your data out, a price rise or shutdown leaves you stuck." },
      { q: "IT says \"we back up the ERP every night\". How do you know the backup works?", options: ["Restore one to a test site and check the data", "Trust IT", "Look at the backup file size", "Wait for a real disaster"], answer: 0, why: "Only a test restore proves a backup works. Many companies find out too late." },
      { q: "Nisha's assistant leaves Coastline on Friday. When should her ERP and Leadvyne access end?", options: ["After a month", "When someone remembers", "At year-end", "On her last working day"], answer: 3, why: "Remove access the day someone leaves. Old accounts are an easy way in for misuse or attackers." },
    ]),
  },
  // ------------------------------------------------------------------ week 12
  "Week 12 · Capstone brief: an AI transformation plan": {
    story: "Three months after you joined, Thomas calls you in: \"The bank renewed our overdraft, deliveries are on time, and I slept through Onam. Now show me Coastline's AI transformation plan, with something already working.\"",
    game: sort("Belongs in the AI transformation plan, or not?", "Belongs in the plan", "Leave it out", [
      ["An as-is map of the 5 main processes with time and errors", "L", "The plan starts from how work really flows today."],
      ["An ROI case with payback and a cautious case", "L", "The owner needs to see cost, saving and risk in numbers."],
      ["A list of every AI tool on the market", "R", "Only the tools the business will actually use, and why."],
      ["One automation running, with before and after measured", "L", "Proof the plan works, not just slides."],
      ["Copies of real staff salaries and customer phone numbers", "R", "Confidential data stays out; use summaries."],
      ["The vendor's promised savings shown as measured results", "R", "Only measured numbers count as results; mark everything else as an estimate."],
    ]),
  },
  "Week 12 · Writing the plan so an owner says yes": {
    story: "Your roadmap has 14 automations. Thomas reads the first page and says: \"Too much. What do we do first, what does it cost, and when do I get my money back?\"",
    game: pick("Make the plan convincing.", [
      { q: "An automation saves 20 hours a month at INR 400 an hour, the tool costs 2,000 a month, and setup plus training cost 30,000. Payback?", options: ["3.75 months", "5 months", "15 months", "7.5 months"], answer: 1, why: "Saving 20 x 400 = 8,000; net of the tool 6,000 a month. 30,000 / 6,000 = 5 months. 3.75 months forgets the tool cost." },
      { q: "What should go first in the 90-day rollout?", options: ["Clean data and one quick win that builds trust", "The hardest, most impressive automation", "All 14 at once", "Whatever the vendor suggests"], answer: 0, why: "Quick wins on clean data show value early and win support for the bigger steps." },
      { q: "What must every automation in the plan include?", options: ["A logo", "A press release", "Controls: who approves, what is logged, what happens on failure, how data is protected", "A new hire"], answer: 2, why: "Owners trust automation that has clear controls; without them, it's a risk." },
      { q: "How long should the owner presentation be?", options: ["An hour of every detail", "2 minutes, no numbers", "As long as needed to show all 14 flows", "About 10 minutes: problem, plan, numbers, risks, the ask"], answer: 3, why: "Short and focused, with the details in an appendix. Owners decide on the story and the numbers." },
    ]),
  },
  "Week 12 · What changed this month: keeping up with AI": {
    story: "Monday: a new AI model launches, Leadvyne posts an update, and Thomas forwards a reel titled \"10 AI hacks every business must use NOW\". \"Should we switch everything?\" he asks.",
    game: sort("Good way to keep up, or chasing noise?", "Good way to keep up", "Chasing noise", [
      ["Reading the official update notes of the tools you actually use", "L", "Official sources tell you what really changed."],
      ["Switching tools every time a new model launches", "R", "Constant switching costs training and data clean-up. Test first."],
      ["A 'what changed' log: date, change, effect on us, action", "L", "A short weekly habit that keeps the team informed."],
      ["Acting on a reel's 'AI hack' for GST filing", "R", "Tax steps come from official sources and your accountant, not reels."],
      ["Piloting a new feature against a baseline before switching", "L", "The week 6 method: measure, then decide."],
      ["Never re-checking tax and data rules after the course ends", "R", "Rules change; re-check each quarter."],
    ]),
  },
  "Week 12 · Your portfolio, next steps and roles": {
    story: "Thomas reads your capstone and smiles: \"Joseph wants you for his other company. Or you stay and lead AI here.\" Either way, your work needs to speak for you.",
    game: pick("Turn your work into your next step.", [
      { q: "Which portfolio piece best supports an application for an AI and automation lead role?", options: ["A list of AI tools you've heard of", "Your certificate alone", "The implemented automation with before and after numbers, plus the ROI case", "A long essay on the future of AI"], answer: 2, why: "Employers want proof you can find the value, build it safely and measure it." },
      { q: "Your capstone used a real Kochi bakery's numbers. Before putting it in your portfolio, what must you do?", options: ["Remove personal and confidential data and get the owner's permission", "Nothing, it's your work", "Change the numbers to look better", "Post it publicly as it is"], answer: 0, why: "The owner's data is theirs. Anonymise it and ask; never inflate the results." },
      { q: "You join a distributor as operations manager. What fits your first 30 days?", options: ["Automate five processes", "Replace the ERP", "Write the AI policy alone in week 1", "Listen to staff and map how work really flows"], answer: 3, why: "Listen and map first; fix one painful process next; present an ROI-backed plan by day 90." },
      { q: "You're an owner running your own 90-day plan. How should you add automations?", options: ["All at once to save time", "One at a time, measured, with the numbers reviewed monthly", "Only when staff ask for them", "Let the vendor decide the order"], answer: 1, why: "One at a time keeps risk low and shows which change really paid." },
    ]),
  },
};

// Spot-the-mistake challenges (one wrong row each).
const CHALLENGES = {
  "Week 1 · A 13-week cash-flow forecast": spot("Nisha's cash forecast (INR lakh). One week's closing cash is wrong. Tap it.", ["Week", "Opening", "Receipts", "Payments", "Closing"], [
    ["Week 1", "6.0", "7.5", "9.2", "4.3"],
    ["Week 2", "4.3", "8.0", "6.1", "6.2"],
    ["Week 3", "6.2", "5.4", "7.0", "4.8"],
    ["Week 4", "4.6", "9.0", "6.5", "7.1"],
  ], 2, "6.2 + 5.4 - 7.0 = 4.6, not 4.8. Week 4 correctly opens at 4.6. Every week, closing = opening + receipts - payments, and it becomes the next opening."),
  "Week 2 · Who decides: RACI and approval limits": spot("A RACI for Coastline. One row breaks a RACI rule. Tap it.", ["Task", "Shibu", "Nisha", "Ops manager", "Thomas"], [
    ["Raise timber request", "R", "C", "A", "I"],
    ["Approve a 1.5 lakh PO", "I", "C", "R", "A"],
    ["Quality check before delivery", "A", "I", "A", "I"],
    ["Pay supplier bill", "I", "R", "A", "I"],
  ], 2, "The quality check has two 'A's (Shibu and the ops manager). Only one person can be accountable; with two, each assumes the other is on it."),
  "Week 3 · Reorder levels and safety stock": spot("Reorder level = daily usage x lead time + safety stock. Which row is wrong?", ["Item", "Daily usage", "Lead time (days)", "Safety stock", "Reorder level"], [
    ["Foam sheets", "6", "5", "10", "40"],
    ["Fabric (metres)", "20", "7", "40", "180"],
    ["Hinges", "30", "3", "50", "140"],
    ["Polish (litres)", "4", "4", "6", "26"],
    ["Plywood sheets", "5", "6", "10", "40"],
  ], 3, "Polish: 4 x 4 = 16, plus 6 = 22 litres, not 26. The others are right: 30+10=40, 140+40=180, 90+50=140, 30+10=40."),
  "Week 5 · A KPI scorecard in Excel": spot("Rule: green on target, amber within 10% of target, red worse. Which status is wrong?", ["KPI", "Target", "Actual", "Status"], [
    ["Sales (lakh)", "28", "26.2", "Amber"],
    ["Gross margin", "40%", "37%", "Amber"],
    ["Rework", "3%", "7%", "Green"],
    ["On-time delivery", "95%", "76%", "Red"],
    ["Debtor days", "40", "52", "Red"],
  ], 2, "Rework of 7% is more than double the 3% target: red, not green. Sales are 6.4% short (amber), margin 7.5% short (amber), on-time 20% short (red), debtor days 30% worse (red)."),
  "Week 6 · A simple AI ROI case": spot("AI ROI cases. Payback = one-off setup and training / (hours saved x INR 400 - monthly tool cost). Which payback is wrong?", ["Automation", "Hours saved a month", "Saving a month", "Tool cost a month", "Setup + training", "Payback (months)"], [
    ["Collections follow-up (NextAiERP)", "20", "8,000", "2,000", "30,000", "5"],
    ["AI meeting notes", "10", "4,000", "1,000", "6,000", "2"],
    ["Bill reading (NextAiERP)", "25", "10,000", "2,500", "45,000", "4.5"],
    ["Leadvyne to ERPNext (n8n)", "10", "4,000", "500", "28,000", "8"],
  ], 2, "Bill reading: the net gain is 10,000 - 2,500 = 7,500 a month, so payback is 45,000 / 7,500 = 6 months. 4.5 forgot the tool cost. The others check out: 30,000 / 6,000 = 5; 6,000 / 3,000 = 2; 28,000 / 3,500 = 8."),
  "Week 6 · An AI use policy and governance basics": spot("Coastline's draft AI use policy. One rule is unsafe. Tap it.", ["Area", "Rule"], [
    ["Public AI tools", "No salaries, ID or visa copies, bank details, customer phones or contracts; anonymise first"],
    ["Approved tools", "Only tools on the approved list, used with company accounts"],
    ["Money and people", "AI may draft; a named person approves every payment, PO, hire, rejection and warning"],
    ["Customer data", "Staff may upload the full Leadvyne customer list to any AI tool if it saves time"],
    ["Disclosure", "Customers are told when they chat with an AI assistant and can ask for a person"],
    ["Mistakes", "Anyone can report an AI mistake without blame; the AI owner logs and fixes it"],
  ], 3, "Customer names, phones and orders are personal data. They go only into approved tools, and only what the task needs. 'Any AI tool if it saves time' breaks the policy's own first rule and data protection law."),
  "Week 7 · Your AI daily briefing and meeting notes": spot("Compare the transcript with the AI notes. Which line did the AI get wrong?", ["Topic", "Transcript said", "AI notes say"], [
    ["Debtor days", "52 days, up from 45", "52 days, up from 45"],
    ["Polishing queue", "Shibu to trial a second shift", "Shibu to trial a second shift"],
    ["Sea Pearl overdue", "Nisha to call their finance head", "Imran to call their finance head"],
    ["Sharjah stock count", "Imran, by Thursday", "Imran, by Thursday"],
  ], 2, "Nisha owns the Sea Pearl call, not Imran. AI notes often mix up who said what; check every owner before the actions go to the AI Manager."),
  "Week 7 · Agents for approvals, reminders and reports": spot("Test results for the approval flow (limits: up to 25,000 ops manager; 25,001-2,00,000 Thomas; above, Thomas + 2nd quote). Which is wrong?", ["Request amount", "Routed to"], [
    ["24,000", "Operations manager"],
    ["25,000", "Operations manager"],
    ["25,001", "Operations manager"],
    ["2,00,000", "Thomas"],
    ["2,00,001", "Thomas + second quote"],
  ], 2, "25,001 is above the operations manager's 25,000 limit and must go to Thomas. This is exactly why you test both sides of every boundary."),
  "Week 8 · AI cash-flow forecasts": spot("The AI placed each receipt using the customer's average days late. Which row is wrong?", ["Customer", "Due in week", "Avg days late", "AI placed in week"], [
    ["Kochi retail (advances)", "1", "0", "1"],
    ["Sea Pearl Hotels", "3", "28", "3"],
    ["Hotel client, Fort Kochi", "5", "14", "7"],
    ["Sharjah villa client", "2", "7", "3"],
  ], 1, "Sea Pearl pays 28 days (4 weeks) late, so its receipt belongs in week 7, not week 3. Placing it on the due date makes weeks 3-6 look safer than they are."),
  "Week 9 · Leadvyne to ERPNext: won deal to sales order": spot("Weekly reconciliation: won deals vs ERPNext Sales Orders. Which row shows a problem?", ["Leadvyne deal", "Stage", "ERPNext Sales Order"], [
    ["D-101 Sea Pearl", "Won", "SO-0451"],
    ["D-102 Kochi retail", "Won", "SO-0452"],
    ["D-103 Fort Kochi hotel", "Won", "SO-0453 and SO-0454"],
    ["D-104 Sharjah villa", "Lost", "None"],
  ], 2, "One won deal created two Sales Orders: the duplicate check on the deal ID failed. A lost deal with no order is correct."),
  "Week 10 · Hiring with AI, fairly": spot("AI screening notes for the Sharjah showroom assistant. Which reason is unfair?", ["Candidate", "AI score", "AI reason"], [
    ["C-01", "8/10", "4 years furniture retail; English and Arabic; met monthly targets"],
    ["C-02", "4/10", "No sales or customer-facing experience listed"],
    ["C-03", "3/10", "Married with two children, may not want late shifts"],
    ["C-04", "7/10", "2-year gap, then 3 years showroom sales with strong results"],
  ], 2, "Marital status and children have nothing to do with the job and must not affect the score. Ask everyone the same question about shift availability instead."),
  "Week 11 · AI mistakes and fraud: fake invoices, bank changes and deepfakes": spot("Thursday payment run: Nisha's fraud check. One payment is wrongly cleared. Tap it.", ["Payee", "Amount (INR)", "What the check found", "Decision"], [
    ["Malabar Timbers", "1,47,200", "PO, GRN and invoice match; bank details unchanged", "Pay"],
    ["Foam supplier", "62,400", "Three-way match OK; bank details changed by email yesterday", "Pay"],
    ["Hardware supplier", "18,300", "Invoice number already paid last month", "Hold: possible duplicate"],
    ["New supplier, Kerala Wood Traders", "2,40,000", "No PO; urgent voice note from 'Thomas'", "Hold: call Thomas on his known number"],
    ["Kochi showroom landlord", "1,20,000", "Same account as every month; approved by Thomas", "Pay"],
  ], 1, "The foam supplier's bank details changed by email: the classic fraud flag. Hold the payment, call the supplier on the number already on file, and have a second person approve the change before paying."),
};
for (const [title, c] of Object.entries(CHALLENGES)) if (BIZ_PLAY[title]) BIZ_PLAY[title].challenge = c;
