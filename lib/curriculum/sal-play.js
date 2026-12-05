// Story and game for every lesson of AI Sales Officer, shown as swipeable story cards on the student portal.
// The running story: you join Zaha Smart Homes (Dubai and Kochi) as a new sales executive, working for Meera Nair,
// the sales manager, next to Rashid, the senior consultant. In Term 2 you build and supervise the team's WhatsApp AI sales agent,
// coach yourself from your call data and survive a tough quarter. By the capstone you run a real outreach campaign.
//
// Games:
//   sort:  { type: "sort", prompt, left, right, items: [[text, "L" | "R", why], ...] }  (swipe left or right)
//   pick:  { type: "pick", prompt, rounds: [{ q, options: [...], answer: index, why }] }  (choose the best option)
// Some lessons also have a bonus challenge (CHALLENGES below):
//   spot:  { type: "spot", prompt, header: [...], rows: [[...], ...], wrong: rowIndex, why }  (tap the wrong row)
// Keys are the module titles. Admins can edit any lesson's story and game in the console (Interactive JSON field).

const sort = (prompt, left, right, items) => ({ type: "sort", prompt, left, right, items });
const pick = (prompt, rounds) => ({ type: "pick", prompt, rounds });
const spot = (prompt, header, rows, wrong, why) => ({ type: "spot", prompt, header, rows, wrong, why });

export const SAL_PLAY = {
  // ------------------------------------------------------------------ intro
  "Intro · Welcome and how this course works": {
    story: "Welcome to Zaha Smart Homes! Meera Nair, the sales manager, shows you round the Kochi showroom: smart lights, curtains that open on a timer, a door that unlocks from a phone. \"You start as our new sales executive,\" she says. \"By the end, I want you running a real campaign, with an AI agent working for you.\"",
    game: sort("Myth or true? Swipe each one.", "Myth", "True", [
      ["AI will do the selling, so I can skip learning how to sell", "L", "AI drafts, answers and reminds, but customers buy from people they trust. You learn the job by hand first."],
      ["Each task is done by hand first, then with AI, then automated", "R", "That is how every Term 2 week works, mapped to a Term 1 task."],
      ["The AI labs give you AI customers who push back on price", "R", "Mr Faisal, Dr Lakshmi and Ahmed behave like real customers: busy, price-focused, slow to reply."],
      ["You can paste real customers' phone numbers into the labs to practise", "L", "Never. The lab company has 200 sample leads for practice."],
      ["The capstone is a real outreach and follow-up campaign with honest numbers", "R", "Week 12: a real local business (or Zaha), a real pipeline, a WhatsApp AI agent and a portfolio."],
      ["The calling and data rules only matter for big companies", "L", "DND, calling hours and consent apply to every business that calls or messages customers, small ones too."],
    ]),
  },
  "Intro · Job opportunities after this course": {
    story: "At tea break, Rashid tells you he started as a tele-caller in Kozhikode, moved to Dubai, and now handles the big villa deals. \"Sales is a ladder,\" he says. \"And now there are new steps on it: AI agents, CRM ops, WhatsApp selling. Know which step you're on.\"",
    game: pick("Which role fits? Pick the best answer.", [
      { q: "You enjoy researching companies on LinkedIn and writing short first messages that book meetings for senior staff. Which role fits best?", options: ["Key account executive", "Sales ops / CRM executive", "Inside sales executive", "SDR / BDR"], answer: 3, why: "SDRs and BDRs research prospects, send outreach, qualify and book meetings. Key accounts look after big existing customers; sales ops runs the CRM." },
      { q: "You like setting up lead scores, the AI agent and the Friday pipeline report more than calling customers. Which role grows from that?", options: ["Sales ops / CRM executive", "WhatsApp / social sales executive", "SDR / BDR"], answer: 0, why: "Sales ops keeps the CRM clean and runs scoring, automation and reports. It is a growing role, and Term 2 trains you for it." },
      { q: "A furniture shop gets most enquiries from Instagram DMs and click-to-WhatsApp ads and closes small orders in chat with payment links. Who should it hire?", options: ["Key account executive", "WhatsApp / social sales executive", "Sales ops / CRM executive"], answer: 1, why: "Chat-based selling from DMs and WhatsApp, with catalogues and payment links, is exactly the WhatsApp / social sales role." },
      { q: "A UAE job offer says 'AED 4,000 basic plus commission'. What should you ask before accepting?", options: ["Nothing, commission is always generous", "Only the joining date", "How commission is calculated, any targets, and when it is paid"], answer: 2, why: "In sales, commission can be a big part of pay. Ask the formula, the target and the payout timing so you know the real income." },
    ]),
  },
  "Intro · How much time AI and automation save": {
    story: "Monday, 9 am. Meera shows you the inbox: 40 new leads from the weekend, most of them still unanswered. \"Rashid spends every evening typing CRM notes,\" she sighs. \"Let's find out what we can hand to AI.\"",
    game: sort("Big AI time-saver, or still needs a person?", "AI saves big time", "Needs a person", [
      ["Sending the first reply to a lead who messaged at 11 pm", "L", "A WhatsApp AI agent answers in seconds and asks the first questions; a person calls in the morning."],
      ["Turning a call recording into CRM notes", "L", "AI summarises the call into fields; you approve before it saves."],
      ["Drafting a proposal from site-visit notes", "L", "AI drafts the text from CRM data; you check prices and scope."],
      ["Approving a 12% discount for a villa owner", "R", "Discounts change the company's profit. A manager approves them."],
      ["Deciding whether to walk away from a deal", "R", "That is a judgement about the customer and the margin, not a typing job."],
      ["Calming a customer whose installation is two weeks late", "R", "An upset customer needs a real person who can take responsibility."],
    ]),
  },

  // ------------------------------------------------------------------ week 1
  "Week 1 · How a sale really happens: the sales process": {
    story: "Your first morning. Meera opens Leadvyne and points at a deal stuck in 'Qualified' for a month. \"Rashid's customer liked us. So why hasn't it moved?\" Time to learn the stages and what moves a deal from one to the next.",
    game: pick("Which stage, and what next? Pick the best answer.", [
      { q: "A lead filled the website form an hour ago. You haven't spoken yet. Which stage is it in?", options: ["Qualified", "Lead", "Quotation sent"], answer: 1, why: "It is a Lead until you make contact, and Qualified only when you know budget, authority, need and timeline." },
      { q: "A customer was friendly on the phone and said 'sounds great'. You don't know their budget or when they need it. Can you mark them Qualified?", options: ["No, budget, decision maker, need and timeline are still unknown", "Yes, they sounded interested"], answer: 0, why: "Stages follow exit rules, not feelings. Without budget and timeline, the lead is Contacted, not Qualified." },
      { q: "Which next step is best after a good first call?", options: ["Will follow up soon", "Send the brochure and wait", "Site visit Thursday 4 pm at the Al Barsha villa, confirmed on WhatsApp"], answer: 2, why: "A dated, specific next step moves the deal. 'Soon' and 'wait' let it go cold." },
      { q: "The customer signs. What does the project team need from you at handover?", options: ["Just the customer's phone number", "Nothing, they'll call the customer", "A WhatsApp voice note", "Signed quotation, scope, measurements, site contact and promised dates"], answer: 3, why: "A complete handover stops broken promises. If the team doesn't know what you promised, the customer ends up unhappy." },
    ]),
  },
  "Week 1 · Product knowledge: what you sell and why people buy it": {
    story: "A customer at the Kochi showroom asks, \"What happens to my smart lock if the Wi-Fi goes down?\" You freeze. Rashid steps in smoothly. Afterwards Meera hands you the product file: \"Learn the benefits, not just the features.\"",
    game: sort("Feature or benefit? Swipe each one.", "Feature", "Benefit", [
      ["Motorised curtains with a timer", "L", "That describes what the product does: a feature."],
      ["Your bedroom stays dark and cool in the afternoon heat without anyone touching a switch", "R", "That is what the customer gets from the feature: a benefit."],
      ["4MP CCTV cameras with a mobile app", "L", "A technical description of the product."],
      ["You can check on your elderly parents in Kochi from your office in Dubai", "R", "It answers why the customer cares: peace of mind."],
      ["Smart lock with PIN code and fingerprint", "L", "How it works, not why it matters."],
      ["No more waiting at the gate for the driver who has the only key", "R", "A daily problem solved: a benefit."],
    ]),
  },
  "Week 1 · Customer types and what each one needs": {
    story: "Three messages arrive before lunch: Mr Faisal wants 'your best price', Dr Lakshmi wants it 'finished before my parents arrive', and Ahmed, a developer, asks about 40 apartments. Meera smiles. \"Three customers, three different conversations.\"",
    game: pick("Match the approach to the customer.", [
      { q: "Mr Faisal, an Al Barsha villa owner, has three quotes and keeps asking for the lowest price. What do you lead with?", options: ["Value per dirham: what's included that others charge extra for, plus options", "A quick 15% discount to win him", "Stop replying, he only wants price"], answer: 0, why: "Price-focused buyers still buy value. Show what's included and give options before any discount, which would cut your margin." },
      { q: "Dr Lakshmi is a busy doctor in Kakkanad. How should your messages look?", options: ["Long brochures with every option", "Voice notes at night", "Short, with clear dates, one contact person and few choices"], answer: 2, why: "Busy customers want speed and less effort. Short messages and fixed dates make it easy for her to say yes." },
      { q: "Ahmed wants automation for 40 apartments. What matters most to him?", options: ["Colour of the switch plates", "Unit price, delivery schedule, standard specs and payment terms", "A free smart speaker"], answer: 1, why: "Developers buy like businesses: cost per unit, reliability, schedule and terms." },
      { q: "A son researches online, his mother will live in the flat, and his father signs the cheque. Who is the decision maker?", options: ["The son", "The mother", "The family WhatsApp group", "The father"], answer: 3, why: "The son is the influencer, the mother is the user, and the father, who signs and pays, decides. You need all three on board." },
    ]),
  },
  "Week 1 · Your sales toolkit: CRM, WhatsApp and quotations": {
    story: "Rashid is on leave for a day, and his customer calls you: \"Rashid promised me something on Monday, what was it?\" You open Leadvyne. Nothing is written there. Meera sighs: \"If it isn't in the CRM, it didn't happen.\"",
    game: sort("Good CRM habit or bad habit?", "Bad habit", "Good habit", [
      ["Saving the customer's number as 'Faisal villa' on your personal phone only", "L", "The company loses the lead if you leave, and nobody else can follow up."],
      ["Logging every call with the outcome and a dated next step", "R", "Anyone on the team can pick up the deal and continue."],
      ["Typing phone numbers with the country code, like +971 or +91", "R", "WhatsApp and dialling work, and duplicates are easier to find."],
      ["Sending prices from your personal WhatsApp", "L", "Chats aren't logged and the company can't see what was promised."],
      ["Making the quotation in ERPNext from the price list", "R", "Sales and accounts use the same item codes, prices and tax."],
      ["Leaving the lead source blank because you're busy", "L", "Meera can't tell which ads or channels bring orders."],
    ]),
  },

  // ------------------------------------------------------------------ week 2
  "Week 2 · Where leads come from and capturing them cleanly": {
    story: "Meera spent AED 5,000 on Instagram ads last month. \"How many orders did they bring?\" she asks. You check Leadvyne: half the leads have no source. Nobody knows. This week, you fix lead capture.",
    game: sort("Clean capture or a problem?", "Problem", "Clean capture", [
      ["Lead saved as '0501234567' with no country code", "L", "Without +971 it may not dial or match WhatsApp, and duplicates are harder to find."],
      ["Source recorded as 'Instagram ad: Villa Dec'", "R", "Now the ad's results can be measured."],
      ["Creating a new lead for someone who already filled the website form last week", "L", "Search by phone first and merge. Duplicates confuse everyone."],
      ["Noting that the walk-in customer ticked 'OK to contact me on WhatsApp'", "R", "Consent recorded: you can message them and prove it."],
      ["New lead assigned to an owner within minutes", "R", "Fast assignment means a fast first reply."],
      ["Area typed as 'Barsha', 'AlBarsha' and 'Al Barsha' on different leads", "L", "Inconsistent spelling breaks reports and routing. Use one picklist value."],
    ]),
  },
  "Week 2 · Qualifying leads with BANT": {
    story: "Rashid spent three hours on a lead last week who turned out to be a student doing a project. \"Qualify first,\" Meera tells you. \"Budget, Authority, Need, Timeline. Then decide where your time goes.\"",
    game: pick("Ask it well and score it right.", [
      { q: "Which is the best way to ask about budget?", options: ["How much money do you have?", "Can you afford our Premium package?", "Most villa automation projects we do are between AED 25,000 and 60,000. Where do you see yours?"], answer: 2, why: "Giving a range makes the question easy and polite to answer. The others feel pushy or rude." },
      { q: "Which is the best way to find the decision maker?", options: ["Who else will be part of the decision?", "Are you the decision maker?", "Do you need permission from someone?"], answer: 0, why: "It invites the customer to name everyone involved without feeling small. 'Are you the decision maker?' often gets a proud 'yes' that isn't true." },
      { q: "A lead scores Budget 10, Authority 10, Need 15, Timeline 0 (total 35). On the 70/40 rule, what do you do?", options: ["Book a site visit today", "Call every day this week", "Mark them hot because the need is strong", "Put them on the nurture list"], answer: 3, why: "35 is below 40: nurture. No timeline and a small budget mean your daily calls go to hotter leads first." },
      { q: "Ahmed wants automation for 40 apartments across two towers. Which qualification framework suits this big B2B deal best?", options: ["MEDDIC", "No qualification needed for big deals"], answer: 0, why: "MEDDIC (metrics, economic buyer, decision criteria, decision process, pain, champion) is built for complex B2B deals with several decision makers. BANT is enough for most homeowners." },
    ]),
  },
  "Week 2 · Discovery questions and booking the site visit": {
    story: "You call Dr Lakshmi for discovery. Two minutes in, you've talked about every package and she has said ten words. Rashid listens and writes a note on your desk: \"Ask. Then listen.\"",
    game: sort("Open question or closed question?", "Closed", "Open", [
      ["Do you want smart lights?", "L", "Yes or no: closed. Good for confirming, weak for discovery."],
      ["What made you start looking at smart-home options now?", "R", "Open: the customer explains the real reason."],
      ["Is your flat in Kakkanad?", "L", "A simple fact check: closed."],
      ["How does your family use the living room in the evening?", "R", "Open: it shows where lighting scenes and curtains add value."],
      ["Tell me about the security worries you have when you travel.", "R", "Open: it brings out the need for CCTV and locks."],
      ["Shall our designer come Thursday 4 pm or Saturday 11 am?", "L", "Closed with two dated options: perfect for booking the next step."],
    ]),
  },
  "Week 2 · The first contact: speed, script and first impression": {
    story: "A website lead lands at 10:02. Rashid nudges you: \"Call now, not after lunch.\" You dial at 10:05 and Mr Faisal answers, surprised: \"That was fast!\" First impressions count.",
    game: pick("Choose the best first move.", [
      { q: "A lead filled the website form 5 minutes ago. What's the best first move?", options: ["Wait until tomorrow so you don't seem pushy", "Email the full brochure", "Call now, and if there's no answer, send a short WhatsApp message"], answer: 2, why: "Leads reached within minutes reply far more often. They contacted you, so a short WhatsApp follow-up is fine if they don't pick up." },
      { q: "Which opening line is best?", options: ["Hi Faisal, this is Anu from Zaha Smart Homes. You asked about smart lighting 5 minutes ago. Is this a good time for 2 minutes?", "Hello sir, are you interested in buying smart-home products today?"], answer: 0, why: "Name, company, the reason you're calling and asking permission: polite, clear and personal." },
      { q: "The lead says 'I'm driving, not a good time.' What do you do?", options: ["Talk quickly anyway", "Agree a call-back time and set it in the CRM", "Send five WhatsApp messages instead"], answer: 1, why: "Respect the time, agree a slot, and log it so the call-back happens." },
      { q: "Which first WhatsApp message to a new lead is best?", options: ["A 3-minute voice note about all our packages", "A 20-page PDF catalogue", "Hi Faisal, Anu here from Zaha Smart Homes. Thanks for your enquiry. Is it for a villa or an apartment?"], answer: 2, why: "Short, personal and ending with one easy question. Long voice notes and catalogues to strangers rarely get a reply." },
    ]),
  },
  "Week 2 · Prospecting by hand: researching a business and the first message": {
    story: "Meera drops a printout on your desk: three developers with towers handing over next year. \"Nobody from these companies has enquired,\" she says. \"So we go to them. Research first, then one short message each. And every fact must be true.\"",
    game: sort("A fact you can use in outreach, or one to drop?", "Drop it", "Use it", [
      ["Tower 2 hands over in March, from the developer's own website, page dated this month", "R", "Current, from the source, with a date: safe to use."],
      ["A project shown as 'under construction' in a news article from 2021", "L", "Probably out of date. Check the current status before you mention it."],
      ["Sameer is listed on the company's LinkedIn page as procurement manager", "R", "A public business role on the company's own page: likely the right contact."],
      ["A forum comment saying the developer is 'in money trouble'", "L", "Rumour, not fact. Never use it, and never repeat it to a prospect."],
      ["The developer opened a sales gallery in Kakkanad last week, per its own Instagram", "R", "A recent trigger from their own channel: a good 'why now'."],
      ["The contact's home address, found by searching his name", "L", "Private information. Research the business, not the person's private life."],
    ]),
  },

  // ------------------------------------------------------------------ week 3
  "Week 3 · Sales calls that move the deal forward": {
    story: "You made 20 calls yesterday and moved zero deals. Meera listens to one: friendly chat, no goal, no next step. \"Before you dial, write one line: what must happen by the end of this call?\"",
    game: pick("Pick the best call move.", [
      { q: "You're calling Mr Faisal two days after his site visit. Which call goal is best?", options: ["Agree the date to walk him through the quotation", "Have a nice chat", "Tell him about every product"], answer: 0, why: "One clear goal tied to the next stage. A chat with no goal feels nice but moves nothing." },
      { q: "The call is going well. What should you do in the last 30 seconds?", options: ["Say 'I'll be in touch' and hang up", "Ask about his weekend", "Read out the warranty terms", "Summarise and confirm the next step with a date"], answer: 3, why: "A summary plus a dated next step turns a good call into progress." },
      { q: "When should you log the call in the CRM?", options: ["Friday evening", "Only if the customer buys", "Within 5 minutes, with the outcome, stage and next step"], answer: 2, why: "Details fade fast. Logging at once keeps the record accurate and creates the next task." },
      { q: "A customer said last week, 'Please don't call me, only WhatsApp.' Your manager wants a call today. What do you do?", options: ["Call anyway, it's important", "Send a WhatsApp message and note the preference in the CRM"], answer: 1, why: "Respecting contact preferences keeps trust and follows calling rules. Ask your question on WhatsApp instead." },
    ]),
  },
  "Week 3 · Calling and messaging rules: DND, consent and data protection": {
    story: "A Dubai colleague's personal number gets reported for evening sales calls, and a Kochi customer complains that a stranger from 'a smart-home company' rang him three times. Meera calls everyone in: \"Targets matter. Rules matter more. Today we learn the rules in both countries.\"",
    game: pick("Stay inside the rules. Pick the best answer.", [
      { q: "It's 7:15 pm in Dubai. Your month is behind and you want to make five more marketing calls to new prospects. What do you do?", options: ["Call quickly, it's only 15 minutes late", "Call from your personal mobile so it doesn't count", "Stop, and plan the calls for tomorrow inside the allowed hours from the company's registered number", "Send them voice notes instead"], answer: 2, why: "The UAE's telemarketing rules limit marketing calls to set hours (9 am to 6 pm) from numbers registered to the company. A personal number breaks the rules too, and voice notes to people who never opted in are no better." },
      { q: "A Kochi prospect's number is on the DND register, but a friend gave it to you and says he's interested. Can you make a promotional call?", options: ["Yes, a friend's referral counts as his consent", "No. Ask the friend to have him contact Zaha, or get his own consent first", "Yes, if you call from a new number"], answer: 1, why: "Consent must come from the person, not a friend. DND blocks promotional calls; once he enquires or agrees himself, you can talk about his enquiry." },
      { q: "A colleague offers you a list of 2,000 Dubai villa owners' numbers he bought online. What do you do?", options: ["Use it for WhatsApp, not calls", "Use only the numbers not on the Do Not Call Register", "Share it with Rashid so it's fair", "Decline: there's no consent, and using bought personal data breaks data protection and telemarketing rules"], answer: 3, why: "Nobody on that list agreed to hear from Zaha. Bought lists break consent rules for calls and WhatsApp, and expose the company to fines and complaints." },
      { q: "A customer asks, 'Why do you have my number, and can you delete it?' What's the right response?", options: ["Explain where it came from (her website enquiry), stop contact or delete it as she asks, and note it in the CRM", "Say it's confidential", "Ignore the question and keep pitching"], answer: 0, why: "Data protection laws in India and the UAE give people the right to know and to withdraw consent. Being open keeps trust, and the CRM note stops anyone else contacting her." },
    ]),
  },
  "Week 3 · WhatsApp Business rules: opt-in, the 24-hour window and templates": {
    story: "A colleague in Dubai sent the same offer to 300 numbers from the company WhatsApp. The next day the number's quality rating dropped. Meera calls a team meeting: \"WhatsApp has rules. Today, everyone learns them.\"",
    game: sort("Allowed, or against the WhatsApp Business rules?", "Not allowed", "Allowed", [
      ["Replying freely to a customer who messaged you 3 hours ago", "R", "You're inside the 24-hour customer service window."],
      ["Sending a free-form offer to a lead whose last message was 5 days ago", "L", "Outside the 24-hour window, a business must start with an approved template."],
      ["Sending an approved utility template to remind a customer of tomorrow's site visit", "R", "Templates are how a business starts a conversation outside the window."],
      ["Adding 50 customers to a WhatsApp group to announce a sale", "L", "No group or broadcast without consent. People will block and report you."],
      ["Stopping all messages after a customer writes STOP", "R", "Honour opt-outs at once and mark them in the CRM."],
      ["Messaging a number you copied from a building's notice board", "L", "No opt-in. You may not message people who never agreed to hear from you."],
    ]),
  },
  "Week 3 · Follow-up messages and cadence": {
    story: "You sent Mr Faisal 'Hi, just checking in on the quote' three times. No reply. Rashid laughs kindly: \"Would you reply to that?\" Then Meera pulls a report: 48 open quotes, and 30 of them had exactly one follow-up. \"Better messages, and a plan for when to send them.\"",
    game: sort("Good follow-up habit or bad one?", "Bad habit", "Good habit", [
      ["Following up once and waiting for the customer to call back", "L", "Most deals need several touches; one is usually not enough."],
      ["Planning calls and messages for day 0, 2, 5, 9 and 14 after the quote", "R", "A planned cadence means nobody is forgotten."],
      ["Calling the same customer five times in one afternoon", "L", "That's pressure, not follow-up. Space it out."],
      ["Marking a deal Lost with the reason 'bought from HomeTech'", "R", "Lost reasons show Meera patterns in price, product and speed."],
      ["Sending photos of a finished Kakkanad flat like hers instead of 'any update?'", "R", "A value message gives the customer a reason to reply."],
      ["Leaving an open deal with no next step date", "L", "A deal with no next step is a lost deal waiting to happen."],
    ]),
  },

  // ------------------------------------------------------------------ week 4
  "Week 4 · Building a quotation in ERPNext": {
    story: "Mr Faisal wants a quotation today. You start typing prices from memory. Rashid stops you: \"Open ERPNext. Price list, item codes, tax, validity. One wrong number and you'll be explaining it for weeks.\"",
    game: pick("Get the quotation right.", [
      { q: "Net amount AED 28,000. UAE VAT is 5%. What is the grand total?", options: ["AED 29,400", "AED 28,140", "AED 33,040"], answer: 0, why: "5% of 28,000 is 1,400, so the total is 29,400. 33,040 would be 18%, India's GST rate, not UAE VAT." },
      { q: "Kochi quotation, intra-state in Kerala, net ₹2,40,000 at 18% GST. How is the tax shown?", options: ["IGST 18% = ₹43,200", "CGST 9% ₹21,600 + SGST 9% ₹21,600", "VAT 5% = ₹12,000"], answer: 1, why: "A sale within Kerala shows CGST and SGST, half each. IGST is for inter-state sales; VAT is the UAE tax." },
      { q: "Why add 'Valid for 15 days' to a quotation?", options: ["It looks professional, nothing more", "It forces the customer to buy", "It protects you from honouring old prices after costs change"], answer: 2, why: "Validity limits how long the price holds. After that you re-quote with current prices." },
      { q: "Which line prevents a fight later about extra work?", options: ["Thank you for your business", "Prices in AED", "Payment by bank transfer", "Excludes false-ceiling work and civil changes"], answer: 3, why: "Clear scope and exclusions tell the customer exactly what is and isn't included." },
    ]),
  },
  "Week 4 · Pricing, discounts, margin and your commission": {
    story: "You almost gave Mr Faisal 10% off \"to close it quickly\". Meera opens a calculator. \"Price 28,000, cost 19,600. Watch what your 10% does to our profit, and to your commission.\" The answer surprises you.",
    game: pick("Discounts, margin and commission: pick the right answer.", [
      { q: "Price AED 28,000, cost AED 19,600. What is the margin %?", options: ["70%", "30%", "43%"], answer: 1, why: "Margin = (28,000 - 19,600) / 28,000 = 8,400 / 28,000 = 30%. 43% is the markup on cost, a different measure." },
      { q: "After a 10% discount the price is AED 25,200 and the cost is still AED 19,600. What happens to the profit?", options: ["It falls from AED 8,400 to AED 5,600, a third less", "It falls by 10%", "It stays the same"], answer: 0, why: "Profit drops by the full 2,800 discount: from 8,400 to 5,600, which is 33% less profit, and the margin falls from 30% to 22.2%." },
      { q: "Mr Faisal asks for 5% off. What's the best response?", options: ["Yes, of course", "Never discount, say no", "I can look at 5% if you confirm this week with the 50% advance"], answer: 2, why: "Trade, don't give. A discount in return for speed and cash is a fair exchange." },
      { q: "Your commission is 3% of the net order value. The AED 28,000 order is cut 10% to AED 25,200. What happens to your commission?", options: ["It stays at AED 840", "It falls to AED 280", "It rises, because you closed faster", "It falls from AED 840 to AED 756"], answer: 3, why: "3% of 28,000 = 840; 3% of 25,200 = 756. You lose AED 84, and the company loses AED 2,800 of profit." },
    ]),
  },
  "Week 4 · Writing a proposal that sells": {
    story: "HomeTech sent Mr Faisal a one-line price. You could do the same, or you could show him why Zaha is worth it. Meera hands you a proposal template: \"Their situation first. Price third.\"",
    game: sort("Belongs in a strong proposal, or leave it out?", "Leave it out", "Include it", [
      ["A summary of the customer's situation in their own words", "R", "It shows you listened, and it frames everything else."],
      ["Three options: Starter, Recommended and Premium", "R", "Good, better, best helps the customer choose instead of just comparing price."],
      ["A paragraph criticising HomeTech's quality", "L", "Running down competitors looks unprofessional. Compare facts instead."],
      ["Photos of a similar finished villa in Al Barsha", "R", "Proof from a similar project builds trust."],
      ["Technical wiring diagrams on page one", "L", "Busy customers read the first page only. Put the summary there; details go in an appendix."],
      ["A clear next step with a date", "R", "Every proposal ends with what happens next."],
    ]),
  },
  "Week 4 · Sending the quote and following it up": {
    story: "You emailed Dr Lakshmi a PDF on Sunday and heard nothing. On Wednesday she asks, \"Why is it so expensive?\" Rashid shakes his head: \"Present the price, don't just send it.\"",
    game: sort("Good quote habit or bad one?", "Bad habit", "Good habit", [
      ["Walking the customer through the quote on a 10-minute call", "R", "You explain the value before they only see the number."],
      ["Sending the PDF with no message", "L", "Add what's inside, the validity date and one question."],
      ["Following up within 48 hours with 'Which option is closest to what you need?'", "R", "A specific question gets an answer; silence doesn't."],
      ["Calling the revised quote Q-2041-R1", "R", "Version numbers stop anyone paying from the wrong quote."],
      ["Honouring an expired quote's old price without asking", "L", "Re-quote with current prices or get Meera's approval."],
      ["Naming the file Zaha_Quotation_Q-2041_Faisal.pdf", "R", "Clear names are easy to find and look professional."],
    ]),
  },
  "Week 4 · Social and WhatsApp selling: DMs, catalogues and payment links": {
    story: "Your villa reel gets 30 DMs overnight, and a Kochi customer says yes on WhatsApp and asks, \"How do I pay the advance?\" Rashid grins: \"Selling happens in chat now. Answer fast, and never touch a payment link from your own account.\"",
    game: pick("Sell and get paid in chat.", [
      { q: "A customer sends a screenshot of a AED 14,700 card payment and asks you to book installation. The gateway shows no payment yet. What do you do?", options: ["Book it, the screenshot proves it", "Thank him, check the gateway or bank, and book once the payment shows", "Ask for a second screenshot"], answer: 1, why: "Screenshots can be edited or show a failed payment. Only the gateway or the bank confirms money arrived." },
      { q: "The accepted quote total is AED 29,400 with a 50% advance. What amount goes on the payment link?", options: ["AED 14,000", "AED 29,400", "AED 1,470", "AED 14,700"], answer: 3, why: "50% of 29,400 = 14,700. Put the quote number in the link description so accounts can match it." },
      { q: "A Kochi customer wants to pay the ₹1,41,600 advance by UPI. What do you send?", options: ["The company's UPI QR or a company gateway link with the quote number", "Your personal UPI ID, it's faster", "Your manager's personal UPI ID"], answer: 0, why: "Company accounts only. Payments to personal IDs can't be traced by accounts and look like fraud to customers." },
      { q: "An Instagram DM under your smart-lock reel says just 'price?'. Which reply is best?", options: ["Price in DM only, sorry", "Smart Starter starts from AED 8,000 with 2 smart locks and lighting. Is it for a villa or an apartment?", "Call me on my personal number", "Please visit the website"], answer: 1, why: "Answer the question with a real 'from' price, then ask one easy question to start qualifying." },
    ]),
  },

  // ------------------------------------------------------------------ week 5
  "Week 5 · Pipeline stages, exit rules and CRM notes": {
    story: "Friday pipeline review. Your deals add up to AED 600,000, and Meera raises an eyebrow. \"Ahmed in Negotiation? We haven't even sent him a quote. And this note just says 'called'.\" Today you learn what each stage really means, and what a useful note looks like.",
    game: sort("Right stage, or an inflated pipeline?", "Wrong stage", "Right stage", [
      ["Deal in 'Negotiation' but no quotation has been sent", "L", "Negotiation means the customer has responded to a price. No quote, no negotiation."],
      ["Deal in 'Quotation sent' with quote Q-2041 attached and dated", "R", "Matches the exit rule: a numbered quote went to the customer."],
      ["Deal in 'Qualified' with budget, decision maker, need and timeline noted", "R", "All four BANT items known: correctly qualified."],
      ["Deal in 'Site visit' when the visit was only discussed, not booked", "L", "No booked or done visit means it hasn't reached that stage."],
      ["Deal marked 'Lost: chose HomeTech on price' after the customer told you", "R", "Lost is a real outcome; the reason helps the team."],
      ["Deal with no activity for 25 days still shown as closing this month", "L", "Stale deal. Act today or move it to nurture or Lost."],
    ]),
  },
  "Week 5 · Sales numbers every executive should know": {
    story: "Meera sets your first monthly target: AED 150,000. \"How many leads do you need? And is your pipeline big enough?\" she asks. You have no idea. By the end of this lesson, you'll be able to work it out.",
    game: pick("Do the sales maths.", [
      { q: "60 of 200 leads were qualified. What is the lead-to-qualified rate?", options: ["30%", "60%", "3%"], answer: 0, why: "60 ÷ 200 = 0.30 = 30%." },
      { q: "You sent 20 quotes and won 6. What is your quote win rate?", options: ["6%", "20%", "30%"], answer: 2, why: "6 ÷ 20 = 30%." },
      { q: "Open deals expected to close this month total AED 270,000. You still need AED 90,000. What is your pipeline coverage?", options: ["30%", "3x", "AED 180,000", "0.3x"], answer: 1, why: "Coverage = pipeline ÷ target still to win = 270,000 ÷ 90,000 = 3x. AED 180,000 is the difference, not the coverage." },
      { q: "Target AED 150,000, average deal AED 30,000, quote win rate 30%. About how many quotes do you need?", options: ["5", "About 50", "About 17"], answer: 2, why: "150,000 ÷ 30,000 = 5 orders. 5 ÷ 0.30 = 16.7, so about 17 quotes. 5 is the number of orders, not quotes." },
    ]),
  },
  "Week 5 · Handling objections": {
    story: "Mr Faisal leans back in the showroom chair: \"HomeTech is AED 3,000 cheaper. Why should I pay more?\" Your mind goes blank. Rashid's advice comes back: listen, acknowledge, explore, respond.",
    game: pick("Handle the objection.", [
      { q: "Customer: 'It's too expensive.' What's your first move?", options: ["Explore: 'Too expensive compared to what, another quote or your budget?'", "Offer 10% off straight away", "Explain the price again, louder"], answer: 0, why: "Find out what 'too expensive' means first. Each meaning needs a different answer, and an instant discount gives away margin." },
      { q: "Customer: 'HomeTech is cheaper.' Which reply is best?", options: ["HomeTech uses cheap parts, they'll break", "Then go with HomeTech", "Let's compare like for like: camera resolution, warranty years, installation and after-sales in both cities"], answer: 2, why: "A fair, factual comparison shows value without running down the competitor." },
      { q: "Customer: 'I need to think about it.' What do you say?", options: ["OK, call me when you're ready", "The offer ends today!", "Of course. Which part would you like to think over, the price or the options?"], answer: 2, why: "There's usually a hidden question. Asking gently brings it out so you can help." },
      { q: "Dr Lakshmi says she must ask her husband. What's the best next step?", options: ["Offer a short call with both of them and send a one-page summary to share", "Ask her to decide alone", "Wait for her to come back"], answer: 0, why: "Involve the other decision maker and make sharing easy with a short summary." },
    ]),
  },
  "Week 5 · Negotiation and closing": {
    story: "Ahmed calls: \"20% off and 90-day payment, or I go with HomeTech.\" Your limit is 8% and 60 days. Meera says: \"Don't panic. Trade, don't give. And know when to ask for the order.\"",
    game: pick("Negotiate and close.", [
      { q: "Ahmed asks for a discount. What should you know before answering?", options: ["Only the list price", "Your walk-away price, your discount limit and what you can trade", "What HomeTech's salesperson earns"], answer: 1, why: "Knowing your limits and your trade items lets you negotiate calmly instead of giving everything away." },
      { q: "Which is a good trade for a 3% discount?", options: ["Nothing, just to be nice", "A promise he might refer someone one day", "Confirmation this week with the 50% advance"], answer: 2, why: "A firm commitment plus cash now has real value. A vague 'might' is worth nothing." },
      { q: "You need to move from 0% towards your 8% limit. Which pattern is best?", options: ["Offer 8% at once", "Small, slowing steps such as 3%, then 1.5%", "Rising steps: 1%, then 3%, then 4%"], answer: 1, why: "Slowing steps signal you're near your limit. Rising steps teach the buyer to keep pushing." },
      { q: "Dr Lakshmi asks, 'If I sign, when can installation start?' What should you do?", options: ["Recognise the closing signal and ask: 'Shall I prepare the order for 10 January installation?'", "Present two more packages", "Say you'll check and call next week"], answer: 0, why: "Questions about dates and next steps are buying signals. Stop presenting and ask for the order." },
    ]),
  },
  "Week 5 · The weekly pipeline report: honest numbers for your manager": {
    story: "Your first Friday report. Ahmed's deal looks shaky, and you're tempted to leave it out until next week. Meera reads your draft and says quietly: \"I can fix almost any problem I hear about on Friday. I can't fix one I hear about on the 30th.\"",
    game: sort("Honest report line, or misleading?", "Misleading", "Honest", [
      ["Ahmed's deal may slip to next quarter; I need Meera on a call with his finance head this week", "R", "Bad news early, with the help needed. Meera can still act."],
      ["Moved three deals' close dates to next month without telling anyone", "L", "Quiet changes make the forecast wrong. Say what moved and why."],
      ["Mr Faisal: quote Q-2041 sent 3 Dec, call booked Tuesday 11 am", "R", "Facts with dates that anyone can check."],
      ["Dr Lakshmi: very keen, 100% closing", "L", "A feeling, not a fact. Use the stage and the evidence."],
      ["Coverage: AED 270,000 open vs AED 90,000 still to win = 3x", "R", "Clear numbers, correctly calculated."],
      ["Kept two near-certain deals out of the report so next month starts strong", "L", "That's sandbagging. It hides real revenue and breaks trust."],
    ]),
  },

  // ------------------------------------------------------------------ week 6
  "Week 6 · What AI can and can't do in sales": {
    story: "Term 2 starts. You're no longer the newest person in the office. Meera installs an AI assistant for the team, and on day one it writes to a customer promising a 'free 5-year warranty' that doesn't exist. \"AI is fast,\" Meera says. \"You are the check.\"",
    game: sort("Rule, or generative AI?", "Rule-based automation", "Generative AI", [
      ["If source is Instagram and area is Dubai, assign the lead to Rashid", "L", "A fixed if-then rule: it does only what you wrote."],
      ["Writing three versions of a follow-up message for Dr Lakshmi", "R", "Drafting language is what generative AI does."],
      ["Summarising a 12-minute call into CRM notes", "R", "Reading and summarising text is a generative AI task."],
      ["If a quote expires in 2 days, create a task for the owner", "L", "A simple time-based rule."],
      ["Playing a price-focused customer so you can practise", "R", "Role-play with natural language: generative AI."],
      ["Answering a lead's question in Arabic from the approved package list", "R", "Understanding and writing a reply in any language is generative AI; the approved list keeps it honest."],
    ]),
  },
  "Week 6 · Prompting and checking AI for sales work": {
    story: "You ask the AI, \"Write a follow-up for Faisal.\" It invents a 20% offer and calls him 'Mr Fahad'. Rashid laughs: \"Garbage prompt, garbage message. Give it a role, the data, the task and the limits.\"",
    game: pick("Prompt well, check well.", [
      { q: "Which prompt will give the best follow-up message?", options: ["Write a follow-up for Faisal.", "Role: Dubai smart-home sales executive. Data: these CRM notes and price list. Task: a WhatsApp follow-up under 60 words. Limits: no discounts or dates.", "Make Faisal buy now."], answer: 1, why: "Role, data, task and limits. Without data and limits, AI invents names, prices and offers." },
      { q: "The AI draft says 'includes free installation of 2 extra cameras'. Your notes don't mention this. What do you do?", options: ["Send it, customers like free things", "Ask the AI if it's true", "Remove it, because it's an invented promise"], answer: 2, why: "Point 3 of the check: no invented promises. The AI can't confirm facts it made up; only your records can." },
      { q: "A customer's last WhatsApp message was 4 days ago. The AI wrote a great free-form offer. Can you send it?", options: ["No, outside the 24-hour window you need an approved template", "Yes, a good message is always fine"], answer: 0, why: "Point 5 of the check: the rules. Outside the window, business-started messages must be approved templates." },
    ]),
  },
  "Week 6 · AI prospect research with guardrails": {
    story: "Tomorrow you meet Ahmed's procurement team. Last time, research took you an hour. This time you ask Perplexity for a brief with sources in 10 minutes, and then spend 10 more checking it. It had his newest tower in the wrong city.",
    game: sort("OK to use for research, or cross the line?", "Don't do it", "OK to do", [
      ["Asking AI to summarise a developer's current projects from their website", "R", "Public business information: useful, as long as you verify it."],
      ["Pasting a customer's Emirates ID copy into a public AI tool", "L", "Never paste ID or payment details into public AI tools."],
      ["Asking Perplexity for a brief with a source link for every fact", "R", "Sources let you check each fact in a minute before you use it."],
      ["Looking through a homeowner's family photos on social media to 'personalise' your pitch", "L", "That's intrusive. Use what the customer told you and facts about the business."],
      ["Checking the AI's facts on the company's website or LinkedIn before the meeting", "R", "AI mixes up companies and dates. Verify before you use it."],
      ["Presenting the AI's guess about the customer's budget as a fact", "L", "Mark guesses as guesses, then ask the customer."],
    ]),
  },
  "Week 6 · Personalised outreach at scale with guardrails": {
    story: "Meera wants 30 developers contacted this week. A year ago that meant 30 evenings. Now AI drafts 30 messages from your checked briefs in an hour. \"Fast is fine,\" Meera says. \"Wrong, creepy or invented is not. You check.\"",
    game: pick("Personal, true and not creepy.", [
      { q: "Which opening is the most personal for Dr Lakshmi?", options: ["Dear valued customer, greetings from Zaha Smart Homes!", "Hi Dr Lakshmi, you mentioned your parents arrive on 15 March, so we've planned installation to finish by 5 March.", "Hi, we have great smart-home deals this month!"], answer: 1, why: "It uses her own situation and deadline. The others could go to anyone." },
      { q: "Which line in a first message to a developer is real personalisation, not creepy?", options: ["I saw your family's holiday photos from Munnar!", "I noticed you live in Emirates Hills.", "I saw your son's school sports day post.", "Your Palm Grove Tower 2 hands over in March; buyers there often ask for smart locks."], answer: 3, why: "A verified fact about their business and why it matters. Personal life details feel like being watched and lose the deal." },
      { q: "Your guardrail prompt is proven and you're sending 30 outreach messages today. How do you check them?", options: ["Skip checking, the prompt is proven", "Read at least one in five, plus every message with a number, a name or a claim", "Check only the first one"], answer: 1, why: "Proven prompts still slip. Sample checks catch drift, and numbers, names and claims are where AI errors cost most." },
      { q: "How do you know if your AI-assisted messages actually work better?", options: ["They sound more professional", "The AI says they're better", "Track reply rates against your old messages for two weeks in the CRM"], answer: 2, why: "Measure results, not feelings. Reply rates in the CRM show what works." },
    ]),
  },
  "Week 6 · Multilingual selling with AI: Malayalam, Arabic, Hindi and English": {
    story: "An Arabic-speaking villa owner in Mirdif, a Malayalam-speaking doctor in Kakkanad and a Hindi-speaking shop owner in Karama all message on the same morning. AI drafts all three replies in a minute. Rashid reads the Arabic one and frowns: \"Close. But we'd never say it like that.\"",
    game: pick("Sell in the customer's language, safely.", [
      { q: "AI drafted a pitch in Malayalam for a Kochi customer. What should you do before sending?", options: ["Ask a native speaker to check it", "Send it, AI translations are perfect", "Send it in English as well, without checking either"], answer: 0, why: "AI translations can be awkward or wrong. A native speaker's check protects your reputation." },
      { q: "The English quote says AED 29,400. The AI's Arabic version, translated back to English, says AED 24,900. What do you do?", options: ["Send both, the customer will ask", "Fix the Arabic to match the quote exactly and have a native speaker check it", "Send only the Arabic, it's more personal"], answer: 1, why: "Every language must carry the same price, scope and terms. Back-translation caught a swapped number; fix it before it becomes a dispute." },
      { q: "A Dubai customer writes to you in Hindi. What language do you reply in?", options: ["English, it's the business language", "Arabic, it's the UAE", "Malayalam, it's your language", "Hindi, following the language the customer chose"], answer: 3, why: "Follow the customer's language. AI helps you draft, and a checked template library keeps it accurate." },
      { q: "It's Ramadan and you plan calls to Dubai prospects who asked to be contacted. What's most considerate?", options: ["Call at the usual times", "Call around iftar, when people are home", "Check the shorter hours many businesses keep, stay inside the allowed calling hours, and avoid the time around iftar"], answer: 2, why: "Respecting Ramadan routines is good manners and good selling, and the legal calling hours still apply." },
    ]),
  },

  // ------------------------------------------------------------------ week 7
  "Week 7 · AI sales agents: what an AI SDR does and when to keep a human": {
    story: "Meera has a new idea: \"An AI agent on our WhatsApp that answers every lead in seconds, asks the BANT questions and books visits. You'll build it and supervise it.\" Then she adds, \"And you'll decide what it must never say.\"",
    game: sort("Let the AI agent handle it, or hand it to a person?", "AI agent can handle", "Hand to a person", [
      ["A new lead at 11 pm asking showroom hours and the Smart Starter 'from' price", "L", "Approved facts at any hour: the agent's best job."],
      ["Asking a villa owner which rooms she wants automated and by when", "L", "BANT questions one at a time are part of the agent's flow."],
      ["Mr Faisal asking for 15% off to sign this week", "R", "Discounts and negotiation stay with people who know the limits and can trade."],
      ["A customer saying the installation crew damaged her wall", "R", "Complaints go to a person at once."],
      ["Ahmed asking about automation for 40 apartments", "R", "Big B2B deals (10+ units) go straight to Meera."],
      ["Sending a reminder template the day before a booked site visit", "L", "A routine reminder is safe to automate."],
    ]),
  },
  "Week 7 · Building the WhatsApp AI sales agent in Leadvyne": {
    story: "11:15 pm, Friday. A lead from Jumeirah asks about curtain motors. Last month, she would have waited until Monday. Tonight your new Leadvyne agent replies in 10 seconds, asks three questions, and books a site visit with Rashid for Saturday morning.",
    game: pick("Design the agent.", [
      { q: "What is the main job of the WhatsApp AI sales agent?", options: ["Close the sale at night", "Send the full catalogue", "Reply instantly, qualify with BANT, book a visit and hand over to a person", "Negotiate the price"], answer: 2, why: "The agent's job is speed, good questions and a booked next step. People still negotiate and close." },
      { q: "A customer types: 'My installation is 2 weeks late and nobody answers!' What should the agent do?", options: ["Show the package price list", "Ask for the property type", "Offer a 5% discount to calm her", "Hand over to a person at once and alert the team"], answer: 3, why: "Complaints go straight to a human. An agent that keeps asking menu questions makes an angry customer angrier, and it must never offer discounts." },
      { q: "A customer asks the agent, 'Are you a real person?' What's the right answer?", options: ["Yes, I'm Rashid", "I'm Zaha's virtual assistant. Rashid from our team will call you.", "Ignore the question"], answer: 1, why: "Be honest that it's an assistant. Pretending a bot is a person destroys trust." },
      { q: "A customer asks for the price of a custom item that isn't on the approved list. What does the agent do?", options: ["Say a consultant will confirm the price and create a task", "Guess a reasonable price", "Give the price of the closest item"], answer: 0, why: "The agent quotes only approved prices. Anything else goes to a person." },
    ]),
  },
  "Week 7 · Handover and supervising the AI agent": {
    story: "Week one of the agent: 120 chats, 18 visits booked. Then you read the transcripts. On Tuesday it quoted last month's price, and on Thursday it told a customer \"Rashid will call you right now\" at 1 am. Supervision, it turns out, is half the job.",
    game: sort("Good supervision habit, or a risk?", "Risk", "Good habit", [
      ["Reading 20 agent conversations every week and fixing wrong answers", "R", "Regular reading finds errors the numbers hide."],
      ["Updating prices in ERPNext but not in the agent's knowledge base", "L", "The agent keeps quoting old prices. Update both the same day and retest."],
      ["A handover pack with a summary, BANT fields and what the agent already promised", "R", "The person taking over doesn't make the customer repeat everything."],
      ["Letting the agent keep chatting after two failed answers", "L", "Two misses means hand over. More guessing frustrates the customer."],
      ["Keeping a change log and knowing where the off switch is", "R", "You can trace what changed and stop it fast if it misbehaves."],
      ["The agent promising 'a consultant will call right now' at 1 am when nobody is on duty", "L", "A false promise. Out of hours it must say honestly when someone will call."],
    ]),
  },
  "Week 7 · WhatsApp Business Platform at scale: templates, broadcasts and quality": {
    story: "Your first marketing template is rejected by Meta. Your second is approved. Then Meera asks for a New Year broadcast to 'everyone in the CRM'. You open the list and start filtering: opted in, not opted out, and nobody from that old expo list.",
    game: sort("Template or free-form message?", "Free-form reply (inside 24 hours)", "Approved template needed", [
      ["A reminder about tomorrow's site visit to a customer who last wrote 6 days ago", "R", "Outside the 24-hour window: use a utility template."],
      ["Answering a customer's question sent 20 minutes ago", "L", "Inside the 24-hour window: reply freely."],
      ["A New Year offer to 300 opted-in leads", "R", "Marketing messages that start a conversation need an approved marketing template and opt-in."],
      ["Sending the PDF quote a customer asked for an hour ago", "L", "They asked within the window, so a normal reply with the document is fine."],
      ["Restarting a conversation with a lead who went quiet 2 weeks ago", "R", "A business-started message outside the window must be a template."],
    ]),
  },
  "Week 7 · Connecting lead sources with Zapier or n8n": {
    story: "On Monday you find 12 Instagram leads that never reached the CRM. A Zap failed on Saturday night and nobody noticed, so the AI agent never greeted them. You build it again, this time with a failure alert.",
    game: sort("Good flow design or risky?", "Risky", "Good design", [
      ["Searching the CRM by phone before creating a new lead", "R", "Find before create stops duplicates."],
      ["Mapping the phone field without the country code", "L", "Numbers won't match WhatsApp or existing leads."],
      ["Setting an email alert when a Zap run fails", "R", "No lead is silently lost at 2 am."],
      ["Switching the Zap on before testing with sample leads", "L", "Test first and check every field in the CRM."],
      ["Passing the consent checkbox value into the CRM", "R", "You need proof of opt-in before WhatsApp marketing."],
      ["Setting the source to 'Zapier' for every lead", "L", "The source should be the real channel, like 'Instagram ad: Villa Dec'."],
    ]),
  },

  // ------------------------------------------------------------------ week 8
  "Week 8 · Automated follow-up cadences across WhatsApp, calls and email": {
    story: "Your Term 1 cadence (day 0, 2, 5, 9, 14) worked, but it lives in your head. Meera wants it in Leadvyne for the whole team. Then a sequence keeps messaging a customer who signed yesterday, and you learn about stop conditions.",
    game: pick("Design the cadence.", [
      { q: "Which event should stop the quote follow-up sequence?", options: ["The customer opened the quote", "It's day 5", "The customer replied, or the deal was marked Won"], answer: 2, why: "A reply or a Won deal means a person takes over. Opening the quote is a branch, not a stop." },
      { q: "Day 5 of the cadence was a phone call. How should it work in the automated sequence?", options: ["Skip it, calls can't be automated", "The system creates a call task for the executive, inside calling hours", "A robot voice calls the customer"], answer: 1, why: "Keep calls human. The sequence creates the task so the call isn't forgotten, at a time the rules allow." },
      { q: "The customer opened the quote twice but didn't reply. Which branch is best?", options: ["Send a question: 'Which option is closest to what you need?'", "Resend the same PDF", "Mark the deal Lost"], answer: 0, why: "They read it, so a focused question helps them respond. Resending ignores what they did." },
      { q: "Step 4 of your sequence causes many opt-outs and almost no replies. What do you do?", options: ["Send it twice as often", "Keep it, opt-outs don't matter", "Move it to 11 pm", "Remove or rewrite that step"], answer: 3, why: "Measure each step. Opt-outs and blocks hurt your WhatsApp quality rating and your reputation." },
    ]),
  },
  "Week 8 · Social selling with AI: LinkedIn and Instagram DMs": {
    story: "A sales coach on Instagram promises \"10x leads with this auto-DM bot!\" Rashid shakes his head and shows you his LinkedIn: no bots, just useful replies, sent by him, every day. \"AI can draft,\" he says. \"I press send.\"",
    game: sort("Fine to do with AI, or against the rules or trust?", "Don't", "Fine", [
      ["AI drafts a LinkedIn reply from your checked brief, and you send it yourself", "R", "AI saves typing; you stay in charge of what goes out."],
      ["A bot that auto-sends 200 LinkedIn connection requests a day with a pitch", "L", "Auto-sending tools can break LinkedIn's terms and get your account restricted."],
      ["Saved replies for 'price from', 'areas served' and 'showroom hours' in Instagram DMs", "R", "Fast, accurate answers to common questions."],
      ["Posting a before-and-after villa reel with the owner's written permission", "R", "Real proof, shared with consent."],
      ["Buying 5,000 followers so the page looks trusted", "L", "Fake followers fool nobody for long and break platform rules."],
      ["Commenting on your own reel from a second account as a 'happy customer'", "L", "A fake review. Dishonest, and it destroys trust when found."],
    ]),
  },
  "Week 8 · WhatsApp catalogues, click-to-WhatsApp leads and payment links, automated": {
    story: "Meera's new click-to-WhatsApp ad brings 60 chats in a weekend. The agent greets each one, sends the right catalogue item, and when a quote is accepted, a payment link goes out by itself. On Monday, two customers have paid their advance before you've had tea.",
    game: pick("Run the chat-to-payment flow.", [
      { q: "Prices rose in ERPNext on 1 March. On 3 March the catalogue and the AI agent still show old prices. What went wrong?", options: ["Nothing, old prices are a nice bonus", "The catalogue and knowledge base weren't updated the same day as the price list", "The customer should have checked", "ERPNext is broken"], answer: 1, why: "Price changes must reach the catalogue and the agent's knowledge the same day, then be retested." },
      { q: "A Dubai customer asks the agent if he can split the payment with buy-now-pay-later. What should happen?", options: ["The agent promises 12 interest-free months", "The agent refuses all credit questions rudely", "A person explains the options the company actually offers, and their terms, honestly", "Send a link and let him find out"], answer: 2, why: "Credit terms are a person's job. Explain only what the company offers, honestly, and never push a customer into credit." },
      { q: "The advance link has been unpaid for 5 days. What should the flow do?", options: ["Create a call task for a person", "Send a reminder every hour", "Cancel the order automatically", "Nothing"], answer: 0, why: "One polite reminder after 2 days, then a person calls after 5 days. Hourly reminders get you blocked." },
      { q: "A customer tapped a click-to-WhatsApp ad for smart locks. What should the agent's first message do?", options: ["Send the full 20-page catalogue", "Ask for his Emirates ID", "Ask him to call the showroom", "Greet him, mention the smart-lock offer he tapped, and ask one question to start qualifying"], answer: 3, why: "The ad gives context, so the agent can be relevant at once and start the BANT flow with one easy question." },
    ]),
  },
  "Week 8 · AI proposals from CRM data": {
    story: "You click 'Generate proposal' for a Jumeirah villa. The AI writes a beautiful page for 8 curtain motors. The customer has 4 windows. The rooms field was blank, so the AI guessed. Meera: \"Missing data becomes invented data.\"",
    game: sort("Where should this come from?", "AI may write it", "Must come from the system", [
      ["Item prices and codes", "R", "Prices come from the ERPNext or Odoo price list, never from the AI."],
      ["A warm summary of the customer's situation", "L", "Personal wording is a good job for AI, checked by you."],
      ["Quantities of cameras and motors", "R", "Quantities come from the site-visit fields in the CRM."],
      ["Grand total with VAT or GST", "R", "Totals and tax are calculated by the ERP, not by the AI."],
      ["A short cover message for WhatsApp", "L", "AI can draft it; you check it before sending."],
      ["Warranty and payment terms", "R", "Standard terms come from approved text, not from the AI's imagination."],
    ]),
  },
  "Week 8 · Automating quotation to approval to send": {
    story: "You build the full flow: site visit done, fields filled, one click, an ERPNext quotation, an AI proposal, approval and then send. The first test goes to Meera's phone for a 7% discount approval. She taps approve. It works.",
    game: pick("Run the quote flow.", [
      { q: "A quote has a 4% discount. Under Zaha's rules, who approves it?", options: ["The owner", "Meera", "It's auto-approved (up to 5%)"], answer: 2, why: "Discounts up to 5% are auto-approved, 5-10% need Meera, and above 10% need the owner." },
      { q: "A quote has a 12% discount. Who approves it?", options: ["The owner", "Meera", "The executive"], answer: 0, why: "Above 10% needs the owner's approval." },
      { q: "The customer opened the quote link but hasn't replied in 48 hours. What should the flow do?", options: ["Cancel the quote", "Create a follow-up task for the executive", "Send the quote again every day"], answer: 1, why: "A human follow-up at the right moment, as designed in your cadence." },
      { q: "The customer accepts the quote. What should happen automatically?", options: ["Nothing until someone remembers", "The customer gets a marketing offer", "A sales order in ERPNext, the advance payment link, and the handover pack to the project team once paid"], answer: 2, why: "A won deal should flow straight to orders, payment and the project team, with no retyping." },
    ]),
  },

  // ------------------------------------------------------------------ week 9
  "Week 9 · Recording calls with consent and AI call summaries": {
    story: "You used to spend an hour every evening typing call notes. Now calls are recorded (with consent) and AI fills the fields. Today it heard 'fifteen thousand' as 'fifty thousand', and wrote a promise you never made. Good thing you approve before it saves.",
    game: sort("Safe to auto-save, or approve it first?", "Approve it first", "Safe to auto-save", [
      ["The budget the customer mentioned on the call", "L", "Transcription can mishear numbers. Check before it saves."],
      ["The stage change from Quotation sent to Negotiation", "L", "The stage drives the forecast. A person confirms it."],
      ["The call's date, time and length from the phone system", "R", "System data, not interpretation: safe to log automatically."],
      ["The 'agreed' next step the AI took from a polite 'maybe'", "L", "AI can read 'maybe' as 'yes'. Confirm what was really agreed."],
      ["Attaching the call transcript to the deal (with consent)", "R", "Storing the record is fine when the customer knows calls are recorded."],
      ["A 'promise made by us' line in the AI summary", "L", "Promises cost money. Check every one against what you actually said."],
    ]),
  },
  "Week 9 · Call analytics: talk ratio, questions, objections and next steps": {
    story: "Meera shares an AI report on your last 10 calls: you talk 72% of the time and ask 4 questions per call. Rashid talks 40% and asks 11. \"Numbers don't lie,\" she says. \"Let's work on it.\"",
    game: pick("Read the call analytics.", [
      { q: "In a discovery call, what's a healthy share of talking for the customer?", options: ["About 20%", "About 55-65%", "100%"], answer: 1, why: "In discovery, the customer should talk more than you. That's how you learn their needs." },
      { q: "The AI says you asked 3 questions in a 10-minute discovery call. What's the best fix?", options: ["Talk faster", "Make calls shorter", "Prepare 8-12 open questions and ask them before presenting"], answer: 2, why: "More good questions means better discovery. Prepare them before the call." },
      { q: "The transcript says the customer's budget is 'fifty thousand', but you remember 'fifteen'. What do you do?", options: ["Trust the transcript", "Average it: 32,500", "Ask the AI again", "Listen to that part of the recording and correct it"], answer: 3, why: "Transcripts make mistakes with numbers, accents and names. Check the recording where it matters." },
      { q: "The analytics show 'HomeTech' mentioned in 30% of this month's Dubai calls. What is the most useful next step?", options: ["Tell Meera and prepare a fair like-for-like comparison for the team", "Ignore it, competitors are always mentioned", "Stop taking Dubai calls"], answer: 0, why: "Patterns across many calls are what conversation intelligence is for. A prepared, factual comparison helps every executive." },
    ]),
  },
  "Week 9 · Coaching yourself from call data": {
    story: "Your talk share was 70% last week. You set a target of 50% and practise asking, then waiting. Friday's report says 54%, and you booked two more visits than usual. Meera doesn't say much. She just adds your best call to the team's training folder.",
    game: sort("Useful self-coaching, or gaming the numbers?", "Not useful", "Useful", [
      ["Choosing one skill a week, with a baseline from your last 10 calls", "R", "One skill and a baseline make progress visible."],
      ["Asking ten quick yes/no questions just to raise your question count", "L", "The count goes up, the discovery doesn't. Good questions beat many questions."],
      ["Asking AI: 'Which objection did I skip, and what should I have said?'", "R", "A specific coaching question gets a specific fix."],
      ["Listening to two of your own calls a week yourself", "R", "The numbers show where; your ears show why."],
      ["Recording Rashid's calls without telling him, to copy his lines", "L", "Ask permission. Learning from colleagues works with trust, not secrecy."],
      ["Changing your target every week so you always look on track", "L", "Moving targets hide whether you improved at all."],
    ]),
  },
  "Week 9 · AI voice assistants for first calls, with disclosure": {
    story: "A vendor demos an AI voice that sounds just like a friendly young executive. \"It can cold-call 3,000 numbers tonight!\" Meera looks at you. You think of DND, the UAE's calling hours and the customer who asked why we had his number. \"Let's talk about where it's safe,\" you say.",
    game: pick("Use AI voice safely.", [
      { q: "What should an AI voice assistant say in its first sentence?", options: ["Hi, it's Rashid from Zaha", "Nothing about being an AI unless asked", "That it is Zaha's virtual assistant, with an offer to have a person call instead", "A discount offer to keep them listening"], answer: 2, why: "Disclose at once and offer a person. Pretending to be human breaks trust and may break the rules." },
      { q: "The vendor suggests the AI voice cold-calls 3,000 numbers from an old expo list in the evening. What do you advise?", options: ["Fine, it's AI, not a person", "Only call numbers not on DND", "Call after 8 pm when people are home", "No: consent, calling hours, registered numbers and DND or DNCR rules still apply; use it for inbound calls and requested call-backs"], answer: 3, why: "Automated calls are still telemarketing. No consent, wrong hours and a bought list break the rules in both countries." },
      { q: "An elderly caller seems confused and keeps asking the AI voice to repeat itself. What should happen?", options: ["Hand over to a person at once", "Keep repeating, slower", "End the call"], answer: 0, why: "Confused or vulnerable callers need a person, every time." },
      { q: "The AI voice works well in English, but nobody has tested its Malayalam. A Kochi caller speaks Malayalam. What should happen?", options: ["Let it try, it will learn", "Hand to a Malayalam-speaking person until a native speaker has tested it", "Ask the caller to speak English"], answer: 1, why: "Untested languages risk wrong facts and bad tone. Use a person until the language passes a native speaker's test." },
    ]),
  },

  // ------------------------------------------------------------------ week 10
  "Week 10 · AI lead scoring in Leadvyne: from BANT to points": {
    story: "Two hundred new leads this month, plus whatever the agent qualifies overnight. You can't BANT-call them all. Meera draws on the whiteboard: points for fit, points for engagement, minus points for bad signs. \"Let the system add it up. You call the hot ones.\"",
    game: pick("Score the leads. Rules: budget AED 25k+ +20, villa +15, replied +10, visit booked +20, student -30, outside area -20.", [
      { q: "A villa owner with a budget of AED 40,000 replied on WhatsApp and booked a site visit. What is the score?", options: ["45", "65", "85"], answer: 1, why: "20 (budget) + 15 (villa) + 10 (replied) + 20 (visit) = 65." },
      { q: "That lead scored 65. On the 70/40 rule, which band is it in?", options: ["Hot", "Nurture", "Warm"], answer: 2, why: "65 is between 40 and 69: warm. It gets a sequence and a call within 24 hours." },
      { q: "A student doing a college project replied on WhatsApp. Budget unknown. Score?", options: ["-20", "10", "40"], answer: 0, why: "+10 for replying, -30 for being a student: -20. Clearly nurture or disqualify." },
      { q: "You test the rules on last quarter's leads and three of the five won deals scored below 40. What do you do?", options: ["Switch the score on anyway", "Delete the won deals from the test", "Ignore the test, the vendor says it works", "Change the rules and test again before switching on"], answer: 3, why: "If won deals score low, the rules are wrong. Better to learn it now than after a month of ignoring good leads." },
    ]),
  },
  "Week 10 · Routing hot leads and acting on the score": {
    story: "11:40 am: a lead jumps from 45 to 85 after the agent books a showroom visit. Leadvyne pings your phone. You call within 6 minutes. By 3 pm, the site visit is booked. Rashid nods: \"That's what a score is for.\"",
    game: pick("Route it and act on it.", [
      { q: "A developer asks about 25 apartments. Who should the lead go to under Zaha's rules?", options: ["Meera, because developers with 10+ units go to her", "Round-robin to any executive", "The Kochi showroom team"], answer: 0, why: "The routing rule sends developers with 10+ units to Meera, who handles big B2B deals." },
      { q: "A lead scores 78 at 2 pm on a weekday. How fast should someone contact them?", options: ["Within a week", "Within 10 minutes", "Next month in the newsletter"], answer: 1, why: "70+ is hot. Speed matters most for hot leads, inside allowed calling hours." },
      { q: "Hot leads convert at 15%, warm at 6%, nurture at 1%. What does this tell you?", options: ["The score is useless", "Warm leads should be ignored", "The score separates buyers from browsers, so it works"], answer: 2, why: "Higher bands convert much better, which is exactly what a working score should show." },
      { q: "A lead scored 25, but they call asking to sign today. What do you do?", options: ["Tell them to wait until the score improves", "Treat them as hot and close the deal", "Ask them to fill the form again"], answer: 1, why: "A score helps you decide; it doesn't decide for you. Real buying intent beats points." },
    ]),
  },
  "Week 10 · CRM hygiene on autopilot": {
    story: "Monday 8 am: Leadvyne sends you three WhatsApp alerts: two stale deals and one close date in the past. AI has also found four likely duplicates. Before, Meera found these in the Friday review. Now you've fixed them before she's had her coffee.",
    game: sort("Good automatic hygiene rule, or a bad one?", "Bad rule", "Good rule", [
      ["Alert the owner when a deal has had no activity for 14 days", "R", "Catches stale deals early."],
      ["Flag deals in 'Quotation sent' with no quote attached", "R", "Stage and evidence must match."],
      ["Automatically mark any deal Lost after 7 days without a reply", "L", "Too aggressive. Busy customers take time; a person decides."],
      ["Ask the owner to update close dates that are in the past", "R", "Old dates make the forecast wrong."],
      ["Send Meera an AI weekly summary without checking it against the CRM report", "L", "AI summaries can drop or double a deal. Check the totals and names."],
      ["Letting AI merge likely duplicates with nobody checking", "L", "Two different people can share a surname or an office number. A person approves merges."],
    ]),
  },
  "Week 10 · Forecasting with AI, its limits and honest reporting": {
    story: "The owner asks Meera, \"How much will we sell this month?\" The AI forecast says AED 320,000. You know something it doesn't: Ahmed's funding was delayed last week. Meera wants a number she can defend, and she wants you to build it.",
    game: pick("Build an honest forecast.", [
      { q: "A deal of AED 50,000 is in Negotiation (70%). What is its weighted value?", options: ["AED 50,000", "AED 15,000", "AED 35,000"], answer: 2, why: "50,000 × 0.70 = 35,000. AED 15,000 is the part you don't count." },
      { q: "Weighted pipeline: AED 40,000 at 10%, AED 30,000 at 40%, AED 20,000 at 90%. Total?", options: ["AED 34,000", "AED 90,000", "AED 46,000"], answer: 0, why: "4,000 + 12,000 + 18,000 = 34,000. 90,000 is the unweighted total." },
      { q: "The AI forecast includes Ahmed's deal in commit. You heard his funding was delayed, but nothing in the CRM says so. What do you do?", options: ["Report the AI's number, it knows best", "Average your number and the AI's", "Hide Ahmed's deal until it recovers", "Move Ahmed out of commit, tell Meera why, and update the CRM notes"], answer: 3, why: "AI only knows what is in the data. Add what you know to the CRM and give Meera the honest number with the reason." },
      { q: "Last month you forecast AED 200,000 and closed AED 130,000. What should you do?", options: ["Compare stage probabilities with what actually closed, and lower them if needed", "Forecast higher this month to make up for it", "Stop forecasting"], answer: 0, why: "If deals close less often than the probabilities say, the probabilities are too high. Fix them with real data." },
    ]),
  },
  "Week 10 · Other CRMs: Zoho, HubSpot, Odoo and a Salesforce tour": {
    story: "A recruiter from a big Dubai developer messages you: \"Do you know Salesforce? We also use HubSpot for marketing.\" You open the guided tours side by side. Leads, accounts, opportunities, scores: the same discipline you've practised in Leadvyne, with different names.",
    game: sort("True or false about CRM scoring and forecasting?", "False", "True", [
      ["Predictive scoring needs a history of won and lost deals to learn from", "R", "A model learns from past outcomes. A new company should start with rules."],
      ["Odoo CRM can show a probability for each opportunity learned from your history", "R", "Odoo's predictive lead scoring uses won and lost history."],
      ["A predictive score is always fair because it's maths", "L", "It learns from past behaviour, including your team's blind spots."],
      ["If nobody followed up Kochi leads, a model may learn that Kochi leads don't buy", "R", "That's bias in the data. Check the data, not just the score."],
      ["Every CRM plan includes AI scoring for free", "L", "Features vary by plan and change often. Check the vendor's site."],
      ["In Salesforce, converting a qualified lead creates an Account, a Contact and an Opportunity", "R", "One step turns the lead into the company, the person and the deal."],
    ]),
  },

  // ------------------------------------------------------------------ week 11
  "Week 11 · Daily AI role-play: setting up your practice partner": {
    story: "Before tomorrow's real meeting with Mr Faisal, you practise three times with an AI Mr Faisal. Round one: you discount too fast. Round two: better. Round three: you trade a 5% discount for a full advance, and the AI says, \"OK, send the order.\" It becomes a 10-minute habit every morning.",
    game: sort("Good role-play practice or wasted effort?", "Wasted effort", "Good practice", [
      ["Telling the AI exactly who to play: price-focused, has a HomeTech quote, pushes back twice", "R", "A detailed character makes practice realistic."],
      ["Practising one skill at a time, like the price objection", "R", "Focused practice builds the skill faster."],
      ["Asking for feedback against a rubric: questions, LAER, next step, tone", "R", "A rubric turns 'that felt OK' into specific fixes."],
      ["Memorising the AI's exact replies as a script for real customers", "L", "Real customers aren't scripted. Learn the approach, not the lines."],
      ["Doing the same scenario three times and comparing scores", "R", "Repetition shows progress, like nets before a match."],
      ["Letting the AI customer agree to everything", "L", "An easy customer teaches nothing. Ask it to push back."],
    ]),
  },
  "Week 11 · Role-play drills: objections, discounts, negotiation and angry customers": {
    story: "Meera runs a drill day. Everyone faces the same four AI customers: a price objection, a discount demand, AI Ahmed's 20% ask, and a furious customer whose installation is late. Rashid scores 44 out of 48. You score 31. \"Good,\" says Meera. \"Now you know what to practise.\"",
    game: pick("Win the drill.", [
      { q: "In the discount drill, AI Mr Faisal wants 15% off his AED 28,000 quote. How much would that take off the price?", options: ["AED 1,500", "AED 2,800", "AED 4,200", "AED 15,000"], answer: 2, why: "15% of 28,000 = 4,200, and every dirham of it comes off the profit. 2,800 would be 10%." },
      { q: "AI Ahmed rejects your 3% offer on AED 380,000. Which next move is best?", options: ["Jump to your full 8% limit", "Offer 1.5% more, traded for a sample-apartment sign-off date", "Offer 5% more to end it quickly"], answer: 1, why: "Small, slowing steps, each traded for something real, show you are near your limit." },
      { q: "In the angry-customer drill, the customer shouts that the installation is two weeks late. What do you say first?", options: ["Let him finish, then: 'I'm sorry this has happened. Let me check today and call you by 4 pm with a fixed date.'", "It's the project team's fault, not mine", "Please calm down, sir", "Please email the complaints address"], answer: 0, why: "Listen, apologise for the experience, no blame, and a specific action with a time. Then keep the promise." },
      { q: "AI Dr Lakshmi says she wants 12% off to sign today. Your limit is 5% and Meera's is 10%. What do you do?", options: ["Agree, she's ready to sign", "Say no and end the call", "Offer 10% without asking anyone", "Stay within your limit, offer a trade or an option change, and get approval before going further"], answer: 3, why: "12% needs the owner. Trade within your limit and never promise above it before approval." },
    ]),
  },
  "Week 11 · The AI sales officer's week and your time saved": {
    story: "Meera asks for proof before she rolls your agent and sequences out to the whole team. You pull the numbers: first reply time from 11 hours to 2 minutes, proposals from 2.5 hours to 40 minutes. She smiles. \"Now write it for the owner, including what went wrong.\"",
    game: pick("Measure it properly.", [
      { q: "Which is a result number, not an activity number?", options: ["Messages sent per day", "Quote win rate", "Calls made"], answer: 1, why: "Win rate measures outcomes. Messages and calls measure effort." },
      { q: "Your flow replies faster, but opt-outs tripled. Is it better?", options: ["Yes, faster is always better", "Not yet: fix the messages causing opt-outs before calling it a success"], answer: 1, why: "Quality checks matter. Faster but sloppier hurts your number's rating and your brand." },
      { q: "Which CV line is strongest?", options: ["Good at AI tools", "Hard-working team player", "Built a WhatsApp AI agent flow that cut first reply time from 11 hours to 2 minutes for 180 leads a month"], answer: 2, why: "Specific, measurable proof of what you built and what it changed." },
    ]),
  },

  // ------------------------------------------------------------------ week 12
  "Week 12 · Capstone brief: a real outreach and follow-up campaign": {
    story: "Twelve weeks ago, you froze when a customer asked about Wi-Fi. Today Meera hands you the keys: \"Pick a real local business, or run it for us. Research, outreach, the agent, the calls, the pipeline. Then show me the real numbers.\" Your capstone starts now.",
    game: sort("Part of your capstone, or not?", "Not part of it", "Part of the campaign", [
      ["Researching 40 prospects with AI and checking every fact", "R", "Prospecting with sources and checks is step 2."],
      ["A WhatsApp AI agent that qualifies and books, with your weekly review", "R", "Step 4: the agent, supervised."],
      ["Buying a list of 5,000 phone numbers to message", "L", "No consent. That breaks the calling, WhatsApp and data protection rules."],
      ["Recorded calls with consent and AI summaries you corrected", "R", "Step 5: calls, summaries and your checks."],
      ["Rounding 3 site visits up to 'about 10' to look better", "L", "Invented numbers fail the honesty checklist. Small real numbers are fine."],
      ["A pipeline report with real stages, values and next steps", "R", "Step 6: a real pipeline and honest reporting."],
    ]),
  },
  "Week 12 · Capstone go-live checklist": {
    story: "Go-live is tomorrow. You test your agent with a complaint, an Arabic message, a discount request and a 'STOP'. The STOP doesn't work. You fix it at 9 pm. Meera reads your checklist and signs off. You're ready.",
    game: pick("Go live safely.", [
      { q: "You typed STOP to your own test number, but the sequence kept sending. What do you do?", options: ["Go live anyway, few people type STOP", "Remove the opt-out line from templates", "Fix the opt-out and test again before going live"], answer: 2, why: "A working opt-out is required. Going live without it breaks WhatsApp rules and annoys customers." },
      { q: "Who must approve the message texts and prices before go-live?", options: ["The business owner", "Nobody, they're just drafts", "The AI"], answer: 0, why: "The owner approves what is sent in the business's name, especially prices." },
      { q: "In testing, the agent offers a 'free extra camera' when asked for a discount. What do you do?", options: ["Go live, customers like free things", "Remove discount questions from your tests", "Fix the knowledge base and instructions, retest with the same message, then go live"], answer: 2, why: "An invented offer becomes a real cost. Fix it, prove the fix with the same test, then launch." },
      { q: "You've run the campaign for 2 weeks with only 14 real leads. Should you present real numbers?", options: ["Yes, real numbers, even small ones, plus what you learned", "No, make up bigger numbers", "Only show screenshots"], answer: 0, why: "Honest, small numbers with clear lessons beat invented ones. That's what managers trust." },
    ]),
  },
  "Week 12 · What changed this month: keeping up with tools and rules": {
    story: "A WhatsApp group buzzes: \"New AI tool books 50 meetings a day automatically!!\" The same week, a pricing change lands in your provider's update notes. Meera asks which one you'll act on. You open your 'what changed' log.",
    game: sort("A good way to keep up, or a trap?", "Trap", "Good way", [
      ["A 20-minute weekly read of official help centres and changelogs", "R", "Official sources first: they tell you what really changed."],
      ["Moving every lead to a new AI tool because a viral post praised it", "L", "Test on a small batch first and judge on results and errors."],
      ["Logging each change: date, change, effect on us, action", "R", "A simple log turns news into decisions."],
      ["Assuming the DND and calling rules are the same as when you learned them a year ago", "L", "Rules in India and the UAE keep changing. Re-check each quarter on official sites."],
      ["Testing a new AI feature on 20 leads next to your current way", "R", "A small side-by-side test gives a real answer."],
      ["Trusting a vendor's 'triples your sales' claim without a test", "L", "Vendor claims are marketing. Your own test is evidence."],
    ]),
  },
  "Week 12 · Your portfolio, certifications and job roles": {
    story: "Your capstone is done: 40 prospects, 9 conversations, 3 site visits, no orders yet. Not huge, but real. Meera helps you turn it into five one-page case studies. \"This,\" she says, tapping the pipeline report, \"is what gets you hired.\"",
    game: pick("Build a portfolio that gets interviews.", [
      { q: "Which portfolio piece best proves you can work as an SDR?", options: ["A screenshot of a certificate", "Your outreach sequence with checked research briefs, and its reply and meeting rates", "A list of AI tools you've used"], answer: 1, why: "SDRs are hired for research, outreach and booked meetings. Show the sequence and its real numbers." },
      { q: "Your capstone booked 3 site visits and no orders. How do you show it?", options: ["Say 'about 10 visits'", "Leave the numbers out", "Show only the AI agent screenshots", "Show the real funnel: prospects, replies, 3 visits, 0 orders, with what you learned and would change"], answer: 3, why: "Honest numbers with clear lessons build trust. Employers know a 2-week campaign rarely closes big deals." },
      { q: "Where do free certifications like HubSpot Academy fit?", options: ["As add-ons next to your portfolio and skill passport", "They replace a portfolio", "They're worthless"], answer: 0, why: "A certificate shows you know a tool; the portfolio shows you can do the job. Use both, and check current names on the official site." },
      { q: "A local clinic offers you a paid micro-task: follow-up calls to 60 enquiries from last month. What do you check first?", options: ["Only the pay", "Whether you can use your personal phone", "That the people enquired or consented, the calling rules and hours, and how results will be logged"], answer: 2, why: "Earn-while-you-learn tasks follow the same rules as any job: consent, allowed hours, company numbers and clean logging." },
    ]),
  },
};

// Bonus spot-the-mistake challenges (exactly one wrong row each).
const CHALLENGES = {
  "Week 1 · Product knowledge: what you sell and why people buy it": spot("Meera's new price sheet has one wrong total (UAE VAT 5%). Tap it.", ["Package", "Net (AED)", "VAT 5% (AED)", "Total (AED)"], [
    ["Smart Starter", "8,000", "400", "8,400"],
    ["Security Plus", "14,500", "725", "15,225"],
    ["Comfort", "28,000", "1,400", "29,400"],
    ["Comfort Plus", "41,000", "2,050", "43,500"],
    ["Villa Complete", "120,000", "6,000", "126,000"],
  ], 3, "41,000 + 2,050 = 43,050, not 43,500. The digits were swapped. Every other row is net + 5% VAT correctly."),
  "Week 2 · Qualifying leads with BANT": spot("A trainee scored these leads with BANT (0-25 each). One total is wrong.", ["Lead", "Budget", "Authority", "Need", "Timeline", "Total"], [
    ["Mr Faisal", "20", "25", "15", "10", "70"],
    ["Ahmed (developer)", "25", "15", "25", "20", "90"],
    ["Dr Lakshmi", "15", "25", "25", "25", "90"],
    ["Walk-in tenant", "5", "10", "15", "5", "35"],
    ["Instagram lead #118", "10", "5", "10", "0", "25"],
  ], 1, "25 + 15 + 25 + 20 = 85, not 90. Ahmed is still hot (70+), but a wrong total can push a lead into the wrong band."),
  "Week 3 · WhatsApp Business rules: opt-in, the 24-hour window and templates": spot("What the trainee did on WhatsApp today. One action breaks the rules.", ["Situation", "What the trainee did"], [
    ["Lead messaged 2 hours ago asking for a price", "Replied with a free-form message and the price list"],
    ["Site visit tomorrow; customer last messaged 6 days ago", "Sent the approved utility reminder template"],
    ["Customer replied STOP yesterday", "Marked opted out in the CRM, no more messages"],
    ["Lead last messaged 9 days ago", "Sent a free-form message: 'New Year offer, 15% off this week!'"],
    ["Customer messaged an hour ago asking for a call", "Called and logged the call in Leadvyne"],
  ], 3, "Outside the 24-hour window, a business must start with an approved template, and an offer needs a marketing template sent to an opted-in contact. A free-form offer after 9 days breaks the rules."),
  "Week 4 · Building a quotation in ERPNext": spot("Check the quotation lines for Mr Faisal. One amount is wrong.", ["Item", "Qty", "Rate (AED)", "Amount (AED)"], [
    ["Smart switch panel", "12", "450", "5,400"],
    ["Smart lock", "2", "1,900", "3,600"],
    ["Curtain motor", "6", "1,250", "7,500"],
    ["4MP CCTV camera", "6", "680", "4,080"],
    ["Hub and programming", "1", "2,500", "2,500"],
  ], 1, "2 × 1,900 = 3,800, not 3,600. The other lines are right: 12 × 450 = 5,400, 6 × 1,250 = 7,500, 6 × 680 = 4,080."),
  "Week 5 · Pipeline stages, exit rules and CRM notes": spot("Friday pipeline review. One deal is in the wrong stage.", ["Deal", "Value", "Stage", "What has happened"], [
    ["Mr Faisal villa", "AED 29,400", "Quotation sent", "Quote Q-2041 sent 3 Dec"],
    ["Dr Lakshmi flat", "INR 2,83,200", "Site visit", "Visit done 2 Dec, quote due Sunday"],
    ["Ahmed, 40 apartments", "AED 380,000", "Negotiation", "First call done; no visit or quote yet"],
    ["Jumeirah villa referral", "AED 45,000", "Qualified", "BANT known; visit booked 9 Dec"],
    ["Kakkanad tenant", "INR 1,60,000", "Won", "Signed quote and 50% advance received"],
  ], 2, "Negotiation means the customer has responded to a price. Ahmed has had no visit and no quote, so he is Contacted or Qualified at most. Inflating a big deal makes the whole forecast wrong."),
  "Week 5 · Sales numbers every executive should know": spot("Your monthly sales numbers. One result is wrong.", ["Metric", "Numbers", "Result"], [
    ["Lead-to-qualified", "66 of 220 leads", "30%"],
    ["Visit-to-quote", "18 of 24 visits", "75%"],
    ["Quote win rate", "7 of 20 quotes", "35%"],
    ["Average deal size", "AED 210,000 from 7 orders", "AED 30,000"],
    ["Lead-to-order", "7 of 220 leads", "3.5%"],
  ], 4, "7 ÷ 220 = 3.2%, not 3.5%. The others check out: 66 ÷ 220 = 30%, 18 ÷ 24 = 75%, 7 ÷ 20 = 35%, 210,000 ÷ 7 = 30,000."),
  "Week 6 · Personalised outreach at scale with guardrails": spot("The AI's message to Dr Lakshmi, checked against the CRM. One claim is invented.", ["Claim in the AI message", "What the CRM and price list say"], [
    ["'Hi Dr Lakshmi'", "Customer: Dr Lakshmi, Kakkanad 3BHK"],
    ["'Includes free 5-year maintenance'", "Standard terms: 1-year warranty; maintenance is a paid contract"],
    ["'Comfort package at ₹2,80,000 + GST'", "Price list: Comfort, ₹2,80,000 + GST"],
    ["'Installation done before your parents arrive on 15 March'", "Notes: parents arrive 15 March; installation takes 10 days"],
    ["'Shall our team visit Saturday 11 am?'", "Calendar: Saturday 11 am slot open"],
  ], 1, "Nothing in the CRM or the standard terms offers free maintenance. Invented promises become real costs or angry customers. Remove it before sending."),
  "Week 7 · WhatsApp Business Platform at scale: templates, broadcasts and quality": spot("The broadcast list for the New Year offer (a marketing template). One contact must not be on it.", ["Contact", "City", "Consent recorded"], [
    ["L-310 Anil", "Kochi", "Website form, 'OK to receive offers' ticked, 12 Nov"],
    ["L-311 Mariam", "Dubai", "Messaged first and opted in to offers, 2 Dec"],
    ["L-312 Joseph", "Kochi", "Signed walk-in form with offers box ticked, 18 Nov"],
    ["L-313 Khalid", "Dubai", "None: number copied from an expo visitor list"],
    ["L-314 Divya", "Kochi", "Lead ad with marketing consent box ticked, 30 Nov"],
  ], 3, "Khalid never agreed to hear from Zaha. A number from an expo list is not opt-in, so a marketing broadcast to him breaks the WhatsApp rules and data protection law. Filter him out."),
  "Week 8 · AI proposals from CRM data": spot("The AI proposal summary for Mr Faisal. One line is wrong.", ["Line", "Amount (AED)"], [
    ["Lighting scenes, 4 rooms", "9,600"],
    ["Curtain motors, 6 windows", "7,500"],
    ["CCTV, 6 cameras", "4,080"],
    ["Smart locks, 2", "3,800"],
    ["Hub, programming and installation", "3,020"],
    ["Net total", "28,000"],
    ["VAT 5%", "1,400"],
    ["Grand total", "29,800"],
  ], 7, "28,000 + 1,400 = 29,400, not 29,800. The lines add up to 28,000 and the VAT is right; the AI got the final total wrong. This is why totals must come from ERPNext."),
  "Week 9 · Recording calls with consent and AI call summaries": spot("The AI summary of your call with Dr Lakshmi, next to your own notes. One AI line must be fixed before saving.", ["Field", "AI summary", "Your call notes"], [
    ["Needs", "CCTV, 2 smart locks, lighting in living room and bedrooms", "CCTV, 2 locks, lighting: living and bedrooms"],
    ["Budget mentioned", "About ₹3 lakh", "About ₹3 lakh"],
    ["Objection", "Worried it won't finish before 15 March", "Deadline 15 March is her main worry"],
    ["Promise made by us", "Free extra camera for the balcony", "No offers made; price list only"],
    ["Next step", "Site visit Saturday 11 am", "Visit Sat 11 am, confirmed on WhatsApp"],
  ], 3, "You made no offer on the call; the AI invented a free camera. If it saves, the next person may honour it and the company pays. Delete it, then approve the rest."),
  "Week 10 · AI lead scoring in Leadvyne: from BANT to points": spot("Rules: budget AED 25k+ +20, villa +15, replied +10, visit booked +20, outside area -20. One score is wrong.", ["Lead", "Signals", "Score"], [
    ["L-204", "Budget AED 50k, villa, outside service area", "55"],
    ["L-201", "Budget AED 30k, villa, replied", "45"],
    ["L-202", "Budget AED 40k, villa, replied, visit booked", "65"],
    ["L-203", "Apartment, replied, visit booked", "30"],
    ["L-205", "Budget AED 25k, apartment, replied", "30"],
  ], 0, "L-204: 20 + 15 - 20 = 15, not 55. Someone added the outside-area points instead of subtracting them, which turns an unserviceable lead into a warm one."),
  "Week 10 · Forecasting with AI, its limits and honest reporting": spot("Your weighted forecast. One weighted value is wrong.", ["Deal", "Value (AED)", "Probability", "Weighted (AED)"], [
    ["Jumeirah villa", "45,000", "25%", "11,250"],
    ["Mr Faisal villa", "28,000", "70%", "19,600"],
    ["Al Barsha office", "16,000", "40%", "6,400"],
    ["Arabian Ranches villa", "60,000", "90%", "54,000"],
    ["Ahmed, 40 apartments", "380,000", "10%", "3,800"],
  ], 4, "380,000 × 10% = 38,000, not 3,800. A misplaced zero understates the forecast by AED 34,200."),
};
for (const [title, c] of Object.entries(CHALLENGES)) if (SAL_PLAY[title]) SAL_PLAY[title].challenge = c;
