// Seasonal events: the world gets themed and limited-edition decorations appear.
// from / to are "MM-DD" (inclusive). years: optional exact dates per year for moving holidays.
export const SEASONS = [
  { id: "winter", name: "Winter Festival", emoji: "❄️", from: "12-01", to: "01-06", fx: ["❄️", "❄️", "✨"], lights: true,
    items: [["🎄", "Holiday tree", 30], ["⛄", "Snow buddy", 25], ["🎁", "Gift pile", 20], ["🧣", "Cozy scarf", 15], ["🕯️", "Winter candle", 10], ["🦌", "Reindeer pal", 40]] },
  { id: "lunar", name: "Lunar New Year", emoji: "🧧", years: { 2027: ["01-30", "02-20"], 2028: ["01-20", "02-09"] }, fx: ["🏮", "✨"], lights: true,
    items: [["🧧", "Red envelope", 15], ["🏮", "Red lantern", 25], ["🐉", "Dragon kite", 45], ["🍊", "Lucky oranges", 15], ["🎆", "Fireworks", 35]] },
  { id: "love", name: "Friendship Week", emoji: "💌", from: "02-07", to: "02-14", fx: ["💗", "💕"],
    items: [["💌", "Love letter", 10], ["🌹", "Rose bush", 20], ["🍫", "Chocolates", 15], ["💝", "Heart box", 25]] },
  { id: "spring", name: "Spring Bloom", emoji: "🌸", from: "03-20", to: "04-10", fx: ["🌸", "🌸"],
    items: [["🌷", "Tulips", 15], ["🐣", "Baby chick", 20], ["🌸", "Blossom tree", 35], ["🦋", "Butterflies", 25]] },
  { id: "earth", name: "Earth Month", emoji: "🌍", from: "04-15", to: "04-30", fx: ["🌱"],
    items: [["🌱", "Seedling", 10], ["♻️", "Recycling bin", 15], ["🐝", "Bee hotel", 25], ["🌳", "Big tree", 40]] },
  { id: "summer", name: "Summer Fest", emoji: "🍉", from: "06-20", to: "07-10", fx: ["☀️"],
    items: [["🍉", "Watermelon", 15], ["🏖️", "Beach umbrella", 25], ["🎆", "Fireworks", 35], ["🍦", "Ice cream cart", 20]] },
  { id: "spooky", name: "Spooky Season & Día de Muertos", emoji: "🎃", from: "10-15", to: "11-02", fx: ["🍂", "🦇"],
    items: [["🎃", "Pumpkin", 15], ["👻", "Friendly ghost", 20], ["🕸️", "Cobweb", 10], ["💀", "Sugar skull", 25], ["🌼", "Marigolds", 15], ["🦇", "Bat buddy", 20]] },
  { id: "harvest", name: "Harvest Days", emoji: "🍂", from: "11-10", to: "11-30", fx: ["🍂", "🍁"],
    items: [["🥧", "Pie", 15], ["🌽", "Corn bundle", 15], ["🍁", "Maple leaves", 10], ["🧺", "Picnic basket", 25]] },
];

const md = d => String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const inRange = (x, a, b) => a <= b ? x >= a && x <= b : x >= a || x <= b;

export function activeSeason(d = new Date()) {
  const x = md(d), y = d.getFullYear();
  for (const s of SEASONS) {
    if (s.years) { const r = s.years[y]; if (r && inRange(x, r[0], r[1])) return withEnd(s, d, r[1]); continue; }
    if (inRange(x, s.from, s.to)) return withEnd(s, d, s.to);
  }
  return null;
}
function withEnd(s, d, to) {
  const [m, dd] = to.split("-").map(Number);
  let end = new Date(d.getFullYear(), m - 1, dd, 23, 59);
  if (end < d) end = new Date(d.getFullYear() + 1, m - 1, dd, 23, 59);
  return { ...s, daysLeft: Math.max(1, Math.ceil((end - d) / 864e5)) };
}
export const seasonItem = e => { for (const s of SEASONS) { const it = s.items.find(i => i[0] === e); if (it) return { season: s, item: it }; } return null; };
