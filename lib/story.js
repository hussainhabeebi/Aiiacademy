// The story layer on the student portal: what the student sees of a course's story, given what they have done.
// Answers to cases and intern questions, and the outcomes of decisions not taken, stay on the server.

export const STORY_XP = { case: 25, caseLate: 10, decision: 10, mission: 20, teach: 15, gig: 10 };
const clamp = (n) => Math.max(0, Math.min(100, n));

// state: Map of k -> v from story_state ("case:3" -> "1", "dec:d1" -> "0", "mis:2" -> note, "teach:4" -> "1", "gig:5" -> "1").
export function storyPulse(story, state) {
  const p = { cash: 50, trust: 50, team: 50 };
  for (const d of story.decisions) {
    const v = state.get(`dec:${d.id}`);
    const o = v != null && d.options[+v];
    if (o) for (const k of Object.keys(p)) p[k] += o.effect[k] || 0;
  }
  for (const w of story.weeks) {
    if (state.get(`case:${w.week}`) === "1") p.trust += 2;
    if (state.has(`mis:${w.week}`)) p.team += 2;
    if (state.has(`gig:${w.week}`)) p.cash += 2;
  }
  for (const k of Object.keys(p)) p[k] = clamp(p[k]);
  return p;
}

export function storyView(story, state) {
  if (!story) return null;
  const echoes = [];
  const decisions = story.decisions.map((d) => {
    const v = state.get(`dec:${d.id}`);
    const chose = v != null ? +v : null;
    const o = chose != null ? d.options[chose] : null;
    if (o && o.echo) echoes.push({ week: o.echo.week, text: o.echo.text, from: d.title });
    return { id: d.id, week: d.week, title: d.title, situation: d.situation, options: d.options.map((x) => x.label), chose, result: o ? o.result : null, effect: o ? o.effect : null };
  });
  const weeks = story.weeks.map((w) => {
    const solved = state.get(`case:${w.week}`) === "1";
    const taught = state.get(`teach:${w.week}`) === "1";
    return {
      week: w.week, title: w.title, previously: w.previously, hook: w.hook, ml: w.ml,
      case: { title: w.case.title, brief: w.case.brief, clues: w.case.clues, q: w.case.q, options: w.case.options, solved, tries: +(state.get(`casetry:${w.week}`) || 0),
        answer: solved ? w.case.answer : null, reveal: solved ? w.case.reveal : null },
      race: w.race, mission: { ...w.mission, done: state.has(`mis:${w.week}`), note: state.get(`mis:${w.week}`) || null },
      teach: { claim: w.teach.claim, options: w.teach.options, done: taught, answer: taught ? w.teach.answer : null, thanks: taught ? w.teach.thanks : null },
      gig: { ...w.gig, done: state.has(`gig:${w.week}`) }, card: w.card,
    };
  });
  const taught = weeks.filter((w) => w.teach.done).length;
  return { pulse: storyPulse(story, state), labels: story.pulse, intern: { ...story.intern, taught }, weeks, decisions, echoes };
}

// Squads of four in a batch (or a course), in the order students joined.
const SQUADS = ["Falcons", "Tigers", "Dhows", "Elephants", "Monsoons", "Kingfishers", "Peacocks", "Camels", "Cobras", "Lions", "Hornbills", "Oryx"];
export function squadsOf(ids) {
  const groups = [];
  for (let i = 0; i < ids.length; i += 4) groups.push(ids.slice(i, i + 4));
  if (groups.length > 1 && groups[groups.length - 1].length === 1) groups[groups.length - 2].push(...groups.pop());
  return groups.map((members, i) => ({ name: SQUADS[i % SQUADS.length] + (i >= SQUADS.length ? ` ${Math.floor(i / SQUADS.length) + 1}` : ""), members }));
}

// A festival event is on between its start and end dates (inclusive): XP is multiplied while it runs.
export function festivalOf(s, day) {
  if (!s.festival_name || !s.festival_start || !s.festival_end) return null;
  if (day < s.festival_start || day > s.festival_end) return null;
  const x = Math.max(1, Math.min(3, Number(s.festival_xp) || 1));
  return { name: s.festival_name, note: s.festival_note || "", x, end: s.festival_end };
}
