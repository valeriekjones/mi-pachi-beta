// Mi Pachi beta: drawings (animals, environments, house) as SVG strings.
export const ANIMALS = {
  alpaca: { label: "Alpaca", body: "#FFF4E6", accent: "#F2C6A0", dark: "#3B2A3F" },
  cat: { label: "Cat", body: "#F7B267", accent: "#F4845F", dark: "#3B2A3F" },
  dog: { label: "Pup", body: "#D9A66B", accent: "#8C5A3C", dark: "#3B2A3F" },
  bunny: { label: "Bunny", body: "#F5F0F6", accent: "#F7A8C4", dark: "#3B2A3F" },
  bear: { label: "Bear", body: "#A47551", accent: "#D9B48F", dark: "#2B1B1B" },
  fox: { label: "Fox", body: "#F0803C", accent: "#FFF4E6", dark: "#2B1B1B" },
  frog: { label: "Frog", body: "#7BC950", accent: "#C8F08F", dark: "#21331B" },
  penguin: { label: "Penguin", body: "#2E3A59", accent: "#FFFFFF", dark: "#111" },
};

const eyes = (d, y = 50) => `<circle cx="42" cy="${y}" r="4.2" fill="${d}"/><circle cx="58" cy="${y}" r="4.2" fill="${d}"/><circle cx="43.3" cy="${y - 1.4}" r="1.4" fill="#fff"/><circle cx="59.3" cy="${y - 1.4}" r="1.4" fill="#fff"/>`;
const cheeks = (y = 58) => `<circle cx="35" cy="${y}" r="4" fill="#FF8FB1" opacity=".55"/><circle cx="65" cy="${y}" r="4" fill="#FF8FB1" opacity=".55"/>`;
const smile = (d, y = 58) => `<path d="M45 ${y} Q50 ${y + 5} 55 ${y}" stroke="${d}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;

// Returns an SVG (viewBox 0 0 100 100) of the animal, facing forward.
export function animalSVG(kind, opts = {}) {
  const a = ANIMALS[kind] || ANIMALS.alpaca, { body: b, accent: c, dark: d } = a;
  const mood = opts.mood || "happy";
  const mouth = mood === "sad" ? `<path d="M45 61 Q50 56 55 61" stroke="${d}" stroke-width="2.4" fill="none" stroke-linecap="round"/>` : smile(d);
  let s = "";
  switch (kind) {
    case "alpaca":
      s = `<ellipse cx="50" cy="90" rx="30" ry="12" fill="${b}"/><circle cx="34" cy="86" r="9" fill="${b}"/><circle cx="66" cy="86" r="9" fill="${b}"/><circle cx="50" cy="82" r="10" fill="${b}"/>
        <rect x="40" y="48" width="20" height="38" rx="10" fill="${b}"/><circle cx="42" cy="66" r="5" fill="${b}"/><circle cx="58" cy="72" r="5" fill="${b}"/>
        <path d="M33 30 L29 14 L40 24 Z" fill="${b}"/><path d="M67 30 L71 14 L60 24 Z" fill="${b}"/><path d="M33 27 L31 19 L37 24 Z" fill="${c}"/><path d="M67 27 L69 19 L63 24 Z" fill="${c}"/>
        <ellipse cx="50" cy="40" rx="17" ry="17" fill="${b}"/><circle cx="50" cy="22" r="7" fill="${b}"/><circle cx="43" cy="24" r="6" fill="${b}"/><circle cx="57" cy="24" r="6" fill="${b}"/>
        <ellipse cx="50" cy="51" rx="10" ry="8" fill="${c}"/>${eyes(d, 39)}${cheeks(46)}<path d="M48 49 L52 49" stroke="${d}" stroke-width="2" stroke-linecap="round"/><path d="M50 49 L50 52 M47 53 Q50 56 53 53" stroke="${d}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
      break;
    case "cat":
      s = `<ellipse cx="50" cy="84" rx="24" ry="14" fill="${b}"/><path d="M28 36 L32 12 L46 30 Z" fill="${b}"/><path d="M72 36 L68 12 L54 30 Z" fill="${b}"/><path d="M33 30 L34 19 L42 29 Z" fill="${c}"/><path d="M67 30 L66 19 L58 29 Z" fill="${c}"/>
        <ellipse cx="50" cy="50" rx="25" ry="22" fill="${b}"/>${eyes(d)}${cheeks()}<path d="M48 55 L52 55 L50 57.5 Z" fill="${c}"/>${mouth}
        <path d="M24 52 L36 54 M24 58 L36 57 M76 52 L64 54 M76 58 L64 57" stroke="${d}" stroke-width="1.2" opacity=".5"/>`;
      break;
    case "dog":
      s = `<ellipse cx="50" cy="84" rx="24" ry="14" fill="${b}"/><ellipse cx="50" cy="50" rx="24" ry="22" fill="${b}"/>
        <ellipse cx="26" cy="46" rx="8" ry="16" fill="${c}" transform="rotate(15 26 46)"/><ellipse cx="74" cy="46" rx="8" ry="16" fill="${c}" transform="rotate(-15 74 46)"/>
        <ellipse cx="50" cy="60" rx="11" ry="8" fill="#F3D8B6"/>${eyes(d)}${cheeks()}<ellipse cx="50" cy="56" rx="4" ry="3" fill="${d}"/>${mood === "sad" ? mouth : `<path d="M46 61 Q50 65 54 61" stroke="${d}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`}`;
      break;
    case "bunny":
      s = `<ellipse cx="50" cy="85" rx="23" ry="13" fill="${b}"/><ellipse cx="40" cy="18" rx="7" ry="20" fill="${b}"/><ellipse cx="60" cy="18" rx="7" ry="20" fill="${b}"/><ellipse cx="40" cy="20" rx="3.5" ry="14" fill="${c}"/><ellipse cx="60" cy="20" rx="3.5" ry="14" fill="${c}"/>
        <ellipse cx="50" cy="52" rx="23" ry="21" fill="${b}"/>${eyes(d)}${cheeks()}<ellipse cx="50" cy="56" rx="2.6" ry="2" fill="${c}"/>${mouth}`;
      break;
    case "bear":
      s = `<ellipse cx="50" cy="84" rx="25" ry="14" fill="${b}"/><circle cx="30" cy="30" r="9" fill="${b}"/><circle cx="70" cy="30" r="9" fill="${b}"/><circle cx="30" cy="30" r="4.5" fill="${c}"/><circle cx="70" cy="30" r="4.5" fill="${c}"/>
        <ellipse cx="50" cy="50" rx="25" ry="22" fill="${b}"/><ellipse cx="50" cy="59" rx="10" ry="8" fill="${c}"/>${eyes(d)}<ellipse cx="50" cy="55" rx="3.6" ry="2.6" fill="${d}"/>${mouth}${cheeks(57)}`;
      break;
    case "fox":
      s = `<ellipse cx="50" cy="84" rx="24" ry="14" fill="${b}"/><path d="M26 38 L28 10 L46 30 Z" fill="${b}"/><path d="M74 38 L72 10 L54 30 Z" fill="${b}"/><path d="M31 30 L31 18 L41 29 Z" fill="${d}" opacity=".6"/><path d="M69 30 L69 18 L59 29 Z" fill="${d}" opacity=".6"/>
        <ellipse cx="50" cy="50" rx="25" ry="21" fill="${b}"/><path d="M27 52 Q50 80 73 52 Q62 62 50 62 Q38 62 27 52 Z" fill="${c}"/>${eyes(d, 48)}<ellipse cx="50" cy="60" rx="3" ry="2.4" fill="${d}"/>${cheeks(55)}`;
      break;
    case "frog":
      s = `<ellipse cx="50" cy="84" rx="26" ry="13" fill="${b}"/><ellipse cx="50" cy="56" rx="27" ry="20" fill="${b}"/><circle cx="36" cy="36" r="11" fill="${b}"/><circle cx="64" cy="36" r="11" fill="${b}"/>
        <circle cx="36" cy="36" r="6.5" fill="#fff"/><circle cx="64" cy="36" r="6.5" fill="#fff"/><circle cx="36" cy="37" r="3.8" fill="${d}"/><circle cx="64" cy="37" r="3.8" fill="${d}"/>
        <ellipse cx="50" cy="66" rx="14" ry="6" fill="${c}"/>${cheeks(57)}${mood === "sad" ? mouth : `<path d="M40 58 Q50 66 60 58" stroke="${d}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`}`;
      break;
    case "penguin":
      s = `<ellipse cx="50" cy="62" rx="27" ry="34" fill="${b}"/><ellipse cx="50" cy="66" rx="18" ry="26" fill="${c}"/><ellipse cx="50" cy="44" rx="18" ry="14" fill="${c}"/>
        ${eyes(d, 42)}<path d="M45 49 L55 49 L50 55 Z" fill="#FFB400"/>${cheeks(50)}<ellipse cx="38" cy="95" rx="8" ry="3.5" fill="#FFB400"/><ellipse cx="62" cy="95" rx="8" ry="3.5" fill="#FFB400"/>`;
      break;
  }
  const hat = opts.hat ? `<path d="M32 28 Q50 4 68 28 Z" fill="${opts.hat}"/><rect x="30" y="25" width="40" height="6" rx="3" fill="#FFB400"/><circle cx="50" cy="8" r="5" fill="#29D3C2"/>` : "";
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${a.label}">${s}${kind === "alpaca" ? hat : ""}</svg>`;
}

export const ENVIRONMENTS = {
  mountains: { label: "Mountains", emoji: "🏔️" },
  beach: { label: "Beach", emoji: "🏖️" },
  forest: { label: "Forest", emoji: "🌲" },
  city: { label: "City", emoji: "🏙️" },
  desert: { label: "Desert", emoji: "🌵" },
  snow: { label: "Snowy", emoji: "❄️" },
};

export const VIBES = {
  cozy: { label: "Cozy", sky: ["#FFD6A5", "#FFB38A"], ui: "#FF7A59", ink: "#3B1F2B", card: "#FFF6EC", emoji: "🧶" },
  sunny: { label: "Sunny", sky: ["#8FD3FF", "#CFF1FF"], ui: "#FF4FA3", ink: "#1F2A44", card: "#FFFFFF", emoji: "☀️" },
  dreamy: { label: "Dreamy", sky: ["#C9B6FF", "#FFC6E6"], ui: "#8C5BFF", ink: "#2B1B4D", card: "#FBF7FF", emoji: "🌸" },
  night: { label: "Night owl", sky: ["#1A1446", "#3B2D7A"], ui: "#FFB400", ink: "#F4F0FF", card: "#2A2257", emoji: "🌙" },
};

// Full-width scene background, viewBox 0 0 400 260
export function sceneSVG(env, vibe) {
  const v = VIBES[vibe] || VIBES.sunny, night = vibe === "night", gid = "sky" + Math.random().toString(36).slice(2, 8);
  const sky = `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${v.sky[0]}"/><stop offset="1" stop-color="${v.sky[1]}"/></linearGradient></defs><rect width="400" height="260" fill="url(#${gid})"/>`;
  const sun = night ? `<circle cx="330" cy="50" r="18" fill="#FFF6C8"/><circle cx="338" cy="45" r="16" fill="${v.sky[0]}"/>` + Array.from({ length: 18 }, (_, i) => `<circle cx="${(i * 73) % 400}" cy="${(i * 37) % 120 + 8}" r="${i % 3 ? 1 : 1.6}" fill="#fff" opacity=".8"/>`).join("") : `<circle cx="330" cy="52" r="22" fill="#FFE27A" opacity=".95"/>`;
  const cloud = night ? "" : `<g fill="#fff" opacity=".85"><ellipse cx="80" cy="50" rx="26" ry="10"/><ellipse cx="96" cy="44" rx="16" ry="10"/><ellipse cx="220" cy="34" rx="20" ry="8"/></g>`;
  let g = "";
  switch (env) {
    case "mountains":
      g = `<path d="M0 170 L70 90 L130 150 L200 70 L280 160 L340 100 L400 150 L400 260 L0 260Z" fill="${night ? "#4B3F8C" : "#8E7CC3"}" opacity=".7"/><path d="M190 82 L200 70 L212 84 L204 80 L198 86Z" fill="#fff" opacity=".9"/><path d="M0 200 Q100 170 200 195 T400 190 L400 260 L0 260Z" fill="${night ? "#2F6B4F" : "#7BC950"}"/>`;
      break;
    case "beach":
      g = `<rect y="150" width="400" height="40" fill="${night ? "#2C4E8A" : "#3FB6E8"}"/><path d="M0 160 Q50 154 100 160 T200 160 T300 160 T400 160" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/><path d="M0 185 Q200 170 400 186 L400 260 L0 260Z" fill="${night ? "#B79A6B" : "#F6D98B"}"/><path d="M40 190 Q46 140 60 120" stroke="#8C5A3C" stroke-width="5" fill="none"/><path d="M60 120 q-24 -4 -34 10 M60 120 q20 -10 34 2 M60 120 q-6 -20 -20 -26 M60 120 q12 -18 28 -18" stroke="#3FA34D" stroke-width="6" fill="none" stroke-linecap="round"/>`;
      break;
    case "forest":
      g = `<path d="M0 195 Q200 170 400 195 L400 260 L0 260Z" fill="${night ? "#244A36" : "#5DB34A"}"/>` + [20, 70, 330, 375, 120].map((x, i) => `<path d="M${x} ${200 - (i % 2) * 6} l-22 0 l22 -60 l22 60z" fill="${night ? "#1E5A3C" : "#2F8F4E"}"/><rect x="${x - 3}" y="${200 - (i % 2) * 6}" width="6" height="12" fill="#6B4226"/>`).join("");
      break;
    case "city":
      g = [[0, 110, 50], [55, 80, 40], [100, 130, 45], [300, 90, 45], [350, 120, 50]].map(([x, h, w]) => `<rect x="${x}" y="${200 - h}" width="${w}" height="${h}" fill="${night ? "#3D3570" : "#9AA5C7"}"/>` + Array.from({ length: Math.floor(h / 22) }, (_, i) => `<rect x="${x + 8}" y="${210 - h + i * 22}" width="8" height="9" fill="${night ? "#FFD66B" : "#E6ECFF"}"/><rect x="${x + w - 16}" y="${210 - h + i * 22}" width="8" height="9" fill="${night ? "#FFD66B" : "#E6ECFF"}"/>`).join("")).join("") + `<rect y="198" width="400" height="62" fill="${night ? "#3A3A4F" : "#B9C0CC"}"/><rect y="226" width="400" height="4" fill="#fff" opacity=".5"/>`;
      break;
    case "desert":
      g = `<path d="M0 190 Q120 160 240 190 T400 185 L400 260 L0 260Z" fill="${night ? "#A07A4A" : "#F2C078"}"/><path d="M60 200 v-40 a8 8 0 0 1 16 0 v40 M60 180 h-10 v-14 M76 175 h10 v-16" stroke="#3FA34D" stroke-width="9" fill="none" stroke-linecap="round"/>`;
      break;
    case "snow":
      g = `<path d="M0 170 L90 100 L160 160 L250 90 L330 150 L400 120 L400 260 L0 260Z" fill="${night ? "#6C7BB0" : "#C9D6F2"}"/><path d="M0 195 Q200 175 400 196 L400 260 L0 260Z" fill="#F4F8FF"/>` + Array.from({ length: 24 }, (_, i) => `<circle cx="${(i * 53) % 400}" cy="${(i * 29) % 170}" r="1.8" fill="#fff" opacity=".9"/>`).join("");
      break;
  }
  return `<svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${sky}${sun}${cloud}${g}</svg>`;
}

// House that grows with your level (1..10). viewBox 0 0 160 140
export function houseSVG(level, vibe) {
  const night = vibe === "night", win = night ? "#FFD66B" : "#BFE8FF";
  const L = Math.max(1, Math.min(10, level));
  let s = "";
  if (L >= 7) s += `<rect x="8" y="118" width="144" height="8" rx="3" fill="#C98B5A"/>` + Array.from({ length: 10 }, (_, i) => `<rect x="${12 + i * 14}" y="104" width="6" height="18" rx="2" fill="#E0A877"/>`).join("");
  if (L >= 5) s += `<rect x="46" y="26" width="68" height="34" rx="4" fill="#F7E1C4"/><rect x="72" y="34" width="16" height="14" rx="3" fill="${win}"/>`;
  s += `<rect x="30" y="58" width="100" height="62" rx="6" fill="#F3C99A"/>`;
  s += L >= 5 ? `<path d="M40 28 L80 4 L120 28 Z" fill="#D9534F"/>` : `<path d="M22 62 L80 26 L138 62 Z" fill="#D9534F"/>`;
  s += `<rect x="70" y="86" width="20" height="34" rx="9" fill="#5B8DEF"/><circle cx="85" cy="104" r="2" fill="#FFB400"/>`;
  if (L >= 3) s += `<rect x="40" y="74" width="20" height="18" rx="3" fill="${win}"/><rect x="100" y="74" width="20" height="18" rx="3" fill="${win}"/><path d="M50 74 v18 M40 83 h20 M110 74 v18 M100 83 h20" stroke="#fff" stroke-width="2"/>`;
  if (L >= 4) s += `<rect x="38" y="92" width="24" height="6" rx="3" fill="#7BC950"/><circle cx="43" cy="91" r="3" fill="#FF4FA3"/><circle cx="51" cy="90" r="3" fill="#FFB400"/><circle cx="58" cy="91" r="3" fill="#FF4FA3"/>`;
  if (L >= 9) s += `<path d="M118 ${L >= 5 ? 26 : 40} v-26" stroke="#6B4226" stroke-width="2.5"/><path d="M118 0 l18 6 l-18 6 z" fill="#FF4FA3"/>`;
  if (L >= 10) s += `<path d="M10 40 Q80 -30 150 40" stroke="#FF4FA3" stroke-width="4" fill="none" opacity=".6"/><path d="M14 44 Q80 -22 146 44" stroke="#FFB400" stroke-width="4" fill="none" opacity=".6"/><path d="M18 48 Q80 -14 142 48" stroke="#29D3C2" stroke-width="4" fill="none" opacity=".6"/>`;
  return `<svg viewBox="0 0 160 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${s}</svg>`;
}

export const DECOR = [
  ["🌻", "Sunflower", 10], ["☕", "Coffee", 10], ["🕯️", "Candle", 10], ["🎈", "Balloon", 10],
  ["🪴", "Plant", 15], ["🌵", "Cactus", 15], ["🍄", "Mushroom", 15], ["🧶", "Yarn", 15], ["🌮", "Taco", 15],
  ["📚", "Books", 20], ["🪑", "Chair", 20], ["🪁", "Kite", 20],
  ["🖼️", "Painting", 25], ["🏮", "Lantern", 25],
  ["🐓", "Chicken", 30], ["🎨", "Paints", 30], ["🎸", "Guitar", 35],
  ["🛋️", "Couch", 40], ["🦙", "Alpaca friend", 40], ["🔭", "Telescope", 45],
  ["🌈", "Rainbow", 50], ["🪩", "Disco ball", 50], ["⛲", "Fountain", 60], ["🛖", "Hut", 80],
];
