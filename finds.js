// Mi Pachi beta: what your animal brings home from its overnight adventures.
// Souvenirs are everyday, well-known things from each place: [emoji, name, what your animal says about it]
import { REGIONS } from "./regions.js";
export const SOUVENIRS = {
  andes: [["🧣", "Alpaca wool scarf", "Alpaca wool comes in more than 20 natural colors."], ["🥔", "Purple potato", "Some Andean potatoes are purple all the way through."], ["🌽", "Purple corn", "People boil it with fruit and spices to make a drink called chicha morada."], ["🪈", "Little panpipe", "It's called a zampoña in Spanish and a siku in Aymara."]],
  amazon: [["🫐", "Açaí berries", "They grow in bunches at the top of tall palm trees."], ["🌰", "Brazil nuts", "They grow packed together inside a hard round pod, like orange slices."], ["🪶", "Fallen macaw feather", "I only picked it up off the ground. Promise."], ["🪷", "Giant water lily sketch", "The leaves can grow wider than a person is tall, so I drew one instead."]],
  mexico: [["🌼", "Marigold", "It's called cempasúchil, and its petals mark the way on Día de Muertos."], ["🍫", "Hot chocolate tablet", "Cacao drinks have been made in Mexico for thousands of years."], ["🛶", "Tiny trajinera", "Colorful boats like this one float along the canals of Xochimilco."], ["🌶️", "Dried chile", "The same chile often has one name when it's fresh and another when it's dried."]],
  california: [["🌲", "Giant sequoia cone", "The biggest trees on Earth grow from cones about the size of an egg."], ["🧡", "California poppy drawing", "It's the state flower. The petals close up at night."], ["🍊", "Sun-warm orange", "I picked the one that smelled best."], ["🐚", "Beach shell", "Someone small moved out of it, so now it's a keepsake."]],
  canada: [["🍁", "Red maple leaf", "I pressed it in my travel book so it stays flat."], ["🥞", "Maple syrup", "It takes about 40 liters of sap to make one liter of syrup."], ["🫐", "Wild blueberries", "They're smaller than the ones at the store, and very snackable."], ["🛶", "Little canoe", "It's just the right size for a very small lake."]],
  arctic: [["🌌", "Northern lights sketch", "The sky was dancing green, so I drew it as fast as I could."], ["❄️", "Snowflake drawing", "Snowflakes nearly always have six sides."], ["🌼", "Arctic poppy drawing", "Its flower turns to follow the sun across the sky."], ["🧤", "Warm mittens", "One for you, one for me. We can take turns."]],
  antarctica: [["🪨", "Smooth pebble", "Adélie penguins build their nests from pebbles, so I know a good one."], ["🧊", "Iceberg photo", "Most of an iceberg hides under the water."], ["🔭", "Star map", "In the middle of winter, the sun doesn't rise at all in the far south."], ["🧭", "Old compass", "It got a little confused down there. So did I."]],
  kenya: [["🧺", "Woven basket", "It's called a kiondo, and it's great for carrying snacks."], ["🫖", "Kenyan tea", "Kenya is one of the biggest tea exporters in the world."], ["🌳", "Acacia tree sketch", "Its flat top makes the very best shade."], ["🥭", "Ripe mango", "I ate one on the way home. This one is yours."]],
  sahara: [["🌹", "Desert rose", "It isn't a flower. It's a crystal that forms in the sand."], ["🌴", "Sweet dates", "Date palms can grow at an oasis, even in the middle of the desert."], ["🍵", "Mint tea", "In Morocco it's often poured from up high to make it foamy."], ["🏜️", "Jar of sand", "Only about a quarter of the Sahara is sand. The rest is mostly rock and gravel."]],
  britain: [["🍓", "Strawberries and cream", "A classic snack for watching tennis at Wimbledon."], ["☂️", "Tiny umbrella", "The sky said sunny. The sky was fibbing."], ["☘️", "Lucky shamrock", "It's from Ireland, and it's a little squished from my pocket."], ["🫖", "Cozy teapot", "The kettle was already on when I got there."]],
  nordics: [["🐴", "Little red horse", "It's a Dala horse. They're carved from wood in Dalarna, Sweden."], ["🥐", "Cinnamon bun", "In Sweden, cinnamon buns have their own day: October 4."], ["🫐", "Bucket of bilberries", "In Sweden, anyone may pick wild berries in the forest."], ["🕯️", "Window candle", "People light them to make the long winter nights feel cozy."]],
  china: [["🏮", "Paper lantern", "Lanterns light up the streets for the Lantern Festival."], ["🍵", "Green tea leaves", "People in China have been drinking tea for thousands of years."], ["🎋", "Bamboo shoot", "Some kinds of bamboo can grow almost a meter in one day."], ["🥟", "Warm dumpling", "Families often fold them together for Lunar New Year."]],
  himalaya: [["🌺", "Rhododendron", "It's Nepal's national flower, and whole hillsides turn red in spring."], ["🧶", "Yak wool hat", "Yaks wear the warmest coats in the mountains. Now you can too."], ["🥟", "Hot momo", "A dumpling you'll find all over Nepal. Dip it in the sauce!"], ["🏔️", "Mountain sketch", "Eight of the world's ten tallest mountains are in Nepal or on its border."]],
  japan: [["🌸", "Cherry blossom", "People picnic under the trees when they bloom. It's called hanami."], ["🍡", "Dango", "Sweet rice dumplings on a stick. I only ate one. Okay, two."], ["🎐", "Wind chime", "It's a furin. People hang them in summer because the sound feels cool."], ["🦢", "Paper crane", "It's said that folding a thousand of them grants a wish."]],
  india: [["🥭", "Alphonso mango", "It's a favorite, and mango is India's national fruit."], ["🪁", "Bright kite", "In January, kites fill the sky over Gujarat for a festival."], ["🫖", "Cup of chai", "Milky, spicy and just right for a rainy afternoon."], ["🌶️", "Spice tin", "It's a masala dabba, a round tin that keeps all the spices together."]],
  australia: [["🌿", "Eucalyptus leaf", "It smells amazing. The koalas gave me a look."], ["🌼", "Golden wattle", "It's Australia's national flower."], ["🌰", "Macadamia nuts", "They first grew in the rainforests of eastern Australia."], ["🍪", "Anzac biscuit", "It's made with oats and golden syrup."]],
  newzealand: [["🌿", "Silver fern", "The underside shines in the moonlight, which helps you find the path."], ["🥝", "Kiwifruit", "It was named after the kiwi bird. I approve."], ["🍯", "Mānuka honey", "Bees make it from the flowers of the mānuka tree."], ["🧦", "Wooly socks", "New Zealand has several times more sheep than people."]],
  hawaii: [["🌺", "Hibiscus", "The yellow hibiscus is Hawaiʻi's state flower."], ["🍍", "Sweet pineapple", "Each plant grows just one pineapple at a time."], ["🌋", "Volcano sketch", "I left the rocks where they belong and drew the volcano instead."], ["🎵", "Ukulele tune", "The ukulele was born in Hawaiʻi, from little guitars that came from Portugal."]],
  madagascar: [["🌸", "Vanilla", "Most of the world's vanilla grows in Madagascar."], ["🌳", "Baobab sketch", "Six kinds of baobab grow in Madagascar and nowhere else."], ["🦎", "Chameleon drawing", "About half of the world's chameleon species live in Madagascar."], ["🧺", "Raffia basket", "It's woven from the leaves of a palm tree."]],
};
// codes: "andes:s0" is a souvenir, "andes:w3" is a word
export function findInfo(code) {
  const m = /^([a-z]+):([sw])(\d{1,2})$/.exec(code || ""), r = m && REGIONS[m[1]]; if (!r) return null;
  if (m[2] === "s") { const s = SOUVENIRS[m[1]]?.[+m[3]]; return s ? { region: m[1], kind: "souvenir", icon: s[0], name: s[1], text: s[2] } : null; }
  const w = r.words?.[+m[3]]; return w ? { region: m[1], kind: "word", icon: "💬", name: w[0], text: `It means “${w[1]}”.` } : null;
}
const codesOf = id => {
  const s = SOUVENIRS[id].map((_, i) => `${id}:s${i}`), w = (REGIONS[id].words || []).map((_, i) => `${id}:w${i}`), out = [];
  for (let i = 0; i < Math.max(s.length, w.length); i++) { if (s[i]) out.push(s[i]); if (w[i]) out.push(w[i]); }
  return out;
};
export const TOTAL_FINDS = Object.keys(SOUVENIRS).reduce((n, id) => n + codesOf(id).length, 0);
// Home region first. Every fourth trip goes somewhere far away, and once home is complete they all do.
export function nextFind(home, have) {
  const got = new Set(have), ids = Object.keys(SOUVENIRS), h = SOUVENIRS[home] ? home : "andes", at = ids.indexOf(h);
  const away = ids.map((_, i) => ids[(at + 1 + i * 7) % ids.length]).filter(id => id !== h);
  const near = codesOf(h).filter(c => !got.has(c));
  const far = away.map(id => SOUVENIRS[id].map((_, i) => `${id}:s${i}`)), farS = [0, 1, 2, 3].flatMap(i => far.map(f => f[i])).filter(c => !got.has(c));
  const farW = away.flatMap(codesOf).filter(c => !got.has(c));
  if (got.size % 4 === 3 && farS.length) return farS[0];
  return near[0] || farS[0] || farW[0] || null;
}
export function journal(home, have) {
  const got = new Set(have);
  return Object.keys(SOUVENIRS).map(id => ({ id, r: REGIONS[id], all: codesOf(id), got: codesOf(id).filter(c => got.has(c)) }))
    .filter(x => x.got.length || x.id === home).sort((a, b) => (b.id === home) - (a.id === home) || b.got.length - a.got.length);
}
