// Story and game for every lesson of AI Startup Consultant, shown as swipeable story cards on the student portal.
// The running story: you are the new startup consultant at LaunchPad Studio (Kochi and Dubai), working for
// Sara Al Mansoori, Senior Partner. Clients: Nikhil (FreshBox, Kochi), Fatima (Noora Modest Wear, Dubai) and
// Arjun (Ksheera Farms, Thrissur), plus an investor panel (an angel, a VC associate and a bank manager).
// You start as a junior and, by the capstone, write your own consulting report.
//
// Games:
//   sort: { type: "sort", prompt, left, right, items: [[text, "L" | "R", why], ...] }  (swipe left or right)
//   pick: { type: "pick", prompt, rounds: [{ q, options: [...], answer, why }] }  (choose the best option)
// Some lessons also have a bonus challenge (CHALLENGES below):
//   spot: { type: "spot", prompt, header: [...], rows: [[...], ...], wrong: rowIndex, why }  (tap the wrong row)
// Keys are the module titles. Admins can edit any lesson's story and game in the console (Interactive JSON field).

const sort = (prompt, left, right, items) => ({ type: "sort", prompt, left, right, items });
const pick = (prompt, rounds) => ({ type: "pick", prompt, rounds });
const spot = (prompt, header, rows, wrong, why) => ({ type: "spot", prompt, header, rows, wrong, why });

export const SUP_PLAY = {
  // ------------------------------------------------------------------ intro
  "Intro · Welcome and how this course works": {
    story: "Welcome to LaunchPad Studio! Sara Al Mansoori, the senior partner, splits her week between the Kochi office near Kerala Startup Mission and the Dubai office. You've just joined as her new startup consultant, and three founders are already waiting to meet you.",
    game: sort("Myth or true? Swipe each one.", "Myth", "True", [
      ["AI can validate a startup idea for me, so I can skip talking to customers", "L", "AI has never met your customers. Evidence comes from real interviews; AI helps you analyse them later."],
      ["Every task is done by hand first, then with AI", "R", "Term 1 teaches the job by hand; Term 2 repeats it with AI so you can catch AI's mistakes."],
      ["Each week has two live classes and one AI live lab", "R", "Live classes explain and practise; the lab puts you in front of an AI founder, investor or Sara."],
      ["It's fine to paste a real founder's revenue and customer list into a public AI tool", "L", "Never without permission. Use lab data, anonymise, and use approved business accounts."],
      ["The capstone is a consulting report for a real Kerala or UAE startup", "R", "Week 12: a full report with evidence, market size, model, deck and a launch plan."],
    ]),
  },
  "Intro · Job opportunities after this course": {
    story: "Over karak chai, Sara asks: \"Where do you see yourself in two years? Incubator, founder's office, or your own consulting practice?\" Let's map the options.",
    game: sort("Fresher role or a step up later?", "Start here (fresher)", "Grow into (2-4 years)", [
      ["Research or business analyst at a startup or incubator", "L", "Market research, competitor maps and models are classic first tasks."],
      ["Startup or program associate at an incubator", "L", "Incubators hire freshers to support founders, run pitch days and track cohorts."],
      ["No-code and automation assistant for small companies", "L", "Glide apps, Zapier flows and CRM setup are skills you can prove early."],
      ["Engagement lead running several client projects", "R", "Needs a few years of client work and judgement behind you."],
      ["Investment associate at a VC fund", "R", "Usually comes after experience in startups, finance or consulting."],
      ["Independent consultant with retained startup clients", "R", "Founders pay for a track record: build it with verified work first."],
    ]),
  },
  "Intro · How much time AI and automation save": {
    story: "Your first Monday. Sara drops three folders on your desk: Nikhil needs a market brief, Fatima needs a financial model, Arjun needs a pitch deck, all by Friday. \"By hand, that's two weeks,\" she says. \"With AI, it's possible, if you check everything.\"",
    game: pick("Where does AI save time, and where must you stay in charge?", [
      { q: "You need a market brief for FreshBox by Friday. What is the best use of AI?", options: ["Use AI to find sources and draft the brief, then open every source and check each number", "Ask AI for the market size and paste its number into the brief", "Skip AI; it is never reliable for research"], answer: 0, why: "AI speeds up finding and drafting, but a client number must come from a source you opened. Pasting an unchecked AI number is how invented facts reach investors; refusing AI throws away days of saved time." },
      { q: "An automated flow sends WhatsApp replies to new Noora leads. Who should handle a lead asking about a bulk wedding order?", options: ["The automation, with a standard discount", "Nobody until next week's review", "A person, quickly, because it is a high-value lead"], answer: 2, why: "Automation handles the routine welcome; valuable or unusual leads need a person fast. A standard discount may lose money on a bulk order." },
      { q: "Copilot drafts Arjun's financial model in an hour. What must happen before it goes to the bank?", options: ["Nothing; Copilot formulas are always right", "Sara signs it without reading", "You audit units, totals and formulas, and keep an audit log"], answer: 2, why: "AI-built models still have lakh/crore slips, broken totals and wrong growth logic. A person audits and approves anything sent to a bank or investor." },
    ]),
  },

  // ------------------------------------------------------------------ week 1
  "Week 1 · What a startup consultant does": {
    story: "Your first client meeting: Nikhil from FreshBox walks in with a laptop full of app designs. \"We just need investors,\" he says. Sara whispers to you: \"Find out what he actually knows about his customers.\"",
    game: pick("What should a good consultant do?", [
      { q: "Nikhil says FreshBox only needs a pitch deck to raise money. He has not spoken to any customers. What do you suggest first?", options: ["Design a beautiful deck straight away", "Run customer interviews to test the problem, then build the deck on evidence", "Tell him the idea will fail"], answer: 1, why: "A deck without evidence won't survive investor questions. Interviews come first; you don't know yet whether the idea fails, so a verdict now would be a guess." },
      { q: "At the first meeting, which question tells you most about the startup's urgency?", options: ["How much cash do you have, and how many months will it last?", "What is your favourite startup?", "Which app colours do you like?"], answer: 0, why: "Cash and runway set the timeline for everything you plan. The others are small talk or design details." },
      { q: "Your evidence shows Nikhil's target customer is wrong. What do you do?", options: ["Tell him clearly, with the evidence, and suggest the next test", "Hide it so he stays a happy client", "Change the data so it fits his plan"], answer: 0, why: "Founders pay for the truth. Hiding or changing evidence wastes their money and your reputation." },
      { q: "What belongs in a one-page engagement note for a new founder client?", options: ["Only the fee", "A list of famous startups", "Scope, deliverables, dates, fee and what the founder must provide"], answer: 2, why: "A clear scope and the founder's commitments (data, access to customers) prevent arguments later. Fee alone leaves everything else unclear." },
    ]),
  },
  "Week 1 · Problem first: validating an idea": {
    story: "Sara hands you a sticky note: 'FreshBox: 12 assumptions, test the riskiest first.' Nikhil insists the riskiest is the app design. You suspect it's whether busy Kochi couples cook at all.",
    game: sort("Riskiest assumption or lower risk for FreshBox right now?", "Lower risk now", "Riskiest: test first", [
      ["Working couples in Kochi cook dinner at home on weekdays", "R", "If they don't cook at home, nobody needs a meal kit. The whole business depends on it."],
      ["Customers will pay about ₹499 for a kit", "R", "If the price doesn't work, the unit economics fail. Test it early with real offers."],
      ["The app should have a dark mode", "L", "A design detail. It can be decided after the idea is proven."],
      ["Customers trust a new brand with fresh fish and meat", "R", "Food trust is a deal-breaker in Kerala. Test it in interviews and a pilot."],
      ["The logo should be green", "L", "Branding can change any time at low cost."],
      ["FreshBox can use a standard accounting tool", "L", "Many tools exist; this won't kill the business."],
    ]),
  },
  "Week 1 · Customer interviews the Mom Test way": {
    story: "Nikhil proudly shows you his interview script. The first question: \"Would you love a healthy meal kit delivered to your door?\" Sara raises an eyebrow and passes it to you to fix.",
    game: sort("Good Mom Test question or bad one?", "Bad question", "Good question", [
      ["Would you buy a meal kit for ₹499?", "L", "A hypothetical about the future. People say yes to be polite."],
      ["When did you last order dinner instead of cooking? What did you order?", "R", "Specific past behaviour: real facts you can count."],
      ["Don't you think cooking takes too much time?", "L", "A leading question. It tells them the answer you want."],
      ["What did you spend on takeaway last week?", "R", "A real number from the past, not an opinion."],
      ["What have you tried to make weekday cooking easier?", "R", "Shows whether they care enough to have looked for solutions."],
      ["Do you like our app idea?", "L", "Invites a compliment. Compliments are not evidence."],
    ]),
  },
  "Week 1 · Turning interviews into evidence": {
    story: "Twenty FreshBox interviews done. Nikhil is thrilled: \"Everyone said it was a great idea!\" Sara slides the notes to you: \"Now tell me what the evidence actually says.\"",
    game: pick("Turn the notes into honest evidence.", [
      { q: "Twelve of 20 interviewees said 'Great idea!', but only 6 cooked at home 4+ nights last week. Your pass mark was 8 of 20 cooking at home 4+ nights. Result?", options: ["Pass: 12 people liked it", "Fail: only 6 meet the pass mark of 8", "Can't tell without more compliments"], answer: 1, why: "The pass mark was about past behaviour, not compliments. Six is below eight, so the test fails for this segment. Compliments don't count." },
      { q: "All 20 interviewees live in one apartment complex in Kakkanad where Nikhil's cousin lives. What is the main problem?", options: ["The sample is too narrow and may be biased", "Nothing: 20 is plenty", "The interviews were too short"], answer: 0, why: "One building and the founder's network give a narrow, friendly sample. Twenty interviews are fine in number, but not from one place." },
      { q: "Which note is best for the evidence summary?", options: ["'C07: \"I ordered from Swiggy four times last week, about ₹1,400\"'", "'Customer seemed keen'", "'Customer will probably buy'"], answer: 0, why: "An exact quote with a code and real past behaviour is traceable evidence. The others are your interpretation or a guess." },
    ]),
  },

  // ------------------------------------------------------------------ week 2
  "Week 2 · TAM, SAM and SOM": {
    story: "Nikhil's old deck says FreshBox's market is '₹50,000 crore'. When Sara asks where that came from, he says, \"Google.\" She turns to you: \"Rebuild it properly, TAM, SAM and SOM, and show every number.\"",
    game: pick("Get the market maths right.", [
      { q: "60,000 households spend ₹2,000 a month on meal kits. What is the yearly market?", options: ["₹12 crore", "₹1.2 crore", "₹144 crore"], answer: 2, why: "60,000 × ₹2,000 × 12 = ₹1,44,00,00,000 = ₹144 crore. ₹12 crore is the monthly figure; always check monthly vs yearly." },
      { q: "Which is the SAM for FreshBox?", options: ["All households in India", "Kochi households that cook at home and order online, within delivery range", "The 300 customers FreshBox hopes to win next month"], answer: 1, why: "SAM is the part you can actually serve with your product and channels. All of India is closer to TAM; next month's 300 is a sales target, not a market." },
      { q: "SAM is ₹180 crore. FreshBox expects 2% in three years. What is SOM?", options: ["₹3.6 crore", "₹36 crore", "₹0.36 crore"], answer: 0, why: "2% of ₹180 crore = ₹3.6 crore. Writing ₹36 crore is a 10-times slip, the kind investors notice at once." },
      { q: "How many rupees is ₹2.5 crore?", options: ["₹2,50,00,000 (25 million)", "₹25,00,000 (2.5 million)", "₹2,50,000"], answer: 0, why: "1 crore = 10,000,000, so 2.5 crore = 25,000,000, written ₹2,50,00,000 in Indian style. ₹25 lakh is a tenth of that." },
    ]),
  },
  "Week 2 · Top-down and bottom-up sizing": {
    story: "Arjun from Ksheera Farms brings a printout: 'India dairy market: lakhs of crores!' Sara smiles: \"Lovely number. Now build it from the bottom up, from Arjun's 600 subscribers.\"",
    game: sort("Top-down or bottom-up?", "Top-down", "Bottom-up", [
      ["Start from a national dairy market figure and take Kerala's share", "L", "Starts big and narrows down: top-down."],
      ["Households on Arjun's delivery routes × monthly spend × 12", "R", "Built from real customers and prices: bottom-up."],
      ["A paid industry report says UAE modest fashion is worth billions; take 1% for Noora", "L", "A share of a published big number is top-down, and easy to inflate."],
      ["Noora's 160 orders a month × AED 250 average order × 12", "R", "Built from the startup's own numbers: bottom-up."],
      ["Count Thrissur apartments within 5 km of the farm and multiply by expected sign-ups", "R", "Counts reachable customers one by one: bottom-up."],
    ]),
  },
  "Week 2 · Competitor analysis": {
    story: "Fatima says Noora Modest Wear has 'no real competitors'. Sara books a mystery-shopping afternoon in Deira and asks you to list who Fatima's customers really buy from.",
    game: sort("Direct competitor of Noora, or indirect/substitute?", "Indirect or substitute", "Direct competitor", [
      ["Another Instagram abaya brand delivering across the UAE", "R", "Same product, same customer, same channel: direct."],
      ["An abaya shop in a Dubai mall", "L", "Same need, different way of buying: indirect."],
      ["A local tailor who stitches abayas to order", "L", "Solves the same need another way: a substitute."],
      ["An online modest-fashion store that also sells abayas to UAE shoppers", "R", "Sells the same product to the same customers online: direct."],
      ["Wearing last year's abaya one more season", "L", "The 'do nothing' option: a substitute."],
    ]),
  },
  "Week 2 · Positioning and the market brief": {
    story: "Your first market brief is due. Sara reads the draft and circles every chart: \"Beautiful. But so what? Every chart needs a line telling Arjun what to do.\"",
    game: pick("Choose the stronger positioning or brief.", [
      { q: "Which positioning statement is strongest for Ksheera Farms?", options: ["'Ksheera is the best milk brand in Kerala.'", "'Ksheera uses technology to disrupt dairy.'", "'For Thrissur families who want fresh milk by 6:30 am, Ksheera is the farm-to-home subscription from its own farm, unlike packet milk from a distant plant.'"], answer: 2, why: "It names the customer, need, category, benefit and alternative. 'Best' and 'disrupt' are claims with no customer or proof." },
      { q: "Your positioning map puts price on one axis. What should the other axis be?", options: ["Something customers care about, such as freshness or delivery time", "The founder's favourite colour", "Company age"], answer: 0, why: "Both axes should be things customers use to choose. Company age rarely decides a milk purchase." },
      { q: "A chart shows competitor prices. Which 'so what' line is best?", options: ["'Prices vary.'", "'Ksheera is ₹6 a litre above the cheapest brand, so it must win on freshness and morning delivery, not price.'", "'See chart above.'"], answer: 1, why: "A 'so what' says what the data means for the decision. The others just repeat or point to the chart." },
    ]),
  },

  // ------------------------------------------------------------------ week 3
  "Week 3 · Business models and the Lean Canvas": {
    story: "Sara pins three blank Lean Canvases on the Kochi office wall, one for each client. \"Problem and customer first,\" she says. Nikhil has already filled in 'Solution: app' in big letters.",
    game: sort("Fixed cost or variable cost?", "Fixed cost", "Variable cost", [
      ["Office rent in Kochi", "L", "Paid every month whatever the sales."],
      ["Ingredients for each FreshBox kit", "R", "Rises with every kit sold."],
      ["Packaging and delivery per Noora order", "R", "Each order adds its own packing and courier cost."],
      ["Salary of a full-time developer", "L", "Paid monthly regardless of orders."],
      ["Payment gateway fee on each order", "R", "A percentage or fee charged per transaction."],
      ["Monthly subscription for accounting software", "L", "Same amount each month whatever the volume."],
    ]),
  },
  "Week 3 · Unit economics: CAC and contribution": {
    story: "Fatima is proud: \"Noora sells AED 40,000 a month!\" Sara asks a quieter question: \"And how much does each customer cost you, and what does each order really leave behind?\" Fatima looks at you.",
    game: pick("Work out Noora's unit economics.", [
      { q: "Noora spent AED 12,000 on marketing last month and won 80 new customers. What is CAC?", options: ["AED 150", "AED 96", "AED 1,500"], answer: 0, why: "CAC = AED 12,000 ÷ 80 = AED 150. The other numbers come from dividing the wrong way or slipping a zero." },
      { q: "An order is AED 262.50 including 5% VAT. What price should you use for unit economics?", options: ["AED 250", "AED 262.50", "AED 275"], answer: 0, why: "Remove the VAT: 262.50 ÷ 1.05 = AED 250. VAT is collected for the government, not earned by Noora." },
      { q: "Order AED 250 (ex-VAT), product AED 90, packing and delivery AED 30, payment fee AED 5, returns cost AED 15 an order on average. Contribution?", options: ["AED 125", "AED 160", "AED 110"], answer: 2, why: "250 - 90 - 30 - 5 - 15 = AED 110. Forgetting returns gives AED 125, the most common unit-economics error: missing a variable cost." },
      { q: "Half of Noora's new customers came from free Instagram posts. Which CAC should you show an investor?", options: ["Only blended CAC, because it looks better", "Both blended and paid CAC, clearly labelled", "Neither"], answer: 1, why: "Blended CAC includes free customers and looks lower. Investors want to know what growth costs when you pay for it, so show both and label them." },
    ]),
  },
  "Week 3 · LTV, payback and churn": {
    story: "Arjun shows you Ksheera's subscriber list. \"We lose a few every month, but we always get new ones.\" Sara: \"How many is 'a few'? That number decides whether this business is worth funding.\"",
    game: pick("Calculate LTV, payback and the effect of churn.", [
      { q: "Ksheera earns ₹450 contribution per subscriber a month, and churn is 5% a month. What is LTV?", options: ["₹9,000", "₹2,250", "₹36,000"], answer: 0, why: "Lifetime = 1 ÷ 0.05 = 20 months; LTV = ₹450 × 20 = ₹9,000. ₹36,000 uses revenue (₹1,800 × 20) instead of contribution." },
      { q: "Churn rises from 5% to 10% a month. What happens to LTV?", options: ["It halves, to ₹4,500", "It stays the same", "It doubles"], answer: 0, why: "Lifetime falls from 20 to 10 months, so LTV halves. Churn is one of the most powerful numbers in a subscription business." },
      { q: "CAC is ₹1,800 and monthly contribution is ₹450. What is the payback period?", options: ["2 months", "40 months", "4 months"], answer: 2, why: "Payback = CAC ÷ monthly contribution = 1,800 ÷ 450 = 4 months." },
      { q: "Of 100 customers who joined in March, 90 still pay in April and 81 in May. What is this kind of table called?", options: ["A cohort table", "A balance sheet", "A pitch deck"], answer: 0, why: "Tracking one joining group over time is a cohort. Here, monthly churn is about 10% (100 → 90 → 81)." },
    ]),
  },
  "Week 3 · Pricing for Kerala and UAE customers": {
    story: "Fatima wants to run 30% off for Eid on everything. Arjun wants to drop his milk price to match Milma. Sara sighs: \"Two clients, one problem. Show them what discounts do to contribution.\"",
    game: sort("Good pricing practice or a pricing mistake?", "Mistake", "Good practice", [
      ["Testing two prices with real pre-order pages", "R", "Real offers show what people actually pay."],
      ["Asking customers 'What would you pay?' and using the answer as the price", "L", "Hypothetical answers are unreliable; test with real offers."],
      ["Showing UAE shoppers prices that include 5% VAT", "R", "Consumer prices in the UAE are shown including VAT."],
      ["Matching the cheapest competitor without checking contribution", "L", "Copying the lowest price can leave nothing to cover fixed costs."],
      ["Working out what a discount does to contribution before running it", "R", "A 20% discount can cut contribution by far more than 20%."],
      ["Setting Noora's price only by adding 20% to product cost", "L", "Cost-plus ignores the value customers see in design and fit."],
    ]),
  },

  // ------------------------------------------------------------------ week 4
  "Week 4 · Building a 3-year projection in Excel": {
    story: "Nikhil emails a spreadsheet: one sheet, numbers typed straight into formulas, and year 3 revenue of ₹100 crore. Sara forwards it to you with one word: 'Rebuild.'",
    game: pick("Build the projection the right way.", [
      { q: "Where should the growth rate input live in a well-built model?", options: ["Typed inside each revenue formula", "On the Assumptions sheet, in blue, referenced by the formulas", "In an email to the founder"], answer: 1, why: "One input cell, referenced everywhere, means you change it once and the whole model updates. Typed-in numbers hide assumptions and cause errors." },
      { q: "FreshBox has 1,000 customers in month 1 and grows 10% a month. About how many in month 12?", options: ["2,853", "2,100", "12,000"], answer: 0, why: "Growth compounds: 1,000 × 1.1^11 ≈ 2,853. Adding 10% of 1,000 each month (2,100) ignores compounding." },
      { q: "Year-1 revenue on the Summary sheet is ₹1.2 crore, but the 12 months add up to ₹1.08 crore. What do you do?", options: ["Fix it: the summary must equal the sum of months", "Ignore a small difference", "Round both to ₹1 crore"], answer: 0, why: "Totals must tie. A ₹12 lakh gap means a broken formula or a missing month; find and fix it." },
    ]),
  },
  "Week 4 · Burn rate and runway": {
    story: "Nikhil raised ₹50 lakh from family and is planning four hires. Sara asks you: \"How many months until FreshBox runs out of cash, before and after the hires?\"",
    game: pick("Burn and runway.", [
      { q: "FreshBox spends ₹6 lakh a month and earns ₹2 lakh. Cash is ₹50 lakh. What is the runway?", options: ["8.3 months", "25 months", "12.5 months"], answer: 2, why: "Net burn = ₹6 lakh - ₹2 lakh = ₹4 lakh; runway = 50 ÷ 4 = 12.5 months. 8.3 months uses gross burn." },
      { q: "Four hires add ₹2 lakh a month to costs. What is the new runway (same revenue)?", options: ["About 8.3 months", "12.5 months", "About 10 months"], answer: 0, why: "Net burn becomes ₹6 lakh; 50 ÷ 6 ≈ 8.3 months. Every hire shortens runway; show the founder before he signs offers." },
      { q: "With 12 months of runway, when should Nikhil start raising the next round?", options: ["When 1 month is left", "Soon, while 6-9 or more months remain", "Only after reaching profit"], answer: 1, why: "Fundraising often takes 3-6 months. Starting with little runway left forces a bad deal or a shutdown." },
      { q: "Noora's sales grew 30% last month, but the bank balance fell. Most likely reason?", options: ["Fatima paid for extra stock before selling it", "Sales were fake", "VAT went up"], answer: 0, why: "Profit is not cash. Paying suppliers for stock ahead of sales drains cash in a growing month." },
    ]),
  },
  "Week 4 · Break-even analysis": {
    story: "The VC associate on the panel emailed Arjun one question: \"When do you break even?\" Arjun forwards it to LaunchPad Studio. Sara: \"Give him a number and the month.\"",
    game: pick("Break-even maths.", [
      { q: "Ksheera's fixed costs are ₹2 lakh a month and each subscriber contributes ₹450 a month. How many subscribers to break even?", options: ["About 445", "About 4,445", "About 111"], answer: 0, why: "₹2,00,000 ÷ ₹450 ≈ 444.4, so 445 subscribers. With 600 today, Ksheera already covers its fixed costs." },
      { q: "FreshBox: fixed costs ₹4.5 lakh, price ₹499, variable cost ₹349. Variable cost rises to ₹379. New break-even?", options: ["3,000 kits", "1,500 kits", "3,750 kits"], answer: 2, why: "Contribution falls from ₹150 to ₹120; 4,50,000 ÷ 120 = 3,750 kits. A ₹30 cost rise pushes break-even up by 25%." },
      { q: "Fixed costs AED 18,000 a month and contribution margin 50%. What monthly revenue breaks even?", options: ["AED 9,000", "AED 36,000", "AED 27,000"], answer: 1, why: "Break-even revenue = fixed costs ÷ contribution margin = 18,000 ÷ 0.5 = AED 36,000." },
    ]),
  },
  "Week 4 · Funding options for Kerala and UAE startups": {
    story: "Three funding offers land on Sara's desk in one week: an angel for FreshBox, a bank loan meeting for Ksheera and a Dubai VC asking about Noora. \"Match each to the right client,\" she says, \"and do the dilution maths.\"",
    game: pick("Match funding to the startup.", [
      { q: "Ksheera has steady subscription revenue and covers its fixed costs. It needs ₹60 lakh for delivery vans. Which funding fits best?", options: ["A bank loan repaid from steady cash flow", "A VC round at a high valuation", "Crowdfunding from strangers"], answer: 0, why: "Steady cash flow can repay a loan, and Arjun keeps his equity. VCs look for very fast growth, and vans are a good fit for asset-backed debt." },
      { q: "FreshBox raises ₹50 lakh at a ₹4.5 crore pre-money valuation. What share does the angel get?", options: ["About 11.1%", "50%", "10%"], answer: 2, why: "Post-money = ₹4.5 crore + ₹0.5 crore = ₹5 crore; 50 lakh ÷ 5 crore = 10%. 11.1% wrongly divides by the pre-money." },
      { q: "Nikhil asks you to promise that FreshBox will get a Kerala Startup Mission grant. What do you say?", options: ["'Yes, KSUM gives every startup a grant'", "'KSUM runs support and grant schemes for eligible startups; let's check the current schemes and eligibility and apply if we fit'", "'Grants are never available in Kerala'"], answer: 1, why: "KSUM does run schemes, but eligibility and current programmes change. Never promise funding; check the official source and apply if eligible." },
    ]),
  },
  "Week 4 · Startup registration basics: India and the UAE": {
    story: "Fatima wants to open a second company for her Saudi expansion and asks whether a Dubai free zone or a mainland licence is better. Nikhil asks about 'that Startup India certificate'. Sara: \"Explain the options. Don't play lawyer.\"",
    game: sort("Accurate general statement, or a risky claim?", "Risky claim", "Accurate in general", [
      ["Eligible young companies can apply online for DPIIT recognition under Startup India", "R", "Correct in general: check the current eligibility rules on the Startup India portal."],
      ["DPIIT recognition means the startup never pays any tax", "L", "Wrong. Some tax benefits need separate approval and have conditions; recognition is not a blanket exemption."],
      ["UAE free zones usually allow full foreign ownership", "R", "Correct in general, which is why many startups choose them."],
      ["A free-zone company can always sell anywhere in the UAE mainland with no extra permits", "L", "Not always. Depending on the activity it may need extra permits, a distributor or a mainland licence."],
      ["The founder should confirm details with a CA, lawyer or business-setup provider", "R", "Rules change and depend on the case; consultants explain options, licensed advisers confirm."],
      ["Every startup in Kerala automatically gets a KSUM grant on registration", "L", "No. KSUM schemes have eligibility rules and selection."],
    ]),
  },

  // ------------------------------------------------------------------ week 5
  "Week 5 · The pitch deck": {
    story: "Arjun's first deck has 31 slides, a photo of every cow, and the ask on slide 29. The investor panel meets on Thursday. Sara: \"Twelve slides. One message each. Go.\"",
    game: sort("Keep it in Ksheera's deck or cut it?", "Cut it", "Keep it", [
      ["A traction slide: 600 subscribers, 5% monthly churn, ₹10.8 lakh monthly revenue", "R", "Real traction is the strongest slide in an early deck. 600 × ₹1,800 = ₹10.8 lakh."],
      ["Fifteen photos of the farm's cows", "L", "One good product photo is enough; the rest buries the message."],
      ["The ask: ₹60 lakh for vans, reaching 2,000 subscribers in 18 months", "R", "Amount, use and milestone: exactly what investors need."],
      ["Slide title 'Market'", "L", "A label, not a message. Write the finding as the title."],
      ["A competition slide showing Milma and private brands honestly", "R", "Pretending there are no competitors loses trust."],
      ["A slide of the founder's school certificates", "L", "The team slide should show relevant experience in one line each."],
    ]),
  },
  "Week 5 · Presenting and answering investor questions": {
    story: "Thursday, 10 am. The investor panel: Mr. Varghese the angel, Priya from a VC fund, and Mr. Ahmed from the bank. Arjun freezes at the first question and looks at you.",
    game: pick("Answer like a prepared founder.", [
      { q: "Priya (VC): 'What stops Milma copying you?' Which answer is best?", options: ["'They could, but our own farm, 6:30 am delivery and 600 loyal subscribers are hard to copy quickly; we are adding a second farm partner in June.'", "'Nothing can stop us, we are unique.'", "'We haven't thought about it.'"], answer: 0, why: "Direct answer, evidence, what you are doing about it. 'We are unique' sounds naive; 'not thought about it' loses the room." },
      { q: "Mr. Ahmed (bank) asks for churn by month for last year. Arjun doesn't have it ready. What should he say?", options: ["Guess 'about 2%'", "Change the subject", "'I'll send the monthly churn table by Monday'"], answer: 2, why: "Never guess a number. Promise a follow-up with a date, then keep the promise." },
      { q: "Which investor is most likely to ask 'How will you repay this?'", options: ["The angel", "The VC associate", "The bank manager"], answer: 2, why: "Banks lend money and need it back with interest; angels and VCs buy equity and look for growth." },
      { q: "The pitch must be cut from 10 minutes to 5. What do you keep?", options: ["Hook, problem, solution, proof, numbers and the ask", "Only the team slide", "All 12 slides, spoken faster"], answer: 0, why: "Keep the story and the ask; cut detail. Speaking faster just loses the panel." },
    ]),
  },
  "Week 5 · Go-to-market: customer, channels and the first 100": {
    story: "The panel liked Ksheera, but Priya asked: \"How do you get the next 100 subscribers?\" Sara gives you the week to plan Arjun's go-to-market, and FreshBox's launch too.",
    game: pick("Pick the smarter go-to-market move.", [
      { q: "FreshBox is about to launch in Kochi with ₹1 lakh for marketing. Which first plan is best?", options: ["Launch across all of Kerala at once", "Start in two neighbourhoods near Infopark with apartment WhatsApp groups and free tasting kits", "Buy a billboard on the highway"], answer: 1, why: "A narrow beachhead where you can deliver well and learn fast. All of Kerala spreads ₹1 lakh too thin; a billboard is hard to measure." },
      { q: "Which is Noora's best ideal customer profile?", options: ["Women aged 25-40 in Dubai and Sharjah who buy fashion on Instagram and value modest designs", "Everyone in the UAE", "Tourists at the airport"], answer: 0, why: "An ICP is specific enough to target with ads and messages. 'Everyone' is not a customer profile." },
      { q: "Ksheera wants more subscribers cheaply. Which test fits a subscription business best?", options: ["A referral offer: give a friend a free week, get a free week", "A TV advert", "Cutting the price by 40%"], answer: 0, why: "Happy subscribers bring neighbours on the same routes at low cost. TV is expensive; a 40% price cut wipes out contribution." },
    ]),
  },
  "Week 5 · Funnel metrics and the launch plan": {
    story: "FreshBox's first Instagram campaign ran for two weeks. Nikhil sends a screenshot: lots of likes, a few orders. Sara: \"Likes don't pay rent. Work out the funnel and find the leak.\"",
    game: pick("Funnel maths and the leaky step.", [
      { q: "25,000 impressions and 500 clicks. What is the CTR?", options: ["0.2%", "5%", "2%"], answer: 2, why: "CTR = 500 ÷ 25,000 = 0.02 = 2%." },
      { q: "500 clicks gave 50 leads and 5 first orders. What share of leads ordered?", options: ["1%", "10%", "50%"], answer: 1, why: "5 ÷ 50 = 10% of leads ordered. As a share of clicks it is 5 ÷ 500 = 1%; be clear which step you mean." },
      { q: "Ad spend was ₹7,500 for those 5 orders. What is CAC?", options: ["₹1,500", "₹150", "₹15"], answer: 0, why: "₹7,500 ÷ 5 = ₹1,500 per customer, far above a ₹150-per-kit contribution. That needs fixing before spending more." },
      { q: "CTR is healthy but only 10% of leads order, and leads wait a day for a reply. What do you fix first?", options: ["Reply to leads within minutes and improve the first offer", "Make the ads brighter", "Double the ad budget"], answer: 0, why: "The leak is after the lead arrives. More ads only pour more people into a leaky step." },
    ]),
  },

  // ------------------------------------------------------------------ week 6
  "Week 6 · AI research tools for consultants": {
    story: "Term 2 begins. Sara gives you a Perplexity login and a challenge: \"Last month the Ksheera market brief took you three days. Do Noora's in one, with every source checked.\"",
    game: sort("Good research prompt habit or bad one?", "Bad habit", "Good habit", [
      ["Ask for a table with figure, source name, year and link", "R", "Makes every claim checkable."],
      ["Ask 'What is the market size?' with no place, product or year", "L", "Vague prompts get vague, often wrong, answers."],
      ["Tell the AI to say 'Not found' when there is no source", "R", "Reduces invented answers."],
      ["Ask for the evidence that the market is small, too", "R", "Balances the AI's tendency to agree with you."],
      ["Copy the AI's summary straight into the client brief", "L", "Every number must be checked against its source first."],
      ["Upload the actual government report and ask questions about it", "R", "Answers grounded in a document in front of the AI are more reliable."],
    ]),
  },
  "Week 6 · Checking sources and catching hallucinations": {
    story: "An AI tool told you Dubai's online abaya market 'grew 340% last year, per the Gulf Modest Fashion Index'. It sounds perfect for Fatima's deck. Sara: \"Find me that report. I'll wait.\"",
    game: pick("Source check: keep, fix or remove?", [
      { q: "The AI cites a report by name, but the link goes to a publisher's home page and you can't find the report anywhere. What do you do?", options: ["Keep it; the AI named a source", "Change the number to something smaller", "Remove the figure or label it an unverified assumption"], answer: 2, why: "A report you can't find may be invented. Inventing a 'safer' number is no better: remove it or mark it clearly as unverified." },
      { q: "The source is real, but the figure is for the whole GCC, and the AI wrote 'Dubai'. What do you do?", options: ["Use it as Dubai", "Relabel it as GCC and find a Dubai or UAE figure if needed", "Divide it by six"], answer: 1, why: "Place matters. Dividing by the number of countries is a guess, not data." },
      { q: "An AI figure says 'AED 2.4 million', but the source says 'USD 2.4 million'. Roughly what is the right AED figure?", options: ["About AED 8.8 million", "AED 2.4 million", "About AED 0.65 million"], answer: 0, why: "USD 1 ≈ AED 3.67, so 2.4 × 3.67 ≈ AED 8.8 million. Units and currency are a common hallucination slip." },
      { q: "Which is the biggest red flag in an AI research answer?", options: ["A number with a link, a year and a publisher", "A number that matches two independent sources", "A very round, very high growth rate with no link"], answer: 2, why: "Round, extreme numbers with no source are typical of hallucinations. The others pass basic checks." },
    ]),
  },
  "Week 6 · AI interview analysis": {
    story: "Fatima recorded 15 customer calls in Arabic and English. \"Can AI just tell me what they want?\" Sara nods at you: \"It can help. You make sure every quote is real.\"",
    game: sort("Safe and sound practice, or a mistake?", "Mistake", "Good practice", [
      ["Replace names and phone numbers with codes before using AI", "R", "Protects customers' privacy."],
      ["Search every AI-picked quote in the transcript before using it", "R", "AI often merges or 'improves' quotes."],
      ["Count 'I'd definitely buy it' answers as strong evidence", "L", "Hypotheticals are bad data, even when AI tags them."],
      ["Record calls without telling the customer", "L", "Always ask permission to record."],
      ["Ask AI which interviewees do NOT have the problem", "R", "Disconfirming evidence prevents a one-sided summary."],
      ["Use the AI's theme counts without recounting any", "L", "Recount the top themes yourself; AI counts can be off."],
    ]),
  },
  "Week 6 · AI-assisted market sizing": {
    story: "A chatbot sized Ksheera's market in ten seconds: '₹2,160 crore SAM'. Arjun loves it. You remember your Term 1 number: ₹216 crore. One of you slipped a zero.",
    game: pick("Use AI for inputs, Excel for maths.", [
      { q: "1 lakh households × ₹1,800 a month × 12. The chatbot says ₹2,160 crore. Which is right?", options: ["₹2,160 crore", "₹216 crore", "₹21.6 crore"], answer: 1, why: "1,00,000 × 1,800 × 12 = 2,16,00,00,000 = ₹216 crore. The chatbot slipped a zero, which is why Excel does the maths." },
      { q: "What is the best job for AI in market sizing?", options: ["Suggesting the approach and the inputs to find, with sources", "Producing the final number for the deck", "Choosing the SOM percentage alone"], answer: 0, why: "AI is good at structure and finding sources. The final maths and judgement calls stay with you, in Excel." },
      { q: "A UAE figure says 'USD 120 million'. You need AED. What do you use?", options: ["About AED 440 million (× 3.67)", "AED 120 million", "About AED 33 million (÷ 3.67)"], answer: 0, why: "Converting USD to AED multiplies by about 3.67: 120 × 3.67 ≈ 440. Dividing goes the wrong way." },
    ]),
  },

  // ------------------------------------------------------------------ week 7
  "Week 7 · Building a competitor tracker with AI": {
    story: "Fatima heard a rival brand cut prices before Ramadan. Sara wants a living competitor tracker for Noora, updated every month. \"AI can fill it. You check every price on the live site.\"",
    game: pick("Run the tracker well.", [
      { q: "A rival's abaya went from AED 320 to AED 280. What is the price change?", options: ["-12.5%", "-14.3%", "-40%"], answer: 0, why: "(280 - 320) ÷ 320 = -40 ÷ 320 = -12.5%. -14.3% wrongly divides by the new price." },
      { q: "AI suggests a competitor called 'Zahra Abayas Dubai' you've never heard of. Next step?", options: ["Add it to the tracker straight away", "Ignore all AI suggestions", "Check it exists: website, Instagram or company listing"], answer: 2, why: "AI can invent or mix up company names. Verify first; useful suggestions are still worth checking." },
      { q: "Which competitor research method is NOT acceptable?", options: ["Buying their product as a normal customer", "Reading their public Instagram and reviews", "Creating a fake supplier account to get their price list"], answer: 2, why: "Deception and fake accounts cross the ethical line. Mystery shopping as a real customer and reading public pages are fine." },
    ]),
  },
  "Week 7 · Automated competitor alerts with Zapier": {
    story: "Checking ten competitors by hand ate your whole Wednesday last month. Sara: \"Build a Zapier flow so the alerts come to you, summarised, every Monday.\"",
    game: sort("Zapier trigger or action?", "Trigger (starts the Zap)", "Action (what the Zap does)", [
      ["A new item appears in a competitor's blog RSS feed", "L", "An event that starts the flow: a trigger."],
      ["Add a row to the competitor tracker sheet", "R", "Something the Zap does after the trigger: an action."],
      ["A Google Alert email arrives for a competitor name", "L", "A new email is the event that starts the flow."],
      ["Summarise the item in two lines with an AI step", "R", "A step the Zap performs on the data: an action."],
      ["Send the weekly digest email to the consultant", "R", "The final action in the flow."],
    ]),
  },
  "Week 7 · Review mining with AI": {
    story: "Arjun shares 300 Google reviews of rival milk brands in Thrissur. \"What are people angry about?\" You paste them into an AI tool, and Sara reminds you to read 20 yourself first.",
    game: pick("Mine reviews responsibly.", [
      { q: "AI groups 300 reviews and says 'late delivery' is the top complaint (90 reviews). You read 20 and find 8 about late delivery. Is the AI theme plausible?", options: ["Yes: 8 of 20 is 40%, close to 90 of 300 (30%)", "No: it must be exactly 30%", "Can't tell without reading all 300"], answer: 0, why: "A sample of 20 won't match exactly, but 40% vs 30% is close enough to trust the theme. Reading all 300 defeats the purpose." },
      { q: "Forty 5-star reviews for one brand appeared on the same day with similar wording. What do you suspect?", options: ["A great product launch", "Possibly fake or paid reviews; treat them with caution", "A bug in Google Maps"], answer: 1, why: "Bursts of similar reviews on one day are a classic sign of fake or paid reviews." },
      { q: "Reviews show rivals often deliver after 8 am. What should Ksheera do?", options: ["Test a 'milk by 6:30 am' promise with current subscribers", "Ignore it", "Post angry replies on rivals' reviews"], answer: 0, why: "A competitor's weakness becomes a promise to test. Attacking rivals publicly hurts Ksheera's reputation." },
    ]),
  },

  // ------------------------------------------------------------------ week 8
  "Week 8 · Excel Copilot for financial models": {
    story: "The studio gets Microsoft 365 with Copilot. Sara asks you to rebuild Nikhil's FreshBox model with it. \"Faster, please. But I want to understand every cell.\"",
    game: sort("Good way to use Copilot, or a risky one?", "Risky", "Good use", [
      ["Build the Assumptions sheet yourself, then ask Copilot to add formula columns that reference it", "R", "You control the inputs; Copilot does the repetitive formulas."],
      ["Ask Copilot to explain a formula you didn't write", "R", "Understanding every cell is part of owning the model."],
      ["Let Copilot type growth rates directly into formulas", "L", "Hard-coded inputs hide assumptions and break when you change them."],
      ["Save a version before a big AI change", "R", "You can go back if the change breaks the model."],
      ["Send Copilot's first draft to the investor without checking", "L", "AI-built models need an audit before anyone outside sees them."],
    ]),
  },
  "Week 8 · Auditing an AI-built model": {
    story: "An AI tool built Arjun's 18-month model for the bank. It looks beautiful. Sara: \"Mr. Ahmed will find any error in five minutes. Find them first.\"",
    game: pick("Run the model audit.", [
      { q: "Revenue per subscriber is ₹21,600 a month in the model. Price is ₹1,800 a month. What happened?", options: ["The yearly figure (₹1,800 × 12) was used as monthly", "Prices went up", "Nothing is wrong"], answer: 0, why: "₹21,600 is the yearly spend. Monthly vs yearly slips multiply revenue by 12; check units first." },
      { q: "A cell shows =B5*1.08 for growth. What is the problem?", options: ["The 8% is hard-coded; it should reference the Assumptions sheet", "None", "It should be =B5+1.08"], answer: 0, why: "Typed-in numbers hide the assumption and won't update. =B5+1.08 would add 1.08 instead of growing 8%." },
      { q: "Cash balance should be opening cash + net cash flow. Month 6 shows ₹4.2 crore when months 1-5 were around ₹40 lakh. Most likely error?", options: ["A lakh/crore slip", "Great sales", "Normal rounding"], answer: 0, why: "A jump of about 10 times in one month usually means a unit slip (₹42 lakh written as ₹4.2 crore). Check the cell." },
      { q: "Which belongs in the audit log?", options: ["Only 'model checked'", "The AI's apology", "Issue, cell, fix and who checked"], answer: 2, why: "A specific log shows the bank what was fixed and by whom, and helps the next review." },
    ]),
  },
  "Week 8 · Scenarios and sensitivity with AI": {
    story: "The bank asked Ksheera: \"What if churn doubles?\" Arjun panicked and emailed Sara at midnight. Sara forwards it to you: \"Build the scenarios. Calm numbers calm founders.\"",
    game: pick("Scenarios and sensitivity.", [
      { q: "Contribution is ₹450 a month per subscriber. LTV at 5% churn is ₹9,000. What is LTV at 10% churn?", options: ["₹4,500", "₹9,000", "₹18,000"], answer: 0, why: "Lifetime falls from 20 months to 10; ₹450 × 10 = ₹4,500. Doubling churn halves LTV." },
      { q: "How should you build three scenarios in one model?", options: ["Copy the model three times and edit each", "A scenario switch on the Assumptions sheet that changes the inputs", "Ask AI for three final numbers"], answer: 1, why: "One model with a switch stays consistent; three copies drift apart as you fix errors in one and not the others." },
      { q: "You change churn, then CAC, then price, one at a time, and record the effect on runway. What is this?", options: ["A sensitivity analysis", "A scenario", "A cohort"], answer: 0, why: "Changing one input at a time is sensitivity. A scenario changes several inputs together into one story (worst, base, best)." },
    ]),
  },

  // ------------------------------------------------------------------ week 9
  "Week 9 · AI pitch deck tools": {
    story: "An AI deck tool turned Noora's notes into 12 slick slides in four minutes. Slide 8 says 'Over 5,000 happy customers'. Fatima has about 1,200. Sara: \"Check every slide before anyone sees it.\"",
    game: sort("Keep it in the AI-drafted deck, or fix it?", "Fix or remove", "Keep", [
      ["'Over 5,000 happy customers' when the records show about 1,200", "L", "An invented number. Use the real figure from the data."],
      ["'Revolutionary, seamless, cutting-edge modest fashion'", "L", "AI clichés investors skip. Say what is different, plainly."],
      ["'160 orders a month at AED 250 average: AED 40,000 monthly sales'", "R", "Matches the data: 160 × 250 = 40,000."],
      ["An AI-generated photo of 'happy customers' who don't exist", "L", "Fake people mislead investors. Use real photos with permission."],
      ["A slide source note linking each number to the model", "R", "Lets you answer 'Where is that from?' in seconds."],
    ]),
  },
  "Week 9 · AI investor practice": {
    story: "Fatima pitches to real investors in Dubai next Tuesday. Tonight she rehearses with an AI VC you set up. After round one she says, \"It's harsher than my mother-in-law!\" Good.",
    game: pick("Get the most from AI investor practice.", [
      { q: "Which prompt gives the most useful rehearsal?", options: ["'Be nice and tell me my pitch is great.'", "'Write my pitch for me.'", "'You are a sceptical e-commerce VC in Dubai. Ask one hard question at a time, follow up on vague answers, and score me at the end.'"], answer: 2, why: "A specific, sceptical persona with follow-ups mimics a real meeting. Flattery teaches nothing; a pitch written for her won't sound like her." },
      { q: "The AI VC never asks about returns and refunds, but abaya e-commerce has many size returns. What do you do?", options: ["Assume real investors won't ask either", "Add it to the Q&A sheet with an answer from real data", "Remove returns from the model"], answer: 1, why: "AI practice is not prediction. Add the questions you know matter in this business." },
      { q: "Fatima's rehearsal transcript shows 40 'umm's and 3 minutes on the team slide. Best advice?", options: ["Practise the 2-minute version and cut the team slide to one line per person", "Speak faster", "Skip the team slide entirely"], answer: 0, why: "Shorter practice and tighter slides fix both. Speaking faster adds more mistakes; investors still want to see the team." },
    ]),
  },
  "Week 9 · Investor updates and data rooms": {
    story: "Noora closed a small angel round. Hessa, the angel, asks for monthly updates. Sara: \"The first update sets the tone. Draft it with AI, then check every number yourself.\"",
    game: sort("Belongs in the monthly investor update, or not?", "Not in the update", "In the update", [
      ["Revenue, customers, burn and runway for the month", "R", "Headline numbers investors track every month."],
      ["A challenge: Saudi shipping costs are 20% above plan", "R", "Bad news early builds trust and may bring help."],
      ["An ask: introductions to two Riyadh boutiques", "R", "Specific asks turn investors into helpers."],
      ["Every customer's name and phone number", "L", "Private data; investors don't need it."],
      ["A rewritten version of last month's numbers to look better", "L", "Never. Changing reported numbers destroys trust."],
    ]),
  },

  // ------------------------------------------------------------------ week 10
  "Week 10 · Choosing a no-code MVP": {
    story: "Nikhil got a quote of ₹8 lakh and four months from an app agency. Sara has another idea: \"Build the first version in Glide this week and see if anyone orders twice.\"",
    game: pick("Choose the right MVP.", [
      { q: "FreshBox needs users to choose a kit and a delivery slot, and the team to see orders. Which tool fits a first test?", options: ["Glide, built on a sheet in a few days", "A custom app from an agency for ₹8 lakh", "A full Bubble marketplace with seller logins"], answer: 0, why: "Glide covers simple ordering quickly and cheaply. The agency is too slow for a test; a marketplace adds features nobody asked for." },
      { q: "A Dubai client wants a marketplace with sellers, buyers, logins, payments and an API link. Which fits better?", options: ["Bubble", "Glide", "A Google Form"], answer: 0, why: "Bubble handles complex workflows, a full database, payments and API connections. Glide and forms suit simpler apps." },
      { q: "Which is the best MVP success criterion?", options: ["'People like the app'", "'The app looks professional'", "'In 4 weeks, 50 users place at least 2 orders each'"], answer: 2, why: "A specific, measurable behaviour with a deadline. Liking and looks are not evidence of demand." },
      { q: "Before building anything, Arjun wants to test whether subscribers will buy ghee too. What is the cheapest MVP?", options: ["A new app with a ghee section", "A WhatsApp message offering pre-orders to opted-in subscribers", "A TV advert"], answer: 1, why: "A pre-order offer to existing customers tests demand in a day at almost no cost. An MVP doesn't have to be an app." },
    ]),
  },
  "Week 10 · Building a Glide MVP with AI features": {
    story: "Saturday morning in the Kochi office: you and Nikhil build FreshBox's Glide app over filter coffee. By lunch it takes orders. By evening Nikhil wants an AI menu suggester, and Sara wants a cost cap on it.",
    game: sort("Do it in the FreshBox MVP, or leave it for later?", "Leave for later", "Do it now", [
      ["Tables for kits, orders and users", "R", "The data the order flow needs."],
      ["An order screen with a delivery slot", "R", "The core action the MVP must test."],
      ["A loyalty programme with five tiers", "L", "Nice later; it doesn't test the riskiest assumption."],
      ["A monthly cap on AI feature usage", "R", "Each AI call can cost money; cap it from day one."],
      ["Testing with 5 real users and watching them order", "R", "Finds the biggest confusions before launch."],
      ["Collecting users' dates of birth and office addresses", "L", "Collect only what you need: name, phone, delivery address."],
    ]),
  },
  "Week 10 · Automated lead funnels with Zapier and Leadvyne": {
    story: "Noora's Instagram ads bring leads at 11 pm, and Fatima answers them at 10 am. Sara: \"By then they've bought elsewhere. Wire the funnel: form to Leadvyne to WhatsApp, in under a minute.\"",
    game: pick("Build a funnel customers won't hate.", [
      { q: "A lead fills the form at 11 pm. What should happen first?", options: ["The lead is saved in Leadvyne with source tags and gets an instant WhatsApp welcome (they opted in)", "Nothing until morning", "Send ten promotional messages that night"], answer: 0, why: "Fast, consented first contact wins leads. Ten messages at night is spam and gets the number blocked." },
      { q: "Which is required before sending business WhatsApp messages to a lead?", options: ["Opt-in from the lead", "Their date of birth", "A paid ad"], answer: 0, why: "WhatsApp business messaging needs the customer's opt-in, plus approved templates for business-initiated messages and an easy opt-out." },
      { q: "The AI step tags a lead 'hot: wants 20 abayas for a wedding party'. What next?", options: ["Send the standard 10% discount automatically", "Move it to 'Lost'", "Alert Fatima to reply personally, with an AI-drafted reply she reviews"], answer: 2, why: "High-value leads deserve a person. The AI draft saves time; Fatima checks it." },
      { q: "Leadvyne shows the same customer three times. What should the Zap do?", options: ["Match on phone number or email before creating a contact", "Create a new contact every time", "Delete all three"], answer: 0, why: "A duplicate check keeps one clean record and stops the customer getting three welcome messages." },
    ]),
  },
  "Week 10 · Testing and improving the funnel": {
    story: "The Noora funnel went live on Monday. By Wednesday, Zapier shows 14 failed runs and one customer has received the welcome message four times. Sara: \"Test, then trust.\"",
    game: sort("Good funnel testing habit or bad?", "Bad habit", "Good habit", [
      ["Run five fake leads through every path before going live", "R", "Finds broken steps before real customers do."],
      ["Check the Zapier task history daily in the first week", "R", "Shows failed and repeated runs quickly."],
      ["Change the headline, offer and price at the same time in one A/B test", "L", "Test one thing at a time, or you won't know what worked."],
      ["Declare a winner after 20 visitors", "L", "Far too few. Wait for a few hundred visitors per version."],
      ["Set an error alert so failures reach you", "R", "Silent failures lose leads."],
      ["Fix the ads when trials don't turn into paying customers", "L", "If trials don't convert, the problem is the product or onboarding."],
    ]),
  },

  // ------------------------------------------------------------------ week 11
  "Week 11 · Choosing an ERP for a startup": {
    story: "Arjun tracks 600 subscribers in three notebooks and a WhatsApp group. Fatima's stock lives in a spreadsheet nobody trusts. Sara: \"Time for proper systems. Recommend one for each, with reasons.\"",
    game: pick("Pick the system that fits.", [
      { q: "Fatima uses Zoho CRM already, her accountant works in Zoho Books, and she needs UAE VAT. Strongest option?", options: ["Zoho Books plus Zoho Inventory", "A brand-new custom system", "Excel forever"], answer: 0, why: "It fits her existing tools, her accountant and UAE VAT. A custom build is slow and costly; spreadsheets are already failing." },
      { q: "Ksheera wants an open-source system it can self-host, with India GST support, subscriptions and stock. Which fits?", options: ["ERPNext", "A free notes app", "Only a WhatsApp group"], answer: 0, why: "ERPNext is open-source, can be self-hosted or hosted, and covers accounts, stock and GST in India." },
      { q: "What should decide the ERP choice most?", options: ["What a famous startup uses", "The startup's needs: products, stock, tax, accountant, integrations, budget and who maintains it", "The nicest logo"], answer: 1, why: "The right ERP fits this business. Copying another company ignores your own needs." },
    ]),
  },
  "Week 11 · Setting up ERPNext or Zoho Books": {
    story: "Setup day for Noora in Zoho Books and Ksheera in ERPNext. Your coffee goes cold while the setup wizards ask questions. Sara reviews every tax template before the first invoice goes out.",
    game: sort("Correct setup choice, or a mistake?", "Mistake", "Correct", [
      ["Noora (Dubai): currency AED and a 5% VAT standard-rate template", "R", "UAE standard VAT is 5%."],
      ["A sale from Kochi to a customer in Thrissur charged IGST", "L", "Both are in Kerala: intra-state, so CGST + SGST, not IGST."],
      ["Ksheera: financial year April to March", "R", "India's financial year runs April to March."],
      ["Import all 2,000 customers before testing the template", "L", "Import 5 rows first and check them, then the rest."],
      ["The sales staff get accounts-admin rights", "L", "Give each role only the rights it needs."],
      ["Raise one test invoice and check the tax lines and ledger postings", "R", "The first transaction proves the setup works."],
    ]),
  },
  "Week 11 · Connecting the startup stack": {
    story: "Ksheera now has Leadvyne for leads, ERPNext for billing and a dashboard for Arjun. Sara: \"Join them up so a new subscriber flows from WhatsApp to invoice without anyone retyping.\"",
    game: pick("Join the stack safely.", [
      { q: "A lead becomes 'Customer' in Leadvyne. What should the Zap do?", options: ["Check for an existing customer by phone, then create the customer and first invoice in the ERP", "Create the customer in the ERP every time, without checking", "Email Arjun to retype it"], answer: 0, why: "Check first to avoid duplicates, then create. Retyping is what the automation is meant to remove." },
      { q: "Which action should always need a person's approval?", options: ["Changing a tax template or price list", "Saving a new lead", "Tagging a lead's source"], answer: 0, why: "Tax and price changes affect every invoice and can cause legal and money errors. Routine data capture can be automated." },
      { q: "What should Arjun's monthly founder dashboard show?", options: ["Revenue, gross margin, subscribers, churn, cash and runway", "Only the number of WhatsApp messages sent", "The office temperature"], answer: 0, why: "The numbers that show health and feed the investor update." },
      { q: "How often should someone check the automation logs?", options: ["Never; it's automated", "Once a year", "Weekly, plus an alert for errors"], answer: 2, why: "Automations fail quietly. A weekly check and an error alert catch problems before they become billing mistakes." },
    ]),
  },

  // ------------------------------------------------------------------ week 12
  "Week 12 · Capstone brief: a consulting report": {
    story: "Sara calls you into her office. \"A founder from a KSUM-supported incubator asked us for a full consulting report. I want you to lead it.\" Twelve weeks ago you didn't know what SOM meant.",
    game: sort("Required in the capstone, or not needed?", "Not needed", "Required", [
      ["The founder's permission to use their startup", "R", "Always get permission; use a lab client if you can't."],
      ["8-10 Mom Test interviews with checked quotes", "R", "The evidence base for the whole report."],
      ["A 60-slide deck", "L", "Twelve slides with one message each."],
      ["A financial model with an audit log and scenarios", "R", "Shows the numbers are checked and tested."],
      ["A go-to-market plan with a prototype or funnel", "R", "Shows how the startup actually reaches customers."],
      ["Unverified AI statistics to make the market look bigger", "L", "Every number needs a source you opened, or an 'assumption' label."],
    ]),
  },
  "Week 12 · Writing the consulting report": {
    story: "Your report draft is 22 pages. Sara reads page one and stops. \"If the founder reads only this page, does she know what to do?\" You start the executive summary again.",
    game: pick("Write a report founders act on.", [
      { q: "Which executive summary opening is best?", options: ["'This report was prepared over six weeks using several methods.'", "'Ksheera should raise ₹60 lakh as a bank loan, not equity, and grow to 2,000 subscribers in two areas first, because cash flow covers repayments.'", "'Dairy is an interesting industry.'"], answer: 1, why: "Answer first: the recommendation and the main reason. Methods and background go later." },
      { q: "Which recommendation is complete?", options: ["'Launch a referral offer in June (owner: Arjun, budget ₹40,000, target 100 new subscribers at CAC under ₹1,000).'", "'Improve marketing.'", "'Think about growth.'"], answer: 0, why: "What, owner, cost, deadline and measure. Vague advice can't be acted on." },
      { q: "You couldn't verify one market figure. What do you write?", options: ["Leave it in without comment", "Remove the whole market section", "Label it an assumption, explain how you estimated it, and note it in the limits section"], answer: 2, why: "Being honest about limits builds trust. Hiding it is risky; deleting the whole section throws away good work." },
    ]),
  },
};

// Bonus spot-the-mistake challenges.
const CHALLENGES = {
  "Week 1 · Customer interviews the Mom Test way": spot("Nikhil's interview script. One question breaks the Mom Test. Tap it.", ["#", "Question"], [
    ["1", "Tell me about the last time you cooked dinner on a weekday."],
    ["2", "What did you eat on Monday night, and who made it?"],
    ["3", "How much did you spend on takeaway last week?"],
    ["4", "What have you tried to save time on cooking?"],
    ["5", "Wouldn't a meal kit delivered by 6 pm make your life easier?"],
  ], 4, "Question 5 is leading and hypothetical: it pitches the idea and invites a polite 'yes'. The others ask about specific past behaviour."),
  "Week 2 · TAM, SAM and SOM": spot("Your colleague sized Ksheera's market. One row has a maths error. Tap it.", ["Level", "Households", "Yearly spend", "Market a year"], [
    ["TAM (Kerala)", "80,00,000", "₹21,600", "₹17,280 crore"],
    ["SAM (Thrissur routes)", "1,00,000", "₹21,600", "₹216 crore"],
    ["SOM (3 years)", "4,000", "₹21,600", "₹86.4 crore"],
  ], 2, "4,000 × ₹21,600 = ₹8,64,00,000 = ₹8.64 crore, not ₹86.4 crore: a 10-times slip. The other rows are right: 80 lakh × 21,600 = ₹17,280 crore; 1 lakh × 21,600 = ₹216 crore."),
  "Week 3 · LTV, payback and churn": spot("Sara's unit-economics table for four subscription plans. One payback figure is wrong.", ["Plan", "Contribution a month", "Monthly churn", "LTV", "CAC", "Payback"], [
    ["A", "₹450", "5%", "₹9,000", "₹1,500", "3.3 months"],
    ["B", "₹300", "4%", "₹7,500", "₹900", "3 months"],
    ["C", "₹600", "10%", "₹6,000", "₹2,400", "2 months"],
    ["D", "₹200", "2%", "₹10,000", "₹1,000", "5 months"],
  ], 2, "Payback = CAC ÷ monthly contribution = ₹2,400 ÷ ₹600 = 4 months, not 2. All LTVs are right (contribution ÷ churn), and the other paybacks check out."),
  "Week 4 · Burn rate and runway": spot("Runway for four studio clients. One runway is wrong. Tap it.", ["Startup", "Cash", "Monthly costs", "Monthly revenue", "Runway"], [
    ["FreshBox (Kochi)", "₹50 lakh", "₹6 lakh", "₹2 lakh", "12.5 months"],
    ["CodeKids (Kozhikode)", "₹24 lakh", "₹4 lakh", "₹1 lakh", "6 months"],
    ["DesertDrive (Sharjah)", "AED 300,000", "AED 70,000", "AED 40,000", "10 months"],
    ["TeaTrail (Munnar)", "₹90 lakh", "₹10 lakh", "₹4 lakh", "15 months"],
  ], 1, "CodeKids' net burn is ₹4 lakh - ₹1 lakh = ₹3 lakh, so runway is 24 ÷ 3 = 8 months. The 6 months used gross burn and ignored revenue."),
  "Week 4 · Break-even analysis": spot("Break-even for four products. One answer is wrong.", ["Product", "Fixed costs a month", "Price", "Variable cost", "Break-even units"], [
    ["FreshBox kit", "₹4,50,000", "₹499", "₹349", "3,000 kits"],
    ["Ksheera litre", "₹2,00,000", "₹60", "₹45", "13,334 litres"],
    ["Noora abaya", "AED 18,000", "AED 250", "AED 125", "144 abayas"],
    ["Café coffee (Dubai)", "AED 24,000", "AED 20", "AED 8", "3,000 cups"],
  ], 3, "Café contribution is AED 20 - 8 = AED 12, so break-even is 24,000 ÷ 12 = 2,000 cups. 3,000 cups divides by AED 8, the variable cost, instead of the contribution."),
  "Week 5 · Funnel metrics and the launch plan": spot("Noora's campaign funnel. One conversion rate is wrong. Tap it.", ["Step", "Number", "Conversion from previous step"], [
    ["Impressions", "40,000", "-"],
    ["Clicks", "800", "2.0%"],
    ["Leads", "120", "15%"],
    ["First orders", "30", "20%"],
    ["Repeat orders in 60 days", "12", "40%"],
  ], 3, "30 ÷ 120 = 25%, not 20%. The others are right: 800 ÷ 40,000 = 2%, 120 ÷ 800 = 15%, 12 ÷ 30 = 40%."),
  "Week 6 · Checking sources and catching hallucinations": spot("An AI research assistant's claims after your source check. One should not go in Noora's brief.", ["Claim", "Source given", "Your check"], [
    ["UAE standard VAT rate is 5%", "UAE Federal Tax Authority website", "Found on the official page"],
    ["USD 1 is about AED 3.67", "The dirham's peg to the US dollar", "Confirmed on the central bank site"],
    ["Dubai online abaya sales grew 340% in 2025", "'Gulf Modest Fashion Index 2025'", "Report not found anywhere; no link"],
    ["Kerala Startup Mission is the Kerala government's startup agency", "KSUM website", "Found on the official page"],
  ], 2, "A report that can't be found, with an extreme round growth figure, is a classic hallucination. Remove it or mark it unverified; the other claims passed the source check."),
  "Week 7 · Building a competitor tracker with AI": spot("Noora's competitor tracker, filled with AI help. One price change is wrong. Tap it.", ["Competitor", "Old price", "New price", "Change"], [
    ["Brand D", "AED 400", "AED 450", "+11.1%"],
    ["Brand A", "AED 220", "AED 245", "+11.4%"],
    ["Brand B", "AED 300", "AED 270", "-10.0%"],
    ["Brand C", "AED 180", "AED 198", "+10.0%"],
  ], 0, "Brand D: (450 - 400) ÷ 400 = 12.5%, not 11.1%. The 11.1% divides by the new price (50 ÷ 450). Always divide by the old price."),
  "Week 8 · Auditing an AI-built model": spot("An AI-built subscriber roll-forward for Ksheera (5% monthly churn). One month is wrong.", ["Month", "Opening", "New", "Churned (5%)", "Closing"], [
    ["1", "600", "60", "30", "630"],
    ["2", "630", "60", "32", "658"],
    ["3", "658", "60", "33", "685"],
    ["4", "685", "60", "0", "745"],
  ], 3, "Month 4 forgot churn: 5% of 685 ≈ 34, so closing should be 685 + 60 - 34 = 711. Earlier months are right (rounded to whole subscribers)."),
  "Week 10 · Automated lead funnels with Zapier and Leadvyne": spot("Your draft funnel for Noora. One step must not go live. Tap it.", ["Step", "Tool", "What happens"], [
    ["1", "Zapier", "Trigger: new landing-page form with a WhatsApp opt-in tick"],
    ["2", "Leadvyne", "Create the contact with source and campaign tags"],
    ["3", "Leadvyne WhatsApp", "Import 5,000 numbers from a purchased list and message them all"],
    ["4", "Leadvyne WhatsApp", "Send the approved welcome template to the opted-in lead"],
    ["5", "Zapier", "Alert Fatima when the AI tags a lead as hot"],
  ], 2, "Messaging bought numbers with no opt-in is spam: it breaks WhatsApp business rules and can get the number blocked. Every other step uses opted-in leads."),
  "Week 11 · Setting up ERPNext or Zoho Books": spot("Setup checklist for two clients. One setting is wrong. Tap it.", ["Client", "Setting", "Value"], [
    ["Noora (Dubai)", "Currency", "AED"],
    ["Noora (Dubai)", "Tax on a sale to a Dubai customer", "CGST 9% + SGST 9%"],
    ["Ksheera (Thrissur)", "Financial year", "April to March"],
    ["Noora (Dubai)", "Standard tax template", "VAT 5%"],
    ["Ksheera (Thrissur)", "Currency", "INR"],
  ], 1, "CGST and SGST are Indian GST. A UAE company selling in the UAE uses VAT, at the 5% standard rate for most goods."),
};
for (const [title, c] of Object.entries(CHALLENGES)) if (SUP_PLAY[title]) SUP_PLAY[title].challenge = c;
