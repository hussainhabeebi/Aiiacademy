// Story and game for every lesson of AI Marketing Officer, shown as swipeable story cards on the student portal.
// The running story: you are the new marketing executive at Spice Route Kitchen, a Kerala restaurant brand
// with three outlets in Kochi and one in Karama, Dubai, working for the founder, Anjali Menon.
// Cast: Chef Babu (head chef, camera-shy), Riya (freelance designer), customers who leave reviews, and the rival, Malabar Express.
// Each lesson opens with something landing on your desk; by the capstone you run a real small-budget live campaign and build your portfolio.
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

export const MKT_PLAY = {
  // ------------------------------------------------------------------ intro
  "Intro · Welcome and how this course works": {
    story: "Welcome to Spice Route Kitchen! Anjali Menon started it with one small Kerala kitchen in Edappally. Now there are three outlets in Kochi and one in Karama, Dubai. You've just joined as her new marketing executive. Every lesson, something lands on your desk.",
    game: sort("Myth or true? Swipe each one.", "Myth", "True", [
      ["AI can run all the marketing, so I can skip the basics", "L", "AI gets prices, languages and claims wrong. You learn each task by hand first so you can catch it."],
      ["Each task is done by hand first, then with AI and automation", "R", "Term 1 is the job by hand; Term 2 is the same job with AI, then automated."],
      ["The AI labs mark your work and explain the answers", "R", "The AI plays Anjali, customers, a client or a reviewer and checks every answer."],
      ["Lots of likes means the marketing is working", "L", "Likes are nice; orders, bookings and repeat customers pay the bills."],
      ["It's fine to message people on WhatsApp who never agreed to it", "L", "Never. Consent comes first in this course and in the law."],
      ["The capstone is a real live campaign with a small budget and actual numbers", "R", "Week 12: you spend a real ₹3,000-5,000 (or AED equivalent) for a real business and report what actually happened."],
    ]),
  },
  "Intro · Job opportunities after this course": {
    story: "Anjali smiles on your first morning: \"My last marketing person now runs ads for a hotel chain in Dubai. Where do you want to be in two years?\" Let's look at the four roles this course builds.",
    game: pick("Which role does this work belong to?", [
      { q: "Every Monday she checks CPA and ROAS, moves budget between Advantage+ and Google campaigns by written rules, and feeds the campaigns new creative. Which role is this?", options: ["WhatsApp and CRM marketer", "Performance marketer", "Content and AI creative executive"], answer: 1, why: "Budgets, ad results and feeding AI-run campaigns are the performance marketer's job. Creative executives make the ads; they don't own the budget." },
      { q: "He plans the content calendar, shoots reels, makes 30 ad variants a week with AI tools and checks them against the brand guardrails. Which role?", options: ["Content and AI creative executive", "Marketing automation executive"], answer: 0, why: "Making and checking content and AI creative at volume is the content and AI creative executive's work." },
      { q: "She sets up click-to-WhatsApp ads, a catalogue, a booking Flow and an AI chat agent in Leadvyne, and keeps the opt-in list clean. Which role?", options: ["Performance marketer", "SEO executive", "WhatsApp and CRM marketer"], answer: 2, why: "Lists, consent, WhatsApp commerce and chat agents belong to the WhatsApp and CRM marketer." },
      { q: "He connects forms, Leadvyne and sheets with n8n, builds an agent that writes the weekly report and flags losing ads, and keeps the dashboard honest. Which role?", options: ["Marketing automation executive", "Content and AI creative executive", "Performance marketer"], answer: 0, why: "Connecting tools, building and supervising agents and owning the data flow is the marketing automation executive's job." },
    ]),
  },
  "Intro · How much time AI and automation save": {
    story: "It's the 25th. Anjali needs next month's content, Onam ads in three languages and replies to 50 Google reviews, all by Friday. With AI, you can, if you know which parts still need you.",
    game: pick("Where does AI save time, and where do you still decide?", [
      { q: "You need 25 caption drafts for next month's posts. What is the best way to use AI?", options: ["Let AI write and auto-publish them", "Don't use AI for captions at all", "AI drafts all 25, you check facts and voice, then schedule"], answer: 2, why: "AI is fast at drafts, but it can invent prices or offers. A person checks before anything goes public; refusing AI just wastes hours." },
      { q: "Anjali asks you to cut the ad budget for Karama this week. Who decides?", options: ["You and Anjali, using the numbers and what you know about the outlet", "The AI tool, based on last week's numbers"], answer: 0, why: "AI can show the numbers, but spending money is a human decision. Only people know the outlet was closed two days for repairs." },
      { q: "Which task saves the most time with AI and automation?", options: ["Sending the welcome message to every new WhatsApp subscriber", "Deciding the brand's positioning", "Choosing which complaint to escalate to Anjali"], answer: 0, why: "A Leadvyne journey can send welcomes automatically every day. Positioning and complaints need judgement." },
      { q: "AI drafted a reply to a 1-star review about food poisoning. What now?", options: ["Send it to Anjali first and handle it personally", "Post it quickly so the customer feels heard"], answer: 0, why: "Food safety complaints are serious. A person must handle them; an AI reply could promise or admit something wrong." },
    ]),
  },

  // ------------------------------------------------------------------ week 1
  "Week 1 · Marketing basics: the funnel and the 4Ps": {
    story: "Day one. Anjali hands you a messy list of everything the team did last month: \"Tell me which of these brings people in, and which brings them back.\"",
    game: sort("Top of the funnel (new people) or bottom and loyalty (buy and return)?", "Awareness: new people", "Action and loyalty", [
      ["A reel of fish curry reaching people near Kakkanad who never heard of you", "L", "It shows the brand to new people: awareness."],
      ["A 'we miss you' WhatsApp offer to customers who haven't ordered for 60 days", "R", "It brings back existing customers: loyalty."],
      ["A Google ad for 'kerala restaurant karama'", "R", "The searcher is ready to eat now: action."],
      ["A food blogger's visit to the Fort Kochi outlet", "L", "Her followers discover you for the first time: awareness."],
      ["A loyalty card: the 10th meal free", "R", "It rewards repeat visits: loyalty."],
      ["An 'Order now on Swiggy' button on the Instagram profile", "R", "It turns interest into an order: action."],
    ]),
  },
  "Week 1 · Customer profiles and segments": {
    story: "Anjali asks: \"Who are our customers, really?\" You open 40 Google reviews, last month's order report and a note from the Karama manager. Time to write profiles from facts.",
    game: pick("Facts or guesses? Build the profile right.", [
      { q: "Order data shows 62% of Kakkanad weekday orders arrive between 12:15 and 1:30 pm via Swiggy. What does that tell you?", options: ["Kakkanad customers prefer dinner", "A big office lunch crowd orders delivery, so lunch-time content and offers fit them", "The outlet should stop delivery"], answer: 1, why: "The data points to Infopark office workers ordering lunch. It doesn't say anything against delivery or for dinner." },
      { q: "Which is the best source for a customer profile of Karama diners?", options: ["Karama reviews, order times and 5 short chats with regular customers", "Your own guess about Malayalis in Dubai", "A random persona from the internet"], answer: 0, why: "Profiles must come from real evidence: reviews, data and real conversations. Guesses lead to ads that miss." },
      { q: "A profile says 'Arun, 27, hates late delivery'. Where should that line come from?", options: ["It's a typical thing all customers hate, so no source is needed", "Reviews and complaints that mention late delivery"], answer: 1, why: "Every claim in a profile should trace to evidence. If 1 in 5 Kakkanad reviews mention late delivery, it belongs; otherwise it's a guess." },
      { q: "You have found six groups of customers. How many main profiles should guide the marketing?", options: ["All six equally", "2-3 main profiles that bring the most value", "Just one: everyone"], answer: 1, why: "A small team can't speak to six groups well. Focus on the 2-3 that bring the most orders or margin; 'everyone' means no one in particular." },
    ]),
  },
  "Week 1 · Brand: positioning, voice and look": {
    story: "Riya, the freelance designer, sends three new post designs. One uses neon pink, another says 'BEST FOOD EVER!!!' Anjali sighs: \"We need a brand guide before anyone makes another post.\"",
    game: sort("On-brand for Spice Route Kitchen, or off-brand?", "On-brand", "Off-brand", [
      ["'Oonu kazhicho? Lunch is ready at Edappally.'", "L", "Warm, local and friendly: the voice in the brand guide."],
      ["'BEST FOOD IN THE WORLD!!! ORDER NOW!!!'", "R", "Shouting and an unprovable claim break the 'honest, warm' voice."],
      ["A natural-light photo of meen curry on a banana leaf", "L", "Real food, natural light: the photo style in the guide."],
      ["Each outlet's posts in a different font and colour", "R", "Inconsistent look weakens recognition; use the brand kit."],
      ["'Fresh fish from Fort Kochi harbour every morning' (and it's true)", "L", "A real proof point that supports the brand promise."],
      ["A stock photo of a pizza in the catering post", "R", "Wrong food and not real: it confuses and misleads customers."],
    ]),
  },
  "Week 1 · Competitors and honest marketing rules": {
    story: "Malabar Express just opened near the Kakkanad outlet with '40% off everything' and suddenly has 200 five-star reviews in a week. A cousin of the manager suggests: \"Let's write a few reviews ourselves.\"",
    game: pick("Compete hard, but honestly.", [
      { q: "Malabar Express is running 40% off everything. What's the smart reply?", options: ["Compete on what's different: freshness, catering, service, and a small targeted offer", "Match it with 45% off", "Post that their food is bad"], answer: 0, why: "A price war hurts both margins. Find your gap. Attacking a rival publicly is unprofessional and risky." },
      { q: "A staff member offers to post 10 five-star reviews from family phones. What do you say?", options: ["Fine, if they really ate there once", "Only 5 reviews, not 10", "No: it's a fake review; ask real customers instead"], answer: 2, why: "Reviews by staff or family to boost ratings are fake reviews. Google and Zomato remove them and can penalise the listing." },
      { q: "Can you send a WhatsApp offer to numbers copied from old catering invoices?", options: ["Yes, they are past customers", "Only if they agreed to receive marketing messages"], answer: 1, why: "Being a customer isn't consent to marketing. India's DPDP Act and the UAE's data law expect clear consent and purpose." },
      { q: "Where can you see the ads Malabar Express is running on Facebook and Instagram?", options: ["In the Meta Ad Library, by searching their page name", "You can't, ads are private", "Only by hiring their staff"], answer: 0, why: "The Meta Ad Library shows active ads for any page: free and public." },
    ]),
  },
  "Week 1 · Local platforms and the festival calendar": {
    story: "Anjali pins two lists on your wall: 'Kochi' and 'Karama'. \"Malabar Express is on Noon with pickles and on TikTok in Dubai. We're on Instagram and that's it. Where are our customers really, and which dates are we missing?\"",
    game: sort("Mainly for the Kochi outlets, or mainly for Karama?", "Mainly Kochi (India)", "Mainly Karama (UAE)", [
      ["Updating dish photos and prices on the Swiggy and Zomato listings", "L", "Swiggy and Zomato are the big delivery apps in Kerala."],
      ["A sponsored listing for the lunch combo on Talabat", "R", "Talabat is the delivery app for the Karama outlet."],
      ["Selling jars of fish pickle on Noon", "R", "Noon is a major UAE shopping app for packaged products."],
      ["A Dubai Shopping Festival family meal offer", "R", "The Dubai Shopping Festival is a UAE event."],
      ["Vishu sadya pre-orders for the Edappally outlet", "L", "An Edappally offer is for Kochi customers, even though Vishu matters to Malayalis in Dubai too."],
      ["Showing the FSSAI licence number on the menu page", "L", "FSSAI is India's food safety licence, so it applies to the Kochi outlets."],
    ]),
  },

  // ------------------------------------------------------------------ week 2
  "Week 2 · Content pillars and a monthly calendar": {
    story: "The Instagram page has posted 11 offers in a row and reach is falling. Anjali: \"People are tired of us shouting discounts. Plan next month properly.\"",
    game: sort("Fits the 80% (useful or fun) or the 20% (selling)?", "80%: value and fun", "20%: selling", [
      ["Reel: Chef Babu's hands making appam batter at 6 am", "L", "Behind the kitchen: interesting, not a sales pitch."],
      ["Post: 'Lunch combo AED 22 this week, order on Talabat'", "R", "A direct offer with a price: selling."],
      ["Carousel: the 26 dishes of an Onam sadya, explained", "L", "Kerala food culture: useful and shareable."],
      ["Story: 'Catering for 50-2,000 guests, WhatsApp for a quote'", "R", "Asks for business directly: selling."],
      ["Poll: 'Puttu-kadala or appam-stew for breakfast?'", "L", "Fun engagement, no sale asked."],
      ["Post: 'Use code IG-XMAS for 10% off this weekend'", "R", "A coupon push: selling."],
    ]),
  },
  "Week 2 · Writing posts that people stop for": {
    story: "Your first caption draft says: 'We are happy to inform you that our restaurant has a new dish.' Anjali laughs: \"Nobody stops scrolling for that. Try again.\"",
    game: pick("Pick the caption choice that works.", [
      { q: "Which hook is best for a reel about fresh fish delivered every morning?", options: ["'New post from Spice Route Kitchen'", "'Please like and share our page'", "'This karimeen was in the backwaters at 5 am.'"], answer: 2, why: "A specific, surprising first line makes people stop. Generic openers and begging for likes don't." },
      { q: "A post ends with: 'Order on Swiggy, book a table, call us, follow us, tag friends and visit our website!' What's wrong?", options: ["Too many calls to action, so people do nothing", "Nothing, more options means more sales"], answer: 0, why: "One clear CTA per post works better. Six choices confuse people." },
      { q: "Which hashtag set fits a Karama lunch post?", options: ["#karamafood #dubaifood #keralafood #mealsready #karama", "30 random tags like #love #instagood #food", "No hashtags ever"], answer: 0, why: "A few relevant, local tags help the right people find you; long lists of generic tags add nothing." },
      { q: "Your caption says the lunch combo is AED 20, but the menu sheet says AED 22. What do you do?", options: ["Post it, the difference is small", "Delete the price and say 'cheap'", "Fix it to AED 22 before posting"], answer: 2, why: "Every price must match the real menu. A wrong price leads to angry customers at the counter." },
    ]),
  },
  "Week 2 · Designing posts in Canva": {
    story: "Riya is on leave for a week, and Anjali needs an Onam offer post, a story and a Google profile photo by tonight. You open Canva and the brand kit.",
    game: sort("Good design practice or a mistake?", "Good practice", "Mistake", [
      ["Using the brand kit so logo, colours and fonts are always right", "L", "Saves time and keeps every design consistent."],
      ["Putting the offer text right at the bottom edge of a story", "R", "Buttons and reply boxes cover it. Keep text in the safe zone."],
      ["One big message with large text that reads on a phone", "L", "People scroll fast on small screens; one clear message wins."],
      ["Five different fonts on one post to look creative", "R", "Too many fonts look messy and off-brand. Stick to the brand's 2 fonts."],
      ["Reusing an approved 'offer' template and changing the dish and price", "L", "Templates make posts fast and consistent."],
      ["An AI image of a giant prawn biryani you don't serve", "R", "Never show a dish you don't sell; it misleads customers."],
    ]),
  },
  "Week 2 · Reels and stories on a phone": {
    story: "Anjali wants a reel of the famous meen pollichathu. Chef Babu folds his arms: \"I'm not talking on camera.\" You have a phone, a window and 20 minutes before lunch rush.",
    game: pick("Make the reel work.", [
      { q: "Chef Babu won't appear on camera. What's the best plan?", options: ["Cancel the reel", "Film his hands, the pan, the banana leaf and the final plate", "Film him secretly"], answer: 1, why: "Hands and food are often the stars of food reels. Filming someone who said no is wrong and breaks trust." },
      { q: "Which order of shots makes a good 15-second food reel?", options: ["Sizzling hook, 2-3 quick process clips, the plate, then the CTA", "Logo for 5 seconds, then the food", "One long still shot of the plate"], answer: 0, why: "The first 2 seconds decide if people watch. Start with action, end with the CTA." },
      { q: "Why add on-screen captions to a reel?", options: ["Instagram requires captions on every reel", "Many people watch with the sound off"], answer: 1, why: "Captions help people watching on mute. They aren't required, but they keep viewers." },
      { q: "You want music on a business account's reel. What's safe?", options: ["Any trending film song from YouTube", "Licensed music from the app's library for business accounts", "Your friend's recording of a famous song"], answer: 1, why: "Business accounts must use licensed music; copied songs can get muted or removed." },
    ]),
  },
  "Week 2 · Creators and influencers: briefs, disclosure and permits": {
    story: "Two creators DM you on the same day. One has 500k followers and wants AED 6,000 for a reel. The other, Anu, has 18k followers in Karama and asks lots of questions about the menu. Anjali: \"Who do we pick, and what are the rules?\"",
    game: pick("Work with creators the right way.", [
      { q: "A creator with 500k followers (mostly outside the UAE) or Anu with 18k followers in Karama and real comments. Who fits the Karama lunch combo?", options: ["The 500k creator: more reach", "Anu: her audience is local and engaged", "Neither, creators never work"], answer: 1, why: "For a local restaurant, the right audience city and real engagement matter more than follower count. Most of the 500k can't come for lunch in Karama." },
      { q: "A Kochi creator gets a free sadya and posts about it. Does the post need a label in India?", options: ["No, she wasn't paid in money", "Yes: gifted posts also need a clear label like #ad or #collab that people see at once"], answer: 1, why: "ASCI's guidelines cover paid, gifted and partnered posts. The label must be clear and upfront, not hidden among hashtags." },
      { q: "Before you pay a Dubai creator to promote the restaurant, what should you check?", options: ["That she has the advertiser permit UAE Media Council rules require, and confirm current rules on the official site", "Only her follower count", "Nothing, that's her responsibility alone"], answer: 0, why: "People paid to promote on social media in the UAE need an advertiser permit. Checking protects the brand too; rules change, so confirm on the official site." },
      { q: "How do you know if Anu's reel actually brought customers?", options: ["Count the likes", "Ask Anu how it went", "A unique code like CREATOR-ANU10 or a UTM link, then count orders and cost per order"], answer: 2, why: "A unique code or link lets you count real orders from the creator. Likes and views don't tell you if anyone came to eat." },
    ]),
  },

  // ------------------------------------------------------------------ week 3
  "Week 3 · How paid ads work: objectives, auctions and budgets": {
    story: "Anjali opens the ads account: \"INR 60,000 for Kochi and AED 4,000 for Dubai every month. Last year my nephew just pressed 'Boost'. Where did the money go?\" She wants a plan.",
    game: sort("Which objective fits the goal?", "Awareness or engagement", "Leads or sales", [
      ["Make people near the new Kakkanad outlet know it exists", "L", "Reaching new people with the name: awareness."],
      ["Get catering enquiries through a form", "R", "A form fill is a lead."],
      ["Get more online orders from the website", "R", "Orders are sales."],
      ["Get more people to watch the Onam reel", "L", "Video views and reach are awareness and engagement."],
      ["Get table bookings by WhatsApp message", "R", "A booking enquiry is a lead you can count."],
      ["Grow comments and shares on a food quiz post", "L", "Comments and shares are engagement."],
    ]),
  },
  "Week 3 · Meta ads: campaigns, audiences and placements": {
    story: "Your first Meta campaign draft is ready: one ad set targeting 'all of India, 18-65'. Anjali raises an eyebrow: \"Our Edappally outlet delivers 6 km.\"",
    game: pick("Set up the Meta campaign right.", [
      { q: "Where do you set the location, budget and placements in a Meta campaign?", options: ["At the ad set level", "At the campaign level", "At the ad level"], answer: 0, why: "Campaign = objective; ad set = audience, budget, placements, schedule; ad = creative and text." },
      { q: "Which location target fits a delivery ad for Edappally?", options: ["All of Kerala", "All of India, age 18-65", "A radius of about 5-6 km around the outlet, matching the delivery area"], answer: 2, why: "Show delivery ads only to people who can order. Wider areas waste money." },
      { q: "You want people similar to your best customers. Which audience type?", options: ["Core audience by age only", "Lookalike audience"], answer: 1, why: "A lookalike finds people similar to a source audience (like a consented customer list or website buyers)." },
      { q: "Which ad type works well for catering and table bookings?", options: ["Click-to-WhatsApp messaging ads connected to Leadvyne", "Video views only", "A boosted post with no button"], answer: 0, why: "Messaging ads start a chat with the business, so a person (or a Leadvyne flow) can take the booking." },
    ]),
  },
  "Week 3 · Google Ads: search, keywords and local campaigns": {
    story: "The Kochi Google campaign spent INR 4,000 last week. You open the search terms report: 'fish curry recipe', 'restaurant jobs kochi', 'sadya catering kakkanad'... Only one of those could become a customer.",
    game: sort("Keep as a keyword, or add as a negative?", "Keep or add as keyword", "Add as negative", [
      ["sadya catering kakkanad", "L", "Someone looking to buy exactly what you sell, where you sell it."],
      ["fish curry recipe", "R", "They want to cook at home, not order."],
      ["restaurant jobs kochi", "R", "Job seekers, not diners."],
      ["kerala restaurant near me (searched in Karama)", "L", "A ready-to-eat local search for the Karama ads."],
      ["free food kochi", "R", "'Free' searches rarely become paying customers."],
      ["office lunch delivery infopark", "L", "Matches the Kakkanad lunch crowd perfectly."],
    ]),
  },
  "Week 3 · AI-run campaigns: Meta Advantage+ and Google Performance Max": {
    story: "A Meta rep tells Anjali: \"Just switch on Advantage+, the AI does everything.\" A Google email says the same about Performance Max. Anjali turns to you: \"So what's left for us to do?\"",
    game: sort("Does the AI decide this, or do you still own it?", "The AI decides", "You still own it", [
      ["Which people in Kochi see the ad today", "L", "Audience choice is what these AI systems take over."],
      ["Whether the ad shows on YouTube, Search or Maps in a PMax campaign", "L", "PMax decides where across Google's channels each ad appears."],
      ["The goal the campaign chases: booked catering, not link clicks", "R", "You set the goal. The AI chases exactly what you tell it to."],
      ["The photos, videos and headlines it has to work with", "R", "The AI can only mix the creative you give it; weak creative means weak ads."],
      ["Making sure staff test orders aren't counted as real sales", "R", "Clean conversion data is your job; the AI learns from whatever you count."],
      ["How the budget is split between placements during the day", "L", "Placement and budget split within the campaign are automated."],
    ]),
  },
  "Week 3 · Ad maths: CTR, CPC, CPM, CPA and ROAS": {
    story: "Anjali drops the October ads report on your desk: \"The agency says CTR is great. Did we actually make money?\" Out comes the calculator.",
    game: pick("Do the maths.", [
      { q: "An ad had 50,000 impressions and 750 clicks. What is the CTR?", options: ["0.75%", "15%", "1.5%"], answer: 2, why: "CTR = clicks / impressions = 750 / 50,000 = 0.015 = 1.5%." },
      { q: "Spend INR 8,000 brought 100 orders worth INR 40,000. What are the CPA and ROAS?", options: ["CPA INR 400, ROAS 0.2", "CPA INR 80, ROAS 5", "CPA INR 80, ROAS 0.2"], answer: 1, why: "CPA = 8,000 / 100 = INR 80. ROAS = revenue / spend = 40,000 / 8,000 = 5." },
      { q: "You keep 40% of each sale after food, packaging and commission. A campaign has ROAS 2. Is it making money?", options: ["Yes, it earns double", "No: break-even ROAS is 1 / 0.40 = 2.5, so ROAS 2 loses money"], answer: 1, why: "At ROAS 2, INR 100 of spend brings INR 200 of sales, which leaves INR 80 after costs: a loss of INR 20 before other overheads." },
      { q: "AED 1,200 spend, 300 clicks. What is the CPC?", options: ["AED 0.25", "AED 40", "AED 4"], answer: 2, why: "CPC = spend / clicks = 1,200 / 300 = AED 4." },
    ]),
  },
  "Week 3 · Ad policies and honest ad claims": {
    story: "Meta rejected two of your ads overnight. The agency's draft for a millet menu says 'Diabetic? Our meals will cure your sugar!' Anjali groans: \"Fix it, and fast.\"",
    game: pick("Which ad text is safe and honest?", [
      { q: "Which line for the new millet meals is acceptable?", options: ["'Diabetic? Our meals cure sugar problems.'", "'New millet meals at Kakkanad, from INR 199.'", "'Overweight? Eat with us and lose 5 kg.'"], answer: 1, why: "It describes the food and price. The others assume personal health traits and make health claims that ad policies and food rules don't allow." },
      { q: "An ad says 'No. 1 restaurant in Dubai'. You have no ranking or award to prove it. What do you do?", options: ["Change it to something true, like '4.5 stars from 900 Google reviews' (if that's the real figure)", "Keep it, everyone says that"], answer: 0, why: "Claims must be provable. Use real, current facts instead." },
      { q: "The ad says 'Lunch combo AED 22', but Talabat lists it at AED 25. What's the right fix?", options: ["Leave it, people will pay anyway", "Remove the price from Talabat", "Fix the prices so the ad, menu and Talabat all match before the ad runs"], answer: 2, why: "Every offer in an ad must be true where the customer buys. Mismatched prices are misleading and cause complaints." },
      { q: "A Dubai food influencer will post about you for a fee. What must happen?", options: ["The post is labelled as paid or a partnership, and she has the permit the UAE requires for paid promotion", "Nothing, it's her own page"], answer: 0, why: "Paid posts must be disclosed, and in the UAE people paid to advertise on social media need the right permit from the UAE Media Council." },
    ]),
  },

  // ------------------------------------------------------------------ week 4
  "Week 4 · Building a contact list with consent": {
    story: "The Leadvyne WhatsApp list has 4,200 contacts, but nobody knows where half of them came from. Anjali: \"Before we send the Onam offer, tell me which ones we're allowed to message.\"",
    game: sort("OK to add to the marketing list, or not?", "OK to add", "Don't add", [
      ["A diner who scanned the table QR and tapped 'Yes, send me weekly specials'", "L", "Clear opt-in with a stated purpose."],
      ["Numbers copied from Swiggy delivery slips", "R", "Aggregator customers never agreed to your marketing; the number was shared only to deliver the food."],
      ["A website visitor who ticked 'Send me offers on WhatsApp'", "L", "Separate, clear consent recorded on the form."],
      ["A list of 'Dubai foodies' bought from a data seller", "R", "Bought lists have no consent and damage your WhatsApp quality rating."],
      ["A catering client who said 'yes, keep me posted on menus' and it's noted in Leadvyne", "L", "Consent recorded with date and source."],
      ["Everyone in Anjali's phone contacts", "R", "Personal contacts did not agree to marketing messages."],
    ]),
  },
  "Week 4 · WhatsApp campaigns in Leadvyne": {
    story: "Anjali wants to WhatsApp the rainy-day kappa special to everyone, today, twice. You open Leadvyne and remember the rules.",
    game: pick("Send WhatsApp campaigns the right way.", [
      { q: "A customer messaged you yesterday at 3 pm. It's now 5 pm today. Can you send a free-form promo message?", options: ["Yes, they messaged recently", "No: the 24-hour window has closed, so you need an approved template"], answer: 1, why: "Free-form replies are allowed for 24 hours after the customer's last message. After that, only approved templates." },
      { q: "Which template is best?", options: ["'SALE SALE SALE!!! Visit now!!!'", "'Dear customer, kindly visit our restaurant.'", "'Hi {{1}}, kappa and fish curry is back at Edappally, INR 199 till Sunday. Reply BOOK to reserve. Reply STOP to unsubscribe.'"], answer: 2, why: "Personal, one clear offer and action, real price and date, and an easy opt-out." },
      { q: "Who should get the Karama iftar box offer (AED 25)?", options: ["The whole list, Kochi included", "Contacts tagged Karama or Dubai"], answer: 1, why: "Send by segment. Kochi customers can't use a Karama offer, and wrong messages lead to blocks." },
      { q: "How often should the list get marketing messages?", options: ["1-2 a week at most", "Every day", "Whenever Anjali has an idea"], answer: 0, why: "Too many messages lead to blocks and reports, which lower your quality rating and can limit sending." },
    ]),
  },
  "Week 4 · WhatsApp commerce: click-to-WhatsApp ads, catalogues and Flows": {
    story: "The Karama manager says: \"People see our Instagram ad, then call and ask the same five questions.\" Anjali wants the whole thing inside WhatsApp: ad, menu, booking. You open Leadvyne.",
    game: pick("Build the WhatsApp sales funnel.", [
      { q: "How do you know which ad a WhatsApp chat came from?", options: ["Ask every customer to type the ad name", "Pre-fill the first message in each click-to-WhatsApp ad, like 'Hi, I want the Karama lunch combo'", "You can't know"], answer: 1, why: "A pre-filled message (plus the ad source the platform passes on, where available) tells you which ad started the chat." },
      { q: "Your catering booking Flow asks 11 questions. What do you do?", options: ["Cut it to the fields you really need: date, guests, area, budget, name", "Keep all 11, more data is better"], answer: 0, why: "Every extra field loses people. Ask only what you need to quote; the rest can come in the call." },
      { q: "The WhatsApp catalogue shows the lunch combo at AED 20; the menu and Talabat say AED 22. What now?", options: ["Leave it, it's only AED 2", "Fix the catalogue to AED 22 so every channel matches", "Raise Talabat to AED 25"], answer: 1, why: "Prices must match everywhere. A cheaper price in the catalogue leads to arguments at the counter and looks misleading." },
      { q: "AED 300 of click-to-WhatsApp ads brought 120 chats and 18 bookings. Cost per chat and conversion rate?", options: ["AED 16.67 a chat, 6.7%", "AED 2.50 a chat, 15%", "AED 2.50 a chat, 6.7%"], answer: 1, why: "Cost per chat = 300 / 120 = AED 2.50. Conversion rate = 18 / 120 = 15%." },
    ]),
  },
  "Week 4 · Email campaigns that get opened": {
    story: "Twelve Infopark companies asked about Christmas team lunches last year. Anjali wants an email to them this week. Your subject line draft: 'AMAZING OFFER INSIDE!!!'",
    game: sort("Helps the email work, or hurts it?", "Helps", "Hurts", [
      ["Subject: 'Christmas lunch for your team, from AED 35 a head'", "L", "Specific, honest and short."],
      ["Sending to a bought list of 10,000 office emails", "R", "No consent, many bounces and spam reports damage deliverability."],
      ["One clear 'Get a quote' button", "L", "One action makes it easy to respond."],
      ["No unsubscribe link, so fewer people leave", "R", "An unsubscribe link is required; hiding it causes spam complaints."],
      ["Sending from your own domain, not a free Gmail address", "L", "Your own domain builds trust and deliverability."],
      ["Putting the whole offer inside one big image with no text", "R", "Images may not load and can look like spam; use real text too."],
    ]),
  },
  "Week 4 · Offers, coupons and campaign results": {
    story: "The Onam campaign is over. Anjali asks: \"Did WhatsApp or email bring more sadya orders? And did the discount eat our profit?\"",
    game: pick("Offers and results.", [
      { q: "A meal sells for INR 250 and food costs INR 100. After a 20% discount, how many times the orders do you need to earn the same profit?", options: ["1.2 times", "2 times", "1.5 times"], answer: 2, why: "Profit per meal falls from INR 150 to INR 100 (250 - 50 - 100). 150 / 100 = 1.5 times the orders." },
      { q: "Why use WA-ONAM, EM-ONAM and IG-ONAM instead of one code?", options: ["To see which channel brought each order", "Because codes must be different by law"], answer: 0, why: "Separate codes show what each channel earned, so next time you put effort where it works." },
      { q: "2,700 WhatsApp messages delivered, 135 coupons used, average bill INR 600. What revenue came from it?", options: ["INR 81,000", "INR 16,200", "INR 1,620,000"], answer: 0, why: "135 x 600 = INR 81,000. The redemption rate is 135 / 2,700 = 5%." },
      { q: "Which offer is usually kinder to margin?", options: ["A free payasam with any meal this week", "30% off the whole bill"], answer: 0, why: "A free dessert costs only its food cost, while 30% off removes a large share of every bill." },
    ]),
  },

  // ------------------------------------------------------------------ week 5
  "Week 5 · Website and SEO basics: pages, keywords and speed": {
    story: "You open the Spice Route Kitchen website on your phone. The menu is a blurry PDF photo, the Talabat button goes nowhere, and the banner takes 9 seconds to load. Anjali also searched 'kerala catering kochi' and found Malabar Express, not you. \"Fix the basics first.\"",
    game: sort("Helps visitors and Google, or drives them away?", "Helps", "Drives away", [
      ["Menu with prices as text, readable on a phone", "L", "Visitors (and Google) can read it fast."],
      ["A 4 MB banner photo that loads slowly on mobile data", "R", "Slow pages lose visitors; compress images."],
      ["Page title 'Kerala Sadya & Wedding Catering in Kochi | Spice Route Kitchen'", "L", "Main keyword, place and brand at a good length."],
      ["The same contact page for all four outlets with one phone number", "R", "Each outlet needs its own page with address, hours, map and phone."],
      ["A catering page with a short enquiry form", "L", "Catering is high value; a simple form brings leads."],
      ["Repeating 'best catering kochi' ten times in the first paragraph", "R", "Keyword stuffing reads badly and Google treats it as spam."],
    ]),
  },
  "Week 5 · Google Business Profile and reviews": {
    story: "The Karama Google profile still shows Ramadan hours from last year, and 12 reviews have no reply. One 1-star review says 'Worst biryani, go to Malabar Express' from an account that only reviews Malabar Express.",
    game: pick("Handle the profile and the reviews.", [
      { q: "Someone suggests renaming the profile 'Spice Route Kitchen Best Biryani Karama Dubai'. Good idea?", options: ["Yes, keywords help ranking", "No: the name must match the real signboard; stuffing keywords breaks Google's rules"], answer: 1, why: "Adding keywords to the business name can get the profile suspended. Use the real name." },
      { q: "A customer writes: 'Biryani was cold and delivery took 70 minutes.' Best reply?", options: ["'That's not true, our biryani is always hot.'", "No reply, to avoid drawing attention", "'Sorry, Shameer, cold biryani isn't what we want for you. Please WhatsApp us on [number] so we can make it right.'"], answer: 2, why: "Thank by name, apologise, be specific and move details to a private chat. Never argue." },
      { q: "The suspicious 1-star review looks like it came from a rival. What do you do?", options: ["Post five 5-star reviews to push it down", "Reply calmly and report it through the profile's tools", "Reply accusing Malabar Express"], answer: 1, why: "Report suspected fake reviews and reply politely. Fake positive reviews or public accusations make it worse." },
      { q: "How should you ask for reviews?", options: ["Ask every customer the same way, with a QR card or thank-you message", "Only ask customers who look happy, and give them 10% off for 5 stars"], answer: 0, why: "Selective asking ('review gating') and rewards for good ratings break review rules. Ask everyone the same way." },
    ]),
  },
  "Week 5 · Tracking: UTMs, GA4 and first-party conversion data": {
    story: "GA4 says 70% of website visits are 'direct', and Meta claims 180 catering form sends while Leadvyne shows 120 leads. Anjali: \"Which numbers can I trust?\" Time to fix the tracking.",
    game: sort("Good tracking habit, or a mistake?", "Good habit", "Mistake", [
      ["Adding utm_source=whatsapp to links in WhatsApp broadcasts", "L", "Now GA4 knows the visit came from WhatsApp."],
      ["Naming the campaign 'Onam' in one link, 'onam_2026' in another and 'ONAM' in a third", "R", "Inconsistent names split one campaign into three lines."],
      ["Sending the same event ID with the Meta Pixel and the Conversions API", "L", "Meta can then count each order once instead of twice."],
      ["Leaving staff test orders in the conversion data", "R", "Fake conversions mislead you and teach the ad AI the wrong thing. Remove them."],
      ["Turning on Google enhanced conversions with consent and a privacy notice", "L", "Hashed first-party data helps Google match conversions, used lawfully."],
      ["Logging 'how did you hear about us?' for catering bookings in Leadvyne", "L", "Offline results are first-party data too."],
    ]),
  },
  "Week 5 · The monthly marketing report": {
    story: "First monthly report day. Last month's report was 14 pages of screenshots. Anjali: \"I read the first page. Give me one page that tells me what to do.\"",
    game: sort("Belongs on page one, or in the appendix (or nowhere)?", "Page one", "Appendix or leave out", [
      ["Catering leads 46, up from 31, target 40", "L", "A business result compared with last month and the target."],
      ["Screenshots of every single post", "R", "Detail for the appendix, if at all."],
      ["Karama Google CPA rose from AED 38 to AED 61; action: add negatives and pause 2 keywords", "L", "A problem with a number and an action."],
      ["Total revenue: INR 3.2 lakh + AED 18,000 = 3,38,000", "R", "Never add INR and AED; this total is meaningless."],
      ["3 wins, 3 problems, 3 actions for next month", "L", "The 'so what' Anjali needs to decide."],
      ["A list of every hashtag used", "R", "Not something the founder decides on."],
    ]),
  },

  // ------------------------------------------------------------------ week 6
  "Week 6 · What AI can and can't do in marketing": {
    story: "Term 2 starts. Anjali has seen a video of a 'one-click AI marketing team'. \"Can we fire the agency and let AI do everything?\" You've done the job by hand. Now you know what to hand over.",
    game: sort("Good job for AI, or keep it human?", "AI helps a lot", "Keep it human", [
      ["Drafting 30 caption ideas for next month", "L", "Fast first drafts; you edit and check."],
      ["Deciding whether to answer a food-poisoning complaint publicly", "R", "Serious, legal and reputational: a person decides."],
      ["Grouping 400 reviews into themes", "L", "AI summarises at scale; you spot-check."],
      ["Approving a INR 20,000 increase in ad spend", "R", "Spending money is a human decision."],
      ["Making 10 resized versions of one design", "L", "Canva's Magic Resize does it in seconds."],
      ["Choosing the brand's positioning against Malabar Express", "R", "Strategy needs knowledge of the business and the founder's choices."],
    ]),
  },
  "Week 6 · Prompting for marketers and the brand voice file": {
    story: "You asked AI for 'Instagram captions for our restaurant'. It wrote about pizza, said 'best in the world' and invented a 50% offer. Time to prompt properly.",
    game: pick("Write prompts that work.", [
      { q: "Which prompt will get better captions for the Karama lunch combo?", options: ["'Write captions for our restaurant.'", "'You write for a Kerala restaurant in Karama. Voice: warm, honest. Facts: lunch combo AED 22, 12-3 pm. 5 captions, max 40 words, one CTA, no best claims.'"], answer: 1, why: "Role, context, facts, task and rules give the AI what it needs. A vague prompt gives generic, invented output." },
      { q: "Why add 'Use only the facts given; mark anything unsure as [CHECK]'?", options: ["It reduces invented prices and dates, and flags what you must verify", "It makes the AI write longer"], answer: 0, why: "AI fills gaps with guesses. This rule makes its gaps visible." },
      { q: "What belongs in the brand voice file?", options: ["Voice words with dos and don'ts, banned words, 3 example posts and a dated facts sheet", "Customer phone numbers", "Ad account passwords"], answer: 0, why: "The voice file tells AI how the brand sounds and what's true. Personal data and passwords never go in prompts." },
      { q: "The facts sheet in the voice file was last updated 5 months ago. What's the risk?", options: ["Old prices and hours end up in new posts", "None, AI will fix old facts"], answer: 0, why: "AI repeats what you give it. Update the facts sheet whenever prices, hours or menus change." },
    ]),
  },
  "Week 6 · AI customer profiles from reviews and comments": {
    story: "You've exported 640 Google, Zomato and Talabat reviews plus 300 Instagram comments. Reading them all would take two days. Anjali: \"Use AI, but tell me what's really true.\"",
    game: pick("Get real insights from reviews with AI.", [
      { q: "What do you do before pasting reviews into a public AI tool?", options: ["Nothing, reviews are public anyway", "Remove names, phone numbers and order details, using labels like Customer 1"], answer: 1, why: "Don't feed personal data into public AI tools; anonymise first. DMs and WhatsApp replies are not public at all." },
      { q: "AI says 35% of Karama reviews mention 'home food'. How do you check it?", options: ["Count that theme yourself in the sheet and spot-check 20 random reviews", "Trust it, AI is good at counting", "Ask the AI if it's sure"], answer: 0, why: "AI can miscount or misread. A quick recount and sample check tells you if the number is safe to use." },
      { q: "A drafted profile says 'Dubai customers mostly come for weekend brunch'. No review mentions brunch. What now?", options: ["Keep it, it sounds right", "Remove it, it has no evidence"], answer: 1, why: "Profiles must rest on evidence. Unsupported claims lead to wrong ads." },
      { q: "18% of Karama reviews mention 'tastes like home'. How do you use it?", options: ["Ignore it, 18% is small", "Test 'tastes like home' as an ad and caption angle for Dubai", "Change the whole menu"], answer: 1, why: "A theme many customers mention unprompted is a strong message to test in ads." },
    ]),
  },
  "Week 6 · Checking AI output, privacy and disclosure": {
    story: "AI wrote a great Christmas post overnight. It also says the Karama outlet is open 24 hours, offers 'free delivery anywhere in Dubai', and features an AI-made family cheering at a table.",
    game: sort("Passes the 6-point check, or must be fixed?", "Passes", "Fix before posting", [
      ["'Karama open 24 hours' (real hours: 11 am-11 pm)", "R", "A wrong fact. Check every time and detail against the facts sheet."],
      ["'Christmas lunch at Fort Kochi, INR 349' (matches the menu)", "L", "The price and outlet match the facts sheet."],
      ["An AI-made 'happy customer family' shown as real diners", "R", "Presenting AI people as real customers misleads."],
      ["Arabic caption checked by the Karama manager, a fluent speaker", "L", "Translation checked by a fluent person."],
      ["'Free delivery anywhere in Dubai' (no such offer)", "R", "An invented offer you can't honour."],
      ["A cleaned photo of the real Christmas plum cake", "L", "Real product, honestly shown."],
    ]),
  },

  // ------------------------------------------------------------------ week 7
  "Week 7 · AI content calendar": {
    story: "It's the 24th and next month's calendar is blank. Last month it took you two full days. Today you have the brand voice file, the festival list, last month's top posts, and AI.",
    game: pick("Build the AI calendar well.", [
      { q: "Which inputs give the best AI calendar?", options: ["Voice file, pillars, profiles, the month's dates, offers, facts sheet and last month's best formats", "Just 'make a content calendar for a restaurant'", "Malabar Express's calendar to copy"], answer: 0, why: "Good inputs give relevant, on-brand plans. Copying a rival isn't a strategy." },
      { q: "The AI calendar has 14 offer posts out of 22. What do you do?", options: ["Rebalance toward about 80% value and fun, 20% selling", "Keep it, offers sell"], answer: 0, why: "Too much selling tires followers and lowers reach. Fix the mix." },
      { q: "AI scheduled a Vishu post for the Karama page only. What's the problem?", options: ["Nothing", "Vishu should go to Kochi too (and suits Malayalis in Dubai as well)"], answer: 1, why: "Check that festivals land on the right city's pages. Vishu matters to Kerala audiences in both places." },
      { q: "Last month 'kitchen at 6 am' reels got 3 times the average reach. What should the calendar do?", options: ["Plan more of that format, with new dishes and angles", "Avoid repeating it"], answer: 0, why: "Use your own results as input: repeat winning formats with fresh content." },
    ]),
  },
  "Week 7 · AI images and design with Canva AI": {
    story: "Riya is busy with a wedding client. You need 12 designs for the New Year week. Canva AI could do it in an hour, but Anjali reminds you: \"Our food must look like our food.\"",
    game: sort("Honest use of Canva AI, or not?", "Honest use", "Not OK", [
      ["Magic Eraser removes a stray tissue from a real biryani photo", "L", "Cleaning the photo; the food is unchanged."],
      ["An AI-generated tower of prawns 'from our kitchen' that you don't serve", "R", "Fake food misleads customers."],
      ["Magic Resize turns one approved post into story and Google sizes", "L", "Pure time-saver, same honest content."],
      ["AI-made 'award winner 2026' badge on the post", "R", "An invented award is a false claim."],
      ["AI festive background behind a real photo of the dish", "L", "Decoration is fine; the food itself is real."],
      ["Making the porotta portion look double its real size", "R", "Exaggerated portions lead to complaints and break trust."],
    ]),
  },
  "Week 7 · AI video, avatars and voice: CapCut and HeyGen": {
    story: "You filmed 40 clips of the Karama iftar prep. The Dubai team edits in CapCut; the Kochi team can't, as it's blocked in India. Meanwhile Anjali wants Chef Babu's 'AI twin' to explain catering in four languages by Thursday.",
    game: sort("Good AI video workflow, or a problem?", "Good workflow", "Problem", [
      ["Running auto captions, then fixing every dish name by hand", "L", "Auto captions get names like 'karimeen pollichathu' wrong."],
      ["Posting the auto-translated Arabic subtitles without anyone checking", "R", "A fluent person must check translations."],
      ["Kochi team editing the same reel in VN, InShot or Canva video", "L", "Same steps, a tool that's available in India."],
      ["Cloning Chef Babu's voice from an old interview without asking him", "R", "A person's face and voice need their clear written consent first."],
      ["A 30-second stock-avatar explainer on how to order catering, in four languages", "L", "A good use: simple information, no pretending to be a real person."],
      ["An AI avatar presented as a 'real customer' praising the biryani", "R", "Presenting an AI person as a real customer is deceptive."],
    ]),
  },
  "Week 7 · AI creative at scale: 20-50 ad variants a week": {
    story: "Your ads have run the same three creatives for six weeks and CTR keeps falling. Anjali: \"Malabar Express changes their ads every week. Can you make 30 new ones by Thursday?\" With AI, you can, if you build a system.",
    game: pick("Run the creative production line.", [
      { q: "You have 3 concepts, 5 hooks and 2 formats (9:16 video and 4:5 image). How many variants does the grid give?", options: ["10", "15", "30"], answer: 2, why: "3 x 5 x 2 = 30 variants. A grid makes sure you test real differences, not random ones." },
      { q: "Which file name lets you trace results back to the creative?", options: ["final_FINAL_new2.mp4", "2027-01_KRM_lunch_hook3_916_v1", "ad.mp4"], answer: 1, why: "Month, outlet, concept, hook, format and version in the name let you match every result to what was in the ad." },
      { q: "The AI creative judge scores a variant 3+2+4+5+3 = 17 out of 25. What do you do?", options: ["Ship it now", "Fix it (the clarity and hook scores are weak), then judge again", "Drop it"], answer: 1, why: "15-19 means fix. Here clarity (2) and hook (3) are the weak points; improve them before launch." },
      { q: "Which job should AI image tools NOT do for Spice Route ads?", options: ["Festive backgrounds around a real photo of the dish", "Making the dish itself, shown as 'from our kitchen'", "Resizing an approved ad into story and feed sizes"], answer: 1, why: "Food in ads must be the real dish. AI can decorate and resize, but faking the food misleads customers." },
    ]),
  },
  "Week 7 · Brand guardrails for AI-made content": {
    story: "Week three of AI creative. Ads now come out in four languages and five tools. One Arabic ad uses a slang word the Karama manager calls \"embarrassing\", and an Onam post has the wrong logo colours. Anjali: \"We need rules that every tool follows.\"",
    game: sort("Follows the brand guardrails, or breaks them?", "Follows", "Breaks", [
      ["Loading the brand voice file and banned-claims list into every AI tool", "L", "The same rules go into every tool, so output starts on-brand."],
      ["An AI-made 'Ramadan offer' post showing people eating at noon on a Dubai street", "R", "Not respectful during fasting hours; Ramadan content focuses on iftar and suhoor."],
      ["A glossary that spells appam, puttu and karimeen the same way every time", "L", "Consistent dish names look professional and help search."],
      ["Stretching the logo to fit a wide banner", "R", "The logo is never stretched; use the approved versions."],
      ["New price claims going live after one quick check by the intern", "R", "New claims and prices need Anjali's approval under the approval levels."],
      ["Logging which tool made each ad and who checked it", "L", "An audit trail lets you find and fix every copy if something goes wrong."],
    ]),
  },

  // ------------------------------------------------------------------ week 8
  "Week 8 · AI ad copy in three languages": {
    story: "Dubai catering is quiet. Anjali wants ads in English, Malayalam and Arabic for office lunches, and fresh Google headlines for Kochi. AI gives you 60 options in a minute. Which are safe to upload?",
    game: pick("Use AI ad copy well.", [
      { q: "AI wrote the Google headline 'Authentic Kerala Office Lunch Boxes Dubai'. What must you check first?", options: ["Nothing, AI knows the limits", "The length: Google headlines allow 30 characters, and this is longer"], answer: 1, why: "This headline is 41 characters. AI often miscounts, so check with =LEN() before uploading." },
      { q: "AI wrote '4.8 stars from 3,000 reviews'. The real Karama profile has 4.4 from 860 reviews. What now?", options: ["Use the real figure or remove the claim", "Keep it, close enough"], answer: 0, why: "Invented ratings are false claims. Use only true, current numbers." },
      { q: "Which angle suits the Dubai office catering profile best?", options: ["'Cheap food for students'", "'Party all night!'", "'Hot Kerala lunch boxes for your team, delivered on time in Bur Dubai and Karama'"], answer: 2, why: "It speaks to the office buyer's need: reliable, tasty team lunches." },
      { q: "The Arabic ad version came from AI. Who checks it?", options: ["A fluent Arabic speaker, before it runs", "No one, Arabic speakers will understand"], answer: 0, why: "A wrong word in an ad embarrasses the brand. A fluent person checks every translation." },
    ]),
  },
  "Week 8 · Working with Advantage+ and Performance Max": {
    story: "The Advantage+ campaign reports ROAS 5.5 and Anjali wants to double it. You open Leadvyne and see many of those 'new' orders came from regulars who order every Friday anyway.",
    game: pick("Feed the AI well, and read it honestly.", [
      { q: "What should a Kochi delivery Advantage+ campaign optimise for?", options: ["Link clicks", "Purchases (orders), counted once through the Pixel and Conversions API", "Page likes"], answer: 1, why: "The AI chases the goal you set. Clicks and likes bring people who don't order." },
      { q: "Advantage+ reports INR 1,10,000 revenue on INR 20,000 spend. Leadvyne shows INR 44,000 came from weekly regulars. What is the ROAS from new customers?", options: ["5.5", "2.2", "3.3"], answer: 2, why: "Reported ROAS = 1,10,000 / 20,000 = 5.5. New-customer revenue = 1,10,000 - 44,000 = 66,000, so 66,000 / 20,000 = 3.3." },
      { q: "A PMax catering campaign has only 2 images and no video. What's the best next step?", options: ["Fill every asset type: several images, short videos, headlines, grouped by theme", "Leave it, the AI will manage", "Turn it off"], answer: 0, why: "PMax mixes the assets you give it across many channels. Missing formats limit where and how well it can show." },
      { q: "After 3 days the new Advantage+ campaign looks weak. What do you do?", options: ["Change the audience and budget every day", "Delete it", "Let it learn for 1-2 weeks unless it breaks the budget rules"], answer: 2, why: "AI-run campaigns need time and data to learn. Constant changes restart learning; the written budget rules still protect you." },
    ]),
  },
  "Week 8 · Weekly creative tests that give a real answer": {
    story: "The agency says Ad B 'won' after one day because it got more clicks. You look closer: Ad A has more orders, and the test changed the image, the offer and the audience at once. Anjali: \"Set up a proper weekly test.\"",
    game: pick("Run fair weekly tests.", [
      { q: "Which is a proper A/B test?", options: ["The same ad and audience, only the hook changes", "Ad A vs Ad B with a different image, offer and audience", "Ad A this month, Ad B next month"], answer: 0, why: "Change one thing at a time, at the same time, so you know what made the difference." },
      { q: "For an orders campaign, which metric decides the winner?", options: ["CTR", "Likes", "CPA or ROAS"], answer: 2, why: "You want orders at a good cost. A high CTR can still mean expensive orders." },
      { q: "After 2 days, Ad A has 6 orders and Ad B has 4. What do you do?", options: ["Declare A the winner and scale it", "Keep the test running until there's enough data"], answer: 1, why: "Small numbers swing by chance. Wait for more days and more results before deciding." },
      { q: "This week's creative test puts 5 new variants in an ad set. What else must be in it?", options: ["Nothing else", "The current best ad as the control, with the same budget, audience and goal", "Last month's worst ad, for contrast"], answer: 1, why: "The control shows whether the new variants are actually better than what already works." },
    ]),
  },
  "Week 8 · Budget rules, reading results and scaling": {
    story: "Last weekend an ad spent INR 4,500 with zero orders because the Kakkanad outlet was closed for a gas leak repair. Anjali: \"Never again. Set rules, and show me how you'll scale what works.\"",
    game: sort("Safe budget rule or habit, or risky?", "Safe", "Risky", [
      ["Pause an ad that spends INR 1,500 with no order", "L", "Stops waste early, with a clear limit."],
      ["Double the budget every day that ROAS is above 3, with no cap", "R", "No cap and big jumps: it can overspend and reset learning."],
      ["Raise budget 20% if ROAS is above 4 for 3 days, max INR 2,500 a day, and email me", "L", "Small steps, a cap and a notification."],
      ["Let the rule run for months without checking it", "R", "Rules can't see outlet closures or bad news; review weekly."],
      ["Asking AI to show its formulas and checking 3 rows of its ROAS table by hand", "L", "AI can divide the wrong columns; a quick check catches it."],
      ["Raising a winning ad set's budget five times overnight", "R", "Big jumps can restart learning and push costs up. Scale in about 20% steps."],
    ]),
  },

  // ------------------------------------------------------------------ week 9
  "Week 9 · Mapping customer journeys": {
    story: "A wedding planner enquired about catering for 600 guests on Instagram. Nobody replied for three days and she booked Malabar Express. Anjali is furious: \"Map every journey. No more lost leads.\"",
    game: sort("Good journey design, or a gap?", "Good design", "Gap", [
      ["Catering enquiry gets an instant reply with the menu and 3 questions", "L", "Fast response keeps the lead warm."],
      ["The journey keeps sending offers after the customer books", "R", "It needs an exit when the goal is reached."],
      ["A complaint reply goes straight to a person", "L", "Complaints and money matters need humans."],
      ["No 'STOP' handling in the lapsed-customer journey", "R", "Every journey must stop on opt-out."],
      ["A 'we miss you' offer after 60 days with no order", "L", "A clear trigger and goal for win-back."],
      ["A catering quote for 800 guests sent by a bot with no human review", "R", "Big quotes need a person to check prices and dates."],
    ]),
  },
  "Week 9 · Automated WhatsApp journeys in Leadvyne": {
    story: "You're building the welcome journey in Leadvyne. Every diner who scans the table QR and opts in should get a welcome, the menu, and a first-visit offer, but no spam.",
    game: pick("Build the Leadvyne journey.", [
      { q: "What should trigger the welcome journey?", options: ["Any phone number in the billing system", "A contact joining through the table QR with consent recorded"], answer: 1, why: "Start journeys only for contacts who opted in, at the moment they opt in." },
      { q: "A contact replies STOP in the middle of the journey. What happens?", options: ["Leadvyne stops the journey and marks them opted out", "The journey continues, it's automated"], answer: 0, why: "Every journey needs an opt-out exit, honoured at once." },
      { q: "When should the catering follow-up journey stop?", options: ["After 10 reminders", "Never", "When the deal moves to Booked, the customer says no, or opts out"], answer: 2, why: "Exits on goal reached or 'no' stop annoying people who already decided." },
      { q: "Before going live, how do you test it?", options: ["Run it on your own and a colleague's number, checking names, links, outlet details and timing", "Send it to the whole list and see"], answer: 0, why: "Test with internal numbers first; a mistake sent to 4,000 people can't be undone." },
    ]),
  },
  "Week 9 · WhatsApp AI chat agents: answer, qualify and hand off": {
    story: "It's 11 pm and 14 WhatsApp messages are waiting: menu questions, a wedding enquiry, an allergy question and one angry customer. Anjali: \"Can the Leadvyne AI agent handle nights?\" Some of it, yes.",
    game: sort("Can the AI agent handle it, or must it hand over to a person?", "Agent answers", "Hand to a person", [
      ["'What time does the Karama outlet close on Friday?'", "L", "A fact from the knowledge base: the agent answers."],
      ["'Is the payasam safe for my son's nut allergy?'", "R", "Allergy and food safety questions go to a person; a wrong answer can harm someone."],
      ["'Show me the lunch combos'", "L", "The agent can send the catalogue."],
      ["'I found a hair in my biryani and I want a refund'", "R", "Complaints and refunds need a person."],
      ["'I want to book a table for 6 on Saturday at Edappally'", "L", "The agent starts the booking Flow and confirms the details."],
      ["'We need catering for 800 guests at a wedding in Kakkanad'", "R", "Big catering goes to the catering manager after the agent collects the basics."],
    ]),
  },
  "Week 9 · AI agents for marketing work: build and supervise one": {
    story: "Mondays eat your morning: reading ad exports, writing the report, spotting the ad that wasted money. You sketch an agent in n8n: read the sheet, call an LLM, send you a WhatsApp alert. Anjali: \"Fine, but who's in charge, you or the robot?\"",
    game: pick("Build agents you can trust.", [
      { q: "The ad watchdog agent sees an ad with CPA above the limit for 3 days. What should it do?", options: ["Pause the ad and raise another ad's budget on its own", "Send you an alert with the numbers and a suggested action; you decide", "Nothing until Friday"], answer: 1, why: "Agents draft and alert; a person approves anything that spends or saves money. That keeps mistakes small." },
      { q: "Yesterday an ad spent INR 1,800 for 12 orders. The watchdog limit is CPA INR 150. Should it alert?", options: ["No, CPA is INR 150, not above the limit", "Yes, CPA is INR 180"], answer: 0, why: "CPA = spend / orders = 1,800 / 12 = INR 150. That equals the limit, so a rule of 'above INR 150' does not fire." },
      { q: "Where do you keep the LLM API key for your n8n agent?", options: ["In the n8n credentials store, never in a shared sheet or a prompt", "In the WhatsApp group so the team can use it", "In the agent's prompt text"], answer: 0, why: "API keys cost money and give access. Keep them in the tool's secure credentials, shared with no one who doesn't need them." },
      { q: "The comment-reply agent has run for a month without problems. How often do you check it?", options: ["Never again, it works", "A sample of its replies every week, plus the error log", "Only when a customer complains"], answer: 1, why: "Agents drift when menus, prices and platforms change. A weekly sample check catches problems before customers do." },
    ]),
  },
  "Week 9 · Email automation and connecting tools": {
    story: "Catering form enquiries land in an inbox nobody checks on Fridays, and Anjali's accountant, a friend and the old agency each recommend a different email tool. You plan one email tool and an n8n flow: form to Leadvyne to the catering manager's WhatsApp. Anjali: \"And if it breaks?\"",
    game: pick("Connect tools safely.", [
      { q: "The website form has a 'Send me offers' tick box. What should the automation do with it?", options: ["Ignore it and add everyone to the offer list", "Pass it to Leadvyne and add the contact to marketing lists only if ticked"], answer: 1, why: "Carry the consent field with the data. Only consented contacts get marketing." },
      { q: "How will you know if the form automation stops working?", options: ["Turn on error notifications and check run history weekly", "Customers will complain eventually"], answer: 0, why: "Broken automations lose leads silently. Alerts and checks catch it early." },
      { q: "The business already runs its accounts and CRM on Zoho. Which email tool makes most sense to try first?", options: ["Zoho Marketing Plus, since it fits the tools already in use", "All three at once with separate lists", "A bought list in Mailchimp"], answer: 0, why: "One tool that fits the existing set-up keeps consent and unsubscribes in one place. Several tools cause duplicate sends." },
      { q: "Why write a short document for each automation?", options: ["So anyone can see the trigger, steps, owner and what to do if it fails", "Zapier requires it"], answer: 0, why: "When you're on leave, someone else must be able to fix it." },
    ]),
  },

  // ------------------------------------------------------------------ week 10
  "Week 10 · How AI search chooses which businesses to mention": {
    story: "Anjali's nephew asks ChatGPT for 'the best Kerala restaurant in Karama'. It names Malabar Express and two others. Not Spice Route. Anjali, quietly: \"We have better reviews. Why doesn't the AI know us?\"",
    game: pick("Understand how AI answers choose.", [
      { q: "What is the goal of AEO or GEO?", options: ["Buying the top spot in ChatGPT answers", "Being the business AI answers mention, describe correctly and cite", "Getting more Instagram followers"], answer: 1, why: "AEO and GEO are about being found, understood and trusted by AI answers. You can't buy a mention the way you buy an ad." },
      { q: "Perplexity cites a Dubai food guide that featured Malabar Express. What does that tell you?", options: ["Mentions on trusted sites are one source AI answers use; earn genuine coverage too", "Pay a blog to write a fake 'best of' list", "Nothing useful"], answer: 0, why: "AI tools read and cite trusted sources. Genuine coverage helps; paid fake lists are dishonest and can backfire." },
      { q: "Google's AI answer says the Karama outlet closes at 10 pm. It really closes at 11:30 pm. Where do you fix it first?", options: ["Post a comment under the AI answer", "Wait for Google to notice", "The Google Business Profile and the website, so the facts match everywhere"], answer: 2, why: "AI answers draw on your profile and pages. Fix the facts at the source, everywhere they appear." },
      { q: "How do you track whether AI tools mention Spice Route?", options: ["Ask the same 10 customer questions in 4 AI tools each month and log the answers and sources", "Check Instagram likes", "Ask the AI once and assume it never changes"], answer: 0, why: "AI answers vary by tool and change over time. A fixed monthly question set shows real progress." },
    ]),
  },
  "Week 10 · FAQ pages, structured data and facts AI can quote": {
    story: "You read 300 WhatsApp chats and find the same questions again and again: parking, veg options, sadya dates, catering minimums. None are answered on the website. An SEO freelancer also offers 200 AI pages for every area name. Anjali: \"What do we actually build?\"",
    game: sort("Helps AI answers and customers, or hurts?", "Helps", "Hurts", [
      ["'Yes, we deliver to Kakkanad from 11 am to 10 pm through Swiggy and Zomato.'", "L", "A direct, factual answer an AI can quote."],
      ["200 near-identical AI pages: 'best Kerala restaurant in [area]'", "R", "Mass-produced pages made only to rank can be treated as spam."],
      ["Restaurant schema with the real address, phone, hours and menu link", "L", "Structured data tells machines the facts clearly."],
      ["FAQPage schema with answers that aren't shown on the page", "R", "Markup must match what visitors can see."],
      ["A catering FAQ with the real minimum order and areas served, checked by a person", "L", "Real, checked facts answer real questions."],
      ["Copying Malabar Express's FAQ and changing the name", "R", "Copied content is dishonest and adds nothing."],
    ]),
  },
  "Week 10 · The AI-search audit: website, profiles, listings and mentions": {
    story: "Anjali heard 'AI can do an SEO audit in 5 minutes'. You try it: AI returns 40 problems. Some are real, some don't exist on your site, and it missed that the Karama phone number is different on Talabat. Time for a proper AI-search audit.",
    game: sort("Do it first (high impact, low effort), or later?", "Fix first", "Later or check first", [
      ["Fix the Karama phone number that differs on Google and Talabat", "L", "Wrong contact details confuse customers and AI answers, and it's a quick fix."],
      ["Rewrite all 30 old blog posts", "R", "Big effort, unclear impact. Plan it later."],
      ["Add a direct-answer FAQ block to the Karama page", "L", "Answers real questions AI tools are asked, in an hour's work."],
      ["An AI-flagged issue you can't find on the real page", "R", "Confirm in Search Console or the page before acting; AI may have invented it."],
      ["Update the old Ramadan hours on the Karama Google profile", "L", "Wrong hours spread into AI answers; a 5-minute fix."],
      ["Rebuild the whole website in a new platform", "R", "Huge effort; fix the basics first."],
    ]),
  },
  "Week 10 · AI review replies and reputation": {
    story: "Fifty new reviews this week across four outlets. AI drafts replies in seconds. Then you see one draft: 'Sorry, the chef has fixed the oven now.' There was no oven problem.",
    game: pick("Reply to reviews with AI, safely.", [
      { q: "AI's draft says 'the chef has fixed the oven'. Nobody mentioned an oven. What do you do?", options: ["Post it, it sounds caring", "Remove the invented detail before posting"], answer: 1, why: "AI invents details to sound specific. Replies must contain only facts." },
      { q: "Which review should never get an AI reply without Anjali seeing it?", options: ["'My son got sick after eating your prawns.'", "'Lovely appam, will come again!'", "'Great service at Kakkanad.'"], answer: 0, why: "Health and safety complaints need the founder and careful handling." },
      { q: "Someone suggests using AI to write positive reviews to balance bad ones. Your answer?", options: ["Only a few, with different styles", "No: fake reviews break platform rules and the law; reply well and ask real customers"], answer: 1, why: "Fake reviews are fake whether a person or AI writes them." },
      { q: "What should the monthly AI review summary give Anjali?", options: ["Complaint themes per outlet with counts, e.g. 'Fort Kochi: 9 of 31 reviews mention slow weekend service'", "A list of every reviewer's name and phone"], answer: 0, why: "Themes with numbers lead to fixes. Personal data isn't needed." },
    ]),
  },
  "Week 10 · SEO and landing pages with AI": {
    story: "The Dubai office-catering ads send people to the home page, where they see the dinner menu and a Fort Kochi photo. You'll fix the SEO basics and build a landing page that does one job.",
    game: sort("Belongs on the catering landing page, or not?", "Belongs", "Leave off", [
      ["Headline: 'Kerala lunch boxes for your office, from AED 22'", "L", "Matches the ad and the offer."],
      ["Links to every page of the website in a big menu", "R", "Distractions pull visitors away from the one action."],
      ["Short form: name, phone, date, guests, consent tick box", "L", "Simple and captures consent."],
      ["A form with 15 questions, including salary", "R", "Long, nosy forms kill conversions."],
      ["Real photos of past office orders and genuine reviews", "L", "Honest proof builds trust."],
      ["'Trusted by 10,000 companies' (it's 40)", "R", "A false claim; use the real number."],
    ]),
  },

  // ------------------------------------------------------------------ week 11
  "Week 11 · The Looker Studio dashboard: data in, pages and formulas": {
    story: "Monday mornings you used to copy numbers from six tools for 3 hours. Now your Looker Studio draft has 23 charts, seven colours and a pie chart of hashtags. Anjali opens it on her phone: \"Where's the number I need?\"",
    game: pick("Build a dashboard Anjali will use.", [
      { q: "What goes top-left on the overview page?", options: ["The most important numbers: spend, orders or leads, revenue, CPA, ROAS vs last period", "A hashtag pie chart", "The logo, very large"], answer: 0, why: "The founder should see the key results first." },
      { q: "How should ROAS be calculated for a month in Looker Studio?", options: ["SUM(revenue) / SUM(spend)", "Average of the daily ROAS values"], answer: 0, why: "Sum first, then divide. Averaging ratios gives equal weight to small and big days, which is wrong." },
      { q: "Anjali wants to see only Dubai. What do you add?", options: ["A separate dashboard per city", "A city filter (and keep currencies apart)"], answer: 1, why: "A filter lets one dashboard serve both cities." },
      { q: "What tells Anjali whether the data is fresh?", options: ["A 'last updated' note on the dashboard", "Nothing, dashboards are always live"], answer: 0, why: "Sheet-based sources update only when refreshed. Show the update time." },
    ]),
  },
  "Week 11 · AI insights: what changed and why": {
    story: "This week Karama orders fell 30%. You paste the dashboard table into AI. It confidently says: 'Because Malabar Express launched a discount.' Did they? Before Anjali reads it, you check.",
    game: pick("Turn data into honest insights.", [
      { q: "AI blames a rival's discount for the drop. You find no such discount. What do you write?", options: ["Keep AI's reason, it sounds likely", "'Reason unclear, checking outlet hours, Talabat status and ad links'"], answer: 1, why: "Never pass a guess off as a fact. Say what you're checking." },
      { q: "Karama orders were zero on one day. The calendar shows a public holiday closure. What is it?", options: ["The real cause for that day, and not a marketing problem", "A sign the ads failed"], answer: 0, why: "Check the calendar first: a closure explains a zero day." },
      { q: "Which prompt gets more useful insights?", options: ["'Analyse this.'", "'Compare with last week: the 5 biggest changes in CPA, ROAS, orders and leads by city and outlet, with numbers, possible reasons and how to check each.'"], answer: 1, why: "A clear task with metrics, comparisons and checks gives focused, testable insights." },
      { q: "What does a good weekly summary to Anjali contain?", options: ["3 key numbers, 2 things that worked, 1 problem, next week's actions", "Every chart from the dashboard pasted in"], answer: 0, why: "Short, numbered and action-focused: she can decide in two minutes." },
    ]),
  },
  "Week 11 · Measuring honestly: holdout tests and what attribution can't tell you": {
    story: "Meta, Google and WhatsApp together claim 310 orders this month. The POS shows 220 orders in total, including walk-ins. Anjali: \"So which marketing actually worked?\" The honest answer starts with: \"Let's test it.\"",
    game: pick("Measure honestly.", [
      { q: "Win-back test: 1,800 messaged, 126 ordered (7%). 200 held out, 8 ordered (4%). About how many orders did the message really add?", options: ["126", "54", "8"], answer: 1, why: "The lift is 7% - 4% = 3 percentage points. 1,800 x 3% = 54 extra orders. The other 72 would probably have ordered anyway." },
      { q: "Why do platform-reported orders add up to more than real orders?", options: ["Each platform gives itself credit for orders that touched its ads, so the same order is counted more than once", "The POS is broken", "Customers order twice"], answer: 0, why: "Attribution is each platform's view. Several can claim the same sale." },
      { q: "A client asks why leads dropped, and you've only checked half the data. What do you say?", options: ["Guess the most likely reason confidently", "'We don't know yet. Here's what we know, what we're checking, and when we'll have an answer.'", "Blame the platform"], answer: 1, why: "An honest 'we don't know yet' with a plan builds trust. A confident guess that turns out wrong destroys it." },
      { q: "How can a small restaurant test whether Meta ads in one area add orders?", options: ["Pause or cut ads in one comparable area for 2-3 weeks and compare its orders with similar areas", "Trust Meta's ROAS", "Double the budget everywhere"], answer: 0, why: "A geo holdout gives a rough but real answer about what the ads add. Platform ROAS can't tell you what would have happened anyway." },
    ]),
  },
  "Week 11 · The AI marketing officer's week": {
    story: "Three months ago you didn't know what ROAS meant. Now Anjali asks you to plan your own week and the capstone campaign. \"Show me what one person with AI can run.\"",
    game: sort("Monday routine, or later in the week?", "Monday", "Later in the week", [
      ["Check the dashboard and send the AI insights summary to Anjali", "L", "Start the week knowing what happened."],
      ["Film a batch of 8 reels at Fort Kochi", "R", "Filming is a mid-week block (Wednesday in the plan)."],
      ["Adjust ad budgets using the written rules", "L", "React to last week's results early."],
      ["Send the weekend WhatsApp offer to the Karama segment", "R", "Friday, before the weekend."],
      ["Check the automation run history for errors", "L", "Catch broken flows before they lose leads."],
      ["Draft next week's content with AI and schedule it", "R", "Tuesday's job in the routine."],
    ]),
  },

  // ------------------------------------------------------------------ week 12
  "Week 12 · What changed this month: keeping up with platforms": {
    story: "A reel goes viral claiming 'Instagram now hides posts with more than 5 hashtags'. The intern wants to delete all hashtags today. Meanwhile Meta has renamed a campaign setting you use. Anjali: \"How do you keep up without panicking?\"",
    game: sort("Good way to keep up, or a risky habit?", "Good habit", "Risky habit", [
      ["Reading the official Google Ads and Meta for Business updates every Friday for 20 minutes", "L", "Official sources first, on a fixed habit."],
      ["Changing every campaign the day a creator posts a new 'hack'", "R", "Social media hacks are rumours until an official source or your own test confirms them."],
      ["Testing a new feature against your current set-up for 1-2 weeks on the same budget", "L", "Judge new features on CPA or ROAS, not on the promise."],
      ["Keeping a 'what changed' log: date, change, effect on us, action", "L", "The team knows what changed and why you acted."],
      ["Assuming last year's WhatsApp and influencer rules still apply", "R", "Rules in India and the UAE are still changing; re-check each quarter."],
      ["Ignoring all updates because 'the basics never change'", "R", "Basics last, but feature and policy changes can break campaigns."],
    ]),
  },
  "Week 12 · Preparing for Google Ads and Meta certifications": {
    story: "A Dubai agency job ad says 'Google Ads and Meta certification preferred'. Anjali: \"Do it. But remember, the certificate gets you the interview; your campaign results get you the job.\"",
    game: pick("Plan your certifications.", [
      { q: "Where do you take Google Ads certifications?", options: ["Google Skillshop", "Meta Blueprint", "Any website that sells exam answers"], answer: 0, why: "Google's official certifications are on Skillshop. Buying answers is cheating and proves nothing." },
      { q: "What does a certification prove, compared with your portfolio?", options: ["That you know the platform; the portfolio shows you can get results", "Everything an employer needs", "Nothing at all"], answer: 0, why: "Employers like both: certifications show platform knowledge, a live campaign with real numbers shows skill." },
      { q: "An exam question asks the 'best' bidding choice for a business wanting more sales. How do you answer?", options: ["Pick what your cousin's agency does", "Read the business goal first and choose the platform's recommended practice", "Always choose the cheapest option"], answer: 1, why: "Platform exams test their recommended practice for the stated goal." },
      { q: "You read that the Meta exam fee changed last month. What do you do before booking?", options: ["Trust the blog post", "Confirm the current exam, fee and rules on Meta's official certification page", "Skip the exam"], answer: 1, why: "Names, exams and fees change. Always confirm on the official page." },
    ]),
  },
  "Week 12 · Your portfolio, certifications and job roles": {
    story: "Your capstone is done: a real ₹4,000 campaign for a Kakkanad bakery, with real numbers. Anjali: \"Now turn three months of work into something an employer can see in two minutes.\"",
    game: sort("Strong portfolio piece, or weak?", "Strong", "Weak", [
      ["A one-page case study: problem, what you did, real numbers, what you couldn't measure", "L", "Clear, honest and quick to read."],
      ["Screenshots of 40 posts with no numbers or context", "R", "Volume without results tells an employer nothing."],
      ["The WhatsApp funnel: ad > chat > Flow > booking, with cost per chat and bookings", "L", "Shows a real working system with numbers."],
      ["A dashboard screenshot that shows customers' phone numbers", "R", "Never share personal data; remove it first."],
      ["The AI-search audit with the 10 AI questions before and after the fixes", "L", "Shows a new, in-demand skill with proof."],
      ["Claiming 'ROAS 12x' when the campaign's real ROAS was 3", "R", "Inflated numbers get caught in interviews and end trust."],
    ]),
  },
};

// Spot-the-mistake challenges, attached to suitable lessons.
const CHALLENGES = {
  "Week 1 · Competitors and honest marketing rules": spot("Your intern's marketing ideas for next month. One breaks the honest-marketing rules. Tap it.", ["Idea", "Channel"], [
    ["Reel: how Chef Babu picks fish at Fort Kochi harbour", "Instagram"],
    ["QR card on tables asking every diner for a Google review", "Google Business Profile"],
    ["Ask staff families to post 5-star reviews this week", "Google and Zomato"],
    ["WhatsApp offer to contacts who opted in at the counter", "Leadvyne"],
    ["Compare our catering menu with Malabar Express privately to find a gap", "Internal"],
  ], 2, "Reviews from staff or their families to lift the rating are fake reviews. Platforms remove them and can penalise the listing. Asking every real diner the same way is fine."),
  "Week 3 · How paid ads work: objectives, auctions and budgets": spot("The draft budget split for Kochi's INR 60,000. One line is wrong. Tap it.", ["Line", "INR"], [
    ["Meta: reels and offers", "30,000"],
    ["Google: search", "18,000"],
    ["Google: local", "7,000"],
    ["Testing", "5,000"],
    ["Total", "62,000"],
  ], 4, "30,000 + 18,000 + 7,000 + 5,000 = 60,000, not 62,000. The plan matches the budget; the total line was added wrongly."),
  "Week 3 · Ad maths: CTR, CPC, CPM, CPA and ROAS": spot("The agency's report. One CTR is wrong. Tap it.", ["Ad set", "Impressions", "Clicks", "CTR"], [
    ["Edappally lunch", "40,000", "600", "1.5%"],
    ["Fort Kochi tourists", "25,000", "500", "2.0%"],
    ["Kakkanad office", "60,000", "720", "1.8%"],
    ["Karama families", "32,000", "640", "2.0%"],
  ], 2, "720 / 60,000 = 0.012 = 1.2%, not 1.8%. The others are right: 600/40,000 = 1.5%, 500/25,000 = 2.0%, 640/32,000 = 2.0%."),
  "Week 4 · WhatsApp campaigns in Leadvyne": spot("Tonight's Karama broadcast list in Leadvyne. One contact must not get the offer. Tap it.", ["Contact", "Outlet tag", "How they joined", "Marketing opt-in"], [
    ["Customer 101", "Karama", "Table QR card, tapped 'Yes, send me weekly specials'", "Yes, 3 Nov"],
    ["Customer 102", "Karama", "Website form, ticked 'Send me offers on WhatsApp'", "Yes, 9 Nov"],
    ["Customer 103", "Karama", "Chatted after a click-to-WhatsApp ad, asked about prices, never replied YES to offers", "Not recorded"],
    ["Customer 104", "Karama", "Catering client, said 'keep me posted on menus', noted in Leadvyne", "Yes, 21 Oct"],
    ["Customer 105", "Karama", "Replied YES to 'Can we send you 1-2 offers a week?' in a booking chat", "Yes, 15 Nov"],
  ], 2, "Starting a chat from an ad is not consent to marketing. Customer 103 never agreed to offers, so they must be left out until they say yes. The others all opted in, with a date and source recorded."),
  "Week 4 · Email campaigns that get opened": spot("Last quarter's email results. One open rate is wrong. Tap it.", ["Campaign", "Delivered", "Opens", "Open rate"], [
    ["Onam catering", "1,960", "588", "30%"],
    ["Christmas team lunch", "2,400", "600", "25%"],
    ["Office lunch boxes", "800", "240", "20%"],
    ["Wedding season", "500", "150", "30%"],
  ], 2, "240 / 800 = 0.30 = 30%, not 20%. Open rate = opens / delivered."),
  "Week 5 · The monthly marketing report": spot("November's Kochi channel table. One ROAS is wrong. Tap it.", ["Channel", "Spend (INR)", "Revenue (INR)", "ROAS"], [
    ["Meta ads", "33,000", "1,32,000", "4.0"],
    ["Google ads", "22,000", "66,000", "3.0"],
    ["WhatsApp (Leadvyne)", "4,000", "81,000", "20.25"],
    ["Influencer post", "5,000", "10,000", "5.0"],
  ], 3, "ROAS = revenue / spend = 10,000 / 5,000 = 2.0, not 5.0. That's below a break-even ROAS of 2.5 at a 40% margin, so the influencer post lost money."),
  "Week 6 · AI customer profiles from reviews and comments": spot("AI's theme table for 120 Karama reviews. One share is wrong. Tap it.", ["Theme", "Reviews mentioning", "Share of 120"], [
    ["Tastes like home", "30", "25%"],
    ["Price and value", "24", "20%"],
    ["Delivery time", "18", "15%"],
    ["Parking", "12", "20%"],
    ["Staff friendliness", "6", "5%"],
  ], 3, "12 / 120 = 10%, not 20%. A recount catches it; a wrong share could push parking up the priority list by mistake."),
  "Week 8 · Working with Advantage+ and Performance Max": spot("Last month's AI-run campaigns report. One ROAS is wrong. Tap it.", ["Campaign", "Spend (INR)", "Revenue (INR)", "ROAS"], [
    ["Advantage+ sales: Kochi delivery", "20,000", "1,10,000", "5.5"],
    ["Advantage+ sales: Edappally catering", "8,000", "36,000", "4.5"],
    ["Performance Max: Kochi catering", "12,000", "30,000", "2.5"],
    ["Advantage+ sales: Kakkanad breakfast", "6,000", "21,000", "4.5"],
  ], 3, "ROAS = revenue / spend = 21,000 / 6,000 = 3.5, not 4.5. The others are right: 1,10,000 / 20,000 = 5.5, 36,000 / 8,000 = 4.5 and 30,000 / 12,000 = 2.5. And remember: reported ROAS still includes regulars who would have ordered anyway."),
  "Week 8 · Weekly creative tests that give a real answer": spot("The Karama ad test. One CPA is wrong. Tap it.", ["Ad", "Spend (AED)", "Orders", "CPA (AED)"], [
    ["Hook: 'taste of home'", "600", "40", "15"],
    ["Offer: 'AED 22 combo'", "600", "50", "12"],
    ["Hook: 'lunch in 20 minutes'", "450", "30", "15"],
    ["Offer: 'free payasam'", "450", "25", "15"],
  ], 3, "450 / 25 = AED 18, not 15. CPA = spend / orders. The other rows are right: 600/40 = 15, 600/50 = 12, 450/30 = 15."),
  "Week 10 · The AI-search audit: website, profiles, listings and mentions": spot("The AI-search audit for the Karama outlet. One suggested fix is wrong. Tap it.", ["Problem found", "Suggested fix"], [
    ["Hours on Google differ from the website", "Update both to the real hours, including Ramadan hours"],
    ["No FAQ on the Karama page", "Add 5 real questions with direct answers and matching FAQPage schema"],
    ["Talabat shows an old phone number", "Correct it to the outlet's real number"],
    ["Few recent reviews on the Karama profile", "Offer 10% off to every customer who leaves a 5-star review"],
    ["Menu only as a PDF photo", "Add the menu as text with prices"],
  ], 3, "Rewarding only 5-star reviews breaks Google's review rules and can get reviews removed or the profile penalised. The honest fix: ask every customer the same way, with a QR card or a WhatsApp thank-you message."),
  "Week 10 · SEO and landing pages with AI": spot("Facts: plates INR 449-899, 50-2,000 guests, 4.4 on Google, open since 2015. AI drafted the page. One line is invented. Tap it.", ["Section", "AI-drafted text"], [
    ["Headline", "Kerala wedding sadya for 50 to 2,000 guests"],
    ["Price", "Plates from INR 449"],
    ["Proof", "Rated 4.4 on Google"],
    ["About", "Serving Kochi since 2005"],
    ["Action", "WhatsApp us for a free quote"],
  ], 3, "Spice Route Kitchen has been open since 2015, not 2005. AI invents details like years and numbers, so check every line against the facts sheet."),
  "Week 11 · The Looker Studio dashboard: data in, pages and formulas": spot("The Kochi outlet table on the dashboard. One figure is wrong. Tap it.", ["Outlet", "Spend (INR)", "Revenue (INR)", "ROAS"], [
    ["Edappally", "12,000", "54,000", "4.5"],
    ["Fort Kochi", "8,000", "28,000", "3.5"],
    ["Kakkanad", "10,000", "30,000", "3.0"],
    ["Total Kochi", "30,000", "1,12,000", "3.67"],
  ], 3, "Total ROAS = 1,12,000 / 30,000 = 3.73. 3.67 is the plain average of 4.5, 3.5 and 3.0, which ignores that outlets spent different amounts. Sum first, then divide."),
};
for (const [title, c] of Object.entries(CHALLENGES)) if (MKT_PLAY[title]) MKT_PLAY[title].challenge = c;
