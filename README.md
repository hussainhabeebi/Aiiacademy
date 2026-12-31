# Aii Academy portal (prototype)

**Orchestrating Data with Intelligence** · [aiiacademy.in](https://aiiacademy.in)

![Aii Academy](assets/aii-academy-logo.png)

The Aii Academy website, admin console (LMS backend) and student portal. Hosted as a Cloudflare Worker with static assets and a D1 database. There is no build step.

- Website: `/`
- Admin console: `/admin/`
- Student portal: `/student/`
- API: `/api/...` (served by the Worker)

## Files

- `public/`: everything served to browsers
  - `index.html`, `js/app.js`: the public website (pages, enrolment form, the 15 tool demos). Dark cinematic design: neural-network hero canvas, scroll reveals, a phone preview of the student app. On phones it behaves like an app: compact top bar, bottom tab bar (Home, Courses, Enrol, Tools, Business), swipe carousels and page transitions. Course outlines, lab companies and bosses live in `CO` in `js/app.js`.
  - `courses/ai-accounts-officer/`: the course's own landing page (syllabus, fees, enrolment form). `courses/course.css` and `courses/course.js` are shared, ready for the other four courses. To add one: create its folder and page, add it to `PAGE` in `js/app.js` and to `sitemap()` in the API
  - `js/enrol.js`: **fees, tax, coupons and payment options for the whole public site**, and the enrolment request. Change prices here only
  - `js/people.js`: trainers and student stories for the course pages. Their sections stay hidden until you add real entries
  - `css/site.css`: the public site's styles
  - `manifest.webmanifest`: lets visitors add the site to their home screen as an app
  - `admin/`: admin console (`index.html`, `admin.js`, `admin.css`)
  - `student/`: student portal
  - `assets/`: logo and favicon
  - `_headers`: security headers; keeps admin and student pages out of search engines
- `src/worker.js`: Worker entry; sends `/api/*` to the API and serves everything else from `public/`
- `functions/api/[[path]].js`: the API (admin, student and public routes)
- `lib/`: shared server code (`util.js`: passwords, encryption, validation; `schema.js`: database tables and starter courses)
- `wrangler.toml`: Worker settings (entry, static assets in `public/`, D1 database binding, `MAIL_FROM`)
- `migrations/0001_init.sql`: the database schema, for reference (the API creates the tables itself)

## Brand

- Primary colour: royal purple `#420490` (lavender `#b9a0f5` in dark mode)
- Display font: Outfit; text font: Instrument Sans
- Logo mark: white four-point star on a purple disc

## Pages (open with the # link)

| Area | Pages |
| --- | --- |
| Main | `#home`, `#courses` (5 courses), `#features` (full feature list), `#mentor`, `#path`, `#passport`, `#earn`, `#business` |
| Enrolment | `#checkout` (enrolment form with fee summary), `#enrolled` (reference and next steps) |
| Tools hub | `#tools`, `#skill-score` |
| 15 tools | `#simoffice`, `#daily-check`, `#coach`, `#path`, `#careers`, `#passport`, `#money`, `#roleplay`, `#mentor` (WhatsApp micro-learning and Malayalam tutor), `#parents`, `#wellbeing`, `#tools` (live curriculum updates), `#startup`, `#earn` (local business projects) |

## What is demo only

- All names, messages, tasks, scores and prices are sample content.
- The mentor, role-play coach and investor panel use scripted replies. In production they call an LLM API with course content (RAG).
- Enrolments are saved to the admin console (once the backend is set up) and also sent as a WhatsApp message. Business requests are sent only on WhatsApp.

## Enrolment and fees

There is no online payment. The enrolment page shows the course fee, any coupon, and GST (India, 18%) or VAT (UAE, 5%), then the amount payable. The learner submits their details and gets a reference number. The Aii Academy team then contacts them on WhatsApp, collects the fee manually and confirms the seat.

Submitting the form opens WhatsApp with the enrolment filled in (reference, name, contact, course and plan, country, coupon, GSTIN or TRN, amount payable, note), addressed to the academy's number **+91 92920 04435**. The learner presses send. The "For business" request form works the same way. To change the number, edit `wa` in `public/js/enrol.js` and the `wa.me` links in `public/index.html` and `public/courses/`.

Later, the form can also save each enrolment to Leadvyne or a sheet, so nothing depends on the learner pressing send.

Online gateways (Razorpay for India, Stripe or Tabby for the UAE) can be added later through each gateway's hosted checkout, with secret keys kept on a server.

## Admin backend setup (Cloudflare, one time)

1. **Build settings and database.** In the Worker's **Settings → Build**, leave the build command empty and set the deploy command to `npx wrangler deploy`. `wrangler.toml` in the repo sets the Worker entry (`src/worker.js`), the static files (`public/`) and connects the D1 database `aiiacademy` (id `4b0eb84d-ba0f-4669-81e5-214470d046c5`) as `DB`, for production and preview. While this file exists, change bindings in the file, not in the dashboard. The tables are created automatically on first use.
2. **Secrets.** In **Settings → Variables and Secrets**, add two **encrypted** variables (type Secret) for Production:
   - `ADMIN_SETUP_KEY`: any long password you choose. It is needed once, to create the owner account.
   - `ENCRYPTION_KEY`: a long random string (at least 32 characters). It encrypts the AI API keys stored in the database. **Never change or lose it**, or saved AI keys can no longer be read and must be added again.
3. **Redeploy** (push a commit, or retry the latest build), so the binding and secrets take effect. Under **Settings → Domains & Routes**, add `aiiacademy.in` (and `www.aiiacademy.in`) as custom domains of the Worker.
4. Open `https://aiiacademy.in/admin/`, enter the setup key, and create the owner account. The five courses are added with Term 1 and Term 2 and their modules (as drafts).

### AI Accounts Officer curriculum and AI live labs

The full 12-week AI Accounts Officer course is in `lib/curriculum/acc.js`: Term 1 = weeks 1-5 (accounting basics and core, Excel, Power BI), Term 2 = weeks 6-12 (AI, OCR, receivables and payables, VAT and GST, n8n, Tally and ERPNext, AI accountant workflow, capstone). It starts with an **intro** (how the course works, job opportunities, time saved with AI, and a live orientation). Each week has lessons, **two live classes** (explain, practise together, explore), an **AI live lab** and **AI daily checks**: 108 modules in all.

- New installs get it automatically. On an existing site, open Admin → Courses → AI Accounts Officer and press **Load full curriculum**. It replaces that course's modules (fees stay).
- Live classes: edit the module and put the class link (later the recording) in the video URL field; students see a "Join the live class" button.
- AI live labs, AI tasks and AI checks: the module's content is the brief the AI follows (roles, data, how to mark). Students don't see the brief, only the summary and a start button. Edit the content to change the lab.
- Turn labs on in Admin → AI & tokens: an active **Anthropic** key, the models (default Claude Haiku 5.5, the lowest-cost current model), the monthly budget, and **Turn on AI live labs**. Labs pause when the month's estimated spend reaches the budget; each student can send 80 lab messages a day. Also set a spend limit in the Anthropic Console.

### Student portal: story lessons, games, XP and Ask Aii

- **Today** (home): greeting, study streak, XP and career level (Junior Clerk → Bookkeeper → Accounts Executive → Senior Accountant → AI Accounts Officer), "continue where you left off", a daily 5-minute practice, the next live class and a progress ring for every week. **Course** lists the weeks and modules with ticks; **Profile** has stats and the password change. On phones the tabs sit at the bottom.
- **Story-card lessons**: each lesson plays as full-screen cards (tap or swipe), opening with a scene at the lab company (Rahim, owner of Al Noor Trading, Dubai, and Noor Traders, Kochi) and ending with a game: **swipe to sort** (left or right, with an explanation for every card) or **balance the books** (drag accounts to the debit and credit sides of a scale). Stories and games for all 56 lessons are in `lib/curriculum/acc-play.js`; edit one in the admin console (module → "Interactive story and game (JSON)").
- **XP**: lesson 10 (+2 per correct answer, up to 6), live class 20, AI lab or task 30, AI check 15, project 100, daily practice 5 + 2 per correct answer (once a day). Students mark live classes, labs and checks done themselves. Progress is kept by module title, so reloading the curriculum keeps it.
- **Ask Aii**: a floating tutor on every screen that knows the lesson the student is on, with quick buttons (explain simply, shop example, Malayalam, quiz me). It uses the mentor model, the same daily message limit and monthly budget as the labs, and opens for students with a confirmed enrolment (or full access). It never sees lab, task or check briefs, so it can't hand out answers.

### Five full courses, each with its own lab office

All five courses have a full 12-week curriculum in `lib/curriculum/` (Term 1 weeks 1-5 by hand, Term 2 weeks 6-12 with AI and automation, week 12 capstone): lessons with story cards and games, two live classes a week, an AI live lab, daily AI checks, AI boss tasks and spot-the-mistake challenges. Each course has its own lab company and boss (`office` in the curriculum file), used by the story cards, Ask Aii, the AI labs, AI-made questions and the inbox job simulation:

| Course | Lab company | Boss |
| --- | --- | --- |
| AI Accounts Officer (`acc`) | Al Noor Trading, Dubai and Kochi | Rahim, owner |
| AI Sales Officer (`sal`) | Zaha Smart Homes, Dubai and Kochi | Meera Nair, sales manager |
| AI Marketing Officer (`mkt`) | Spice Route Kitchen, Kochi and Dubai | Anjali Menon, founder |
| AI Business Manager (`biz`) | Coastline Furniture, Kochi and Sharjah | Thomas Varghese, MD |
| AI Startup Consultant (`sup`) | LaunchPad Studio, Kochi and Dubai | Sara Al Mansoori, senior partner |

Games: swipe to sort, **make the call** (pick the best option in a situation), balance the books (accounts), and spot the mistake. On an existing site, open each course in the admin console and press **Load full curriculum** once (students' progress is kept, matched by module title).

### Learning science built into the portal

- **Spaced repetition**: every game question is a review card in Leitner boxes (wrong → back tomorrow; right → 3, 7, 14, then 30 days; a right answer marked "guessing" doesn't move up). Daily practice serves due cards first, mixed across lessons (interleaving), and Today has a "Review my weak cards" button.
- **Confidence rating**: after each answer the student taps Sure / Not sure / Guessing. Wrong while sure is a **blind spot**: it comes back first and is flagged to the coach.
- **Worked example → faded steps**: in journal-entry games the first entry is shown solved, the second has the debit filled in, then the student does whole entries.
- **Guess first** (productive failure): a no-score question before the lesson; the result screen says whether the guess was right.
- **Spot the mistake**: 11 lessons end with a bonus challenge (a ledger with one wrong line). Edit them in the module's play JSON (`challenge`).
- **Explain it in your own words** after each lesson: compare with the model answer, or "Ask Aii to check" for AI feedback. Ask Aii also has **Let me teach you** (the AI plays a confused beginner) and answers in a Socratic way.
- **AI-made questions**: "5 new AI questions like these" writes fresh situations for a lesson's game (validated before they're shown; not saved as review cards).
- **Adaptive AI**: Ask Aii, the AI labs and Rahim's inbox receive the student's weak and strong lessons and pitch tasks accordingly.
- **Rahim's inbox**: a daily job simulation; Rahim sends a realistic request with data and a deadline, pushes back, then scores the work.
- **Mastery learning** (off by default; Admin → Settings → Learning): Week N lessons open only after 80%+ (5 of 6) in every game of the week before.
- **Motivation**: streak warning on days without study and one **streak freeze** per week, "N items left to finish Week X", surprise bonus XP, badges, a skill map, a portfolio of finished labs and projects, and an opt-in weekly **batch leaderboard** (first name and initial only).
- **Weekly reflection** (+10 XP) when a week's lessons are done: learned, still confused, where I'll use it.
- **Admin → Learning insights**: per student lessons, game score, mastery, streak, blind spots, weak topics and flags (inactive, struggling, blind spots) with a WhatsApp button; the batch's hardest questions; what students say confuses them; lesson completion.

After deploying, press **Load full curriculum** on the course once to add the spot-the-mistake challenges.

### Email login codes (Resend)

Students and staff can sign in with a 6-digit code sent to their email (password login still works). Email is configured at worker level, not in the database:

1. Create a free account at resend.com. Under **Domains**, add `aiiacademy.in` and add the DNS records it shows (in Cloudflare DNS). Wait until the domain shows **Verified**.
2. In Resend, **API Keys → Create API key** with "Sending access".
3. In Cloudflare **Workers & Pages → aiiacademy → Settings → Variables and Secrets**, add a **Secret** `RESEND_API_KEY` with that key (Production, and Preview if you want codes there too).
4. `MAIL_FROM` is already set in `wrangler.toml` to `Aii Academy <login@aiiacademy.in>`. To change the sender, edit it there (the domain must be the one verified in Resend). Optional: add `MAIL_REPLY_TO` to `[vars]`.
5. Redeploy. Admin → **Settings → Email login codes** shows Connected; press **Send test email to me**.

Codes expire after 10 minutes, work once, and die after 5 wrong tries. Each email can request 3 codes per 15 minutes. Only active staff and students with portal access receive a code; the reply is the same either way, so the form does not reveal who is registered.

### What the admin console does

| Area | What you can do |
| --- | --- |
| Dashboard | New registrations, active students, open enrolments, fees collected and outstanding, setup checklist |
| Students | Website registrations arrive as **pending**. Search and filter, edit details, **give portal access** (generates a password and a ready WhatsApp message), reset password, suspend, mark completed |
| Enrolments & fees | Course, term, plan, batch, amount payable; **record manual payments** (UPI, bank, cash, card, cheque) with reference; paid, part paid, unpaid |
| Batches | Course, term, live or self-paced, dates, seats, coach, schedule |
| Courses | Courses with **Term 1 and Term 2**, term length, fees (INR, AED), tools and ERP systems; **modules** (lesson, lab, AI boss task, check, live class, project) with content, video link, tools; draft or published |
| AI & tokens | Add API keys for Anthropic (Claude), OpenAI or Google (Gemini), **encrypted at rest**, shown only as the last 4 characters; test a key; choose the model for the mentor, grader and role-play; monthly budget and this month's AI spend; switch AI live labs on or off |
| Staff | Owner, admin and coach roles; add staff, reset passwords, disable accounts |
| Settings | Academy name, WhatsApp number, GST and VAT rates; email (Resend) status and test email; change your password |
| Activity log | Who did what, and when |

Students sign in at `/student/` with an email code or password, and see their confirmed courses, batch, published modules and fee balance.

### Security notes

- Passwords are hashed (PBKDF2-SHA256). Sessions are HttpOnly, Secure, SameSite=Strict cookies. Logins are throttled after 8 failed attempts in 15 minutes.
- AI keys are encrypted with AES-GCM using `ENCRYPTION_KEY`; the key is decrypted only on the server, to call the provider.
- Admin roles are checked on every API call. Coaches can view but not change data, and cannot see AI keys.
- Also set a spending limit in each AI provider's console.

### Run locally

```bash
printf 'ADMIN_SETUP_KEY=dev-setup-key\nENCRYPTION_KEY=dev-encryption-key-change-me-0123456789\n' > .dev.vars
npx wrangler dev
```

Then open http://localhost:8788/admin/. To try email codes locally, add `RESEND_API_KEY=...` to `.dev.vars` (`MAIL_FROM` comes from `wrangler.toml`). `.dev.vars` and `.wrangler/` are git-ignored.

## Suggested next steps

1. Connect the AI mentor, grader and role-play coach to the stored AI key and the published module content.
2. Have the public Courses page and enrolment form read courses and fees from the database.
3. Connect Leadvyne for WhatsApp messages (access details, reminders, fee follow-up).
4. Add skill tracking, lab submissions and the skill passport to the database.
