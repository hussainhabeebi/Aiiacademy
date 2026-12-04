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
- The enrolment form is not yet connected to a back end: submitting shows the confirmation page but does not send the details anywhere.

## Enrolment and fees

There is no online payment. The enrolment page shows the course fee, any coupon, and GST (India, 18%) or VAT (UAE, 5%), then the amount payable. The learner submits their details and gets a reference number. The Aii Academy team then contacts them on WhatsApp, collects the fee manually and confirms the seat.

To make enrolments reach the team, connect the form's submit handler (`#pay` in `js/app.js`) to one of:

1. Leadvyne (learner record plus WhatsApp follow-up), or
2. a form endpoint or Google Sheet, or
3. a prefilled WhatsApp message to the academy's number (`https://wa.me/<number>?text=...`).

Online gateways (Razorpay for India, Stripe or Tabby for the UAE) can be added later through each gateway's hosted checkout, with secret keys kept on a server.

## Suggested next steps

1. Move pages into a Next.js app with a real login.
2. Connect Leadvyne for the learner record and WhatsApp flows.
3. Connect the LLM API for the mentor, tutor, role-play coach and SimOffice boss.
4. Add the database: learners, skills, passport, wallet, enrolments and fee records.
