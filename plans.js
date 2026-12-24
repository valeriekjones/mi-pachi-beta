// Mi Pachi beta: ready-made goals. Each one brings steps, a weekly rhythm, and what research says about the pace.
// per = times a week, min = minutes each time (0 = no set time). "fact" is what the source found; the rhythm itself is Pachi's suggestion.
const SRC = {
  nhs: ["NHS", "https://www.nhs.uk/better-health/get-active/get-running-with-couch-to-5k/couch-to-5k-running-plan"],
  move: ["CDC", "https://www.cdc.gov/physical-activity-basics/guidelines/adults.html"],
  sleep: ["CDC", "https://www.cdc.gov/sleep/about/"],
  read: ["British Psychological Society", "https://www.bps.org.uk/research-digest/most-comprehensive-review-date-finds-average-persons-reading-speed-slower"],
  space: ["Carnegie Mellon", "https://www.cmu.edu/teaching/resources/instructionalstrategies/activelearningstrategies/spacedopractice/index.html"],
  habit: ["University College London", "https://www.ucl.ac.uk/news/2009/aug/how-long-does-it-take-form-habit"],
  track: ["American Psychological Association", "https://www.apa.org/news/press/releases/2015/10/progress-goals"],
  friend: ["University of Kansas", "https://news.ku.edu/news/article/2018/03/06/study-reveals-number-hours-it-takes-make-friend"],
  art: ["Drexel University", "https://pubmed.ncbi.nlm.nih.gov/27695158/"],
  calm: ["PsyPost, on a 2019 study", "https://www.psypost.org/daily-meditation-decreases-anxiety-and-improves-cognitive-functioning-in-new-meditators-after-8-weeks/"],
  scroll: ["University of Pennsylvania", "https://penntoday.upenn.edu/news/social-media-use-increases-depression-and-loneliness"],
  lang: ["American Translators Association", "https://www.atanet.org/resources/what-is-the-hardest-foreign-language-to-learn/"],
};
const HABIT = ["New habits took people about 66 days on average to feel automatic. Missing a day didn't undo it.", "habit"];
const SPACE = ["Practice sticks better when it's spread across different days than packed into one long session.", "space"];
const TRACK = ["Across 138 studies, people who kept track of their progress were more likely to reach their goals.", "track"];

const P = (id, icon, title, per, min, [fact, src], steps, more = {}) => ({ id, icon, title, per, min, fact, src: SRC[src], steps, ...more });
const lang = (id, flag, name, hours) => P(id, flag, `Learn ${name}`, 5, 20, [`US diplomats get about ${hours.toLocaleString("en-US")} class hours to work in ${name}. Simple chats come long before that.`, "lang"],
  [`Say hello in ${name}, out loud`, "Learn 10 words I'd use every day", `Listen to one song in ${name}`, `Introduce myself in ${name}`, "Have a 5 minute chat with a real person"], { match: new RegExp("\\b" + name, "i") });

export const PLANS = {
  Health: [
    P("run5k", "🏃", "Run a 5K", 3, 40, ["The Couch to 5K plan takes 9 weeks: 3 runs a week, about 40 minutes each, with a rest day between.", "nhs"], ["Put my shoes by the door", "Do the first run and walk session", "Finish week 3", "Run 20 minutes without stopping", "Run my 5K"], { weeks: 9, match: /\b5 ?k\b|\brun(ning)?\b|jog/i }),
    P("move", "🚶", "Move more", 5, 30, ["Adults are advised to get 150 minutes of moderate movement a week, like brisk walking, plus 2 days of strength. Short bursts count.", "move"], ["Stand up and stretch for one minute", "Pick a walk I actually like", "Move for 30 minutes in one day", "Add one strength day", "Reach 150 minutes in a week"], { target: 150, match: /exercise|work ?out|walk|gym|strong|fit\b|active|move more/i }),
    P("sleep", "😴", "Sleep better", 7, 30, ["Adults need 7 or more hours a night. Keeping the same bedtime and turning screens off 30 minutes before bed can help.", "sleep"], ["Pick a bedtime for tonight", "Charge my phone away from the bed", "Do one screen-free wind down", "Keep the same bedtime 3 nights", "Get 7 hours, 5 nights in a week"], { action: "Wound down", match: /sleep|bed ?time/i }),
  ],
  Learning: [
    P("read", "📖", "Read more books", 5, 20, ["Adults read about 238 words a minute, so an 80,000 word book takes around 5 and a half hours.", "read"], ["Put a book where I'll see it", "Read 2 pages", "Read for 20 minutes", "Finish one book", "Finish three books"], { books: true, match: /\bread|book/i }),
    P("skill", "🧠", "Learn a new skill", 4, 25, SPACE, ["Write down what I want to be able to do", "Find one video, book or class", "Practice for 10 minutes", "Make or do something real with it", "Show someone what I learned"], { match: /course|study|class|learn|exam|certif/i }),
    P("cook", "🍳", "Learn to cook", 2, 45, SPACE, ["Pick one dish I love eating", "Buy the ingredients", "Cook it once, mess and all", "Cook it again without the recipe", "Cook for someone else"], { match: /cook|bak(e|ing)|recipe/i }),
  ],
  Career: [
    P("job", "💼", "Find a new job", 4, 30, TRACK, ["Write one line about the job I want", "Update the top of my resume", "Save 5 openings I like", "Send 3 applications", "Message 2 people who do this work"], { match: /\bjob|role|hired|resume|career/i }),
    P("project", "🚀", "Start a side project", 3, 45, HABIT, ["Describe the idea in one sentence", "List the smallest version of it", "Work on it for 25 minutes", "Show it to one person", "Put the first version out there"], { match: /side project|business|launch|start ?up|portfolio/i }),
    P("raise", "📈", "Ask for a raise", 1, 30, TRACK, ["Write down one thing I'm proud of at work", "List 5 wins with numbers", "Look up what the role pays", "Practice the ask out loud", "Book the conversation"], { match: /raise|promot/i }),
  ],
  "Friends & family": [
    P("friend", "🤝", "Make a new friend", 1, 120, ["It takes about 50 hours together to become casual friends, and more than 200 to become close.", "friend"], ["Think of one person I'd like to know better", "Send them a hello", "Find a group or class that meets every week", "Show up twice", "Invite someone to do something, just us"], { hours: 50, action: "Spent time", match: /friend|meet people|social/i }),
    P("family", "📞", "Stay close to family", 1, 30, HABIT, ["Text someone I miss right now", "Pick a regular day to call", "Make the first call", "Ask them for an old story", "Plan a visit"], { action: "Called", match: /family|call home|mom|dad|parents|grand/i }),
    P("hang", "🎲", "See my friends more", 1, 90, ["It takes about 50 hours together to become casual friends, and more than 200 to become close.", "friend"], ["Text one friend \"when are you free?\"", "Put one hangout on the calendar", "Pick a monthly thing to do", "Host something simple", "Do it two months in a row"], { action: "Hung out", match: /hang ?out/i }),
  ],
  Creative: [
    P("art", "🎨", "Make more art", 2, 45, ["45 minutes of making art lowered a stress hormone in adults. Being experienced made no difference.", "art"], ["Doodle anything for one minute", "Set out my supplies", "Make something small and messy", "Finish one piece", "Share or hang one up"], { match: /\bart|draw|paint|craft|sew|knit|pottery/i }),
    P("journal", "📓", "Start a journal", 4, 10, HABIT, ["Write one sentence about today", "Pick a notebook or an app", "Write three days in one week", "Reread my first page", "Fill 10 pages"], { match: /journal|diary|writ/i }),
    P("music", "🎸", "Play an instrument", 5, 15, SPACE, ["Pick one song I want to play", "Put the instrument where I can see it", "Play for 5 minutes", "Get through the first part", "Play the whole song for someone"], { match: /guitar|piano|music|instrument|song|violin|drum/i }),
  ],
  Money: [
    P("save", "🐷", "Save $2,000", 1, 10, TRACK, ["Check my balance, no judgment", "Name what I'm saving for", "Set up an automatic transfer", "Reach the first $500", "Reach $1,000"], { note: "$39 a week adds up to about $2,000 in a year.", action: "Checked in", match: /sav(e|ing)|emergency fund/i }),
    P("debt", "💳", "Pay off a card", 1, 10, TRACK, ["Write down what I owe", "Find the minimum and the due date", "Pick an extra amount I can manage", "Make one extra payment", "Get it to half"], { action: "Checked in", match: /debt|credit|pay off|loan/i }),
    P("budget", "🧾", "Make a budget I'll keep", 1, 15, TRACK, ["Look at last week's spending", "Sort it into 4 groups", "Pick one group to trim", "Check in 4 weeks in a row", "Adjust it to fit real life"], { action: "Checked in", match: /budget|spend/i }),
  ],
  Travel: [
    P("country", "✈️", "Visit a new country", 1, 20, TRACK, ["Write down three places I'd love to go", "Pick one", "Check my passport", "Find out what it costs", "Book one thing"], { match: /country|abroad|passport|travel|trip/i }),
    P("weekend", "🏕️", "Plan a weekend away", 1, 20, TRACK, ["Pick a weekend", "Pick somewhere under 3 hours away", "Ask who's in", "Book a place to stay", "Go!"], { match: /weekend|camp/i }),
    P("city", "🗺️", "Explore my own city", 1, 60, HABIT, ["List 5 places I've never been", "Visit the closest one", "Try a food that's new to me", "Bring someone along", "Visit all 5"], { action: "Explored", match: /explore|my city/i }),
  ],
  Mind: [
    P("meditate", "🧘", "Meditate", 7, 13, ["New meditators did 13 minutes a day. Mood and focus were better after 8 weeks, but not yet at 4, so give it time.", "calm"], ["Take three slow breaths right now", "Pick a cozy spot", "Try 5 quiet minutes", "Do 13 minutes once", "Keep it going for 8 weeks"], { weeks: 8, match: /meditat|mindful/i }),
    P("scroll", "📵", "Scroll less", 5, 0, ["Students who kept to 10 minutes per app a day for 3 weeks felt less lonely and less down.", "scroll"], ["Move one app off my home screen", "Check my screen time", "Set a 10 minute limit on one app", "Have one phone-free meal", "Do 3 weeks with limits on"], { action: "Kept my limit", weeks: 3, match: /scroll|screen|phone|social media/i }),
    P("calm", "🌿", "Make time to unwind", 4, 15, HABIT, ["Take three slow breaths right now", "List 3 things that relax me", "Do one of them for 10 minutes", "Say no to one thing this week", "Keep one evening free"], { match: /worry|stress|relax|calm|anxi|unwind/i }),
  ],
  Languages: [lang("spanish", "🇪🇸", "Spanish", 600), lang("french", "🇫🇷", "French", 600), lang("portuguese", "🇧🇷", "Portuguese", 600), lang("japanese", "🇯🇵", "Japanese", 2200), lang("korean", "🇰🇷", "Korean", 2200),
    P("language", "🗣️", "Learn another language", 5, 20, SPACE, ["Say hello out loud in it", "Learn 10 words I'd use every day", "Listen to one song in it", "Introduce myself without notes", "Have a 5 minute chat with a real person"], { match: /language|fluent/i })],
  Home: [
    P("cozy", "🕯️", "Make my place cozy", 2, 20, HABIT, ["Put one thing back where it goes", "Pick one corner to start with", "Clear that corner", "Add one thing that makes me happy", "Finish the whole room"], { match: /cozy|decorat|room/i }),
    P("declutter", "📦", "Declutter", 3, 15, HABIT, ["Throw away 5 things", "Clear one small surface", "Fill one bag to give away", "Finish one closet", "Drop off the donations"], { match: /declutter|clean|organi[sz]e|tidy|closet/i }),
    P("host", "🍽️", "Host a dinner", 1, 30, TRACK, ["Pick a date", "Text 2 people", "Choose one easy dish", "Tidy the table", "Host it!"], { match: /host|dinner/i }),
  ],
};
const ALL = Object.values(PLANS).flat();
export const planById = id => ALL.find(p => p.id === id) || null;
// Something typed in your own words still gets a plan: a match if there is one, a gentle default if not.
export function planFor(area, title, id) {
  const t = (title || "").trim(), own = PLANS[area] || [], hit = planById(id);
  if (hit && hit.title === t) return hit;
  const m = [PLANS.Languages.slice(0, 5), own.filter(p => p.id !== "skill"), ALL.filter(p => p.id !== "skill"), ALL].map(list => list.find(p => p.match?.test(t))).find(Boolean);
  if (m) return m;
  return P("own", "🌱", t, 3, 15, HABIT, ["Write down what \"done\" looks like", "Do the tiniest first piece", "Spend 10 minutes on it", "Tell someone about it", ""]);
}
// What the chosen rhythm adds up to, recalculated as people change it.
export function paceLine(plan, per, min) {
  if (plan.note) return plan.note;
  if (!per || !min) return plan.weeks && per ? `Give it ${plan.weeks} weeks and see how you feel.` : "";
  const wk = per * min, yr = Math.round(wk * 52 / 60);
  if (plan.hours) return `At this pace you'd share ${plan.hours} hours in about ${Math.ceil(plan.hours * 60 / wk)} weeks.`;
  if (plan.books) { const n = Math.round(wk * 52 * 238 / 80000); return n ? `At this pace that's about ${n} book${n === 1 ? "" : "s"} a year.` : `That's about ${yr} hours of reading a year.`; }
  if (plan.target) return wk >= plan.target ? `That's ${wk} minutes a week. You'd reach the ${plan.target} minute mark!` : `That's ${wk} minutes a week. Every bit counts on the way to ${plan.target}.`;
  if (plan.weeks) return `Stick with it for about ${plan.weeks} weeks.`;
  return `That adds up to about ${yr} hours in a year.`;
}
export const doneWord = id => planById(id)?.action || "Did it";
