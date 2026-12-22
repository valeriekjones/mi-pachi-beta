// Mi Pachi beta: drawings (animals, environments, house) as SVG strings.
export const ANIMALS = {};

const eyes = (d, y = 50, gap = 8) => `<circle cx="${50 - gap}" cy="${y}" r="4.2" fill="${d}"/><circle cx="${50 + gap}" cy="${y}" r="4.2" fill="${d}"/><circle cx="${51.3 - gap}" cy="${y - 1.4}" r="1.4" fill="#fff"/><circle cx="${51.3 + gap}" cy="${y - 1.4}" r="1.4" fill="#fff"/>`;
const cheeks = (y = 58, gap = 15) => `<circle cx="${50 - gap}" cy="${y}" r="4" fill="#FF8FB1" opacity=".5"/><circle cx="${50 + gap}" cy="${y}" r="4" fill="#FF8FB1" opacity=".5"/>`;
const mouth = (d, y, sad) => sad ? `<path d="M46 ${y + 2} Q50 ${y - 2} 54 ${y + 2}" stroke="${d}" stroke-width="2.2" fill="none" stroke-linecap="round"/>` : `<path d="M46 ${y} Q50 ${y + 4} 54 ${y}" stroke="${d}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
const nose = (y, c = "#3B2A3F", w = 3.4) => `<ellipse cx="50" cy="${y}" rx="${w}" ry="${w * 0.72}" fill="${c}"/>`;
const D = "#2B1B2F";
const body = (c, y = 86, rx = 24) => `<ellipse cx="50" cy="${y}" rx="${rx}" ry="13" fill="${c}"/>`;
const roundEars = (c, inner, y = 30, x = 20, r = 9) => `<circle cx="${50 - x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${50 + x}" cy="${y}" r="${r}" fill="${c}"/>${inner ? `<circle cx="${50 - x}" cy="${y}" r="${r / 2}" fill="${inner}"/><circle cx="${50 + x}" cy="${y}" r="${r / 2}" fill="${inner}"/>` : ""}`;
const pointEars = (c, inner, h = 22, w = 14, y = 36) => `<path d="M${30 - w / 2} ${y} L${30} ${y - h} L${30 + w} ${y - 4} Z" fill="${c}"/><path d="M${70 + w / 2} ${y} L${70} ${y - h} L${70 - w} ${y - 4} Z" fill="${c}"/>${inner ? `<path d="M${30 - w / 4} ${y - 3} L${30} ${y - h + 7} L${30 + w * .6} ${y - 5} Z" fill="${inner}"/><path d="M${70 + w / 4} ${y - 3} L${70} ${y - h + 7} L${70 - w * .6} ${y - 5} Z" fill="${inner}"/>` : ""}`;
const head = (c, cy = 50, rx = 24, ry = 22) => `<ellipse cx="50" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}"/>`;
const muzzle = (c, y = 59, rx = 11, ry = 8) => `<ellipse cx="50" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>`;
const whisk = `<path d="M24 54 L36 56 M24 60 L36 59 M76 54 L64 56 M76 60 L64 59" stroke="${D}" stroke-width="1.1" opacity=".45"/>`;

function camelid(b, c, sad, fluff, earLong) {
  const ears = earLong ? `<path d="M35 30 Q27 10 34 6 Q40 14 41 26 Z" fill="${b}"/><path d="M65 30 Q73 10 66 6 Q60 14 59 26 Z" fill="${b}"/>` : `<path d="M33 30 L29 14 L40 24 Z" fill="${b}"/><path d="M67 30 L71 14 L60 24 Z" fill="${b}"/><path d="M33 27 L31 19 L37 24 Z" fill="${c}"/><path d="M67 27 L69 19 L63 24 Z" fill="${c}"/>`;
  return `<ellipse cx="50" cy="90" rx="30" ry="12" fill="${b}"/>${fluff ? `<circle cx="34" cy="86" r="9" fill="${b}"/><circle cx="66" cy="86" r="9" fill="${b}"/><circle cx="50" cy="82" r="10" fill="${b}"/>` : ""}
    <rect x="40" y="48" width="20" height="38" rx="10" fill="${b}"/>${fluff ? `<circle cx="42" cy="66" r="5" fill="${b}"/><circle cx="58" cy="72" r="5" fill="${b}"/>` : ""}${ears}
    <ellipse cx="50" cy="40" rx="${fluff ? 17 : 15}" ry="17" fill="${b}"/>${fluff ? `<circle cx="50" cy="22" r="7" fill="${b}"/><circle cx="43" cy="24" r="6" fill="${b}"/><circle cx="57" cy="24" r="6" fill="${b}"/>` : ""}
    <ellipse cx="50" cy="51" rx="10" ry="8" fill="${c}"/>${eyes(D, 39)}${cheeks(46, 13)}<path d="M50 49 L50 52" stroke="${D}" stroke-width="2" stroke-linecap="round"/>${mouth(D, 53, sad)}`;
}
function cat(b, c, sad, extra = "", earC) {
  return `${body(b)}${pointEars(b, earC || c)}${head(b)}${extra}${muzzle(c, 59, 10, 7)}${eyes(D)}${cheeks()}${nose(55, "#E98A8A", 2.6)}${mouth(D, 60, sad)}${whisk}`;
}
function bird(b, face, beak, sad, extra = "") {
  return `${extra}<ellipse cx="50" cy="66" rx="28" ry="30" fill="${b}"/><ellipse cx="50" cy="46" rx="22" ry="20" fill="${b}"/>${face ? `<ellipse cx="41" cy="45" rx="9" ry="8" fill="${face}"/><ellipse cx="59" cy="45" rx="9" ry="8" fill="${face}"/>` : ""}${eyes(D, 45, 9)}<path d="M44 52 Q50 46 56 52 Q54 64 50 66 Q46 64 44 52 Z" fill="${beak}"/>${cheeks(54, 17)}`;
}

const S = {
  alpaca: (m) => camelid("#FFF4E6", "#F2C6A0", m, true, false),
  llama: (m) => camelid("#E9D5B9", "#C79D72", m, false, true) + `<path d="M40 70 h20 v8 h-20z" fill="#E63946" opacity=".85"/><path d="M40 74 h20" stroke="#FFB400" stroke-width="2"/>`,
  sloth: (m) => `${body("#A48B73")}${head("#A48B73", 50, 25, 23)}<ellipse cx="50" cy="52" rx="19" ry="15" fill="#EADBC8"/><path d="M33 47 Q41 44 46 52 Q40 55 33 50Z M67 47 Q59 44 54 52 Q60 55 67 50Z" fill="#5E4A3A"/>${eyes(D, 49, 8)}${nose(56, "#3B2A2A", 3)}${mouth(D, 61, m)}${cheeks(59, 15)}`,
  macaw: (m) => bird("#E63946", "#FFF4F4", "#F4F1EA", m, `<path d="M22 70 Q10 90 30 96 L44 80Z M78 70 Q90 90 70 96 L56 80Z" fill="#2A6FDB"/><path d="M26 82 Q20 92 32 95 L40 84Z M74 82 Q80 92 68 95 L60 84Z" fill="#FFC300"/>`) + `<path d="M50 58 Q54 60 52 66" stroke="#333" stroke-width="2" fill="none"/>`,
  frog: (m) => `<ellipse cx="50" cy="84" rx="26" ry="13" fill="#2D6FF2"/><ellipse cx="50" cy="56" rx="27" ry="20" fill="#2D6FF2"/><circle cx="36" cy="36" r="11" fill="#2D6FF2"/><circle cx="64" cy="36" r="11" fill="#2D6FF2"/><circle cx="36" cy="36" r="6.5" fill="#fff"/><circle cx="64" cy="36" r="6.5" fill="#fff"/><circle cx="36" cy="37" r="3.8" fill="${D}"/><circle cx="64" cy="37" r="3.8" fill="${D}"/><circle cx="34" cy="60" r="3" fill="${D}"/><circle cx="68" cy="66" r="2.5" fill="${D}"/><circle cx="56" cy="74" r="2" fill="${D}"/>${mouth(D, 58, m).replace(/M46/g, "M40").replace(/54 /g, "60 ")}${cheeks(57)}`,
  axolotl: (m) => `${body("#F7B6C8")}${[0, 1, 2].map(i => `<path d="M26 ${38 + i * 9} q-14 -6 -18 ${-2 + i * 3}" stroke="#E5578A" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M74 ${38 + i * 9} q14 -6 18 ${-2 + i * 3}" stroke="#E5578A" stroke-width="5" stroke-linecap="round" fill="none"/>`).join("")}<ellipse cx="50" cy="50" rx="27" ry="21" fill="#F7B6C8"/>${eyes(D, 47, 12)}${mouth(D, 56, m)}${cheeks(55, 19)}`,
  grizzly: (m) => `${body("#8B5E3C")}${roundEars("#8B5E3C", "#C49A6C")}${head("#8B5E3C")}${muzzle("#C49A6C")}${eyes(D)}${nose(55, D)}${mouth(D, 61, m)}${cheeks(57)}`,
  raccoon: (m) => `${body("#9A9AA6")}${pointEars("#9A9AA6", "#4A4A55", 16, 16)}${head("#9A9AA6")}<path d="M27 46 Q50 36 73 46 Q66 56 50 50 Q34 56 27 46Z" fill="#2E2E38"/><ellipse cx="50" cy="60" rx="12" ry="9" fill="#F2F2F2"/>${eyes("#111", 47, 10).replace(/fill="#111"/g, 'fill="#fff"').replace(/r="1.4" fill="#fff"/g, 'r="2.2" fill="#111"')}${nose(56, D)}${mouth(D, 62, m)}`,
  moose: (m) => `${body("#6B4A32")}<path d="M28 30 Q8 26 6 8 Q14 16 18 10 Q20 20 26 16 Q26 24 34 26Z M72 30 Q92 26 94 8 Q86 16 82 10 Q80 20 74 16 Q74 24 66 26Z" fill="#D8B98C"/><ellipse cx="50" cy="48" rx="18" ry="20" fill="#7A5438"/><ellipse cx="50" cy="64" rx="14" ry="11" fill="#5C3E2A"/><path d="M28 40 l-8 -4 l2 8Z M72 40 l8 -4 l-2 8Z" fill="#7A5438"/>${eyes(D, 44, 9)}<circle cx="45" cy="64" r="2" fill="${D}"/><circle cx="55" cy="64" r="2" fill="${D}"/>${mouth(D, 69, m)}`,
  beaver: (m) => `${body("#8A5A36")}${roundEars("#8A5A36", null, 32, 20, 6)}${head("#8A5A36")}${muzzle("#C9A17A", 58, 12, 9)}${eyes(D)}${nose(54, D)}<rect x="46" y="61" width="8" height="8" rx="1.5" fill="#F29B3A"/><path d="M50 61 v8" stroke="#8A5A36" stroke-width="1"/>`,
  polarbear: (m) => `${body("#F7F4EC")}${roundEars("#F7F4EC", "#E2DCCD")}${head("#F7F4EC")}${muzzle("#ECE6D6")}${eyes(D)}${nose(55, D, 4)}${mouth(D, 61, m)}${cheeks(57)}`,
  arcticfox: (m) => `${body("#FFFFFF")}${pointEars("#F4F6FA", "#C9D3E6")}${head("#F4F6FA", 50, 25, 21)}<path d="M27 52 Q50 80 73 52 Q62 62 50 62 Q38 62 27 52 Z" fill="#E3E9F4"/>${eyes(D, 48)}${nose(58, D, 3)}${cheeks(55)}`,
  seal: (m) => `<ellipse cx="50" cy="70" rx="30" ry="26" fill="#A9B4C2"/><ellipse cx="50" cy="48" rx="24" ry="22" fill="#B8C2CF"/><path d="M20 80 q-8 8 2 12 l10 -6Z M80 80 q8 8 -2 12 l-10 -6Z" fill="#8F9BAA"/>${eyes(D, 46, 10).replace(/r="4.2"/g, 'r="5.4"')}${muzzle("#D7DEE7", 57, 9, 6)}${nose(54, D, 2.6)}${mouth(D, 59, m)}<path d="M30 56 L40 57 M30 60 L40 59 M70 56 L60 57 M70 60 L60 59" stroke="${D}" stroke-width="1" opacity=".5"/>`,
  penguin: (m) => `<ellipse cx="50" cy="62" rx="27" ry="34" fill="#2E3A59"/><ellipse cx="50" cy="66" rx="18" ry="26" fill="#FFFFFF"/><ellipse cx="50" cy="44" rx="18" ry="14" fill="#FFFFFF"/><path d="M30 40 Q34 52 40 52 Q36 44 36 38Z M70 40 Q66 52 60 52 Q64 44 64 38Z" fill="#FFC93C"/>${eyes(D, 42)}<path d="M45 49 L55 49 L50 55 Z" fill="#F08A24"/>${cheeks(50)}<ellipse cx="38" cy="95" rx="8" ry="3.5" fill="#F08A24"/><ellipse cx="62" cy="95" rx="8" ry="3.5" fill="#F08A24"/>`,
  lion: (m) => `${body("#E8B05A")}<circle cx="50" cy="48" r="34" fill="#B5652A"/>${[...Array(12)].map((_, i) => `<circle cx="${50 + 30 * Math.cos(i * Math.PI / 6)}" cy="${48 + 30 * Math.sin(i * Math.PI / 6)}" r="9" fill="#C97A35"/>`).join("")}${roundEars("#E8B05A", "#C97A35", 28, 18, 7)}${head("#F0BF6A", 50, 22, 20)}${muzzle("#FBE3B5", 58, 10, 7)}${eyes(D, 47)}${nose(54, "#6B3A2A", 3)}${mouth(D, 60, m)}`,
  elephant: (m) => `${body("#9AA3B5")}<ellipse cx="22" cy="48" rx="17" ry="22" fill="#8790A3"/><ellipse cx="78" cy="48" rx="17" ry="22" fill="#8790A3"/><ellipse cx="22" cy="48" rx="10" ry="14" fill="#F2B6C3" opacity=".6"/><ellipse cx="78" cy="48" rx="10" ry="14" fill="#F2B6C3" opacity=".6"/>${head("#9AA3B5", 46, 22, 22)}<path d="M44 54 Q42 74 50 80 Q58 84 62 78 Q54 76 56 54Z" fill="#9AA3B5"/>${eyes(D, 42)}${cheeks(52, 17)}`,
  giraffe: (m) => `<ellipse cx="50" cy="94" rx="24" ry="10" fill="#F2C25B"/><rect x="41" y="44" width="18" height="50" rx="8" fill="#F2C25B"/><circle cx="46" cy="62" r="4" fill="#B5702E"/><circle cx="54" cy="76" r="4.5" fill="#B5702E"/><circle cx="46" cy="86" r="3.5" fill="#B5702E"/><path d="M41 22 v-12 M59 22 v-12" stroke="#B5702E" stroke-width="4" stroke-linecap="round"/><circle cx="41" cy="9" r="3.5" fill="#6B3A2A"/><circle cx="59" cy="9" r="3.5" fill="#6B3A2A"/><path d="M30 28 l-10 -4 l6 8Z M70 28 l10 -4 l-6 8Z" fill="#F2C25B"/><ellipse cx="50" cy="34" rx="17" ry="16" fill="#F2C25B"/><circle cx="40" cy="26" r="3" fill="#B5702E"/><ellipse cx="50" cy="45" rx="11" ry="8" fill="#FBE0A6"/>${eyes(D, 32)}<circle cx="46" cy="45" r="1.6" fill="${D}"/><circle cx="54" cy="45" r="1.6" fill="${D}"/>${mouth(D, 48, m)}`,
  camel: (m) => camelid("#D9A766", "#E9C48F", m, false, false) + `<path d="M58 80 Q72 62 86 80Z" fill="#C99558"/>`,
  fennec: (m) => `${body("#F2D3A2")}<path d="M34 42 L14 4 L44 30Z M66 42 L86 4 L56 30Z" fill="#F2D3A2"/><path d="M33 36 L20 12 L40 30Z M67 36 L80 12 L60 30Z" fill="#F7B7A3"/>${head("#F2D3A2", 52, 22, 19)}<path d="M30 54 Q50 76 70 54 Q60 62 50 62 Q40 62 30 54Z" fill="#FFF6E8"/>${eyes(D, 50)}${nose(60, D, 2.8)}${cheeks(57)}`,
  hedgehog: (m) => `${body("#C8A27A")}<path d="M14 64 Q10 20 50 16 Q90 20 86 64Z" fill="#6B4A32"/>${[...Array(14)].map((_, i) => { const a = Math.PI + i * Math.PI / 13; return `<path d="M${50 + 34 * Math.cos(a)} ${54 + 34 * Math.sin(a)} l${8 * Math.cos(a)} ${8 * Math.sin(a)}" stroke="#4A3222" stroke-width="5" stroke-linecap="round"/>`; }).join("")}${head("#EAD3B4", 56, 22, 19)}${eyes(D, 53)}${nose(62, D, 3.4)}${mouth(D, 66, m)}${cheeks(61)}`,
  reindeer: (m) => `${body("#8C6239")}<path d="M38 26 Q30 8 22 4 M30 14 L22 16 M34 20 L26 24 M62 26 Q70 8 78 4 M70 14 L78 16 M66 20 L74 24" stroke="#D9C2A0" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M28 36 l-10 -4 l4 9Z M72 36 l10 -4 l-4 9Z" fill="#8C6239"/>${head("#9B6E43", 48, 19, 20)}${muzzle("#E6D2B5", 60, 11, 8)}${eyes(D, 45)}${nose(57, "#3B2A2A", 3.6)}${mouth(D, 63, m)}${cheeks(56, 14)}`,
  panda: (m) => `${body("#FFFFFF")}<ellipse cx="50" cy="88" rx="24" ry="9" fill="#2B2B33"/>${roundEars("#2B2B33", null)}${head("#FFFFFF")}<ellipse cx="41" cy="49" rx="7" ry="9" fill="#2B2B33" transform="rotate(25 41 49)"/><ellipse cx="59" cy="49" rx="7" ry="9" fill="#2B2B33" transform="rotate(-25 59 49)"/>${eyes("#FFFFFF", 49, 8).replace(/r="1.4" fill="#fff"/g, 'r="2" fill="#111"').replace(/r="4.2"/g, 'r="3.2"')}${nose(57, D, 3.2)}${mouth(D, 62, m)}${cheeks(59)}`,
  redpanda: (m) => `${body("#C1440E")}${pointEars("#C1440E", "#FFFFFF", 16, 18)}${head("#D2601A")}<ellipse cx="38" cy="42" rx="5" ry="3" fill="#FFF"/><ellipse cx="62" cy="42" rx="5" ry="3" fill="#FFF"/><ellipse cx="50" cy="60" rx="13" ry="9" fill="#FFF"/><path d="M36 50 Q38 62 44 66" stroke="#7A2A08" stroke-width="3" fill="none"/><path d="M64 50 Q62 62 56 66" stroke="#7A2A08" stroke-width="3" fill="none"/>${eyes(D, 49)}${nose(57, D, 3)}${mouth(D, 62, m)}`,
  snowleopard: (m) => cat("#E7E7E2", "#F7F7F3", m, `<circle cx="34" cy="40" r="2.6" fill="#55585F"/><circle cx="66" cy="40" r="2.6" fill="#55585F"/><circle cx="50" cy="33" r="2.4" fill="#55585F"/><circle cx="40" cy="34" r="2" fill="#55585F"/><circle cx="60" cy="34" r="2" fill="#55585F"/><circle cx="29" cy="52" r="2.2" fill="#55585F"/><circle cx="71" cy="52" r="2.2" fill="#55585F"/>`, "#C9C9C2"),
  monkey: (m) => `${body("#A59A8A")}<circle cx="50" cy="48" r="30" fill="#B7AC9C"/><circle cx="22" cy="50" r="8" fill="#D9928A"/><circle cx="78" cy="50" r="8" fill="#D9928A"/><ellipse cx="50" cy="54" rx="18" ry="17" fill="#E07A6E"/>${eyes(D, 50, 7)}<circle cx="47" cy="58" r="1.5" fill="${D}"/><circle cx="53" cy="58" r="1.5" fill="${D}"/>${mouth(D, 62, m)}`,
  shiba: (m) => `${body("#E0913F")}${pointEars("#E0913F", "#F7E3C9", 18, 16)}${head("#E0913F")}<path d="M28 52 Q50 82 72 52 Q64 58 50 58 Q36 58 28 52Z" fill="#FFF6E8"/><ellipse cx="40" cy="42" rx="4" ry="2.4" fill="#FFF6E8"/><ellipse cx="60" cy="42" rx="4" ry="2.4" fill="#FFF6E8"/>${eyes(D, 48)}${nose(56, D, 3.2)}${mouth(D, 61, m)}${cheeks(57)}`,
  tiger: (m) => cat("#F28C28", "#FFF4E6", m, `<path d="M50 28 v8 M44 30 l2 6 M56 30 l-2 6 M26 46 h8 M27 52 h6 M74 46 h-8 M73 52 h-6" stroke="#2B1B1B" stroke-width="3" stroke-linecap="round"/>`, "#FFF4E6"),
  peacock: (m) => `${[...Array(9)].map((_, i) => { const a = Math.PI + (i + .5) * Math.PI / 9; return `<ellipse cx="${50 + 38 * Math.cos(a)}" cy="${62 + 38 * Math.sin(a)}" rx="9" ry="12" fill="#1E9E6A" transform="rotate(${a * 180 / Math.PI + 90} ${50 + 38 * Math.cos(a)} ${62 + 38 * Math.sin(a)})"/><circle cx="${50 + 38 * Math.cos(a)}" cy="${62 + 38 * Math.sin(a)}" r="4" fill="#1D4ED8"/><circle cx="${50 + 38 * Math.cos(a)}" cy="${62 + 38 * Math.sin(a)}" r="1.8" fill="#FFC93C"/>`; }).join("")}<ellipse cx="50" cy="76" rx="18" ry="20" fill="#1D5FD8"/><ellipse cx="50" cy="50" rx="16" ry="16" fill="#2563EB"/><path d="M50 34 v-12 M44 36 l-5 -11 M56 36 l5 -11" stroke="#1D4ED8" stroke-width="1.6"/><circle cx="50" cy="21" r="2.6" fill="#1D4ED8"/><circle cx="39" cy="24" r="2.6" fill="#1D4ED8"/><circle cx="61" cy="24" r="2.6" fill="#1D4ED8"/><ellipse cx="43" cy="49" rx="5" ry="4" fill="#fff"/><ellipse cx="57" cy="49" rx="5" ry="4" fill="#fff"/>${eyes(D, 49, 7)}<path d="M46 55 L54 55 L50 61Z" fill="#B7A58A"/>`,
  kangaroo: (m) => `${body("#C8875A")}<path d="M36 32 Q30 6 38 4 Q44 14 42 30Z M64 32 Q70 6 62 4 Q56 14 58 30Z" fill="#C8875A"/><path d="M37 28 Q34 12 38 9 Q41 16 40 28Z M63 28 Q66 12 62 9 Q59 16 60 28Z" fill="#F2C4A8"/>${head("#C8875A", 46, 18, 18)}<ellipse cx="50" cy="60" rx="11" ry="10" fill="#E2B08A"/>${eyes(D, 42, 8)}${nose(57, D, 3.4)}${mouth(D, 63, m)}${cheeks(52, 14)}`,
  koala: (m) => `${body("#9EA3AD")}<circle cx="24" cy="38" r="15" fill="#9EA3AD"/><circle cx="76" cy="38" r="15" fill="#9EA3AD"/><circle cx="24" cy="38" r="9" fill="#F1EEF2"/><circle cx="76" cy="38" r="9" fill="#F1EEF2"/>${head("#AEB3BC", 52, 23, 21)}${eyes(D, 48, 11)}<ellipse cx="50" cy="56" rx="7" ry="9" fill="#2E2E38"/>${mouth(D, 66, m)}${cheeks(60, 17)}`,
  platypus: (m) => `${body("#7A5236", 88, 28)}${head("#8A5E3E", 52, 26, 22)}${eyes(D, 44, 10)}<ellipse cx="50" cy="62" rx="20" ry="9" fill="#3E3A44"/><circle cx="45" cy="60" r="1.4" fill="#222"/><circle cx="55" cy="60" r="1.4" fill="#222"/>${cheeks(52, 18)}`,
  kiwi: (m) => `<ellipse cx="50" cy="64" rx="32" ry="28" fill="#8B6A45"/>${[...Array(10)].map((_, i) => `<path d="M${24 + i * 5.5} ${46 + (i % 2) * 6} q2 6 0 12" stroke="#6E5233" stroke-width="2" fill="none"/>`).join("")}<ellipse cx="44" cy="50" rx="16" ry="15" fill="#9A7650"/>${eyes(D, 47, 6).replace(/r="4.2"/g, 'r="3"')}<path d="M38 54 Q24 70 14 86" stroke="#E8D9B5" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M40 92 v6 M60 92 v6" stroke="#E8D9B5" stroke-width="3" stroke-linecap="round"/>`,
  turtle: (m) => `<ellipse cx="50" cy="74" rx="34" ry="20" fill="#3F7D4E"/><path d="M30 70 L40 62 L60 62 L70 70 L60 80 L40 80Z" fill="#5FA36C"/><path d="M40 62 L36 54 M60 62 L64 54 M30 70 L20 72 M70 70 L80 72 M40 80 L36 88 M60 80 L64 88" stroke="#2E5E3A" stroke-width="2"/><path d="M18 84 q-8 6 0 10 l10 -4Z M82 84 q8 6 0 10 l-10 -4Z" fill="#8CC08A"/><ellipse cx="50" cy="42" rx="16" ry="15" fill="#8CC08A"/>${eyes(D, 40, 7)}${mouth(D, 47, m)}${cheeks(46, 11)}`,
  lemur: (m) => `<path d="M76 92 Q96 70 86 30 Q84 20 78 24" stroke="#F4F4F4" stroke-width="9" fill="none"/>${[0, 1, 2, 3, 4].map(i => `<path d="M${80 + i} ${80 - i * 12} l9 2" stroke="#2B2B33" stroke-width="6"/>`).join("")}${body("#A9A9B1")}${pointEars("#8E8E96", "#F4F4F4", 14, 16)}${head("#F4F4F4", 50, 23, 21)}<circle cx="41" cy="48" r="8" fill="#2B2B33"/><circle cx="59" cy="48" r="8" fill="#2B2B33"/><path d="M44 54 L50 66 L56 54Z" fill="#2B2B33"/>${eyes("#F2A900", 48, 9)}${mouth(D, 67, m)}`,
};
for (const [k, f] of Object.entries(S)) ANIMALS[k] = { draw: f };
ANIMALS.alpaca.hatOK = true;

// Returns an SVG (viewBox 0 0 100 100) of the animal, facing forward.
export function animalSVG(kind, opts = {}) {
  const a = ANIMALS[kind] || ANIMALS.alpaca, sad = opts.mood === "sad";
  const hat = opts.hat && (kind === "alpaca" || !ANIMALS[kind]) ? `<path d="M32 28 Q50 4 68 28 Z" fill="${opts.hat}"/><rect x="30" y="25" width="40" height="6" rx="3" fill="#FFB400"/><circle cx="50" cy="8" r="5" fill="#29D3C2"/>` : "";
  const label = opts.label || kind;
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}">${a.draw(sad)}${hat}</svg>`;
}

export const ENVIRONMENTS = {
  mountains: { label: "Mountains", emoji: "🏔️" },
  beach: { label: "Beach", emoji: "🏖️" },
  forest: { label: "Forest", emoji: "🌲" },
  city: { label: "City", emoji: "🏙️" },
  desert: { label: "Desert", emoji: "🌵" },
  snow: { label: "Snowy", emoji: "❄️" },
  savanna: { label: "Savanna", emoji: "🌾" }, jungle: { label: "Jungle", emoji: "🌿" }, bamboo: { label: "Bamboo", emoji: "🎋" },
  outback: { label: "Outback", emoji: "🪨" }, meadow: { label: "Meadow", emoji: "🌼" }, fuji: { label: "Mount Fuji", emoji: "🗻" },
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
    case "savanna":
      g = `<path d="M0 188 Q200 172 400 190 L400 260 L0 260Z" fill="${night ? "#7A6A2E" : "#E2C25B"}"/><path d="M300 190 v-46" stroke="#6B4226" stroke-width="7"/><ellipse cx="300" cy="140" rx="46" ry="12" fill="${night ? "#2F5E3A" : "#4E8F3A"}"/><path d="M60 192 v-26" stroke="#6B4226" stroke-width="4"/><ellipse cx="60" cy="164" rx="24" ry="7" fill="${night ? "#2F5E3A" : "#5C9E44"}"/>` + Array.from({ length: 30 }, (_, i) => `<path d="M${i * 14} 200 l3 -10 l3 10" stroke="${night ? "#5E5226" : "#C9A63E"}" stroke-width="2" fill="none"/>`).join("");
      break;
    case "jungle":
      g = `<path d="M0 196 Q200 178 400 198 L400 260 L0 260Z" fill="${night ? "#1F4A2E" : "#3E9B4F"}"/><path d="M0 215 Q120 205 220 218 T400 214 L400 228 Q200 222 0 230Z" fill="${night ? "#2C5E7A" : "#5BB5D6"}" opacity=".85"/>` + [[10, 60], [70, 40], [330, 50], [380, 70]].map(([x, h]) => `<path d="M${x} 200 q-4 ${-h} 4 ${-h - 50}" stroke="#5B3A21" stroke-width="7" fill="none"/>` + [0, 1, 2, 3].map(j => `<ellipse cx="${x + (j % 2 ? 22 : -22)}" cy="${150 - h - j * 8}" rx="28" ry="9" fill="${night ? "#1E5A34" : "#2E8B47"}" transform="rotate(${j % 2 ? 20 : -20} ${x} ${150 - h})"/>`).join("")).join("") + `<path d="M0 0 Q40 40 30 90 M400 0 Q360 50 372 110" stroke="${night ? "#1E5A34" : "#2E8B47"}" stroke-width="4" fill="none"/>`;
      break;
    case "bamboo":
      g = `<path d="M0 196 Q200 182 400 198 L400 260 L0 260Z" fill="${night ? "#2E5233" : "#8CC63F"}"/>` + [14, 44, 70, 318, 346, 378].map((x, i) => `<rect x="${x}" y="${40 + (i % 3) * 14}" width="11" height="${170 - (i % 3) * 14}" rx="4" fill="${night ? "#3E7A44" : "#6DB33F"}"/>` + [0, 1, 2, 3, 4].map(j => `<rect x="${x - 1}" y="${70 + j * 28}" width="13" height="3" rx="1.5" fill="${night ? "#2E5E33" : "#4E8F2E"}"/>`).join("") + `<ellipse cx="${x + 16}" cy="${60 + (i % 3) * 14}" rx="14" ry="4" fill="${night ? "#3E7A44" : "#7CC44A"}" transform="rotate(-25 ${x + 16} ${60 + (i % 3) * 14})"/>`).join("");
      break;
    case "outback":
      g = `<path d="M0 190 Q200 176 400 192 L400 260 L0 260Z" fill="${night ? "#7A3A22" : "#D9774A"}"/><path d="M250 192 Q260 150 300 148 Q350 146 362 192Z" fill="${night ? "#8A3A22" : "#C4532E"}"/><path d="M262 172 h90" stroke="#A8441F" stroke-width="2" opacity=".6"/>` + [40, 110, 180].map(x => `<ellipse cx="${x}" cy="200" rx="16" ry="7" fill="${night ? "#5E6B3A" : "#9AA35A"}"/>`).join("");
      break;
    case "meadow":
      g = `<path d="M0 180 Q100 150 200 176 T400 168 L400 260 L0 260Z" fill="${night ? "#3E6B3A" : "#8FD46A"}"/><path d="M0 205 Q200 186 400 206 L400 260 L0 260Z" fill="${night ? "#2F5E33" : "#6CC04A"}"/>` + Array.from({ length: 22 }, (_, i) => `<circle cx="${(i * 47) % 400}" cy="${210 + (i * 13) % 40}" r="3" fill="${["#FFF", "#FFD93B", "#FF8FB1"][i % 3]}"/>`).join("");
      break;
    case "fuji":
      g = `<path d="M60 200 L170 70 Q200 58 230 70 L340 200Z" fill="${night ? "#5A5A9A" : "#7C88C9"}"/><path d="M170 70 Q200 58 230 70 L250 94 Q236 88 224 98 Q212 86 200 96 Q186 86 174 98 Q164 90 150 94Z" fill="#fff"/><path d="M0 200 Q200 186 400 202 L400 260 L0 260Z" fill="${night ? "#2F5E3A" : "#7BC950"}"/>` + [30, 360].map(x => `<path d="M${x} 210 v-40" stroke="#6B4226" stroke-width="4"/><circle cx="${x}" cy="166" r="18" fill="#FFB7C9"/><circle cx="${x - 10}" cy="174" r="11" fill="#FFC9D6"/>`).join("");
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

// ---------- tiny planet (the home scene) ----------
const GROUND = { mountains: "#7BC950", snow: "#EEF4FF", desert: "#F2C078", jungle: "#3E9B4F", savanna: "#E2C25B", beach: "#F6D98B", bamboo: "#8CC63F", outback: "#D9774A", meadow: "#8FD46A", fuji: "#7BC950", forest: "#5DB34A", city: "#9AA5C7" };
const PROP = {
  peak: `<path d="M-22 4 L0 -34 L22 4Z" fill="#8E7CC3"/><path d="M-7 -22 L0 -34 L7 -22 L2 -24 L-2 -20Z" fill="#fff"/>`,
  pine: `<path d="M-12 0 L0 -36 L12 0Z" fill="#2F8F4E"/><rect x="-2" y="0" width="4" height="6" fill="#6B4226"/>`,
  snowpine: `<path d="M-12 0 L0 -36 L12 0Z" fill="#2F7F5E"/><path d="M-6 -18 L0 -36 L6 -18 L2 -20 L-2 -17Z" fill="#fff"/><rect x="-2" y="0" width="4" height="6" fill="#6B4226"/>`,
  cactus: `<path d="M0 4 V-30 M0 -12 H-9 V-22 M0 -18 H9 V-28" stroke="#3FA34D" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  palm: `<path d="M0 4 Q-3 -20 4 -38" stroke="#8C5A3C" stroke-width="4" fill="none"/><path d="M4 -38 q-18 -2 -24 10 M4 -38 q16 -8 26 2 M4 -38 q-4 -14 -16 -18 M4 -38 q10 -14 22 -14" stroke="#3FA34D" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  acacia: `<path d="M0 4 V-26" stroke="#6B4226" stroke-width="4"/><ellipse cx="0" cy="-30" rx="26" ry="7" fill="#4E8F3A"/>`,
  bamboo: `<rect x="-6" y="-44" width="5" height="48" rx="2" fill="#6DB33F"/><rect x="2" y="-36" width="5" height="40" rx="2" fill="#5AA332"/><path d="M-6 -30 h5 M-6 -16 h5 M2 -22 h5 M2 -8 h5" stroke="#3E7A24" stroke-width="1.5"/><ellipse cx="-12" cy="-40" rx="8" ry="2.5" fill="#7CC44A" transform="rotate(-25 -12 -40)"/>`,
  rock: `<path d="M-22 4 Q-20 -20 0 -22 Q22 -22 24 4Z" fill="#C4532E"/>`,
  flower: `<path d="M0 4 V-12" stroke="#3FA34D" stroke-width="2"/><circle cx="0" cy="-14" r="5" fill="#FF8FB1"/><circle cx="0" cy="-14" r="2" fill="#FFD93B"/>`,
  leafy: `<path d="M0 4 V-24" stroke="#5B3A21" stroke-width="4"/><ellipse cx="-12" cy="-26" rx="14" ry="5" fill="#2E8B47" transform="rotate(-25 -12 -26)"/><ellipse cx="12" cy="-26" rx="14" ry="5" fill="#2E8B47" transform="rotate(25 12 -26)"/><ellipse cx="0" cy="-32" rx="5" ry="12" fill="#3FA34D"/>`,
  blossom: `<path d="M0 4 V-22" stroke="#6B4226" stroke-width="4"/><circle cx="0" cy="-28" r="13" fill="#FFB7C9"/><circle cx="-9" cy="-22" r="8" fill="#FFC9D6"/><circle cx="9" cy="-22" r="8" fill="#FFC9D6"/>`,
  igloo: `<path d="M-16 4 A16 16 0 0 1 16 4Z" fill="#fff" stroke="#C9D6F2"/><path d="M-5 4 A5 6 0 0 1 5 4Z" fill="#6C7BB0"/>`,
};
const PROPS = {
  mountains: [[-58, "peak"], [-38, "pine"], [36, "pine"], [56, "peak"]],
  snow: [[-56, "snowpine"], [-36, "igloo"], [38, "snowpine"], [58, "snowpine"]],
  desert: [[-50, "cactus"], [42, "cactus"], [60, "rock"]],
  jungle: [[-58, "leafy"], [-38, "palm"], [38, "leafy"], [58, "palm"]],
  savanna: [[-52, "acacia"], [46, "acacia"], [-34, "flower"]],
  beach: [[-50, "palm"], [44, "palm"]],
  bamboo: [[-56, "bamboo"], [-38, "bamboo"], [40, "bamboo"], [58, "bamboo"]],
  outback: [[-50, "rock"], [44, "cactus"]],
  meadow: [[-54, "flower"], [-42, "flower"], [-30, "pine"], [38, "flower"], [52, "pine"]],
  fuji: [[-50, "blossom"], [46, "blossom"]],
  forest: [[-56, "pine"], [-40, "pine"], [38, "pine"], [56, "pine"]],
};
export function skyPhase(hour, vibe) {
  if (vibe === "night") return "night";
  return hour >= 6 && hour < 17 ? "day" : hour >= 17 && hour < 20 ? "dusk" : "night";
}
// viewBox 0 0 400 300; planet top sits at y=196
export function planetSVG(scene, vibe, hour = new Date().getHours()) {
  const v = VIBES[vibe] || VIBES.sunny, ph = skyPhase(hour, vibe), id = "p" + Math.random().toString(36).slice(2, 7);
  const sky = ph === "day" ? v.sky : ph === "dusk" ? ["#FF9E7A", "#FFD6A5"] : ["#14103A", "#3B2D7A"];
  const stars = ph === "night" ? Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 67) % 400}" cy="${(i * 41) % 170 + 6}" r="${i % 4 ? 1 : 1.8}" fill="#fff" opacity="${i % 3 ? .55 : .95}"/>`).join("") : "";
  const sun = ph === "night" ? `<circle cx="334" cy="54" r="17" fill="#FFF6C8"/><circle cx="342" cy="49" r="15" fill="${sky[0]}"/>` : ph === "dusk" ? `<circle cx="330" cy="150" r="26" fill="#FFB86B" opacity=".9"/>` : `<circle cx="330" cy="56" r="22" fill="#FFE27A"/>`;
  const clouds = ph === "day" ? `<g fill="#fff" opacity=".85"><ellipse cx="78" cy="58" rx="26" ry="9"/><ellipse cx="94" cy="52" rx="15" ry="9"/><ellipse cx="236" cy="38" rx="20" ry="7"/></g>` : "";
  const back = scene === "fuji" ? `<path d="M110 230 L180 110 Q200 100 220 110 L290 230Z" fill="${ph === "night" ? "#4E4E8A" : "#9AA4D9"}"/><path d="M180 110 Q200 100 220 110 L232 128 Q220 122 210 130 Q200 120 190 130 Q178 122 168 128Z" fill="#fff"/>`
    : scene === "mountains" || scene === "snow" ? `<path d="M0 230 L60 150 L110 200 L170 130 L230 210 L290 140 L350 200 L400 160 L400 300 L0 300Z" fill="${ph === "night" ? "#3D3570" : "#B7AEE0"}" opacity=".7"/>` : "";
  const g = GROUND[scene] || "#7BC950", night = ph === "night";
  const ring = scene === "beach" ? `<circle cx="200" cy="476" r="290" fill="#3FB6E8" opacity=".55"/>` : "";
  const props = (PROPS[scene] || []).map(([a, k]) => `<g transform="rotate(${a} 200 476) translate(200 198)">${PROP[k]}</g>`).join("");
  return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient><radialGradient id="${id}g" cx=".5" cy=".1" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>
    <rect width="400" height="300" fill="url(#${id})"/>${stars}${sun}${clouds}${back}${ring}
    <circle cx="200" cy="476" r="280" fill="${g}" ${night ? 'filter="brightness(.7)"' : ""}/><circle cx="200" cy="476" r="280" fill="url(#${id}g)"/><circle cx="200" cy="476" r="280" fill="none" stroke="rgba(0,0,0,.08)" stroke-width="6"/>
    ${night ? `<circle cx="200" cy="476" r="280" fill="#0B0830" opacity=".28"/>` : ""}${props}</svg>`;
}
