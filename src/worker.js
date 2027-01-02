// Los Antwerpos, server part: public places, the admin page (one password) and the weekly fact check.
// Every admin change goes through a batch: previewed first, logged with before and after, and undoable.
import { busyRoads } from "./roads.js";
import { DurableObject } from "cloudflare:workers";
import SEED from "./seed.json";
import { FIELDS, cleanPlace, compare, isSamePlace, overpassQuery } from "./rules.js";

const VERSION = "4.0.0", SEED_VERSION = 3, SESSION_DAYS = 14, MAX_OPS = 2000, STEP = 30, DAY = 864e5;

class HttpError extends Error { constructor(status, message, extra = {}) { super(message); this.status = status; this.extra = extra; } }
const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff", ...headers } });

// ---------- login: one head admin, password in the ADMIN_PASSWORD secret ----------
async function hmac(key, msg) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return [...new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(msg)))].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
const session = async (env, exp) => `${exp}.${await hmac(env.ADMIN_PASSWORD, `session:${exp}`)}`;
async function isAdmin(request, env) {
  if (!env.ADMIN_PASSWORD) return false;
  const cookie = (request.headers.get("cookie") || "").match(/(?:^|;\s*)la_session=([^;]+)/)?.[1];
  const exp = cookie?.split(".")[0];
  return !!cookie && Number(exp) > Date.now() && safeEqual(cookie, await session(env, exp));
}
async function readBody(request) {
  const text = await request.text();
  if (text.length > 2e6) throw new HttpError(413, "That is too much at once. Split the file.");
  try { const v = JSON.parse(text); if (v && typeof v === "object") return v; } catch {}
  throw new HttpError(400, "The request is not valid JSON");
}

import { open } from "./public.js"; import { AGENT, H, W, ask, trips } from "./ritten.js"; import { inZone } from "../site/js/zone.js";
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(request);
    try { return await api(request, env, url); } catch (e) {
      if (e instanceof HttpError) return json({ error: e.message, ...e.extra }, e.status);
      console.error(e); return json({ error: "Something went wrong on the server" }, 500);
    }
  },
  async scheduled(_event, env, ctx) { ctx.waitUntil(env.STORE.get(env.STORE.idFromName("main")).startCheck(Number(env.CHECK_PER_WEEK) || 300)); },
};

/** One answer for all visitors, kept at the edge for so many seconds: the store sleeps meanwhile. */
async function shared(url, seconds, make) {
  const key = url.origin + url.pathname, had = await caches.default.match(key); if (had) return had;
  const fresh = json(await make(), 200, { "cache-control": `public, max-age=${seconds}` }); await caches.default.put(key, fresh.clone()); return fresh;
}
async function api(request, env, url) {
  const p = url.pathname, m = request.method, store = env.STORE.get(env.STORE.idFromName("main"));
  if (p.startsWith("/api/admin/") && m === "POST") await caches.default.delete(url.origin + "/api/changes");
  const done = (r) => { if (r?.error) throw new HttpError(r.status || 400, r.error, r.extra); return json(r); };
  if (p === "/api/health") return json({ ok: true, version: VERSION });
  if (p === "/api/changes" && m === "GET") return shared(url, 600, () => store.changes());

  const sq = m === "GET" && p.match(/^\/api\/ritten\/(\d{1,4})\/(\d{1,4})$/); if (sq) { const [x, y] = [+sq[1], +sq[2]]; if (![0, 0.25, 0.5, 0.75, 1].some((a) => [0, 0.25, 0.5, 0.75, 1].some((b) => inZone({ lng: (x + a) * W, lat: (y + b) * H })))) throw new HttpError(404, "Not found"); return shared(url, 55, () => store.rides(x, y)); }
  if (p === "/api/traffic" && m === "GET") return shared(url, 600, () => store.traffic());

  if (m !== "GET" && request.headers.get("origin") && request.headers.get("origin") !== url.origin) throw new HttpError(403, "Requests from another site are refused");
  if (p === "/api/login" && m === "POST") {
    if (!env.ADMIN_PASSWORD) throw new HttpError(503, "The admin page is closed: no password has been set");
    const who = request.headers.get("cf-connecting-ip") || "local";
    if (!(await store.mayTry(who))) throw new HttpError(429, "Too many wrong passwords. Try again in 15 minutes.");
    const { password } = await readBody(request);
    if (!safeEqual(await hmac(env.ADMIN_PASSWORD, String(password || "")), await hmac(env.ADMIN_PASSWORD, env.ADMIN_PASSWORD))) { await store.failed(who); throw new HttpError(401, "Wrong password"); }
    const exp = Date.now() + SESSION_DAYS * DAY;
    return json({ ok: true }, 200, { "set-cookie": `la_session=${await session(env, exp)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_DAYS * 86400}${url.protocol === "https:" ? "; Secure" : ""}` });
  }
  if (p === "/api/logout" && m === "POST") return json({ ok: true }, 200, { "set-cookie": "la_session=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0" });
  if (p === "/api/me") return json({ admin: await isAdmin(request, env) });

  if (!p.startsWith("/api/admin/")) throw new HttpError(404, "Not found");
  if (!(await isAdmin(request, env))) throw new HttpError(401, "Log in first");
  if (p === "/api/admin/data" && m === "GET") return json(await store.adminData());
  if (p === "/api/admin/preview" && m === "POST") return done(await store.batch(await readBody(request), true));
  if (p === "/api/admin/apply" && m === "POST") return done(await store.batch(await readBody(request), false));
  if (p === "/api/admin/check" && m === "POST") return done(await store.startCheck(Math.min(300, Math.max(1, Number((await readBody(request)).count) || STEP))));
  const undo = p.match(/^\/api\/admin\/batches\/(\d+)\/undo$/);
  if (undo && m === "POST") return done(await store.undo(Number(undo[1])));
  throw new HttpError(404, "Not found");
}

class Rollback extends Error { constructor(result) { super("rollback"); this.result = result; } }

export class Store extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    ctx.blockConcurrencyWhile(async () => {
      this.sql.exec(`CREATE TABLE IF NOT EXISTS places (id INTEGER PRIMARY KEY, name TEXT NOT NULL, cats TEXT NOT NULL, lat REAL NOT NULL, lng REAL NOT NULL, address TEXT NOT NULL DEFAULT '', hours TEXT NOT NULL DEFAULT '', website TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'open', checked_at INTEGER NOT NULL DEFAULT 0, result TEXT NOT NULL DEFAULT 'never', osm TEXT NOT NULL DEFAULT '');
        CREATE TABLE IF NOT EXISTS suggestions (id INTEGER PRIMARY KEY, place_id INTEGER NOT NULL, kind TEXT NOT NULL, change TEXT NOT NULL, reason TEXT NOT NULL, osm TEXT NOT NULL, state TEXT NOT NULL DEFAULT 'open', created_at INTEGER NOT NULL);
        CREATE TABLE IF NOT EXISTS batches (id INTEGER PRIMARY KEY, label TEXT NOT NULL, created_at INTEGER NOT NULL, changes TEXT NOT NULL, answered TEXT NOT NULL, undone_at INTEGER);
        CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS tries (who TEXT NOT NULL, at INTEGER NOT NULL);
        CREATE TABLE IF NOT EXISTS extra (id INTEGER PRIMARY KEY, tags TEXT NOT NULL DEFAULT '{}', links INTEGER NOT NULL DEFAULT 0);`);
      if (!this.get("seeded")) ctx.storage.transactionSync(() => { for (const x of SEED) {
        const id = this.insert(x);
        if (x.result) this.sql.exec("UPDATE places SET checked_at=?, result=?, osm=? WHERE id=?", x.checkedAt || 0, x.result, x.osm || "", id);
        if (x.tags || x.links) this.sql.exec("INSERT INTO extra (id,tags,links) VALUES (?,?,?)", id, JSON.stringify(x.tags || {}), x.links || 0);
      } this.set("seeded", Date.now()); this.set("seedVersion", SEED_VERSION); this.set("seedSize", SEED.length); });
      else if ((this.get("seedVersion") || 1) < SEED_VERSION) ctx.storage.transactionSync(() => this.upgrade());
    });
  }
  /** What differs from the fixed list site/places.json: changed, new and removed places. Worked out once after a change and kept as one row; before, every visitor cost 60,000 rows and the free daily allowance was gone after some 85 visits. */
  changes() {
    if (this.pack) return this.pack; if (this.get("packed") === SEED_VERSION) { const r = this.get("pack"); if (r) return (this.pack = r); }
    const extra = new Map(this.sql.exec("SELECT * FROM extra").toArray().map((r) => [r.id, r])), places = [], gone = [], left = new Set(SEED.map((_, i) => i + 1));
    for (const x of this.all()) { left.delete(x.id); const s = SEED[x.id - 1]; if (x.status === "removed") { if (s && s.status !== "removed") gone.push(x.id); continue; } const e = extra.get(x.id), now = open(x.id, x, JSON.parse(e?.tags || "{}"), e?.links); if (!s || s.status === "removed" || JSON.stringify(open(x.id, s, s.tags, s.links)) !== JSON.stringify(now)) places.push(now); }
    gone.push(...left); this.pack = { lastCheck: this.get("lastCheck") || null, places, gone }; if (JSON.stringify(this.pack).length < 1.8e6) { this.set("pack", this.pack); this.set("packed", SEED_VERSION); } return this.pack;
  }
  stale() { this.pack = null; this.set("packed", 0); }
  /** The trams and buses of the next minutes in one square. The store itself reads and writes nothing for this. */
  async rides(x, y) {
    try { const r = await fetch(this.env.RIDES_URL || ask(x, y), { headers: { "user-agent": AGENT }, signal: AbortSignal.timeout(8000) }); if (!r.ok) throw new Error(`answered ${r.status}`); return trips(await r.json()); } catch (e) { console.error("timetable", e.message); return { at: Math.round(Date.now() / 1000), trips: null }; }
  }
  /** How busy the roads are now, 0 to 1, from the open road sensors of Agentschap Wegen en Verkeer. Read at most every ten minutes, and only when somebody looks. */
  async traffic() {
    const had = this.get("traffic"); if (had && Date.now() - had.at < 600000) return had;
    let cars = null; try { const r = await fetch("http://miv.opendata.belfla.be/miv/verkeersdata", { signal: AbortSignal.timeout(8000) }); if (r.ok) cars = busyRoads(await r.text()); } catch (e) { console.error("road sensors", e.message); }
    const now = { at: Date.now(), cars }; this.set("traffic", now); return now;
  }
  /** A newer starting list on a store that is already in use: place n of the list is place n of the store. What the admin changed stays as it is. */
  upgrade() {
    const mine = new Set(this.sql.exec("SELECT changes FROM batches WHERE undone_at IS NULL").toArray().flatMap((b) => JSON.parse(b.changes).map((c) => c.id))), had = new Set(this.sql.exec("SELECT id FROM places").toArray().map((r) => r.id)), old = this.get("seedSize") || 11766;
    SEED.forEach((x, i) => {
      let id = i + 1; if (mine.has(id) && id <= old) return;
      if (had.has(id) && id <= old) this.write(id, { address: "", hours: "", website: "", status: "open", ...x }); else id = this.insert(x); // the next free number, so a place the admin added keeps its own
      this.sql.exec("UPDATE places SET checked_at=?, result=?, osm=? WHERE id=?", x.checkedAt || 0, x.result || "never", x.osm || "", id); this.sql.exec("INSERT OR REPLACE INTO extra (id,tags,links) VALUES (?,?,?)", id, JSON.stringify(x.tags || {}), x.links || 0);
    });
    this.set("seedVersion", SEED_VERSION); this.set("seedSize", SEED.length);
  }
  get(k) { const r = this.sql.exec("SELECT v FROM meta WHERE k=?", k).toArray()[0]; return r ? JSON.parse(r.v) : null; }
  set(k, v) { this.sql.exec("INSERT OR REPLACE INTO meta VALUES (?,?)", k, JSON.stringify(v)); }
  row(id) { const r = this.sql.exec("SELECT * FROM places WHERE id=?", id).toArray()[0]; return r && { ...r, cats: JSON.parse(r.cats) }; }
  all() { return this.sql.exec("SELECT * FROM places ORDER BY id").toArray().map((r) => ({ ...r, cats: JSON.parse(r.cats) })); }
  insert(x) {
    return this.sql.exec("INSERT INTO places (name,cats,lat,lng,address,hours,website,status) VALUES (?,?,?,?,?,?,?,?) RETURNING id", x.name, JSON.stringify(x.cats), x.lat, x.lng, x.address || "", x.hours || "", x.website || "", x.status || "open").one().id;
  }
  write(id, x) { this.sql.exec("UPDATE places SET name=?,cats=?,lat=?,lng=?,address=?,hours=?,website=?,status=? WHERE id=?", x.name, JSON.stringify(x.cats), x.lat, x.lng, x.address, x.hours, x.website, x.status, id); }

  adminData() {
    return {
      places: this.all(),
      suggestions: this.sql.exec("SELECT * FROM suggestions WHERE state='open' ORDER BY id").toArray().map((s) => ({ ...s, change: JSON.parse(s.change) })),
      batches: this.sql.exec("SELECT id,label,created_at,undone_at,changes FROM batches ORDER BY id DESC LIMIT 50").toArray().map(({ changes, ...b }) => ({ ...b, count: JSON.parse(changes).length })),
      check: { left: this.get("left") || 0, last: this.get("lastCheck"), error: this.get("checkError") },
    };
  }

  mayTry(who) { this.sql.exec("DELETE FROM tries WHERE at<?", Date.now() - 9e5); return this.sql.exec("SELECT COUNT(*) n FROM tries WHERE who=?", who).one().n < 10; }
  failed(who) { this.sql.exec("INSERT INTO tries VALUES (?,?)", who, Date.now()); }

  // ---------- batches ----------
  /** Applies every operation or none. With dry = true nothing is kept and only the before/after list comes back. */
  batch({ ops, label }, dry) {
    if (!Array.isArray(ops) || !ops.length) return { error: "There is nothing to change" };
    if (ops.length > MAX_OPS) return { error: `A batch can hold at most ${MAX_OPS} changes` };
    try {
      return this.ctx.storage.transactionSync(() => {
        const r = this.run(ops);
        if (r.errors.length) throw new Rollback({ error: r.errors[0].message, status: 422, extra: { errors: r.errors } });
        if (dry) throw new Rollback({ changes: r.changes, skipped: r.skipped, answered: r.answered.length });
        if (!r.changes.length && !r.answered.length) throw new Rollback({ error: "Nothing would change", status: 422, extra: { skipped: r.skipped } });
        const id = this.sql.exec("INSERT INTO batches (label,created_at,changes,answered) VALUES (?,?,?,?) RETURNING id", String(label || "Changes").slice(0, 120), Date.now(), JSON.stringify(r.changes), JSON.stringify(r.answered)).one().id; this.stale();
        return { id, changes: r.changes, skipped: r.skipped, answered: r.answered.length };
      });
    } catch (e) { if (e instanceof Rollback) return e.result; throw e; }
  }
  run(ops) {
    const first = new Map(), errors = [], skipped = [], answered = [];
    const pick = (x) => x && Object.fromEntries(FIELDS.map((k) => [k, x[k]]));
    const change = (i, id, set) => {
      const row = this.row(id);
      if (!row) return errors.push({ index: i, message: `Place ${id} does not exist` });
      const { value, errors: bad } = cleanPlace(set);
      if (bad.length) return errors.push({ index: i, message: `${row.name}: ${bad[0]}` });
      if (!first.has(id)) first.set(id, pick(row));
      this.write(id, { ...row, ...value });
    };
    const answer = (i, id, state) => {
      const s = this.sql.exec("SELECT * FROM suggestions WHERE id=? AND state='open'", id).toArray()[0];
      if (!s) { errors.push({ index: i, message: `Suggestion ${id} was already answered` }); return null; }
      this.sql.exec("UPDATE suggestions SET state=? WHERE id=?", state, id); answered.push(id); return s;
    };
    ops.forEach((o, i) => {
      if (o?.op === "update") change(i, o.id, o.set);
      else if (o?.op === "remove") change(i, o.id, { status: "removed" });
      else if (o?.op === "merge") {
        const keep = this.row(o.into), ids = (Array.isArray(o.ids) ? o.ids : []).filter((x) => x !== o.into), rest = ids.map((x) => this.row(x));
        if (!keep || !rest.length || rest.some((x) => !x)) return errors.push({ index: i, message: "Pick at least two existing places to merge" });
        const fill = (k) => keep[k] || rest.find((x) => x[k])?.[k] || "";
        change(i, o.into, { cats: [...new Set([keep, ...rest].flatMap((x) => x.cats))], address: fill("address"), hours: fill("hours"), website: fill("website") });
        ids.forEach((x) => change(i, x, { status: "removed" }));
      } else if (o?.op === "create") {
        const { value, errors: bad } = cleanPlace(o.set, { create: true });
        if (bad.length) return skipped.push({ index: i, name: String(o.set?.name || `Row ${i + 1}`), reason: bad[0] });
        const box = this.sql.exec("SELECT * FROM places WHERE status<>'removed' AND lat BETWEEN ? AND ? AND lng BETWEEN ? AND ?", value.lat - 0.001, value.lat + 0.001, value.lng - 0.001, value.lng + 0.001).toArray();
        if (box.some((x) => isSamePlace(x, value))) return skipped.push({ index: i, name: value.name, reason: "Already on the map" });
        first.set(this.insert(value), null);
      } else if (o?.op === "approve") { const s = answer(i, o.suggestion, "approved"); if (s) change(i, s.place_id, JSON.parse(s.change)); }
      else if (o?.op === "reject") answer(i, o.suggestion, "rejected");
      else errors.push({ index: i, message: "Unknown kind of change" });
    });
    const changes = [...first].map(([id, before]) => ({ id, before, after: pick(this.row(id)) })).filter((c) => JSON.stringify(c.before) !== JSON.stringify(c.after));
    return { changes, errors, skipped, answered };
  }
  undo(id) {
    const b = this.sql.exec("SELECT * FROM batches WHERE id=?", id).toArray()[0];
    if (!b) return { error: "That batch does not exist", status: 404 };
    if (b.undone_at) return { error: "That batch was already undone", status: 409 };
    const changes = JSON.parse(b.changes);
    const moved = changes.filter((c) => { const now = this.row(c.id); return !now || FIELDS.some((k) => JSON.stringify(now[k]) !== JSON.stringify(c.after[k])); });
    if (moved.length) return { error: `Undo the later batches first: ${moved[0].after.name} has changed since`, status: 409 };
    this.ctx.storage.transactionSync(() => {
      for (const c of changes) { if (c.before) this.write(c.id, c.before); else this.sql.exec("DELETE FROM places WHERE id=?", c.id); }
      for (const s of JSON.parse(b.answered)) this.sql.exec("UPDATE suggestions SET state='open' WHERE id=?", s);
      this.sql.exec("UPDATE batches SET undone_at=? WHERE id=?", Date.now(), id); this.stale();
    });
    return { ok: true, count: changes.length };
  }

  // ---------- fact check: small steps on an alarm, oldest check first ----------
  async startCheck(count) {
    if (this.get("left")) return { error: "A check is already running", status: 409 };
    this.set("left", count); this.set("checkError", null); this.set("retry", 0);
    await this.ctx.storage.setAlarm(Date.now() + 100);
    return { started: count };
  }
  async alarm() {
    const left = this.get("left") || 0;
    if (!left) return;
    const places = this.all().filter((x) => x.status !== "removed").sort((a, b) => a.checked_at - b.checked_at || a.id - b.id).slice(0, Math.min(STEP, left));
    try {
      if (places.length) {
        const res = await fetch(this.env.OVERPASS_URL, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded", "user-agent": "place-map-check/1.0" }, body: "data=" + encodeURIComponent(overpassQuery(places)), signal: AbortSignal.timeout(60_000) });
        if (!res.ok) throw new Error(`OpenStreetMap answered ${res.status}`);
        const data = await res.json();
        // Overpass can answer 200 with half the data and a remark; that must not count as a check
        if (!Array.isArray(data.elements) || data.remark) throw new Error("OpenStreetMap gave an incomplete answer");
        this.save(places, data.elements);
      }
      const next = places.length < STEP ? 0 : left - places.length;
      this.set("left", next); this.set("retry", 0); this.set("lastCheck", Date.now());
      if (next) await this.ctx.storage.setAlarm(Date.now() + 15_000); else this.stale(); // once, at the end of the check
    } catch (e) {
      const n = (this.get("retry") || 0) + 1;
      this.set("retry", n); this.set("checkError", String(e.message || e).slice(0, 200));
      if (n < 4) await this.ctx.storage.setAlarm(Date.now() + n * 60_000); else { this.set("left", 0); this.stale(); }
    }
  }
  save(places, elements) {
    this.set("checkError", null);
    this.ctx.storage.transactionSync(() => {
      for (const old of places) {
        const x = this.row(old.id); if (!x) continue;
        const r = compare(x, elements);
        // confirmed by Overture Maps: that OpenStreetMap does not know it says nothing
        if (r.result !== "confirmed" && x.result === "confirmed" && x.osm.startsWith("overture/")) Object.assign(r, { result: x.result, osm: x.osm });
        this.sql.exec("UPDATE places SET checked_at=?, result=?, osm=? WHERE id=?", Date.now(), r.result, r.osm || "", x.id);
        if (r.osm && Object.keys(r.tags).length) { const had = JSON.parse(this.sql.exec("SELECT tags FROM extra WHERE id=?", x.id).toArray()[0]?.tags || "{}"); this.sql.exec("INSERT INTO extra (id,tags) VALUES (?,?) ON CONFLICT(id) DO UPDATE SET tags=excluded.tags", x.id, JSON.stringify({ ...had, ...r.tags })); }
        this.sql.exec("DELETE FROM suggestions WHERE place_id=? AND state='open'", x.id);
        for (const s of r.suggestions) {
          const change = JSON.stringify(s.set);
          // a suggestion the admin refused does not come back
          if (this.sql.exec("SELECT 1 FROM suggestions WHERE place_id=? AND change=? AND state='rejected'", x.id, change).toArray().length) continue;
          this.sql.exec("INSERT INTO suggestions (place_id,kind,change,reason,osm,created_at) VALUES (?,?,?,?,?,?)", x.id, s.kind, change, s.reason, s.osm, Date.now());
        }
      }
    });
  }
}
