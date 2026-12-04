# Aii Academy portal (prototype)

**Orchestrating Data with Intelligence** · [aiiacademy.in](https://aiiacademy.in)

![Aii Academy](assets/aii-academy-logo.png)

A clickable front-end prototype of the Aii Academy portal. Open `index.html` in any browser; no build step or server is needed.

## Files

- `index.html`: all pages and styles
- `js/app.js`: routing, enrolment form, mentor chat and the 15 tools
- `assets/`: logo (PNG badge, SVG lockup) and favicon
- `CNAME`: custom domain `aiiacademy.in` for GitHub Pages
- `README.md`: this file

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
- Enrolments and business requests are delivered only as WhatsApp messages the user sends; nothing is stored on a server yet.

## Enrolment and fees

There is no online payment. The enrolment page shows the course fee, any coupon, and GST (India, 18%) or VAT (UAE, 5%), then the amount payable. The learner submits their details and gets a reference number. The Aii Academy team then contacts them on WhatsApp, collects the fee manually and confirms the seat.

Submitting the form opens WhatsApp with the enrolment filled in (reference, name, contact, course and plan, country, coupon, GSTIN or TRN, amount payable, note), addressed to the academy's number **+91 92920 04435**. The learner presses send. The "For business" request form works the same way. To change the number, edit `WA` in `js/app.js` and the `wa.me` links in `index.html`.

Later, the form can also save each enrolment to Leadvyne or a sheet, so nothing depends on the learner pressing send.

Online gateways (Razorpay for India, Stripe or Tabby for the UAE) can be added later through each gateway's hosted checkout, with secret keys kept on a server.

## Suggested next steps

1. Move pages into a Next.js app with a real login.
2. Connect Leadvyne for the learner record and WhatsApp flows.
3. Connect the LLM API for the mentor, tutor, role-play coach and SimOffice boss.
4. Add the database: learners, skills, passport, wallet, enrolments and fee records.
