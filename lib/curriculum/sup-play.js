// Story and game for every lesson of AI Startup Consultant, shown as swipeable story cards on the student portal.
// The running story: you are the new startup consultant at LaunchPad Studio (Kochi and Dubai), working for
// Sara Al Mansoori, Senior Partner. Clients: Nikhil (FreshBox, Kochi), Fatima (Noora Modest Wear, Dubai) and
// Arjun (Ksheera Farms, Thrissur), plus an investor panel (an angel, a VC associate and a bank manager).
// You start as a junior and, by the capstone, run your own consulting engagement with a working MVP.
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
      ["AI can validate a startup idea for me, so I can skip talking to customers", "L", "AI has never met your customers. Evidence comes from real interviews; AI helps you prepare and analyse them."],
      ["Every task is done by hand first, then with AI", "R", "Term 1 teaches the job by hand; Term 2 repeats it with AI so you can catch AI's mistakes."],
      ["Each week has two live classes and one AI live lab", "R", "Live classes explain and practise; the lab puts you in front of an AI founder, investor or Sara."],
      ["It's fine to paste a real founder's revenue and customer list into any AI tool", "L", "Never without permission. Use lab data, anonymise, and use approved business accounts."],
      ["The capstone is a real consulting engagement with a working MVP", "R", "Week 12: real interviews, a working prototype and a consulting report for a real startup or small business."],
    ]),
  },
  "Intro · Job opportunities after this course": {
    story: "Over karak chai, Sara asks: \"In two years, where are you? Advising founders, in a founder's office, growing a startup's product, running an incubator cohort, or building your own company?\" Let's map the paths.",
    game: pick("Which path does this work belong to?", [
      { q: "You screen 200 applications, support a cohort of 15 founders with pitch reviews, and organise demo day. Which path is this?", options: ["Founder", "Product or growth associate", "Startup consultant", "Incubator programme associate"], answer: 3, why: "Screening applicants, supporting a cohort and running demo days is the incubator programme associate's job. A consultant serves a few paying clients; a growth associate works inside one startup." },
      { q: "You work directly for one founder: this month the investor update, next month the hiring plan, then a city launch. Which path?", options: ["Founder's office or chief of staff associate", "Incubator programme associate", "Freelance advisor", "Bank manager"], answer: 0, why: "The founder's office handles whatever matters most to the founder this quarter. A freelance advisor works across several clients on agreed projects." },
      { q: "You run pricing tests, build a no-code onboarding flow and track activation and retention for one startup. Which path?", options: ["Incubator programme associate", "Product or growth associate", "Founder's office associate", "Startup consultant"], answer: 1, why: "Testing, building and measuring the product and funnel inside a startup is product or growth work. Founder's office work is broader and follows the founder's priorities." },
      { q: "You sell a fixed-fee 'investor-ready pack' to three founders a quarter and keep one on a monthly retainer. Which path?", options: ["Product or growth associate", "Founder", "Startup consultant or freelance advisor", "Incubator programme associate"], answer: 2, why: "Packaged projects and retainers for several clients is a consulting practice. You need a portfolio, proposals and clear pricing (week 11)." },
    ]),
  },
  "Intro · How much time AI and automation save": {
    story: "Your first Monday. Sara drops three folders on your desk: Nikhil needs a market brief, Fatima needs a financial model, Arjun needs a pitch deck, all by Friday. \"By hand, that's two weeks,\" she says. \"With AI, it's possible, if you check everything.\"",
    game: pick("Where does AI save time, and where must you stay in charge?", [
      { q: "You need a market brief for FreshBox by Friday. What is the best use of AI?", options: ["Ask AI for the market size and paste its number into the brief", "Use AI to find sources and draft the brief, then open every source and check each number", "Skip AI; it is never reliable for research"], answer: 1, why: "AI speeds up finding and drafting, but a client number must come from a source you opened. Pasting an unchecked AI number is how invented facts reach investors; refusing AI throws away days of saved time." },
      { q: "An automated flow sends WhatsApp replies to new Noora leads. Who should handle a lead asking about a bulk wedding order?", options: ["The automation, with a standard discount", "Nobody until next week's review", "A person, quickly, because it is a high-value lead"], answer: 2, why: "Automation handles the routine welcome; valuable or unusual leads need a person fast. A standard discount may lose money on a bulk order." },
      { q: "An AI copilot drafts Arjun's financial model in an hour. What must happen before it goes to the bank?", options: ["You audit units, totals and formulas, and keep an audit log", "Nothing; AI formulas are always right", "Sara signs it without reading", "Send it now and fix errors if the bank complains"], answer: 0, why: "AI-built models still have lakh/crore slips, broken totals and wrong growth logic. A person audits and approves anything sent to a bank or investor." },
    ]),
  },

  // ------------------------------------------------------------------ week 1
  "Week 1 · What a startup consultant does": {
    story: "Your first client meeting: Nikhil from FreshBox walks in with a laptop full of app designs. \"We just need investors,\" he says. Sara whispers to you: \"Find out what he actually knows about his customers.\"",
    game: pick("What should a good consultant do?", [
      { q: "Nikhil says FreshBox only needs a pitch deck to raise money. He has not spoken to any customers. What do you suggest first?", options: ["Design a beautiful deck straight away", "Tell him the idea will fail", "Run customer interviews to test the problem, then build the deck on evidence"], answer: 2, why: "A deck without evidence won't survive investor questions. Interviews come first; you don't know yet whether the idea fails, so a verdict now would be a guess." },
      { q: "At the first meeting, which question tells you most about the startup's urgency?", options: ["What is your favourite startup?", "How much cash do you have, and how many months will it last?", "Which app colours do you like?"], answer: 1, why: "Cash and runway set the timeline for everything you plan. The others are small talk or design details." },
      { q: "Your evidence shows Nikhil's target customer is wrong. What do you do?", options: ["Tell him clearly, with the evidence, and suggest the next test", "Hide it so he stays a happy client", "Change the data so it fits his plan", "Wait until the final report to mention it"], answer: 0, why: "Founders pay for the truth, early. Hiding, changing or delaying the evidence wastes their money and your reputation." },
      { q: "What belongs in a one-page engagement note for a new founder client?", options: ["Only the fee", "A list of famous startups", "The founder's life story", "Scope, deliverables, dates, fee and what the founder must provide"], answer: 3, why: "A clear scope and the founder's commitments (data, access to customers) prevent arguments later. Fee alone leaves everything else unclear." },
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
    story: "Nikhil proudly shows you his interview script. The first question: \"Don't you think a healthy meal kit delivered to your door would be amazing?\" Sara raises an eyebrow and passes it to you to fix.",
    game: sort("Good Mom Test question or bad one?", "Bad question", "Good question", [
      ["Would you buy a meal kit for ₹499?", "L", "A hypothetical about the future. People say yes to be polite."],
      ["When did you last order dinner instead of cooking? What did you order?", "R", "Specific past behaviour: real facts you can count."],
      ["Don't you think cooking takes too much time?", "L", "A leading question. It tells them the answer you want."],
      ["What did you spend on takeaway last week?", "R", "A real number from the past, not an opinion."],
      ["How do weekday dinners usually work in your house?", "R", "Neutral and open: it lets them describe their life without a hint of your idea."],
      ["Do you like our app idea?", "L", "Invites a compliment. Compliments are not evidence."],
    ]),
  },
  "Week 1 · The evidence log: from interviews to decisions": {
    story: "Twenty FreshBox interviews done. Nikhil is thrilled: \"Everyone said it was a great idea!\" Sara slides the notes to you: \"Put it in the evidence log, and tell me what it actually says.\"",
    game: pick("Turn the notes into honest evidence.", [
      { q: "Twelve of 20 interviewees said 'Great idea!', but only 6 cooked at home 4+ nights last week. Your pass mark was 8 of 20 cooking at home 4+ nights. Result?", options: ["Pass: 12 people liked it", "Can't tell without more compliments", "Fail: only 6 meet the pass mark of 8"], answer: 2, why: "The pass mark was about past behaviour, not compliments. Six is below eight, so the test fails for this segment. Compliments don't count." },
      { q: "All 20 interviewees live in one apartment complex in Kakkanad where Nikhil's cousin lives. What is the main problem?", options: ["Nothing: 20 is plenty", "The sample is too narrow and may be biased", "The interviews were too short"], answer: 1, why: "One building and the founder's network give a narrow, friendly sample. Twenty interviews are fine in number, but not from one place." },
      { q: "Which evidence-log entry is strongest?", options: ["'C11 said it sounds like a great idea'", "'C04 ordered takeaway 4 times last week'", "'C09 paid a ₹200 deposit for the first week's kits'", "'C15 would probably try it'"], answer: 2, why: "Said < did < paid. A deposit is money on the line, the strongest evidence. Past behaviour (C04) is good; opinions and maybes are weak." },
      { q: "Which note is best for the evidence log?", options: ["'C07: \"I ordered from Swiggy four times last week, about ₹1,400\"'", "'Customer seemed keen'", "'Customer will probably buy'"], answer: 0, why: "An exact quote with a code and real past behaviour is traceable evidence. The others are your interpretation or a guess." },
    ]),
  },

  // ------------------------------------------------------------------ week 2
  "Week 2 · TAM, SAM and SOM": {
    story: "Nikhil's old deck says FreshBox's market is '₹50,000 crore'. When Sara asks where that came from, he says, \"Google.\" She turns to you: \"Rebuild it properly, TAM, SAM and SOM, and show every number.\"",
    game: pick("Get the market maths right.", [
      { q: "60,000 households spend ₹2,000 a month on meal kits. What is the yearly market?", options: ["₹144 crore", "₹12 crore", "₹1.2 crore"], answer: 0, why: "60,000 × ₹2,000 × 12 = ₹1,44,00,00,000 = ₹144 crore. ₹12 crore is the monthly figure; always check monthly vs yearly." },
      { q: "Which is the SAM for FreshBox?", options: ["All households in India", "Kochi households that cook at home and order online, within delivery range", "The 300 customers FreshBox hopes to win next month"], answer: 1, why: "SAM is the part you can actually serve with your product and channels. All of India is closer to TAM; next month's 300 is a sales target, not a market." },
      { q: "SAM is ₹180 crore. FreshBox expects 2% in three years. What is SOM?", options: ["₹3.6 crore", "₹36 crore", "₹0.36 crore", "₹1.8 crore"], answer: 0, why: "2% of ₹180 crore = ₹3.6 crore. Writing ₹36 crore is a 10-times slip, the kind investors notice at once." },
      { q: "How many rupees is ₹2.5 crore?", options: ["₹25,00,000 (2.5 million)", "₹2,50,000", "₹2,50,00,000 (25 million)"], answer: 2, why: "1 crore = 10,000,000, so 2.5 crore = 25,000,000, written ₹2,50,00,000 in Indian style. ₹25 lakh is a tenth of that." },
    ]),
  },
  "Week 2 · Top-down and bottom-up sizing": {
    story: "Arjun from Ksheera Farms brings a printout: 'India dairy market: lakhs of crores!' Sara smiles: \"Lovely number. Now build it from the bottom up, from households you can actually count.\"",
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
      { q: "Your positioning map puts price on one axis. What should the other axis be?", options: ["The founder's favourite colour", "Company age", "Number of office staff", "Something customers care about, such as freshness or delivery time"], answer: 3, why: "Both axes should be things customers use to choose. Company age or staff numbers rarely decide a milk purchase." },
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
  "Week 3 · Unit economics: CAC and contribution margin": {
    story: "Fatima is proud: \"Noora sells AED 40,000 a month!\" Sara asks a quieter question: \"And how much does each customer cost you, and what does each order really leave behind?\" Fatima looks at you.",
    game: pick("Work out Noora's unit economics.", [
      { q: "Noora spent AED 12,000 on marketing last month and won 80 new customers. What is CAC?", options: ["AED 96", "AED 150", "AED 1,500"], answer: 1, why: "CAC = AED 12,000 ÷ 80 = AED 150. The other numbers come from dividing the wrong way or slipping a zero." },
      { q: "An order is AED 262.50 including 5% VAT. What price should you use for unit economics?", options: ["AED 262.50", "AED 275", "AED 249.38", "AED 250"], answer: 3, why: "Remove the VAT by dividing: 262.50 ÷ 1.05 = AED 250. Taking 5% off the VAT-inclusive price (AED 249.38) is a common slip. VAT is collected for the government, not earned." },
      { q: "Order AED 250 (ex-VAT), product AED 90, packing and delivery AED 30, payment fee AED 5, returns cost AED 15 an order on average. Contribution?", options: ["AED 125", "AED 160", "AED 110"], answer: 2, why: "250 - 90 - 30 - 5 - 15 = AED 110. Forgetting returns gives AED 125, the most common unit-economics error: missing a variable cost." },
      { q: "With AED 110 contribution on a AED 250 order, what is the contribution margin?", options: ["44%", "56%", "110%"], answer: 0, why: "Contribution margin = 110 ÷ 250 = 0.44 = 44%. 56% is the share eaten by variable costs." },
    ]),
  },
  "Week 3 · LTV, payback and churn": {
    story: "Arjun shows you Ksheera's subscriber list. \"We lose a few every month, but we always get new ones.\" Sara: \"How many is 'a few'? That number decides whether this business is worth funding.\"",
    game: pick("Calculate LTV, payback and the effect of churn.", [
      { q: "Ksheera earns ₹450 contribution per subscriber a month, and churn is 5% a month. What is LTV?", options: ["₹2,250", "₹9,000", "₹36,000"], answer: 1, why: "Lifetime = 1 ÷ 0.05 = 20 months; LTV = ₹450 × 20 = ₹9,000. ₹36,000 uses revenue (₹1,800 × 20) instead of contribution." },
      { q: "Churn rises from 5% to 10% a month. What happens to LTV?", options: ["It stays the same", "It doubles", "It halves, to ₹4,500"], answer: 2, why: "Lifetime falls from 20 to 10 months, so LTV halves. Churn is one of the most powerful numbers in a subscription business." },
      { q: "CAC is ₹1,800 and monthly contribution is ₹450. What is the payback period?", options: ["2 months", "40 months", "0.25 months", "4 months"], answer: 3, why: "Payback = CAC ÷ monthly contribution = 1,800 ÷ 450 = 4 months. 0.25 divides the wrong way." },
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
      { q: "Where should the growth rate input live in a well-built model?", options: ["Typed inside each revenue formula", "In an email to the founder", "On the Assumptions sheet, in blue, referenced by the formulas"], answer: 2, why: "One input cell, referenced everywhere, means you change it once and the whole model updates. Typed-in numbers hide assumptions and cause errors." },
      { q: "FreshBox has 1,000 customers in month 1 and grows 10% a month. About how many in month 12?", options: ["2,100", "2,853", "12,000", "3,138"], answer: 1, why: "Growth compounds: 1,000 × 1.1^11 ≈ 2,853. Adding 10% of 1,000 each month (2,100) ignores compounding; 3,138 is 1.1^12, one month too many." },
      { q: "Year-1 revenue on the Summary sheet is ₹1.2 crore, but the 12 months add up to ₹1.08 crore. What do you do?", options: ["Fix it: the summary must equal the sum of months", "Ignore a small difference", "Round both to ₹1 crore"], answer: 0, why: "Totals must tie. A ₹12 lakh gap means a broken formula or a missing month; find and fix it." },
    ]),
  },
  "Week 4 · Burn rate and runway": {
    story: "Nikhil raised ₹50 lakh from family and is planning four hires. Sara asks you: \"How many months until FreshBox runs out of cash, before and after the hires?\"",
    game: pick("Burn and runway.", [
      { q: "FreshBox spends ₹6 lakh a month and earns ₹2 lakh. Cash is ₹50 lakh. What is the runway?", options: ["8.3 months", "25 months", "12.5 months"], answer: 2, why: "Net burn = ₹6 lakh - ₹2 lakh = ₹4 lakh; runway = 50 ÷ 4 = 12.5 months. 8.3 months uses gross burn." },
      { q: "Four hires add ₹2 lakh a month to costs. What is the new runway (same revenue)?", options: ["12.5 months", "About 8.3 months", "About 10 months"], answer: 1, why: "Net burn becomes ₹6 lakh; 50 ÷ 6 ≈ 8.3 months. Every hire shortens runway; show the founder before he signs offers." },
      { q: "With 12 months of runway, when should Nikhil start raising the next round?", options: ["When 1 month is left", "Only after reaching profit", "Never; family money is enough", "Soon, while 6-9 or more months remain"], answer: 3, why: "Fundraising often takes 3-6 months. Starting with little runway left forces a bad deal or a shutdown." },
      { q: "Noora's sales grew 30% last month, but the bank balance fell. Most likely reason?", options: ["Fatima paid for extra stock before selling it", "Sales were fake", "VAT went up"], answer: 0, why: "Profit is not cash. Paying suppliers for stock ahead of sales drains cash in a growing month." },
    ]),
  },
  "Week 4 · Break-even analysis": {
    story: "The VC associate on the panel emailed Arjun one question: \"When do you break even?\" Arjun forwards it to LaunchPad Studio. Sara: \"Give him a number and the month.\"",
    game: pick("Break-even maths.", [
      { q: "Ksheera's fixed costs are ₹2 lakh a month and each subscriber contributes ₹450 a month. How many subscribers to break even?", options: ["About 4,445", "About 445", "About 111"], answer: 1, why: "₹2,00,000 ÷ ₹450 ≈ 444.4, so 445 subscribers. With 600 today, Ksheera already covers its fixed costs." },
      { q: "FreshBox: fixed costs ₹4.5 lakh, price ₹499, variable cost ₹349. Variable cost rises to ₹379. New break-even?", options: ["3,000 kits", "1,500 kits", "3,750 kits"], answer: 2, why: "Contribution falls from ₹150 to ₹120; 4,50,000 ÷ 120 = 3,750 kits. A ₹30 cost rise pushes break-even up by 25%." },
      { q: "Fixed costs AED 18,000 a month and contribution margin 50%. What monthly revenue breaks even?", options: ["AED 36,000", "AED 9,000", "AED 27,000"], answer: 0, why: "Break-even revenue = fixed costs ÷ contribution margin = 18,000 ÷ 0.5 = AED 36,000." },
    ]),
  },
  "Week 4 · Company setup, GST and VAT: India and the UAE": {
    story: "Fatima wants a second company for her Saudi expansion and asks whether a free zone or a mainland licence is better. Nikhil asks about 'that Startup India certificate' and whether he needs GST yet. Sara: \"Explain the options. Don't play lawyer or CA.\"",
    game: sort("Accurate general statement, or a risky claim?", "Risky claim", "Accurate in general", [
      ["Eligible young companies can apply online for DPIIT recognition under Startup India", "R", "Correct in general: check the current eligibility rules on the Startup India portal."],
      ["DPIIT recognition means the startup never pays any tax", "L", "Wrong. Some tax benefits need separate approval and have conditions; recognition is not a blanket exemption."],
      ["Many startups choose UAE free zones, which usually allow full foreign ownership", "R", "Correct in general. Mainland ownership rules have also opened up for many activities."],
      ["A free-zone company can always sell anywhere in the UAE mainland with no extra permits", "L", "Not always. Depending on the activity it may need extra permits, a distributor or a mainland licence."],
      ["Once turnover passes the threshold, UAE VAT registration is mandatory", "R", "Correct. Check the current threshold with the Federal Tax Authority or a tax agent."],
      ["A Kerala startup never needs GST registration until it is profitable", "L", "Wrong. GST depends on turnover and the type of sales, not profit; some sellers must register sooner."],
    ]),
  },
  "Week 4 · Founders' agreements, IP and contracts": {
    story: "Nikhil's college friend wants 50% of FreshBox 'now, no conditions' for building the app at weekends. A freelancer designed the logo but never signed anything. Sara pulls up a chair: \"Let's fix this before an investor finds it.\"",
    game: sort("Protects the startup, or a risk waiting to happen?", "Risk", "Protects the startup", [
      ["A founders' agreement with 4-year vesting and a 1-year cliff", "R", "If a founder leaves early, they don't walk away with a big share of the company."],
      ["Giving a weekend co-founder 50% on day one with no vesting", "L", "If they leave in month 3, half the company belongs to someone who no longer works on it."],
      ["A freelancer's contract that assigns the code and designs to the company", "R", "Without written assignment, the freelancer may still own what they made."],
      ["Printing 5,000 boxes before checking the brand name is free to use", "L", "If someone else owns the trademark, the packaging may have to be thrown away."],
      ["Keeping the cap table and signed contracts in one shared folder", "R", "Investors check these in due diligence; tidy records speed up a deal."],
      ["Asking every investor to sign an NDA before seeing the deck", "L", "Most investors won't sign one for a pitch; insisting can end the conversation."],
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
  "Week 5 · Funding and support options in India and the UAE": {
    story: "Three funding ideas land on Sara's desk in one week: an angel for FreshBox, a bank loan meeting for Ksheera and a Dubai incubator application for Noora. \"Match each to the right client,\" she says, \"and do the dilution maths.\"",
    game: pick("Match funding to the startup.", [
      { q: "Ksheera has steady subscription revenue and covers its fixed costs. It needs ₹60 lakh for delivery vans. Which funding fits best?", options: ["A VC round at a high valuation", "A bank loan repaid from steady cash flow", "Crowdfunding from strangers"], answer: 1, why: "Steady cash flow can repay a loan, and Arjun keeps his equity. VCs look for very fast growth, and vans are a good fit for asset-backed debt." },
      { q: "FreshBox raises ₹50 lakh at a ₹4.5 crore pre-money valuation. What share does the angel get?", options: ["About 11.1%", "50%", "10%"], answer: 2, why: "Post-money = ₹4.5 crore + ₹0.5 crore = ₹5 crore; 50 lakh ÷ 5 crore = 10%. 11.1% wrongly divides by the pre-money." },
      { q: "Nikhil owns 90% after the angel round. A later round sells 20% of the company to new investors. What does Nikhil own after?", options: ["70%", "72%", "90%", "80%"], answer: 1, why: "Everyone is diluted by a fifth: 90% × 0.8 = 72%. Subtracting 20 points (70%) is a common mistake." },
      { q: "Nikhil asks you to promise that FreshBox will get a Kerala Startup Mission grant. What do you say?", options: ["'Yes, KSUM gives every startup a grant'", "'Grants are never available in Kerala'", "'I'll find you an agent who can guarantee one'", "'KSUM runs schemes for eligible startups; let's check the current ones on the official site and apply if we fit'"], answer: 3, why: "KSUM does run schemes, but eligibility and current programmes change. Never promise funding, and be wary of anyone who 'guarantees' a grant." },
    ]),
  },
  "Week 5 · Presenting and answering investor questions": {
    story: "Thursday, 10 am. The investor panel: Mr. Varghese the angel, Priya from a VC fund, and Mr. Ahmed from the bank. Arjun freezes at the first question and looks at you.",
    game: pick("Answer like a prepared founder.", [
      { q: "Priya (VC): 'What stops Milma copying you?' Which answer is best?", options: ["'Nothing can stop us, we are unique.'", "'We haven't thought about it.'", "'They could, but our own farm, 6:30 am delivery and 600 loyal subscribers are hard to copy quickly; we are adding a second farm partner in June.'"], answer: 2, why: "Direct answer, evidence, what you are doing about it. 'We are unique' sounds naive; 'not thought about it' loses the room." },
      { q: "Mr. Ahmed (bank) asks for churn by month for last year. Arjun doesn't have it ready. What should he say?", options: ["Guess 'about 2%'", "'I'll send the monthly churn table by Monday'", "Change the subject"], answer: 1, why: "Never guess a number. Promise a follow-up with a date, then keep the promise." },
      { q: "Which investor is most likely to ask 'How will you repay this?'", options: ["The angel", "The VC associate", "The incubator mentor", "The bank manager"], answer: 3, why: "Banks lend money and need it back with interest; angels and VCs buy equity and look for growth." },
      { q: "The pitch must be cut from 10 minutes to 5. What do you keep?", options: ["Hook, problem, solution, proof, numbers and the ask", "Only the team slide", "All 12 slides, spoken faster"], answer: 0, why: "Keep the story and the ask; cut detail. Speaking faster just loses the panel." },
    ]),
  },
  "Week 5 · Go-to-market: customer, channels and the first 100": {
    story: "The panel liked Ksheera, but Priya asked: \"How do you get the next 100 subscribers?\" Sara gives you the week to plan Arjun's go-to-market, and FreshBox's launch too.",
    game: sort("Smart early go-to-market move, or spreading too thin?", "Too thin or wasteful", "Smart move", [
      ["Start FreshBox in two neighbourhoods near Infopark with apartment WhatsApp groups and tasting kits", "R", "A narrow beachhead where you can deliver well and learn fast."],
      ["Launch FreshBox across all of Kerala in the first month with ₹1 lakh", "L", "₹1 lakh spread over a whole state buys nothing measurable, and delivery can't keep up."],
      ["Define Noora's ICP as women aged 25-40 in Dubai and Sharjah who buy fashion on Instagram", "R", "Specific enough to target with ads and messages."],
      ["Define Noora's target customer as 'everyone in the UAE'", "L", "Not a profile you can target or message well."],
      ["A referral offer for Ksheera: give a friend a free week, get a free week", "R", "Happy subscribers bring neighbours on the same routes at low cost."],
      ["Test five new channels at once with no budget limits or stop rules", "L", "Pick 2-3 channels, each with a budget, a target CAC and a stop rule."],
    ]),
  },
  "Week 5 · Funnel metrics and the launch plan": {
    story: "FreshBox's first Instagram campaign ran for two weeks. Nikhil sends a screenshot: lots of likes, a few orders. Sara: \"Likes don't pay rent. Work out the funnel and find the leak.\"",
    game: pick("Funnel maths and the leaky step.", [
      { q: "25,000 impressions and 500 clicks. What is the CTR?", options: ["2%", "0.2%", "5%"], answer: 0, why: "CTR = 500 ÷ 25,000 = 0.02 = 2%." },
      { q: "500 clicks gave 50 leads and 5 first orders. What share of leads ordered?", options: ["1%", "10%", "50%"], answer: 1, why: "5 ÷ 50 = 10% of leads ordered. As a share of clicks it is 5 ÷ 500 = 1%; be clear which step you mean." },
      { q: "Ad spend was ₹7,500 for those 5 orders. What is CAC?", options: ["₹150", "₹15", "₹1,500", "₹750"], answer: 2, why: "₹7,500 ÷ 5 = ₹1,500 per customer, far above a ₹150-per-kit contribution. That needs fixing before spending more." },
      { q: "CTR is healthy but only 10% of leads order, and leads wait a day for a reply. What do you fix first?", options: ["Make the ads brighter", "Reply to leads within minutes and improve the first offer", "Double the ad budget"], answer: 1, why: "The leak is after the lead arrives. More ads only pour more people into a leaky step." },
    ]),
  },

  // ------------------------------------------------------------------ week 6
  "Week 6 · AI deep-research tools for consultants": {
    story: "Term 2 begins. Sara gives you access to Perplexity, ChatGPT, Claude and Gemini and a challenge: \"Last month the Ksheera market brief took you three days. Do Noora's in one, with every source checked.\"",
    game: sort("Good research prompt habit or bad one?", "Bad habit", "Good habit", [
      ["Ask for a table with figure, source name, year and link", "R", "Makes every claim checkable."],
      ["Ask 'What is the market size?' with no place, product or year", "L", "Vague prompts get vague, often wrong, answers."],
      ["Tell the AI to say 'Not found' when there is no source", "R", "Reduces invented answers."],
      ["Ask for the evidence that the market is small, too", "R", "Balances the AI's tendency to agree with you."],
      ["Trust a deep-research report because it has 40 citations", "L", "Many citations don't guarantee each number is real; check the ones you use."],
      ["Upload the actual government report and ask questions about it", "R", "Answers grounded in a document in front of the AI are more reliable."],
    ]),
  },
  "Week 6 · Checking sources and catching hallucinated stats": {
    story: "An AI tool told you Dubai's online abaya market 'grew 340% last year, per the Gulf Modest Fashion Index'. It sounds perfect for Fatima's deck. Sara: \"Find me that report. I'll wait.\"",
    game: pick("Source check: keep, fix or remove?", [
      { q: "The AI cites a report by name, but the link goes to a publisher's home page and you can't find the report anywhere. What do you do?", options: ["Keep it; the AI named a source", "Change the number to something smaller", "Remove the figure or label it an unverified assumption"], answer: 2, why: "A report you can't find may be invented. Inventing a 'safer' number is no better: remove it or mark it clearly as unverified." },
      { q: "The source is real, but the figure is for the whole GCC, and the AI wrote 'Dubai'. What do you do?", options: ["Use it as Dubai", "Divide it by six", "Relabel it as GCC and find a Dubai or UAE figure if needed"], answer: 2, why: "Place matters. Dividing by the number of countries is a guess, not data." },
      { q: "An AI figure says 'AED 2.4 million', but the source says 'USD 2.4 million'. Roughly what is the right AED figure?", options: ["AED 2.4 million", "About AED 8.8 million", "About AED 0.65 million"], answer: 1, why: "USD 1 ≈ AED 3.67, so 2.4 × 3.67 ≈ AED 8.8 million. Units and currency are a common hallucination slip." },
      { q: "Which is the biggest red flag in an AI research answer?", options: ["A number with a link, a year and a publisher", "A number that matches two independent sources", "A figure from an official statistics portal", "A very round, very high growth rate with no link"], answer: 3, why: "Round, extreme numbers with no source are typical of hallucinations. The others pass basic checks." },
    ]),
  },
  "Week 6 · AI interview guides and synthetic personas": {
    story: "Nikhil is excited: \"I asked an AI to be 50 Kochi customers and 47 said they'd buy FreshBox! We don't need interviews now.\" Sara puts her tea down slowly and looks at you.",
    game: sort("Fine use of AI in discovery, or a misuse?", "Misuse", "Fine use", [
      ["Asking AI to draft 12 Mom Test questions, then removing any leading ones", "R", "AI drafts quickly; you check every question for leading or hypothetical wording."],
      ["Counting 50 AI persona answers as evidence of demand", "L", "Personas answer from patterns, agree too easily and invent details. They are not customers."],
      ["Rehearsing your interview timing on an AI persona before meeting real people", "R", "A warm-up, like practising with a friend. Nothing it says goes in the evidence log."],
      ["Putting an AI persona's quote in the client report as 'a customer said'", "L", "That is invented evidence, presented as real. Never."],
      ["Using AI to write screener questions and WhatsApp invitations for recruitment", "R", "Saves time on logistics so you can spend it with real customers."],
      ["Keeping an AI-drafted question like 'How frustrating is cooking after work?'", "L", "It leads the customer to the answer you want. Ask how weekday dinners work instead."],
    ]),
  },
  "Week 6 · AI interview analysis and the evidence log": {
    story: "Fatima recorded 15 customer calls in Arabic and English. \"Can AI just tell me what they want?\" Sara nods at you: \"It can help. You make sure every quote is real.\"",
    game: pick("Analyse interviews with AI, safely.", [
      { q: "Before pasting transcripts into an AI tool, what must you do?", options: ["Nothing; AI tools are private", "Translate everything into English first", "Replace names, phones and addresses with codes, and use an approved account", "Delete the difficult interviews"], answer: 2, why: "Anonymising protects customers, and approved business accounts keep data out of training where possible. Dropping inconvenient interviews biases the result." },
      { q: "The AI quotes C06: 'I'd pay anything for a perfect-fit abaya.' Ctrl+F finds nothing like it in C06's transcript. What now?", options: ["Remove it: the AI merged or invented the quote", "Keep it; it sounds right", "Attribute it to another customer"], answer: 0, why: "Every quote must be traceable to the transcript. AI often 'improves' or merges quotes; an untraceable quote is not evidence." },
      { q: "The AI says 9 of 15 mention sizing problems. You recount and find 6. What do you report?", options: ["9, because the AI read faster", "7.5, the average", "6, and note that you recounted the theme by hand"], answer: 2, why: "Your recount is the checked number. AI theme counts are a starting point, not a result." },
      { q: "Which prompt adds the most balance to the analysis?", options: ["'Which interviewees do NOT have this problem, and why?'", "'Prove that customers love Noora.'", "'Summarise in one word.'"], answer: 0, why: "Asking for disconfirming evidence stops a one-sided summary. The second prompt asks the AI to agree with you." },
    ]),
  },

  // ------------------------------------------------------------------ week 7
  "Week 7 · AI-assisted bottom-up market sizing": {
    story: "A chatbot sized Ksheera's market in ten seconds: '₹2,160 crore SAM'. Arjun loves it. You remember your Term 1 number: ₹216 crore. One of you slipped a zero.",
    game: pick("Use AI for inputs, Excel for maths.", [
      { q: "1 lakh households × ₹1,800 a month × 12. The chatbot says ₹2,160 crore. Which is right?", options: ["₹216 crore", "₹2,160 crore", "₹21.6 crore"], answer: 0, why: "1,00,000 × 1,800 × 12 = 2,16,00,00,000 = ₹216 crore. The chatbot slipped a zero, which is why Excel does the maths." },
      { q: "What is the best job for AI in market sizing?", options: ["Producing the final number for the deck", "Suggesting the approach and the inputs to find, with sources", "Choosing the SOM percentage alone"], answer: 1, why: "AI is good at structure and finding sources. The final maths and judgement calls stay with you, in Excel." },
      { q: "A UAE figure says 'USD 120 million'. You need AED. What do you use?", options: ["AED 120 million", "About AED 33 million (÷ 3.67)", "About AED 440 million (× 3.67)"], answer: 2, why: "Converting USD to AED multiplies by about 3.67: 120 × 3.67 ≈ 440. Dividing goes the wrong way." },
      { q: "The AI cites 'Census 2011' for the number of premium-milk buyers in Thrissur. What is wrong?", options: ["Nothing, the census is official", "The census counts households, not which milk brand people buy, so the figure can't come from there", "Only that 2011 is a little old"], answer: 1, why: "Check that a source actually measures what is claimed. A real source quoted for a figure it never contained is a classic hallucination." },
    ]),
  },
  "Week 7 · Competitor maps with AI": {
    story: "Fatima heard a rival brand cut prices before Ramadan. Sara wants a living competitor map for Noora, refreshed every month. \"AI can fill it. You check every row on the live site.\"",
    game: pick("Run the competitor map well.", [
      { q: "A rival's abaya went from AED 320 to AED 280. What is the price change?", options: ["-14.3%", "-12.5%", "-40%"], answer: 1, why: "(280 - 320) ÷ 320 = -40 ÷ 320 = -12.5%. -14.3% wrongly divides by the new price." },
      { q: "AI suggests a competitor called 'Zahra Abayas Dubai' you've never heard of. Next step?", options: ["Add it to the map straight away", "Ignore all AI suggestions", "Check it exists: website, Instagram or company listing", "Ask the AI if it is sure"], answer: 2, why: "AI can invent or mix up company names, and asking it again proves nothing. Verify it yourself; useful suggestions are still worth checking." },
      { q: "Which competitor research method is NOT acceptable?", options: ["Buying their product as a normal customer", "Reading their public Instagram and reviews", "Visiting their stall at a Dubai market", "Creating a fake supplier account to get their price list"], answer: 3, why: "Deception and fake accounts cross the ethical line. Mystery shopping as a real customer and reading public pages are fine." },
    ]),
  },
  "Week 7 · Automated competitor alerts": {
    story: "Checking ten competitors by hand ate your whole Wednesday last month. Sara: \"Build a Zapier or n8n flow so the alerts come to you, summarised, every Monday.\"",
    game: sort("Trigger or action in the alert flow?", "Trigger (starts the flow)", "Action (what the flow does)", [
      ["A new item appears in a competitor's blog RSS feed", "L", "An event that starts the flow: a trigger."],
      ["Add a row to the competitor map sheet", "R", "Something the flow does after the trigger: an action."],
      ["A Google Alert email arrives for a competitor name", "L", "A new email is the event that starts the flow."],
      ["Summarise the item in two lines with an AI step", "R", "A step the flow performs on the data: an action."],
      ["Send the weekly digest email to the consultant", "R", "The final action in the flow."],
    ]),
  },
  "Week 7 · Review mining with AI": {
    story: "Arjun shares 300 Google reviews of rival milk brands in Thrissur. \"What are people angry about?\" You paste them into an AI tool, and Sara reminds you to read 20 yourself first.",
    game: pick("Mine reviews responsibly.", [
      { q: "AI groups 300 reviews and says 'late delivery' is the top complaint (90 reviews). You read 20 and find 8 about late delivery. Is the AI theme plausible?", options: ["No: it must be exactly 30%", "Yes: 8 of 20 is 40%, close to 90 of 300 (30%)", "Can't tell without reading all 300"], answer: 1, why: "A sample of 20 won't match exactly, but 40% vs 30% is close enough to trust the theme. Reading all 300 defeats the purpose." },
      { q: "Forty 5-star reviews for one brand appeared on the same day with similar wording. What do you suspect?", options: ["A great product launch", "A bug in Google Maps", "Possibly fake or paid reviews; treat them with caution"], answer: 2, why: "Bursts of similar reviews on one day are a classic sign of fake or paid reviews." },
      { q: "Reviews show rivals often deliver after 8 am. What should Ksheera do?", options: ["Ignore it", "Post angry replies on rivals' reviews", "Copy the rivals' review replies", "Test a 'milk by 6:30 am' promise with current subscribers"], answer: 3, why: "A competitor's weakness becomes a promise to test. Attacking rivals publicly hurts Ksheera's reputation." },
    ]),
  },

  // ------------------------------------------------------------------ week 8
  "Week 8 · Unit economics with AI checks": {
    story: "You asked an AI to work out Ksheera's unit economics. It replied in seconds: 'LTV ₹36,000, LTV:CAC 24, outstanding!' Arjun wants it on slide 8. Sara: \"Recalculate every line before anyone sees it.\"",
    game: pick("Catch the AI's unit-economics slips.", [
      { q: "The AI's LTV is ₹36,000 (₹1,800 × 20 months). What went wrong?", options: ["Nothing, that is correct", "It used revenue instead of the ₹450 contribution; LTV is ₹9,000", "It should have used 12 months"], answer: 1, why: "LTV uses contribution per month × lifetime: ₹450 × 20 = ₹9,000. Revenue makes the business look 4 times better than it is." },
      { q: "Another AI answer gives LTV:CAC as 0.17 (₹1,500 ÷ ₹9,000). What is the right ratio?", options: ["0.17", "1.5", "6", "60"], answer: 2, why: "LTV:CAC = LTV ÷ CAC = 9,000 ÷ 1,500 = 6. The AI divided upside down." },
      { q: "Churn rises to 8% and CAC to ₹2,000, contribution stays ₹450. What is the new LTV:CAC?", options: ["About 2.8", "About 4.5", "6"], answer: 0, why: "Lifetime = 1 ÷ 0.08 = 12.5 months; LTV = 450 × 12.5 = ₹5,625; 5,625 ÷ 2,000 ≈ 2.8, below the common 3 rule of thumb." },
      { q: "The AI used yearly churn of 40% as if it were monthly. What happens to LTV?", options: ["It is overstated", "Nothing changes", "It is badly understated (lifetime of 2.5 months instead of years)"], answer: 2, why: "Treating 40% a year as 40% a month gives a lifetime of 1 ÷ 0.4 = 2.5 months, far too short. Always check the period of every rate." },
    ]),
  },
  "Week 8 · AI spreadsheet copilots for financial models": {
    story: "The studio now has Copilot in Excel and Gemini in Google Sheets. Sara asks you to rebuild Nikhil's FreshBox model with them. \"Faster, please. But I want to understand every cell.\"",
    game: sort("Good way to use a spreadsheet copilot, or a risky one?", "Risky", "Good use", [
      ["Build the Assumptions sheet yourself, then ask the copilot to add formula columns that reference it", "R", "You control the inputs; the copilot does the repetitive formulas."],
      ["Ask the copilot to explain a formula you didn't write", "R", "Understanding every cell is part of owning the model."],
      ["Let the copilot type growth rates directly into formulas", "L", "Hard-coded inputs hide assumptions and break when you change them."],
      ["Save a version before a big AI change", "R", "You can go back if the change breaks the model."],
      ["Send the copilot's first draft to the investor without checking", "L", "AI-built models need an audit before anyone outside sees them."],
    ]),
  },
  "Week 8 · Auditing an AI-built model": {
    story: "An AI tool built Arjun's 18-month model for the bank. It looks beautiful. Sara: \"Mr. Ahmed will find any error in five minutes. Find them first.\"",
    game: pick("Run the model audit.", [
      { q: "Revenue per subscriber is ₹21,600 a month in the model. Price is ₹1,800 a month. What happened?", options: ["Prices went up", "The yearly figure (₹1,800 × 12) was used as monthly", "Nothing is wrong"], answer: 1, why: "₹21,600 is the yearly spend. Monthly vs yearly slips multiply revenue by 12; check units first." },
      { q: "A cell shows =B5*1.08 for growth. What is the problem?", options: ["None", "It should be =B5+1.08", "The 8% is hard-coded; it should reference the Assumptions sheet"], answer: 2, why: "Typed-in numbers hide the assumption and won't update. =B5+1.08 would add 1.08 instead of growing 8%." },
      { q: "Cash balance should be opening cash + net cash flow. Month 6 shows ₹4.2 crore when months 1-5 were around ₹40 lakh. Most likely error?", options: ["Great sales", "Normal rounding", "A new investor", "A lakh/crore slip"], answer: 3, why: "A jump of about 10 times in one month usually means a unit slip (₹42 lakh written as ₹4.2 crore). Check the cell." },
      { q: "The year-1 total uses =SUM(C10:M10), but the months run from C to N. What is the error?", options: ["The range misses month 12", "None, SUM is always right", "It should use AVERAGE"], answer: 0, why: "C to M is 11 columns; the total leaves out December. Check that every total's range covers all the months." },
    ]),
  },
  "Week 8 · Scenarios, burn and runway with AI": {
    story: "The bank asked Ksheera: \"What if churn doubles?\" Arjun panicked and emailed Sara at midnight. Sara forwards it to you: \"Build the scenarios. Calm numbers calm founders.\"",
    game: sort("Scenario (several inputs together) or sensitivity (one input at a time)?", "Sensitivity", "Scenario", [
      ["Worst case: growth 8% instead of 15%, churn 7%, CAC ₹2,000, all together", "R", "Several inputs changed together into one story: a scenario."],
      ["Churn tested at 3%, 5% and 7% with everything else unchanged", "L", "One input moved at a time: a sensitivity."],
      ["Best case: faster launch, a better price and lower delivery cost together", "R", "A combined story of what could go right: a scenario."],
      ["A data table showing runway as CAC moves from ₹1,000 to ₹2,500", "L", "One input varied, effect recorded: a sensitivity."],
      ["Launch slips 3 months, so revenue starts later and net burn rises to ₹5 lakh", "R", "A story with several knock-on changes: a scenario. Runway falls from 12.5 to 10 months."],
    ]),
  },

  // ------------------------------------------------------------------ week 9
  "Week 9 · Choosing the right MVP: WhatsApp group, form or app": {
    story: "Nikhil got a quote of ₹8 lakh and four months from an app agency. Arjun wants an app for ghee. Sara has another idea: \"What is the smallest thing that tests what you don't know yet?\"",
    game: pick("Choose the right MVP.", [
      { q: "Before building anything, Arjun wants to test whether subscribers will buy ghee too. What is the cheapest MVP?", options: ["A new app with a ghee section", "A TV advert", "A WhatsApp message offering pre-orders to opted-in subscribers"], answer: 2, why: "A pre-order offer to existing customers tests demand in a day at almost no cost. An MVP doesn't have to be an app." },
      { q: "FreshBox needs users to choose from 12 kits, pick a delivery slot, and see their past orders. What fits a first test?", options: ["A custom app from an agency for ₹8 lakh", "A simple no-code or AI-built ordering app", "One WhatsApp group with 300 people"], answer: 1, why: "Many items, slots and per-user order history are hard in one chat. A no-code or AI-built app does it in days; the agency is too slow for a test." },
      { q: "Which is the best MVP success criterion?", options: ["'People like the app'", "'The app looks professional'", "'We get 1,000 downloads'", "'In 4 weeks, 50 users place at least 2 orders each'"], answer: 3, why: "A specific, measurable behaviour with a deadline. Liking, looks and downloads are not evidence of demand." },
      { q: "Fatima wants to test a 'personal stylist' service. Customers send photos and get 3 abaya suggestions. What is the smartest first MVP?", options: ["A concierge test: Fatima's stylist replies by WhatsApp by hand", "An AI image app built over 3 months", "Nothing until funding arrives"], answer: 0, why: "A concierge MVP tests whether people want and pay for the service before automating it. Build the AI app only if demand is proven." },
    ]),
  },
  "Week 9 · AI app builders: Lovable, Bolt and Replit": {
    story: "You type FreshBox's one-page spec into an AI app builder. Forty minutes later there's a working ordering app on your screen. Nikhil cheers. Sara logs in as a second test user and can see Nikhil's orders. Silence.",
    game: sort("Do this when building with an AI app builder, or avoid it?", "Avoid", "Do it", [
      ["Write a one-page spec (user, screens, data, the one action to test) before prompting", "R", "A clear spec gets a focused app; a vague prompt gets a vague one."],
      ["Build one screen, test it, then move to the next", "R", "Small steps make it easy to see what broke and roll back."],
      ["Check that a second test user cannot see the first user's orders", "R", "Data leaks between users are a common prototype bug and a privacy breach."],
      ["Paste the payment gateway's secret key into a page the browser can read", "L", "Secret keys must never be visible in the app; anyone could copy and misuse them."],
      ["Tell investors the prototype is a secure, scalable product", "L", "A prototype tests demand. It needs a developer's review before scaling."],
      ["Ask for 25 features in one giant prompt", "L", "Big prompts produce tangled apps that are hard to fix. Build in steps."],
    ]),
  },
  "Week 9 · No-code apps with Glide and Bubble": {
    story: "Saturday morning in the Kochi office: you and Nikhil rebuild FreshBox's ordering app in Glide over filter coffee, so his team can change menus in a sheet. By evening he wants an AI menu suggester, and Sara wants a cost cap on it.",
    game: sort("Do it in the FreshBox MVP now, or leave it for later?", "Leave for later", "Do it now", [
      ["Tables for kits, orders and users", "R", "The data the order flow needs."],
      ["An order screen with a delivery slot", "R", "The core action the MVP must test."],
      ["A loyalty programme with five tiers", "L", "Nice later; it doesn't test the riskiest assumption."],
      ["A monthly cap on AI feature usage", "R", "Each AI call can cost money; cap it from day one."],
      ["Sign-in so each user sees only their own orders", "R", "Basic privacy, and the order history depends on it."],
      ["Collecting users' dates of birth and office addresses", "L", "Collect only what you need: name, phone, delivery address."],
    ]),
  },
  "Week 9 · WhatsApp-first products with Leadvyne": {
    story: "Arjun's subscribers keep phoning drivers at 5 am to pause milk. Sara: \"They already live on WhatsApp. Let's make Ksheera a WhatsApp-first product on Leadvyne.\"",
    game: pick("Design a WhatsApp-first product.", [
      { q: "A subscriber messages 'pause tomorrow'. What should the Leadvyne flow do?", options: ["Wait for Arjun to read it next week", "Update tomorrow's order, confirm to the customer and update the driver's route list", "Reply with a promotional offer"], answer: 1, why: "The point of a WhatsApp-first product is that the chat does the job: change the order, confirm, and update operations." },
      { q: "Ksheera has 600 subscribers and three staff answering chats. Which set-up fits?", options: ["One staff member's personal WhatsApp", "The WhatsApp Business app on one phone", "Everyone's personal numbers in a group", "The WhatsApp Business Platform through Leadvyne, with a shared inbox and flows"], answer: 3, why: "At this volume, several people need one shared inbox, templates and flows. A single phone or personal numbers can't scale and mix private and business chats." },
      { q: "Arjun wants to send monthly bills to all subscribers on WhatsApp. What does he need?", options: ["Opt-in and an approved template message for business-initiated messages", "Nothing; he has their numbers", "A bought list of extra numbers"], answer: 0, why: "Business-initiated messages need the customer's opt-in and approved templates, plus an easy way to opt out." },
      { q: "Which number best shows the WhatsApp product is working?", options: ["Messages sent per month", "Number of templates approved", "Active subscribers and orders per subscriber per month, with opt-outs"], answer: 2, why: "Measure it like a product: usage, repeat behaviour and opt-outs. Messages sent shows activity, not value." },
    ]),
  },
  "Week 9 · Testing an MVP with real users": {
    story: "FreshBox's prototype is live for a 3-week pilot. Nikhil's mother says it's 'perfect'. Sara: \"Lovely. Now let's watch five strangers try to order Thursday's kit.\"",
    game: sort("Good MVP testing practice, or a mistake?", "Mistake", "Good practice", [
      ["Give 5 target users one task and watch them without helping", "R", "Where they get stuck shows what to fix. Helping hides the problems."],
      ["Count the founder's family as pilot users", "L", "Family is kind and not the target segment. Their praise isn't evidence."],
      ["Measure activation, repeat orders and weekly retention", "R", "Behaviour shows value; opinions don't."],
      ["Give everything away free and call the sign-ups traction", "L", "Free trials tell you little about whether people will pay."],
      ["Compare results with the success criterion set before building", "R", "Stops you moving the goalposts after the test."],
      ["Add five new features before asking why users didn't reorder", "L", "Understand the reason first, with follow-up interviews."],
    ]),
  },

  // ------------------------------------------------------------------ week 10
  "Week 10 · AI search visibility and content for a new startup": {
    story: "Arjun asked ChatGPT for 'fresh milk delivery in Thrissur'. It recommended two rivals and said Ksheera 'closed in 2024'. Arjun is furious. Sara: \"AI answers learn from what's out there. Let's fix what's out there.\"",
    game: sort("Helps a young brand appear correctly in AI answers, or not?", "Doesn't help or backfires", "Helps", [
      ["A website page with plain facts: delivery areas, price range, hours and how to order", "R", "Clear facts are easy for AI answers and search engines to pick up and quote."],
      ["A complete Google Business Profile with the same name, phone and address as the website", "R", "Consistent details everywhere help AI and search trust the facts."],
      ["Posting 30 fake 5-star reviews from staff accounts", "L", "Fake reviews break platform rules and the law, and destroy trust when found."],
      ["Asking 10 real customer questions in AI assistants each month and logging the answers", "R", "The monthly check shows what AI says and what to fix."],
      ["An FAQ page answering the questions customers actually ask in interviews", "R", "Real questions in real customer language match what people ask AI."],
      ["Publishing 200 near-identical AI pages for every town in Kerala", "L", "Thin, copied pages look like spam and can hurt visibility."],
    ]),
  },
  "Week 10 · WhatsApp and Leadvyne funnels with AI first replies": {
    story: "Noora's Instagram ads bring leads at 11 pm, and Fatima answers them at 10 am. Sara: \"By then they've bought elsewhere. Wire the funnel into Leadvyne with an AI agent for the first reply, and a person for the important ones.\"",
    game: pick("Build a funnel customers won't hate.", [
      { q: "A lead taps a click-to-WhatsApp ad at 11 pm. What should happen first?", options: ["Nothing until morning", "The Leadvyne AI agent replies instantly from the approved FAQ and tags the lead with its source", "Send ten promotional messages that night"], answer: 1, why: "Fast, accurate first contact wins leads. Ten messages at night is spam and gets the number blocked." },
      { q: "The AI agent is asked for a price that isn't in its FAQ. What should it do?", options: ["Guess a price close to similar items", "Offer 20% off to keep the lead", "Say it will check, and hand the chat to a person", "End the chat"], answer: 2, why: "The agent must never invent prices or discounts. Handing off keeps the customer and the facts right." },
      { q: "The agent tags a lead 'hot: wants 20 abayas for a wedding party'. What next?", options: ["Send the standard 10% discount automatically", "Move it to 'Lost'", "Let the agent close the sale alone", "Alert Fatima to reply personally, with an AI-drafted reply she reviews"], answer: 3, why: "High-value leads deserve a person. The AI draft saves time; Fatima checks it." },
      { q: "Leadvyne shows the same customer three times. What should the automation do?", options: ["Match on phone number or email before creating a contact", "Create a new contact every time", "Delete all three"], answer: 0, why: "A duplicate check keeps one clean record and stops the customer getting three welcome messages." },
    ]),
  },
  "Week 10 · Testing and improving the funnel": {
    story: "The Noora funnel went live on Monday. By Wednesday, the automation history shows 14 failed runs and one customer has received the welcome message four times. Sara: \"Test, then trust.\"",
    game: sort("Good funnel testing habit or bad?", "Bad habit", "Good habit", [
      ["Run five fake leads through every path before going live", "R", "Finds broken steps before real customers do."],
      ["Check the automation history daily in the first week", "R", "Shows failed and repeated runs quickly."],
      ["Change the headline, offer and price at the same time in one A/B test", "L", "Test one thing at a time, or you won't know what worked."],
      ["Declare a winner after 20 visitors", "L", "Far too few. Wait for a few hundred visitors per version."],
      ["Set an error alert so failures reach you", "R", "Silent failures lose leads."],
      ["Fix the ads when trials don't turn into paying customers", "L", "If trials don't convert, the problem is the product or onboarding."],
    ]),
  },
  "Week 10 · The 30-day launch plan and measuring traction honestly": {
    story: "Day 30 of FreshBox's launch. Nikhil's update to investors says '500 users!' Sara reads the data and asks you to rewrite it so it's true.",
    game: pick("Measure traction honestly.", [
      { q: "500 sign-ups, 60 paid, 15 reordered in month 2. Which headline is honest?", options: ["'500 users and growing fast!'", "'60 paying customers; 15 of them (25%) reordered in month 2'", "'15 users'"], answer: 1, why: "Paying customers and repeat rate show real traction. Sign-ups that never paid are a vanity number; '15 users' hides the 60 who paid." },
      { q: "Which is a vanity metric for FreshBox?", options: ["Repeat-order rate", "CAC by channel", "Instagram followers gained", "Paying customers this month"], answer: 2, why: "Followers can grow without a single order. The others link directly to revenue and retention." },
      { q: "Week 3 of the plan: Instagram ads have a CAC of ₹1,800 against a stop rule of ₹1,000; apartment groups bring customers at ₹300. What do you do?", options: ["Stop or fix the Instagram test and move budget to apartment groups", "Double Instagram spend to learn faster", "Ignore the stop rule this once"], answer: 0, why: "Stop rules exist for this moment. Move money to the channel that works and fix or end the one that doesn't." },
      { q: "Nikhil wants to count 40 free tasting kits as customers in the investor update. What do you say?", options: ["Yes, they received a product", "Count them as half customers", "Only if they liked it", "No: report them separately as samples, and count only paying customers"], answer: 3, why: "Mixing free samples into paying customers inflates traction. Report each honestly; investors find out in due diligence anyway." },
    ]),
  },

  // ------------------------------------------------------------------ week 11
  "Week 11 · AI pitch decks that stay true": {
    story: "An AI deck tool turned Noora's notes into 12 slick slides in four minutes. Slide 8 says 'Over 5,000 happy customers'. Fatima has about 1,200. Sara: \"Check every slide before anyone sees it.\"",
    game: sort("Keep it in the AI-drafted deck, or fix it?", "Fix or remove", "Keep", [
      ["'Over 5,000 happy customers' when the records show about 1,200", "L", "An invented number. Use the real figure from the data."],
      ["'Revolutionary, seamless, cutting-edge modest fashion'", "L", "AI clichés investors skip. Say what is different, plainly."],
      ["'160 orders a month at AED 250 average: AED 40,000 monthly sales'", "R", "Matches the data: 160 × 250 = 40,000."],
      ["An AI-generated photo of 'happy customers' who don't exist", "L", "Fake people mislead investors. Use real photos with permission."],
      ["A slide source note linking each number to the model", "R", "Lets you answer 'Where is that from?' in seconds."],
    ]),
  },
  "Week 11 · AI investor rehearsal and the Q&A sheet": {
    story: "Fatima pitches to real investors in Dubai next Tuesday. Tonight she rehearses with an AI VC you set up. After round one she says, \"It's harsher than my mother-in-law!\" Good.",
    game: pick("Get the most from AI investor practice.", [
      { q: "Which prompt gives the most useful rehearsal?", options: ["'You are a sceptical e-commerce VC in Dubai. Ask one hard question at a time, follow up on vague answers, and score me at the end.'", "'Be nice and tell me my pitch is great.'", "'Write my pitch for me.'"], answer: 0, why: "A specific, sceptical persona with follow-ups mimics a real meeting. Flattery teaches nothing; a pitch written for her won't sound like her." },
      { q: "The AI VC never asks about returns and refunds, but abaya e-commerce has many size returns. What do you do?", options: ["Assume real investors won't ask either", "Remove returns from the model", "Add it to the Q&A sheet with an answer from real data"], answer: 2, why: "AI practice is not prediction. Add the questions you know matter in this business." },
      { q: "Fatima's rehearsal transcript shows 40 'umm's and 3 minutes on the team slide. Best advice?", options: ["Speak faster", "Practise the 2-minute version and cut the team slide to one line per person", "Skip the team slide entirely"], answer: 1, why: "Shorter practice and tighter slides fix both. Speaking faster adds more mistakes; investors still want to see the team." },
    ]),
  },
  "Week 11 · Funding applications, investor updates and data rooms": {
    story: "Noora closed a small angel round, and Ksheera is applying to an incubator programme. Hessa, the angel, asks for monthly updates. Sara: \"Draft with AI, then check every number and every eligibility rule yourself.\"",
    game: sort("Right way to handle applications and updates, or not?", "Not right", "Right", [
      ["Reading the programme's official call for eligibility and what it asks in return", "R", "Programmes differ, and terms change. The official page is the source."],
      ["Letting AI write 'we have 5,000 users' in an application when you have 1,200", "L", "Invented traction can disqualify the startup and destroys trust."],
      ["Revenue, customers, burn and runway in the monthly investor update", "R", "Headline numbers investors track every month."],
      ["A challenge in the update: Saudi shipping costs are 20% above plan", "R", "Bad news early builds trust and may bring help."],
      ["Every customer's name and phone number in the update", "L", "Private data; investors don't need it."],
      ["Emailing the whole data room as attachments to anyone who asks", "L", "Use view-only links with access logs instead."],
    ]),
  },
  "Week 11 · Packaging and pricing your consulting services": {
    story: "A Kozhikode bakery chain and a Sharjah skincare start-up both ask LaunchPad Studio for help. Sara: \"Time you priced work yourself. Packages, not hours. And tell me which pricing model you'd use for each.\"",
    game: pick("Package and price consulting work.", [
      { q: "A founder wants 15 customer interviews, an evidence log and a go/pivot/stop recommendation in 3 weeks. Which pricing fits best?", options: ["A success fee if the startup raises money", "A fixed fee for a tightly scoped validation sprint", "An hourly rate with no estimate", "Free, for the portfolio"], answer: 1, why: "A clear, bounded deliverable suits a fixed fee. A success fee would tie your pay to fundraising, which can bias honest validation advice." },
      { q: "Fatima wants ongoing monthly help: a model update, an investor update and a strategy call. What fits?", options: ["A retainer with a written monthly limit (for example up to 8 hours)", "A new fixed-fee project every week", "A success fee on her sales"], answer: 0, why: "Ongoing, repeating work suits a retainer. Writing the limit stops 'ongoing' becoming unlimited." },
      { q: "A founder offers you 5% of any money you help raise, instead of a fee. What is the main concern?", options: ["5% is always too low", "None, it's standard everywhere", "It can bias your advice towards raising money, and fundraising fees can raise legal questions, so get advice first", "It is illegal in every country"], answer: 2, why: "Success fees on fundraising create a conflict of interest and may be regulated depending on what you do. Many advisers avoid them or keep them small after taking advice." },
      { q: "You quote ₹60,000 and you are GST-registered. How should the invoice show GST at 18%?", options: ["As a separate line: ₹10,800, total ₹70,800", "Hidden inside ₹60,000", "Not at all"], answer: 0, why: "Show tax as a separate line on a compliant invoice: 60,000 × 18% = ₹10,800, total ₹70,800." },
    ]),
  },
  "Week 11 · Proposals, scoping and client management": {
    story: "Two weeks into the FreshBox sprint, Nikhil messages: \"Can you also do a quick investor list, a new website and a few Instagram posts? Same fee, right?\" Sara forwards it to you with a smile: \"Your first scope-creep moment.\"",
    game: sort("Good client-management practice, or asking for trouble?", "Asking for trouble", "Good practice", [
      ["Writing 'up to 15 interviews and one round of revisions' in the proposal", "R", "A tight scope protects a fixed fee and sets clear expectations."],
      ["Starting extra work on a WhatsApp 'can you also...?' with no written change note", "L", "Unagreed extras become unpaid work and later disputes."],
      ["Sending a change note: extra work, 2 days, ₹12,000, before starting", "R", "The client decides with clear cost and time; nothing is a surprise."],
      ["50% upfront and 50% on delivery written into the proposal", "R", "Clear payment terms reduce risk and disputes."],
      ["Arguing about an unpaid invoice late at night on WhatsApp", "L", "Stay calm, use the signed scope and deliverables, and talk at a sensible time."],
      ["A weekly 15-minute update: done, next, blockers", "R", "Regular updates prevent surprises and build trust."],
    ]),
  },
  "Week 11 · Consulting ethics, confidentiality and data protection": {
    story: "Late Friday, deck due Monday. Nikhil asks you to 'add a few customer quotes, you know the kind', and a rival meal-kit founder emails asking what FreshBox's numbers look like. Sara: \"This is where consultants earn their reputation.\"",
    game: pick("Do the right thing.", [
      { q: "Nikhil asks you to write 'a few realistic customer quotes' for the deck because the real ones are dull. What do you do?", options: ["Write them; everyone does it", "Use only real quotes from the evidence log, picking the clearest ones", "Ask AI to generate them so it isn't you writing them", "Use AI persona answers instead"], answer: 1, why: "Invented quotes are fabricated evidence, whoever or whatever writes them. Real quotes, well chosen, are the only honest option." },
      { q: "A rival founder asks you what FreshBox's CAC and churn are. What do you say?", options: ["Share them; the numbers are only estimates", "Share a rough range", "Politely decline: client information is confidential", "Share them if he becomes a client"], answer: 2, why: "A client's numbers stay confidential, with or without an NDA. Sharing them, even roughly, breaks trust and possibly the law or a contract." },
      { q: "You want to paste Ksheera's subscriber list (names, phones, addresses) into an AI tool to segment it. What first?", options: ["Get the client's permission, remove or code personal details, and use an approved business account", "Nothing; it's for the client's benefit", "Paste it but delete the chat afterwards"], answer: 0, why: "Data protection laws like India's DPDP Act and the UAE's data law expect a clear purpose, a lawful basis and security. Minimise and anonymise personal data before any tool sees it." },
      { q: "Your AI-drafted report has a wrong market figure, and the founder used it in a bank application. Who is responsible?", options: ["The AI tool's maker", "The founder, for trusting it", "Nobody, it was an honest mistake", "You: you signed off the report, so you correct it quickly and openly"], answer: 3, why: "AI drafts, you sign. Own it, correct it in writing, and tell the founder what to update. Hiding it makes it worse." },
    ]),
  },

  // ------------------------------------------------------------------ week 12
  "Week 12 · Capstone brief: a real consulting engagement": {
    story: "Sara calls you into her office. \"A founder from a KSUM-supported incubator asked us for help: interviews, numbers, a prototype, a plan. I want you to lead it.\" Twelve weeks ago you didn't know what SOM meant.",
    game: sort("Required in the capstone, or not needed?", "Not needed", "Required", [
      ["The founder's written permission to work on their business", "R", "Always get permission; use a lab client if you can't."],
      ["8-10 real customer interviews with checked quotes", "R", "The evidence base for the whole engagement."],
      ["50 AI persona interviews instead of real customers", "L", "Personas are a warm-up, never evidence."],
      ["A working MVP or prototype tested with at least 5 real users", "R", "Shows what real people actually do with the product."],
      ["A 60-slide deck", "L", "Twelve slides with one message each."],
      ["Unverified AI statistics to make the market look bigger", "L", "Every number needs a source you opened, or an 'assumption' label."],
    ]),
  },
  "Week 12 · Writing the consulting report": {
    story: "Your report draft is 22 pages. Sara reads page one and stops. \"If the founder reads only this page, does she know what to do?\" You start the executive summary again.",
    game: pick("Write a report founders act on.", [
      { q: "Which executive summary opening is best?", options: ["'This report was prepared over six weeks using several methods.'", "'Ksheera should raise ₹60 lakh as a bank loan, not equity, and grow to 2,000 subscribers in two areas first, because cash flow covers repayments.'", "'Dairy is an interesting industry.'"], answer: 1, why: "Answer first: the recommendation and the main reason. Methods and background go later." },
      { q: "Which recommendation is complete?", options: ["'Improve marketing.'", "'Launch a referral offer in June (owner: Arjun, budget ₹40,000, target 100 new subscribers at CAC under ₹1,000).'", "'Think about growth.'"], answer: 1, why: "What, owner, cost, deadline and measure. Vague advice can't be acted on." },
      { q: "You couldn't verify one market figure. What do you write?", options: ["Leave it in without comment", "Remove the whole market section", "Replace it with an AI estimate", "Label it an assumption, explain how you estimated it, and note it in the limits section"], answer: 3, why: "Being honest about limits builds trust. Hiding it is risky; deleting the whole section throws away good work; an unchecked AI estimate is no better." },
    ]),
  },
  "Week 12 · What changed this month: keeping up with AI tools": {
    story: "Monday morning: three LinkedIn posts say a new AI app builder 'replaces developers', a WhatsApp pricing change is rumoured, and KSUM has opened a new call. Sara: \"Which of these changes anything for our clients? Check before you panic.\"",
    game: sort("Good way to keep up, or chasing hype?", "Chasing hype", "Good habit", [
      ["Reading official product changelogs and help centres for the tools you use", "R", "The source tells you what really changed, and when."],
      ["Switching every client to a new tool because a post called it a game changer", "L", "Test it on a task you know first; posts are not evidence."],
      ["Adding one line a week to a 'what changed' log: date, change, which client, action", "R", "Turns news into decisions and keeps a record."],
      ["Checking a new programme call on the official KSUM or Startup India site before telling founders", "R", "Eligibility and dates come from the official page, not a forward."],
      ["Re-testing a new AI tool on a market sizing you already did by hand", "R", "You know the right answer, so you can judge its quality, time and cost."],
      ["Telling a client a WhatsApp rule changed based on a forwarded message", "L", "Confirm on the official source before advising anyone."],
    ]),
  },
  "Week 12 · Your portfolio, clients and roles": {
    story: "Graduation week. Sara hands you a coffee: \"You've got an evidence log, models, a deck, a working MVP and a real report. Now let's turn that into a job or your first paying clients.\"",
    game: pick("Turn your work into opportunities.", [
      { q: "Which portfolio piece best supports an application for a product or growth associate role?", options: ["Your Lean Canvas from week 3", "Your MVP link with the user-test results and funnel numbers", "A list of AI tools you know", "Your course certificate alone"], answer: 1, why: "Product and growth roles want proof you can build, test and measure. A tested MVP with real numbers shows exactly that." },
      { q: "Your capstone client's numbers are confidential. How do you show the work in your portfolio?", options: ["Publish it as it is", "Leave it out completely", "Anonymise it, remove personal data, and get the client's permission"], answer: 2, why: "Anonymised case studies with permission show your skill without breaking confidentiality." },
      { q: "You want your first freelance client. Which offer is strongest?", options: ["'I do anything startups need'", "'Hourly AI consulting'", "'Fixed-fee validation sprint: 15 interviews, evidence log and a go/pivot/stop recommendation in 3 weeks'"], answer: 2, why: "A specific package with a clear outcome is easy for a founder to say yes to. 'Anything' and 'hourly AI' are vague." },
      { q: "An incubator programme associate interview asks: 'How would you help a founder in week 1?' Which portfolio piece do you show?", options: ["Your evidence log and how it changed the client's decision", "Your favourite AI prompt", "Your pay expectations", "A screenshot of your Notion home page"], answer: 0, why: "Incubators support founders through validation. An evidence log that changed a decision shows you can do the job." },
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
  "Week 6 · Checking sources and catching hallucinated stats": spot("An AI research assistant's claims after your source check. One should not go in Noora's brief.", ["Claim", "Source given", "Your check"], [
    ["UAE standard VAT rate is 5%", "UAE Federal Tax Authority website", "Found on the official page"],
    ["USD 1 is about AED 3.67", "The dirham's peg to the US dollar", "Confirmed on the central bank site"],
    ["Dubai online abaya sales grew 340% in 2025", "'Gulf Modest Fashion Index 2025'", "Report not found anywhere; no link"],
    ["Kerala Startup Mission is the Kerala government's startup agency", "KSUM website", "Found on the official page"],
  ], 2, "A report that can't be found, with an extreme round growth figure, is a classic hallucination. Remove it or mark it unverified; the other claims passed the source check."),
  "Week 7 · AI-assisted bottom-up market sizing": spot("An AI-drafted market-size slide for Ksheera, after your source check. One line must not go to investors. Tap it.", ["Slide line", "Source given", "Your check"], [
    ["Delivery routes reach 1,00,000 households", "Ksheera route survey, 2026", "Survey sheet matches"],
    ["Average subscriber spend ₹1,800 a month", "Ksheera billing data", "Matches the last 6 months of bills"],
    ["SAM: 1,00,000 × ₹1,800 × 12 = ₹216 crore a year", "Our calculation", "Maths checks out"],
    ["2,40,000 Thrissur households buy premium milk", "Census of India 2011", "Census counts households, not milk brands; figure not in it"],
    ["SOM: 4,000 households in 3 years = ₹8.64 crore a year", "Our plan", "4,000 × ₹21,600 checks out"],
  ], 3, "The census does not record which milk people buy, so the figure can't come from it: a hallucinated statistic credited to a real source. It also contradicts the route survey. Remove it or replace it with a sourced or clearly labelled estimate."),
  "Week 8 · Unit economics with AI checks": spot("An AI-made LTV:CAC table for four subscription businesses. One ratio is wrong. Tap it.", ["Startup", "Monthly contribution", "Monthly churn", "LTV", "CAC", "LTV:CAC"], [
    ["Ksheera Farms", "₹450", "5%", "₹9,000", "₹1,500", "6.0"],
    ["FreshBox", "₹600", "20%", "₹3,000", "₹1,500", "2.0"],
    ["Tutor app (Kochi)", "₹800", "10%", "₹8,000", "₹2,000", "4.0"],
    ["Gym software (Dubai)", "AED 150", "5%", "AED 3,000", "AED 600", "6.0"],
  ], 3, "Gym software: LTV:CAC = 3,000 ÷ 600 = 5.0, not 6.0. The LTVs are all right (contribution ÷ churn), and the other ratios check out: 9,000 ÷ 1,500 = 6, 3,000 ÷ 1,500 = 2, 8,000 ÷ 2,000 = 4."),
  "Week 8 · Auditing an AI-built model": spot("An AI-built subscriber roll-forward for Ksheera (5% monthly churn). One month is wrong.", ["Month", "Opening", "New", "Churned (5%)", "Closing"], [
    ["1", "600", "60", "30", "630"],
    ["2", "630", "60", "32", "658"],
    ["3", "658", "60", "33", "685"],
    ["4", "685", "60", "0", "745"],
  ], 3, "Month 4 forgot churn: 5% of 685 ≈ 34, so closing should be 685 + 60 - 34 = 711. Earlier months are right (rounded to whole subscribers)."),
  "Week 10 · WhatsApp and Leadvyne funnels with AI first replies": spot("Your draft funnel for Noora. One step must not go live. Tap it.", ["Step", "Tool", "What happens"], [
    ["1", "Click-to-WhatsApp ad", "Lead taps the ad and sends the first message"],
    ["2", "Leadvyne", "Create the contact with source and campaign tags"],
    ["3", "Leadvyne AI agent", "Reply from the approved FAQ and ask 2 qualifying questions"],
    ["4", "Leadvyne WhatsApp", "Import 5,000 numbers from a purchased list and message them all"],
    ["5", "Leadvyne", "Alert Fatima when the AI tags a lead as hot"],
  ], 3, "Messaging bought numbers with no opt-in is spam: it breaks WhatsApp business rules and data protection law, and can get the number blocked. Every other step deals with people who contacted Noora themselves."),
  "Week 11 · Proposals, scoping and client management": spot("Your proposal for Ksheera's investor-ready pack. One line is wrong. Tap it.", ["Line", "Amount"], [
    ["Validation sprint: 15 interviews and evidence log", "₹40,000"],
    ["Market and financial model", "₹35,000"],
    ["12-slide pitch deck", "₹25,000"],
    ["Subtotal", "₹1,00,000"],
    ["GST at 18%", "₹18,000"],
    ["Total", "₹1,08,000"],
  ], 5, "₹1,00,000 + ₹18,000 = ₹1,18,000, not ₹1,08,000. The lines add up to the subtotal (40,000 + 35,000 + 25,000) and 18% of ₹1,00,000 is ₹18,000. A wrong total on a proposal starts an invoice dispute."),
};
for (const [title, c] of Object.entries(CHALLENGES)) if (SUP_PLAY[title]) SUP_PLAY[title].challenge = c;
