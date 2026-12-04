// Story and game for every lesson of AI Sales Officer, shown as swipeable story cards on the student portal.
// The running story: you join Zaha Smart Homes (Dubai and Kochi) as a new sales executive, working for Meera Nair,
// the sales manager, next to Rashid, the senior consultant. By the capstone you run your own automated follow-up flow.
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
    story: "Welcome to Zaha Smart Homes! Meera Nair, the sales manager, shows you round the Kochi showroom: smart lights, curtains that open on a timer, a door that unlocks from a phone. \"You start as our new sales executive,\" she says. \"By the end, I want you running your own automated follow-up.\"",
    game: sort("Myth or true? Swipe each one.", "Myth", "True", [
      ["AI will do the selling, so I can skip learning how to sell", "L", "AI drafts and reminds, but customers buy from people they trust. You learn the job by hand first."],
      ["Each task is done by hand first, then with AI, then automated", "R", "That is how every Term 2 week works, mapped to a Term 1 task."],
      ["The AI labs give you AI customers who push back on price", "R", "Mr Faisal, Dr Lakshmi and Ahmed behave like real customers: busy, price-focused, slow to reply."],
      ["You can paste real customers' phone numbers into the labs to practise", "L", "Never. The lab company has 200 sample leads for practice."],
      ["The capstone is a follow-up flow that runs on real leads", "R", "Week 12: capture, score, reply, follow up and propose, running for at least 10 days."],
    ]),
  },
  "Intro · Job opportunities after this course": {
    story: "At tea break, Rashid tells you he started as a tele-caller in Kozhikode, moved to Dubai, and now handles the big villa deals. \"Sales is a ladder,\" he says. \"Know which step you're on.\"",
    game: pick("Which role fits? Pick the best answer.", [
      { q: "You enjoy phone and WhatsApp conversations, booking appointments, and you are new to sales. Which role is the best first step?", options: ["Key Account Executive for developers", "Sales Manager", "Inside Sales / Tele-sales Executive"], answer: 2, why: "Inside sales hires freshers and builds the core skills: first contact, qualifying and follow-up. Key accounts and management come after a few years of results." },
      { q: "You like building lead scores, WhatsApp sequences and Zapier flows more than meeting customers. Which role grows from that?", options: ["Sales Automation / CRM Automation Executive", "Showroom Sales Executive", "Business Development Executive"], answer: 0, why: "CRM automation roles set up scoring, sequences and integrations for sales teams. It is a newer role, and Term 2 trains you for it." },
      { q: "A UAE job offer says 'AED 4,000 basic plus commission'. What should you ask before accepting?", options: ["Nothing, commission is always generous", "Only the joining date", "How commission is calculated, any targets, and when it is paid"], answer: 2, why: "In sales, commission can be a big part of pay. Ask the formula, the target and the payout timing so you know the real income." },
    ]),
  },
  "Intro · How much time AI and automation save": {
    story: "Monday, 9 am. Meera shows you the inbox: 40 new leads from the weekend, most of them still unanswered. \"Rashid spends every evening typing CRM notes,\" she sighs. \"Let's find out what we can hand to AI.\"",
    game: sort("Big AI time-saver, or still needs a person?", "AI saves big time", "Needs a person", [
      ["Sending the first reply to a lead who messaged at 11 pm", "L", "A chatbot answers in seconds and collects the basics; a person calls in the morning."],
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
      { q: "The customer signs. What does the project team need from you at handover?", options: ["Signed quotation, scope, measurements, site contact and promised dates", "Just the customer's phone number", "Nothing, they'll call the customer"], answer: 0, why: "A complete handover stops broken promises. If the team doesn't know what you promised, the customer ends up unhappy." },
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
      { q: "A son researches online, his mother will live in the flat, and his father signs the cheque. Who is the decision maker?", options: ["The son", "The mother", "The father"], answer: 2, why: "The son is the influencer, the mother is the user, and the father, who signs and pays, decides. You need all three on board." },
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
      { q: "A lead scores Budget 10, Authority 10, Need 15, Timeline 0 (total 35). On the 70/40 rule, what do you do?", options: ["Book a site visit today", "Call every day this week", "Put them on the nurture list"], answer: 2, why: "35 is below 40: nurture. No timeline and a small budget mean your daily calls go to hotter leads first." },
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

  // ------------------------------------------------------------------ week 3
  "Week 3 · Sales calls that move the deal forward": {
    story: "You made 20 calls yesterday and moved zero deals. Meera listens to one: friendly chat, no goal, no next step. \"Before you dial, write one line: what must happen by the end of this call?\"",
    game: pick("Pick the best call move.", [
      { q: "You're calling Mr Faisal two days after his site visit. Which call goal is best?", options: ["Agree the date to walk him through the quotation", "Have a nice chat", "Tell him about every product"], answer: 0, why: "One clear goal tied to the next stage. A chat with no goal feels nice but moves nothing." },
      { q: "The call is going well. What should you do in the last 30 seconds?", options: ["Summarise and confirm the next step with a date", "Say 'I'll be in touch' and hang up", "Ask about his weekend"], answer: 0, why: "A summary plus a dated next step turns a good call into progress." },
      { q: "When should you log the call in the CRM?", options: ["Friday evening", "Only if the customer buys", "Within 5 minutes, with the outcome, stage and next step"], answer: 2, why: "Details fade fast. Logging at once keeps the record accurate and creates the next task." },
      { q: "A customer said last week, 'Please don't call me, only WhatsApp.' Your manager wants a call today. What do you do?", options: ["Call anyway, it's important", "Send a WhatsApp message and note the preference in the CRM"], answer: 1, why: "Respecting contact preferences keeps trust and follows calling rules. Ask your question on WhatsApp instead." },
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
  "Week 3 · Writing follow-up messages that get replies": {
    story: "You sent Mr Faisal 'Hi, just checking in on the quote' three times. No reply. Rashid reads it and laughs kindly. \"Would you reply to that? Give him a reason to answer.\"",
    game: pick("Which message gets the reply?", [
      { q: "Dr Lakshmi has had your quotation for 3 days. Which follow-up is best?", options: ["Hi, just checking in.", "Hi Dr Lakshmi, if we confirm by Friday, installation finishes by 5 March, before your parents arrive. Shall I block the dates?", "Dear valued customer, kindly revert at the earliest."], answer: 1, why: "Personal, uses her deadline, and ends with an easy yes/no question. The others give no reason to reply." },
      { q: "How long should a WhatsApp follow-up usually be?", options: ["2-4 lines with one question", "A full page with every detail"], answer: 0, why: "On a phone screen, short messages get read. One idea, one question." },
      { q: "Mr Faisal is comparing you with HomeTech. Which message adds value instead of just chasing?", options: ["Any update?", "Please confirm today, offer ends soon!!!", "Photos of a finished Al Barsha villa like yours, plus a 2-line comparison of warranty and service"], answer: 2, why: "Proof from a similar project and a clear comparison help him decide. Chasing and pressure don't." },
      { q: "When is a voice note a good idea?", options: ["Always, it's more personal", "For the first message to a new lead", "When the customer uses voice notes first"], answer: 2, why: "Match the customer's style. Many people won't play voice notes from strangers." },
    ]),
  },
  "Week 3 · Follow-up cadence and logging every touch": {
    story: "Meera pulls a report: 48 open quotes, and 30 of them had exactly one follow-up. \"Most customers need several touches,\" she says. \"Let's plan them, not remember them.\"",
    game: sort("Good cadence habit or bad one?", "Bad habit", "Good habit", [
      ["Following up once and waiting for the customer to call back", "L", "Most deals need several touches; one is usually not enough."],
      ["Planning calls and messages for day 0, 2, 5, 9 and 14 after the quote", "R", "A planned cadence means nobody is forgotten."],
      ["Calling the same customer five times in one afternoon", "L", "That's pressure, not follow-up. Space it out."],
      ["Marking a deal Lost with the reason 'bought from HomeTech'", "R", "Lost reasons show Meera patterns in price, product and speed."],
      ["Starting each day with the follow-ups due today in Leadvyne", "R", "Due tasks first means no promise slips."],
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
      { q: "Which line prevents a fight later about extra work?", options: ["Excludes false-ceiling work and civil changes", "Thank you for your business", "Prices in AED"], answer: 0, why: "Clear scope and exclusions tell the customer exactly what is and isn't included." },
    ]),
  },
  "Week 4 · Pricing, discounts and margin": {
    story: "You almost gave Mr Faisal 10% off \"to close it quickly\". Meera opens a calculator. \"Price 28,000, cost 19,600. Watch what your 10% does to our profit.\" The answer surprises you.",
    game: pick("Discounts and margin: pick the right answer.", [
      { q: "Price AED 28,000, cost AED 19,600. What is the margin %?", options: ["70%", "30%", "43%"], answer: 1, why: "Margin = (28,000 - 19,600) / 28,000 = 8,400 / 28,000 = 30%. 43% is the markup on cost, a different measure." },
      { q: "After a 10% discount the price is AED 25,200 and the cost is still AED 19,600. What happens to the profit?", options: ["It falls from AED 8,400 to AED 5,600, a third less", "It falls by 10%", "It stays the same"], answer: 0, why: "Profit drops by the full 2,800 discount: from 8,400 to 5,600, which is 33% less profit, and the margin falls from 30% to 22.2%." },
      { q: "Mr Faisal asks for 5% off. What's the best response?", options: ["Yes, of course", "Never discount, say no", "I can look at 5% if you confirm this week with the 50% advance"], answer: 2, why: "Trade, don't give. A discount in return for speed and cash is a fair exchange." },
      { q: "Your discount limit is 5% and the customer wants 8%. What do you do?", options: ["Write 8% on the quote and ask Meera later", "Give 8% verbally only", "Ask Meera for approval before promising anything"], answer: 2, why: "Never promise above your limit. Once a customer sees a price, you can't take it back." },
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

  // ------------------------------------------------------------------ week 5
  "Week 5 · Pipeline stages and exit criteria": {
    story: "Friday pipeline review. Your deals add up to AED 600,000, and Meera raises an eyebrow. \"Ahmed in Negotiation? We haven't even sent him a quote.\" Today you learn what each stage really means.",
    game: sort("Right stage, or an inflated pipeline?", "Wrong stage", "Right stage", [
      ["Deal in 'Negotiation' but no quotation has been sent", "L", "Negotiation means the customer has responded to a price. No quote, no negotiation."],
      ["Deal in 'Quotation sent' with quote Q-2041 attached and dated", "R", "Matches the exit rule: a numbered quote went to the customer."],
      ["Deal in 'Qualified' with budget, decision maker, need and timeline noted", "R", "All four BANT items known: correctly qualified."],
      ["Deal in 'Site visit' when the visit was only discussed, not booked", "L", "No booked or done visit means it hasn't reached that stage."],
      ["Deal marked 'Lost: chose HomeTech on price' after the customer told you", "R", "Lost is a real outcome; the reason helps the team."],
      ["Deal with no activity for 25 days still shown as closing this month", "L", "Stale deal. Act today or move it to nurture or Lost."],
    ]),
  },
  "Week 5 · CRM discipline: notes, tasks and data quality": {
    story: "Rashid is moving to the Dubai villa team, and his 30 open Kochi deals come to you. Some notes say 'called'. Others say exactly what the customer wants and when. Guess which deals you close first.",
    game: sort("Helpful CRM note or useless?", "Useless", "Helpful", [
      ["Called.", "L", "Says nothing about what was discussed or what happens next."],
      ["12 Dec call. Wants CCTV and locks first, curtains later. Wife decides on design. Budget about AED 30k. Next: send 2 options by Sun.", "R", "Anyone can continue the deal from this note."],
      ["Customer interested.", "L", "Interested in what, how much, by when? Useless to the next person."],
      ["Objection: HomeTech quoted AED 26,500. Asked for warranty comparison. Task set for Tue.", "R", "Records the objection, the competitor and a dated action."],
      ["Will follow up.", "L", "No date, no task: it probably won't happen."],
    ]),
  },
  "Week 5 · Sales numbers every executive should know": {
    story: "Meera sets your first monthly target: AED 150,000. \"How many leads do you need?\" she asks. You have no idea. By the end of this lesson, you'll be able to work it out.",
    game: pick("Do the sales maths.", [
      { q: "60 of 200 leads were qualified. What is the lead-to-qualified rate?", options: ["30%", "60%", "3%"], answer: 0, why: "60 ÷ 200 = 0.30 = 30%." },
      { q: "You sent 20 quotes and won 6. What is your quote win rate?", options: ["6%", "20%", "30%"], answer: 2, why: "6 ÷ 20 = 30%." },
      { q: "6 orders brought AED 180,000. What is the average deal size?", options: ["AED 18,000", "AED 30,000", "AED 36,000"], answer: 1, why: "180,000 ÷ 6 = AED 30,000." },
      { q: "Target AED 150,000, average deal AED 30,000, quote win rate 30%. About how many quotes do you need?", options: ["About 17", "5", "About 50"], answer: 0, why: "150,000 ÷ 30,000 = 5 orders. 5 ÷ 0.30 = 16.7, so about 17 quotes. 5 is the number of orders, not quotes." },
    ]),
  },
  "Week 5 · Handling objections": {
    story: "Mr Faisal leans back in the showroom chair: \"HomeTech is AED 3,000 cheaper. Why should I pay more?\" Your mind goes blank. Rashid's advice comes back: listen, acknowledge, explore, respond.",
    game: pick("Handle the objection.", [
      { q: "Customer: 'It's too expensive.' What's your first move?", options: ["Explore: 'Too expensive compared to what, another quote or your budget?'", "Offer 10% off straight away", "Explain the price again, louder"], answer: 0, why: "Find out what 'too expensive' means first. Each meaning needs a different answer, and an instant discount gives away margin." },
      { q: "Customer: 'HomeTech is cheaper.' Which reply is best?", options: ["Let's compare like for like: camera resolution, warranty years, installation and after-sales in both cities", "HomeTech uses cheap parts, they'll break", "Then go with HomeTech"], answer: 0, why: "A fair, factual comparison shows value without running down the competitor." },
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

  // ------------------------------------------------------------------ week 6
  "Week 6 · What AI can and can't do in sales": {
    story: "Term 2 starts. You're no longer the newest person in the office. Meera installs an AI assistant for the team, and on day one it writes to a customer promising a 'free 5-year warranty' that doesn't exist. \"AI is fast,\" Meera says. \"You are the check.\"",
    game: sort("Rule, or generative AI?", "Rule-based automation", "Generative AI", [
      ["If source is Instagram and area is Dubai, assign the lead to Rashid", "L", "A fixed if-then rule: it does only what you wrote."],
      ["Writing three versions of a follow-up message for Dr Lakshmi", "R", "Drafting language is what generative AI does."],
      ["Summarising a 12-minute call into CRM notes", "R", "Reading and summarising text is a generative AI task."],
      ["If a quote expires in 2 days, create a task for the owner", "L", "A simple time-based rule."],
      ["Playing a price-focused customer so you can practise", "R", "Role-play with natural language: generative AI."],
    ]),
  },
  "Week 6 · Prompting and checking AI for sales work": {
    story: "You ask the AI, \"Write a follow-up for Faisal.\" It invents a 20% offer and calls him 'Mr Fahad'. Rashid laughs: \"Garbage prompt, garbage message. Give it a role, the data, the task and the limits.\"",
    game: pick("Prompt well, check well.", [
      { q: "Which prompt will give the best follow-up message?", options: ["Write a follow-up for Faisal.", "Role: Dubai smart-home sales executive. Data: these CRM notes and price list. Task: a WhatsApp follow-up under 60 words. Limits: no discounts or dates.", "Make Faisal buy now."], answer: 1, why: "Role, data, task and limits. Without data and limits, AI invents names, prices and offers." },
      { q: "The AI draft says 'includes free installation of 2 extra cameras'. Your notes don't mention this. What do you do?", options: ["Send it, customers like free things", "Ask the AI if it's true", "Remove it, because it's an invented promise"], answer: 2, why: "Point 3 of the check: no invented promises. The AI can't confirm facts it made up; only your records can." },
      { q: "A customer's last WhatsApp message was 4 days ago. The AI wrote a great free-form offer. Can you send it?", options: ["No, outside the 24-hour window you need an approved template", "Yes, a good message is always fine"], answer: 0, why: "Point 5 of the check: WhatsApp rules. Outside the window, business-started messages must be approved templates." },
    ]),
  },
  "Week 6 · AI customer research: a one-page brief in 10 minutes": {
    story: "Tomorrow you meet Ahmed's procurement team. Last time, research took you an hour. This time you ask AI for a brief in 10 minutes, and then spend 10 more checking it. It had his newest tower in the wrong city.",
    game: sort("OK to use for research, or cross the line?", "Don't do it", "OK to do", [
      ["Asking AI to summarise a developer's current projects from their website", "R", "Public business information: useful, as long as you verify it."],
      ["Pasting a customer's Emirates ID copy into a public AI tool", "L", "Never paste ID or payment details into public AI tools."],
      ["Using a lead ID instead of the full name in your prompt", "R", "Share only what's needed. Lead IDs protect privacy."],
      ["Looking through a homeowner's family photos on social media to 'personalise' your pitch", "L", "That's intrusive. Use what the customer told you."],
      ["Checking the AI's facts on the company's website or LinkedIn before the meeting", "R", "AI mixes up companies and dates. Verify before you use it."],
      ["Presenting the AI's guess about the customer's budget as a fact", "L", "Mark guesses as guesses, then ask the customer."],
    ]),
  },
  "Week 6 · Personalised pitches and messages with AI": {
    story: "Meera reads two messages to Dr Lakshmi: yours from Term 1, and an AI-assisted one you edited. \"The second sounds like you, only sharper,\" she says. \"That's the goal. AI drafts, you make it yours.\"",
    game: pick("Choose the most personal, accurate pitch.", [
      { q: "Which opening is the most personal for Dr Lakshmi?", options: ["Dear valued customer, greetings from Zaha Smart Homes!", "Hi Dr Lakshmi, you mentioned your parents arrive on 15 March, so we've planned installation to finish by 5 March.", "Hi, we have great smart-home deals this month!"], answer: 1, why: "It uses her own situation and deadline. The others could go to anyone." },
      { q: "AI drafted a pitch in Malayalam for a Kochi customer. What should you do before sending?", options: ["Ask a native speaker to check it", "Send it, AI translations are perfect", "Send it in English as well, without checking either"], answer: 0, why: "AI translations can be awkward or wrong. A native speaker's check protects your reputation." },
      { q: "What should a pitch for Ahmed, the developer, focus on?", options: ["Unit price, delivery schedule by tower, and references from similar projects", "How cosy the living room will feel", "A limited-time 'today only' offer"], answer: 0, why: "Match the pitch to the customer type: developers buy on cost, schedule and reliability." },
      { q: "How do you know if your AI-assisted messages actually work better?", options: ["They sound more professional", "The AI says they're better", "Track reply rates against your old messages for two weeks in the CRM"], answer: 2, why: "Measure results, not feelings. Reply rates in the CRM show what works." },
    ]),
  },

  // ------------------------------------------------------------------ week 7
  "Week 7 · From BANT by hand to an automatic lead score": {
    story: "Two hundred new leads this month, and you can't BANT-call them all. Meera draws on the whiteboard: points for fit, points for engagement, minus points for bad signs. \"Let the system add it up. You call the hot ones.\"",
    game: pick("Score the leads. Rules: budget AED 25k+ +20, villa +15, replied +10, visit booked +20, student -30, outside area -20.", [
      { q: "A villa owner with a budget of AED 40,000 replied on WhatsApp and booked a site visit. What is the score?", options: ["45", "65", "85"], answer: 1, why: "20 (budget) + 15 (villa) + 10 (replied) + 20 (visit) = 65." },
      { q: "That lead scored 65. On the 70/40 rule, which band is it in?", options: ["Hot", "Nurture", "Warm"], answer: 2, why: "65 is between 40 and 69: warm. It gets a sequence and a call within 24 hours." },
      { q: "A student doing a college project replied on WhatsApp. Budget unknown. Score?", options: ["-20", "10", "40"], answer: 0, why: "+10 for replying, -30 for being a student: -20. Clearly nurture or disqualify." },
      { q: "Why keep the score to 6-8 simple rules at the start?", options: ["Computers can't handle more", "Sales staff trust a score they can understand", "More rules are always worse"], answer: 1, why: "A score nobody can explain is a score nobody uses. Start simple, then improve it with data." },
    ]),
  },
  "Week 7 · Setting up AI lead scoring in Leadvyne": {
    story: "You switch on scoring in Leadvyne and test it on last quarter's leads. Three of the five won deals scored below 40. \"Good,\" says Meera. \"Better to find out now than after a month of ignoring good leads.\"",
    game: sort("Good scoring setup step, or a mistake?", "Mistake", "Good step", [
      ["Cleaning budget band, property type and area fields before scoring", "R", "The score is only as good as the fields it reads."],
      ["Testing the rules on last quarter's won and lost leads", "R", "If won deals score low, the rules need fixing."],
      ["Showing the reason next to each score, like '+20 visit booked'", "R", "Reasons make the score trustworthy and easy to check."],
      ["Switching on scoring without testing because the vendor says it works", "L", "Always test on your own data first."],
      ["Never reviewing the rules after setup", "L", "Seasons and campaigns change. Review monthly with Meera."],
      ["Letting AI tag WhatsApp chats as 'asked for price' or 'mentioned handover date'", "R", "Intent signals from chats make the score smarter."],
    ]),
  },
  "Week 7 · Lead scoring in Zoho CRM, HubSpot and Odoo CRM": {
    story: "A friend at a Sharjah real estate firm says, \"We use HubSpot. Is your lead scoring the same?\" You open the help pages side by side. Different screens, same idea.",
    game: sort("True or false about CRM lead scoring?", "False", "True", [
      ["Predictive scoring needs a history of won and lost deals to learn from", "R", "A model learns from past outcomes. A new company should start with rules."],
      ["Odoo CRM can show a probability for each opportunity learned from your history", "R", "Odoo's predictive lead scoring uses won and lost history."],
      ["A predictive score is always fair because it's maths", "L", "It learns from past behaviour, including your team's blind spots."],
      ["If nobody followed up Kochi leads, a model may learn that Kochi leads don't buy", "R", "That's bias in the data. Check the data, not just the score."],
      ["Every CRM plan includes AI scoring for free", "L", "Features vary by plan and change often. Check the vendor's site."],
    ]),
  },
  "Week 7 · Routing hot leads and acting on the score": {
    story: "11:40 am: a lead jumps from 45 to 85 after visiting the Kochi showroom. Leadvyne pings your phone. You call within 6 minutes. By 3 pm, the site visit is booked. Rashid nods: \"That's what a score is for.\"",
    game: pick("Route it and act on it.", [
      { q: "A developer asks about 25 apartments. Who should the lead go to under Zaha's rules?", options: ["Meera, because developers with 10+ units go to her", "Round-robin to any executive", "The Kochi showroom team"], answer: 0, why: "The routing rule sends developers with 10+ units to Meera, who handles big B2B deals." },
      { q: "A lead scores 78. How fast should someone contact them?", options: ["Within 10 minutes", "Within a week", "Next month in the newsletter"], answer: 0, why: "70+ is hot. Speed matters most for hot leads." },
      { q: "Hot leads convert at 15%, warm at 6%, nurture at 1%. What does this tell you?", options: ["The score is useless", "Warm leads should be ignored", "The score separates buyers from browsers, so it works"], answer: 2, why: "Higher bands convert much better, which is exactly what a working score should show." },
      { q: "A lead scored 25, but they call asking to sign today. What do you do?", options: ["Tell them to wait until the score improves", "Treat them as hot and close the deal", "Ask them to fill the form again"], answer: 1, why: "A score helps you decide; it doesn't decide for you. Real buying intent beats points." },
    ]),
  },

  // ------------------------------------------------------------------ week 8
  "Week 8 · Designing an automated follow-up sequence": {
    story: "Your Term 1 cadence (day 0, 2, 5, 9, 14) worked, but it lives in your head. Meera wants it in Leadvyne for the whole team. Then a sequence keeps messaging a customer who signed yesterday, and you learn about stop conditions.",
    game: pick("Design the sequence.", [
      { q: "Which event should stop the quote follow-up sequence?", options: ["The customer opened the quote", "It's day 5", "The customer replied, or the deal was marked Won"], answer: 2, why: "A reply or a Won deal means a person takes over. Opening the quote is a branch, not a stop." },
      { q: "Day 5 of the cadence was a phone call. How should it work in the automated sequence?", options: ["Skip it, calls can't be automated", "The system creates a call task for the executive", "A robot voice calls the customer"], answer: 1, why: "Keep calls human. The sequence creates the task so the call isn't forgotten." },
      { q: "The customer opened the quote twice but didn't reply. Which branch is best?", options: ["Send a question: 'Which option is closest to what you need?'", "Resend the same PDF", "Mark the deal Lost"], answer: 0, why: "They read it, so a focused question helps them respond. Resending ignores what they did." },
      { q: "Step 4 of your sequence causes many opt-outs and almost no replies. What do you do?", options: ["Send it twice as often", "Remove or rewrite that step", "Keep it, opt-outs don't matter"], answer: 1, why: "Measure each step. Opt-outs and blocks hurt your WhatsApp quality rating and your reputation." },
    ]),
  },
  "Week 8 · WhatsApp Business API with Leadvyne, WATI and Interakt": {
    story: "Your first marketing template is rejected by Meta. Your second is approved. Meera says the Dubai team used to send offers from a personal phone \"until it got blocked\". Now everything goes through the API, properly.",
    game: sort("Template or free-form message?", "Free-form reply (inside 24 hours)", "Approved template needed", [
      ["A reminder about tomorrow's site visit to a customer who last wrote 6 days ago", "R", "Outside the 24-hour window: use a utility template."],
      ["Answering a customer's question sent 20 minutes ago", "L", "Inside the 24-hour window: reply freely."],
      ["A New Year offer to 300 opted-in leads", "R", "Marketing messages that start a conversation need an approved marketing template and opt-in."],
      ["Sending the PDF quote a customer asked for an hour ago", "L", "They asked within the window, so a normal reply with the document is fine."],
      ["Restarting a conversation with a lead who went quiet 2 weeks ago", "R", "A business-started message outside the window must be a template."],
    ]),
  },
  "Week 8 · Chatbot first replies and handover to a human": {
    story: "11:15 pm, Friday. A lead from Jumeirah asks about curtain motors. Last month, she would have waited until Monday. Tonight, your new bot replies in 10 seconds, collects the basics, and books a call with Rashid for Saturday morning.",
    game: pick("Design the bot.", [
      { q: "What is the main job of a chatbot first reply?", options: ["Close the sale at night", "Send the full catalogue", "Reply instantly, collect the basics and hand over to a person"], answer: 2, why: "The bot's job is speed and good data. People still sell." },
      { q: "A customer types: 'My installation is 2 weeks late and nobody answers!' What should the bot do?", options: ["Show the package price list", "Ask for the property type", "Hand over to a person at once and alert the team"], answer: 2, why: "Complaints go straight to a human. A bot that keeps asking menu questions makes an angry customer angrier." },
      { q: "A customer asks the bot, 'Are you a real person?' What's the right answer?", options: ["Yes, I'm Rashid", "I'm Zaha's virtual assistant. Rashid from our team will call you.", "Ignore the question"], answer: 1, why: "Be honest that it's an assistant. Pretending a bot is a person destroys trust." },
      { q: "A customer asks for the price of a custom item that isn't on the approved list. What does the bot do?", options: ["Say a consultant will confirm the price and create a task", "Guess a reasonable price", "Give the price of the closest item"], answer: 0, why: "Bots quote only approved prices. Anything else goes to a person." },
    ]),
  },
  "Week 8 · Connecting lead sources with Zapier": {
    story: "On Monday you find 12 Instagram leads that never reached the CRM. A Zap failed on Saturday night and nobody noticed. You build it again, this time with a failure alert.",
    game: sort("Good Zap design or risky?", "Risky", "Good design", [
      ["Searching the CRM by phone before creating a new lead", "R", "Find before create stops duplicates."],
      ["Mapping the phone field without the country code", "L", "Numbers won't match WhatsApp or existing leads."],
      ["Setting an email alert when a Zap run fails", "R", "No lead is silently lost at 2 am."],
      ["Switching the Zap on before testing with sample leads", "L", "Test first and check every field in the CRM."],
      ["Passing the consent checkbox value into the CRM", "R", "You need proof of opt-in before WhatsApp marketing."],
      ["Setting the source to 'Zapier' for every lead", "L", "The source should be the real channel, like 'Instagram ad: Villa Dec'."],
    ]),
  },

  // ------------------------------------------------------------------ week 9
  "Week 9 · What a one-click proposal needs from the CRM": {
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
  "Week 9 · AI-drafted proposals you can trust": {
    story: "Three AI proposals are waiting for Meera's approval. She hands them to you first. \"Run the check. If you sign it, it's yours.\" The second one promises 'free maintenance for 3 years'.",
    game: pick("Check the AI proposal.", [
      { q: "Which instruction best stops the AI inventing things?", options: ["Be creative and persuasive", "Use only the items, quantities and prices given. If anything is missing, write MISSING.", "Make it sound expensive"], answer: 1, why: "Guardrails tell the AI what it may not add. MISSING flags gaps for you to fill." },
      { q: "The AI proposal total is AED 29,800, but the ERPNext quotation says AED 29,400. Which is right?", options: ["The ERPNext quotation, because totals come from the system", "The AI, because it's newer", "Average them"], answer: 0, why: "Numbers come from the ERP. Find out why the AI's total differs and fix the proposal." },
      { q: "The proposal says 'free maintenance for 3 years'. The standard terms say a 1-year warranty and a paid maintenance contract. What do you do?", options: ["Leave it, the customer will be happy", "Add 'terms and conditions apply'", "Replace it with the standard terms before it goes out"], answer: 2, why: "An invented promise becomes a real cost. Use the approved terms." },
      { q: "Which word should you remove from a customer proposal?", options: ["Warranty", "Revolutionary", "Installation"], answer: 1, why: "Hype words sound like advertising and reduce trust. Keep it clear and factual." },
    ]),
  },
  "Week 9 · Automating quotation to approval to send": {
    story: "You build the full flow: site visit done, fields filled, one click, an ERPNext quotation, an AI proposal, approval and then send. The first test goes to Meera's phone for a 7% discount approval. She taps approve. It works.",
    game: pick("Run the quote flow.", [
      { q: "A quote has a 4% discount. Under Zaha's rules, who approves it?", options: ["The owner", "Meera", "It's auto-approved (up to 5%)"], answer: 2, why: "Discounts up to 5% are auto-approved, 5-10% need Meera, and above 10% need the owner." },
      { q: "A quote has a 12% discount. Who approves it?", options: ["The owner", "Meera", "The executive"], answer: 0, why: "Above 10% needs the owner's approval." },
      { q: "The customer opened the quote link but hasn't replied in 48 hours. What should the flow do?", options: ["Create a follow-up task for the executive", "Cancel the quote", "Send the quote again every day"], answer: 0, why: "A human follow-up at the right moment, as designed in your week 8 sequence." },
      { q: "The customer accepts the quote. What should happen automatically?", options: ["Nothing until someone remembers", "A sales order in ERPNext, an advance invoice to accounts, the deal moves to Won and the project team gets a handover pack", "The customer gets a marketing offer"], answer: 1, why: "A won deal should flow straight to orders, accounts and the project team, with no retyping." },
    ]),
  },

  // ------------------------------------------------------------------ week 10
  "Week 10 · AI updates to the CRM from calls and chats": {
    story: "You used to spend an hour every evening typing call notes. Now you record a 30-second voice note after each call, and AI fills the fields. Today it heard 'fifteen thousand' as 'fifty thousand'. Good thing you approve before it saves.",
    game: sort("Safe to auto-save, or approve it first?", "Approve it first", "Safe to auto-save", [
      ["The budget the customer mentioned on the call", "L", "Transcription can mishear numbers. Check before it saves."],
      ["The stage change from Quotation sent to Negotiation", "L", "The stage drives the forecast. A person confirms it."],
      ["The call's date, time and length from the phone system", "R", "System data, not interpretation: safe to log automatically."],
      ["The 'agreed' next step the AI took from a polite 'maybe'", "L", "AI can read 'maybe' as 'yes'. Confirm what was really agreed."],
      ["Attaching the call transcript to the deal (with consent)", "R", "Storing the record is fine when the customer knows calls are recorded."],
    ]),
  },
  "Week 10 · Pipeline hygiene on autopilot": {
    story: "Monday 8 am: Leadvyne sends you three WhatsApp alerts: two stale deals and one close date in the past. Before, Meera found these in the Friday review. Now you've fixed them before she's had her coffee.",
    game: sort("Good automatic hygiene rule, or a bad one?", "Bad rule", "Good rule", [
      ["Alert the owner when a deal has had no activity for 14 days", "R", "Catches stale deals early."],
      ["Flag deals in 'Quotation sent' with no quote attached", "R", "Stage and evidence must match."],
      ["Automatically mark any deal Lost after 7 days without a reply", "L", "Too aggressive. Busy customers take time; a person decides."],
      ["Ask the owner to update close dates that are in the past", "R", "Old dates make the forecast wrong."],
      ["Send Meera an AI weekly summary without checking it against the CRM report", "L", "AI summaries can drop or double a deal. Check the totals and names."],
    ]),
  },
  "Week 10 · Sales forecasting: weighted pipeline and AI forecasts": {
    story: "The owner asks Meera, \"How much will we sell this month?\" Last month the team said AED 200,000 and closed AED 130,000. This month Meera wants a number she can defend, and she wants you to build it.",
    game: pick("Build the forecast.", [
      { q: "A deal of AED 50,000 is in Negotiation (70%). What is its weighted value?", options: ["AED 50,000", "AED 15,000", "AED 35,000"], answer: 2, why: "50,000 × 0.70 = 35,000. AED 15,000 is the part you don't count." },
      { q: "Weighted pipeline: AED 40,000 at 10%, AED 30,000 at 40%, AED 20,000 at 90%. Total?", options: ["AED 34,000", "AED 90,000", "AED 46,000"], answer: 0, why: "4,000 + 12,000 + 18,000 = 34,000. 90,000 is the unweighted total." },
      { q: "Which deals belong in 'commit'?", options: ["Every open deal", "Deals you're confident will close this month", "Only deals over AED 50,000"], answer: 1, why: "Commit is what you'd stake your name on. Best case adds likely upside; pipeline is the rest." },
      { q: "Last month you forecast AED 200,000 and closed AED 130,000. What should you do?", options: ["Compare stage probabilities with what actually closed, and lower them if needed", "Forecast higher this month to make up for it", "Stop forecasting"], answer: 0, why: "If deals close less often than the probabilities say, the probabilities are too high. Fix them with real data." },
    ]),
  },
  "Week 10 · Salesforce guided tour: opportunities and forecasts": {
    story: "A recruiter from a big Dubai developer messages you: \"Do you know Salesforce?\" You open the guided tour. Leads, accounts, contacts, opportunities: it's the same discipline you've practised in Leadvyne, with different names.",
    game: sort("Match the Salesforce word.", "Account", "Opportunity", [
      ["Ahmed's property development company", "L", "A company you do business with is an Account."],
      ["Smart-home automation for 40 apartments, AED 380,000, closing in March", "R", "A specific deal with an amount, stage and close date is an Opportunity."],
      ["Al Barsha villa fit-out for Mr Faisal, AED 28,000, in Negotiation", "R", "A deal: Opportunity."],
      ["HomeTech LLC as a company record you keep for competitor notes", "L", "A company record is an Account."],
      ["A second building's automation package for the same developer", "R", "A new deal with the same Account is a new Opportunity."],
    ]),
  },

  // ------------------------------------------------------------------ week 11
  "Week 11 · AI call analysis: learning from your own calls": {
    story: "Meera shares an AI report on your last 10 calls: you talk 72% of the time and ask 4 questions per call. Rashid talks 40% and asks 11. \"Numbers don't lie,\" she says. \"Let's work on it.\"",
    game: pick("Read the call analysis.", [
      { q: "In a discovery call, what's a healthy share of talking for the customer?", options: ["About 20%", "About 55-65%", "100%"], answer: 1, why: "In discovery, the customer should talk more than you. That's how you learn their needs." },
      { q: "The AI says you asked 3 questions in a 10-minute discovery call. What's the best fix?", options: ["Talk faster", "Make calls shorter", "Prepare 8-12 open questions and ask them before presenting"], answer: 2, why: "More good questions means better discovery. Prepare them before the call." },
      { q: "The transcript says the customer's budget is 'fifty thousand', but you remember 'fifteen'. What do you do?", options: ["Trust the transcript", "Listen to that part of the recording and correct it", "Average it: 32,500"], answer: 1, why: "Transcripts make mistakes with numbers, accents and names. Check the recording where it matters." },
      { q: "Which question to the AI gives the most useful coaching?", options: ["Where did I miss a buying signal, and what should I have said?", "Summarise this call", "Was this a good call?"], answer: 0, why: "Specific questions get specific coaching you can use on the next call." },
    ]),
  },
  "Week 11 · Role-play coaching with AI customers": {
    story: "Before tomorrow's real meeting with Mr Faisal, you practise three times with an AI Mr Faisal. Round one: you discount too fast. Round two: better. Round three: you trade a 5% discount for a full advance, and the AI says, \"OK, send the order.\"",
    game: sort("Good role-play practice or wasted effort?", "Wasted effort", "Good practice", [
      ["Telling the AI exactly who to play: price-focused, has a HomeTech quote, pushes back twice", "R", "A detailed character makes practice realistic."],
      ["Practising one skill at a time, like the price objection", "R", "Focused practice builds the skill faster."],
      ["Asking for feedback against a rubric: questions, LAER, next step, tone", "R", "A rubric turns 'that felt OK' into specific fixes."],
      ["Memorising the AI's exact replies as a script for real customers", "L", "Real customers aren't scripted. Learn the approach, not the lines."],
      ["Doing the same scenario three times and comparing scores", "R", "Repetition shows progress, like nets before a match."],
      ["Letting the AI customer agree to everything", "L", "An easy customer teaches nothing. Ask it to push back."],
    ]),
  },
  "Week 11 · Measuring your results and your time saved": {
    story: "Meera asks for proof before she rolls your flow out to the whole team. You pull the numbers: first reply time from 11 hours to 2 minutes, proposals from 2.5 hours to 40 minutes. She smiles. \"Now write it for the owner.\"",
    game: pick("Measure it properly.", [
      { q: "Which is a result number, not an activity number?", options: ["Messages sent per day", "Quote win rate", "Calls made"], answer: 1, why: "Win rate measures outcomes. Messages and calls measure effort." },
      { q: "Your flow replies faster, but opt-outs tripled. Is it better?", options: ["Yes, faster is always better", "Not yet: fix the messages causing opt-outs before calling it a success"], answer: 1, why: "Quality checks matter. Faster but sloppier hurts your number's rating and your brand." },
      { q: "Which CV line is strongest?", options: ["Good at AI tools", "Hard-working team player", "Built a WhatsApp follow-up flow that cut first reply time from 11 hours to 2 minutes for 180 leads a month"], answer: 2, why: "Specific, measurable proof of what you built and what it changed." },
    ]),
  },

  // ------------------------------------------------------------------ week 12
  "Week 12 · Capstone brief: a live follow-up flow for real leads": {
    story: "Twelve weeks ago, you froze when a customer asked about Wi-Fi. Today Meera hands you the keys: \"Build your own follow-up flow for real leads, run it, and show me the numbers.\" Your capstone starts now.",
    game: sort("Part of your capstone flow, or not?", "Not part of it", "Part of the flow", [
      ["Connecting a real lead source to the CRM with consent recorded", "R", "Step 2: capture, with source and opt-in."],
      ["A lead score with 6-8 rules and routing", "R", "Step 3: qualify automatically."],
      ["Buying a list of 5,000 phone numbers to message", "L", "No opt-in. That breaks the WhatsApp rules and privacy law."],
      ["A chatbot first reply and a WhatsApp sequence with stop rules", "R", "Step 4: reply and follow up."],
      ["Sending AI proposals with no human check to save time", "L", "Step 5 needs your check and an approval step."],
      ["Before-and-after numbers in a weekly report", "R", "Step 6: report results, even small ones."],
    ]),
  },
  "Week 12 · Capstone go-live checklist": {
    story: "Go-live is tomorrow. You test your bot with a complaint, an Arabic message and a 'STOP'. The STOP doesn't work. You fix it at 9 pm. Meera reads your checklist and signs off. You're ready.",
    game: pick("Go live safely.", [
      { q: "You typed STOP to your own test number, but the sequence kept sending. What do you do?", options: ["Go live anyway, few people type STOP", "Remove the opt-out line from templates", "Fix the opt-out and test again before going live"], answer: 2, why: "A working opt-out is required. Going live without it breaks WhatsApp rules and annoys customers." },
      { q: "Who must approve the message texts and prices before go-live?", options: ["The business owner", "Nobody, they're just drafts", "The AI"], answer: 0, why: "The owner approves what is sent in the business's name, especially prices." },
      { q: "Your Zap could fail at night. What must be in place?", options: ["Nothing, Zapier never fails", "A failure alert to a person", "A second Zap that does the same thing"], answer: 1, why: "Failure alerts make sure no lead is silently lost." },
      { q: "You've run the flow for 10 days with only 14 real leads. Should you present real numbers?", options: ["Yes, real numbers, even small ones, plus what you learned", "No, make up bigger numbers", "Only show screenshots"], answer: 0, why: "Honest, small numbers with clear lessons beat invented ones. That's what managers trust." },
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
  "Week 5 · Pipeline stages and exit criteria": spot("Friday pipeline review. One deal is in the wrong stage.", ["Deal", "Value", "Stage", "What has happened"], [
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
  "Week 6 · Personalised pitches and messages with AI": spot("The AI's pitch to Dr Lakshmi, checked against the CRM. One claim is invented.", ["Claim in the AI message", "What the CRM and price list say"], [
    ["'Hi Dr Lakshmi'", "Customer: Dr Lakshmi, Kakkanad 3BHK"],
    ["'Includes free 5-year maintenance'", "Standard terms: 1-year warranty; maintenance is a paid contract"],
    ["'Comfort package at ₹2,80,000 + GST'", "Price list: Comfort, ₹2,80,000 + GST"],
    ["'Installation done before your parents arrive on 15 March'", "Notes: parents arrive 15 March; installation takes 10 days"],
    ["'Shall our team visit Saturday 11 am?'", "Calendar: Saturday 11 am slot open"],
  ], 1, "Nothing in the CRM or the standard terms offers free maintenance. Invented promises become real costs or angry customers. Remove it before sending."),
  "Week 7 · From BANT by hand to an automatic lead score": spot("Rules: budget AED 25k+ +20, villa +15, replied +10, visit booked +20, outside area -20. One score is wrong.", ["Lead", "Signals", "Score"], [
    ["L-204", "Budget AED 50k, villa, outside service area", "55"],
    ["L-201", "Budget AED 30k, villa, replied", "45"],
    ["L-202", "Budget AED 40k, villa, replied, visit booked", "65"],
    ["L-203", "Apartment, replied, visit booked", "30"],
    ["L-205", "Budget AED 25k, apartment, replied", "30"],
  ], 0, "L-204: 20 + 15 - 20 = 15, not 55. Someone added the outside-area points instead of subtracting them, which turns an unserviceable lead into a warm one."),
  "Week 9 · AI-drafted proposals you can trust": spot("The AI proposal summary for Mr Faisal. One line is wrong.", ["Line", "Amount (AED)"], [
    ["Lighting scenes, 4 rooms", "9,600"],
    ["Curtain motors, 6 windows", "7,500"],
    ["CCTV, 6 cameras", "4,080"],
    ["Smart locks, 2", "3,800"],
    ["Hub, programming and installation", "3,020"],
    ["Net total", "28,000"],
    ["VAT 5%", "1,400"],
    ["Grand total", "29,800"],
  ], 7, "28,000 + 1,400 = 29,400, not 29,800. The lines add up to 28,000 and the VAT is right; the AI got the final total wrong. This is why totals must come from ERPNext."),
  "Week 10 · Sales forecasting: weighted pipeline and AI forecasts": spot("Your weighted forecast. One weighted value is wrong.", ["Deal", "Value (AED)", "Probability", "Weighted (AED)"], [
    ["Jumeirah villa", "45,000", "25%", "11,250"],
    ["Mr Faisal villa", "28,000", "70%", "19,600"],
    ["Al Barsha office", "16,000", "40%", "6,400"],
    ["Arabian Ranches villa", "60,000", "90%", "54,000"],
    ["Ahmed, 40 apartments", "380,000", "10%", "3,800"],
  ], 4, "380,000 × 10% = 38,000, not 3,800. A misplaced zero understates the forecast by AED 34,200."),
};
for (const [title, c] of Object.entries(CHALLENGES)) if (SAL_PLAY[title]) SAL_PLAY[title].challenge = c;
