import { connect } from "./safe.js";
import { CONFIG } from "./config.js";
import { ANIMALS, ENVIRONMENTS, VIBES, DECOR, animalSVG, sceneSVG, houseSVG } from "./art.js";
import { activeSeason, seasonItem } from "./seasons.js";
import { isoRoomSVG, itemThumb, FURN3, furn3Name, isWall3, foot, actionOf, blocked, freeSpot, wallSlotOK, walkable, WALLPAPERS, FLOORS, skinOf, bestFree, roomSize, wallPiece, P as isoP } from "./iso.js";
import { SQ_N, CLUB_N, SQ_MASK, SQ_PATHS, CLUB_MASK, BALLOON_SLOTS, BALLOON_COLORS, PROJECTS, buildState, campfire, balloon, treehouse, buildSite, landmark, pactBoard, trophyWall, focusTable, mailbox } from "./plaza.js";
import { planetSVG, ADDONS, addonName, addonSVG, isSky, pet, tod, skyCSS, stageFor, potSVG } from "./globe.js";
import { REGIONS, ANIMAL_INFO, lesson, dayNumber } from "./regions.js";
import { SOUVENIRS, TOTAL_FINDS, findInfo, nextFind, journal } from "./finds.js";
import { porchSVG } from "./porch.js";
import { PLANS, planById, planFor, paceLine, doneWord } from "./plans.js";
import { NEIGHBORS, outToday, vibeOf, insights, worldStory, question } from "./neighbors.js";
const aLabel = k => (ANIMAL_INFO[k] || { label: "Buddy" }).label;
const LESSON_PTS = 5, WEEK_PTS = 15;

const sb = connect(CONFIG, {
  state: x => netPill(x),
  sent: ({ lost }) => { if (lost) toast("One change couldn't be saved, so we put it back how it was."); catchUp(); },
  back: () => catchUp(), refused: () => { toast("That didn't save, so we put it back how it was."); catchUp(); },
  needsNet: () => toast("That one needs a connection. Try again when you're back."),
});
const $ = s => document.querySelector(s);
const app = $("#app");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const toast = (m) => { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("on"), 2600); };
const LEVEL_SIZE = 150, STEP_PTS = { 1: 10, 2: 20, 3: 30 }, GOAL_BONUS = 30, PRACTICE_PTS = 10;
const LEVEL_NAMES = ["Just arrived", "Settling in", "Finding my feet", "Getting cozy", "On a roll", "Blooming", "Thriving", "Glowing", "Legend in the making", "Fully me"];

const S = { user: null, profile: null, cats: [], goals: [], steps: [], weeks: [], house: [], notes: [], kudos: [], inside: false, qcat: null, myRoomSpend: 0, myBuildSpend: 0, pacts: [], builds: [], roomWeeks: [], roomView: "square", friends: [], incoming: [], outgoing: [], feed: [], rooms: [], finds: [], gifts: [], practice: [], hasCode: true, room: null, roomItems: [], roomMembers: [], tab: "home", edit: false, channel: null };

// ---------- scoring ----------
function earned() {
  let e = 0;
  for (const s of S.steps) if (s.done) e += STEP_PTS[s.size] || 20;
  for (const g of S.goals) if (g.done) e += GOAL_BONUS;
  return e + (S.profile?.lessons || 0) * LESSON_PTS + S.weeks.length * WEEK_PTS + S.practice.length * PRACTICE_PTS;
}
// free decorations: one per finished goal, one per level reached, and two for moving in (gifts from buddies don't use these up)
const freeEarned = () => S.goals.filter(g => g.done).length + (S.profile?.level || 1) - 1 + (S.profile?.welcome || 0);
const freeLeft = () => Math.max(0, freeEarned() - S.house.filter(i => i.cost === 0 && i.spot !== "own" && !i.gift_id).length);
function weekKey(d = new Date()) { const x = new Date(d); const day = (x.getDay() + 6) % 7; x.setDate(x.getDate() - day); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); }
function weekStreak() {
  const have = new Set(S.weeks.map(w => w.week)); let n = 0, d = new Date();
  if (!have.has(weekKey(d))) d.setDate(d.getDate() - 7);
  while (have.has(weekKey(d))) { n++; d.setDate(d.getDate() - 7); }
  return n;
}
const goalPct = () => { const a = S.goals.length; return a ? Math.round(S.goals.filter(g => g.done).length / a * 100) : 0; };
const spent = () => S.house.reduce((a, i) => a + i.cost, 0) + S.myRoomSpend + S.myBuildSpend;
const balance = () => earned() - spent();
const levelOf = e => Math.min(10, Math.floor(e / LEVEL_SIZE) + 1);
function mood() {
  const times = S.steps.filter(s => s.done_at).map(s => +new Date(s.done_at));
  const last = Math.max(+new Date(S.profile?.created_at || Date.now()), ...times);
  const days = (Date.now() - last) / 864e5;
  return days >= 4 ? "sad" : "happy";
}
function applyTheme(p) {
  const v = VIBES[p?.vibe] || VIBES.sunny, r = document.documentElement.style;
  r.setProperty("--ui", v.ui); r.setProperty("--ink", v.ink); r.setProperty("--card", v.card);
  r.removeProperty("--bg"); r.removeProperty("--ink"); r.removeProperty("--card");
  const night = tod(p?.vibe) === "night"; document.body.classList.toggle("day", !night);
  document.querySelector('meta[name="theme-color"]').content = night ? "#120B33" : "#2F7FD6";
}

// ---------- auth ----------
// a buddy's invite link carries their code, so new friends land already connected
const INVITE = "mp-invite";
const store = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }, del: k => { try { localStorage.removeItem(k); } catch (e) {} } };
function readInvite() {
  const u = new URL(location.href), c = (u.searchParams.get("buddy") || "").toUpperCase(); if (!c) return;
  if (/^[A-Z0-9]{4,8}$/.test(c)) store.set(INVITE, c);
  u.searchParams.delete("buddy"); history.replaceState(null, "", u.pathname + u.search + u.hash);
}
async function useInvite() {
  const code = store.get(INVITE); if (!code) return null;
  const { data, error } = await sb.rpc("find_by_code", { code }); if (error) return null;
  const them = data && data[0]; if (!them) { store.del(INVITE); return null; }
  const { data: fr, error: e1 } = await sb.from("friendships").select("*"); if (e1) return null; const f = fr.find(x => x.requester === them.id || x.addressee === them.id);
  if (f && (f.status === "accepted" || f.requester === S.user.id)) { store.del(INVITE); return null; }
  const { error: e2 } = f ? await sb.from("friendships").update({ status: "accepted" }).eq("id", f.id) : await sb.from("friendships").insert({ requester: S.user.id, addressee: them.id });
  if (!e2 || e2.code === "23505") store.del(INVITE);  // a dropped connection keeps the invite for next time
  return e2 ? null : { name: them.display_name, now: !!f };
}

async function start() {
  readInvite();
  const enter = u => { S.user = u; sb.user(u.id); boot(); };
  const user = await sb.who();
  sb.auth.onAuthStateChange((ev, session) => {
    if (ev === "SIGNED_IN" && !S.user && session) enter(session.user);
    if (ev === "SIGNED_OUT") { S.user = null; S.loaded = false; sb.user(null); renderLogin(); }
  });
  if (user) { if (!S.user) enter(user); } else if (!S.user) renderLogin();
}

// the little note that says what's happening with your changes when the connection drops
function netPill({ offline, waiting }) {
  const el = $("#net"); if (!el) return;
  const text = !S.loaded || !offline && !waiting ? "" : !offline ? "Saving your changes…" : waiting ? "Offline. Your changes are safe on this phone." : "Offline. This is your last saved view.";
  el.textContent = text; el.classList.toggle("on", !!text);
}
// back online: quietly bring everything up to date, without closing anything someone is in the middle of
async function catchUp() {
  if (!S.loaded || !await loadAll()) return;
  const el = document.activeElement, typing = el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) && el.type !== "checkbox";
  if (!typing && !document.querySelector(".sheetbg, .deco.dragging") && !S.edit) renderShell();
}
function noConnection(again) {
  app.innerHTML = `<main class="login"><div class="hero"><svg viewBox="-50 -175 120 180" aria-hidden="true">${pet(false, 0)}</svg></div>
    <h1 style="font-size:30px">Can't reach Mi Pachi</h1><p class="sub">Your goals are safe. We just need a connection to open them on this phone.</p><button class="btn wide" id="tryNet">Try again</button></main>`;
  $("#tryNet").onclick = again;
}

function renderLogin(email = "", mode = "signup") {
  applyTheme({ vibe: "dreamy" });
  const up = mode === "signup";
  app.innerHTML = `<main class="login">
    <div class="hero"><svg viewBox="-50 -175 120 180" aria-hidden="true">${pet(false, 0)}</svg></div>
    <h1>Mi Pachi</h1><p class="sub">Grow your goals, build your little world, and cheer on your friends.</p>
    ${store.get(INVITE) ? `<div class="status">💛 A buddy invited you! Make your account and we'll connect you two.</div>` : ""}
    <form id="authF" class="card">
      <h2 style="font-size:20px">${up ? "Create your account" : "Welcome back"}</h2>
      <label class="lbl" for="email">Email</label>
      <input id="email" type="email" autocomplete="email" required placeholder="you@example.com" value="${esc(email)}">
      <label class="lbl" for="pw">${up ? "Pick a password (6+ characters)" : "Password"}</label>
      <input id="pw" type="password" autocomplete="${up ? "new-password" : "current-password"}" minlength="6" required>
      <button class="btn wide">${up ? "Create my account" : "Sign in"}</button>
      <button type="button" class="link" id="swap">${up ? "Already have an account? Sign in" : "New here? Create an account"}</button>
      ${up ? "" : `<button type="button" class="link" id="forgot">Forgot your password?</button>`}
    </form>
  </main>`;
  $("#swap").onclick = () => renderLogin($("#email").value.trim(), up ? "signin" : "signup");
  const fg = $("#forgot"); if (fg) fg.onclick = () => renderReset($("#email").value.trim());
  $("#authF").onsubmit = async e => {
    e.preventDefault(); const b = e.submitter; b.disabled = true;
    const em = $("#email").value.trim().toLowerCase(), pw = $("#pw").value;
    const { data, error } = up ? await sb.auth.signUp({ email: em, password: pw }) : await sb.auth.signInWithPassword({ email: em, password: pw });
    b.disabled = false;
    if (error) {
      const m = error.message || "";
      return toast(/already registered|already exists/i.test(m) ? "You already have an account. Sign in instead." : /invalid login/i.test(m) ? "Email or password doesn't match." : /password/i.test(m) ? "Password needs at least 6 characters." : "Couldn't do that. Try again.");
    }
    if (up && !data.session) toast("Account made! Now sign in.");
  };
}

// forgot password: your own 4-digit passcode lets you back in, no email needed
function renderReset(email = "") {
  app.innerHTML = `<main class="login">
    <div class="hero"><svg viewBox="-50 -175 120 180" aria-hidden="true">${pet(false, 0)}</svg></div>
    <h1>Locked out?</h1><p class="sub">No worries. Use your 4-digit passcode and pick a new password.</p>
    <form id="resetF" class="card">
      <label class="lbl" for="email">Email</label>
      <input id="email" type="email" autocomplete="username" required placeholder="you@example.com" value="${esc(email)}">
      <label class="lbl" for="key">🗝️ Your passcode</label>
      <input id="key" class="keyin" inputmode="numeric" pattern="[0-9]{4}" title="4 numbers" autocomplete="off" maxlength="4" required placeholder="0000">
      <label class="lbl" for="pw">New password (6+ characters)</label>
      <input id="pw" type="password" autocomplete="new-password" minlength="6" maxlength="64" required>
      <button class="btn wide">Let me back in</button>
      <button type="button" class="link" id="backIn">Back to sign in</button>
      <p class="hint">Don't remember your passcode? Message the friend who invited you and they'll ask Val to help.</p>
    </form></main>`;
  $("#backIn").onclick = () => renderLogin($("#email").value.trim(), "signin");
  $("#resetF").onsubmit = async e => {
    e.preventDefault(); const b = e.submitter; b.disabled = true;
    const em = $("#email").value.trim().toLowerCase(), pw = $("#pw").value;
    const { data: ok, error } = await sb.rpc("reset_with_passcode", { p_email: em, p_code: $("#key").value, p_password: pw });
    if (error || !ok) { b.disabled = false; return toast(error ? "Couldn't reach Mi Pachi. Try again." : "That email and passcode don't match. After 5 tries, take an hour's break."); }
    const { error: e2 } = await sb.auth.signInWithPassword({ email: em, password: pw });
    if (e2) { renderLogin(em, "signin"); return toast("New password saved. Sign in with it now."); }
    toast("Welcome back! Your new password is saved 💛");
  };
}
function passcodeSheet() {
  sheet(`<h3>🗝️ ${S.hasCode ? "Change your passcode" : "Pick a 4-digit passcode"}</h3><p>If you ever forget your password, this gets you back in. Pick something only you would guess.</p>
    <form id="pcF"><label class="lbl" for="pc1">4 numbers</label><input id="pc1" class="keyin" type="password" inputmode="numeric" pattern="[0-9]{4}" title="4 numbers" autocomplete="off" maxlength="4" required placeholder="••••">
    <label class="lbl" for="pc2">Once more</label><input id="pc2" class="keyin" type="password" inputmode="numeric" pattern="[0-9]{4}" title="4 numbers" autocomplete="off" maxlength="4" required placeholder="••••">
    <button class="btn wide">Save my passcode</button></form>`, s => {
    s.querySelector("#pcF").onsubmit = async e => {
      e.preventDefault(); const c = s.querySelector("#pc1").value, b = e.submitter;
      if (c !== s.querySelector("#pc2").value) return toast("Those two don't match. Try again.");
      if (b) b.disabled = true; const { data: ok, error } = await sb.rpc("set_passcode", { p_code: c });
      if (error || !ok) { if (b) b.disabled = false; return toast(error ? "Couldn't save it. Try again." : "That one's too easy to guess. Try another."); }
      S.hasCode = true; closeSheet(); if (S.tab === "home") renderShell(); toast("Passcode saved 🗝️");
    };
  });
}
function accountSheet() {
  sheet(`<h3>Your account</h3><p class="small">${esc(S.user.email || "")}</p>
    <div class="card"><b>🗝️ Passcode</b><p class="small">${S.hasCode ? "You have one set. It gets you back in if you forget your password." : "You don't have one yet. It's how you get back in if you forget your password."}</p><button class="btn sm" id="acKey">${S.hasCode ? "Change it" : "Pick a passcode"}</button></div>
    <form class="card" id="acPw"><label class="lbl" for="np" style="margin-top:0">Change password</label><input id="np" type="password" autocomplete="new-password" minlength="6" maxlength="64" required placeholder="6+ characters"><button class="btn sm">Save new password</button></form>
    <button class="link danger" id="acOut">Sign out</button>`, s => {
    s.querySelector("#acKey").onclick = passcodeSheet;
    s.querySelector("#acPw").onsubmit = async e => { e.preventDefault(); const { error } = await sb.auth.updateUser({ password: s.querySelector("#np").value }); toast(error ? "Couldn't change it. Sign out and in, then try again." : "New password saved"); if (!error) closeSheet(); };
    s.querySelector("#acOut").onclick = async () => {
      if (sb.waiting() && !await sb.flush() && !confirm("Some changes haven't been sent yet. They stay on this phone and will be sent the next time you sign in here. Sign out anyway?")) return;
      closeSheet(); await sb.leave(); location.reload();
    };
  });
}

// ---------- data ----------
async function boot() {
  app.innerHTML = `<div class="loading"><svg viewBox="-50 -175 120 180" aria-hidden="true">${pet(false, 0)}</svg><p>Waking Pachi up…</p></div>`;
  const { data: p, error } = await sb.from("profiles").select("*").eq("id", S.user.id).single();
  if (error || !p) return noConnection(boot);
  S.profile = p; applyTheme(p);
  if (!p.onboarded) return renderOnboarding();
  sb.keepChanges(true);
  const inv = await useInvite();
  if (!await loadAll()) return noConnection(boot);
  renderShell();
  if (inv) toast(inv.now ? `You and ${inv.name} are buddies! 💛` : `Buddy request sent to ${inv.name} 💌`);
}

// Answers true once everything is up to date. If the essentials can't be read, what's on screen stays exactly as it was.
async function loadAll(again = 0) {
  if (!S.user) return false;
  const me = S.user.id, before = await sb.settled();
  const [c, g, s, h, ri, f, wk, bd, pr, pf] = await Promise.all([
    sb.from("categories").select("*").order("sort"),
    sb.from("goals").select("*").order("sort"),
    sb.from("steps").select("*").order("sort"),
    sb.from("house_items").select("*").eq("user_id", me).order("created_at"),
    sb.from("room_items").select("cost").eq("user_id", me),
    sb.from("friendships").select("*"),
    sb.from("weeks").select("*").order("week", { ascending: false }),
    sb.from("builds").select("amount").eq("user_id", me),
    sb.from("practice").select("id,goal_id,day,created_at").order("day", { ascending: false }).limit(5000),
    sb.from("profiles").select("*").eq("id", me).single(),
  ]);
  if ([c, g, s, h, ri, wk, bd, pr, pf].some(x => x.error) || S.user?.id !== me) return false;
  if (sb.saves() !== before && again < 4) return loadAll(again + 1);  // something was ticked while we were reading, so read again instead of showing the older version
  S.weeks = wk.data; S.cats = c.data; S.goals = g.data; S.steps = s.data; S.house = h.data; S.practice = pr.data; S.profile = pf.data;
  S.myRoomSpend = ri.data.reduce((a, i) => a + i.cost, 0);
  S.myBuildSpend = bd.data.reduce((a, b) => a + b.amount, 0);
  S.loaded = true;
  if (f.error) return true;
  const fr = f.data;
  const ids = [...new Set(fr.flatMap(x => [x.requester, x.addressee]).filter(x => x !== me))];
  const { data: people } = ids.length ? await sb.from("profiles").select("id,display_name,animal,animal_name,environment,vibe,level,last_active,region,streak,goal_pct,week_steps,wallpaper,flooring").in("id", ids) : { data: [] };
  if (!people) return true;
  const P = Object.fromEntries((people || []).map(x => [x.id, x]));
  S.friends = fr.filter(x => x.status === "accepted").map(x => ({ ...P[x.requester === me ? x.addressee : x.requester], fid: x.id })).filter(x => x.id);
  S.incoming = fr.filter(x => x.status === "pending" && x.addressee === me).map(x => ({ ...P[x.requester], fid: x.id })).filter(x => x.id);
  S.outgoing = fr.filter(x => x.status === "pending" && x.requester === me).map(x => ({ ...P[x.addressee], fid: x.id })).filter(x => x.id);
  const [{ data: rm }, { data: act }] = await Promise.all([
    sb.from("room_members").select("room_id, rooms(*)").eq("user_id", me),
    sb.from("activity").select("*").order("created_at", { ascending: false }).limit(40),
  ]);
  if (rm) S.rooms = rm.map(x => x.rooms).filter(Boolean);
  S.people = { ...P, [me]: S.profile };
  S.feed = act || S.feed || [];
  const [{ data: nt }, { data: kd }] = await Promise.all([
    sb.from("notes").select("*").order("created_at", { ascending: false }).limit(40),
    S.feed.length ? sb.from("kudos").select("*").in("activity_id", S.feed.map(a => a.id)) : Promise.resolve({ data: [] }),
  ]);
  S.notes = nt || S.notes || []; S.kudos = kd || S.kudos || [];
  const [{ data: fd }, { data: gf }, { data: hk, error: hkE }] = await Promise.all([
    sb.from("finds").select("code,created_at").order("created_at"),
    sb.from("gifts").select("*").order("created_at", { ascending: false }).limit(100),
    sb.rpc("has_passcode"),
  ]);
  S.finds = fd || S.finds || []; S.gifts = gf || S.gifts || []; S.hasCode = hkE ? S.hasCode ?? true : !!hk;
  await syncLevel(); subscribeLive();
  return true;
}

async function syncLevel() {
  const e = earned(), lv = levelOf(e);
  if (S.profile.earned !== e || S.profile.level !== lv) {
    const up = lv > S.profile.level;
    S.profile.earned = e; S.profile.level = lv;
    await sb.from("profiles").update({ earned: e, level: lv, last_active: new Date().toISOString() }).eq("id", S.user.id);
    if (up) { celebrate(`Level ${lv}! Your house grew 🏡 Free decoration unlocked 🎁`); log("level", `reached level ${lv}: ${LEVEL_NAMES[lv - 1]}`); }
  }
  // stats your buddies see on your card (numbers only, no goal names)
  const wk = new Date(weekKey()), ws = S.steps.filter(s => s.done && s.done_at && new Date(s.done_at) >= wk).length + S.practice.filter(x => new Date(x.created_at) >= wk).length;
  const st = { streak: weekStreak(), goal_pct: goalPct(), week_steps: ws };
  if (st.streak !== S.profile.streak || st.goal_pct !== S.profile.goal_pct || st.week_steps !== S.profile.week_steps) {
    Object.assign(S.profile, st); await sb.from("profiles").update({ ...st, last_active: new Date().toISOString() }).eq("id", S.user.id);
  }
}
const log = (kind, text, room_id = null) => sb.from("activity").insert({ user_id: S.user.id, kind, text, room_id }).then(() => {});

// ---------- onboarding ----------
const PRESET_CATS = [["Health", "💪", "#FF7A59"], ["Learning", "📚", "#5B8DEF"], ["Career", "💼", "#8C5BFF"], ["Friends & family", "💛", "#FFB400"], ["Creative", "🎨", "#FF4FA3"], ["Money", "💸", "#2FBF71"], ["Travel", "✈️", "#29B6D3"], ["Mind", "🧘", "#9B6BFF"], ["Languages", "🗣️", "#F06292"], ["Home", "🏠", "#C98B5A"]];

function renderOnboarding() {
  const d = { display_name: S.profile.display_name || "", region: "andes", animal: "alpaca", animal_name: "", environment: "mountains", vibe: "sunny", cat: "Health", goal: "", plan: null, per: 3, min: 15, tiny: [] };
  let step = 0;
  const R0 = () => REGIONS[d.region], pn = () => esc(d.animal_name || "Your buddy");
  const steps = [
    () => `<h2>Hi! What should friends call you?</h2><input id="o_name" maxlength="30" autocomplete="given-name" placeholder="Your name" value="${esc(d.display_name)}">`,
    () => `<h2>Where in the world should your buddy come from?</h2><p class="sub">They'll teach you about their home and bring you things from their adventures.</p><div class="grid3">${Object.entries(REGIONS).map(([k, r]) => `<button class="pick env ${d.region === k ? "on" : ""}" data-region="${k}" aria-pressed="${d.region === k}"><div class="mini">${sceneSVG(r.scene, d.vibe)}</div><span>${r.flag} ${esc(r.name)}</span><small class="place">${esc(r.place)}</small></button>`).join("")}</div>`,
    () => `<h2>Meet your buddy</h2>${R0().animals.length > 1 ? `<div class="grid3">${R0().animals.map(k => `<button class="pick ${d.animal === k ? "on" : ""}" data-animal="${k}" aria-pressed="${d.animal === k}">${animalSVG(k, { label: aLabel(k) })}<span>${aLabel(k)}</span></button>`).join("")}</div>` : `<div class="bigpet">${animalSVG(d.animal, { label: aLabel(d.animal) })}</div>`}<label class="lbl" for="o_pet">Name your ${aLabel(d.animal).toLowerCase()}</label><input id="o_pet" maxlength="20" placeholder="Pachi, Mango, Biscuit…" value="${esc(d.animal_name)}">`,
    () => `<h2>Pick your vibe</h2><div class="grid2">${Object.entries(VIBES).map(([k, v]) => `<button class="pick env ${d.vibe === k ? "on" : ""}" data-vibe="${k}" aria-pressed="${d.vibe === k}"><div class="mini">${sceneSVG(d.environment, k)}</div><span>${v.emoji} ${v.label}</span></button>`).join("")}</div>`,
    () => `<h2>What's one thing you'd love to make happen?</h2><p class="sub">Just one for now. You can add as many as you like later.</p><div class="chips">${PRESET_CATS.map(([n, e]) => `<button class="chip pad ${d.cat === n ? "on" : ""}" data-cat="${esc(n)}" aria-pressed="${d.cat === n}">${e} ${esc(n)}</button>`).join("")}</div>
      ${pickHTML(d)}`,
    () => `<h2>${pn()} made you a plan</h2><p class="sub">${esc(d.goal)}</p>${planHTML(d, animalSVG(d.animal, { label: aLabel(d.animal) }))}`,
  ];
  const save = () => {
    const v = (id, k) => { const el = $("#" + id); if (el) d[k] = el.value.trim(); };
    v("o_name", "display_name"); v("o_pet", "animal_name"); readPlanner(app, d);
  };
  const missing = () => step === 0 && !d.display_name ? "What should we call you?" : step === 2 && !d.animal_name ? "Your buddy needs a name" : step === 4 && !d.goal ? "Pick a goal, or write your own" : step === 5 && !d.tiny.some(Boolean) ? "Keep at least one step" : "";
  const draw = () => {
    applyTheme({ vibe: d.vibe });
    app.innerHTML = `<main class="onb"><div class="dots" role="img" aria-label="Step ${step + 1} of ${steps.length}">${steps.map((_, i) => `<i class="${i <= step ? "on" : ""}"></i>`).join("")}</div>
      <section class="card">${steps[step]()}</section>
      <div class="nav stick">${step ? `<button class="btn ghost" id="o_back">Back</button>` : "<span></span>"}<button class="btn" id="o_next">${step === steps.length - 1 ? "Move in 🏡" : "Next"}</button></div></main>`;
    const on = (sel, fn) => app.querySelectorAll(sel).forEach(b => b.onclick = () => { save(); const y = scrollY; fn(b.dataset); draw(); scrollTo(0, y); });
    on("[data-region]", x => { d.region = x.region; d.environment = R0().scene; if (!R0().animals.includes(d.animal)) d.animal = R0().animals[0]; });
    on("[data-animal]", x => { d.animal = x.animal; });
    on("[data-vibe]", x => { d.vibe = x.vibe; });
    on("[data-cat]", x => { if (d.cat !== x.cat) { if (planById(d.plan)?.title === d.goal) d.goal = ""; d.cat = x.cat; } });
    bindPlanner(app, d, save, () => { const y = scrollY; draw(); scrollTo(0, y); });
    $("#o_next").onclick = async () => {
      save(); const m = missing(); if (m) return toast(m);
      if (step < steps.length - 1) { step++; if (step === 5) preparePlan(d); draw(); scrollTo(0, 0); return; }
      $("#o_next").disabled = true; await finishOnboarding(d);
    };
    const bk = $("#o_back"); if (bk) bk.onclick = () => { save(); step--; draw(); scrollTo(0, 0); };
    app.querySelectorAll("input").forEach(f => f.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); $("#o_next").click(); } });
  };
  draw();
}

async function finishOnboarding(d) {
  const me = S.user.id, fail = () => { toast("Something went wrong saving. Try again."); $("#o_next").disabled = false; };
  // a retry after a dropped connection shouldn't leave doubles behind
  for (const t of ["goals", "categories"]) if ((await sb.from(t).delete().eq("user_id", me)).error) return fail();
  const [, emoji, color] = PRESET_CATS.find(c => c[0] === d.cat);
  const { data: cat, error } = await sb.from("categories").insert({ user_id: me, name: d.cat, emoji, color, sort: 0 }).select().single();
  if (error) return fail();
  if (!await saveGoal(d, cat.id, { focus: true, sort: 0 })) return fail();
  const prof = { display_name: d.display_name, region: d.region, animal: d.animal, animal_name: d.animal_name, environment: REGIONS[d.region].scene, vibe: d.vibe, learn_local: false, onboarded: true, welcome: 1, find_day: dayNumber(), last_active: new Date().toISOString() };
  const { error: e4 } = await sb.from("profiles").update(prof).eq("id", me);
  if (e4) return fail();
  await log("join", `moved to ${REGIONS[d.region].name} ${REGIONS[d.region].flag} with ${d.animal_name} the ${aLabel(d.animal).toLowerCase()}`);
  S.profile = { ...S.profile, ...prof }; sb.keepChanges(true);
  const inv = await useInvite();
  if (!await loadAll()) return noConnection(boot);
  S.tab = "home"; renderShell(); scrollTo(0, 0);
  celebrate(inv ? `Welcome home, ${d.display_name}! ${inv.now ? `You and ${inv.name} are buddies 💛` : `${inv.name} will get your buddy request 💌`}` : `Welcome home, ${d.display_name}! 🏡`);
  setTimeout(() => $("#welcome")?.scrollIntoView({ behavior: "smooth", block: "center" }), 900);
}


// ---------- shell (original Mi Pachi look) ----------
const TABS = [["home", "Home"], ["quests", "Quests"], ["week", "Weekly check-in"], ["buddies", "Buddies"], ["room", "Town square"]];
const PIECES = ["Lot staked out", "Stone foundation", "Adobe brick walls", "Whitewash and a blue door", "Clay tile roof", "Blue windows and geraniums", "Second floor with a balcony", "Clay oven and courtyard", "Woven textile and string lights", "Rainbow and flag"];
const unseen = () => S.notes.filter(n => n.to_user === S.user.id && !n.seen).length;
function renderShell() {
  applyTheme(S.profile);
  const p = S.profile, e = earned(), into = e - (p.level - 1) * LEVEL_SIZE, pct = p.level >= 10 ? 100 : Math.round(into / LEVEL_SIZE * 100), nb = unseen();
  const hype = p.level >= 10 ? "Your casita is complete. Legend status 🌈" : `Next: ${PIECES[p.level].toLowerCase()} at ${p.level * LEVEL_SIZE} soles earned`;
  app.innerHTML = `<header class="top"><div class="wrap">
      <div class="tt"><h1>${esc(p.animal_name)}</h1><div class="lv">Level ${p.level} · ${LEVEL_NAMES[p.level - 1]}</div>
      <div class="lvbar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Progress to the next level"><span style="width:${pct}%"></span></div>
      ${S.tab === "home" ? `<div class="msg">${esc(hype)}</div>` : ""}</div>
      <div class="chips"><div class="chip"><i style="background:#FFB400">🪙</i><b class="bal">${balance()}</b>soles</div><div class="chip"><i style="background:#00A6A6">%</i><b>${goalPct()}%</b>goals</div><div class="chip"><i style="background:#D62828">★</i><b>${weekStreak()}</b>wk</div>
      <button class="chip bell" id="bell" aria-label="${nb ? nb + " new from buddies" : "Messages from buddies"}"><b>💌</b>${nb ? `<em>${nb}</em>` : ""}</button></div></div></header>
    ${S.tab === "home" && !S.inside ? sceneBlock() : ""}
    <nav class="tabs"><div class="wrap" role="tablist">${TABS.map(([k, n]) => `<button class="tab" role="tab" aria-selected="${S.tab === k}" data-tab="${k}">${n}${k === "buddies" && (S.incoming.length + nb) ? `<i class="badge">${S.incoming.length + nb}</i>` : ""}</button>`).join("")}</div></nav>
    <main id="view" class="wrap"></main>`;
  app.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => { if (S.tab === b.dataset.tab && b.dataset.tab === "quests") S.qcat = null; S.tab = b.dataset.tab; S.edit = false; S.inside = false; renderShell(); scrollTo(0, 0); });
  $("#bell").onclick = () => { S.tab = "buddies"; S.inside = false; renderShell(); setTimeout(() => $("#inbox")?.scrollIntoView({ behavior: "smooth" }), 50); };
  if (S.tab === "home" && !S.inside) bindScene();
  if (S.tab === "home" && S.inside) return renderInside();
  ({ home: renderHome, quests: renderQuests, week: renderWeek, buddies: renderBuddies, room: renderRoom })[S.tab]();
}
const refreshTop = () => { const c = $(".bal"); if (c) c.textContent = balance(); };

// ---------- the planet ----------
function catPots() {
  return catsList().filter(c => c.id).slice(0, 8).map(c => {
    const st = S.steps.filter(s => S.goals.some(g => g.id === s.goal_id && g.category_id === c.id));
    return { c: c.color, stage: stageFor(st.filter(s => s.done).length, st.length) };
  });
}
const careLevel = () => { const d = daysAway(); return d >= 14 ? 2 : d >= 7 ? 1 : 0; };
function daysAway() {
  const times = [...S.steps.filter(s => s.done_at).map(s => +new Date(s.done_at)), ...S.weeks.map(w => +new Date(w.created_at)), ...S.practice.map(x => +new Date(x.created_at)), +new Date(S.profile?.created_at || Date.now())];
  return (Date.now() - Math.max(...times)) / 864e5;
}
function myPlanet(jump) {
  const p = S.profile, r = REGIONS[p.region] || {};
  return planetSVG({ id: "planet", level: p.level, pct: goalPct() / 100, cats: catPots(), animal: p.animal, svgOf: animalSVG, items: S.house.filter(i => !i.spot || i.spot === "out").map(i => i.item),
    t: tod(p.vibe), care: careLevel(), peru: p.region === "andes", flag: r.flag || "", season: activeSeason(), jump, caption: "",
    label: `Your planet. ${p.animal_name} stands on it, your casita is at level ${p.level}, and each flower pot blooms as you finish steps in one of your areas.` });
}
function sceneBlock() {
  const season = activeSeason(), free = freeLeft();
  return `<section class="scene" style="background:${skyCSS(tod(S.profile.vibe))}">${myPlanet(false)}
    <div class="sceneact"><button class="pillb" id="goIn">🏠 Go inside</button><button class="pillb y" id="shop">🎨 Decorate${free ? ` <i>${free} free</i>` : ""}</button></div>
    ${season ? `<div class="seasontag">${season.emoji} ${esc(season.name)} · ${season.daysLeft}d left</div>` : ""}</section>`;
}
function bindScene() {
  $("#goIn").onclick = goInside;
  $("#shop").onclick = () => openShop("out");
  const svg = $("#planet"); if (!svg) return;
  svg.querySelector(".casa")?.addEventListener("click", goInside);
  svg.querySelector(".petg")?.addEventListener("click", ev => {
    const s = $(".scene"); s.querySelector("svg").outerHTML = myPlanet(true); bindScene();
    const r = REGIONS[S.profile.region] || {}, lines = [...(r.cheer || ["You got this!"]), "¡Vamos!", "One tiny step today?", "I believe in you"];
    bubble(lines[Math.floor(Math.random() * lines.length)], ev.clientX, ev.clientY);
  });
}
function bubble(text, x, y) { const b = document.createElement("div"); b.className = "bub"; b.textContent = text; b.style.left = Math.max(10, Math.min(innerWidth - 200, x - 60)) + "px"; b.style.top = (y - 70) + "px"; document.body.appendChild(b); setTimeout(() => b.remove(), 2200); }
const goInside = () => { S.inside = true; S.edit = false; renderShell(); scrollTo(0, 0); };

// ---------- home ----------
function renderHome() {
  const p = S.profile, focus = S.goals.filter(g => g.focus && !g.done), focusIds = new Set(focus.map(g => g.id));
  const next = S.steps.filter(s => !s.done && !focusIds.has(s.goal_id)).slice(0, 4), away = daysAway();
  $("#view").innerHTML = `<section>
    ${away >= 4 ? `<div class="status">👋 Welcome back! ${esc(p.animal_name)} kept your spot warm. One tiny step whenever you're ready, and the flowers perk right up.</div>` : ""}
    ${p.welcome === 1 ? welcomeCard() + porchCard() : porchCard() + welcomeCard()}
    ${postcard()}
    ${rhythmCard()}
    <div class="focus card"><div class="fh"><h3>⭐ Focus goals <small>(${focus.length}/3)</small></h3></div>
      ${focus.length ? focus.map(g => { const s = S.steps.find(x => x.goal_id === g.id && !x.done); return `<div class="fgoal"><b>${esc(g.title)}</b>${s ? stepRow(s, true) : `<p class="small">No open steps. <button class="link" data-gotogoal="${g.id}">Add one</button></p>`}</div>`; }).join("") : `<p class="fsub">Star ☆ up to 3 goals in Quests. They stay right here, and everything else is bonus.</p>`}
    </div>
    <div class="card"><div class="lh2"><h3>Up next</h3><button class="link" data-tabgo="quests">All quests ›</button></div>
      ${next.length ? next.map(s => stepRow(s)).join("") : `<p class="small">No open steps. Add some in Quests 🎯</p>`}</div>
    ${neighborCard()}
    <p class="foot"><button class="link" id="journalB">📖 Travel journal</button><button class="link" id="acct">⚙️ Account</button></p>
  </section>`;
  $("#journalB").onclick = journalSheet; $("#acct").onclick = accountSheet; bindPorch(); bindWelcome(); bindRhythm(); bindNeighbors();
  app.querySelectorAll("[data-tabgo]").forEach(b => b.onclick = () => { S.tab = b.dataset.tabgo; renderShell(); });
  app.querySelectorAll("[data-gotogoal]").forEach(b => b.onclick = () => { const g = S.goals.find(x => x.id === b.dataset.gotogoal); S.tab = "quests"; S.qcat = g.category_id || ""; renderShell(); });
  bindSteps(); bindLesson();
}

// ---------- goal plans: pick or write a goal, and Pachi lays out steps and a weekly rhythm ----------
const STEP_SIZES = [1, 1, 2, 2, 3], MINS = [0, 5, 10, 13, 15, 20, 25, 30, 40, 45, 60, 90, 120];
const every = (per, min) => per ? `${per === 7 ? "Every day" : per === 1 ? "Once a week" : `${per}× a week`}${min ? ` · ${min < 60 ? min + " min" : min % 60 ? (min / 60).toFixed(1) + " hours" : min / 60 + (min === 60 ? " hour" : " hours")}` : ""}` : "";
function pickHTML(d) {
  const list = PLANS[d.cat] || [];
  return `${list.length ? `<div class="plans">${list.map(p => `<button type="button" class="planb ${d.goal === p.title ? "on" : ""}" data-plan="${p.id}" aria-pressed="${d.goal === p.title}"><span>${p.icon}</span><b>${esc(p.title)}</b></button>`).join("")}</div>` : ""}
    <label class="lbl" for="o_goal">${list.length ? "Or write your own" : "Your goal"}</label><input id="o_goal" maxlength="80" placeholder="In your own words" value="${esc(d.goal)}">`;
}
function preparePlan(d) {
  const p = planFor(d.cat, d.goal, d.plan); if (d.ready === d.cat + "|" + d.goal) return;
  Object.assign(d, { plan: p.id, per: p.per, min: p.min, tiny: [...p.steps], ready: d.cat + "|" + d.goal });
}
function planHTML(d, pet) {
  const p = planFor(d.cat, d.goal, d.plan), mins = [...new Set([...MINS, d.min])].sort((a, b) => a - b);
  return `<div class="tip"><div class="tipa">${pet}</div><div><b>🔬 What research says</b><p>${esc(p.fact)}</p><a href="${p.src[1]}" target="_blank" rel="noopener">${esc(p.src[0])} ↗</a></div></div>
    <b class="lbl">Your rhythm</b><div class="rhy"><div class="stepper"><button type="button" data-per="-1" aria-label="Fewer times a week" ${d.per ? "" : "disabled"}>−</button><b aria-live="polite">${d.per ? (d.per === 7 ? "Every day" : `${d.per}× a week`) : "No rhythm"}</b><button type="button" data-per="1" aria-label="More times a week" ${d.per < 7 ? "" : "disabled"}>＋</button></div>
    ${d.per ? `<select id="o_min" aria-label="Minutes each time">${mins.map(m => `<option value="${m}" ${m === d.min ? "selected" : ""}>${m ? m + " min" : "no set time"}</option>`).join("")}</select>` : ""}</div>
    <p class="small pace">${d.per ? esc(paceLine(p, d.per, d.min)) || "Whatever you can manage counts." : "Just the steps, whenever you like."}</p>
    <b class="lbl">Your steps</b>${d.tiny.map((t, i) => `<input data-tiny="${i}" maxlength="100" aria-label="Step ${i + 1}" placeholder="Another step (optional)" value="${esc(t)}">`).join("")}
    <p class="small">Change anything you like. The first one is small enough to do today.</p>`;
}
function bindPlanner(root, d, save, draw) {
  root.querySelectorAll("[data-plan]").forEach(b => b.onclick = () => { save(); const p = planById(b.dataset.plan); d.goal = p.title; d.plan = p.id; draw(); });
  root.querySelectorAll("[data-per]").forEach(b => b.onclick = () => { save(); d.per = Math.max(0, Math.min(7, d.per + +b.dataset.per)); draw(); });
  const m = root.querySelector("#o_min"); if (m) m.onchange = () => { save(); d.min = +m.value; draw(); };
}
function readPlanner(root, d) {
  const g = root.querySelector("#o_goal"); if (g) d.goal = g.value.trim();
  const t = root.querySelectorAll("[data-tiny]"); if (t.length) d.tiny = [...t].map(x => x.value.trim());
}
async function saveGoal(d, category_id, extra = {}) {
  const me = S.user.id;
  const { data: goal, error } = await sb.from("goals").insert({ user_id: me, category_id, title: d.goal, per_week: d.per || null, minutes: d.per && d.min ? d.min : null, plan: d.plan, ...extra }).select().single();
  if (error) return null;
  const rows = d.tiny.map((text, i) => ({ goal_id: goal.id, user_id: me, text, size: STEP_SIZES[i] || 2, sort: i })).filter(s => s.text);
  const { data: steps, error: e2 } = rows.length ? await sb.from("steps").insert(rows).select() : { data: [] };
  if (e2) { await sb.from("goals").delete().eq("id", goal.id); return null; }
  return { goal, steps: steps || [] };
}
function newGoalSheet(catId) {
  const c = S.cats.find(x => x.id === catId) || S.cats[0]; if (!c) return editGoal(null, catId);
  const d = { cat: c.name, goal: "", plan: null, per: 3, min: 15, tiny: [] }; let stage = 0;
  sheet(`<div id="ng"></div>`, s => {
    const root = s.querySelector("#ng"), save = () => readPlanner(root, d);
    const draw = () => {
      root.innerHTML = stage ? `<h3>${esc(d.goal)}</h3>${planHTML(d, petFace())}<label class="check"><input type="checkbox" id="gp" ${d.private ? "checked" : ""}> 🔒 Keep it private (buddies just see "a private goal")</label><div class="row2"><button class="btn ghost" id="ngB">Back</button><button class="btn" id="ngS">Add goal</button></div>`
        : `<h3>${esc(c.emoji)} New goal</h3><p class="small">Pick one and ${esc(S.profile.animal_name)} will lay out the steps.</p>${pickHTML(d)}<button class="btn wide" id="ngN">Next</button>`;
      bindPlanner(root, d, () => { save(); const g = root.querySelector("#gp"); if (g) d.private = g.checked; }, draw);
      const n = root.querySelector("#ngN"); if (n) n.onclick = () => { save(); if (!d.goal) return toast("Pick a goal, or write your own"); preparePlan(d); stage = 1; draw(); s.scrollTop = 0; };
      const b = root.querySelector("#ngB"); if (b) b.onclick = () => { save(); stage = 0; draw(); };
      const ok = root.querySelector("#ngS"); if (ok) ok.onclick = async () => {
        save(); ok.disabled = true;
        const r = await saveGoal(d, c.id, { sort: S.goals.length, private: root.querySelector("#gp").checked });
        if (!r) { ok.disabled = false; return toast("Couldn't save it. Try again."); }
        S.goals.push(r.goal); S.steps.push(...r.steps); closeSheet(); renderShell(); toast("Goal added! One tiny step at a time 🌱");
      };
    };
    draw();
  });
}
const petFace = () => animalSVG(S.profile.animal, { label: esc(S.profile.animal_name) });

// ---------- weekly rhythm: a tap a day, no streaks to lose ----------
const weekDays = () => { const d = new Date(weekKey() + "T12:00:00"), a = dayNumber(d); return [0, 1, 2, 3, 4, 5, 6].map(i => a + i); };
const weekCount = g => { const w = new Set(weekDays()); return S.practice.filter(p => p.goal_id === g.id && w.has(p.day)).length; };
const didToday = g => S.practice.find(p => p.goal_id === g.id && p.day === dayNumber());
function rhythmRow(g, bare) {
  const n = weekCount(g), t = didToday(g), met = n >= g.per_week;
  return `<div class="rh"><div class="rht">${bare ? "" : `<b>${esc(g.title)}</b>`}<small>${every(g.per_week, g.minutes)}</small><div class="pips" role="img" aria-label="${n} of ${g.per_week} this week">${Array.from({ length: Math.max(g.per_week, n) }, (_, i) => `<i class="${i < n ? "on" : ""}"></i>`).join("")}${met ? `<span>All set this week ✨</span>` : ""}</div></div>
    <button class="btn sm ${t ? "ghost" : ""}" data-did="${g.id}" aria-pressed="${!!t}">${t ? "✓ Today" : esc(doneWord(g.plan))}</button></div>`;
}
function rhythmCard() {
  const gs = S.goals.filter(g => g.per_week && !g.done); if (!gs.length) return "";
  return `<div class="card"><div class="lh2"><h3>🎵 This week's rhythm</h3><span class="small">+${PRACTICE_PTS} each</span></div>${gs.map(g => rhythmRow(g)).join("")}</div>`;
}
function bindRhythm() {
  app.querySelectorAll("[data-did]").forEach(b => b.onclick = async () => {
    b.disabled = true; const g = S.goals.find(x => x.id === b.dataset.did), had = didToday(g);
    const { data, error } = had ? await sb.from("practice").delete().eq("id", had.id) : await sb.from("practice").insert({ user_id: S.user.id, goal_id: g.id, day: dayNumber() }).select().single();
    if (error) { b.disabled = false; return toast("Couldn't save. Try again."); }
    if (had) S.practice = S.practice.filter(p => p !== had);
    else { S.practice.push(data); weekCount(g) === g.per_week ? celebrate(`That's your whole week for “${g.title}”! 🎉`) : toast(`+${PRACTICE_PTS} soles ✨`); }
    await syncLevel(); renderShell();
  });
}
async function finishGoal(g, done) {
  const done_at = done ? new Date().toISOString() : null, { error } = await sb.from("goals").update({ done, done_at }).eq("id", g.id);
  if (error) return toast("Couldn't save. Try again.");
  Object.assign(g, { done, done_at });
  if (done) { celebrate(`Goal complete: ${g.title} 🎉 +${GOAL_BONUS} and a free decoration 🎁`); log("goal", g.private ? "finished a private goal" : `finished a goal: ${g.title}`); }
  await syncLevel(); renderShell();
}

// ---------- neighbors: always around, each good at something ----------
function neighborCard() {
  const d = dayNumber();
  return `<div class="card nb"><h3>🌳 Out and about</h3><div class="nbs">${outToday(d).map(n => `<button data-nb="${n.id}"><span class="nbub">${vibeOf(n, d)}</span>${animalSVG(n.animal, { label: "" })}<b>${n.name}</b><small>${n.job}</small></button>`).join("")}</div></div>`;
}
function bindNeighbors() { app.querySelectorAll("[data-nb]").forEach(b => b.onclick = () => neighborSheet(b.dataset.nb)); }
function neighborSheet(id, turn = 0) {
  const n = NEIGHBORS.find(x => x.id === id), day = dayNumber(), open = S.steps.filter(s => !s.done && !S.goals.find(g => g.id === s.goal_id)?.done);
  let say = "", act = "", more = "", go = null;
  if (id === "juno") {
    const g = S.goals.filter(x => !x.done && x.plan), pick = g.length ? planById(g[(day + turn) % g.length].plan) : null;
    const all = insights({ steps: S.steps, practice: S.practice, goals: S.goals, weekStart: new Date(weekKey() + "T00:00:00"), tip: pick ? `About “${pick.title}”: ${pick.fact}` : "" });
    say = all[turn % all.length]; more = all.length > 1 ? "What else?" : "";
  } else if (id === "bo") {
    const s = open.length ? [...open].sort((a, b) => a.size - b.size)[turn % open.length] : null, g = s && S.goals.find(x => x.id === s.goal_id);
    say = s ? `Can't decide? I'd do this one: “${s.text}”. Forget the rest for now.` : "Nothing left on your pile! Want to dream up something new?";
    act = s ? "I did it!" : "Add a goal"; go = () => { closeSheet(); if (s) toggleStep(s.id, true); else { S.tab = "quests"; S.qcat = null; renderShell(); } }; more = open.length > 1 ? "Pick another" : "";
  } else if (id === "tito") { say = "No rush, friend. Want to breathe with me for a minute?"; act = "Breathe with Tito"; go = breatheSheet; }
  else if (id === "mika") { const w = worldStory(day, turn, S.profile.region); say = `I was just in ${w.where}! ${w.text}`; more = "Tell me another"; }
  else {
    const q = question(day + turn), f = S.friends.length ? S.friends[(day + turn) % S.friends.length] : null; more = "Another question";
    say = f ? `Ask ${f.display_name}: “${q}”` : `Text someone you like: “${q}”`; act = f ? `Send it to ${f.display_name}` : "Copy it";
    go = async () => { if (f) return noteSheet(f.id, "cheer", q); try { await navigator.clipboard.writeText(q); toast("Copied! Go make someone's day 💛"); } catch (e) { toast("Couldn't copy, but you've got this"); } };
  }
  sheet(`<div class="found"><div class="nface">${animalSVG(n.animal, { label: n.name })}</div><h3>${n.name}</h3><p class="small">${n.job}</p><p class="say">${esc(say)}</p></div>
    ${act ? `<button class="btn wide" id="nbA">${esc(act)}</button>` : ""}<div class="row2">${more ? `<button class="btn ghost" id="nbM">${more}</button>` : ""}<button class="btn ghost" data-close>See you around</button></div>`, s => {
    const a = s.querySelector("#nbA"); if (a) a.onclick = go; const m = s.querySelector("#nbM"); if (m) m.onclick = () => neighborSheet(id, turn + 1);
  });
}
function breatheSheet() {
  sheet(`<div class="found"><h3>Breathe with Tito</h3><div class="breath"><div class="nface">${animalSVG("turtle", { label: "Tito" })}</div></div><p class="say" id="brT" aria-live="polite">Breathe in…</p><p class="small" id="brN">6 slow breaths</p></div><button class="btn ghost wide" data-close>I'm good, thanks</button>`, s => {
    let i = 0; const t = setInterval(() => {
      if (!s.isConnected) return clearInterval(t); i++;
      if (i >= 12) { clearInterval(t); s.querySelector(".breath").classList.add("rest"); s.querySelector("#brT").textContent = "There you go. Lighter, right?"; s.querySelector("#brN").textContent = ""; return; }
      s.querySelector("#brT").textContent = i % 2 ? "And out…" : "Breathe in…"; if (!(i % 2)) s.querySelector("#brN").textContent = `${6 - i / 2} to go`;
    }, 5000);
  });
}
const NB_SPOTS = [[3, 8], [7, 6], [6, 2]];
const squareNeighbors = () => outToday(dayNumber()).map((n, i) => ({ kind: n.animal, a: NB_SPOTS[i][0], b: NB_SPOTS[i][1], label: n.name, bubble: vibeOf(n, dayNumber()), feature: "nb:" + n.id }));

// ---------- moving in: one next thing at a time, only for new friends ----------
function welcomeTasks() {
  const p = S.profile, first = S.steps.find(s => !s.done);
  return [
    { done: S.house.some(i => !i.gift_id), icon: "🎁", name: "Open your housewarming gift", text: `${esc(p.animal_name)} saved you something for your new place.`, btn: "Open it", go: welcomeGift },
    { done: S.steps.some(s => s.done), icon: "🌱", name: "Do one tiny step", text: first ? `“${esc(first.text)}”` : "Add a tiny step in Quests, then tick it off.", btn: first ? "I did it!" : "Go to Quests", go: () => { if (first) toggleStep(first.id, true); else { S.tab = "quests"; renderShell(); } } },
    { done: (p.lessons || 0) > 0, icon: "📬", name: "Read your first postcard", text: `${esc(p.animal_name)} wants to tell you about home.`, btn: "Show me", go: () => { store.del(lessonKey()); const c = $(".lesson"); if (c) { c.outerHTML = postcard(); bindLesson(); $(".lesson").scrollIntoView({ behavior: "smooth", block: "center" }); } } },
    { done: S.hasCode, icon: "🗝️", name: "Pick a 4-digit passcode", text: "It gets you back in if you ever forget your password.", btn: "Pick my numbers", go: passcodeSheet },
  ];
}
function welcomeCard() {
  const p = S.profile;
  if (p.welcome !== 1) return S.hasCode ? "" : `<div class="card move" id="welcome"><div class="mnow"><span>🗝️</span><div><b>Pick a 4-digit passcode</b><small>It gets you back in if you ever forget your password. Takes 10 seconds.</small></div></div><button class="btn wide" id="keyB">Pick my numbers</button></div>`;
  const ts = welcomeTasks(), n = ts.filter(t => t.done).length, now = ts.find(t => !t.done);
  return `<div class="card move" id="welcome"><div class="lh2"><h3>📦 Moving in</h3><b>${n}/${ts.length}</b></div><div class="bar"><i style="width:${n / ts.length * 100}%"></i></div>
    ${now ? `<div class="mnow"><span>${now.icon}</span><div><b>${now.name}</b><small>${now.text}</small></div></div><button class="btn wide" id="moveB">${now.btn}</button>
      <p class="small">${ts.filter(t => !t.done && t !== now).length ? `After that: ${ts.filter(t => !t.done && t !== now).map(t => t.icon).join(" ")} · ` : ""}Finish to earn a free decoration</p>`
    : `<div class="mnow"><span>🏡</span><div><b>You're all moved in!</b><small>This place already feels like yours.</small></div></div><button class="btn wide" id="movedB">Get my free decoration 🎁</button>`}</div>`;
}
function bindWelcome() {
  const k = $("#keyB"); if (k) k.onclick = passcodeSheet;
  const m = $("#moveB"); if (m) m.onclick = () => welcomeTasks().find(t => !t.done)?.go();
  const d = $("#movedB"); if (d) d.onclick = async () => {
    d.disabled = true; const { error } = await sb.from("profiles").update({ welcome: 2 }).eq("id", S.user.id);
    if (error) { d.disabled = false; return toast("Couldn't save. Try again."); }
    S.profile.welcome = 2; renderShell(); celebrate("Welcome home! Pick anything you like 🎁"); openShop("in");
  };
}
function welcomeGift() {
  sheet(`<h3>🎁 Housewarming gift</h3><p>${esc(S.profile.animal_name)} couldn't decide, so you get to. Which one feels like home?</p>
    <div class="g3">${[["bed", "Cozy bed"], ["beanbag", "Bean bag"], ["record", "Record player"]].map(([id, n]) => `<button class="item" data-wg="${id}">${itemThumb(id)}<small>${n}</small></button>`).join("")}</div>`, s => {
    s.querySelectorAll("[data-wg]").forEach(b => b.onclick = async () => { closeSheet(); if (S.house.some(i => !i.gift_id)) return; await place(b.dataset.wg, 0, "in"); if (S.inside) { S.edit = false; renderShell(); celebrate(`Your ${itemName(b.dataset.wg).toLowerCase()} is all set up! Watch what ${S.profile.animal_name} does with it.`); } });
  });
}

// ---------- the porch: overnight finds and gifts from buddies ----------
const GIFTS = ["plant", "lamp", "rug", "beanbag", "table", "lights", "painting", "clock", "mirror", "shelfw", "catbed", "record"];
const findsWaiting = () => { const p = S.profile, d = dayNumber(); return p.find_day == null ? 1 : Math.max(0, Math.min(3, d - p.find_day)); };
const giftsWaiting = () => S.gifts.filter(g => g.to_user === S.user.id && !g.opened_at);
const giftFrom = it => { const g = S.gifts.find(x => x.id === it.gift_id); return S.people[g?.from_user]?.display_name || "a buddy"; };
function porchCard() {
  const p = S.profile, f = nextFind(p.region, S.finds.map(x => x.code)) ? findsWaiting() : 0, g = giftsWaiting().length, h = new Date().getHours();
  if (!f && !g) return `<div class="porch rest"><span>${h >= 20 || h < 5 ? "🌙" : "🎒"}</span><p><b>${h >= 20 || h < 5 ? `${esc(p.animal_name)} is off exploring` : `${esc(p.animal_name)} is packing for tonight`}</b><small>Come back tomorrow to see what turns up on your porch.</small></p></div>`;
  const what = f && g ? `${esc(p.animal_name)} is back, and you've got a gift!` : g ? (g > 1 ? `${g} gifts on your doorstep` : "Someone left you a gift") : f > 1 ? `${esc(p.animal_name)} found ${f} things while you were away` : `${esc(p.animal_name)} came back with something`;
  return `<button class="porch" id="porch">${porchSVG({ pet: petArt(p.animal), finds: f, gifts: g, t: tod(p.vibe), label: "Your front porch" })}<span class="pcap"><b>${what}</b><i>${g ? "Open" : "Take a look"}</i></span></button>`;
}
function bindPorch() { const b = $("#porch"); if (b) b.onclick = () => { b.disabled = true; openPorch(); }; }
const openPorch = () => giftsWaiting().length ? openGift(giftsWaiting().at(-1)) : openFind();
async function openFind() {
  const p = S.profile, left = findsWaiting(), code = nextFind(p.region, S.finds.map(x => x.code)); if (!left || !code) return renderShell();
  const day = dayNumber() - (left - 1);
  const { error } = await sb.from("finds").insert({ user_id: S.user.id, code });
  if (error && error.code !== "23505") { renderShell(); return toast("Couldn't open it. Try again."); }
  await sb.from("profiles").update({ find_day: day }).eq("id", S.user.id);
  p.find_day = day; S.finds.push({ code, created_at: new Date().toISOString() });
  const i = findInfo(code), r = REGIONS[i.region], more = findsWaiting() + giftsWaiting().length, home = i.region === p.region;
  renderShell();
  sheet(`<div class="found"><p class="small">${home ? `From ${r.flag} ${esc(r.name)}` : `A long trip! From ${r.flag} ${esc(r.name)}`}</p><div class="fic">${i.icon}</div><h3>${esc(i.name)}</h3>
    ${i.kind === "word" && r.lang ? `<p class="small">A ${esc(/Quechua/.test(i.text) ? "Quechua" : r.lang)} word</p>` : ""}<p class="say">${i.kind === "word" ? esc(i.text.replace(/ \(Quechua\)/, "")) : `“${esc(i.text)}”`}</p>
    <p class="small">📖 Added to your travel journal · ${S.finds.length} of ${TOTAL_FINDS}</p></div>
    <div class="row2">${more ? `<button class="btn" id="nextF">There's more! (${more})</button>` : `<button class="btn" data-close>So cool</button>`}<button class="btn ghost" id="seeJ">See journal</button></div>`, s => {
    const n = s.querySelector("#nextF"); if (n) n.onclick = () => { n.disabled = true; openPorch(); }; s.querySelector("#seeJ").onclick = journalSheet;
  });
}
async function openGift(g) {
  if (!GIFTS.includes(g.item)) return;
  const { data, error } = await sb.from("house_items").insert({ user_id: S.user.id, item: g.item, cost: 0, spot: "box", x: 0, y: 0, gift_id: g.id }).select().single();
  if (error && error.code !== "23505") { renderShell(); return toast("Couldn't open it. Try again."); }
  g.opened_at = new Date().toISOString(); await sb.from("gifts").update({ opened_at: g.opened_at }).eq("id", g.id);
  if (data) S.house.push(data);
  const it = S.house.find(i => i.gift_id === g.id), who = S.people[g.from_user]?.display_name || "A buddy", more = findsWaiting() + giftsWaiting().length;
  renderShell();
  sheet(`<div class="found"><p class="small">🎁 From ${esc(who)}</p><div class="fth">${itemThumb(g.item)}</div><h3>${esc(itemName(g.item))}</h3>${g.note ? `<p class="say">“${esc(g.note)}”</p>` : ""}</div>
    <div class="row2"><button class="btn" id="putG">Put it in my casita</button><button class="btn ghost" id="laterG">${more ? `Next (${more})` : "Save for later"}</button></div>
    ${S.friends.some(f => f.id === g.from_user) ? `<button class="link" id="thankG">Say thanks 💌</button>` : ""}`, s => {
    s.querySelector("#putG").onclick = () => { closeSheet(); if (it) unbox(it.id); };
    s.querySelector("#laterG").onclick = e => { if (more) { e.target.disabled = true; openPorch(); } else closeSheet(); };
    const t = s.querySelector("#thankG"); if (t) t.onclick = () => noteSheet(g.from_user, "cheer");
  });
}
async function unbox(id) {
  const it = S.house.find(i => i.id === id), N = roomSize(S.profile.level), pos = freeSpot(fitGrid(S.house.filter(i => i.spot === "in").map(i => ({ ...i })), N), N, it.item);
  if (!pos) return toast("Your casita is full! Put something away first. Your gift is safe under Decorate.");
  const { error } = await sb.from("house_items").update({ spot: "in", ...pos }).eq("id", id); if (error) return toast("Couldn't place it. Try again.");
  Object.assign(it, { spot: "in", ...pos }); S.tab = "home"; S.inside = true; S.edit = true; renderShell(); scrollTo(0, 0); toast(`${itemName(it.item)} moved in! Drag it where you like.`);
}
function journalSheet() {
  const js = journal(S.profile.region, S.finds.map(f => f.code)), n = S.finds.length;
  sheet(`<h3>📖 Travel journal</h3><p class="small">${n ? `${n} of ${TOTAL_FINDS} things found around the world. Tap one to remember it.` : `Every night ${esc(S.profile.animal_name)} goes exploring. What turns up lands in here.`}</p>
    ${js.map(x => `<div class="jr"><div class="lh2"><b>${x.r.flag} ${esc(x.r.name)}</b><span class="small">${x.got.length}/${x.all.length}</span></div><div class="jg">${x.all.map(c => { const i = findInfo(c); return x.got.includes(c) ? `<button data-find="${c}" aria-label="${esc(i.name)}">${i.icon}</button>` : `<span aria-label="Not found yet">?</span>`; }).join("")}</div></div>`).join("")}
    <p class="jsay say" id="jsay" aria-live="polite"></p>`, s => {
    s.querySelectorAll("[data-find]").forEach(b => b.onclick = () => { const i = findInfo(b.dataset.find); s.querySelectorAll("[data-find]").forEach(x => x.classList.toggle("on", x === b)); s.querySelector("#jsay").innerHTML = `<b>${esc(i.name)}</b><br>${esc(i.text)}`; s.querySelector("#jsay").scrollIntoView({ block: "nearest" }); });
  });
}
function giftSheet(uid) {
  const f = S.friends.find(x => x.id === uid); if (!f) return toast("You're not buddies anymore");
  const mine = S.gifts.filter(g => g.from_user === S.user.id && g.to_user === uid), last = mine[0];
  if (last && Date.now() - new Date(last.created_at) < 20 * 36e5) return sheet(`<h3>🎁 Your gift is ${last.opened_at ? "opened" : "on the doorstep"}</h3><p>${last.opened_at ? `${esc(f.display_name)} opened your ${esc(itemName(last.item).toLowerCase())} 💛` : `${esc(f.display_name)} will find your ${esc(itemName(last.item).toLowerCase())} next time they stop by.`}</p><p class="small">You can leave one gift a day for each buddy.</p><button class="btn wide" data-close>Okay</button>`);
  let pick = "";
  sheet(`<h3>🎁 Leave a gift for ${esc(f.display_name)}</h3><p class="small">It's free. They'll only see who it's from when they open it.</p>
    <div class="carousel">${GIFTS.map(id => `<button class="item" data-g="${id}" aria-pressed="false">${itemThumb(id)}<small>${esc(itemName(id))}</small></button>`).join("")}</div>
    <form id="gfF"><label class="lbl" for="gn">Tuck in a note (optional)</label><input id="gn" maxlength="140" placeholder="Saw this and thought of you"><button class="btn wide">Leave it on their doorstep</button></form>`, s => {
    s.querySelectorAll("[data-g]").forEach(b => b.onclick = () => { pick = b.dataset.g; s.querySelectorAll("[data-g]").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); }); });
    s.querySelector("#gfF").onsubmit = async e => {
      e.preventDefault(); if (!pick) return toast("Pick a gift first"); const b = e.submitter; if (b) b.disabled = true;
      const { data, error } = await sb.from("gifts").insert({ from_user: S.user.id, to_user: uid, item: pick, note: s.querySelector("#gn").value.trim() }).select().single();
      if (error) { if (b) b.disabled = false; return toast(/one gift a day/.test(error.message) ? "You already left them a gift today" : "Couldn't leave it. Try again."); }
      S.gifts.unshift(data); closeSheet(); celebrate(`Left on ${f.display_name}'s doorstep 🎁`);
    };
  });
}


// ---------- airmail postcard from your animal (closable) ----------
let lessonOffset = 0;
const lessonKey = () => "mp-lesson-" + dayNumber();
function postcard() {
  const p = S.profile, r = REGIONS[p.region] || REGIONS.andes, loc = !!(p.learn_local && r.factsLocal);
  const today = dayNumber(), learned = p.lesson_day === String(today);
  let closed = false; try { closed = localStorage.getItem(lessonKey()) === "closed"; } catch (e) {}
  const stamp = `<div class="stamp">${p.animal === "alpaca" ? `<svg viewBox="-50 -175 120 180">${pet(false, 0)}</svg>` : animalSVG(p.animal)}</div>`;
  if (closed) return `<button class="air mini lesson" id="lessonOpen" aria-expanded="false"><span>📬 <b>${esc(p.animal_name)}'s postcard</b> · ${learned ? "✓ learned today" : "tap to open"}</span><i class="chev">⌄</i></button>`;
  const l = lesson(p.region, p.animal, today + lessonOffset, loc), hi = loc ? r.hello[0] : r.hello[1];
  const body = l.kind === "word" ? `<div class="word"><b>${esc(l.word)}</b><span>${esc(l.meaning)}</span></div><p class="small">${esc(r.lang || "")} word of the day</p>` : `<p class="fact">${l.kind === "animal" ? "🐾 " : r.flag + " "}${esc(l.text)}</p>`;
  return `<div class="air lesson"><div class="airin">${stamp}<button class="x2" id="lessonClose" aria-label="Close postcard">✕</button>
    <div class="pdate">${r.flag} ${esc(r.name)} · ${new Date().toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}</div>
    <h3>📬 ${esc(hi)} ${loc ? `${esc(p.animal_name)} te enseña` : `${esc(p.animal_name)} sent you a postcard`}</h3>${body}
    <div class="row2 tight"><button class="btn sm" id="learned" ${learned ? "disabled" : ""}>${learned ? "✓ Learned" : `I learned it +${LESSON_PTS}`}</button><button class="btn ghost sm" id="another">Another</button></div>
    ${r.factsLocal ? `<label class="check sm"><input type="checkbox" id="locT" ${loc ? "checked" : ""}> Learn in ${esc(r.lang)}</label>` : ""}</div></div>`;
}
function bindLesson() {
  const redraw = () => { const c = $(".lesson"); if (c) { c.outerHTML = postcard(); bindLesson(); } };
  const o = $("#lessonOpen"); if (o) o.onclick = () => { try { localStorage.removeItem(lessonKey()); } catch (e) {} redraw(); };
  const c = $("#lessonClose"); if (c) c.onclick = () => { try { localStorage.setItem(lessonKey(), "closed"); } catch (e) {} redraw(); };
  const a = $("#another"); if (a) a.onclick = () => { lessonOffset++; redraw(); };
  const l = $("#learned"); if (l) l.onclick = async () => {
    S.profile.lessons = (S.profile.lessons || 0) + 1; S.profile.lesson_day = String(dayNumber());
    await sb.from("profiles").update({ lessons: S.profile.lessons, lesson_day: S.profile.lesson_day }).eq("id", S.user.id);
    try { localStorage.setItem(lessonKey(), "closed"); } catch (e) {}
    toast(`+${LESSON_PTS} soles. ${REGIONS[S.profile.region]?.cheer?.[S.profile.learn_local ? 0 : 1] || "Nice!"}`); await syncLevel(); renderShell();
  };
  const t = $("#locT"); if (t) t.onchange = async () => { S.profile.learn_local = t.checked; await sb.from("profiles").update({ learn_local: t.checked }).eq("id", S.user.id); redraw(); };
}

// ---------- inside the casita: isometric rooms ----------
const itemName = id => furn3Name(id) || addonName(id) || seasonItem(id)?.item[1] || decoName(id);
const petArt = kind => kind === "alpaca" ? `<g transform="translate(-5 0) scale(.5)">${pet(false, 0)}</g>` : `<svg x="-32" y="-62" width="64" height="64" viewBox="0 0 100 100">${animalSVG(kind).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "")}</svg>`;
const curWall = p => p?.wallpaper || bestFree(WALLPAPERS, p?.level || 1)[0];
const curFloor = p => p?.flooring || bestFree(FLOORS, p?.level || 1)[0];
const ownsSkin = (kind, id) => { const list = kind === "w" ? WALLPAPERS : FLOORS, x = skinOf(list, id); return !!x && ((x[3] && x[3] <= S.profile.level) || S.house.some(i => i.spot === "own" && i.item === `${kind}:${id}`)); };
// fit older or overlapping pieces onto the grid
function fitGrid(items, N, save, mask) {
  const placed = [];
  for (const it of items) {
    it.rot = it.rot ? 1 : 0;
    const wall = isWall3(it.item), int = Number.isInteger(+it.x) && Number.isInteger(+it.y);
    const ok = int && (wall ? (+it.y === 0 || +it.y === 1) && wallSlotOK(placed, N, +it.x, +it.y, null, mask) : !blocked(placed, N, it.item, +it.x, +it.y, it.rot, null, mask));
    if (ok) { it.x = +it.x; it.y = +it.y; }
    else { const sp = freeSpot(placed, N, it.item, it.rot, mask); if (!sp) { it.stored = true; continue; } Object.assign(it, sp); save && save(it, sp); }
    it.stored = false; placed.push(it);
  }
  return placed;
}
/* cfg: N, wall, floor, items, petKind, others, editable, canEdit(it), save(it, patch), remove(it), tap(it), label */
function mountIsoRoom(el, cfg) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const items = fitGrid(cfg.items, cfg.N, cfg.save, cfg.mask);
  const spots = walkable(items, cfg.N, cfg.mask);
  let sel = null, petPos = cfg.petKind ? (cfg.petPos || spots[Math.floor(spots.length / 2)] || [0, 0]).slice(0, 2) : null, petZ = 0, flip = false;
  if (petPos && !spots.some(([a, b]) => a === petPos[0] && b === petPos[1])) petPos = (spots[0] || [0, 0]).slice();
  const others = (cfg.others || []).map((o, i) => { const s = o.a != null ? [o.a, o.b] : spots[(spots.length - 1 - i * 3 + spots.length * 4) % Math.max(1, spots.length)] || [i, 0]; return { a: s[0], b: s[1], html: petArt(o.kind), label: o.label || "", sleep: o.sleep, bubble: o.bubble, feature: o.feature }; });
  const draw = () => {
    el.innerHTML = isoRoomSVG({ N: cfg.N, wall: cfg.wall, floor: cfg.floor, items: items.map(i => ({ ...i, mine: cfg.canEdit ? cfg.canEdit(i) : true })), t: tod(S.profile.vibe), editable: cfg.editable, sel, label: cfg.label, headroom: cfg.headroom, fixed: typeof cfg.fixed === "function" ? cfg.fixed() : cfg.fixed, outdoor: cfg.outdoor,
      pet: petPos ? { a: petPos[0], b: petPos[1], z: petZ, flip, html: petArt(cfg.petKind) } : null, others }) +
      (sel ? (() => { const it = items.find(i => i.id === sel); return it ? `<div class="isotool"><b>${esc(itemName(it.item))}</b>${isWall3(it.item) ? "" : `<button class="btn ghost sm" id="turnIt">↻ Turn</button>`}<button class="btn ghost sm" id="awayIt">Put away</button><button class="btn sm" id="selDone">Done</button></div>` : ""; })() : "");
    const svg = el.querySelector("svg"); svg.classList.toggle("editing", !!cfg.editable);
    bind(svg);
    const tb = el.querySelector(".isotool"); if (tb) {
      const it = items.find(i => i.id === sel);
      tb.querySelector("#selDone").onclick = () => { sel = null; draw(); };
      tb.querySelector("#awayIt").onclick = () => cfg.remove(it);
      const turn = tb.querySelector("#turnIt"); if (turn) turn.onclick = async () => {
        const r = 1 - it.rot; if (blocked(items, cfg.N, it.item, it.x, it.y, r, it.id, cfg.mask)) return toast("No room to turn it here. Move it first.");
        it.rot = r; draw(); await cfg.save(it, { rot: r });
      };
    }
  };
  const toGrid = (svg, e) => { const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const p = pt.matrixTransform(svg.getScreenCTM().inverse()); return { a: (p.x / 32 + p.y / 16) / 2, b: (p.y / 16 - p.x / 32) / 2 }; };
  function bind(svg) {
    svg.querySelectorAll(".it").forEach(g => g.onpointerdown = ev => {
      const it = items.find(i => i.id === g.dataset.id); if (!it) return;
      if (!cfg.editable || (cfg.canEdit && !cfg.canEdit(it))) { g.onpointerup = () => cfg.tap(it); return; }
      ev.preventDefault(); g.setPointerCapture(ev.pointerId);
      const st = toGrid(svg, ev), wall = isWall3(it.item); let moved = false, nx = it.x, ny = it.y, ok = true;
      g.onpointermove = e => {
        const c = toGrid(svg, e);
        if (wall) { const side = c.a < c.b ? 0 : 1; nx = Math.max(0, Math.min(cfg.N - 1, Math.floor(side ? c.a : c.b))); ny = side; ok = wallSlotOK(items, cfg.N, nx, ny, it.id, cfg.mask); g.innerHTML = wallPiece(it.item, ny, nx); }
        else { nx = it.x + Math.round(c.a - st.a); ny = it.y + Math.round(c.b - st.b); ok = !blocked(items, cfg.N, it.item, nx, ny, it.rot, it.id, cfg.mask); const [x, y] = isoP(nx, ny); g.setAttribute("transform", `translate(${x} ${y})`); }
        if (nx !== it.x || ny !== it.y) moved = true;
        g.classList.toggle("bad", !ok);
      };
      g.onpointerup = async () => {
        g.onpointermove = null;
        if (!moved) { sel = sel === it.id ? null : it.id; return draw(); }
        if (!ok) { toast("Doesn't fit there"); return draw(); }
        it.x = nx; it.y = ny; sel = it.id; draw(); await cfg.save(it, { x: nx, y: ny });
      };
    });
    svg.querySelectorAll("[data-feature]").forEach(g => { const go = () => cfg.feature && cfg.feature(g.dataset.feature); g.onclick = go; g.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } }; });
    const me = svg.querySelector(".ipet.me"); if (me) me.onclick = () => emote(svg, ["¡Hola!", "♥", "Hi!", "✨"][Math.floor(Math.random() * 4)], true);
  }
  function emote(svg, txt, hop) {
    const me = svg.querySelector(".ipet.me"); if (!me) return; const e = me.querySelector(".emote"); e.textContent = txt;
    if (hop) { const b = me.querySelector(".bob"); b.classList.remove("hop"); void b.getBBox(); b.classList.add("hop"); }
  }
  function step() {
    const svg = el.querySelector("svg"); if (!svg || !el.isConnected) return clearInterval(timer);
    if (cfg.editable || document.hidden || !petPos) return;
    const me = svg.querySelector(".ipet.me"); if (!me) return;
    let tgt = null, z = 0, mood = "";
    const acts = items.filter(i => actionOf(i.item));
    if (acts.length && Math.random() < .3) {
      const it = acts[Math.floor(Math.random() * acts.length)], act = actionOf(it.item), [w, d] = foot(it.item, it.rot);
      if (act === "nap" || act === "sit") { tgt = [it.x + (w - 1) / 2, it.y + (d - 1) / 2]; z = it.item === "bed" ? 22 : it.item === "sofa" ? 18 : 14; mood = act === "nap" ? "z z z" : "♥"; }
      else { const near = [[it.x + w, it.y], [it.x, it.y + d], [it.x - 1, it.y], [it.x, it.y - 1]].find(([a, b]) => spots.some(s => s[0] === a && s[1] === b)); if (near) { tgt = near; mood = { dance: "♪", work: "💻", watch: "★" }[act] || ""; } }
    }
    if (!tgt) { const near = spots.filter(([a, b]) => Math.abs(a - petPos[0]) + Math.abs(b - petPos[1]) <= 2 && !(a === petPos[0] && b === petPos[1])); if (!near.length) return; tgt = near[Math.floor(Math.random() * near.length)]; }
    const [ox] = isoP(petPos[0] + .5, petPos[1] + .5), [x, y] = isoP(tgt[0] + .5, tgt[1] + .5, z);
    flip = x < ox; petPos = tgt.slice(); petZ = z; if (cfg.onPet) cfg.onPet(petPos); else S.petPos = petPos;
    me.querySelector(".face").style.transform = flip ? "scale(-1,1)" : "";
    me.querySelector(".emote").textContent = "";
    me.style.transform = `translate(${x}px,${y}px)`;
    setTimeout(() => {
      if (!me.isConnected) return; const k = petPos[0] + petPos[1] + 1.6 + (z ? 1 : 0); me.dataset.k = k;
      const layer = me.parentNode, next = [...layer.children].find(n => n !== me && +n.dataset.k > k);
      layer.insertBefore(me, next || null); me.querySelector(".emote").textContent = mood;
    }, 1250);
  }
  draw();
  const timer = cfg.petKind && !reduce ? setInterval(step, 3600) : null;
  return { redraw: draw };
}

function renderInside() {
  const p = S.profile, N = roomSize(p.level), inside = S.house.filter(i => i.spot === "in"), next = p.level < 4 ? 4 : p.level < 7 ? 7 : 0;
  $("#view").innerHTML = `<section>
    <div class="lh2"><button class="link back" id="goOut">‹ Back outside</button><span class="small">${N}×${N} room${next ? ` · bigger at level ${next}` : ""}</span></div>
    <h2>Inside ${esc(p.animal_name)}'s casita</h2>
    <div class="isoroom" id="inRoom"></div>
    <div class="row2"><button class="btn" id="furn">🛋️ Decorate${freeLeft() ? ` · ${freeLeft()} free` : ""}</button><button class="btn ghost" id="editI">${S.edit ? "✓ Done" : "✋ Move things"}</button></div>
    <p class="small" id="inHint">${S.edit ? "Drag a piece to move it. Tap one to turn it or put it away." : `Tap ${esc(p.animal_name)} to say hi. Add a bed, sofa or record player and watch what happens.`}</p>
  </section>`;
  $("#goOut").onclick = () => { S.inside = false; S.edit = false; renderShell(); };
  $("#furn").onclick = () => openShop("in");
  $("#editI").onclick = () => { S.edit = !S.edit; renderShell(); };
  mountIsoRoom($("#inRoom"), { N, wall: curWall(p), floor: curFloor(p), items: inside, petKind: p.animal, petPos: S.petPos, editable: S.edit, label: `Inside ${p.animal_name}'s casita`,
    save: async (it, patch) => { Object.assign(it, patch); await sb.from("house_items").update(patch).eq("id", it.id); },
    remove: it => putAwaySheet(it.id), tap: it => toast(it.gift_id ? `${itemName(it.item)}, from ${giftFrom(it)} 💛` : itemName(it.item)) });
  const stored = inside.filter(i => i.stored).length;
  if (stored) $("#inHint").textContent += ` ${stored} piece${stored > 1 ? "s are" : " is"} in storage until your room grows.`;
}
function putAwaySheet(id) {
  const it = S.house.find(i => i.id === id);
  if (it.gift_id) return sheet(`<h3>${esc(itemName(it.item))}</h3><p>A gift from ${esc(giftFrom(it))} 💛 Put it away? It'll wait for you under Decorate.</p><div class="row2"><button class="btn ghost" data-close>Keep it out</button><button class="btn" id="boxIt">Put away</button></div>`, s => {
    s.querySelector("#boxIt").onclick = async () => { const { error } = await sb.from("house_items").update({ spot: "box" }).eq("id", id); if (error) return toast("Couldn't put it away. Try again."); it.spot = "box"; closeSheet(); renderShell(); };
  });
  sheet(`<h3>${esc(itemName(it.item))}</h3><p>${it.cost ? `Put it away? You'll get your ${it.cost} soles back.` : "Put it away? You'll get your free pick back."}</p><div class="row2"><button class="btn ghost" data-close>Keep it</button><button class="btn" id="putAway">Put away</button></div>`, s => {
    s.querySelector("#putAway").onclick = async () => { await sb.from("house_items").delete().eq("id", id); S.house = S.house.filter(i => i.id !== id); closeSheet(); renderShell(); };
  });
}

// ---------- decorate catalog (planet add-ons, furniture, wallpaper, floors) ----------
const thumb = (id, where) => where === "in" ? itemThumb(id) : ADDONS.some(a => a[0] === id) ? `<svg viewBox="${isSky(id) ? "-90 -100 180 200" : "-55 -90 110 100"}" aria-hidden="true">${addonSVG(id)}</svg>` : `<span class="emo">${id}</span>`;
const skinThumb = (kind, id) => `<div class="skin">${isoRoomSVG({ N: 2, wall: kind === "w" ? id : curWall(S.profile), floor: kind === "f" ? id : curFloor(S.profile), items: [], t: "day" })}</div>`;
function openShop(where, cbSpot) {
  const cb = typeof where === "function" ? where : null, spot = cb ? (cbSpot || "in") : where;
  const season = activeSeason(), b = balance(), free = cb ? 0 : freeLeft();
  const main = spot === "in" ? FURN3.map(f => [f[0], f[1], f[2]]) : ADDONS.map(a => [a[0], a[1], a[2]]);
  const boxed = !cb && spot === "in" ? S.house.filter(i => i.spot === "box") : [];
  const tabs = [...(boxed.length ? [["box", `💝 From buddies (${boxed.length})`]] : []), ...(free ? [["free", `🎁 Free (${free})`]] : []), ...(season ? [["limited", `${season.emoji} Limited`]] : []), ["main", spot === "in" ? "🛋️ Furniture" : "🏕️ Planet add-ons"],
    ...(spot === "in" && !cb ? [["walls", "🖼️ Walls"], ["floors", "🟫 Floors"]] : []), ["little", "✨ Little things"]];
  let cur = tabs[0][0];
  const items = k => k === "free" ? main.map(([id, n]) => [id, n, 0]) : k === "limited" ? season.items.map(i => [i[0], i[1], i[2]]) : k === "main" ? main : DECOR.map(d => [d[0], d[1], d[2]]);
  const placed = S.house.filter(i => (i.spot || "out") === spot);
  const skins = kind => { const list = kind === "w" ? WALLPAPERS : FLOORS, using = kind === "w" ? curWall(S.profile) : curFloor(S.profile);
    return `<div class="carousel">${list.map(([id, n, cost, lv]) => { const own = ownsSkin(kind, id), use = using === id;
      return `<button class="item" data-skin="${kind}:${id}" ${!own && (lv || cost > b) ? "disabled" : ""} aria-label="${esc(n)}${use ? ", in use" : ""}">${skinThumb(kind, id)}<small>${esc(n)}</small><b>${use ? "✓ In use" : own ? "Use" : lv ? `Level ${lv}` : `🪙 ${cost}`}</b></button>`; }).join("")}</div>`; };
  const draw = s => {
    s.querySelector(".shopbody").innerHTML = cur === "box" ? `<div class="carousel">${boxed.map(i => `<button class="item" data-unbox="${i.id}" aria-label="${esc(itemName(i.item))} from ${esc(giftFrom(i))}">${thumb(i.item, "in")}<small>${esc(itemName(i.item))}</small><b>${esc(giftFrom(i))}</b></button>`).join("")}</div><p class="small">Gifts are free to put out any time.</p>` : cur === "walls" ? skins("w") + `<p class="small">New walls unlock free at levels 3 and 4. Bought ones are yours to swap any time.</p>` : cur === "floors" ? skins("f") + `<p class="small">Stone unlocks free at level 2, wood planks at level 7.</p>` :
      `<div class="carousel">${items(cur).map(([id, n, price]) => `<button class="item" data-buy="${esc(id)}" data-cost="${price}" ${price > b ? "disabled" : ""} aria-label="${esc(n)}, ${price ? price + " soles" : "free"}">${thumb(id, spot)}<small>${esc(n)}</small><b>${price ? "🪙 " + price : "Free"}</b></button>`).join("")}</div>
      ${cur === "limited" ? `<p class="small">${esc(season.name)} items are only here for ${season.daysLeft} more day${season.daysLeft > 1 ? "s" : ""}. Yours to keep after.</p>` : cur === "free" ? `<p class="small">You get a free pick for moving in, every goal you finish and every level you reach.</p>` : ""}`;
    s.querySelectorAll("[data-shop]").forEach(x => { x.classList.toggle("on", x.dataset.shop === cur); x.setAttribute("aria-selected", x.dataset.shop === cur); });
    s.querySelectorAll("[data-unbox]").forEach(x => x.onclick = () => { closeSheet(); unbox(x.dataset.unbox); });
    s.querySelectorAll("[data-buy]").forEach(x => x.onclick = () => { closeSheet(); cb ? cb(x.dataset.buy, +x.dataset.cost) : place(x.dataset.buy, +x.dataset.cost, spot); });
    s.querySelectorAll("[data-skin]").forEach(x => x.onclick = () => useSkin(x.dataset.skin, s, draw));
  };
  sheet(`<h3>${cb ? (spot === "out" ? "Decorate the town square" : "Furnish the treehouse") : spot === "in" ? "Decorate your casita" : "Decorate your planet"}</h3><p class="small">🪙 <span class="shopbal">${b}</span> soles${free ? ` · 🎁 ${free} free pick${free > 1 ? "s" : ""}` : ""}</p>
    <div class="chips scroll" role="tablist">${tabs.map(([k, n]) => `<button class="chip" role="tab" data-shop="${k}">${n}</button>`).join("")}</div><div class="shopbody"></div>
    ${!cb && placed.length && spot === "out" ? `<h3>On your planet</h3><div class="placed">${placed.map(i => `<button class="item sm2" data-away="${i.id}" aria-label="Put away ${esc(itemName(i.item))}">${thumb(i.item, "out")}<small>Put away</small></button>`).join("")}</div>` : ""}`, s => {
    s.querySelectorAll("[data-shop]").forEach(x => x.onclick = () => { cur = x.dataset.shop; draw(s); });
    s.querySelectorAll("[data-away]").forEach(x => x.onclick = () => putAwaySheet(x.dataset.away));
    draw(s);
  });
}
async function useSkin(key, s, draw) {
  const [kind, id] = key.split(":"), list = kind === "w" ? WALLPAPERS : FLOORS, x = skinOf(list, id); if (!x) return;
  if (!ownsSkin(kind, id)) {
    if (x[2] > balance()) return toast("Not enough soles yet");
    const { data, error } = await sb.from("house_items").insert({ user_id: S.user.id, item: key, cost: x[2], spot: "own", x: 0, y: 0 }).select().single();
    if (error) return toast("Couldn't buy it. Try again."); S.house.push(data); celebrate(`${x[1]} is yours! 🎨`);
  }
  const col = kind === "w" ? "wallpaper" : "flooring"; S.profile[col] = id;
  await sb.from("profiles").update({ [col]: id }).eq("id", S.user.id);
  const bal = s.querySelector(".shopbal"); if (bal) bal.textContent = balance();
  draw(s); refreshTop(); if (S.inside) renderInside();
}
async function place(id, cost, spot) {
  let pos = { x: 50, y: 50, rot: 0 };
  if (spot === "in") { const N = roomSize(S.profile.level), placed = fitGrid(S.house.filter(i => i.spot === "in").map(i => ({ ...i })), N); pos = freeSpot(placed, N, id); if (!pos) return toast("Your casita is full! Put something away, or level up for a bigger room."); }
  const { data, error } = await sb.from("house_items").insert({ user_id: S.user.id, item: id, cost, spot, ...pos }).select().single();
  if (error) return toast("Couldn't place it. Try again.");
  S.house.push(data); if (spot === "in") { S.inside = true; S.edit = true; } renderShell();
  toast(spot === "in" ? `${itemName(id)} moved in! Drag it where you like.` : `${itemName(id)} is on your planet 🪐`);
}
// ---------- quests ----------
const ring = (pct, color) => `<svg class="ring" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" fill="none" stroke="rgba(0,0,0,.08)" stroke-width="4"/><circle cx="18" cy="18" r="15" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-dasharray="${(pct * 94.2 / 100).toFixed(1)} 94.2" transform="rotate(-90 18 18)"/></svg>`;
function catsList() {
  const cats = [...S.cats].sort((a, b) => a.sort - b.sort);
  if (S.goals.some(g => !g.category_id)) cats.push({ id: "", name: "Other", emoji: "⭐", color: "#999" });
  return cats;
}
function renderQuests() {
  const cats = catsList();
  if (S.qcat === null) {
    $("#view").innerHTML = `<section class="pad"><h2>Quests</h2><p class="sub">Tap an area to see its goals.</p><div class="qgrid">${cats.map(c => {
      const gs = S.goals.filter(g => (g.category_id || "") === c.id), st = S.steps.filter(s => gs.some(g => g.id === s.goal_id)), d = st.filter(s => s.done).length;
      const pct = st.length ? Math.round(d / st.length * 100) : 0, nx = st.find(s => !s.done);
      return `<button class="qc" style="--c:${esc(c.color)}" data-qc="${c.id}"><div class="qtop"><span class="qi">${esc(c.emoji)}</span><span class="pot">${potSVG(c.color, stageFor(d, st.length))}</span></div><b>${esc(c.name)}${gs.some(g => g.focus && !g.done) ? " ⭐" : ""}</b><small>${gs.length} goal${gs.length === 1 ? "" : "s"} · ${d}/${st.length} steps</small>${nx ? `<span class="qn">Next: ${esc(nx.text)}</span>` : ""}</button>`;
    }).join("")}<button class="qc add" id="addCat"><span class="qi">＋</span><b>New area</b></button></div>
    <p class="small">🔒 Your goals are private. Buddies only see when you finish one.</p></section>`;
    app.querySelectorAll("[data-qc]").forEach(b => b.onclick = () => { S.qcat = b.dataset.qc; renderShell(); });
    $("#addCat").onclick = addCatSheet;
    return;
  }
  const c = cats.find(x => x.id === S.qcat) || cats[0]; if (!c) { S.qcat = null; return renderQuests(); }
  const gs = S.goals.filter(g => (g.category_id || "") === c.id);
  $("#view").innerHTML = `<section class="pad"><button class="link back" id="qback">‹ All quests</button>
    <div class="chips scroll">${cats.map(x => `<button class="chip ${x.id === c.id ? "on" : ""}" data-qtab="${x.id}">${esc(x.emoji)} ${esc(x.name)}</button>`).join("")}</div>
    <div class="cat" style="--c:${esc(c.color)}"><div class="cath"><span>${esc(c.emoji)} ${esc(c.name)}</span><button class="link" data-addgoal="${c.id}">＋ Goal</button></div>
    ${gs.length ? gs.map(goalBlock).join("") : `<p class="small">No goals here yet.</p>`}</div></section>`;
  $("#qback").onclick = () => { S.qcat = null; renderShell(); };
  app.querySelectorAll("[data-qtab]").forEach(b => b.onclick = () => { S.qcat = b.dataset.qtab; renderShell(); });
  bindGoalBlocks();
}
function goalBlock(g) {
  const st = S.steps.filter(s => s.goal_id === g.id), d = st.filter(s => s.done).length;
  return `<div class="goal ${g.done ? "done" : ""}"><div class="gh"><button class="star" data-star="${g.id}" aria-pressed="${!!g.focus}" aria-label="${g.focus ? "Remove from" : "Add to"} focus goals">${g.focus ? "⭐" : "☆"}</button><b>${g.private ? "🔒 " : ""}${esc(g.title)}</b><button class="link" data-editgoal="${g.id}" aria-label="Edit ${esc(g.title)}">Edit</button></div>
    ${g.why ? `<p class="why">${esc(g.why)}</p>` : ""}<div class="bar sm"><i style="width:${st.length ? d / st.length * 100 : 0}%"></i></div>
    ${g.done ? `<p class="small">✅ Goal complete · free decoration earned 🎁${g.per_week ? ` <button class="link" data-reopen="${g.id}">Reopen</button>` : ""}</p>` : g.per_week ? rhythmRow(g, true) : ""}
    ${st.map(stepRow).join("")}
    <form class="addstep" data-addstep="${g.id}"><input maxlength="100" placeholder="Add a step…" aria-label="New step for ${esc(g.title)}"><select aria-label="Step size"><option value="1">Small +10</option><option value="2" selected>Medium +20</option><option value="3">Big +30</option></select><button class="btn sm" aria-label="Add step">＋</button></form>${g.per_week && !g.done ? `<button class="link" data-reached="${g.id}">🏁 I reached this goal</button>` : ""}</div>`;
}
function bindGoalBlocks() {
  bindSteps(); bindRhythm();
  app.querySelectorAll("[data-reached],[data-reopen]").forEach(b => b.onclick = () => { b.disabled = true; finishGoal(S.goals.find(x => x.id === (b.dataset.reached || b.dataset.reopen)), !!b.dataset.reached); });
  app.querySelectorAll("[data-star]").forEach(b => b.onclick = async () => {
    const g = S.goals.find(x => x.id === b.dataset.star), on = !g.focus;
    if (on && S.goals.filter(x => x.focus && !x.done).length >= 3) return toast("You can focus on 3 goals at a time. Un-star one first.");
    g.focus = on; await sb.from("goals").update({ focus: on }).eq("id", g.id); renderShell();
  });
  app.querySelectorAll("[data-addstep]").forEach(f => f.onsubmit = async e => {
    e.preventDefault(); const t = f.querySelector("input").value.trim(); if (!t) return;
    const gid = f.dataset.addstep, size = +f.querySelector("select").value;
    const { data } = await sb.from("steps").insert({ goal_id: gid, user_id: S.user.id, text: t, size, sort: S.steps.filter(x => x.goal_id === gid).length }).select().single();
    if (data) { S.steps.push(data); const g = S.goals.find(x => x.id === gid); if (g.done && !g.per_week) { g.done = false; await sb.from("goals").update({ done: false, done_at: null }).eq("id", gid); await syncLevel(); } renderShell(); const i = document.querySelector(`[data-addstep="${gid}"] input`); if (i) i.focus(); }
  });
  app.querySelectorAll("[data-addgoal]").forEach(b => b.onclick = () => newGoalSheet(b.dataset.addgoal || null));
  app.querySelectorAll("[data-editgoal]").forEach(b => b.onclick = () => editGoal(b.dataset.editgoal));
}
function addCatSheet() {
  sheet(`<h3>New area</h3><form id="cf"><input id="cn" maxlength="24" placeholder="e.g. Music" required><input id="ce" maxlength="4" placeholder="Emoji (optional)"><button class="btn wide">Add</button></form>`, s => {
    s.querySelector("#cf").onsubmit = async e => {
      e.preventDefault();
      const cols = ["#FF7A59", "#5B8DEF", "#8C5BFF", "#FFB400", "#FF4FA3", "#2FBF71", "#29B6D3"];
      const { data } = await sb.from("categories").insert({ user_id: S.user.id, name: s.querySelector("#cn").value.trim(), emoji: s.querySelector("#ce").value.trim() || "⭐", color: cols[S.cats.length % cols.length], sort: S.cats.length }).select().single();
      if (data) S.cats.push(data); closeSheet(); renderShell();
    };
  });
}

// ---------- week ----------
const MOODS = ["😞", "😐", "🙂", "😄", "🤩"];
function renderWeek() {
  const wk = weekKey(), mine = S.weeks.find(w => w.week === wk), streak = weekStreak();
  const wins = [
    ...S.steps.filter(s => s.done && s.done_at).map(s => ({ t: s.done_at, ic: "✅", text: s.text })),
    ...S.goals.filter(g => g.done && g.done_at).map(g => ({ t: g.done_at, ic: "🎉", text: `Finished: ${g.title}` })),
    ...S.weeks.map(w => ({ t: w.created_at, ic: "📅", text: `Weekly check-in ${w.mood || ""}` })),
  ].sort((a, b) => new Date(b.t) - new Date(a.t)).slice(0, 30);
  $("#view").innerHTML = `<section class="pad"><h2>This week</h2>
    <div class="card streak"><span class="big2">🔥 ${streak}</span><div><b>week streak</b><small>${mine ? "Checked in this week. See you next Sunday!" : `Check in this week for +${WEEK_PTS} soles`}</small></div></div>
    <form class="card" id="wkF"><h3 style="margin-top:0">${mine ? "Your check-in" : "Weekly check-in"}</h3>
      <p class="lbl">How was your week?</p><div class="moods" role="radiogroup" aria-label="Mood">${MOODS.map(m => `<button type="button" class="moodb ${mine?.mood === m ? "on" : ""}" data-mood="${m}" role="radio" aria-checked="${mine?.mood === m}">${m}</button>`).join("")}</div>
      <label class="lbl" for="wh">Highlight</label><input id="wh" maxlength="140" value="${esc(mine?.highlight || "")}" placeholder="Best thing that happened">
      <label class="lbl" for="wd">What was hard</label><input id="wd" maxlength="140" value="${esc(mine?.hard || "")}" placeholder="It's okay, just name it">
      <label class="lbl" for="wn">Top 3 for next week</label><textarea id="wn" rows="3" maxlength="300" placeholder="1. \n2. \n3. ">${esc(mine?.next || "")}</textarea>
      ${S.rooms.length ? `<label class="check sm"><input type="checkbox" id="pinP"> 📌 Pin my top 3 to the pact board in ${S.rooms.map(r => esc(r.name)).join(", ")}</label>` : ""}
      <button class="btn wide">${mine ? "Update" : `Save check-in +${WEEK_PTS}`}</button></form>
    <h3>Wins wall 🏆</h3>${wins.length ? `<div class="card list">${wins.map(w => `<div class="win"><span>${w.ic}</span><p>${esc(w.text)}<small>${ago(w.t)}</small></p></div>`).join("")}</div>` : `<p class="small">Every step you tick lands here.</p>`}
  </section>`;
  let mood = mine?.mood || "";
  app.querySelectorAll("[data-mood]").forEach(b => b.onclick = () => { mood = b.dataset.mood; app.querySelectorAll("[data-mood]").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-checked", x === b); }); });
  $("#wkF").onsubmit = async e => {
    e.preventDefault(); if (!mood) return toast("Pick a mood first");
    const row = { user_id: S.user.id, week: wk, mood, highlight: $("#wh").value.trim(), hard: $("#wd").value.trim(), next: $("#wn").value.trim() };
    const { error } = await sb.from("weeks").upsert(row);
    if (error) return toast("Couldn't save. Try again.");
    const pin = $("#pinP")?.checked;
    if (pin && row.next) await Promise.all(S.rooms.map(r => sb.from("pacts").upsert({ room_id: r.id, user_id: S.user.id, week: wk, text: row.next }, { onConflict: "room_id,user_id,week" })));
    if (!mine) { S.weeks.unshift({ ...row, created_at: new Date().toISOString() }); log("week", `did their weekly check-in ${mood}`); S.rooms.forEach(r => log("week", `checked in at the fire pit 🔥`, r.id)); celebrate(`Check-in saved! +${WEEK_PTS} 🔥`); await syncLevel(); }
    else { Object.assign(mine, row); toast("Updated"); }
    renderShell();
  };
}

const decoName = e => (DECOR.find(d => d[0] === e) || [e, "Decoration"])[1];

function makeDraggable(sceneEl, onMove, onTap) {
  sceneEl.querySelectorAll(".deco").forEach(el => {
    el.onpointerdown = ev => {
      const r = sceneEl.getBoundingClientRect(); let moved = false; const sx = ev.clientX, sy = ev.clientY;
      if (!el.classList.contains("drag")) { el.onclick = () => onTap(el.dataset.id); return; }
      el.setPointerCapture(ev.pointerId);
      el.onpointermove = e => {
        if (Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 6) moved = true;
        if (!moved) return;
        el.style.left = Math.max(2, Math.min(96, (e.clientX - r.left) / r.width * 100)) + "%";
        el.style.top = Math.max(4, Math.min(92, (e.clientY - r.top) / r.height * 100)) + "%";
      };
      el.onpointerup = () => {
        el.onpointermove = null;
        if (moved) onMove(el.dataset.id, parseFloat(el.style.left), parseFloat(el.style.top)); else onTap(el.dataset.id);
      };
    };
  });
}

function stepRow(s, bare) {
  const g = S.goals.find(x => x.id === s.goal_id);
  return `<label class="step ${s.done ? "done" : ""}"><input type="checkbox" data-step="${s.id}" ${s.done ? "checked" : ""}><span>${esc(s.text)}${g && !bare && S.tab === "home" ? `<small>${esc(g.title)}</small>` : ""}</span><em>+${STEP_PTS[s.size]}</em></label>`;
}
function bindSteps() {
  app.querySelectorAll("[data-step]").forEach(cb => cb.onchange = () => toggleStep(cb.dataset.step, cb.checked));
}
async function toggleStep(id, done) {
  const s = S.steps.find(x => x.id === id); s.done = done; s.done_at = done ? new Date().toISOString() : null;
  await sb.from("steps").update({ done, done_at: s.done_at }).eq("id", id);
  const g = S.goals.find(x => x.id === s.goal_id), all = S.steps.filter(x => x.goal_id === g.id);
  // a goal with a weekly rhythm is finished when you say so, not when the first few steps run out
  const complete = g.per_week ? g.done : !!all.length && all.every(x => x.done);
  if (complete !== g.done) {
    g.done = complete; g.done_at = complete ? new Date().toISOString() : null;
    await sb.from("goals").update({ done: g.done, done_at: g.done_at }).eq("id", g.id);
    if (complete) { celebrate(`Goal complete: ${g.title} 🎉 +${GOAL_BONUS} and a free decoration 🎁`); log("goal", g.private ? "finished a private goal" : `finished a goal: ${g.title}`); }
  } else if (done) toast(`+${STEP_PTS[s.size]} soles ✨`);
  await syncLevel(); renderShell();
}

function editGoal(id, catId) {
  const g = id ? S.goals.find(x => x.id === id) : { title: "", why: "", private: false, category_id: catId };
  sheet(`<h3>${id ? "Edit goal" : "New goal"}</h3><form id="gf">
    <label class="lbl" for="gt">Goal</label><input id="gt" maxlength="80" required value="${esc(g.title)}">
    <label class="lbl" for="gw">Why it matters (optional)</label><input id="gw" maxlength="120" value="${esc(g.why)}">
    <label class="lbl" for="gc">Area</label><select id="gc">${S.cats.map(c => `<option value="${c.id}" ${c.id === g.category_id ? "selected" : ""}>${esc(c.emoji)} ${esc(c.name)}</option>`).join("")}</select>
    <label class="lbl" for="gr">Weekly rhythm</label><select id="gr"><option value="">No rhythm</option>${[1, 2, 3, 4, 5, 6, 7].map(n => `<option value="${n}" ${n === g.per_week ? "selected" : ""}>${every(n)}</option>`).join("")}</select>
    <label class="check"><input type="checkbox" id="gp" ${g.private ? "checked" : ""}> 🔒 Keep it private (buddies just see "a private goal")</label>
    <button class="btn wide">Save</button>${id ? `<button type="button" class="link danger" id="gdel">Delete this goal</button>` : ""}</form>`, s => {
    s.querySelector("#gf").onsubmit = async e => {
      e.preventDefault();
      const row = { title: s.querySelector("#gt").value.trim(), why: s.querySelector("#gw").value.trim(), category_id: s.querySelector("#gc").value || null, private: s.querySelector("#gp").checked, per_week: +s.querySelector("#gr").value || null };
      if (id) { await sb.from("goals").update(row).eq("id", id); Object.assign(g, row); }
      else { const { data } = await sb.from("goals").insert({ ...row, user_id: S.user.id, sort: S.goals.length }).select().single(); if (data) S.goals.push(data); }
      closeSheet(); renderShell();
    };
    const del = s.querySelector("#gdel"); if (del) del.onclick = async () => {
      if (!confirm("Delete this goal and its steps? This can't be undone.")) return;
      await sb.from("goals").delete().eq("id", id); S.goals = S.goals.filter(x => x.id !== id); S.steps = S.steps.filter(x => x.goal_id !== id); S.practice = S.practice.filter(x => x.goal_id !== id);
      await syncLevel(); closeSheet(); renderShell();
    };
  });
}

// ---------- buddies: cards, cheers, nudges, kudos ----------
const KUDOS = ["👏", "🔥", "💛", "🦙"];
const CHEERS = ["You've got this! 💪", "So proud of you 💛", "Look at you go! 🔥", "Your planet is looking amazing 🪐", "¡Vamos! 🦙"];
const NUDGES = ["Hey, one tiny step today? 👀", "Your flowers miss you 🌷", "Let's both tick something off today ✅", "Check-in buddy? 📅"];
const activeLabel = t => { if (!t) return "new here"; const d = (Date.now() - new Date(t)) / 864e5; return d < 1 ? "active today" : d < 2 ? "active yesterday" : `away ${Math.floor(d)} days`; };
const sentToday = (uid, kind) => S.notes.some(n => n.from_user === S.user.id && n.to_user === uid && n.kind === kind && (Date.now() - new Date(n.created_at)) < 864e5);
function buddyCard(f) {
  const away = f.last_active ? (Date.now() - new Date(f.last_active)) / 864e5 : 0;
  return `<div class="bcard"><button class="bhead" data-visit="${f.id}" aria-label="Visit ${esc(f.display_name)}'s planet">${animalSVG(f.animal, { mood: away >= 4 ? "sad" : "happy" })}<div><b>${esc(f.display_name)}</b><small>${esc(f.animal_name)} · ${REGIONS[f.region]?.flag || ""} Lv ${f.level || 1} · <span class="${away >= 3 ? "warn" : "ok"}">${activeLabel(f.last_active)}</span></small></div><span class="go">Visit ›</span></button>
    <div class="bstats"><span>🔥 <b>${f.streak || 0}</b> wk streak</span><span>🎯 <b>${f.goal_pct || 0}%</b> goals</span><span>✅ <b>${f.week_steps || 0}</b> steps this week</span></div>
    <div class="bact"><button class="btn sm" data-gift="${f.id}">🎁 Gift</button><button class="btn ghost sm" data-cheer="${f.id}">💌 Cheer</button><button class="btn ghost sm" data-nudge="${f.id}" ${sentToday(f.id, "nudge") ? "disabled" : ""}>${sentToday(f.id, "nudge") ? "Nudged today" : "👋 Nudge"}</button></div></div>`;
}
function noteRow(n) {
  const mine = n.from_user === S.user.id, other = S.people[mine ? n.to_user : n.from_user] || {};
  return `<div class="note ${!mine && !n.seen ? "new" : ""}">${animalSVG(other.animal || "alpaca")}<p>${mine ? `<small>You → ${esc(other.display_name || "a buddy")}</small>` : `<b>${esc(other.display_name || "A buddy")}</b> ${n.kind === "nudge" ? "nudged you" : "cheered you on"}`}<span>${esc(n.text)}</span><small>${ago(n.created_at)}</small></p>
    ${!mine ? `<button class="link" data-reply="${n.from_user}" aria-label="Cheer ${esc(other.display_name || "them")} back">Reply 💌</button>` : ""}</div>`;
}
function kudosBar(a) {
  const ks = S.kudos.filter(k => k.activity_id === a.id);
  return `<div class="kudos">${KUDOS.map(e => { const n = ks.filter(k => k.emoji === e).length, me = ks.some(k => k.emoji === e && k.from_user === S.user.id);
    return `<button class="kb ${me ? "on" : ""}" data-kudo="${a.id}" data-e="${e}" aria-pressed="${me}" aria-label="${e} kudos${n ? ", " + n : ""}">${e}${n ? `<b>${n}</b>` : ""}</button>`; }).join("")}
    ${ks.length && a.user_id === S.user.id ? `<small>from ${[...new Set(ks.map(k => S.people[k.from_user]?.display_name).filter(Boolean))].map(esc).join(", ")}</small>` : ""}</div>`;
}
function feedRow(a) {
  const p = S.people[a.user_id] || {}, icon = { goal: "🎉", level: "🏡", join: "🌱", room: "🛋️", roomjoin: "🚪", week: "📅" }[a.kind] || "✨";
  return `<div class="feed">${animalSVG(p.animal || "alpaca")}<div><p><b>${esc(a.user_id === S.user.id ? "You" : p.display_name || "A buddy")}</b> ${esc(a.text)} ${icon}<small>${ago(a.created_at)}</small></p>${kudosBar(a)}</div></div>`;
}
const ago = t => { const m = (Date.now() - new Date(t)) / 6e4; return m < 1 ? "just now" : m < 60 ? `${Math.floor(m)}m ago` : m < 1440 ? `${Math.floor(m / 60)}h ago` : `${Math.floor(m / 1440)}d ago`; };

function renderBuddies() {
  const link = location.origin + location.pathname, feed = S.feed.filter(a => !a.room_id).slice(0, 25);
  const inbox = S.notes.filter(n => n.to_user === S.user.id).slice(0, 8), sent = S.notes.filter(n => n.from_user === S.user.id).slice(0, 3);
  const codeCard = `<div class="card code"><p>Your buddy code</p><b class="big">${esc(S.profile.friend_code)}</b><div class="row2"><button class="btn sm" id="shareCode">Share invite</button></div>
    <form class="row" id="addF"><input id="addC" maxlength="8" placeholder="Friend's code" aria-label="Friend's buddy code" style="text-transform:uppercase"><button class="btn sm">Add</button></form>
    ${S.outgoing.length ? `<p class="small">Waiting on: ${S.outgoing.map(f => esc(f.display_name || "a friend")).join(", ")}</p>` : ""}</div>`;
  $("#view").innerHTML = `<section><h2>Buddies</h2><p class="sub">Cheer each other on, nudge when someone goes quiet, and give kudos on wins. Your goal names stay private.</p>
    ${S.incoming.length ? `<div class="card"><h3>Buddy requests</h3>${S.incoming.map(f => `<div class="buddy">${animalSVG(f.animal)}<div><b>${esc(f.display_name)}</b><small>${esc(f.animal_name)} the ${esc(aLabel(f.animal).toLowerCase())}</small></div><button class="btn sm" data-accept="${f.fid}">Accept</button><button class="link" data-remove="${f.fid}">No</button></div>`).join("")}</div>` : ""}
    ${S.friends.length ? S.friends.map(buddyCard).join("") : `<div class="card note"><p>No buddies yet. Share your code with a friend and you'll see each other's planets, streaks and wins 💌</p></div>`}
    <h3 id="inbox">💌 Cheers and nudges</h3>${inbox.length ? `<div class="card list">${inbox.map(noteRow).join("")}</div>` : `<p class="small">Cheers and nudges from buddies land here.</p>`}
    ${sent.length ? `<details class="sent"><summary>Sent recently</summary>${sent.map(noteRow).join("")}</details>` : ""}
    <h3>What everyone's up to</h3>${feed.length ? `<div class="card list">${feed.map(feedRow).join("")}</div>` : `<p class="small">Wins from you and your buddies show up here.</p>`}
    ${codeCard}</section>`;
  // mark inbox as seen
  const fresh = S.notes.filter(n => n.to_user === S.user.id && !n.seen);
  if (fresh.length) { fresh.forEach(n => n.seen = true); sb.from("notes").update({ seen: true }).in("id", fresh.map(n => n.id)).then(() => {}); }
  $("#shareCode").onclick = async () => {
    const text = `Join me on Mi Pachi! ${link}?buddy=${S.profile.friend_code} (my buddy code is ${S.profile.friend_code})`;
    if (navigator.share) { try { await navigator.share({ title: "Mi Pachi", text }); } catch (e) {} }
    else { await navigator.clipboard.writeText(text); toast("Invite copied!"); }
  };
  $("#addF").onsubmit = async e => {
    e.preventDefault(); const code = $("#addC").value.trim().toUpperCase(); if (!code) return;
    const { data, error: e0 } = await sb.rpc("find_by_code", { code }); if (e0) return toast("Couldn't look that up. Check your connection and try again.");
    if (!data || !data.length) return toast("No one has that code. Double check it?");
    const them = data[0];
    if (them.id === S.user.id) return toast("That's your own code 😄");
    if (S.friends.some(f => f.id === them.id)) return toast(`You're already buddies with ${them.display_name}`);
    const back = S.incoming.find(f => f.id === them.id);
    if (back) { const { error } = await sb.from("friendships").update({ status: "accepted" }).eq("id", back.fid); if (error) return toast("Couldn't connect you two. Try again."); }
    else { const { error } = await sb.from("friendships").insert({ requester: S.user.id, addressee: them.id }); if (error) return toast(error.code === "23505" ? "Request already sent 💌" : "Couldn't send it. Try again."); }
    toast(back ? `You and ${them.display_name} are buddies! 💛` : `Request sent to ${them.display_name} 💌`);
    await loadAll(); renderShell();
  };
  app.querySelectorAll("[data-accept]").forEach(b => b.onclick = async () => { b.disabled = true; const { error } = await sb.from("friendships").update({ status: "accepted" }).eq("id", b.dataset.accept); if (error) { b.disabled = false; return toast("Couldn't connect you two. Try again."); } await loadAll(); renderShell(); celebrate("New buddy! 💛"); });
  app.querySelectorAll("[data-remove]").forEach(b => b.onclick = async () => { const { error } = await sb.from("friendships").delete().eq("id", b.dataset.remove); if (error) return toast("That didn't go through. Try again."); await loadAll(); renderShell(); });
  app.querySelectorAll("[data-visit]").forEach(b => b.onclick = () => visit(b.dataset.visit));
  app.querySelectorAll("[data-cheer],[data-reply]").forEach(b => b.onclick = () => noteSheet(b.dataset.cheer || b.dataset.reply, "cheer"));
  app.querySelectorAll("[data-nudge]").forEach(b => b.onclick = () => noteSheet(b.dataset.nudge, "nudge"));
  app.querySelectorAll("[data-gift]").forEach(b => b.onclick = () => giftSheet(b.dataset.gift));
  bindKudos();
}
function bindKudos(root = app) {
  root.querySelectorAll("[data-kudo]").forEach(b => b.onclick = async () => {
    const aid = b.dataset.kudo, e = b.dataset.e, a = S.feed.find(x => x.id === aid) || S.visitFeed?.find(x => x.id === aid);
    if (!a) return;
    const mine = S.kudos.find(k => k.activity_id === aid && k.emoji === e && k.from_user === S.user.id);
    if (mine) { const { error } = await sb.from("kudos").delete().eq("id", mine.id); if (error) return; S.kudos = S.kudos.filter(k => k !== mine); }
    else {
      const { data, error } = await sb.from("kudos").insert({ activity_id: aid, from_user: S.user.id, to_user: a.user_id, emoji: e }).select().single();
      if (error) return toast("Couldn't send kudos. Try again.");
      S.kudos.push(data); if (a.user_id !== S.user.id) bubble(e, b.getBoundingClientRect().left + 20, b.getBoundingClientRect().top);
    }
    b.closest(".kudos").outerHTML = kudosBar(a); bindKudos(root);
  });
}
function noteSheet(uid, kind, text0 = "") {
  const f = S.friends.find(x => x.id === uid); if (!f) return toast("You're not buddies anymore");
  const opts = kind === "nudge" ? NUDGES : CHEERS;
  sheet(`<h3>${kind === "nudge" ? "👋 Nudge" : "💌 Cheer on"} ${esc(f.display_name)}</h3><p class="small">${kind === "nudge" ? "A friendly poke. One nudge per buddy per day." : "Pick one or write your own."}</p>
    <div class="opts">${opts.map(t => `<button class="chip" data-t="${esc(t)}">${esc(t)}</button>`).join("")}</div>
    <form id="nf"><label class="lbl" for="nt">Your message</label><textarea id="nt" rows="2" maxlength="200" placeholder="Write something nice…">${esc(text0)}</textarea><button class="btn wide">Send to ${esc(f.display_name)}</button></form>`, s => {
    s.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { s.querySelector("#nt").value = b.dataset.t; s.querySelector("#nt").focus(); });
    s.querySelector("#nf").onsubmit = async e => {
      e.preventDefault(); const text = s.querySelector("#nt").value.trim(); if (!text) return toast("Write or pick a message first");
      const { data, error } = await sb.from("notes").insert({ from_user: S.user.id, to_user: uid, kind, text }).select().single();
      if (error) return toast("Couldn't send it. Try again.");
      S.notes.unshift(data); closeSheet(); celebrate(kind === "nudge" ? `Nudged ${f.display_name} 👋` : `Cheer sent to ${f.display_name} 💌`); renderShell();
    };
  });
}
async function visit(uid) {
  const f = S.friends.find(x => x.id === uid); if (!f) return;
  const [{ data: items }, { data: acts }] = await Promise.all([
    sb.from("house_items").select("*").eq("user_id", uid).order("created_at"),
    sb.from("activity").select("*").eq("user_id", uid).is("room_id", null).order("created_at", { ascending: false }).limit(6),
  ]);
  S.visitFeed = acts || [];
  const ks = S.visitFeed.length ? (await sb.from("kudos").select("*").in("activity_id", S.visitFeed.map(a => a.id))).data || [] : [];
  ks.forEach(k => { if (!S.kudos.some(x => x.id === k.id)) S.kudos.push(k); });
  const away = f.last_active ? (Date.now() - new Date(f.last_active)) / 864e5 : 0, r = REGIONS[f.region] || {};
  const pots = ["#E6007E", "#00A6A6", "#E0A200", "#EF5A2A"].map((c, i) => ({ c, stage: Math.max(0, Math.min(5, Math.round((f.goal_pct || 0) / 20) + (i % 2 ? 1 : 0))) }));
  let inside = false;
  const draw = s => {
    s.querySelector(".vscene").innerHTML = inside
      ? `<div class="isoroom" id="visitRoom"></div>`
      : `<div class="scene sm" style="background:${skyCSS(tod(f.vibe))}">${planetSVG({ level: f.level || 1, pct: (f.goal_pct || 0) / 100, cats: pots, animal: f.animal, svgOf: animalSVG, items: (items || []).filter(i => !i.spot || i.spot === "out").map(i => i.item), t: tod(f.vibe), care: away >= 14 ? 2 : away >= 7 ? 1 : 0, peru: f.region === "andes", flag: r.flag || "", caption: `${f.display_name}'s planet · level ${f.level || 1}`, label: `${f.display_name}'s planet` })}</div>`;
    s.querySelector("#peek").textContent = inside ? "🪐 Back outside" : "🏠 Peek inside";
    const vr = s.querySelector("#visitRoom"); if (vr) mountIsoRoom(vr, { N: roomSize(f.level || 1), wall: f.wallpaper || bestFree(WALLPAPERS, f.level || 1)[0], floor: f.flooring || bestFree(FLOORS, f.level || 1)[0], items: (items || []).filter(i => i.spot === "in").map(i => ({ ...i })), petKind: f.animal, editable: false, label: `Inside ${f.display_name}'s casita`, tap: it => toast(`${itemName(it.item)} 💛`) });
  };
  sheet(`<h3>${esc(f.display_name)}'s place</h3><p class="small">${esc(f.animal_name)} the ${esc(aLabel(f.animal).toLowerCase())} · ${r.flag || ""} ${esc(r.name || "")} · ${activeLabel(f.last_active)}</p>
    <div class="vscene"></div>
    <div class="bstats"><span>🔥 <b>${f.streak || 0}</b> wk streak</span><span>🎯 <b>${f.goal_pct || 0}%</b> goals</span><span>✅ <b>${f.week_steps || 0}</b> this week</span></div>
    <div class="row2"><button class="btn ghost sm" id="peek">🏠 Peek inside</button><button class="btn sm" id="vgift">🎁 Gift</button><button class="btn ghost sm" id="vcheer">💌 Cheer</button><button class="btn ghost sm" id="vnudge" ${sentToday(uid, "nudge") ? "disabled" : ""}>👋 Nudge</button></div>
    <h3>Recent wins</h3>${S.visitFeed.length ? S.visitFeed.map(feedRow).join("") : `<p class="small">No wins posted yet. A cheer might help 💛</p>`}
    <button class="link danger" id="unfriend">Remove buddy</button>`, s => {
    draw(s);
    s.querySelector("#peek").onclick = () => { inside = !inside; draw(s); };
    s.querySelector("#vgift").onclick = () => giftSheet(uid);
    s.querySelector("#vcheer").onclick = () => noteSheet(uid, "cheer");
    s.querySelector("#vnudge").onclick = () => noteSheet(uid, "nudge");
    bindKudos(s);
    s.querySelector("#unfriend").onclick = async () => { if (!confirm(`Remove ${f.display_name} as a buddy?`)) return; const { error } = await sb.from("friendships").delete().eq("id", f.fid); if (error) return toast("That didn't go through. Try again."); closeSheet(); await loadAll(); renderShell(); };
  }, true);
}

// live updates: cheers, nudges and kudos arrive while the app is open
function subscribeLive() {
  if (S.live) return;
  S.live = sb.channel("me-" + S.user.id)
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "notes", filter: `to_user=eq.${S.user.id}` }, p => {
      if (S.notes.some(n => n.id === p.new.id)) return; S.notes.unshift(p.new);
      const who = S.people[p.new.from_user]?.display_name || "A buddy";
      toast(p.new.kind === "nudge" ? `👋 ${who}: ${p.new.text}` : `💌 ${who}: ${p.new.text}`);
      if (!document.querySelector(".sheetbg") && !document.querySelector(".deco.dragging")) renderShell();
    })
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "gifts", filter: `to_user=eq.${S.user.id}` }, p => {
      if (S.gifts.some(g => g.id === p.new.id)) return; S.gifts.unshift(p.new);
      toast("🎁 Something just landed on your doorstep");
      if (S.tab === "home" && !S.inside && !document.querySelector(".sheetbg")) renderShell();
    })
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "kudos", filter: `to_user=eq.${S.user.id}` }, p => {
      if (S.kudos.some(k => k.id === p.new.id) || p.new.from_user === S.user.id) return; S.kudos.push(p.new);
      toast(`${S.people[p.new.from_user]?.display_name || "A buddy"} gave you ${p.new.emoji}`);
      if (S.tab === "buddies" && !document.querySelector(".sheetbg")) renderShell();
    })
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "activity" }, p => {
      if (S.feed.some(a => a.id === p.new.id) || !S.people[p.new.user_id]) return; S.feed.unshift(p.new);
      if (S.tab === "buddies" && !document.querySelector(".sheetbg")) renderShell();
    }).subscribe();
}

// ---------- town square + treehouse clubhouse ----------
const ROOM_N = CLUB_N;
const SQ_SPOTS = [[6, 5], [4, 6], [3, 5], [6, 4], [5, 6], [3, 6], [6, 6], [2, 7]];
const CLUB_SPOTS = [[1, 3], [3, 3], [5, 3], [2, 5], [4, 5], [5, 5]];
const awayDays = m => m.last_active ? (Date.now() - new Date(m.last_active)) / 864e5 : 0;
const focusing = m => m.focus_until && new Date(m.focus_until) > new Date();
const balloonOf = (m, i) => { const k = BALLOON_COLORS.findIndex(c => c[0] === m.balloon); return BALLOON_COLORS[k >= 0 ? k : i % BALLOON_COLORS.length]; };
const nameOf = m => m.id === S.user.id ? "You" : m.display_name;
async function renderRoom() {
  if (!S.rooms.length) {
    $("#view").innerHTML = `<section><h2>Town square</h2><p class="sub">Your neighbors are already here. Tap one to say hi.</p><div class="isoroom" id="roomScene"></div>
      <h3>Make it yours</h3><p class="sub">Start a little square for you and your buddies, with a fire pit, a hot air balloon for each of you, and a treehouse clubhouse for the group stuff.</p>
      <form id="newRoom" class="card"><label class="lbl" for="rn">Name your square</label><input id="rn" maxlength="30" required placeholder="La Plaza">
      <button class="btn wide">Build our square</button></form>
      <p class="small">Got invited? Squares your buddies add you to show up here automatically.</p></section>`;
    mountIsoRoom($("#roomScene"), { petKind: S.profile.animal, petPos: S.sqPetPos, onPet: p => { S.sqPetPos = p; }, items: [], N: SQ_N, mask: SQ_MASK, outdoor: { paths: SQ_PATHS }, headroom: 150, label: "Town square",
      feature: k => k.startsWith("nb:") ? feature(k) : toast("Start your square below to open this up 🌳"),
      fixed: [{ k: 1, html: treehouse(tod(S.profile.vibe) === "night"), feature: "club", label: "Treehouse" }, { k: 9, html: campfire(5, 5, .4), feature: "fire", label: "Fire pit" }], others: squareNeighbors() });
    $("#newRoom").onsubmit = async e => {
      e.preventDefault();
      const { data: r, error } = await sb.from("rooms").insert({ name: $("#rn").value.trim(), environment: "meadow", created_by: S.user.id }).select().single();
      if (error) return toast("Couldn't create the square. Try again.");
      await sb.from("room_members").insert({ room_id: r.id, user_id: S.user.id });
      S.rooms.push(r); S.room = r; renderShell();
    };
    return;
  }
  if (!S.room || !S.rooms.find(r => r.id === S.room.id)) S.room = S.rooms[0];
  const r = S.room, since = new Date(Date.now() - 84 * 864e5).toISOString();
  const [{ data: items }, { data: mem }, { data: pacts }, { data: builds }, { data: wk }] = await Promise.all([
    sb.from("room_items").select("*").eq("room_id", r.id).order("created_at"),
    sb.from("room_members").select("user_id, profiles(id,display_name,animal,animal_name,last_active,region,level,streak,goal_pct,week_steps,focus_until,balloon)").eq("room_id", r.id),
    sb.from("pacts").select("*").eq("room_id", r.id).eq("week", weekKey()),
    sb.from("builds").select("*").eq("room_id", r.id),
    sb.from("activity").select("*").eq("room_id", r.id).eq("kind", "week").gte("created_at", since),
  ]);
  S.roomItems = items || []; S.roomMembers = (mem || []).map(m => m.profiles).filter(Boolean);
  S.roomMembers.forEach(m => { S.people[m.id] = { ...(S.people[m.id] || {}), ...m }; });
  S.pacts = pacts || []; S.builds = builds || []; S.roomWeeks = wk || [];
  drawRoom(); subscribeRoom(r.id);
}
function checkedThisWeek() { const wk = new Date(weekKey()); return new Set(S.roomWeeks.filter(a => new Date(a.created_at) >= wk).map(a => a.user_id)); }
function groupStreak() {
  const n = S.roomMembers.length; if (!n) return 0; let streak = 0, d = new Date();
  const weekSet = k => new Set(S.roomWeeks.filter(a => weekKey(new Date(a.created_at)) === k).map(a => a.user_id));
  if (weekSet(weekKey(d)).size < n) d.setDate(d.getDate() - 7);
  for (let i = 0; i < 12; i++) { if (weekSet(weekKey(d)).size >= n) { streak++; d.setDate(d.getDate() - 7); } else break; }
  return streak;
}
function drawRoom() {
  const r = S.room, n = S.roomMembers.length, view = S.roomView || "square", t = tod(S.profile.vibe);
  const v = document.getElementById("view"); if (!v) return;
  const checked = checkedThisWeek(), glow = n ? checked.size / n : 0, st = buildState(S.builds.reduce((a, b) => a + b.amount, 0)), gs = groupStreak();
  const invitable = S.friends.filter(f => !S.roomMembers.some(m => m.id === f.id)), roomFeed = S.feed.filter(a => a.room_id === r.id).slice(0, 10);
  const nf = S.roomMembers.filter(focusing).length, unread = unseen(), mineIn = checked.has(S.user.id);
  const zoneItems = S.roomItems.filter(i => (i.zone || "club") === (view === "square" ? "square" : "club"));
  v.innerHTML = `<section>
    ${S.rooms.length > 1 ? `<div class="chips scroll">${S.rooms.map(x => `<button class="chip ${x.id === r.id ? "on" : ""}" data-room="${x.id}">${esc(x.name)}</button>`).join("")}</div>` : ""}
    <div class="lh2"><h2>${esc(r.name)}</h2><span class="small">${n} ${n === 1 ? "member" : "members"}</span></div>
    <div class="seg" role="tablist"><button role="tab" data-rv="square" aria-selected="${view === "square"}">🌳 Town square</button><button role="tab" data-rv="club" aria-selected="${view === "club"}">🏡 Treehouse</button></div>
    <div class="isoroom" id="roomScene"></div>
    <div class="row2 tight"><button class="btn" id="contrib">${view === "square" ? "🎨 Decorate the square" : "🛋️ Add furniture"}</button><button class="btn ghost" id="editR">${S.edit ? "✓ Done" : "✋ Move mine"}</button></div>
    ${view === "square" ? `
      <div class="card fire"><div class="lh2"><h3>🔥 Fire pit</h3><b>${checked.size}/${n} checked in</b></div>
        <div class="bar"><i style="width:${Math.round(glow * 100)}%"></i></div>
        <p class="small">${glow >= 1 ? "Everyone's checked in. The fire's roaring!" : "The fire grows as each of you does your weekly check-in."}${gs ? ` Group streak: ${gs} week${gs > 1 ? "s" : ""} of everyone showing up.` : ""}</p>
        ${mineIn ? "" : `<button class="btn sm" id="goWeek">Do my check-in</button>`}</div>
      <div class="card"><div class="lh2"><h3>🏗️ Build site</h3><span class="small">${st.done.length}/${PROJECTS.length} built</span></div>
        ${st.cur ? `<p><b>${st.cur[3]} ${esc(st.cur[1])}</b> · ${st.have}/${st.cur[2]} soles</p><div class="bar"><i style="width:${Math.round(st.have / st.cur[2] * 100)}%"></i></div>
        <div class="row2">${[10, 25, 50].map(a => `<button class="btn ghost sm" data-chip="${a}" ${balance() < a ? "disabled" : ""}>+${a} 🪙</button>`).join("")}</div>` : `<p>Every landmark is built. Legends. 🌈</p>`}
        ${st.done.length ? `<p class="small">Built together: ${st.done.map(id => { const p = PROJECTS.find(x => x[0] === id); return `${p[3]} ${esc(p[1])}`; }).join(" · ")}</p>` : `<p class="small">Everyone's soles go into one pot. When it fills, a new landmark appears in the square.</p>`}</div>
      <p class="small">🎈 Tap a balloon to fly to that buddy's world. Balloons float higher the more steps they've done this week.</p>`
    : `<div class="feat">${[["pact", "📌", "Pact board", `${S.pacts.length} pinned`], ["focus", "💻", "Focus table", nf ? `${nf} working now` : "nobody yet"], ["trophy", "🏆", "Trophy wall", "this week"], ["mail", "💌", "Mailbox", unread ? `${unread} new` : "send a cheer"]].map(([k, ic, nm, sub]) => `<button class="fcard" data-feat="${k}"><span>${ic}</span><b>${nm}</b><small>${sub}</small></button>`).join("")}</div>`}
    <h3>Who's here</h3><div class="members">${S.roomMembers.map(m => `<span>${animalSVG(m.animal, { mood: awayDays(m) >= 4 ? "sad" : "happy" })}${esc(nameOf(m))}${focusing(m) ? " 📚" : checked.has(m.id) ? " ✓" : ""}</span>`).join("")}</div>
    ${invitable.length ? `<form id="inv" class="row"><select id="invS" aria-label="Buddy to invite">${invitable.map(f => `<option value="${f.id}">${esc(f.display_name)}</option>`).join("")}</select><button class="btn sm">Invite</button></form>` : S.friends.length ? "" : `<p class="small">Add buddies in the Buddies tab, then invite them here.</p>`}
    <h3>Square activity</h3>${roomFeed.length ? `<div class="card list">${roomFeed.map(feedRow).join("")}</div>` : `<p class="small">Decorations, builds and check-ins show up here.</p>`}
    <div class="row2"><button class="btn ghost sm" id="newRoom2">＋ Another square</button><button class="link danger" id="leave">Leave</button></div>
  </section>`;
  app.querySelectorAll("[data-room]").forEach(b => b.onclick = () => { S.room = S.rooms.find(x => x.id === b.dataset.room); S.edit = false; renderShell(); });
  app.querySelectorAll("[data-rv]").forEach(b => b.onclick = () => { S.roomView = b.dataset.rv; S.edit = false; drawRoom(); });
  app.querySelectorAll("[data-feat]").forEach(b => b.onclick = () => feature(b.dataset.feat));
  app.querySelectorAll("[data-chip]").forEach(b => b.onclick = () => chipIn(+b.dataset.chip));
  const gw = $("#goWeek"); if (gw) gw.onclick = () => { S.tab = "week"; renderShell(); };
  $("#contrib").onclick = () => openShop(async (id, cost) => {
    const zone = view === "square" ? "square" : "club", N = zone === "square" ? SQ_N : CLUB_N, mask = zone === "square" ? SQ_MASK : CLUB_MASK;
    const pos = freeSpot(fitGrid(S.roomItems.filter(i => (i.zone || "club") === zone).map(i => ({ ...i })), N, null, mask), N, id, 0, mask); if (!pos) return toast("No room left! Someone needs to take something back first.");
    const { data, error } = await sb.from("room_items").insert({ room_id: r.id, user_id: S.user.id, item: id, cost, zone, ...pos }).select().single();
    if (error) return toast("Couldn't add it. Try again.");
    S.myRoomSpend += cost; if (!S.roomItems.some(i => i.id === data.id)) S.roomItems.push(data);
    log("room", `added a ${itemName(id).toLowerCase()} to the ${zone === "square" ? "square" : "treehouse"}`, r.id).then(async () => { const { data: a } = await sb.from("activity").select("*").order("created_at", { ascending: false }).limit(40); S.feed = a || S.feed; drawRoom(); });
    S.edit = true; refreshTop(); drawRoom(); toast(`${itemName(id)} added! 🎁`);
  }, view === "square" ? "out" : "in");
  $("#editR").onclick = () => { S.edit = !S.edit; drawRoom(); };
  const inv = $("#inv"); if (inv) inv.onsubmit = async e => {
    e.preventDefault(); const uid = $("#invS").value;
    const { error } = await sb.from("room_members").insert({ room_id: r.id, user_id: uid });
    if (error) return toast("Couldn't invite them. Are you still buddies?");
    log("roomjoin", `invited ${S.people[uid]?.display_name || "a buddy"} to ${r.name}`, r.id);
    toast("Invited! Their balloon is on its way 🎈"); renderRoom();
  };
  $("#newRoom2").onclick = () => { const keep = S.rooms; S.rooms = []; renderRoom(); S.rooms = keep; };
  $("#leave").onclick = async () => { if (!confirm(`Leave ${r.name}? Your decorations stay for everyone else.`)) return; await sb.from("room_members").delete().eq("room_id", r.id).eq("user_id", S.user.id); S.rooms = S.rooms.filter(x => x.id !== r.id); S.room = null; renderShell(); };
  const others = S.roomMembers.filter(m => m.id !== S.user.id);
  const common = { petKind: S.profile.animal, petPos: view === "square" ? S.sqPetPos : S.roomPetPos, editable: S.edit, items: zoneItems,
    canEdit: it => it.user_id === S.user.id, feature, onPet: p => { if (view === "square") S.sqPetPos = p; else S.roomPetPos = p; },
    save: async (it, patch) => { if (it.user_id !== S.user.id) return; Object.assign(it, patch); await sb.from("room_items").update(patch).eq("id", it.id); },
    remove: it => roomItemSheet(it), tap: it => roomItemSheet(it) };
  if (view === "square") {
    const fixed = [{ k: 1, html: treehouse(t === "night"), feature: "club", label: "Treehouse clubhouse" }, { k: 9, html: campfire(5, 5, glow), feature: "fire", label: "Fire pit" }, { k: 3, html: buildSite(st), feature: "build", label: "Build site" },
      ...st.done.map(id => ({ k: { fountain: 7, garden: 15, swings: 12, lights: 11, rainbow: 14 }[id] || 8, html: landmark(id) })),
      ...S.roomMembers.slice(0, BALLOON_SLOTS.length).map((m, i) => { const [a, b] = BALLOON_SLOTS[i], c = balloonOf(m, i), z = awayDays(m) >= 4 ? 30 : 46 + Math.min(90, (m.week_steps || 0) * 9);
        return { k: a + b + 2, html: balloon(a, b, z, c[0], c[1], esc(nameOf(m))), feature: "visit:" + m.id, label: `${nameOf(m)}'s balloon` }; })];
    mountIsoRoom($("#roomScene"), { ...common, N: SQ_N, mask: SQ_MASK, outdoor: { paths: SQ_PATHS }, headroom: 150, fixed, label: `${r.name} town square`,
      others: others.slice(0, SQ_SPOTS.length).map((m, i) => ({ kind: m.animal, a: SQ_SPOTS[i][0], b: SQ_SPOTS[i][1], label: esc(m.display_name), sleep: awayDays(m) >= 4, bubble: focusing(m) ? "📚 focusing" : checked.has(m.id) ? "✓ checked in" : "" })).concat(squareNeighbors()) });
  } else {
    const fixed = [{ k: -1, html: pactBoard(S.pacts.length), feature: "pact", label: "Pact board" }, { k: -1, html: trophyWall(), feature: "trophy", label: "Trophy wall" }, { k: 6, html: focusTable(Math.min(3, others.filter(focusing).length + (focusing(S.profile) ? 1 : 0))), feature: "focus", label: "Focus table" }, { k: 5.5, html: mailbox(0, 4, unread), feature: "mail", label: "Mailbox" }];
    let fi = 0, ci = 0;
    mountIsoRoom($("#roomScene"), { ...common, N: CLUB_N, wall: "panel", floor: "wood", mask: CLUB_MASK, fixed, label: `${r.name} treehouse`,
      others: others.slice(0, 6).map(m => { const f = focusing(m), p = f && fi < 3 ? [2 + fi++, 1] : CLUB_SPOTS[ci++ % CLUB_SPOTS.length]; return { kind: m.animal, a: p[0], b: p[1], label: esc(m.display_name), sleep: awayDays(m) >= 4, bubble: f ? "📚" : "" }; }) });
  }
}
function feature(k) {
  if (k.startsWith("nb:")) return neighborSheet(k.slice(3));
  if (k === "club") { S.roomView = "club"; S.edit = false; drawRoom(); scrollTo(0, 0); return; }
  if (k === "fire") return toast(checkedThisWeek().has(S.user.id) ? "You're in! The fire thanks you 🔥" : "Do your weekly check-in to feed the fire 🔥");
  if (k === "build") return $("[data-chip]") ? $("[data-chip]").closest(".card").scrollIntoView({ behavior: "smooth" }) : toast("Everything's built 🌈");
  if (k.startsWith("visit:")) { const uid = k.slice(6); if (uid === S.user.id) { S.tab = "home"; S.inside = false; renderShell(); return; } if (S.friends.some(f => f.id === uid)) return visit(uid); return toast(`Add ${S.people[uid]?.display_name || "them"} as a buddy to fly to their world 🎈`); }
  if (k === "pact") return pactSheet();
  if (k === "focus") return focusSheet();
  if (k === "trophy") return trophySheet();
  if (k === "mail") return mailSheet();
}
async function chipIn(amount) {
  if (balance() < amount) return toast("Not enough soles yet");
  const r = S.room, before = buildState(S.builds.reduce((a, b) => a + b.amount, 0));
  const { data, error } = await sb.from("builds").insert({ room_id: r.id, user_id: S.user.id, amount }).select().single();
  if (error) return toast("Couldn't chip in. Try again.");
  S.builds.push(data); S.myBuildSpend += amount; refreshTop();
  const after = buildState(S.builds.reduce((a, b) => a + b.amount, 0));
  if (after.done.length > before.done.length) { const p = PROJECTS.find(x => x[0] === after.done[after.done.length - 1]); celebrate(`The ${p[1].toLowerCase()} is built! ${p[3]}`); log("room", `helped finish the ${p[1].toLowerCase()} ${p[3]}`, r.id); }
  else { toast(`+${amount} soles toward the ${before.cur[1].toLowerCase()} 🏗️`); log("room", `chipped ${amount} soles into the ${before.cur[1].toLowerCase()}`, r.id); }
  drawRoom();
}
function pactSheet() {
  const mine = S.pacts.find(p => p.user_id === S.user.id), myWeek = S.weeks.find(w => w.week === weekKey());
  const rows = S.pacts.map(p => { const m = S.people[p.user_id] || {}; return `<div class="pact">${animalSVG(m.animal || "alpaca")}<div><b>${esc(p.user_id === S.user.id ? "You" : m.display_name || "A buddy")}</b><p>${esc(p.text).replace(/\n/g, "<br>")}</p></div></div>`; }).join("");
  sheet(`<h3>📌 Pact board · this week</h3><p class="small">Pinning is up to each person, every week. Only people in ${esc(S.room.name)} see it.</p>
    ${rows || `<p class="small">Nothing pinned yet this week.</p>`}
    <form id="pf"><label class="lbl" for="pt">${mine ? "Your pinned top 3" : "Pin your top 3 for this week"}</label><textarea id="pt" rows="3" maxlength="300" placeholder="1. \n2. \n3. ">${esc(mine?.text || myWeek?.next || "")}</textarea>
    <div class="row2"><button class="btn">${mine ? "Update" : "📌 Pin it"}</button>${mine ? `<button type="button" class="btn ghost" id="unpin">Unpin</button>` : ""}</div></form>`, s => {
    s.querySelector("#pf").onsubmit = async e => {
      e.preventDefault(); const text = s.querySelector("#pt").value.trim(); if (!text) return toast("Write your top 3 first");
      const { error } = await sb.from("pacts").upsert({ room_id: S.room.id, user_id: S.user.id, week: weekKey(), text }, { onConflict: "room_id,user_id,week" });
      if (error) return toast("Couldn't pin it. Try again.");
      if (!mine) log("room", "pinned their top 3 to the pact board 📌", S.room.id);
      closeSheet(); toast("Pinned! 📌"); renderRoom();
    };
    const u = s.querySelector("#unpin"); if (u) u.onclick = async () => { await sb.from("pacts").delete().eq("id", mine.id); closeSheet(); renderRoom(); };
  });
}
function focusSheet() {
  const on = S.roomMembers.filter(focusing), me = focusing(S.profile);
  sheet(`<h3>💻 Focus table</h3><p class="small">Tell your group you're heads-down. Your animal takes a seat at the table so everyone can see who's working.</p>
    ${on.length ? on.map(m => `<div class="buddy">${animalSVG(m.animal)}<div><b>${esc(nameOf(m))}</b><small>until ${new Date(m.focus_until).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</small></div></div>`).join("") : `<p class="small">Nobody's at the table right now.</p>`}
    <div class="row2">${me ? `<button class="btn ghost" id="stopF">I'm done</button>` : [25, 50, 90].map(n => `<button class="btn${n === 25 ? "" : " ghost"}" data-mins="${n}">${n} min</button>`).join("")}</div>`, s => {
    const set = async until => { S.profile.focus_until = until; const m = S.roomMembers.find(x => x.id === S.user.id); if (m) m.focus_until = until; await sb.from("profiles").update({ focus_until: until }).eq("id", S.user.id); closeSheet(); drawRoom(); };
    s.querySelectorAll("[data-mins]").forEach(b => b.onclick = async () => { await set(new Date(Date.now() + +b.dataset.mins * 6e4).toISOString()); toast(`Focus time! ${b.dataset.mins} minutes 📚`); log("room", `sat down at the focus table for ${b.dataset.mins} min 📚`, S.room.id); });
    const st = s.querySelector("#stopF"); if (st) st.onclick = () => set(null);
  });
}
function trophySheet() {
  const ms = S.roomMembers; if (!ms.length) return;
  const top = (f, unit) => { const best = Math.max(...ms.map(f)); return best > 0 ? { who: ms.filter(m => f(m) === best).map(nameOf).join(" & "), v: `${best}${unit[0] === "%" ? "" : " "}${unit}` } : null; };
  const gave = m => S.builds.filter(b => b.user_id === m.id).reduce((a, b) => a + b.amount, 0), kudos = m => S.kudos.filter(k => k.to_user === m.id).length;
  const awards = [["🥇", "Step machine", top(m => m.week_steps || 0, "steps this week")], ["🔥", "Streak keeper", top(m => m.streak || 0, "week streak")], ["🎯", "Goal crusher", top(m => m.goal_pct || 0, "% of goals")], ["🏗️", "Master builder", top(gave, "soles chipped in")], ["💛", "Kudos magnet", top(kudos, "kudos")]].filter(a => a[2]);
  sheet(`<h3>🏆 Trophy wall</h3><p class="small">Awards update all week. Everyone starts fresh on Monday.</p>
    ${awards.length ? awards.map(([ic, nm, w]) => `<div class="award"><span>${ic}</span><div><b>${nm}</b><small>${esc(w.who)} · ${w.v}</small></div></div>`).join("") : `<p class="small">Tick some steps and the first trophies appear.</p>`}
    <p class="small">📸 Win photos are coming soon.</p>`);
}
function mailSheet() {
  const ms = S.roomMembers.filter(m => m.id !== S.user.id), inbox = S.notes.filter(n => n.to_user === S.user.id && ms.some(m => m.id === n.from_user)).slice(0, 6);
  sheet(`<h3>💌 Mailbox</h3>${inbox.length ? `<div class="list">${inbox.map(noteRow).join("")}</div>` : `<p class="small">No mail from this group yet.</p>`}
    <h3>Send something</h3>${ms.length ? ms.map(m => `<div class="buddy">${animalSVG(m.animal)}<div><b>${esc(m.display_name)}</b><small>${activeLabel(m.last_active)}</small></div>${S.friends.some(f => f.id === m.id) ? `<button class="btn sm" data-mailto="${m.id}">💌 Cheer</button>` : `<small>Add as buddy</small>`}</div>`).join("") : `<p class="small">Invite buddies to fill the mailbox.</p>`}`, s => {
    s.querySelectorAll("[data-mailto]").forEach(b => b.onclick = () => noteSheet(b.dataset.mailto, "cheer"));
    const fresh = inbox.filter(n => !n.seen); if (fresh.length) { fresh.forEach(n => n.seen = true); sb.from("notes").update({ seen: true }).in("id", fresh.map(n => n.id)).then(() => {}); }
  });
}
function roomItemSheet(it) {
  const mine = it.user_id === S.user.id;
  sheet(`<h3>${esc(itemName(it.item))}</h3><p>Added by ${esc(mine ? "you" : S.people[it.user_id]?.display_name || "a buddy")} · ${ago(it.created_at)}</p>${mine ? `<div class="row2"><button class="btn ghost" data-close>Keep it</button><button class="btn" id="take">Take it back (+${it.cost})</button></div>` : `<button class="btn wide" data-close>Love it 💛</button>`}`, s => {
    const t = s.querySelector("#take"); if (t) t.onclick = async () => { await sb.from("room_items").delete().eq("id", it.id); S.roomItems = S.roomItems.filter(i => i.id !== it.id); S.myRoomSpend -= it.cost; closeSheet(); refreshTop(); drawRoom(); };
  });
}
function subscribeRoom(roomId) {
  if (S.channel) { sb.removeChannel(S.channel); S.channel = null; }
  const live = () => S.tab === "room" && S.room?.id === roomId && !document.querySelector(".isosvg.editing") && !document.querySelector(".sheetbg");
  S.channel = sb.channel("room-" + roomId).on("postgres_changes", { event: "*", schema: "public", table: "room_items", filter: `room_id=eq.${roomId}` }, p => {
    if (S.room?.id !== roomId) return;
    if (p.eventType === "INSERT" && !S.roomItems.some(i => i.id === p.new.id)) S.roomItems.push(p.new);
    if (p.eventType === "UPDATE") { const i = S.roomItems.find(x => x.id === p.new.id); if (i && p.new.user_id !== S.user.id) Object.assign(i, p.new); }
    if (p.eventType === "DELETE") S.roomItems = S.roomItems.filter(i => i.id !== p.old.id);
    if (live()) drawRoom();
  }).on("postgres_changes", { event: "INSERT", schema: "public", table: "builds", filter: `room_id=eq.${roomId}` }, p => {
    if (S.builds.some(b => b.id === p.new.id)) return; S.builds.push(p.new); if (live()) drawRoom();
  }).on("postgres_changes", { event: "*", schema: "public", table: "pacts", filter: `room_id=eq.${roomId}` }, () => { if (live()) renderRoom(); })
    .subscribe();
}

// ---------- shop / sheet / celebrate ----------
function sheet(html, bind, wide) {
  closeSheet();
  const d = document.createElement("div"); d.className = "sheetbg"; d.innerHTML = `<div class="sheet ${wide ? "wide" : ""}" role="dialog" aria-modal="true"><button class="x" data-close aria-label="Close">✕</button>${html}</div>`;
  d.onclick = e => { if (e.target === d || e.target.closest("[data-close]")) closeSheet(); };
  document.body.appendChild(d); bind && bind(d);
  const f = d.querySelector("input,textarea,button:not(.x)"); f && f.focus();
}
function closeSheet() { document.querySelectorAll(".sheetbg").forEach(x => x.remove()); }
function celebrate(msg) {
  const c = document.createElement("div"); c.className = "confetti";
  c.innerHTML = Array.from({ length: 28 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${["#FF4FA3", "#FFB400", "#29D3C2", "#8C5BFF", "#7BC950"][i % 5]};animation-delay:${Math.random() * .4}s"></i>`).join("");
  document.body.appendChild(c); setTimeout(() => c.remove(), 2200); toast(msg);
}

addEventListener("keydown", e => { if (e.key === "Escape") closeSheet(); });
document.addEventListener("visibilitychange", async () => { if (document.visibilityState === "visible" && S.profile?.onboarded) { await catchUp(); } });
if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).catch(() => {}));
start();
