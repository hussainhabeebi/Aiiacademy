// AI live labs: a student chats with Claude, which runs the module's brief (lab, task or check).
// Uses the active Anthropic key from the admin console, the models chosen on the AI page,
// a per-student daily message limit and the monthly budget.
import { HttpError, decrypt } from "./util.js";

const DAILY_LIMIT = 80; // student messages per day
const MAX_TURNS = 40; // messages kept in one lab conversation
const MAX_CHARS = 4000; // per student message

// USD per million tokens [input, output]. Unknown models are priced as the most expensive listed, to stay under budget.
const PRICES = {
  "claude-haiku-4-5": [1, 5],
  "claude-haiku-5-5": [0.1, 0.5],
  "claude-sonnet-5-5": [2, 10],
  "claude-sonnet-5": [2, 10],
  "claude-sonnet-4-6": [3, 15],
  "claude-opus-5-5": [4, 20],
  "claude-opus-5": [5, 25],
};
const priceOf = (model) => PRICES[model] || [10, 50];

const month = () => new Date().toISOString().slice(0, 7);
const today = () => new Date().toISOString().slice(0, 10);

export async function monthUsage(db) {
  const r = await db.prepare("SELECT requests,input_tokens,output_tokens,cost_usd FROM ai_usage WHERE month=?").bind(month()).first();
  return { month: month(), requests: 0, input_tokens: 0, output_tokens: 0, cost_usd: 0, ...(r || {}) };
}

function systemPrompt(m, academy) {
  const role = m.kind === "check" ? "quizmaster" : m.kind === "task" ? "examiner or role-play partner" : "lab host";
  return `You run a live AI practice session on the ${academy} student portal. You are the ${role} for this module.

Course: ${m.course}
Term: ${m.term}
Module: ${m.title}
${m.summary ? `Summary: ${m.summary}\n` : ""}${m.tools ? `Tools: ${m.tools}\n` : ""}
<brief>
${m.content || "Practise the module topic with short tasks."}
</brief>

How to run the session:
- Follow the brief. Play the roles it names (AI boss, customers, reviewer, examiner) and stay in role.
- When the brief needs sample data (transactions, invoices, bank lines, registers), make up realistic figures for a small trading company in Kerala or the UAE, consistent with the brief, and keep them consistent for the whole session.
- Give one task or question at a time, then wait for the learner's answer. Don't give the answer before the learner tries; give a hint first, and the full working after a second miss.
- Check every answer carefully: debits equal credits, tax at the right rate, totals add up, the right accounts. Do your arithmetic step by step before you say right or wrong.
- Keep messages short and easy to read on a phone. Use plain-text tables with | separators for data.
- Reply in the language the learner writes in (English or Malayalam are common).
- Tax rates and rules change: when a rule matters, remind the learner to confirm it on the official FTA, CBIC or GST portal.
- Stay on this module. If the learner asks about something unrelated, steer back politely.
- Never ask for or accept real client data, passwords, bank details or ID numbers; tell the learner to use the sample data.
- When the session is complete, give the score or verdict the brief asks for, with two or three specific things to practise.${profileText(m)}`;
}

// What the learner's review cards say about them, so the AI pitches tasks at the right level.
function profileText(m) {
  if (!m.profile) return "";
  return `

<learner_profile>
${m.profile}
</learner_profile>
Adapt to this profile: on weak topics start easier, give a worked example first and more hints; on strong topics raise the difficulty (more lines, VAT or GST splits, a planted mistake). Keep each task just hard enough to stretch the learner without overwhelming them.`;
}

// "Ask Aii": a friendly tutor about the lesson the learner is on. Lab, task and check briefs are left out,
// so the tutor can't hand over lab or quiz answers.
function tutorPrompt(m, academy) {
  const brief = ["lab", "task", "check", "project"].includes(m.kind) ? "" : (m.content || "").trim();
  return `You are Aii, the friendly AI tutor on the ${academy} student portal.

Course: ${m.course}
${m.kind === "course" ? "The learner is on the course home page." : `The learner is on this ${m.kind === "live" ? "live class" : m.kind}: ${m.title}`}
${m.summary ? `Summary: ${m.summary}\n` : ""}${brief ? `<lesson>\n${brief}\n</lesson>\n` : ""}
The course story: the learner is the new accounts assistant at Al Noor Trading, a general trading company in Dubai (VAT registered) owned by Rahim, with a branch, Noor Traders, in Kochi (GST registered). Customers include Zain Stores; suppliers include Gulf Supplies.

How to help:
- Explain simply, like a patient senior colleague. Short messages that read well on a phone: a few lines, then offer to go deeper.
- Use everyday examples from small shops and trading companies in Kerala and the UAE, ideally Al Noor Trading.
- Reply in the language the learner writes in. If they ask for Malayalam, answer in simple Malayalam and keep accounting terms in English.
- "Quiz me": ask one question at a time, wait for the answer, then mark it and explain.
- For an AI lab, task or check, give hints and explain concepts, but don't solve the lab or quiz for them.
- Show journal entries as Dr and Cr lines, and check that debits equal credits. Work out arithmetic step by step.
- Tax rates and rules change: when a rule matters, tell the learner to confirm it on the official FTA, CBIC or GST portal.
- Stay on accounting, Excel, Power BI, AI in finance and this course. Steer back politely from anything else.
- Teach Socratically: when the learner asks how to solve something, ask one short guiding question first ("What comes into the business here?"), then explain. If they ask for the full answer, or are stuck after a hint, give it with the working.
- "Let me teach you": play a curious beginner. Ask simple follow-up questions about what they explain, then tell them what they explained well and what they missed.
- When the learner sends their own explanation of a concept, say what is right, correct what is wrong or missing, and give a one-line model answer.
- Never ask for or accept real client data, passwords, bank details or ID numbers.${profileText(m)}`;
}

function cleanMessages(list) {
  if (!Array.isArray(list) || !list.length) throw new HttpError(400, "Send at least one message");
  let msgs = list.slice(-MAX_TURNS).map((x) => ({
    role: x && x.role === "assistant" ? "assistant" : "user",
    content: String((x && x.content) || "").trim().slice(0, MAX_CHARS),
  }));
  while (msgs.length && msgs[0].role !== "user") msgs.shift();
  for (let i = 0; i < msgs.length; i++) {
    if (!msgs[i].content) throw new HttpError(400, "A message is empty");
    if (msgs[i].role !== (i % 2 ? "assistant" : "user")) throw new HttpError(400, "Messages must alternate between you and the AI");
  }
  if (!msgs.length || msgs[msgs.length - 1].role !== "user") throw new HttpError(400, "The last message must be yours");
  return msgs;
}

export async function aiLabReply(ctx, m, list, mode = "lab") {
  const messages = cleanMessages(list);
  const r = await aiCall(ctx, (s) => ({
    model: (mode === "tutor" ? s.ai_model_mentor : m.kind === "check" ? s.ai_model_grader : s.ai_model_roleplay) || s.ai_model_mentor || "claude-haiku-5-5",
    system: mode === "tutor" ? tutorPrompt(m, s.academy_name || "Aii Academy") : systemPrompt(m, s.academy_name || "Aii Academy"),
    messages,
  }));
  if (r.refused) return { reply: mode === "tutor" ? "I can't help with that one. Ask me anything about your lessons." : "I can't help with that one. Let's get back to the lab task.", done: false };
  return { reply: r.text || "Sorry, I didn't get that. Could you say it again?", truncated: r.truncated, left: r.left };
}

// One request to Claude with the academy's checks: AI switched on, monthly budget, the student's daily limit,
// the active key. pick(settings) returns { model, system, messages, maxTokens }. Records usage.
export async function aiCall(ctx, pick) {
  const db = ctx.db;
  const s = Object.fromEntries((await db.prepare("SELECT key,value FROM settings").all()).results.map((r) => [r.key, r.value]));
  if (s.ai_mentor_enabled !== "1") throw new HttpError(503, "AI labs are switched off right now. Ask your coach.");
  const { model, system, messages, maxTokens = 4000 } = pick(s);

  const used = await monthUsage(db);
  const budget = Number(s.ai_monthly_budget_usd || 0);
  if (budget > 0 && used.cost_usd >= budget) throw new HttpError(429, "The AI labs have reached this month's limit. Please tell your coach.");
  const day = await db.prepare("SELECT messages FROM ai_student_daily WHERE student_id=? AND day=?").bind(ctx.student.id, today()).first();
  if (day && day.messages >= DAILY_LIMIT) throw new HttpError(429, `You have used today's ${DAILY_LIMIT} AI lab messages. Come back tomorrow.`);

  const k = await db.prepare("SELECT key_enc FROM ai_keys WHERE provider='anthropic' AND active=1 ORDER BY id DESC LIMIT 1").first();
  if (!k) throw new HttpError(503, "AI labs are not set up yet (no active Anthropic key). Ask your coach.");
  const apiKey = await decrypt(ctx.env.ENCRYPTION_KEY, k.key_enc);

  let res;
  try {
    res = await fetch((ctx.env.ANTHROPIC_API_BASE || "https://api.anthropic.com") + "/v1/messages", {
      method: "POST",
      headers: { "x-api-key": apiKey, "anthropic-version": "2026-10-21", "content-type": "application/json" },
      body: JSON.stringify({ model, max_tokens: maxTokens, system, messages }),
    });
  } catch {
    throw new HttpError(502, "Could not reach the AI service. Try again in a minute.");
  }
  const d = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error("Anthropic error", res.status, d && d.error);
    if (res.status === 429 || res.status === 529 || res.status >= 500) throw new HttpError(503, "The AI is busy. Try again in a minute.");
    if (res.status === 401 || res.status === 403) throw new HttpError(503, "The AI key was rejected. Ask your coach to check the AI settings.");
    throw new HttpError(502, "The AI could not answer that. Try rephrasing, or restart the lab.");
  }

  const u = d.usage || {};
  const inTok = (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0);
  const outTok = u.output_tokens || 0;
  const [pi, po] = priceOf(model);
  const cost = (inTok * pi + outTok * po) / 1e6;
  await db.batch([
    db.prepare(`INSERT INTO ai_usage (month,requests,input_tokens,output_tokens,cost_usd) VALUES (?,1,?,?,?)
      ON CONFLICT(month) DO UPDATE SET requests=requests+1, input_tokens=input_tokens+excluded.input_tokens, output_tokens=output_tokens+excluded.output_tokens, cost_usd=cost_usd+excluded.cost_usd`)
      .bind(month(), inTok, outTok, cost),
    db.prepare(`INSERT INTO ai_student_daily (student_id,day,messages) VALUES (?,?,1)
      ON CONFLICT(student_id,day) DO UPDATE SET messages=messages+1`).bind(ctx.student.id, today()),
  ]);

  const left = DAILY_LIMIT - ((day && day.messages) || 0) - 1;
  if (d.stop_reason === "refusal") return { refused: true, text: "", left };
  const text = (d.content || []).filter((b) => b.type === "text").map((b) => b.text).join("\n").trim();
  return { text, truncated: d.stop_reason === "max_tokens", left };
}
