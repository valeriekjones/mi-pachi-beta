// Town square + treehouse clubhouse drawings for Mi Pachi
import { box, P, flat, poly, OUT, shade, wallPiece } from "./iso.js";
const f1 = n => Math.round(n * 10) / 10, pt = (a, b, z) => P(a, b, z).map(f1).join(",");
export const SQ_N = 10, CLUB_N = 7;

// ---------- shared projects at the build site ----------
// [id, name, soles needed, emoji]
export const PROJECTS = [["fountain", "Fountain", 150, "⛲"], ["garden", "Flower garden", 250, "🌷"], ["swings", "Swing set", 350, "🛝"], ["lights", "Festival lights", 450, "🏮"], ["rainbow", "Rainbow arch", 600, "🌈"]];
export function buildState(total) {
  let left = total, done = [];
  for (const p of PROJECTS) { if (left >= p[2]) { done.push(p[0]); left -= p[2]; } else return { done, cur: p, have: left }; }
  return { done, cur: null, have: 0 };
}

// ---------- square layout (tiles are blocked for decor) ----------
export const BALLOON_SLOTS = [[0, 6], [9, 5], [3, 9], [0, 8], [9, 7], [6, 9], [9, 3], [8, 9], [2, 9]];
function squareMask() {
  const m = new Set(), add = (a0, b0, w, d) => { for (let a = a0; a < a0 + w; a++) for (let b = b0; b < b0 + d; b++) m.add(a + "," + b); };
  add(0, 0, 4, 4);        // treehouse
  add(4, 4, 2, 2);        // fire pit
  add(7, 0, 3, 2);        // build site
  add(1, 4, 2, 2);        // fountain spot
  add(6, 7, 2, 1);        // garden spot
  add(7, 4, 1, 1);        // swings spot
  add(4, 8, 2, 1);        // rainbow arch over the path
  BALLOON_SLOTS.forEach(([a, b]) => m.add(a + "," + b));
  return m;
}
export const SQ_MASK = squareMask();
export const SQ_PATHS = [[4, 4, 6, 10], [3.4, 3.4, 6, 4.6]];

// ---------- pieces ----------
export function campfire(a, b, glow = 1) {
  const [x, y] = P(a, b, 0), s = .6 + glow * .5;
  return `<ellipse cx="${x}" cy="${y}" rx="${52 * s}" ry="${26 * s}" fill="#FFB400" opacity="${.12 + glow * .25}"/>` +
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => { const t = i / 10 * 6.28; return `<ellipse cx="${f1(x + Math.cos(t) * 30)}" cy="${f1(y + Math.sin(t) * 15)}" rx="8" ry="5.5" fill="#9A938C" stroke="#5E5A55" stroke-width="1"/>`; }).join("") +
    `<path d="M${x - 16} ${y - 1} l32 -9 M${x - 14} ${y - 9} l30 7" stroke="#7A3E1D" stroke-width="7" stroke-linecap="round"/>` +
    (glow > 0 ? `<g class="flame" style="transform-origin:${x}px ${y}px;transform:scale(${f1(s)})"><path d="M${x - 14} ${y - 4} q4 -30 14 -44 q9 16 5 26 q9 -7 9 -18 q14 20 0 36z" fill="#FF7A3D"/><path d="M${x - 6} ${y - 6} q2 -16 7 -24 q7 12 5 24z" fill="#FFE066"/></g>` : `<path d="M${x - 8} ${y - 8} q8 -10 16 0" stroke="#9A938C" stroke-width="3" fill="none" opacity=".6"/>`);
}
export function balloon(a, b, z, c1, c2, name, animal) {
  const [x, y] = P(a + .5, b + .5, 0), [bx, by] = P(a + .5, b + .5, z);
  return `<ellipse cx="${x}" cy="${y}" rx="14" ry="6" fill="#000" opacity=".12"/><rect x="${x - 3}" y="${y - 14}" width="6" height="14" fill="#8B5A2B"/>
    <path d="M${x} ${y - 14} Q${x + 10} ${f1((y + by) / 2)} ${bx} ${by + 6}" stroke="#7A5B3A" stroke-width="1.5" fill="none"/>
    <g class="bfloat" style="transform-origin:${bx}px ${by}px"><g transform="translate(${bx} ${by})"><rect x="-10" y="-4" width="20" height="13" rx="2" fill="#A86E3E"/>${animal ? `<g transform="translate(0 2) scale(.32)">${animal}</g>` : ""}
    <path d="M-10 -4 L-16 -28 M10 -4 L16 -28" stroke="#7A5B3A"/><ellipse cx="0" cy="-48" rx="27" ry="30" fill="${c1}" ${OUT}/><path d="M-9 -77 Q-16 -48 -9 -21 M9 -77 Q16 -48 9 -21" stroke="${c2}" stroke-width="5" fill="none"/>
    <rect x="${-name.length * 3.3 - 9}" y="12" width="${name.length * 6.6 + 18}" height="17" rx="8.5" fill="#fff" stroke="#2B1B3D" stroke-opacity=".15"/><text x="0" y="24.5" text-anchor="middle" font-size="10.5" font-weight="800" fill="#2B1B3D">${name}</text></g></g>`;
}
const canopy = (a, b, z, r = 1) => { const [x, y] = P(a + .5, b + .5, z); return [[-60, -10, 46], [55, -5, 44], [-25, -45, 50], [30, -50, 48], [0, -20, 52]].map(([dx, dy, rr]) => `<circle cx="${f1(x + dx * r)}" cy="${f1(y + dy * r)}" r="${f1(rr * r)}" fill="#3FB96B"/>`).join("") + [[-40, -30], [20, -60], [45, -20]].map(([dx, dy]) => `<circle cx="${f1(x + dx * r)}" cy="${f1(y + dy * r)}" r="${f1(16 * r)}" fill="#6EE08F"/>`).join(""); };
const trunk = (a, b, z) => box(a, b, 0, a + 1, b + 1, z, "#8B5A2B") + [.3, .6].map(k => `<path d="M${pt(a + k, b + 1, 4)} L${pt(a + k, b + 1, z - 6)}" stroke="#6B3A1E" stroke-width="2"/>`).join("") + poly([[a - .3, b + 1.1, 0], [a, b + 1, 18], [a + .2, b + 1, 0]], "#6B3A1E") + poly([[a + 1.1, b - .2, 0], [a + 1, b, 16], [a + 1, b + .4, 0]], "#6B3A1E");
const ladder = (a, b, z) => { let s = `<path d="M${pt(a, b, 0)} L${pt(a, b, z)} M${pt(a + .35, b, 0)} L${pt(a + .35, b, z)}" stroke="#B07A4A" stroke-width="2.5"/>`; for (let k = 10; k < z; k += 12) s += `<path d="M${pt(a, b, k)} L${pt(a + .35, b, k)}" stroke="#B07A4A" stroke-width="2.5"/>`; return s; };
const slide = (a, b, z) => { const [x1, y1] = P(a, b, z), [x2, y2] = P(a, b + 2.4, 0); const d = `M${x1} ${y1} C${x1 - 10} ${y1 + 40} ${x2 + 30} ${y2 - 40} ${x2} ${y2}`; return `<path d="${d}" stroke="#FFB400" stroke-width="12" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#FFD36B" stroke-width="4" fill="none" stroke-linecap="round"/>`; };
const rail = (a0, b0, a1, b1, z) => { let s = `<path d="M${pt(a0, b1, z + 14)} L${pt(a1, b1, z + 14)} L${pt(a1, b0, z + 14)}" stroke="#8B5A2B" stroke-width="3" fill="none"/>`; for (let k = a0; k <= a1; k += .5) s += `<path d="M${pt(k, b1, z)} L${pt(k, b1, z + 14)}" stroke="#8B5A2B" stroke-width="2"/>`; for (let k = b0; k <= b1; k += .5) s += `<path d="M${pt(a1, k, z)} L${pt(a1, k, z + 14)}" stroke="#8B5A2B" stroke-width="2"/>`; return s; };
const cabin = (a0, b0, a1, b1, z, h, wall, roof) => box(a0, b0, z, a1, b1, z + h, wall) +
  poly([[a0 - .1, b0 - .1, z + h], [a1 + .1, b0 - .1, z + h], [(a0 + a1) / 2, (b0 + b1) / 2, z + h + 38]], roof, OUT) + poly([[a1 + .1, b0 - .1, z + h], [a1 + .1, b1 + .1, z + h], [(a0 + a1) / 2, (b0 + b1) / 2, z + h + 38]], shade(roof, .75)) + poly([[a0 - .1, b1 + .1, z + h], [a1 + .1, b1 + .1, z + h], [(a0 + a1) / 2, (b0 + b1) / 2, z + h + 38]], shade(roof, .88)) +
  (() => { const [x, y] = P(a0 + (a1 - a0) * .62, b1, z + h * .58); return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(h * .17)}" fill="#FFE9A8" stroke="#8B5A2B" stroke-width="3"/>`; })() + poly([[a0 + .25, b1, z], [a0 + .7, b1, z], [a0 + .7, b1, z + h * .72], [a0 + .25, b1, z + h * .72]], "#1F5FAF", OUT);
export function treehouse(night) {
  const lit = night ? `<circle cx="${f1(P(2.9, 3.9, 128)[0])}" cy="${f1(P(2.9, 3.9, 128)[1])}" r="16" fill="#FFE066" opacity=".35"/>` : "";
  return trunk(1.5, 1.5, 92) + box(.3, .3, 86, 3.7, 3.7, 92, "#B07A4A") + flat(.3, .3, 3.7, 3.7, 92, "#C68A55") + ladder(2.6, 3.7, 92) + slide(.5, 3.7, 92) +
    cabin(.6, .6, 3.4, 3.4, 92, 58, "#E8B57A", "#7A5BC8") + lit + rail(.3, .3, 3.7, 3.7, 92) + canopy(1.5, 1.5, 192, 1.1) +
    (() => { const [x, y] = P(3.4, 1.8, 150); return `<path d="M${f1(x)} ${f1(y)} l0 -34" stroke="#6B3A1E" stroke-width="2"/><path d="M${f1(x)} ${f1(y - 34)} l20 6 l-20 6z" fill="#FF4FA3"/>`; })();
}
export function buildSite(st) {
  const a = 7.1, b = .1;
  let s = flat(a, b, a + 2.8, b + 1.8, .4, "#E8D2B2") + box(a + .3, b + .3, 0, a + 2.5, b + 1.5, Math.round(8 + 30 * (st.cur ? st.have / st.cur[2] : 1)), "#C9C2B8");
  [[a, b], [a + 2.8, b], [a, b + 1.8], [a + 2.8, b + 1.8]].forEach(([p, q]) => { s += `<path d="M${pt(p, q, 0)} L${pt(p, q, 70)}" stroke="#E0A200" stroke-width="4"/>`; });
  s += `<path d="M${pt(a, b + 1.8, 35)} L${pt(a + 2.8, b + 1.8, 35)} L${pt(a + 2.8, b, 35)} M${pt(a, b + 1.8, 70)} L${pt(a + 2.8, b + 1.8, 70)} L${pt(a + 2.8, b, 70)}" stroke="#E0A200" stroke-width="4" fill="none"/>`;
  const [x, y] = P(a + 1.4, b + 1.8, 6), pct = st.cur ? st.have / st.cur[2] : 1, label = st.cur ? st.cur[1].toUpperCase() : "ALL BUILT!";
  return s + `<g transform="translate(${f1(x)} ${f1(y)})"><rect x="-44" y="-6" width="88" height="36" rx="5" fill="#fff" stroke="#2B1B3D" stroke-width="2"/><text x="0" y="8" text-anchor="middle" font-size="9.5" font-weight="800" fill="#2B1B3D">${label}</text><rect x="-34" y="15" width="68" height="8" rx="4" fill="#eee"/><rect x="-34" y="15" width="${f1(68 * pct)}" height="8" rx="4" fill="#2EB8A8"/></g>`;
}
export function landmark(id) {
  if (id === "fountain") { const [x, y] = P(2, 5, 0); return `<ellipse cx="${x}" cy="${y}" rx="58" ry="29" fill="#B0AAA2" stroke="#7E7972" stroke-width="2"/><ellipse cx="${x}" cy="${y - 6}" rx="48" ry="24" fill="#7FD3FF"/><rect x="${x - 6}" y="${y - 46}" width="12" height="40" fill="#B0AAA2"/><ellipse cx="${x}" cy="${y - 46}" rx="20" ry="9" fill="#B0AAA2"/><path d="M${x} ${y - 48} q-18 -20 -26 4 M${x} ${y - 48} q18 -20 26 4" stroke="#BDEBFF" stroke-width="3" fill="none" class="twinkle"/>`; }
  if (id === "garden") return [[6.2, 7.4, "#FF4FA3"], [6.6, 7.6, "#FFB400"], [7.0, 7.3, "#B66BFF"], [7.4, 7.6, "#FF7A3D"], [7.8, 7.4, "#FF4FA3"]].map(([a, b, c]) => { const [x, y] = P(a, b, 0); return `<path d="M${x} ${y} v-16" stroke="#3FB96B" stroke-width="2"/><circle cx="${x}" cy="${y - 18}" r="6" fill="${c}"/><circle cx="${x}" cy="${y - 18}" r="2.2" fill="#FFE066"/>`; }).join("") + flat(6, 7, 8, 8, .2, "#8B5A2B", 'opacity=".35"');
  if (id === "swings") { const [x, y] = P(7.5, 4.5, 0); return `<path d="M${x - 26} ${y} L${x - 16} ${y - 60} L${x + 16} ${y - 60} L${x + 26} ${y}" stroke="#D9774A" stroke-width="4" fill="none"/><path d="M${x - 8} ${y - 60} v40 M${x + 4} ${y - 60} v40" stroke="#555" stroke-width="1.5"/><rect x="${x - 11}" y="${y - 22}" width="18" height="5" rx="2" fill="#2EB8A8"/>`; }
  if (id === "lights") { const [x0, y0] = P(3.6, 4, 70), [x1, y1] = P(6.4, 6.6, 60); return `<path d="M${x0} ${y0} Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + 30} ${x1} ${y1}" stroke="#2B1B3D" fill="none"/>` + [.15, .3, .45, .6, .75, .9].map((t, i) => { const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t + Math.sin(t * 3.14) * 15; return `<rect class="twinkle" style="animation-delay:${i * .25}s" x="${f1(x - 5)}" y="${f1(y + 2)}" width="10" height="13" rx="4" fill="${["#FF4FA3", "#FFB400", "#2EE6C5"][i % 3]}"/>`; }).join("") + (() => { const [px, py] = P(3.6, 4, 0), [qx, qy] = P(6.4, 6.6, 0); return `<path d="M${px} ${py} L${x0} ${y0} M${qx} ${qy} L${x1} ${y1}" stroke="#8B5A2B" stroke-width="4"/>`; })(); }
  if (id === "rainbow") { const [x, y] = P(5, 8.5, 0); return ["#FF5A7A", "#FFB400", "#FFE066", "#7BE07A", "#5AB8F5", "#B66BFF"].map((c, i) => `<path d="M${x - 46 + i * 6} ${y} a${46 - i * 6} ${50 - i * 6} 0 0 1 ${92 - i * 12} 0" stroke="${c}" stroke-width="6" fill="none"/>`).join(""); }
  return "";
}
// ---------- treehouse clubhouse features ----------
const corkArt = pacts => `<rect x="-60" y="-96" width="120" height="76" rx="4" fill="#C68A55" stroke="#8B5A2B" stroke-width="4"/><rect x="-55" y="-91" width="110" height="66" fill="#D9A86C"/>` +
  [["#FFE066", -50, -86], ["#FF9EC4", -18, -84], ["#A7E6CF", 14, -87], ["#C7BCF0", -36, -56], ["#FFE066", -2, -54], ["#FF9EC4", 28, -56]].slice(0, Math.max(2, Math.min(6, pacts))).map(([c, x, y]) => `<rect x="${x}" y="${y}" width="26" height="24" fill="${c}"/><circle cx="${x + 13}" cy="${y + 2}" r="2.5" fill="#E63946"/><path d="M${x + 4} ${y + 10} h18 M${x + 4} ${y + 15} h12" stroke="#2B1B3D" stroke-opacity=".4"/>`).join("") +
  `<text x="0" y="-100" text-anchor="middle" font-size="11" font-weight="800" fill="#2B1B3D">PACT BOARD</text>`;
const trophyArt = `<rect x="-62" y="-30" width="124" height="6" fill="#8B5A2B"/>` + [[-50, "#FFB400"], [-14, "#C7C7D1"], [22, "#D98A55"]].map(([x, c]) => `<path d="M${x} -30 h20 v-4 h-6 v-6 q11 -2 11 -17 h-30 q0 15 11 17 v6 h-6z" fill="${c}" stroke="#7A5B3A" stroke-opacity=".3"/>`).join("") +
  [0, 1, 2].map(i => `<rect x="${-54 + i * 38}" y="-100" width="28" height="32" fill="#fff" transform="rotate(${i * 5 - 5} ${-40 + i * 38} -84)"/><rect x="${-51 + i * 38}" y="-97" width="22" height="20" fill="${["#8FD3FF", "#FF9EC4", "#A7E6CF"][i]}" transform="rotate(${i * 5 - 5} ${-40 + i * 38} -84)"/>`).join("") + `<text x="0" y="-14" text-anchor="middle" font-size="10" font-weight="800" fill="#2B1B3D">TROPHY WALL</text>`;
export function onWallArt(side, slot, art, s = .7) {
  const [x, y] = side ? P(slot, 0, 28) : P(0, slot, 28);
  return `<g transform="matrix(${s} ${side ? s / 2 : -s / 2} 0 ${s} ${f1(x)} ${f1(y)})">${art}</g>`;
}
export const pactBoard = n => onWallArt(0, 1.5, corkArt(n), .72);
export const trophyWall = () => onWallArt(1, 5.5, trophyArt, .72);
export function focusTable(n) {
  const a = 2, b = .05;
  return [[a + .05, b + .05], [a + 2.85, b + .05], [a + .05, b + .85], [a + 2.85, b + .85]].map(([p, q]) => box(p, q, 0, p + .1, q + .1, 28, "#8B5A2B")).join("") + box(a, b, 28, a + 3, b + 1, 33, "#DDA56B") +
    [.25, 1.25, 2.25].map((o, i) => box(a + o, b + .2, 33, a + o + .5, b + .55, 35, "#C7BCF0") + poly([[a + o, b + .2, 35], [a + o + .5, b + .2, 35], [a + o + .5, b + .2, 52], [a + o, b + .2, 52]], "#2B1B3D") + (i < n ? poly([[a + o + .05, b + .2, 37], [a + o + .45, b + .2, 37], [a + o + .45, b + .2, 50], [a + o + .05, b + .2, 50]], "#5AC8FF") : "")).join("") +
    (() => { const [x, y] = P(a + 1.5, b, 80); return `<rect x="${f1(x - 40)}" y="${f1(y - 10)}" width="80" height="18" rx="9" fill="#2B1B3D"/><text x="${f1(x)}" y="${f1(y + 3)}" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">FOCUS TABLE</text>`; })();
}
export function mailbox(a, b, unread) {
  const [x, y] = P(a + .5, b + .5, 0);
  return `<ellipse cx="${x}" cy="${y}" rx="12" ry="5" fill="#000" opacity=".12"/><rect x="${x - 2}" y="${y - 40}" width="4" height="40" fill="#8B5A2B"/><g transform="translate(${x} ${y - 40})"><path d="M-16 0 v-14 a16 11 0 0 1 32 0 v14z" fill="#1F5FAF" stroke="#123E73" stroke-width="1.5"/><rect x="14" y="-22" width="3" height="14" fill="#E63946"/>${unread ? `<rect x="17" y="-22" width="9" height="6" fill="#E63946"/>` : ""}<path d="M-8 -9 h13 v7 h-13z" fill="#fff"/><path d="M-8 -9 l6.5 4 l6.5 -4" stroke="#E63946" fill="none"/>${unread ? `<circle cx="14" cy="-30" r="8" fill="#D62828"/><text x="14" y="-26.5" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">${unread}</text>` : ""}</g>`;
}
export const CLUB_MASK = new Set(["2,0", "3,0", "4,0", "0,4", "w0:1", "w0:2", "w1:5", "w1:6"]);
export const BALLOON_COLORS = [["#FF4FA3", "#FFB400"], ["#2EB8A8", "#FFFFFF"], ["#B66BFF", "#FFE066"], ["#FF7A3D", "#2B1B3D"], ["#5AB8F5", "#FFFFFF"], ["#7BE07A", "#FF4FA3"], ["#E63946", "#FFE066"], ["#FFE066", "#E6007E"]];
