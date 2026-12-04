// Full curricula by course code. Each has an "office": the lab company and cast the course's stories,
// AI labs, Ask Aii and the inbox job simulation use.
import { ACC_CURRICULUM } from "./acc.js";
import { SAL_CURRICULUM } from "./sal.js";
import { MKT_CURRICULUM } from "./mkt.js";
import { BIZ_CURRICULUM } from "./biz.js";
import { SUP_CURRICULUM } from "./sup.js";

export const CURRICULA = { acc: ACC_CURRICULUM, sal: SAL_CURRICULUM, mkt: MKT_CURRICULUM, biz: BIZ_CURRICULUM, sup: SUP_CURRICULUM };

const DEFAULT_OFFICE = {
  company: "the lab company", where: "Kerala and the UAE", boss: "your manager", bossFull: "your manager", bossRole: "Manager",
  avatar: "🧑🏽‍💼", you: "new team member", brief: "A small business in Kerala and the UAE.", subject: "", checks: "", rules: [],
};
export function officeFor(code) { return { ...DEFAULT_OFFICE, ...((CURRICULA[code] && CURRICULA[code].office) || {}) }; }
// What the student page needs (names only, no prompts).
export function publicOffice(code) { const o = officeFor(code); return { company: o.company, where: o.where, boss: o.boss, bossFull: o.bossFull, bossRole: o.bossRole, avatar: o.avatar, you: o.you }; }
