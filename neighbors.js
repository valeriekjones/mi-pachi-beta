// Mi Pachi beta: neighbors. They live nearby whether or not your friends are here, and each one is good at something.
import { REGIONS, lesson } from "./regions.js";
export const NEIGHBORS = [
  { id: "juno", animal: "redpanda", name: "Juno", job: "Notices things", vibe: ["people watching", "sipping tea", "hmm…"] },
  { id: "bo", animal: "beaver", name: "Bo", job: "Helps you pick", vibe: ["whittling", "humming", "stacking sticks"] },
  { id: "tito", animal: "turtle", name: "Tito", job: "Slows things down", vibe: ["napping", "sunbathing", "breathing"] },
  { id: "mika", animal: "macaw", name: "Mika", job: "Has been everywhere", vibe: ["reading a map", "singing", "just landed"] },
  { id: "coco", animal: "koala", name: "Coco", job: "Good with people", vibe: ["writing a letter", "waving", "snacking"] },
];
// three are out and about each day, and the mix changes daily
export const outToday = day => [0, 1, 2].map(i => NEIGHBORS[(day + i * 2) % NEIGHBORS.length]);
export const vibeOf = (n, day) => n.vibe[day % n.vibe.length];

const QUESTIONS = ["What made you laugh lately?", "What's something small you're looking forward to?", "What are you watching or listening to right now?", "What's a meal you'd eat every day?", "What's the best thing that happened this week?", "Where would you go if we left tomorrow?", "What's something you got better at this year?"];
export const question = n => QUESTIONS[((n % QUESTIONS.length) + QUESTIONS.length) % QUESTIONS.length];
export function worldStory(day, n, home) {
  const ids = Object.keys(REGIONS).filter(k => k !== home), id = ids[(day * 7 + n) % ids.length], r = REGIONS[id];
  const l = lesson(id, r.animals[0], day + n, false);
  return { where: `${r.flag} ${r.name}`, text: l.kind === "word" ? `They say “${l.word}” there. It means “${l.meaning}”.` : l.text };
}
// Juno only says what your own ticks show, and says so when there isn't enough yet.
export function insights({ steps, practice, goals, weekStart, tip }) {
  const out = [], times = steps.filter(s => s.done && s.done_at).map(s => new Date(s.done_at)).concat(practice.map(p => new Date(p.created_at)));
  const wk = times.filter(t => t >= weekStart).length;
  if (wk) out.push(`You've ticked off ${wk} thing${wk === 1 ? "" : "s"} since Monday. I saw that.`);
  if (times.length >= 8) {
    const days = Array(7).fill(0); times.forEach(t => days[t.getDay()]++); const top = days.indexOf(Math.max(...days));
    if (days[top] >= 3) out.push(`${["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][top]} is your day. That's when you get the most done, so save the big things for it.`);
    const am = times.filter(t => t.getHours() < 12).length / times.length;
    if (am >= .65) out.push("You're a morning creature. Most of your ticks happen before noon."); else if (am <= .25) out.push("Your energy shows up later in the day. No need to fight your mornings.");
  }
  for (const g of goals.filter(g => !g.done && g.per_week)) {
    const n = practice.filter(p => p.goal_id === g.id).length;
    if (n >= 5) out.push(`You've shown up ${n} times for “${g.title}”. That's not luck.`);
  }
  if (tip) out.push(tip);
  if (!out.length) out.push("I'm still getting to know you. Tick off a few things and I'll tell you what I notice.");
  return out;
}
