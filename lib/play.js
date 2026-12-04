// Interactive lesson data (story card and game), stored as JSON in modules.play. See lib/curriculum/acc-play.js.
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
    } else throw new HttpError(400, 'Interactive JSON: game type must be "sort" or "entry"');
  }
  return Object.keys(out).length ? JSON.stringify(out) : null;
}
