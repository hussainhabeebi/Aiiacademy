// Interactive lesson data (story card and game), stored as JSON in modules.play. See lib/curriculum/acc-play.js.
// Games: sort (swipe left/right), entry (debit and credit), pick (choose the best option). Challenge: spot (tap the wrong row).
import { HttpError } from "./util.js";

const text = (v, max, what) => {
  if (typeof v !== "string" || !v.trim()) throw new HttpError(400, `Interactive JSON: ${what} is missing`);
  if (v.length > max) throw new HttpError(400, `Interactive JSON: ${what} is too long`);
  return v.trim();
};

// Returns the JSON string to store, or null for none. Throws a 400 with a plain message when the shape is wrong.
export function checkPlay(v) {
  if (v === undefined || v === null || (typeof v === "string" && !v.trim())) return null;
  let p = v;
  if (typeof v === "string") {
    if (v.length > 20000) throw new HttpError(400, "Interactive JSON is too long");
    try { p = JSON.parse(v); } catch { throw new HttpError(400, "Interactive JSON is not valid JSON"); }
  }
  if (!p || typeof p !== "object" || Array.isArray(p)) throw new HttpError(400, "Interactive JSON must be an object");
  const out = {};
  if (p.story !== undefined) out.story = text(p.story, 1000, "story");
  const g = p.game;
  if (g) {
    if (g.type === "sort") {
      if (!Array.isArray(g.items) || g.items.length < 2 || g.items.length > 12) throw new HttpError(400, "Interactive JSON: a sort game needs 2 to 12 items");
      out.game = {
        type: "sort", prompt: text(g.prompt, 200, "game prompt"), left: text(g.left, 60, "left label"), right: text(g.right, 60, "right label"),
        items: g.items.map((i) => {
          if (!Array.isArray(i) || !["L", "R"].includes(i[1])) throw new HttpError(400, 'Interactive JSON: each sort item is ["text", "L" or "R", "why"]');
          return [text(i[0], 300, "item text"), i[1], text(i[2], 300, "item explanation")];
        }),
      };
    } else if (g.type === "entry") {
      if (!Array.isArray(g.rounds) || !g.rounds.length || g.rounds.length > 8) throw new HttpError(400, "Interactive JSON: an entry game needs 1 to 8 rounds");
      out.game = {
        type: "entry", prompt: text(g.prompt, 200, "game prompt"),
        rounds: g.rounds.map((r) => {
          const accounts = Array.isArray(r.accounts) ? r.accounts.map((a) => text(a, 60, "account")) : [];
          if (accounts.length < 2 || accounts.length > 8) throw new HttpError(400, "Interactive JSON: each round needs 2 to 8 accounts");
          const dr = text(r.dr, 60, "debit account"), cr = text(r.cr, 60, "credit account");
          if (!accounts.includes(dr) || !accounts.includes(cr)) throw new HttpError(400, "Interactive JSON: dr and cr must be in the accounts list");
          return { event: text(r.event, 200, "event"), amount: text(r.amount, 40, "amount"), accounts, dr, cr, why: text(r.why, 400, "why") };
        }),
      };
    } else if (g.type === "pick") {
      if (!Array.isArray(g.rounds) || !g.rounds.length || g.rounds.length > 8) throw new HttpError(400, "Interactive JSON: a pick game needs 1 to 8 rounds");
      out.game = {
        type: "pick", prompt: text(g.prompt, 200, "game prompt"),
        rounds: g.rounds.map((r) => {
          const options = Array.isArray(r.options) ? r.options.map((o) => text(o, 160, "option")) : [];
          if (options.length < 2 || options.length > 4) throw new HttpError(400, "Interactive JSON: each pick round needs 2 to 4 options");
          const answer = Number(r.answer);
          if (!Number.isInteger(answer) || answer < 0 || answer >= options.length) throw new HttpError(400, "Interactive JSON: answer must be an option number from 0");
          return { q: text(r.q, 300, "question"), options, answer, why: text(r.why, 400, "why") };
        }),
      };
    } else throw new HttpError(400, 'Interactive JSON: game type must be "sort", "entry" or "pick"');
  }
  const c = p.challenge;
  if (c) {
    if (c.type !== "spot") throw new HttpError(400, 'Interactive JSON: challenge type must be "spot"');
    const header = Array.isArray(c.header) ? c.header.map((h) => text(h, 60, "challenge header")) : [];
    const rows = Array.isArray(c.rows) ? c.rows.map((r) => (Array.isArray(r) ? r.map((x) => String(x ?? "").slice(0, 120)) : [])) : [];
    if (header.length < 1 || header.length > 6 || rows.length < 2 || rows.length > 10 || rows.some((r) => r.length !== header.length))
      throw new HttpError(400, "Interactive JSON: a challenge needs a header and 2 to 10 rows with the same number of columns");
    const wrong = Number(c.wrong);
    if (!Number.isInteger(wrong) || wrong < 0 || wrong >= rows.length) throw new HttpError(400, "Interactive JSON: challenge wrong must be a row number from 0");
    out.challenge = { type: "spot", prompt: text(c.prompt, 200, "challenge prompt"), header, rows, wrong, why: text(c.why, 500, "challenge explanation") };
  }
  return Object.keys(out).length ? JSON.stringify(out) : null;
}

// Every question in a lesson's play is a review card, keyed by its text (stable when the curriculum is reloaded).
export function playCards(play) {
  if (!play) return [];
  const out = [];
  const g = play.game;
  if (g && g.type === "sort") for (const i of g.items) out.push(i[0]);
  if (g && g.type === "entry") for (const r of g.rounds) out.push(r.event);
  if (g && g.type === "pick") for (const r of g.rounds) out.push(r.q);
  if (play.challenge) out.push(play.challenge.prompt);
  return out.map((k) => k.slice(0, 300));
}
