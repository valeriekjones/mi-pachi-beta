// Mi Pachi beta: the front porch, where overnight finds and gifts from buddies are waiting.
const parcel = (x, y, s, c, r) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="1" rx="22" ry="5" fill="#2B1B3D" opacity=".22"/><rect x="-19" y="-28" width="38" height="28" rx="4" fill="${c}"/><rect x="-22" y="-35" width="44" height="10" rx="4" fill="${c}"/><rect x="-22" y="-27" width="44" height="3" fill="#2B1B3D" opacity=".14"/><rect x="-4" y="-35" width="8" height="35" fill="${r}"/><path d="M0 -35 q-15 -15 -16 -3 q1 6 16 3 q15 -15 16 -3 q-1 6 -16 3" fill="${r}"/></g>`;
const satchel = `<g class="bob"><ellipse cx="0" cy="1" rx="22" ry="5" fill="#2B1B3D" opacity=".22"/><path d="M-13 -24 q13 -24 26 0" fill="none" stroke="#7A3E1D" stroke-width="4"/><rect x="-20" y="-27" width="40" height="27" rx="8" fill="#B0683F"/><path d="M-20 -21 q0 -6 7 -6 h26 q7 0 7 6 v4 q-20 12 -40 0z" fill="#8B4A26"/><rect x="-4" y="-15" width="8" height="9" rx="2" fill="#FFD23F"/><g class="twinkle"><path d="M22 -42 l2.6 6 6 2.6 -6 2.6 -2.6 6 -2.6 -6 -6 -2.6 6 -2.6z" fill="#FFE066"/></g></g>`;
const pot = (x, y, c) => `<g transform="translate(${x} ${y})"><path d="M-11 -16 h22 l-3 16 h-16z" fill="#C8643B"/><rect x="-13" y="-20" width="26" height="6" rx="2" fill="#D9784C"/><path d="M0 -20 v-14 M-6 -20 q-2 -8 -6 -11 M6 -20 q2 -8 6 -11" stroke="#3FA34D" stroke-width="3" fill="none" stroke-linecap="round"/>${[[0, -36], [-12, -32], [12, -32]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="6" fill="${c}"/><circle cx="${a}" cy="${b}" r="2.2" fill="#FFE066"/>`).join("")}</g>`;
/* o: pet (svg group standing at 0,0), finds, gifts, t (day|dusk|night), label */
export function porchSVG(o) {
  const night = o.t === "night", wall = night ? "#B98A62" : "#F2D3AC", line = night ? "#A67850" : "#E3BD90", glow = night ? .75 : .38;
  const lights = Array.from({ length: 11 }, (_, i) => { const x = 14 + i * 33.2, y = 22 + 10 * Math.sin((i % 5.5) / 5.5 * Math.PI); return `<circle class="twinkle" style="animation-delay:${(i * .23).toFixed(2)}s" cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="4.5" fill="${["#FFE066", "#FF8FCB", "#7BE8FF"][i % 3]}"/>`; }).join("");
  const gifts = Math.min(3, o.gifts || 0), cols = [["#FF6FAE", "#FFE066"], ["#2EB8A8", "#FFF3DC"], ["#8C5BFF", "#FFB400"]];
  return `<svg viewBox="0 0 360 200" role="img" aria-label="${o.label || "Your front porch"}">
    <defs><radialGradient id="pglow"><stop offset="0" stop-color="#FFE9A8" stop-opacity="${glow}"/><stop offset="1" stop-color="#FFE9A8" stop-opacity="0"/></radialGradient></defs>
    <rect width="360" height="200" fill="${wall}"/>${[34, 64, 94, 124].map(y => `<path d="M0 ${y} H360" stroke="${line}" stroke-width="2"/>`).join("")}
    <rect y="0" width="360" height="13" fill="#C4612A"/>${Array.from({ length: 19 }, (_, i) => `<circle cx="${i * 20}" cy="13" r="10" fill="${i % 2 ? "#C4612A" : "#D9784C"}"/>`).join("")}
    <path d="M0 22 Q90 44 180 22 T360 22" fill="none" stroke="#5E2C12" stroke-width="1.6" opacity=".55"/>${lights}
    <g><path d="M140 152 V84 a40 40 0 0 1 80 0 V152z" fill="#8B5A2B"/><path d="M147 152 V85 a33 33 0 0 1 66 0 V152z" fill="#2F7FD6"/><path d="M180 54 V152" stroke="#2469B5" stroke-width="2"/><circle cx="180" cy="84" r="15" fill="#FFE9A8"/><path d="M165 84 h30 M180 69 v30" stroke="#8B5A2B" stroke-width="3"/><circle cx="180" cy="84" r="15" fill="none" stroke="#8B5A2B" stroke-width="4"/><circle cx="203" cy="118" r="4" fill="#FFD23F"/></g>
    <g transform="translate(252 78)"><circle r="62" fill="url(#pglow)"/><path d="M0 -26 v8" stroke="#2B1B3D" stroke-width="3"/><rect x="-9" y="-18" width="18" height="24" rx="4" fill="#FFE066" stroke="#2B1B3D" stroke-width="3"/><path d="M-12 -18 h24" stroke="#2B1B3D" stroke-width="4" stroke-linecap="round"/></g>
    <rect y="150" width="360" height="50" fill="#A0693A"/><rect y="150" width="360" height="6" fill="#C68A55"/>${[60, 120, 180, 240, 300].map(x => `<path d="M${180 + (x - 180) * .9} 156 L${180 + (x - 180) * 1.25} 200" stroke="#8B5A2B" stroke-width="2"/>`).join("")}
    <ellipse cx="180" cy="170" rx="50" ry="10" fill="#E6007E"/><ellipse cx="180" cy="170" rx="40" ry="7" fill="#FFB400"/><ellipse cx="180" cy="170" rx="28" ry="4.5" fill="#2EE6C5"/>
    ${pot(22, 160, "#FF6FAE")}${pot(338, 160, "#B66BFF")}
    <g transform="translate(88 180)">${o.pet || ""}</g>
    ${o.finds ? `<g transform="translate(142 190)">${satchel}</g>` : ""}
    ${Array.from({ length: gifts }, (_, i) => parcel([238, 284, 262][i], [184, 190, 160][i], [1, 1.05, .8][i], ...cols[i])).reverse().join("")}
  </svg>`;
}
