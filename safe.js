// Keeps people's goals safe when the connection drops.
// Reading: every answer is remembered on this phone, so a dropped connection shows the last saved view, never an empty one.
// Saving: changes to your own things are written down here first when they can't be sent, then sent in order once you're back.
// Things that involve someone else (gifts, buddy requests, rooms) are never sent later by surprise. They say they need a connection.
import { createClient } from "./supabase.js";

const LATER = new Set(["steps", "goals", "categories", "practice", "house_items", "profiles", "weeks", "finds", "activity"]);
// what the database fills in by itself, so something made offline looks complete right away
const FILL = {
  steps: { size: 2, done: false, done_at: null, sort: 0 }, goals: { why: "", private: false, done: false, done_at: null, sort: 0, focus: false, per_week: null, minutes: null, plan: null },
  categories: { emoji: "⭐", color: "#FF4FA3", sort: 0 }, practice: {}, house_items: { cost: 0, x: 50, y: 70, rot: 0, spot: "out", gift_id: null }, finds: {}, activity: { room_id: null },
};
const NO_NET = "no-connection", READ_MS = 9000, SAVE_MS = 9000, CACHE = "mp-seen:", QUEUE = "mp-later:";
const wait = ms => new Promise(r => setTimeout(r, ms));
const uuid = () => crypto.randomUUID ? crypto.randomUUID() : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c => (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16));

export function connect({ url, anonKey }, on = {}) {
  const base = url + "/rest/v1/", raw = (...a) => fetch(...a);
  let session = null, uid = null, queueing = false, busy = null, timer = 0, gap = 4000, offline = false, failedAt = 0, saves = 0, open = 0;
  const ls = window.localStorage;
  const authKey = () => Object.keys(ls).find(k => /^sb-.+-auth-token$/.test(k));
  const stored = () => { try { const s = JSON.parse(ls.getItem(authKey())); return s?.user?.id ? s : null; } catch (e) { return null; } };

  // ---------- the list of changes waiting to be sent ----------
  const queue = (who = uid) => { try { return JSON.parse(ls.getItem(QUEUE + who)) || []; } catch (e) { return []; } };
  const forget = () => { try { Object.keys(ls).filter(k => k.startsWith(CACHE)).forEach(k => ls.removeItem(k)); } catch (e) {} };
  function setQueue(q, who = uid) {
    const put = () => q.length ? ls.setItem(QUEUE + who, JSON.stringify(q)) : ls.removeItem(QUEUE + who);
    try { put(); return true; } catch (e) { forget(); try { put(); return true; } catch (e2) { return false; } }  // changes matter more than the remembered view
  }
  const tell = () => on.state && on.state({ offline, waiting: uid ? queue().length : 0 });
  const setOffline = v => { failedAt = v ? Date.now() : 0; if (offline !== v) { offline = v; tell(); } };

  // just found out there's no connection: use what we have right away instead of making someone wait again and again
  const justFailed = () => offline && Date.now() - failedAt < 8000;
  const token = () => session && session.expires_at * 1000 > Date.now() + 5000 ? session.access_token : null;
  async function freshToken(ms = 4000) {
    if (token()) return token();
    if (!uid) return null;
    const r = await Promise.race([auth.auth.getSession().catch(() => null), wait(ms)]);
    if (r?.data?.session) session = r.data.session;
    return token();
  }

  async function timed(u, o, ms) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
    try { const r = await raw(u, { ...o, signal: c.signal }); const text = r.status === 204 ? "" : await r.text();
      if (/text\/html/.test(r.headers.get("content-type") || "")) throw new Error("not Mi Pachi answering");  // a café Wi-Fi sign-in page, for example
      return { status: r.status, text, headers: r.headers }; }
    finally { clearTimeout(t); }
  }
  // busy servers, sign-ins that couldn't refresh and dropped connections all mean the same thing: try again later
  const shaky = s => s >= 500 || s === 408 || s === 429 || s === 401 || s === 402 || s === 405;  // 402 and 405: the database is over its limit or read-only for a while
  const answer = (status, body, headers) => new Response(status === 204 || body === "" ? null : typeof body === "string" ? body : JSON.stringify(body), { status, headers: headers || { "content-type": "application/json" } });
  const noNet = () => answer(504, { message: "No connection", code: NO_NET, details: null, hint: null });

  // ---------- sending what's waiting, oldest first ----------
  function flush() {
    if (busy) return busy;
    busy = (async () => {
      let sent = 0, lost = 0; const who = uid;
      while (uid === who && who && queue().length) {
        const tk = await freshToken(); if (!tk) { setOffline(true); break; }
        if (session?.user?.id !== who) break;
        const op = queue()[0]; let r;
        try { r = await timed(base + op.path, { method: op.method, headers: { apikey: anonKey, authorization: "Bearer " + tk, "content-type": "application/json", ...(op.prefer ? { prefer: op.prefer } : {}) }, body: op.body === undefined ? undefined : JSON.stringify(op.body) }, SAVE_MS); }
        catch (e) { setOffline(true); break; }
        // one change the server keeps choking on must not hold up everything behind it forever: after five tries over
        // a couple of minutes, and only if the server is answering everything else, let that one go
        if (r.status === 500) {
          if (Date.now() - (op.last || 0) > 20000) { op.last = Date.now(); op.tries = (op.tries || 0) + 1; setQueue(queue().map(x => x.n === op.n ? op : x), who); }
          if (op.tries < 5 || !await knock(tk)) { setOffline(true); break; }
        } else if (shaky(r.status)) { if (r.status === 401) session = null; setOffline(true); break; }
        let code = ""; try { code = JSON.parse(r.text).code; } catch (e) {}
        if (r.status >= 400 && code !== "23505") lost++; else sent++;  // 23505: it had already arrived the first time
        setQueue(queue().filter(x => x.n !== op.n), who); setOffline(false); tell();
      }
      busy = null;
      if (sent || lost) on.sent && on.sent({ sent, lost });
      again();
      return !queue().length;
    })();
    return busy;
  }
  function again() { clearTimeout(timer); if (uid && (offline || queue().length)) { timer = setTimeout(check, gap); gap = Math.min(gap * 1.6, 60000); } else gap = 4000; }
  async function knock(tk) { try { return !shaky((await timed(base + "profiles?select=id&id=eq." + uid, { headers: { apikey: anonKey, authorization: "Bearer " + tk } }, READ_MS)).status); } catch (e) { return false; } }
  // are we back? sends what's waiting, or knocks once if nothing is
  async function check() {
    if (!uid) return;
    if (queue().length) { await flush(); return; }
    if (!offline) return;
    const tk = await freshToken(); if (!tk) return again();
    if (await knock(tk)) { setOffline(false); gap = 4000; on.back && on.back(); } else again();
  }

  // ---------- what a remembered answer looks like with waiting changes on top ----------
  const sameRow = (path, row) => { const m = path.match(/[?&]id=eq\.([^&]+)/); return m && row.id === decodeURIComponent(m[1]); };
  function overlay(u, rows) {
    const table = u.pathname.split("/").pop(), ops = queue().filter(o => o.table === table); if (!ops.length || !Array.isArray(rows)) return rows;
    let out = rows.map(r => ({ ...r })); const owner = (u.searchParams.get("user_id") || "").replace("eq.", ""), narrow = [...u.searchParams.keys()].some(k => !["select", "order", "limit", "user_id"].includes(k));
    for (const o of ops) {
      if (o.method === "PATCH") out.forEach(r => sameRow(o.path, r) && Object.assign(r, o.body));
      else if (o.method === "DELETE") out = out.filter(r => !sameRow(o.path, r));
      else if (!narrow) for (const b of [].concat(o.body)) {
        if (owner && b.user_id !== owner) continue;
        const i = out.findIndex(r => table === "weeks" ? r.week === b.week && r.user_id === b.user_id : r.id === b.id);
        if (i >= 0) Object.assign(out[i], b); else out.push({ created_at: o.at, ...FILL[table], ...b });
      }
    }
    const [col, dir] = (u.searchParams.get("order") || "").split(".");
    if (col) out.sort((a, b) => (a[col] > b[col] ? 1 : a[col] < b[col] ? -1 : 0) * (dir === "desc" ? -1 : 1));
    return out;
  }
  const asked = (rows, one, headers) => one ? rows.length === 1 ? answer(200, rows[0], headers) : answer(406, { code: "PGRST116", message: "not one row" }) : answer(200, rows, headers);

  async function read(u, o, one) {
    const key = CACHE + uid + ":" + u.pathname.split("/").pop() + u.search; let r = null, seen = null;
    try { seen = JSON.parse(ls.getItem(key)); } catch (e) {}
    if (queue().length && !justFailed()) await flush();
    for (let i = 0; i < (seen ? 1 : 2) && !r && !(seen && justFailed()); i++) {
      if (i) await wait(700);
      const tk = await freshToken(); if (!tk) break;
      const h = new Headers(o.headers); h.set("authorization", "Bearer " + tk); h.delete("accept");  // one shape in the memory; "just one row" is worked out below
      try { r = await timed(u.href, { method: "GET", headers: h }, seen ? 6000 : READ_MS); if (r.status < 400) r.rows = JSON.parse(r.text); } catch (e) { r = null; continue; }
      if (shaky(r.status)) { if (r.status === 401) session = null; r = null; }
    }
    if (r && r.status < 400) {
      setOffline(false); try { ls.setItem(key, r.text); } catch (e) { forget(); }
      return asked(overlay(u, r.rows), one);
    }
    if (r) return answer(r.status, r.text);
    setOffline(true); again();
    return seen ? asked(overlay(u, seen), one) : noNet();
  }

  async function save(...a) { saves++; open++; try { return await saveOne(...a); } finally { open--; saves++; } }
  async function saveOne(u, o, one) {
    const table = u.pathname.split("/").pop(), method = o.method, h = new Headers(o.headers), prefer = h.get("prefer") || "";
    let body = o.body ? JSON.parse(o.body) : undefined;
    const merge = prefer.includes("merge-duplicates"), byId = /^\?id=eq\.[^&]+$/.test(u.search.replace(/[?&](select|columns)=[^&]*/g, "").replace(/^&/, "?"));
    // each new thing gets its id here, so sending it twice can never make two of it
    if (method === "POST" && FILL[table] && !merge) body = Array.isArray(body) ? body.map(b => ({ id: uuid(), ...b })) : { id: uuid(), ...body };
    const canWait = queueing && LATER.has(table) && (method === "POST" ? !body.gift_id : byId);
    const later = () => {
      const q = queue(), at = new Date().toISOString();
      if (method === "POST" && !merge && (table === "practice" || table === "activity")) body = Array.isArray(body) ? body.map(b => ({ created_at: at, ...b })) : { created_at: at, ...body };
      const path = table + (method === "POST" ? u.search.replace(/([?&])(select|columns)=[^&]*/g, "$1").replace(/[?&]+$/, "").replace(/\?&+/, "?") : u.search);
      q.push({ n: uuid(), at, table, method, path, body, prefer: prefer.replace(/,?return=representation/, "").replace(/^,/, "") });
      if (!setQueue(q)) return noNet();
      if (!offline) setOffline(true); tell(); again();
      const rows = [].concat(body || []).map(b => ({ created_at: at, ...FILL[table], ...b }));
      return prefer.includes("return=representation") ? answer(201, one ? rows[0] : rows) : answer(method === "POST" ? 201 : 204, "");
    };
    if (canWait && justFailed()) return later();
    // earlier changes go first, so an old one can never land on top of a new one
    if (queue().length && !(await flush())) return canWait ? later() : (on.needsNet && on.needsNet(), noNet());
    const fail = () => { if (canWait) return later(); setOffline(true); again(); if (table !== "activity") on.needsNet && on.needsNet(); return noNet(); };
    const tk = await freshToken(); if (!tk) return fail();
    h.set("authorization", "Bearer " + tk);
    const search = new URLSearchParams(u.search); if (method === "POST" && body?.id) search.delete("columns"); if (Array.isArray(body) && search.has("columns")) search.delete("columns");
    const href = u.origin + u.pathname + (search.size ? "?" + search : "");
    let r; try { r = await timed(href, { method, headers: h, body: body === undefined ? undefined : JSON.stringify(body) }, SAVE_MS); } catch (e) { return fail(); }
    if (shaky(r.status)) { if (r.status === 401) session = null; return fail(); }
    setOffline(false);
    if (r.status >= 400 && LATER.has(table) && queueing) { let code; try { code = JSON.parse(r.text).code; } catch (e) {} if (code !== "23505") on.refused && on.refused(); }
    return answer(r.status, r.text);
  }

  async function guarded(input, o = {}) {
    const u = new URL(typeof input === "string" ? input : input.url, location.href), method = (o.method || "GET").toUpperCase();
    if (!uid || !u.href.startsWith(base)) return raw(input, o);
    const h = new Headers(o.headers), one = (h.get("accept") || "").includes("vnd.pgrst.object");
    if (method === "GET") return read(u, o, one);
    if (u.pathname.includes("/rpc/")) {
      const tk = await freshToken(); if (!tk) { setOffline(true); again(); return noNet(); }
      h.set("authorization", "Bearer " + tk);
      try { const r = await timed(u.href, { method, headers: h, body: o.body }, SAVE_MS); if (shaky(r.status)) throw 0; return answer(r.status, r.text); } catch (e) { setOffline(true); again(); return noNet(); }
    }
    return save(u, { ...o, method }, one);
  }

  // sign-in lives in one client, data in another, so a slow sign-in refresh never freezes the whole app
  const auth = createClient(url, anonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
  const data = createClient(url, anonKey, { accessToken: async () => token() || anonKey, global: { fetch: guarded } });
  auth.auth.onAuthStateChange((ev, s) => {
    if (s) session = s; if (ev === "SIGNED_OUT") session = null;
    if (s && uid === s.user.id && (offline || queue().length)) setTimeout(check, 0);
  });
  addEventListener("online", () => { gap = 4000; check(); });
  addEventListener("offline", () => { if (uid) { setOffline(true); again(); } });

  return {
    auth: auth.auth, from: t => data.from(t), rpc: (...a) => data.rpc(...a), channel: (...a) => data.channel(...a), removeChannel: c => data.removeChannel(c),
    user(id) { uid = id; if (!id) { offline = false; queueing = false; clearTimeout(timer); } tell(); },
    keepChanges(v) { queueing = v; },            // off until someone has moved in, because setting up needs a connection
    waiting: () => uid ? queue().length : 0, isOffline: () => offline,
    // for reading everything fresh: has anything been changed since, and is a change still on its way?
    saves: () => saves, async settled() { for (let i = 0; open && i < 100; i++) await wait(100); return saves; },
    flush, check, forget,
    // sign out must always work on this phone, even when the server can't be told
    async leave() { forget(); await Promise.race([auth.auth.signOut().catch(() => null), wait(5000)]); Object.keys(ls).filter(k => /^sb-.+-auth-token/.test(k)).forEach(k => ls.removeItem(k)); forget(); },
    // who was signed in on this phone, even when there's no connection to ask
    async who() { const s = stored(); const r = await Promise.race([auth.auth.getSession().catch(() => null), wait(s ? 3500 : 20000)]); if (r?.data?.session) { session = r.data.session; return session.user; } return stored()?.user || null; },
  };
}
export const isNoNet = e => e?.code === NO_NET;
