# Aii Academy portal (prototype)

**Orchestrating Data with Intelligence** · [aiiacademy.in](https://aiiacademy.in)

![Aii Academy](assets/aii-academy-logo.png)

A clickable front-end prototype of the Aii Academy portal. Open `index.html` in any browser; no build step or server is needed.

## Files

- `index.html`: all pages and styles
- `js/app.js`: routing, checkout, mentor chat and the 15 tools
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
| Main | `#home`, `#courses` (5 courses), `#mentor`, `#path`, `#passport`, `#earn`, `#business` |
| Payments | `#checkout`, `#payment-success`, `#payment-failed` |
| Tools hub | `#tools`, `#skill-score` |
| 15 tools | `#simoffice`, `#daily-check`, `#coach`, `#path`, `#careers`, `#passport`, `#money`, `#roleplay`, `#mentor` (WhatsApp micro-learning and Malayalam tutor), `#parents`, `#wellbeing`, `#tools` (live curriculum updates), `#startup`, `#earn` (local business projects) |

## What is demo only

- All names, messages, tasks, scores and prices are sample content.
- The mentor, role-play coach and investor panel use scripted replies. In production they call an LLM API with course content (RAG).
- Payments are simulated. Nothing is charged.

## Making payments live

Never collect card details on this page. Use each gateway's hosted checkout:

1. **India, Razorpay:** create an order on your server (Orders API) and open Razorpay Checkout with the order id. Verify the payment signature on the server before marking the learner as enrolled.
2. **UAE, Stripe:** create a Checkout Session on your server and redirect to it. Confirm the payment with a webhook (`checkout.session.completed`).
3. **UAE, Tabby:** create a session through Tabby's API and redirect; confirm with Tabby's webhook.
4. After confirmation, send the WhatsApp welcome message through Leadvyne and create the learner's lab account.

Keep API secret keys on the server only.

## Suggested next steps

1. Move pages into a Next.js app with a real login.
2. Connect Leadvyne for the learner record and WhatsApp flows.
3. Connect the LLM API for the mentor, tutor, role-play coach and SimOffice boss.
4. Add the database: learners, skills, passport, wallet, payments.
