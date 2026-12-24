// Domo's live server, on Cloudflare's free plan: one small store per household that keeps a copy of what each person's app shows.
// It answers phones at once, shows a quick change (list, notes, reminders, dates, bills) to the whole family in a moment, and passes it on to Google.
// Google stays the owner of the data: whatever it answers replaces the copy here. If this server is gone, the app talks to Google directly.
import { DurableObject } from 'cloudflare:workers';
import { QUICK } from './changes.js';

const VERSION = 1; // app and server must speak the same one
const SECOND = 1000, DAY = 864e5;
const LOOK_EVERY = 10 * SECOND; // ask Google about one person at most this often
const PATIENCE = 45 * SECOND; // wait this long for one answer from Google
const RETRY = [2, 5, 15, 60, 300]; // seconds until the next try when Google does not answer
const KEEP = 30 * DAY; // copies nobody used for this long are wiped
// Google had a problem of its own: worth trying again. Anything else it says is a refusal.
const PASSING = /lock|timed? ?out|too many|try again|попробуй|quota|rate limit|temporar|unavailable|internal error|server error|exception|service /i;

export default {
  async fetch(request, env) {
    const url = new URL(request.url), origin = request.headers.get('Origin') || '', path = /^\/(api|ws)\/([\w-]{1,64})$/.exec(url.pathname);
    if (!path) return new Response('Domo live ' + VERSION + '\n', { status: url.pathname === '/' ? 200 : 404 });
    if (!env.ORIGINS.split(' ').includes(origin)) return new Response('Only for the Domo app\n', { status: 403 });
    const [, kind, home] = path, store = env.HOME.get(env.HOME.idFromName(home), { locationHint: 'eeur' });
    if (kind === 'ws') return request.headers.get('Upgrade') === 'websocket' ? store.fetch(request) : new Response(null, { status: 426 });
    const headers = { 'Access-Control-Allow-Origin': origin, Vary: 'Origin', 'Cache-Control': 'no-store', 'Content-Type': 'application/json; charset=utf-8' };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...headers, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' } });
    if (request.method !== 'POST') return new Response(null, { status: 405, headers });
    if (+request.headers.get('Content-Length') > 1e5) return new Response(null, { status: 413, headers });
    let q = null; try { q = JSON.parse(await request.text()); } catch {}
    return new Response(q?.v === VERSION && looksLikeLogin(q.token) ? await store.sync(home, q) : REFUSED, { headers });
  }
};

const REFUSED = JSON.stringify({ ok: false, google: true, v: VERSION }); // "ask Google yourself"
const looksLikeLogin = token => typeof token === 'string' && /^v1\..{4,400}$/.test(token);

/** A short fingerprint of some text: equal data, equal tag. */
function tagOf(text) {
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) { const c = text.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return 'L' + (b >>> 0).toString(36) + (a >>> 0).toString(36);
}
/** The parts of b that differ from a, each as a whole. */
function diff(a, b) {
  const out = {};
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) if (a[key] !== b[key] && JSON.stringify(a[key]) !== JSON.stringify(b[key])) out[key] = b[key] ?? null;
  return out;
}
const samePerson = (a, b) => a.slice(0, -3) === b.slice(0, -3); // a key is the login's fingerprint and the language: "….ru"

/** One household. Everything runs one step at a time; the lines between two awaits are never interrupted. */
export class Home extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql; this.people = new Map(); this.waiting = []; this.ids = {}; this.recent = [];
    this.sending = null; this.writes = 0; this.heard = 0; this.looking = new Map(); this.away = new Map(); this.strangers = [];
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); // answered without waking the store
    this.lives = this.sql.exec("SELECT 1 FROM sqlite_master WHERE name = 'people'").toArray().length > 0; if (this.lives) this.recall();
  }
  /** Tables appear only when Google has confirmed the first member of this household, so a made-up address leaves nothing behind. */
  settle() {
    if (this.lives) return; this.lives = true;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS people (key TEXT PRIMARY KEY, base TEXT, tag TEXT, asked INTEGER, used INTEGER);
      CREATE TABLE IF NOT EXISTS waiting (n INTEGER PRIMARY KEY, key TEXT, who TEXT, token TEXT, change TEXT, tries INTEGER);
      CREATE TABLE IF NOT EXISTS done (cid TEXT PRIMARY KEY, at INTEGER);
      CREATE TABLE IF NOT EXISTS ids (ours TEXT PRIMARY KEY, google TEXT, at INTEGER);
      CREATE TABLE IF NOT EXISTS refused (n INTEGER PRIMARY KEY, key TEXT, cid TEXT, about TEXT, error TEXT, at INTEGER);`);
  }
  recall() {
    // people: what Google last said about each person, with every finished change on top. view: the same with the waiting changes on top.
    this.people = new Map(this.sql.exec('SELECT * FROM people').toArray().map(p => [p.key, { base: JSON.parse(p.base), tag: p.tag, asked: p.asked, used: p.used, view: null }]));
    // waiting: changes on their way to Google, oldest first.
    this.waiting = this.sql.exec('SELECT * FROM waiting ORDER BY n').toArray().map(w => ({ ...w, change: JSON.parse(w.change), next: 0 }));
    this.ids = Object.fromEntries(this.sql.exec('SELECT ours, google FROM ids').toArray().map(r => [r.ours, JSON.parse(r.google)]));
    if (this.waiting.length) this.ctx.blockConcurrencyWhile(async () => { if (await this.ctx.storage.getAlarm() === null) await this.ctx.storage.setAlarm(Date.now() + SECOND); });
  }

  // ---------- phones ----------

  /** A phone's question: here are my changes (or none), what is the newest? */
  async sync(home, q) {
    const key = await this.keyOf(q), no = more => JSON.stringify({ ok: false, google: true, v: VERSION, ...more }); this.home = home;
    if (!this.people.has(key)) { if (Date.now() - this.away.get(key) < 30 * SECOND) return no({ elsewhere: true }); this.meet(key, q.token); return no({ meeting: true }); }
    return this.serve(key, q);
  }
  /** The same for a question sent as a request or over the open connection. n: its number, so the phone knows which question this answers. */
  async serve(key, q) {
    this.seen(key); if (this.waiting.length && !this.sending && Date.now() - this.waiting[0].next > 60 * SECOND) this.ctx.storage.setAlarm(Date.now()); // should never be needed
    const before = this.view(key), results = Array.isArray(q.changes) && q.changes.length ? this.touch(() => this.take(key, q)) : undefined;
    const stale = q.fresh ? !await this.fresh(key, q.token) || undefined : void this.look(key, q.token, { spread: true }); // stale: Google could not be asked
    return this.people.has(key) ? JSON.stringify({ n: q.n, ...this.answer(key, q.since, before, q.push), results, stale }) : REFUSED;
  }
  /** push: this phone got the change over its open connection a moment ago and needs only the confirmation. looking: newer data may follow, Google is being asked. */
  answer(key, since, before, push) {
    const now = this.view(key), out = { ok: true, v: VERSION, tag: now.tag, looking: this.looking.has(key) || undefined, ids: Object.fromEntries(this.recent), waiting: this.waiting.filter(w => samePerson(w.key, key)).map(w => w.change.cid) };
    if (now.tag === since) out.same = true; else if (push) out.pushed = true; else if (before?.tag === since) { out.from = since; out.patch = diff(before.state, now.state); } else out.state = now.state;
    const refused = this.sql.exec('SELECT * FROM refused WHERE key = ?', key).toArray();
    if (refused.length) { out.refused = refused.map(r => ({ cid: r.cid, about: r.about, error: r.error })); this.sql.exec('DELETE FROM refused WHERE key = ?', key); }
    return out;
  }
  /** Who is asking: only a fingerprint of the login is kept. The login itself stays here while that phone is connected or its change is on the way. */
  async keyOf(q) {
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(q.token)));
    return btoa(String.fromCharCode(...hash)).replace(/[+/=]/g, c => ({ '+': '-', '/': '_' })[c] || '') + (q.lang === 'ru' ? '.ru' : '.en');
  }
  seen(key) {
    const p = this.people.get(key), now = Date.now(); if (now - p.used < DAY) return;
    p.used = now; this.sql.exec('UPDATE people SET used = ? WHERE key = ?', now, key); if (!this.waiting.length) this.ctx.storage.setAlarm(now + KEEP + DAY);
  }

  // An open connection: changes made on other phones arrive over it at once, and this phone sends its own over it. Every message says who it is.
  async fetch(request) {
    const all = this.ctx.getWebSockets(), nameless = all.length < 60 ? [] : all.filter(ws => !ws.deserializeAttachment()?.key); // full: whoever never said who they are makes room
    nameless.forEach(ws => { try { ws.close(4000, 'who are you'); } catch {} }); if (all.length - nameless.length >= 60) return new Response(null, { status: 503 });
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server); server.serializeAttachment({ home: new URL(request.url).pathname.split('/')[2] });
    return new Response(null, { status: 101, webSocket: client });
  }
  async webSocketMessage(ws, text) {
    let q = null; try { q = typeof text === 'string' && text.length < 1e5 && JSON.parse(text); } catch {}
    const key = q?.v === VERSION && looksLikeLogin(q.token) && await this.keyOf(q), home = ws.deserializeAttachment()?.home;
    if (!key || !home) return ws.close(4000, 'who are you');
    this.home = home; ws.serializeAttachment({ home, key, token: q.token });
    if (!this.people.has(key)) { await this.meet(key, q.token); if (!this.people.has(key)) return ws.close(4001, 'not here'); }
    try { ws.send(await this.serve(key, q)); } catch {} // it may have hung up meanwhile
  }
  webSocketClose(ws, code) { try { ws.close(code >= 1000 && code < 5000 && ![1004, 1005, 1006, 1015].includes(code) ? code : 1000); } catch {} }
  webSocketError(ws) { try { ws.close(1011); } catch {} }
  phones() { return this.ctx.getWebSockets().flatMap(ws => { const a = ws.deserializeAttachment(); return a?.key ? [{ ws, key: a.key, token: a.token }] : []; }); }

  // ---------- what everybody sees ----------

  view(key) {
    const p = this.people.get(key); if (!p) return null;
    if (!p.view) { const state = this.waiting.reduce((S, w) => this.lay(S, key, w), p.base); p.view = { state, tag: tagOf(JSON.stringify(state)) }; }
    return p.view;
  }
  lay(S, key, w) {
    const author = this.people.get(w.key)?.base, name = author ? QUICK.nameFor(S, author) : x => x;
    try { return QUICK.apply(S, w.change, { who: name(author?.me || w.who), mine: samePerson(w.key, key), name }); } catch { return S; } // data in an unexpected shape: Google will bring it
  }
  /** Every step that alters what phones show goes through here: afterwards each connected phone gets what changed for that person. */
  touch(step, news = {}) {
    const phones = this.phones(), was = new Map(phones.map(p => [p.key, this.view(p.key)])), result = step();
    this.people.forEach(p => { p.view = null; });
    phones.forEach(({ ws, key }) => {
      const a = was.get(key), b = this.view(key); if (!a || !b) return;
      const mine = news.by && samePerson(news.by, key), told = mine ? news.tell : null; if (a.tag === b.tag && !told) return;
      try { ws.send(JSON.stringify({ v: VERSION, from: a.tag, tag: b.tag, patch: a.tag === b.tag ? {} : diff(a.state, b.state), ids: news.ids, ...told })); } catch {}
    });
    return result;
  }
  learn(key, base, tag, asked) {
    this.settle();
    const p = this.people.get(key) || { used: Date.now() }; Object.assign(p, { base, tag: tag || '', asked, view: null }); this.people.set(key, p);
    this.sql.exec('INSERT OR REPLACE INTO people (key, base, tag, asked, used) VALUES (?, ?, ?, ?, ?)', key, JSON.stringify(base), p.tag, asked, p.used);
  }
  /** Google no longer knows this login here: its copy goes, and the phone hears the reason from Google itself. */
  forget(key) {
    this.people.delete(key); this.sql.exec('DELETE FROM people WHERE key = ?', key);
    this.phones().forEach(p => { if (p.key === key) try { p.ws.close(4001, 'not here'); } catch {} });
  }

  // ---------- changes ----------

  /** Takes the changes this server can make; the phone sends the others to Google itself. */
  take(key, q) {
    const p = this.people.get(key);
    return q.changes.slice(0, 100).map(x => {
      const cid = String(x?.cid || ''); if (!/^[\w-]{8,40}$/.test(cid) || JSON.stringify(x.data || {}).length > 8000) return { cid, google: true };
      if (this.waiting.some(w => w.change.cid === cid) || this.sql.exec('SELECT 1 FROM done WHERE cid = ?', cid).toArray().length) return { cid, ok: true }; // sent twice
      const S = this.view(key).state, data = QUICK.renumber({ data: x.data || {} }, this.ids).data; let change = null;
      try { if (QUICK.takes(S, x.action, data)) change = QUICK.make(S, { cid, action: x.action, data, at: Date.now() }); } catch {}
      if (!change) return { cid, google: true };
      if (QUICK.done(S, change)) return { cid, ok: true }; // somebody was faster
      const w = { n: (this.waiting.at(-1)?.n || 0) + 1, key, who: p.base.me, token: q.token, change, tries: 0, next: 0 };
      this.sql.exec('INSERT INTO waiting (n, key, who, token, change, tries) VALUES (?, ?, ?, ?, ?, 0)', w.n, key, w.who, w.token, JSON.stringify(change));
      this.waiting.push(w); p.view = null; if (!this.sending) this.ctx.storage.setAlarm(Date.now());
      return { cid, ok: true };
    });
  }

  /** Wakes up to bring the waiting changes to Google, one after another; and, after a month without anybody, to clean up. */
  async alarm() {
    if (this.waiting.length) await (this.sending = this.deliver().finally(() => { this.sending = null; }));
    if (this.waiting.length) return this.ctx.storage.setAlarm(Math.max(Date.now(), this.waiting[0].next));
    if (this.reread) { this.lookAround(Date.now(), this.reread); this.reread = null; }
    const now = Date.now();
    this.sql.exec('DELETE FROM done WHERE at < ?', now - 2 * DAY); this.sql.exec('DELETE FROM ids WHERE at < ?', now - 7 * DAY); this.sql.exec('DELETE FROM refused WHERE at < ?', now - 7 * DAY);
    this.people.forEach((p, key) => { if (now - p.used > KEEP) this.forget(key); });
    if (this.people.size) this.ctx.storage.setAlarm(now + KEEP + DAY); else { await this.ctx.storage.deleteAll(); this.lives = false; }
  }
  async deliver() {
    for (let i = 0; i < 12 && this.waiting.length && this.waiting[0].next <= Date.now(); i++) { // Cloudflare allows 50 requests per run; one change takes up to 4
      const w = this.waiting[0]; try { await this.send(w); } catch (e) { console.error(e); if (this.waiting.includes(w)) this.later(w, null, true); }
    }
  }
  async send(w) {
    const p = this.people.get(w.key), c = w.change, lang = w.key.slice(-2), started = Date.now(), paid = c.action === 'fin' && c.data.op === 'bill_paid';
    // Paying a bill or leaving a note twice would really do it twice, so look first when in doubt.
    if (QUICK.once(c) && (w.tries || (paid && !(started - p?.asked < 15 * SECOND)))) {
      const j = await this.ask({ token: w.token, lang, action: 'state' });
      if (!j?.ok || !j.state) return this.later(w, j);
      if (QUICK.there(j.state, c)) return this.finish(w, j, started);
      if (this.isHome(j.state)) this.touch(() => this.learn(w.key, j.state, j.tag, started));
    }
    w.tries++; if (QUICK.once(c)) this.sql.exec('UPDATE waiting SET tries = ? WHERE n = ?', w.tries, w.n);
    this.writes++; const j = await this.ask({ ...c.data, token: w.token, lang, action: c.action }); this.writes++;
    if (j?.ok) this.finish(w, j, started); else this.later(w, j);
  }
  /** Google has it: the author's copy is now Google's answer, everybody else's gets the change for good. */
  finish(w, j, started) {
    const p = this.people.get(w.key), after = j.state || (p && j.notes ? { ...p.base, notes: j.notes } : null), ids = p && after ? QUICK.numbers(w.change, p.base, after) : {}, now = Date.now(), lang = w.key.slice(-2);
    if (QUICK.wrote(w.change)) this.reread = this.unnumbered(w.change, ids) ? 'all' : this.reread || lang; // others read it in their own language
    this.touch(() => {
      const author = p?.base, last = { ...w, change: QUICK.renumber(w.change, ids) };
      this.drop(w); this.sql.exec('INSERT OR REPLACE INTO done (cid, at) VALUES (?, ?)', w.change.cid, now);
      for (const [ours, google] of Object.entries(ids)) { this.ids[ours] = google; this.recent = [...this.recent, [ours, google]].slice(-30); this.sql.exec('INSERT OR REPLACE INTO ids (ours, google, at) VALUES (?, ?, ?)', ours, JSON.stringify(google), now); }
      if (Object.keys(ids).length) this.waiting.forEach(x => { const next = QUICK.renumber(x.change, ids); if (JSON.stringify(next) !== JSON.stringify(x.change)) { x.change = next; this.sql.exec('UPDATE waiting SET change = ? WHERE n = ?', JSON.stringify(next), x.n); } });
      const bases = [...this.people].filter(([key]) => key !== w.key || !j.state).map(([key, o]) => [key, o, this.lay(o.base, key, last)]);
      bases.forEach(([key, o, base]) => { if (JSON.stringify(base) !== JSON.stringify(o.base)) this.learn(key, base, o.tag, o.asked); });
      if (author && j.state) { if (this.isHome(j.state)) this.learn(w.key, j.state, j.tag, started); else this.forget(w.key); }
    }, { by: w.key, ids: Object.keys(ids).length ? ids : undefined, tell: { sent: [w.change.cid] } });
  }
  /** Did Google give no number to something new? Then everybody reads it again. */
  unnumbered(c, ids) { const known = QUICK.renumber(c, ids); return [known.id, ...(known.rows || []).map(r => r.id)].some(id => id !== undefined && QUICK.isTemp(id)); }
  /** No answer, or a passing problem at Google: try again later. A refusal: take the change back and tell its author why. */
  later(w, j, broken) {
    if (broken) w.tries++;
    const problem = !j || PASSING.test(j.error || ''), old = Date.now() - w.change.at;
    if (problem && (w.tries <= 8 || (!j && old < DAY && this.heard < w.change.at))) { w.next = Date.now() + RETRY[Math.min(Math.max(w.tries, 1), RETRY.length) - 1] * SECOND; return; }
    const base = this.people.get(w.key)?.base, told = { cid: w.change.cid, about: base ? QUICK.about(base, w.change) : '', error: problem ? '' : String(j.error || '').slice(0, 300) };
    const online = this.phones().some(p => samePerson(p.key, w.key));
    if (!online) this.sql.exec('INSERT INTO refused (key, cid, about, error, at) VALUES (?, ?, ?, ?, ?)', w.key, told.cid, told.about, told.error, Date.now());
    this.touch(() => this.drop(w), { by: w.key, tell: { refused: [told] } });
  }
  drop(w) { this.waiting = this.waiting.filter(x => x !== w); this.sql.exec('DELETE FROM waiting WHERE n = ?', w.n); }

  // ---------- Google ----------

  /** One request to Google. null: no clear answer (no connection, too slow, an error page). */
  async ask(body) {
    try {
      const r = await fetch(this.env.GOOGLE, { method: 'POST', body: JSON.stringify(body), signal: AbortSignal.timeout(PATIENCE) }), j = JSON.parse(await r.text());
      if (typeof j?.ok !== 'boolean') return null;
      this.heard = Date.now(); return j;
    } catch { return null; }
  }
  isHome(state) { return String(state?.household?.id) === this.home; }

  /** Refreshes one person's copy in the background. An answer that crossed one of our own changes is not used: it may be older than the change. */
  look(key, token, { spread = false, force = false } = {}) {
    if (this.looking.has(key)) return this.looking.get(key);
    const p = this.people.get(key), started = Date.now(); if (!p || this.sending || (!force && started - p.asked < LOOK_EVERY)) return null;
    const run = (async () => {
      const writes = this.writes, j = await this.ask({ token, lang: key.slice(-2), action: 'state', since: p.tag || undefined });
      if (!j || this.people.get(key) !== p) return;
      if (!j.ok) { if (!PASSING.test(j.error || '')) this.forget(key); return; }
      if (writes !== this.writes) return;
      if (j.same) { p.asked = started; return; }
      if (!this.isHome(j.state)) return this.forget(key);
      this.touch(() => this.learn(key, j.state, j.tag, started));
      if (spread) this.lookAround(started);
    })().finally(() => this.looking.delete(key));
    this.looking.set(key, run); return run;
  }
  /** Something changed at Google: the other people looking at Domo right now see it too. except: a language that has it already. */
  lookAround(since, except) { const met = new Set(); this.phones().forEach(({ key, token }) => { if (met.has(key) || key.endsWith('.' + except) || !(this.people.get(key)?.asked < since)) return; met.add(key); this.look(key, token, { force: true }); }); }
  /** After a phone changed something at Google itself (a voice command, a receipt): waits until this copy has it. false: Google did not answer in time. */
  async fresh(key, token) {
    const since = Date.now(), old = () => this.people.get(key)?.asked < since; this.lookAround(since);
    let timer; const enough = new Promise(done => { timer = setTimeout(done, 20 * SECOND); });
    for (let i = 0; i < 4 && old() && Date.now() - since < 20 * SECOND; i++) await Promise.race([this.sending || this.look(key, token, { force: true }), enough]);
    clearTimeout(timer); return !old();
  }
  /** Somebody new: Google says who it is and whether this is their household. */
  async meet(key, token) {
    const busy = this.looking.get(key); if (busy) return busy;
    const now = Date.now(); this.strangers = this.strangers.filter(t => now - t < 60 * SECOND); if (this.strangers.push(now) > 20) return;
    const run = (async () => {
      for (let i = 0; i < 3; i++) {
        const started = Date.now(), writes = this.writes, j = await this.ask({ token, lang: key.slice(-2), action: 'state' });
        if (!j?.ok || !j.state) return;
        if (!this.isHome(j.state)) { this.away.set(key, Date.now()); return; }
        if (writes === this.writes || i === 2) return this.touch(() => this.learn(key, j.state, j.tag, started));
      }
    })().finally(() => this.looking.delete(key));
    this.looking.set(key, run); return run;
  }
}
