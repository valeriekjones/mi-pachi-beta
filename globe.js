// Drawings from the original Mi Pachi app (planet, Pachi, casita, flower pots, add-ons) plus the inside of the casita.
function flower(c,stage,x,w=0){
  const g=[],y=372,col=w?mix(c.c,"#8E8A99",w===1?.35:.8):c.c,st=w===2?"#8A7A4A":"#3E9B3A",lf=w===2?"#9A8A55":"#4CB548",tilt=[0,16,42][w];
  if(stage===0)g.push(`<ellipse cx="${x}" cy="${y}" rx="16" ry="6" fill="#6B4423"/><circle cx="${x}" cy="${y-4}" r="4" fill="#C9A26B"/>`);
  const h=[0,26,58,88,112,128][stage];
  if(stage>0){
    g.push(`<path d="M${x} ${y} C ${x-8} ${y-h*.4}, ${x+8} ${y-h*.7}, ${x} ${y-h}" stroke="${st}" stroke-width="6" fill="none" stroke-linecap="round"/>`);
    g.push(`<ellipse cx="${x-11}" cy="${y-h*.35}" rx="12" ry="5" fill="${lf}" transform="rotate(${-30+tilt} ${x-11} ${y-h*.35})"/>`);
    if(stage>=2)g.push(`<ellipse cx="${x+12}" cy="${y-h*.6}" rx="13" ry="5.5" fill="${st}" transform="rotate(${30+tilt} ${x+12} ${y-h*.6})"/>`);
    const fy=y-h;
    if(stage===3)g.push(`<ellipse cx="${x}" cy="${fy-8}" rx="9" ry="13" fill="${col}"/><path d="M${x-9} ${fy-4} Q${x} ${fy+6} ${x+9} ${fy-4}" fill="${st}"/>`);
    if(stage>=4){const r=stage===5?17:13;let p="";for(let i=0;i<7;i++){const a=i*Math.PI*2/7;p+=`<ellipse cx="${x+Math.cos(a)*r}" cy="${fy+Math.sin(a)*r}" rx="${r*.75}" ry="${r*.5}" fill="${col}" transform="rotate(${a*180/Math.PI} ${x+Math.cos(a)*r} ${fy+Math.sin(a)*r})"/>`}
      g.push(p+`<circle cx="${x}" cy="${fy}" r="${r*.55}" fill="${w===2?"#B8A878":"#FFD23F"}"/>`)}
    if(stage===5&&!w)g.push(`<g class="twinkle"><path d="M${x+28} ${fy-26} l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" fill="#FFE066"/></g><g class="twinkle" style="animation-delay:.7s"><path d="M${x-30} ${fy-6} l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2z" fill="#fff"/></g>`);
  }
  const pot=`<path d="M${x-26} ${y-4} h52 l-7 44 h-38 z" fill="#C8643B"/><path d="M${x-29} ${y-10} h58 v10 h-58z" fill="#A84E2C"/><path d="M${x-24} ${y+10} h48 l-1 8 h-46z" fill="${c.c}"/><path d="M${x+10} ${y} l-5 40 h9 l6 -40z" fill="#000" opacity=".12"/>`;
  return `<g class="pc"><g transform="rotate(${tilt} ${x} ${y})">${g.join("")}</g>${pot}</g>`;
}
const STARS=(()=>{let s=7,r=()=>(s=(s*9301+49297)%233280)/233280;return Array.from({length:70},()=>[r()*1200,r()*620,r()*1.8+.6,r()<.3])})();
const mix=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),x=p(a),y=p(b);return "#"+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,"0")).join("")};
function pet(jump,m=0){
  return `<g class="${jump?"jump":""}"><g class="${m===2?"":"bob"}">
  <ellipse cx="4" cy="0" rx="38" ry="7" fill="#000" opacity=".2"/>
  ${[-26,-12,6,20].map(x=>`<rect x="${x}" y="-30" width="11" height="30" rx="5.5" fill="#EAD6BE"/>`).join("")}
  <circle cx="-16" cy="-42" r="22" fill="#FFF3E2"/><circle cx="4" cy="-48" r="25" fill="#FFF3E2"/><circle cx="22" cy="-40" r="20" fill="#FFF3E2"/><circle cx="-2" cy="-32" r="24" fill="#FFF3E2"/><circle cx="-28" cy="-48" r="10" fill="#FFF3E2"/>
  <path d="M-30 -36 q30 14 60 0" stroke="#F2DFC8" stroke-width="5" fill="none" stroke-linecap="round"/>
  <rect x="14" y="-104" width="24" height="62" rx="12" fill="#FFF3E2"/><circle cx="20" cy="-70" r="9" fill="#FFF3E2"/><circle cx="34" cy="-80" r="8" fill="#FFF3E2"/>
  <ellipse cx="28" cy="-108" rx="27" ry="22" fill="#FFF3E2"/>
  <path d="M4 -112 q-8 -14 2 -22 q8 8 6 20z M50 -112 q8 -14 -2 -22 q-8 8 -6 20z" fill="#EAD6BE"/>
  <path d="M2 -116 q26 -42 52 0 z" fill="#FF4FA3"/><path d="M4 -121 q24 -10 48 0 l-1 6 q-23 -9 -46 0z" fill="#FFB400"/><path d="M8 -128 l6 -6 6 6 6 -6 6 6 6 -6 6 6" stroke="#2EE6C5" stroke-width="3" fill="none" stroke-linejoin="round"/>
  <path d="M2 -116 q-6 14 0 26 q6 -2 8 -10 z M54 -116 q6 14 0 26 q-6 -2 -8 -10 z" fill="#FF4FA3"/><circle cx="1" cy="-88" r="4" fill="#FFB400"/><circle cx="55" cy="-88" r="4" fill="#FFB400"/>
  <circle cx="28" cy="-160" r="8" fill="#2EE6C5"/>
  ${m===2?`<path d="M14 -106 q5 4 10 0 M32 -106 q5 4 10 0" stroke="#2B1B3D" stroke-width="3" fill="none" stroke-linecap="round"/><text x="62" y="-150" font-family="Fredoka,sans-serif" font-size="22" fill="#C7BCF0" class="twinkle">z</text><text x="78" y="-176" font-family="Fredoka,sans-serif" font-size="30" fill="#C7BCF0" class="twinkle" style="animation-delay:.6s">Z</text>`:`<g class="blink"><circle cx="19" cy="-106" r="5" fill="#2B1B3D"/><circle cx="37" cy="-106" r="5" fill="#2B1B3D"/><circle cx="20.5" cy="-108" r="1.8" fill="#fff"/><circle cx="38.5" cy="-108" r="1.8" fill="#fff"/></g>`}
  ${m===1?`<g transform="translate(70 -190)"><ellipse cx="40" cy="0" rx="58" ry="26" fill="#fff"/><circle cx="2" cy="30" r="7" fill="#fff"/><circle cx="-8" cy="42" r="4" fill="#fff"/><text x="40" y="8" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="22" fill="#2B1B3D">¿comida?</text></g>`:""}
  <ellipse cx="13" cy="-97" rx="5" ry="3" fill="#FF8FB8" opacity=".7"/><ellipse cx="43" cy="-97" rx="5" ry="3" fill="#FF8FB8" opacity=".7"/>
  <path d="${m?"M23 -93 q5 -4 10 0":"M23 -96 q5 5 10 0"}" stroke="#2B1B3D" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  </g></g>`;
}
function addonSVG(id){
  const T={
  hammock:`<rect x="-44" y="-64" width="8" height="64" rx="4" fill="#8B5A2B"/><rect x="36" y="-64" width="8" height="64" rx="4" fill="#8B5A2B"/><path d="M-38 -54 Q0 -14 38 -54" stroke="#FF4FA3" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M-30 -46 Q0 -20 30 -46" stroke="#FFB400" stroke-width="4" fill="none"/>`,
  cuy:`<rect x="-46" y="-26" width="92" height="26" rx="6" fill="none" stroke="#E8D6BE" stroke-width="5"/><ellipse cx="-22" cy="-12" rx="16" ry="11" fill="#9C6B3E"/><ellipse cx="2" cy="-12" rx="15" ry="11" fill="#FFF3E2"/><ellipse cx="25" cy="-12" rx="15" ry="11" fill="#E08A3C"/><circle cx="-32" cy="-16" r="2.5" fill="#2B1B3D"/><circle cx="-8" cy="-16" r="2.5" fill="#2B1B3D"/><circle cx="15" cy="-16" r="2.5" fill="#2B1B3D"/>`,
  mural:`<rect x="-46" y="-60" width="92" height="60" rx="6" fill="#FFF3DC"/><circle cx="-24" cy="-34" r="14" fill="#FF4FA3"/><path d="M-6 -12 l14 -34 14 34z" fill="#2EE6C5"/><circle cx="30" cy="-40" r="10" fill="#FFB400"/><path d="M-40 -8 h80" stroke="#B66BFF" stroke-width="6"/>`,
  nook:`<rect x="-40" y="-24" width="80" height="10" rx="5" fill="#8B5A2B"/><rect x="-36" y="-14" width="7" height="14" fill="#8B5A2B"/><rect x="29" y="-14" width="7" height="14" fill="#8B5A2B"/><rect x="-30" y="-46" width="14" height="22" fill="#FF4FA3"/><rect x="-14" y="-42" width="10" height="18" fill="#2EE6C5"/><rect x="-2" y="-50" width="12" height="26" fill="#FFB400"/><circle cx="26" cy="-36" r="10" fill="#7BE07A"/>`,
  hut:`<rect x="-32" y="-40" width="64" height="40" rx="6" fill="#E9A86A"/><path d="M-42 -38 L0 -72 L42 -38z" fill="#2EE6C5"/><path d="M-10 0 v-20 a10 10 0 0 1 20 0 v20z" fill="#7A3E1D"/><text x="0" y="-46" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="11" fill="#1A1240">Pachi</text>`,
  scope:`<path d="M0 -30 L-20 0 M0 -30 L20 0 M0 -30 L0 0" stroke="#C7BCF0" stroke-width="5" stroke-linecap="round"/><rect x="-30" y="-62" width="56" height="18" rx="9" fill="#5AC8FF" transform="rotate(-25 0 -50)"/><circle cx="26" cy="-70" r="8" fill="#FFE066"/>`,
  stall:`<rect x="-42" y="-30" width="84" height="30" rx="4" fill="#8B5A2B"/><rect x="-42" y="-70" width="6" height="40" fill="#8B5A2B"/><rect x="36" y="-70" width="6" height="40" fill="#8B5A2B"/><path d="M-50 -70 h100 l-6 16 h-88z" fill="#FF4FA3"/><path d="M-30 -70 h14 l-2 16 h-14z M2 -70 h14 l-1 16 h-14z M34 -70 h12 l-3 16 h-12z" fill="#fff"/><circle cx="-20" cy="-36" r="7" fill="#FFB400"/><circle cx="0" cy="-36" r="7" fill="#7BE07A"/><circle cx="20" cy="-36" r="7" fill="#FF5A5A"/>`,
  pots:`<rect x="-40" y="-8" width="80" height="8" rx="3" fill="#8B5A2B"/><rect x="-40" y="-40" width="80" height="6" rx="3" fill="#8B5A2B"/><path d="M-32 -8 q-6 -14 4 -24 h8 q10 10 4 24z" fill="#C8643B"/><path d="M-4 -8 q-8 -12 2 -22 h6 q10 10 2 22z" fill="#E08A3C"/><path d="M20 -8 q-4 -16 6 -18 q10 2 6 18z" fill="#A84E2C"/><path d="M-26 -40 q-6 -12 6 -18 q12 6 6 18z" fill="#E08A3C"/><path d="M12 -40 q-4 -14 8 -16 q12 4 6 16z" fill="#C8643B"/>`,
  textile:`<rect x="-46" y="-60" width="6" height="60" rx="3" fill="#8B5A2B"/><rect x="40" y="-60" width="6" height="60" rx="3" fill="#8B5A2B"/><path d="M-43 -56 Q0 -46 43 -56" stroke="#E8D6BE" stroke-width="2" fill="none"/><rect x="-34" y="-52" width="18" height="28" fill="#FF4FA3"/><rect x="-12" y="-50" width="18" height="30" fill="#FFB400"/><rect x="10" y="-52" width="18" height="26" fill="#2EE6C5"/><path d="M-34 -42 h18 M-12 -38 h18 M10 -40 h18" stroke="#fff" stroke-width="3"/>`,
  fire:`<path d="M-26 -4 l52 -10 M-26 -14 l52 10" stroke="#8B5A2B" stroke-width="8" stroke-linecap="round"/><path d="M0 -60 q20 24 10 44 q-10 10 -20 0 q-10 -20 10 -44z" fill="#FF7A3D" class="twinkle"/><path d="M0 -40 q10 14 4 26 h-8 q-6 -12 4 -26z" fill="#FFE066"/>`,
  swing:`<path d="M-36 0 L-24 -72 L24 -72 L36 0" stroke="#8B5A2B" stroke-width="7" fill="none" stroke-linejoin="round"/><path d="M-8 -72 v48 M8 -72 v48" stroke="#E8D6BE" stroke-width="3"/><rect x="-14" y="-26" width="28" height="7" rx="3" fill="#FF4FA3"/>`,
  moto:`<rect x="-34" y="-46" width="58" height="34" rx="10" fill="#E63946"/><path d="M-34 -46 h58 v-8 h-58z" fill="#1A1240"/><rect x="-28" y="-40" width="20" height="16" rx="3" fill="#9FE3FF"/><rect x="24" y="-30" width="18" height="8" rx="3" fill="#E63946"/><circle cx="-24" cy="-8" r="9" fill="#2B1B3D"/><circle cx="14" cy="-8" r="9" fill="#2B1B3D"/><circle cx="40" cy="-8" r="8" fill="#2B1B3D"/><circle cx="-24" cy="-8" r="3" fill="#C7BCF0"/><circle cx="14" cy="-8" r="3" fill="#C7BCF0"/>`,
  maize:`${[-30,-12,6,24].map(x=>`<path d="M${x} 0 v-60" stroke="#3E9B3A" stroke-width="4"/><path d="M${x} -40 q-14 -6 -18 -20 M${x} -26 q14 -6 18 -18" stroke="#4CB548" stroke-width="4" fill="none"/><ellipse cx="${x+5}" cy="-48" rx="5" ry="12" fill="#5B2A86"/>`).join("")}`,
  terraces:`<path d="M-50 0 h100 v-12 h-84 v-12 h68 v-12 h-52 v-12 h36 v-10 h-20z" fill="#6FBF5F"/><path d="M-50 0 h100 v-12 h-84 v-12 h68 v-12 h-52 v-12 h36" fill="none" stroke="#8E8A85" stroke-width="4"/>`,
  cactus:`<rect x="-10" y="-66" width="20" height="66" rx="10" fill="#3FA65A"/><path d="M-10 -36 h-12 v-18" stroke="#3FA65A" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 -28 h12 v-16" stroke="#3FA65A" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="0" cy="-68" r="7" fill="#FF4FA3"/><rect x="26" y="-22" width="14" height="22" rx="7" fill="#5FD068"/>`,
  alpaca:`<g transform="scale(.55)">${pet(false,0).replace(/#FF4FA3/g,"#2EE6C5").replace(/#2EE6C5"\/>/,'#FFB400"/>')}</g>`,
  charango:`<g transform="rotate(-30)"><ellipse cx="0" cy="-22" rx="20" ry="24" fill="#B0683F"/><circle cx="0" cy="-26" r="6" fill="#3A1E12"/><rect x="-4" y="-90" width="8" height="58" fill="#7A3E1D"/><rect x="-7" y="-100" width="14" height="14" rx="3" fill="#5E2C12"/><path d="M-2 -90 v68 M2 -90 v68" stroke="#FFF3DC" stroke-width="1"/></g>`,
  balloon:`<g class="bob"><path d="M-44 -40 a44 48 0 1 1 88 0 q0 30 -30 46 h-28 q-30 -16 -30 -46z" fill="#FF4FA3"/><path d="M-14 -86 q-14 40 0 92 M14 -86 q14 40 0 92" stroke="#FFB400" stroke-width="8" fill="none"/><path d="M-14 6 l4 20 M14 6 l-4 20" stroke="#E8D6BE" stroke-width="2"/><rect x="-14" y="26" width="28" height="20" rx="4" fill="#8B5A2B"/></g>`,
  kite:`<g class="bob" transform="scale(.7)"><path d="M0 -50 L34 0 L0 50 L-34 0z" fill="#2EE6C5"/><path d="M0 -50 L0 50 M-34 0 L34 0" stroke="#fff" stroke-width="3"/><path d="M0 50 q20 30 -10 50 q-30 20 0 50" stroke="#FFB400" stroke-width="3" fill="none"/></g>`,
  condor:`<g class="bob"><path d="M-80 0 q40 -30 80 0 q40 -30 80 0 q-40 -10 -80 10 q-40 -20 -80 -10z" fill="#2B1B3D"/><circle cx="0" cy="2" r="10" fill="#2B1B3D"/><path d="M-8 -4 q8 -8 16 0" stroke="#fff" stroke-width="4" fill="none"/></g>`};
  return T[id]||`<ellipse cx="0" cy="-2" rx="30" ry="6" fill="#000" opacity=".2"/><text x="0" y="-8" text-anchor="middle" font-size="56">${id}</text>`;
}
function casa(L,night,peru=true,flag=""){
  const on=k=>L>=k?"":" off",up=L>=7,rY=up?150:236,glass=night?"#FFD873":"#9FE3FF",blue="#1F5FAF";
  const bull=x=>`<g transform="translate(${x} ${rY-46})"><ellipse cx="0" cy="0" rx="17" ry="11" fill="#C8643B"/><circle cx="15" cy="-8" r="8" fill="#C8643B"/><path d="M10 -14 q-4 -10 2 -12 M20 -14 q4 -10 -2 -12" stroke="#FFF3DC" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-10 -2 h18 M-6 4 h12" stroke="#FFF3DC" stroke-width="2.5"/><circle cx="17" cy="-9" r="1.6" fill="#2B1B3D"/><rect x="-12" y="8" width="5" height="9" fill="#A84E2C"/><rect x="6" y="8" width="5" height="9" fill="#A84E2C"/></g>`;
  const tiles=(x1,x2,y,h)=>{let p="";for(let r=0;r<3;r++)for(let x=x1+8;x<x2-8;x+=18)p+=`<path d="M${x} ${y+r*h/3+4} q9 ${h/3-2} 18 0" stroke="#8E3520" stroke-width="2.5" fill="none"/>`;return p};
  return `
  <g class="pc${on(10)}"><path d="M40 364 A240 240 0 0 1 520 364" fill="none" stroke="#FF5A7A" stroke-width="12" opacity=".6"/><path d="M52 364 A228 228 0 0 1 508 364" fill="none" stroke="#FFB400" stroke-width="12" opacity=".6"/><path d="M64 364 A216 216 0 0 1 496 364" fill="none" stroke="#7BE07A" stroke-width="12" opacity=".6"/><path d="M76 364 A204 204 0 0 1 484 364" fill="none" stroke="#5AC8FF" stroke-width="12" opacity=".6"/></g>
  <g class="pc${L===1?"":" off"}"><line x1="150" y1="364" x2="150" y2="320" stroke="#8B5A2B" stroke-width="7"/><line x1="410" y1="364" x2="410" y2="320" stroke="#8B5A2B" stroke-width="7"/><line x1="150" y1="326" x2="410" y2="326" stroke="#FF4FA3" stroke-width="4" stroke-dasharray="10 8"/><rect x="226" y="290" width="108" height="48" rx="10" fill="#FFF3DC" stroke="#8B5A2B" stroke-width="5"/><text x="280" y="322" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="24" fill="#8B5A2B">mi casa</text><line x1="280" y1="338" x2="280" y2="364" stroke="#8B5A2B" stroke-width="6"/></g>
  <g class="pc${on(8)}"><path d="M46 364 a42 40 0 0 1 84 0z" fill="#C46A3A"/><path d="M74 364 a14 16 0 0 1 28 0z" fill="#3A1E12"/><path d="M58 338 q30 -18 60 0" stroke="#D98A55" stroke-width="5" fill="none"/>${night?'<path d="M78 364 a10 10 0 0 1 20 0z" fill="#FF9A3D" class="twinkle"/>':""}<rect x="436" y="312" width="92" height="52" rx="4" fill="#C98552"/><path d="M430 312 h104 v-10 h-104z" fill="#B5482A"/><path d="M444 330 h20 M480 344 h24 M450 352 h14" stroke="#B06F40" stroke-width="4" stroke-linecap="round"/></g>
  <g class="pc${on(2)}"><rect x="136" y="338" width="288" height="28" rx="4" fill="#8E8A85"/>${[[140,340,44],[188,342,38],[230,340,52],[286,342,40],[330,340,46],[380,342,40]].map(([x,y,w])=>`<path d="M${x} ${y+3} l4 -3 h${w-8} l4 4 v16 l-4 4 h-${w-8} l-4 -4z" fill="#A8A29B" stroke="#6E6A66" stroke-width="2"/>`).join("")}</g>
  <g class="pc${on(3)}"><rect x="150" y="236" width="260" height="104" fill="#C98552"/>${[0,1,2,3,4].map(r=>Array.from({length:7},(_,i)=>`<rect x="${152+i*37+(r%2?18:0)}" y="${240+r*20}" width="34" height="17" rx="2" fill="none" stroke="#B06F40" stroke-width="2"/>`).join("")).join("")}</g>
  <g class="pc${on(4)}"><rect x="150" y="236" width="260" height="104" fill="#F6EFE4"/><rect x="350" y="236" width="60" height="104" fill="#E6DCCD"/><rect x="150" y="318" width="260" height="22" fill="#D9A441"/><path d="M252 340 v-56 a26 26 0 0 1 52 0 v56z" fill="${blue}"/><path d="M262 340 v-50 a16 16 0 0 1 32 0 v50" fill="none" stroke="#174A8C" stroke-width="3"/><circle cx="296" cy="314" r="4" fill="#FFB400"/></g>
  <g class="pc${on(7)}"><rect x="160" y="150" width="240" height="88" fill="#F6EFE4"/><rect x="345" y="150" width="55" height="88" fill="#E6DCCD"/><rect x="182" y="160" width="196" height="72" rx="4" fill="#6B3A1E"/><path d="M176 160 h208 l-10 -10 h-188z" fill="#4E2914"/>${Array.from({length:6},(_,i)=>`<rect x="${192+i*31}" y="168" width="22" height="34" rx="3" fill="${glass}"/><path d="M${197+i*31} 168 v34 M${203+i*31} 168 v34 M${208+i*31} 168 v34" stroke="#6B3A1E" stroke-width="2"/>`).join("")}<rect x="182" y="208" width="196" height="24" fill="#8A4B26"/><path d="M190 214 h180 M190 222 h180" stroke="#6B3A1E" stroke-width="2"/></g>
  <g class="side">${L>=2?`<path d="M424 338 L462 318 L462 346 L424 366Z" fill="#6F6B66"/>`:""}${L>=3?`<path d="M410 236 L448 216 L448 320 L410 340Z" fill="${L>=4?"#D2C3AE":"#A9693D"}"/>${L>=4?`<path d="M410 318 L448 298 L448 320 L410 340Z" fill="#B88A33"/>`:""}`:""}${up?`<path d="M400 150 L436 132 L436 220 L400 238Z" fill="#D2C3AE"/>`:""}${L>=5?`<path d="M398 ${rY-40} L434 ${rY-58} L470 ${rY-16} L432 ${rY+2}Z" fill="#8E3520"/><path d="M432 ${rY+2} L470 ${rY-16} L470 ${rY-8} L436 ${rY+9}Z" fill="#6E2817"/>`:""}</g>
  <g class="pc${on(5)}"><path d="M128 ${rY+2} L162 ${rY-40} H398 L432 ${rY+2} Z" fill="#B5482A"/>${tiles(150,410,rY-38,40)}<path d="M162 ${rY-40} H398" stroke="#8E3520" stroke-width="5"/><rect x="124" y="${rY}" width="312" height="9" rx="4" fill="#8E3520"/></g>
  <g class="pc${on(6)}">${[172,336].map(x=>`<rect x="${x}" y="254" width="50" height="44" rx="4" fill="${glass}" stroke="${blue}" stroke-width="6"/><path d="M${x+25} 254 v44" stroke="${blue}" stroke-width="3"/><rect x="${x-4}" y="298" width="58" height="10" rx="4" fill="#8B5A2B"/>${[8,22,36,48].map((d,i)=>`<circle cx="${x+d}" cy="296" r="6" fill="${["#E63946","#FF4FA3","#E63946","#FFB400"][i]}"/>`).join("")}`).join("")}</g>
  <g class="pc${on(9)}">${up?`<path d="M200 232 h40 v46 l-20 8 l-20 -8z" fill="#E6007E"/><path d="M200 242 h40 M200 252 h40 M200 262 h40" stroke="#FFB400" stroke-width="4"/><path d="M200 247 h40 M200 257 h40" stroke="#2EE6C5" stroke-width="2"/>`:""}${[176,198,220,342,364,386].map((x,i)=>`<circle class="twinkle" style="animation-delay:${i*.25}s" cx="${x}" cy="${rY+14}" r="5" fill="${["#FFE066","#FF8FCB","#7BE8FF"][i%3]}"/>`).join("")}<path d="M150 ${rY+12} Q215 ${rY+22} 280 ${rY+12} Q345 ${rY+22} 410 ${rY+12}" fill="none" stroke="#5E2C12" stroke-width="2"/></g>
  <g class="pc${on(10)}">${peru?bull(240)+bull(320):""}<rect x="470" y="150" width="7" height="216" rx="3" fill="#E8D6BE"/>${peru?`<rect x="477" y="156" width="84" height="54" rx="6" fill="#fff"/><path d="M477 156 h28 v54 h-28z M533 156 h28 v54 h-28z" fill="#D91023"/>`:`<rect x="477" y="156" width="84" height="54" rx="6" fill="#fff"/><text x="519" y="198" text-anchor="middle" font-size="44">${flag}</text>`}<circle cx="473" cy="148" r="7" fill="#FFB400"/></g>`;
}
function sky(t,f,CX,CY,R){
  if(t==="night")return `<ellipse cx="260" cy="170" rx="260" ry="120" fill="#6B3FD9" opacity=".25"/><ellipse cx="980" cy="420" rx="300" ry="150" fill="#FF4FA3" opacity=".14"/>
  ${STARS.map(([x,y,r,tw],i)=>`<circle ${tw?`class="twinkle" style="animation-delay:${(i%7)*.3}s"`:""} cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="#fff" opacity="${tw?.9:.55}"/>`).join("")}
  <g class="shoot"><line x1="0" y1="0" x2="90" y2="30" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>
  <circle cx="1020" cy="140" r="46" fill="#FFE4A8"/><circle cx="1004" cy="128" r="9" fill="#F2C97E"/><circle cx="1040" cy="160" r="6" fill="#F2C97E"/>`;
  const sun=t==="dusk"?`<circle cx="1040" cy="260" r="70" fill="#FF7A3D" opacity=".35"/><circle cx="1040" cy="260" r="50" fill="#FFB347"/>`:`<circle cx="1030" cy="130" r="${f==="inti"?95:72}" fill="#FFE066" opacity=".35"/><circle cx="1030" cy="130" r="52" fill="#FFD23F"/>${f==="inti"?Array.from({length:16},(_,i)=>`<path transform="rotate(${i*22.5} 1030 130)" d="M1030 50 l8 -26 l8 26z" fill="#FFB400"/>`).join(""):""}`;
  const cloud=(x,y,s,o)=>`<g transform="translate(${x} ${y}) scale(${s})"><g class="cloud" style="animation-duration:${70+x/10}s;animation-delay:-${x/20}s"><ellipse cx="0" cy="0" rx="70" ry="26" fill="#fff" opacity="${o}"/><ellipse cx="40" cy="-16" rx="44" ry="26" fill="#fff" opacity="${o}"/><ellipse cx="-34" cy="-10" rx="34" ry="20" fill="#fff" opacity="${o}"/></g></g>`;
  const birds=t==="day"?`<g class="cloud" style="animation-duration:50s"><path d="M200 160 q10 -10 20 0 q10 -10 20 0 M250 140 q8 -8 16 0 q8 -8 16 0" stroke="#2B1B3D" stroke-width="3" fill="none" stroke-linecap="round"/></g>`:"";
  return `${sun}${cloud(160,120,1,.9)}${cloud(700,90,.8,.85)}${cloud(420,220,.6,.7)}${birds}`;
}
// ---------- beta wrappers ----------
export const ADDONS = [
  ["hammock", "Hammock", 25, "g"], ["cuy", "Cuy corral", 20, "g"], ["mural", "Mural wall", 30, "g"], ["nook", "Reading nook", 25, "g"], ["hut", "Pet hut", 35, "g"],
  ["scope", "Telescope", 30, "g"], ["stall", "Market stall", 35, "g"], ["pots", "Pottery shelf", 20, "g"], ["textile", "Textile line", 20, "g"], ["fire", "Campfire", 15, "g"],
  ["swing", "Swing", 20, "g"], ["moto", "Mototaxi", 45, "g"], ["maize", "Purple corn patch", 15, "g"], ["terraces", "Terraces", 25, "g"], ["cactus", "Cactus garden", 15, "g"],
  ["alpaca", "Alpaca friend", 40, "g"], ["charango", "Charango", 20, "g"], ["balloon", "Hot air balloon", 50, "s"], ["kite", "Kite", 15, "s"], ["condor", "Condor", 40, "s"],
];
export const addonName = id => (ADDONS.find(a => a[0] === id) || [id, ""])[1];
export const isSky = id => (ADDONS.find(a => a[0] === id) || [])[3] === "s";
export { pet, addonSVG, mix };
export function tod(vibe) { if (vibe === "night") return "night"; const h = new Date().getHours(); return h >= 7 && h < 17 ? "day" : (h >= 17 && h < 19) || (h >= 5 && h < 7) ? "dusk" : "night"; }
export const skyCSS = t => t === "night" ? "linear-gradient(#120B33,#2A1660)" : t === "dusk" ? "linear-gradient(#5B3C9E,#FF8A5B 70%,#FFC46B)" : "linear-gradient(#5AB8F5,#BDE7FF 70%,#FFF1D0)";
const GSLOT = [63, -63, 85, -85, 107, -107, 139, -139, 165, -165, 180], SSLOT = [[330, 150], [930, 560], [960, 200]], ORB = [[230, 480], [970, 300], [170, 400], [1040, 480], [420, 640], [790, 650], [120, 560], [1110, 580]];
const PANG = [-118, -96, -74, -52, 52, 74, 96, 118];

// the animal standing on the planet: original Pachi for alpacas, the drawn animal for everyone else
function petFor(animal, jump, w, svgOf) {
  if (animal === "alpaca") return pet(jump, w);
  const inner = svgOf(animal, { mood: w ? "sad" : "happy" }).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
  return `<g class="${jump ? "jump" : ""}"><g class="bob"><ellipse cx="0" cy="0" rx="40" ry="7" fill="#000" opacity=".2"/><svg x="-62" y="-122" width="124" height="124" viewBox="0 0 100 100">${inner}</svg>${w === 2 ? `<text x="50" y="-120" font-family="Fredoka,sans-serif" font-size="26" fill="#C7BCF0" class="twinkle">z</text>` : ""}</g></g>`;
}

/* opts: level 1-10, pct 0-1, cats [{c, stage 0-5}], animal, items [ids or emoji], t (day|dusk|night),
   care 0-2, peru, flag, label, wide, svgOf (animalSVG), id, jump, season {fx, lights} */
export function planetSVG(o) {
  const L = o.level || 1, CX = 600, CY = 410, R = 230, t = o.t || "day", night = t === "night", on = k => L >= k ? "" : " off";
  const g = Math.min(1, (o.pct || 0) * 1.8), grass = mix("#B9835A", "#5FD068", g), body = mix("#B0683F", "#F0893F", g), dark = mix("#7E4528", "#C4612A", g);
  const cid = "pcl" + Math.random().toString(36).slice(2, 7), w = o.care || 0;
  const pots = (o.cats || []).slice(0, 8).map((c, i) => `<g transform="rotate(${PANG[i]} ${CX} ${CY})"><g transform="translate(${CX} ${CY - R + 10}) scale(.95) translate(0 -412)">${flower(c, c.stage, 0, w)}</g></g>`).join("");
  const trees = [[3, -124], [5, 124], [7, -152], [9, 152]].map(([lv, a]) => `<g transform="rotate(${a} ${CX} ${CY})"><g class="pc${on(lv)}"><rect x="${CX - 5}" y="${CY - R - 30}" width="10" height="34" rx="4" fill="#8B5A2B"/><circle cx="${CX}" cy="${CY - R - 44}" r="24" fill="#3FB96B"/><circle cx="${CX - 8}" cy="${CY - R - 50}" r="9" fill="#6EE08F"/></g></g>`).join("");
  let gi = 0, si = 0;
  const adds = (o.items || []).map(id => {
    if (isSky(id)) { const p = SSLOT[si++ % SSLOT.length]; return `<g transform="translate(${p[0]} ${p[1]})"><g class="pc">${addonSVG(id)}</g></g>`; }
    if (gi >= GSLOT.length) { const p = ORB[(gi++ - GSLOT.length) % ORB.length]; return `<g transform="translate(${p[0]} ${p[1]}) scale(.8)"><g class="bob">${addonSVG(id)}</g></g>`; }
    const ang = GSLOT[gi++]; return `<g transform="rotate(${ang} ${CX} ${CY})"><g transform="translate(${CX} ${CY - R + 6}) scale(.72)"><g class="pc">${addonSVG(id)}</g></g></g>`;
  }).join("");
  const fx = o.season ? Array.from({ length: 12 }, (_, i) => `<text class="fall" style="animation-delay:${(i * 1.1) % 9}s;animation-duration:${8 + (i % 4) * 2}s" x="${(i * 97 + 60) % 1200}" y="0" font-size="${22 + (i % 3) * 8}">${o.season.fx[i % o.season.fx.length]}</text>`).join("") : "";
  const vb = o.wide ? "0 30 1200 660" : "180 10 840 720";
  return `<svg ${o.id ? `id="${o.id}"` : ""} viewBox="${vb}" preserveAspectRatio="xMidYMax meet" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${o.label || "A tiny planet"}">${sky(t, "", CX, CY, R)}${fx}
  <ellipse cx="${CX}" cy="${CY}" rx="${R + 150}" ry="60" fill="none" stroke="${night ? "#FFB400" : "#fff"}" stroke-width="3" stroke-dasharray="2 14" stroke-linecap="round" opacity=".55" transform="rotate(-12 ${CX} ${CY})"/>
  <circle cx="${CX}" cy="${CY}" r="${R + 26}" fill="${grass}" opacity=".15"/>${trees}
  <circle cx="${CX}" cy="${CY}" r="${R}" fill="${body}"/><clipPath id="${cid}"><circle cx="${CX}" cy="${CY}" r="${R}"/></clipPath>
  <g clip-path="url(#${cid})"><circle cx="${CX + 90}" cy="${CY + 90}" r="${R}" fill="${dark}" opacity=".55"/><circle cx="${CX - 90}" cy="${CY + 60}" r="28" fill="${dark}" opacity=".5"/><circle cx="${CX + 70}" cy="${CY + 20}" r="18" fill="${dark}" opacity=".5"/><circle cx="${CX - 30}" cy="${CY + 150}" r="22" fill="${dark}" opacity=".5"/><circle cx="${CX - 120}" cy="${CY - 60}" r="40" fill="#fff" opacity=".1"/></g>
  <circle cx="${CX}" cy="${CY}" r="${R - 8}" fill="none" stroke="${grass}" stroke-width="18"/>
  ${Array.from({ length: 24 }, (_, i) => `<path transform="rotate(${i * 15} ${CX} ${CY})" d="M${CX - 8} ${CY - R + 2} q4 -14 8 -2 q4 -16 8 2" fill="${grass}"/>`).join("")}
  <g transform="translate(${CX} ${CY - R + 6}) scale(.62) translate(-280 -364)" class="casa" data-casa="1">${casa(L, night, o.peru !== false, o.flag || "")}${o.season?.lights && L >= 4 ? `<path d="M150 ${L >= 7 ? 162 : 248} Q215 ${L >= 7 ? 176 : 262} 280 ${L >= 7 ? 162 : 248} Q345 ${L >= 7 ? 176 : 262} 410 ${L >= 7 ? 162 : 248}" fill="none" stroke="#2B1B3D" stroke-width="2"/>${[170, 205, 240, 280, 320, 355, 390].map((x, i) => `<circle class="twinkle" style="animation-delay:${i * .2}s" cx="${x}" cy="${(L >= 7 ? 170 : 256) + (i % 2) * 3}" r="6" fill="${["#FF4FA3", "#FFE066", "#2EE6C5", "#B66BFF"][i % 4]}"/>`).join("")}` : ""}</g>
  <g transform="rotate(-36 ${CX} ${CY})"><g transform="translate(${CX} ${CY - R + 4}) scale(.85)" class="petg">${petFor(o.animal || "alpaca", o.jump, w, o.svgOf)}</g></g>
  ${pots}${adds}
  ${w === 2 ? `<circle cx="${CX}" cy="${CY}" r="${R + 40}" fill="#120B33" opacity=".35"/>` : ""}
  <text x="${CX}" y="${CY + R + 46}" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="22" fill="${night ? "#C7BCF0" : "#2B1B3D"}" opacity=".8">${o.caption || ""}</text></svg>`;
}
export const stageFor = (done, total) => { if (!total) return 0; const p = done / total; return p >= 1 ? 5 : p >= .66 ? 4 : p >= .4 ? 3 : p >= .15 ? 2 : done ? 1 : 0; };
export const potSVG = (c, stage) => `<svg viewBox="-34 214 68 200" aria-hidden="true">${flower({ c }, stage, 0, 0)}</svg>`;

// ---------- inside the casita ----------
// furniture: [id, name, cost, wall?, svg drawn in viewBox -50 -100 100 100 with its base at y=0]
export const FURN = [
  ["bed", "Cozy bed", 35, 0, `<rect x="-46" y="-30" width="92" height="22" rx="6" fill="#8B5A2B"/><rect x="-46" y="-58" width="10" height="58" rx="4" fill="#6B3A1E"/><rect x="-42" y="-38" width="84" height="12" rx="6" fill="#FFF3DC"/><rect x="-40" y="-48" width="22" height="12" rx="6" fill="#fff"/><path d="M-14 -40 h56 v12 h-56z" fill="#FF4FA3"/><path d="M-14 -34 h56" stroke="#FFB400" stroke-width="3"/><rect x="-44" y="-8" width="6" height="8" fill="#6B3A1E"/><rect x="38" y="-8" width="6" height="8" fill="#6B3A1E"/>`],
  ["sofa", "Sofa", 30, 0, `<rect x="-44" y="-40" width="88" height="22" rx="10" fill="#2EB8A8"/><rect x="-48" y="-28" width="96" height="20" rx="8" fill="#25A091"/><rect x="-50" y="-34" width="14" height="28" rx="7" fill="#2EB8A8"/><rect x="36" y="-34" width="14" height="28" rx="7" fill="#2EB8A8"/><rect x="-22" y="-38" width="16" height="12" rx="4" fill="#FFB400" transform="rotate(-10 -14 -32)"/><rect x="-42" y="-8" width="6" height="8" fill="#6B3A1E"/><rect x="36" y="-8" width="6" height="8" fill="#6B3A1E"/>`],
  ["rug", "Woven rug", 15, 0, `<ellipse cx="0" cy="-8" rx="48" ry="9" fill="#E6007E"/><ellipse cx="0" cy="-8" rx="38" ry="6.5" fill="#FFB400"/><ellipse cx="0" cy="-8" rx="26" ry="4.5" fill="#2EE6C5"/><ellipse cx="0" cy="-8" rx="12" ry="2.4" fill="#FFF3DC"/>`],
  ["lamp", "Floor lamp", 15, 0, `<rect x="-2" y="-70" width="4" height="66" fill="#2B1B3D"/><ellipse cx="0" cy="-3" rx="12" ry="4" fill="#2B1B3D"/><path d="M-16 -66 h32 l-8 -22 h-16z" fill="#FFB400"/><ellipse cx="0" cy="-60" rx="22" ry="8" fill="#FFE066" opacity=".35" class="twinkle"/>`],
  ["shelf", "Bookshelf", 25, 0, `<rect x="-26" y="-86" width="52" height="86" rx="3" fill="#8B5A2B"/><rect x="-22" y="-82" width="44" height="78" fill="#6B3A1E"/>${[-58, -32, -6].map((y, r) => `<rect x="-22" y="${y}" width="44" height="3" fill="#8B5A2B"/>` + [0, 1, 2, 3, 4].map(i => `<rect x="${-20 + i * 8}" y="${y - 20 + (i % 2) * 3}" width="7" height="${20 - (i % 2) * 3}" fill="${["#FF4FA3", "#2EE6C5", "#FFB400", "#B66BFF", "#7BE07A"][(i + r) % 5]}"/>`).join("")).join("")}`],
  ["plant", "Big plant", 15, 0, `<path d="M-14 0 h28 l4 -24 h-36z" fill="#C8643B"/><path d="M0 -24 q-30 -20 -22 -50 q16 16 22 50 M0 -24 q30 -24 20 -56 q-18 18 -20 56 M0 -24 q-4 -34 6 -60 q10 30 -6 60" fill="#3FB96B"/>`],
  ["desk", "Desk + laptop", 30, 0, `<rect x="-44" y="-40" width="88" height="8" rx="3" fill="#B07A4A"/><rect x="-40" y="-32" width="6" height="32" fill="#8B5A2B"/><rect x="34" y="-32" width="6" height="32" fill="#8B5A2B"/><rect x="-18" y="-62" width="36" height="22" rx="3" fill="#2B1B3D"/><rect x="-15" y="-59" width="30" height="16" fill="#5AC8FF"/><rect x="-24" y="-42" width="48" height="3" fill="#C7BCF0"/><circle cx="30" cy="-48" r="7" fill="#fff"/><path d="M37 -50 q5 2 0 6" stroke="#fff" stroke-width="2" fill="none"/>`],
  ["beanbag", "Bean bag", 15, 0, `<path d="M-34 0 q-10 -36 14 -44 q22 -6 40 10 q18 18 12 34z" fill="#B66BFF"/><path d="M-20 -30 q14 -10 30 0" stroke="#8C4BE0" stroke-width="3" fill="none"/>`],
  ["chair", "Rocking chair", 20, 0, `<path d="M-30 0 q30 8 60 0" stroke="#6B3A1E" stroke-width="5" fill="none"/><rect x="-24" y="-30" width="44" height="7" rx="3" fill="#8B5A2B"/><rect x="-24" y="-72" width="7" height="72" rx="3" fill="#8B5A2B" transform="rotate(-8 -20 -36)"/><rect x="14" y="-30" width="6" height="30" fill="#8B5A2B"/><rect x="-22" y="-66" width="12" height="36" rx="5" fill="#FF4FA3" transform="rotate(-8 -16 -48)"/>`],
  ["record", "Record player", 25, 0, `<rect x="-28" y="-44" width="56" height="10" rx="3" fill="#8B5A2B"/><rect x="-24" y="-34" width="48" height="34" rx="3" fill="#6B3A1E"/><ellipse cx="-4" cy="-48" rx="20" ry="5" fill="#2B1B3D"/><circle cx="-4" cy="-48" r="3" fill="#FF4FA3"/><path d="M20 -48 l-12 0" stroke="#C7BCF0" stroke-width="2"/><text x="20" y="-62" font-size="14" fill="#B66BFF" class="twinkle">♪</text>`],
  ["catbed", "Cuy bed", 15, 0, `<ellipse cx="0" cy="-8" rx="30" ry="10" fill="#FF8FB8"/><ellipse cx="0" cy="-10" rx="22" ry="6" fill="#FFF3DC"/><ellipse cx="0" cy="-16" rx="14" ry="9" fill="#9C6B3E"/><circle cx="-9" cy="-19" r="2" fill="#2B1B3D"/><path d="M6 -24 q4 -4 8 0" stroke="#FFF3E2" stroke-width="3" fill="none"/>`],
  ["oven", "Clay oven", 30, 0, `<path d="M-40 0 a40 44 0 0 1 80 0z" fill="#C46A3A"/><path d="M-14 0 a14 18 0 0 1 28 0z" fill="#3A1E12"/><path d="M-8 0 a8 10 0 0 1 16 0z" fill="#FF9A3D" class="twinkle"/><path d="M-26 -28 q26 -16 52 0" stroke="#D98A55" stroke-width="5" fill="none"/>`],
  ["tapestry", "Andean tapestry", 20, 1, `<rect x="-36" y="-92" width="72" height="6" rx="3" fill="#8B5A2B"/><rect x="-32" y="-86" width="64" height="70" fill="#E6007E"/>${[0, 1, 2, 3, 4].map(i => `<rect x="-32" y="${-80 + i * 13}" width="64" height="5" fill="${["#FFB400", "#2EE6C5", "#fff", "#B66BFF", "#FFB400"][i]}"/>`).join("")}<path d="M-32 -16 v8 M-24 -16 v8 M-16 -16 v8 M-8 -16 v8 M0 -16 v8 M8 -16 v8 M16 -16 v8 M24 -16 v8 M32 -16 v8" stroke="#FFB400" stroke-width="3"/>`],
  ["painting", "Painting", 15, 1, `<rect x="-34" y="-78" width="68" height="50" rx="3" fill="#B07A4A"/><rect x="-28" y="-72" width="56" height="38" fill="#9FE3FF"/><path d="M-28 -34 l18 -20 14 12 10 -10 14 18z" fill="#3FB96B"/><circle cx="14" cy="-62" r="6" fill="#FFD23F"/>`],
  ["mirror", "Round mirror", 15, 1, `<circle cx="0" cy="-56" r="26" fill="#E8D6BE"/><circle cx="0" cy="-56" r="20" fill="#CDEBFF"/><path d="M-10 -66 l10 -8 M-8 -56 l14 -12" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`],
  ["lights", "Fairy lights", 10, 1, `<path d="M-48 -80 Q0 -56 48 -80" fill="none" stroke="#2B1B3D" stroke-width="2"/>${[-40, -26, -12, 2, 16, 30, 42].map((x, i) => `<circle class="twinkle" style="animation-delay:${i * .2}s" cx="${x}" cy="${-77 + 10 * Math.sin((x + 48) / 96 * Math.PI)}" r="4" fill="${["#FFE066", "#FF8FCB", "#7BE8FF"][i % 3]}"/>`).join("")}`],
  ["clock", "Wall clock", 10, 1, `<circle cx="0" cy="-60" r="18" fill="#FFF3DC" stroke="#8B5A2B" stroke-width="5"/><path d="M0 -60 v-11 M0 -60 l8 4" stroke="#2B1B3D" stroke-width="3" stroke-linecap="round"/>`],
  ["guitar", "Charango", 20, 1, `<g transform="rotate(-25 0 -50)"><ellipse cx="0" cy="-30" rx="16" ry="20" fill="#B0683F"/><circle cx="0" cy="-34" r="5" fill="#3A1E12"/><rect x="-3" y="-90" width="6" height="48" fill="#7A3E1D"/><rect x="-6" y="-98" width="12" height="12" rx="3" fill="#5E2C12"/></g>`],
];
export const furnName = id => (FURN.find(f => f[0] === id) || [id, ""])[1];
export const isWall = id => !!(FURN.find(f => f[0] === id) || [])[3];
export function furnSVG(id) {
  const f = FURN.find(x => x[0] === id);
  return f ? `<svg viewBox="-50 -100 100 100" aria-hidden="true">${f[4]}</svg>` : `<svg viewBox="-50 -100 100 100" aria-hidden="true"><text x="0" y="-14" text-anchor="middle" font-size="62">${id}</text></svg>`;
}
// the room itself, viewBox 0 0 400 300 (wall 0-200, floor 200-300). Upgrades with level like the outside.
export function interiorSVG(L = 1, t = "day", flag = "") {
  const night = t === "night", wall = L >= 4 ? "#F6EFE4" : L >= 3 ? "#C98552" : "#D9A97A", wall2 = L >= 4 ? "#E6DCCD" : "#C08A5A";
  const floor = L >= 7 ? "#B07A4A" : L >= 2 ? "#A8A29B" : "#9C7350", skyc = night ? ["#14103A", "#3B2D7A"] : t === "dusk" ? ["#FF9E7A", "#FFD6A5"] : ["#5AB8F5", "#BDE7FF"];
  const id = "w" + Math.random().toString(36).slice(2, 6);
  const bricks = L === 3 ? [0, 1, 2, 3, 4, 5, 6, 7, 8].map(r => Array.from({ length: 11 }, (_, i) => `<rect x="${i * 38 + (r % 2 ? 19 : 0) - 10}" y="${r * 22}" width="36" height="20" rx="2" fill="none" stroke="#B06F40" stroke-width="2"/>`).join("")).join("") : "";
  const planks = L >= 7 ? Array.from({ length: 9 }, (_, i) => `<path d="M${i * 50 - 20} 300 L${120 + i * 20} 200" stroke="#8B5A2B" stroke-width="2"/>`).join("") : L >= 2 ? Array.from({ length: 4 }, (_, i) => `<path d="M0 ${215 + i * 22} H400" stroke="#8E8A85" stroke-width="2"/>`).join("") : "";
  return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${skyc[0]}"/><stop offset="1" stop-color="${skyc[1]}"/></linearGradient></defs>
  <rect width="400" height="200" fill="${wall}"/>${bricks}<rect x="330" width="70" height="200" fill="${wall2}" opacity=".6"/>
  ${L >= 4 ? `<rect y="176" width="400" height="24" fill="#D9A441"/>` : ""}
  ${L >= 5 ? [20, 90, 160, 230, 300, 370].map(x => `<rect x="${x}" y="0" width="14" height="200" fill="#8B5A2B" opacity=".18"/>`).join("") + `<rect width="400" height="14" fill="#6B3A1E"/>` : ""}
  <rect x="240" y="44" width="92" height="84" rx="6" fill="url(#${id})"/>${night ? `<circle cx="306" cy="70" r="10" fill="#FFF6C8"/>${[0, 1, 2, 3, 4].map(i => `<circle cx="${252 + i * 17}" cy="${58 + (i % 2) * 30}" r="1.6" fill="#fff"/>`).join("")}` : `<circle cx="306" cy="70" r="12" fill="#FFD23F"/><ellipse cx="270" cy="96" rx="18" ry="6" fill="#fff" opacity=".85"/>`}
  <rect x="240" y="44" width="92" height="84" rx="6" fill="none" stroke="${L >= 4 ? "#1F5FAF" : "#8B5A2B"}" stroke-width="7"/><path d="M286 44 v84 M240 86 h92" stroke="${L >= 4 ? "#1F5FAF" : "#8B5A2B"}" stroke-width="4"/>
  ${L >= 6 ? `<rect x="234" y="128" width="104" height="10" rx="4" fill="#8B5A2B"/>${[248, 268, 292, 316].map((x, i) => `<circle cx="${x}" cy="126" r="7" fill="${["#E63946", "#FF4FA3", "#E63946", "#FFB400"][i]}"/>`).join("")}` : ""}
  <path d="M40 200 v-96 a30 30 0 0 1 60 0 v96z" fill="${L >= 4 ? "#1F5FAF" : "#7A3E1D"}"/><circle cx="90" cy="156" r="4" fill="#FFB400"/>
  ${L >= 10 ? `<path d="M120 40 a40 40 0 0 1 80 0" fill="none" stroke="#FF5A7A" stroke-width="6"/><path d="M126 40 a34 34 0 0 1 68 0" fill="none" stroke="#FFB400" stroke-width="6"/><path d="M132 40 a28 28 0 0 1 56 0" fill="none" stroke="#7BE07A" stroke-width="6"/><text x="160" y="64" text-anchor="middle" font-size="18">${flag}</text>` : ""}
  <path d="M0 200 H400 V300 H0z" fill="${floor}"/>${planks}<path d="M0 200 H400" stroke="#000" stroke-opacity=".18" stroke-width="4"/>
  ${night ? `<rect width="400" height="300" fill="#1A1240" opacity=".28"/><ellipse cx="200" cy="120" rx="160" ry="90" fill="#FFD873" opacity=".08"/>` : ""}</svg>`;
}
