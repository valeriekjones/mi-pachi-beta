import { addonSVG, ADDONS } from "./globe.js";
// Isometric "diorama" rooms for Mi Pachi: floating room box, chunky furniture, wallpapers, floors.
// Grid coordinates: a runs right-down, b runs left-down, z is height. Tiles are 64x32 on screen.
export const TW = 32, TH = 16, WALL_H = 112;
export const P = (a, b, z = 0) => [(a - b) * TW, (a + b) * TH - z];
const f1 = n => Math.round(n * 10) / 10;
const pt = (a, b, z) => { const [x, y] = P(a, b, z); return f1(x) + "," + f1(y); };
const poly = (pts, fill, extra = "") => `<polygon points="${pts.map(p => pt(...p)).join(" ")}" fill="${fill}" ${extra}/>`;
const OUT = `stroke="#3B2418" stroke-opacity=".28" stroke-width="1.1" stroke-linejoin="round"`;
export function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255];
  return "#" + c.map(v => Math.max(0, Math.min(255, Math.round(v * f))).toString(16).padStart(2, "0")).join("");
}
// a solid block with its top and the two faces the viewer sees
export function box(a0, b0, z0, a1, b1, z1, col, line = true) {
  const o = line ? OUT : "";
  return poly([[a0, b1, z1], [a1, b1, z1], [a1, b1, z0], [a0, b1, z0]], shade(col, .86), o) +
    poly([[a1, b0, z1], [a1, b1, z1], [a1, b1, z0], [a1, b0, z0]], shade(col, .7), o) +
    poly([[a0, b0, z1], [a1, b0, z1], [a1, b1, z1], [a0, b1, z1]], col, o);
}
const flat = (a0, b0, a1, b1, z, col, extra = "") => poly([[a0, b0, z], [a1, b0, z], [a1, b1, z], [a0, b1, z]], col, extra);
const C = (a, b, z = 0) => P(a, b, z).map(f1);
const shadow = (w, d) => flat(-.04, -.04, w + .04, d + .04, 0, "#2B1B3D", 'opacity=".14"');
const WOOD = "#C68A55", WOODD = "#8B5A2B", WOODL = "#DDA56B";

// ---------- furniture ----------
// [id, name, cost, kind, w, d, draw(), action for Pachi]
export const FURN3 = [
  ["bed", "Cozy bed", 35, "floor", 1, 2, () => shadow(1, 2) + box(0, 0, 0, 1, .18, 46, WOODD) + box(0, .18, 0, 1, 2, 12, WOOD) + box(.05, .2, 12, .95, 1.96, 22, "#FFF3DC") +
    box(.15, .28, 22, .85, .72, 30, "#FFFFFF") + box(.03, .9, 22, .97, 1.98, 27, "#FF6FAE") + flat(.03, 1.3, .97, 1.45, 27.2, "#FFB400") + flat(.03, 1.55, .97, 1.65, 27.2, "#2EE6C5"), "nap"],
  ["sofa", "Sofa", 30, "floor", 2, 1, () => shadow(2, 1) + box(0, 0, 0, 2, .34, 40, "#2EB8A8") + box(0, .34, 0, .26, 1, 28, "#2EB8A8") + box(.26, .34, 0, 1.74, 1, 15, "#25A091") +
    box(.26, .36, 15, 1.74, .96, 22, "#5FD3C4") + box(.4, .38, 22, .8, .52, 36, "#FFB400") + box(1.74, .34, 0, 2, 1, 28, "#2EB8A8"), "sit"],
  ["rug", "Woven rug", 15, "rug", 2, 2, () => flat(0, 0, 2, 2, .5, "#E6007E", OUT) + flat(.18, .18, 1.82, 1.82, .6, "#FFB400") + flat(.42, .42, 1.58, 1.58, .7, "#2EE6C5") + flat(.66, .66, 1.34, 1.34, .8, "#FFF3DC") +
    [0, .5, 1, 1.5].map(k => flat(k + .08, 2, k + .16, 2.12, .3, "#FFB400")).join(""), null],
  ["lamp", "Floor lamp", 15, "floor", 1, 1, () => { const [x, y] = C(.5, .5); return `<ellipse cx="${x}" cy="${y}" rx="26" ry="13" fill="#FFE066" opacity=".22"/><ellipse cx="${x}" cy="${y}" rx="11" ry="5.5" fill="#2B1B3D"/><line x1="${x}" y1="${y}" x2="${x}" y2="${y - 62}" stroke="#2B1B3D" stroke-width="4"/><path d="M${x - 17} ${y - 58} L${x + 17} ${y - 58} L${x + 10} ${y - 80} L${x - 10} ${y - 80}Z" fill="#FFB400" ${OUT}/><ellipse cx="${x}" cy="${y - 80}" rx="10" ry="4" fill="#FFD36B"/>`; }, null],
  ["shelf", "Bookshelf", 25, "floor", 1, 1, () => { let s = box(0, .45, 0, 1, 1, 86, WOOD) + poly([[.08, 1, 80], [.92, 1, 80], [.92, 1, 6], [.08, 1, 6]], "#6B3A1E");
    const cols = ["#FF4FA3", "#2EE6C5", "#FFB400", "#B66BFF", "#7BE07A", "#5AB8F5"];
    [6, 31, 56].forEach((z, r) => { s += poly([[.08, 1, z], [.92, 1, z], [.92, 1, z - 2], [.08, 1, z - 2]], WOODL); for (let i = 0; i < 5; i++) { const a = .11 + i * .16, h = 18 + ((i + r) % 3) * 2; s += poly([[a, 1, z], [a + .13, 1, z], [a + .13, 1, z + h], [a, 1, z + h]], cols[(i + r * 2) % 6]); } });
    return s; }, null],
  ["plant", "Big plant", 15, "floor", 1, 1, () => { const [x, y] = C(.5, .5, 22); return shadow(1, 1).replace('opacity=".14"', 'opacity=".08"') + box(.28, .28, 0, .72, .72, 18, "#C8643B") + box(.24, .24, 18, .76, .76, 22, "#D9784C") +
    `<g ${OUT}><ellipse cx="${x - 12}" cy="${y - 16}" rx="8" ry="20" transform="rotate(-28 ${x - 12} ${y - 16})" fill="#2F9E57"/><ellipse cx="${x + 12}" cy="${y - 18}" rx="8" ry="21" transform="rotate(28 ${x + 12} ${y - 18})" fill="#2F9E57"/><ellipse cx="${x}" cy="${y - 26}" rx="8" ry="24" fill="#3FB96B"/><ellipse cx="${x - 6}" cy="${y - 10}" rx="7" ry="14" transform="rotate(-50 ${x - 6} ${y - 10})" fill="#6EE08F"/><ellipse cx="${x + 7}" cy="${y - 9}" rx="7" ry="14" transform="rotate(50 ${x + 7} ${y - 9})" fill="#6EE08F"/></g>`; }, null],
  ["desk", "Desk + laptop", 30, "floor", 2, 1, () => shadow(2, 1) + [[.05, .05], [1.83, .05], [.05, .83], [1.83, .83]].map(([a, b]) => box(a, b, 0, a + .12, b + .12, 28, WOODD)).join("") + box(0, 0, 28, 2, 1, 33, WOODL) +
    box(.6, .2, 33, 1.25, .62, 35, "#C7BCF0") + poly([[.6, .2, 35], [1.25, .2, 35], [1.25, .2, 57], [.6, .2, 57]], "#2B1B3D", OUT) + poly([[.65, .2, 38], [1.2, .2, 38], [1.2, .2, 54], [.65, .2, 54]], "#5AC8FF") +
    box(1.5, .5, 33, 1.66, .66, 43, "#FFFFFF") + flat(1.53, .53, 1.63, .63, 43.2, "#7A3E1D"), "work"],
  ["beanbag", "Bean bag", 15, "floor", 1, 1, () => { const [x, y] = C(.5, .5); return shadow(1, 1) + `<ellipse cx="${x}" cy="${y - 11}" rx="25" ry="17" fill="#B66BFF" ${OUT}/><ellipse cx="${x - 3}" cy="${y - 17}" rx="14" ry="7" fill="#CC94FF"/><path d="M${x - 10} ${y - 4} q10 5 22 -2" stroke="#8C4BE0" stroke-width="2" fill="none"/>`; }, "sit"],
  ["chair", "Rocking chair", 20, "floor", 1, 1, () => { const r = b => { const [x0, y0] = C(.05, b), [x1, y1] = C(.95, b); return `<path d="M${x0} ${y0 - 2} Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + 9} ${x1} ${y1 - 2}" stroke="${WOODD}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`; };
    return shadow(1, 1) + r(.3) + box(.2, .2, 0, .3, .3, 14, WOODD) + box(.2, .2, 14, .8, .32, 50, WOOD) + box(.26, .32, 18, .74, .4, 44, "#FF4FA3") + box(.2, .32, 14, .8, .8, 19, WOOD) + box(.7, .7, 0, .8, .8, 14, WOODD) + r(.75); }, "sit"],
  ["record", "Record player", 25, "floor", 1, 1, () => { const [x, y] = C(.48, .48, 32); return shadow(1, 1) + box(.15, .15, 0, .85, .85, 28, WOOD) + poly([[.2, .85, 24], [.8, .85, 24], [.8, .85, 4], [.2, .85, 4]], WOODD) + box(.18, .18, 28, .82, .82, 32, "#3A2A4A") +
    `<ellipse cx="${x}" cy="${y}" rx="15" ry="7.5" fill="#111"/><ellipse cx="${x}" cy="${y}" rx="4.5" ry="2.3" fill="#FF4FA3"/><path d="M${x + 16} ${y - 4} l-9 4" stroke="#C7BCF0" stroke-width="2"/><text x="${x + 10}" y="${y - 22}" font-size="15" fill="#B66BFF" class="bob">♪</text>`; }, "dance"],
  ["catbed", "Cuy bed", 15, "floor", 1, 1, () => { const [x, y] = C(.5, .5); return `<ellipse cx="${x}" cy="${y - 4}" rx="25" ry="12.5" fill="#FF8FB8" ${OUT}/><ellipse cx="${x}" cy="${y - 7}" rx="18" ry="8" fill="#FFF3DC"/><ellipse cx="${x - 2}" cy="${y - 12}" rx="12" ry="8" fill="#9C6B3E" ${OUT}/><circle cx="${x + 9}" cy="${y - 16}" r="6.5" fill="#9C6B3E"/><ellipse cx="${x - 4}" cy="${y - 15}" rx="5" ry="3" fill="#FFF3E2"/><circle cx="${x + 11}" cy="${y - 17}" r="1.4" fill="#2B1B3D"/><circle cx="${x + 6}" cy="${y - 21}" r="2.2" fill="#FFB3C7"/>`; }, null],
  ["oven", "Clay oven", 30, "floor", 1, 1, () => { const [x, y] = C(.5, .5); return shadow(1, 1) + `<path d="M${x - 28} ${y - 2} A28 34 0 0 1 ${x + 28} ${y - 2} A28 13 0 0 1 ${x - 28} ${y - 2}Z" fill="#C46A3A" ${OUT}/><path d="M${x - 18} ${y - 22} q18 -12 36 0" stroke="#D98A55" stroke-width="4" fill="none"/><path d="M${x - 10} ${y + 8} a10 13 0 0 1 20 0z" fill="#3A1E12"/><path d="M${x - 6} ${y + 8} a6 8 0 0 1 12 0z" fill="#FF9A3D" class="twinkle"/>`; }, null],
  ["table", "Tea table", 20, "floor", 1, 1, () => { const [x, y] = C(.5, .5, 24); return shadow(1, 1) + box(.45, .45, 0, .55, .55, 20, WOODD) + box(.12, .12, 20, .88, .88, 24, WOODL) +
    `<ellipse cx="${x}" cy="${y - 8}" rx="9" ry="8" fill="#2EB8A8" ${OUT}/><path d="M${x + 8} ${y - 10} q8 -2 6 -8" stroke="#2EB8A8" stroke-width="3" fill="none"/><ellipse cx="${x}" cy="${y - 16}" rx="4" ry="2" fill="#25A091"/><ellipse cx="${x - 16}" cy="${y + 2}" rx="4" ry="2.5" fill="#fff" ${OUT}/>`; }, null],
  ["tv", "Retro TV", 25, "floor", 1, 1, () => box(.15, .2, 0, .85, .85, 14, WOODD) + box(.15, .2, 14, .85, .8, 46, "#FF8A5B") + poly([[.22, .8, 20], [.78, .8, 20], [.78, .8, 41], [.22, .8, 41]], "#5AC8FF", OUT) + poly([[.3, .8, 30], [.5, .8, 37], [.7, .8, 28]], "#fff", 'opacity=".5"'), "watch"],
  ["piano", "Little piano", 40, "floor", 2, 1, () => shadow(2, 1) + box(0, 0, 0, 2, .45, 60, "#2B1B3D") + box(0, .45, 26, 2, .85, 32, "#2B1B3D") + flat(.05, .5, 1.95, .8, 32.2, "#FFFFFF") +
    Array.from({ length: 9 }, (_, i) => flat(.18 + i * .2, .5, .26 + i * .2, .66, 32.5, "#2B1B3D")).join("") + box(.1, .45, 0, .2, .85, 26, "#2B1B3D") + box(1.8, .45, 0, 1.9, .85, 26, "#2B1B3D"), "dance"],
  // wall pieces: drawn flat in a 100x100 box (base at y=0) and slid onto a wall
  ["tapestry", "Andean tapestry", 20, "wall", 1, 0, () => `<rect x="-36" y="-92" width="72" height="6" rx="3" fill="#8B5A2B"/><rect x="-32" y="-86" width="64" height="70" fill="#E6007E"/>${[0, 1, 2, 3, 4].map(i => `<rect x="-32" y="${-80 + i * 13}" width="64" height="5" fill="${["#FFB400", "#2EE6C5", "#fff", "#B66BFF", "#FFB400"][i]}"/>`).join("")}<path d="M-32 -16 v8 M-24 -16 v8 M-16 -16 v8 M-8 -16 v8 M0 -16 v8 M8 -16 v8 M16 -16 v8 M24 -16 v8 M32 -16 v8" stroke="#FFB400" stroke-width="3"/>`, null],
  ["painting", "Painting", 15, "wall", 1, 0, () => `<rect x="-34" y="-78" width="68" height="50" rx="3" fill="#B07A4A"/><rect x="-28" y="-72" width="56" height="38" fill="#9FE3FF"/><path d="M-28 -34 l18 -20 14 12 10 -10 14 18z" fill="#3FB96B"/><circle cx="14" cy="-62" r="6" fill="#FFD23F"/>`, null],
  ["mirror", "Round mirror", 15, "wall", 1, 0, () => `<circle cx="0" cy="-56" r="26" fill="#E8D6BE"/><circle cx="0" cy="-56" r="20" fill="#CDEBFF"/><path d="M-10 -66 l10 -8 M-8 -56 l14 -12" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`, null],
  ["lights", "Fairy lights", 10, "wall", 1, 0, () => `<path d="M-48 -80 Q0 -56 48 -80" fill="none" stroke="#2B1B3D" stroke-width="2"/>${[-40, -26, -12, 2, 16, 30, 42].map((x, i) => `<circle class="twinkle" style="animation-delay:${i * .2}s" cx="${x}" cy="${f1(-77 + 10 * Math.sin((x + 48) / 96 * Math.PI))}" r="4" fill="${["#FFE066", "#FF8FCB", "#7BE8FF"][i % 3]}"/>`).join("")}`, null],
  ["clock", "Wall clock", 10, "wall", 1, 0, () => `<circle cx="0" cy="-60" r="18" fill="#FFF3DC" stroke="#8B5A2B" stroke-width="5"/><path d="M0 -60 v-11 M0 -60 l8 4" stroke="#2B1B3D" stroke-width="3" stroke-linecap="round"/>`, null],
  ["guitar", "Charango", 20, "wall", 1, 0, () => `<g transform="rotate(-25 0 -50)"><ellipse cx="0" cy="-30" rx="16" ry="20" fill="#B0683F"/><circle cx="0" cy="-34" r="5" fill="#3A1E12"/><rect x="-3" y="-90" width="6" height="48" fill="#7A3E1D"/><rect x="-6" y="-98" width="12" height="12" rx="3" fill="#5E2C12"/></g>`, null],
  ["shelfw", "Wall shelf", 15, "wall", 1, 0, () => `<rect x="-38" y="-40" width="76" height="6" rx="2" fill="#8B5A2B"/><path d="M-30 -40 h14 l-2 -16 h-10z" fill="#C8643B"/><path d="M-26 -56 q-6 -14 4 -18 q4 10 -4 18" fill="#3FB96B"/><rect x="-4" y="-58" width="10" height="18" fill="#2EE6C5"/><rect x="8" y="-54" width="8" height="14" fill="#FFB400"/><circle cx="28" cy="-48" r="8" fill="#FF8FB8"/>`, null],
];
const F = id => FURN3.find(f => f[0] === id);
export const furn3Name = id => F(id)?.[1] || "";
export const isWall3 = id => F(id)?.[3] === "wall";
export const isRug = id => F(id)?.[3] === "rug";
// footprint after turning
export const foot = (id, rot) => { const f = F(id); const w = f ? f[4] : 1, d = f ? f[5] : 1; return rot ? [d, w] : [w, d]; };
export const actionOf = id => F(id)?.[7] || null;

// a floor piece at grid origin (top corner of its footprint)
function floorPiece(id, rot) {
  const f = F(id);
  const isAdd = !f && ADDONS.some(a => a[0] === id);
  const body = f ? f[6]() : isAdd ? (() => { const [x, y] = C(.5, .5); return `<ellipse cx="${x}" cy="${y}" rx="24" ry="10" fill="#2B1B3D" opacity=".14"/><g transform="translate(${x} ${y}) scale(.5)">${addonSVG(id)}</g>`; })() : (() => { const [x, y] = C(.5, .5); return `<ellipse cx="${x}" cy="${y}" rx="20" ry="9" fill="#2B1B3D" opacity=".15"/><text x="${x}" y="${y - 3}" text-anchor="middle" font-size="38">${id}</text>`; })();
  return rot ? `<g transform="scale(-1 1)">${body}</g>` : body;
}
// a wall piece: side 0 = left wall (a=0), side 1 = right wall (b=0), slot along that wall
function wallPiece(id, side, slot) {
  const f = F(id); const art = f ? f[6]() : `<text x="0" y="-30" text-anchor="middle" font-size="44">${id}</text>`;
  const [x, y] = side ? P(slot + .5, 0, 34) : P(0, slot + .5, 34);
  return `<g transform="matrix(.56 ${side ? .28 : -.28} 0 .56 ${f1(x)} ${f1(y)})">${art}</g>`;
}
export function itemThumb(id) {
  const f = F(id);
  if (f && f[3] === "wall") return `<svg viewBox="-50 -100 100 100" aria-hidden="true">${f[6]()}</svg>`;
  const [w, d] = foot(id, 0);
  return `<svg viewBox="${-32 * d - 4} -92 ${32 * (w + d) + 8} ${16 * (w + d) + 98}" aria-hidden="true">${floorPiece(id, 0)}</svg>`;
}

// ---------- wallpapers and floors ----------
// [id, name, cost, unlock level (free) or 0, base, accent, pattern]
export const WALLPAPERS = [
  ["adobe", "Adobe", 0, 1, "#E2B286", "#C99467", "speck"], ["brick", "Brick", 0, 3, "#C98552", "#A9653A", "brick"], ["white", "Whitewash", 0, 4, "#F6EFE4", "#D9A441", "plain"],
  ["andean", "Andean bands", 25, 0, "#FFF3E0", "#E6007E", "andean"], ["mint", "Mint stripes", 15, 0, "#D8F5EA", "#A7E6CF", "stripes"], ["pinkdot", "Pink dots", 15, 0, "#FFE3EE", "#FF8FB8", "dots"],
  ["sky", "Cloud sky", 20, 0, "#CDEBFF", "#FFFFFF", "clouds"], ["panel", "Wood panels", 20, 0, "#C68A55", "#A86E3E", "planks"], ["night", "Starry night", 25, 0, "#2A1E63", "#FFE066", "stars"],
  ["sun", "Sunny stripes", 15, 0, "#FFEDB3", "#FFD36B", "stripes"], ["lav", "Lavender", 10, 0, "#E6DDFB", "#CDBEF5", "dots"],
];
export const FLOORS = [
  ["dirt", "Packed earth", 0, 1, "#B08460", "#9C7350", "plain"], ["stone", "Stone", 0, 2, "#B0AAA2", "#96908A", "stone"], ["wood", "Wood planks", 0, 7, "#C68A55", "#A86E3E", "planks"],
  ["checker", "Checkerboard", 20, 0, "#FFF3DC", "#E07A4F", "checker"], ["talavera", "Talavera tile", 25, 0, "#F5F1E6", "#1F5FAF", "tile"], ["carpet", "Pink carpet", 15, 0, "#FF9EC4", "#FF8AB7", "plain"],
  ["grass", "Indoor meadow", 15, 0, "#86D97F", "#73C96C", "checker"], ["marble", "Marble", 20, 0, "#EFEDF7", "#DCD7EC", "checker"], ["teal", "Teal tile", 15, 0, "#A7E6CF", "#86D9BC", "checker"],
];
export const skinOf = (list, id) => list.find(x => x[0] === id);
export const bestFree = (list, level) => [...list].filter(x => x[3] && x[3] <= level).sort((a, b) => b[3] - a[3])[0];
export const roomSize = level => level >= 7 ? 6 : level >= 4 ? 5 : 4;

function wallPattern(id, w, side) {
  const [, , , , base, acc, pat] = w, m = `matrix(1 ${side ? .5 : -.5} 0 1 0 0)`;
  const inner = {
    speck: `<rect width="24" height="24" fill="${base}"/><circle cx="5" cy="7" r="1.6" fill="${acc}"/><circle cx="17" cy="18" r="1.3" fill="${acc}"/>`,
    brick: `<rect width="24" height="14" fill="${base}"/><path d="M0 .5 H24 M0 7.5 H24 M6 .5 V7.5 M18 7.5 V14" stroke="${acc}" stroke-width="1.4"/>`,
    plain: `<rect width="24" height="24" fill="${base}"/>`,
    stripes: `<rect width="20" height="20" fill="${base}"/><rect width="8" height="20" fill="${acc}"/>`,
    dots: `<rect width="20" height="20" fill="${base}"/><circle cx="10" cy="10" r="3" fill="${acc}"/>`,
    clouds: `<rect width="60" height="50" fill="${base}"/><ellipse cx="18" cy="16" rx="12" ry="6" fill="${acc}"/><ellipse cx="46" cy="38" rx="10" ry="5" fill="${acc}"/>`,
    planks: `<rect width="18" height="20" fill="${base}"/><path d="M.5 0 V20" stroke="${acc}" stroke-width="1.5"/>`,
    stars: `<rect width="40" height="40" fill="${base}"/><circle cx="8" cy="9" r="1.5" fill="${acc}"/><circle cx="28" cy="24" r="1" fill="#fff"/><circle cx="18" cy="34" r="1.3" fill="${acc}"/>`,
    andean: `<rect width="24" height="${WALL_H}" fill="${base}"/><rect y="20" width="24" height="7" fill="${acc}"/><rect y="27" width="24" height="3" fill="#FFB400"/><rect y="30" width="24" height="3" fill="#2EE6C5"/><path d="M0 40 l6 -6 l6 6 l6 -6 l6 6" stroke="${acc}" stroke-width="2" fill="none"/>`,
  }[pat] || "";
  const sz = { speck: [24, 24], brick: [24, 14], plain: [24, 24], stripes: [20, 20], dots: [20, 20], clouds: [60, 50], planks: [18, 20], stars: [40, 40], andean: [24, WALL_H] }[pat] || [24, 24];
  return `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${sz[0]}" height="${sz[1]}" patternTransform="${m}"${pat === "andean" ? ` y="${-WALL_H}"` : ""}>${inner}</pattern>`;
}
function floorTiles(N, fl) {
  const [, , , , c1, c2, mode] = fl; let s = "";
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const alt = (i + j) % 2, hash = (i * 7 + j * 13) % 5;
    const fill = mode === "checker" ? (alt ? c2 : c1) : mode === "stone" ? (hash < 2 ? c2 : c1) : c1;
    s += flat(i, j, i + 1, j + 1, 0, fill, mode === "plain" || mode === "stone" ? `stroke="${shade(c2, .9)}" stroke-width=".8" stroke-opacity=".5"` : "");
    if (mode === "planks") s += [.33, .66].map(k => `<path d="M${pt(i, j + k, 0)} L${pt(i + 1, j + k, 0)}" stroke="${c2}" stroke-width="1.2"/>`).join("") + `<path d="M${pt(i + (j % 2 ? .3 : .7), j, 0)} L${pt(i + (j % 2 ? .3 : .7), j + .33, 0)}" stroke="${c2}" stroke-width="1.2"/>`;
    if (mode === "tile") s += flat(i + .22, j + .22, i + .78, j + .78, 0, c2) + flat(i + .4, j + .4, i + .6, j + .6, 0, "#FFB400");
  }
  return s;
}
const windowAndDoor = (N, t) => {
  const night = t === "night", sky = night ? "#1B1452" : t === "dusk" ? "#FFB38A" : "#8FD3FF", di = N - 2, wi = Math.floor(N / 2);
  const door = poly([[0, di + .18, 0], [0, di + .82, 0], [0, di + .82, 56], [0, di + .18, 56]], "#1F5FAF", OUT) + poly([[0, di + .26, 4], [0, di + .74, 4], [0, di + .74, 50], [0, di + .26, 50]], "#2A6FC4") + (() => { const [x, y] = P(0, di + .7, 28); return `<circle cx="${f1(x)}" cy="${f1(y)}" r="2.6" fill="#FFB400"/>`; })();
  const win = poly([[wi + .12, 0, 42], [wi + .88, 0, 42], [wi + .88, 0, 88], [wi + .12, 0, 88]], "#FFFFFF", OUT) + poly([[wi + .18, 0, 46], [wi + .82, 0, 46], [wi + .82, 0, 84], [wi + .18, 0, 84]], sky) +
    (night ? (() => { const [x, y] = P(wi + .65, 0, 76); return `<circle cx="${f1(x)}" cy="${f1(y)}" r="5" fill="#FFF6C8"/>`; })() : (() => { const [x, y] = P(wi + .38, 0, 62); return `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="9" ry="4" fill="#fff"/>`; })()) +
    `<path d="M${pt(wi + .5, 0, 46)} L${pt(wi + .5, 0, 84)} M${pt(wi + .18, 0, 65)} L${pt(wi + .82, 0, 65)}" stroke="#FFFFFF" stroke-width="3"/>` + box(wi + .08, 0, 39, wi + .92, .14, 43, "#FFFFFF") +
    flat(wi + .2, .02, wi + .4, .12, 43.2, "#E63946") + flat(wi + .55, .02, wi + .75, .12, 43.2, "#FF4FA3");
  return { door, win, di, wi };
};

/* opts: N, wall id, floor id, items [{id,item,x,y,rot}], pet {kind,a,b,html}, t, editable, sel, uid, others [{kind,a,b,label}] */
export function isoRoomSVG(o) {
  const N = o.N, H = WALL_H, uid = "r" + Math.random().toString(36).slice(2, 7);
  const wp = skinOf(WALLPAPERS, o.wall) || WALLPAPERS[0], fl = skinOf(FLOORS, o.floor) || FLOORS[0], { door, win } = windowAndDoor(N, o.t);
  const wl = uid + "wl", wr = uid + "wr";
  const walls = o.outdoor ? outdoorGround(N, o.outdoor) : `<defs>${wallPattern(wl, wp, 0)}${wallPattern(wr, wp, 1)}</defs>` +
    poly([[0, N, -16], [N, N, -16], [N, N, 0], [0, N, 0]], shade(fl[4], .62)) + poly([[N, 0, -16], [N, N, -16], [N, N, 0], [N, 0, 0]], shade(fl[4], .5)) +
    poly([[-.22, -.22, 0], [-.22, N, 0], [-.22, N, H], [-.22, -.22, H]], shade(wp[4], .55)) +
    poly([[0, 0, 0], [0, N, 0], [0, N, H], [0, 0, H]], `url(#${wl})`) + poly([[0, 0, 0], [N, 0, 0], [N, 0, H], [0, 0, H]], `url(#${wr})`) + poly([[0, 0, 0], [N, 0, 0], [N, 0, H], [0, 0, H]], "#000", 'opacity=".07"') +
    poly([[0, 0, 0], [0, N, 0], [0, N, 7], [0, 0, 7]], shade(wp[4], .72)) + poly([[0, 0, 0], [N, 0, 0], [N, 0, 7], [0, 0, 7]], shade(wp[4], .62)) +
    poly([[-.22, -.22, H], [0, 0, H], [0, N, H], [-.22, N, H]], shade(wp[4], 1.08), OUT) + poly([[-.22, -.22, H], [N, -.22, H], [N, 0, H], [0, 0, H]], shade(wp[4], 1.04), OUT) +
    poly([[-.22, N, -16], [0, N, -16], [0, N, H], [-.22, N, H]], shade(wp[4], .66), OUT) + poly([[N, -.22, -16], [N, 0, -16], [N, 0, H], [N, -.22, H]], shade(wp[4], .55), OUT) + door + win;
  const grid = o.editable ? Array.from({ length: N + 1 }, (_, k) => `<path d="M${pt(k, 0, .4)} L${pt(k, N, .4)} M${pt(0, k, .4)} L${pt(N, k, .4)}" stroke="#fff" stroke-opacity=".45" stroke-width="1" stroke-dasharray="3 4"/>`).join("") : "";
  // depth-sorted things on the floor
  const things = [];
  for (const it of o.items) {
    const fdef = F(it.item), kind = fdef ? fdef[3] : "floor";
    if (kind === "wall") { things.push({ k: -1, html: `<g class="it wallit${o.sel === it.id ? " sel" : ""}${it.mine === false ? " theirs" : ""}" data-id="${it.id}">${wallPiece(it.item, it.y ? 1 : 0, it.x)}</g>` }); continue; }
    const [w, d] = foot(it.item, it.rot), [x, y] = P(it.x, it.y);
    const hi = o.sel === it.id ? flat(0, 0, w, d, .6, "#FFB400", 'opacity=".55"') : "";
    const kk = kind === "rug" ? -.5 : it.x + it.y + w + d; things.push({ k: kk, html: `<g data-k="${kk}" class="it${o.sel === it.id ? " sel" : ""}${it.mine === false ? " theirs" : ""}" data-id="${it.id}" transform="translate(${f1(x)} ${f1(y)})">${hi}${floorPiece(it.item, it.rot)}</g>` });
  }
  for (const fx of o.fixed || []) things.push({ k: fx.k, html: `<g data-k="${fx.k}" class="fixed"${fx.feature ? ` data-feature="${fx.feature}" role="button" tabindex="0" aria-label="${fx.label || fx.feature}"` : ""}>${fx.html}</g>` });
  for (const a of [o.pet, ...(o.others || [])].filter(Boolean)) {
    const [x, y] = P(a.a + .5, a.b + .5, a.z || 0);
    const pk = a.a + a.b + 1.6 + (a.z ? 1 : 0); things.push({ k: pk, html: `<g data-k="${pk}" class="ipet${a === o.pet ? " me" : ""}" data-pet="${a === o.pet ? 1 : 0}"${a.feature ? ` data-feature="${a.feature}" role="button" tabindex="0" aria-label="Say hi to ${a.label}"` : ""} style="transform:translate(${f1(x)}px,${f1(y)}px)"><g class="face"${a.flip ? ' style="transform:scale(-1,1)"' : ""}><g class="bob">${a.html}</g></g>${a.label ? `<text class="lbl" x="0" y="12" text-anchor="middle">${a.label}</text>` : ""}${a.bubble ? `<g class="bub2"><rect x="${-a.bubble.length * 3.1 - 8}" y="-92" width="${a.bubble.length * 6.2 + 16}" height="20" rx="10" fill="#fff" stroke="#2B1B3D" stroke-opacity=".18"/><text x="0" y="-78" text-anchor="middle">${a.bubble}</text></g>` : ""}<text class="emote" x="14" y="-58">${a.say || (a.sleep ? "z z" : "")}</text></g>` });
  }
  things.sort((p, q) => p.k - q.k);
  const hr = o.headroom || 0, W = 64 * N + 60, top = -H - 26 - hr, ht = H + 32 * N + 60 + hr;
  return `<svg viewBox="${-32 * N - 30} ${top} ${W} ${ht}" class="isosvg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${o.label || "Inside the casita"}">
    <ellipse cx="0" cy="${16 * N + 26}" rx="${34 * N}" ry="${9 * N}" fill="#2B1B3D" opacity=".12"/>${walls}${o.outdoor ? "" : floorTiles(N, fl)}${grid}<g class="things">${things.map(t => t.html).join("")}</g></svg>`;
}
export { wallPiece, floorPiece };
// grid helpers
export function blocked(items, N, id, x, y, rot, skipId, mask) {
  const f = F(id), kind = f ? f[3] : "floor"; if (kind === "wall") return false;
  const [w, d] = foot(id, rot); if (x < 0 || y < 0 || x + w > N || y + d > N) return true;
  if (mask) for (let i = x; i < x + w; i++) for (let j = y; j < y + d; j++) if (mask.has(i + "," + j)) return true;
  return items.some(o => { if (o.id === skipId) return false; const g = F(o.item), k = g ? g[3] : "floor"; if (k === "wall" || (k === "rug") !== (kind === "rug")) return false; const [ow, od] = foot(o.item, o.rot); return x < o.x + ow && o.x < x + w && y < o.y + od && o.y < y + d; });
}
export function freeSpot(items, N, id, rot = 0, mask) {
  if (F(id)?.[3] === "wall") { const { di, wi } = windowAndDoor(N, "day"); for (let s = 0; s < N; s++) for (const side of [0, 1]) { if ((side === 0 && s === di) || (side === 1 && s === wi) || mask?.has(`w${side}:${s}`)) continue; if (!items.some(o => F(o.item)?.[3] === "wall" && o.x === s && (o.y ? 1 : 0) === side)) return { x: s, y: side, rot: 0 }; } return null; }
  for (const r of [rot, 1 - rot]) for (let s = 0; s <= 2 * N; s++) for (let x = 0; x <= s; x++) { const y = s - x; if (!blocked(items, N, id, x, y, r, null, mask)) return { x, y, rot: r }; }
  return null;
}
export const wallSlotOK = (items, N, x, side, skipId, mask) => { const { di, wi } = windowAndDoor(N, "day"); if (x < 0 || x >= N || (side === 0 && x === di) || (side === 1 && x === wi) || mask?.has(`w${side}:${x}`)) return false; return !items.some(o => o.id !== skipId && F(o.item)?.[3] === "wall" && o.x === x && (o.y ? 1 : 0) === side); };
// tiles Pachi can stand on
export function walkable(items, N, mask) {
  const out = []; for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) if (!mask?.has(a + "," + b) && !items.some(o => { const g = F(o.item); if (!g || g[3] === "wall" || g[3] === "rug") return !g && o.x === a && o.y === b; const [w, d] = foot(o.item, o.rot); return a >= o.x && a < o.x + w && b >= o.y && b < o.y + d; })) out.push([a, b]); return out;
}

// outdoor ground for the town square: grass slab with paths
function outdoorGround(N, od) {
  let s = flat(-.3, -.3, N + .3, N + .3, 0, "#7BD67A", 'stroke="#5FB35F" stroke-width="2"') + poly([[N + .3, -.3, 0], [N + .3, N + .3, 0], [N + .3, N + .3, -18], [N + .3, -.3, -18]], "#8B5A2B") + poly([[-.3, N + .3, 0], [N + .3, N + .3, 0], [N + .3, N + .3, -18], [-.3, N + .3, -18]], "#A0693A");
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if ((i * 3 + j * 5) % 7 === 0) { const [x, y] = P(i + .5, j + .5, 0); s += `<path d="M${f1(x - 4)} ${f1(y)} q2 -7 4 0 q2 -8 4 0" fill="#5FB35F"/>`; }
  for (const [a0, b0, a1, b1] of od.paths || []) s += flat(a0, b0, a1, b1, .3, "#E8D2B2");
  return s;
}
export { flat, poly, OUT };
