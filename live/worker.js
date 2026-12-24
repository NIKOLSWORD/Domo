// Domo's live server, on Cloudflare's free plan: one small store per household that keeps a copy of what each person's app shows.
// It answers phones at once, shows a quick change (list, notes, reminders, dates, bills) to the whole family in a moment, and passes it on to Google.
// Google stays the owner of the data: whatever it answers replaces the copy here. If this server is gone, the app talks to Google directly.
import { DurableObject } from 'cloudflare:workers';
import { QUICK } from './changes.js';

const VERSION = 1; // app and server must speak the same one
const SECOND = 1000, MINUTE = 60 * SECOND, HOUR = 60 * MINUTE, DAY = 24 * HOUR;
const TRUST = 36 * HOUR; // a copy is shown only to somebody Google has confirmed within this time
const LOOK_EVERY = 10 * SECOND; // ask Google about one person at most this often
const FRESH = 15 * SECOND; // a copy this new is as good as asking
const SURE = 4 * MINUTE; // Google's short answer "nothing new" can be wrong after hours: with an older copy ask for everything
const PATIENCE = 45 * SECOND; // wait this long for one answer from Google
const CUT = 15 * SECOND; // no clear answer from Google for this long: the phones are told to ask it themselves
const AGAIN = [2, 5, 60, 60, 300]; // seconds until the next try with a change that Google cannot digest
const HELD = 30 * SECOND; // a note or a payment that waited longer than this may have been brought to Google by its phone: look first. The phones do that after a minute
const LATE = 2 * MINUTE; // a change that waited longer than this might undo something newer: look first
const MEMORY = 14 * DAY; // what became of each change is remembered this long; the phones keep theirs for 10 days
const KEEP = 30 * DAY; // copies nobody used for this long are wiped
const SPARE = DAY; // by the way, not to the minute
const ROOM = 60, EACH = 5; // open connections: in all, and for one login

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
    return new Response(q?.v === VERSION && looksLikeLogin(q.token) ? await store.sync(q) : askGoogle(), { headers });
  }
};

const askGoogle = why => JSON.stringify({ ok: false, google: true, v: VERSION, ...why }); // the phone asks Google itself
const looksLikeLogin = token => typeof token === 'string' && /^v1\..{4,400}$/.test(token);
const names = x => (Array.isArray(x) ? x : []).slice(0, 200).map(String);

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
/** Who belongs to the household, as one person's copy tells it. */
const family = S => JSON.stringify([[...(S?.household?.members || [])].sort(), !!S?.household?.paused]);

/** One household. Everything runs one step at a time; the lines between two awaits are never interrupted. */
export class Home extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.home = ctx.id.name; // known also when it wakes up by itself
    this.sql = ctx.storage.sql; this.people = new Map(); this.waiting = []; this.ids = {}; this.recent = []; this.mute = null;
    this.sending = null; this.flying = null; this.writes = 0; this.heard = 0; this.reread = null; this.recheck = false;
    this.looking = new Map(); this.away = new Map(); this.strangers = [];
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); // answered without waking the store
    this.lives = this.sql.exec("SELECT 1 FROM sqlite_master WHERE name = 'people'").toArray().length > 0; if (this.lives) this.recall();
  }
  /** Tables appear only when Google has confirmed the first member of this household, so a made-up address leaves nothing behind. */
  settle() {
    if (this.lives) return; this.lives = true;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS people (key TEXT PRIMARY KEY, base TEXT, tag TEXT, asked INTEGER, used INTEGER);
      CREATE TABLE IF NOT EXISTS waiting (n INTEGER PRIMARY KEY, key TEXT, who TEXT, token TEXT, change TEXT, tries INTEGER, next INTEGER, sent INTEGER);
      CREATE TABLE IF NOT EXISTS done (cid TEXT PRIMARY KEY, at INTEGER);
      CREATE TABLE IF NOT EXISTS refused (cid TEXT PRIMARY KEY, about TEXT, error TEXT, at INTEGER);
      CREATE TABLE IF NOT EXISTS ids (ours TEXT PRIMARY KEY, google TEXT, at INTEGER);
      CREATE TABLE IF NOT EXISTS facts (name TEXT PRIMARY KEY, value TEXT);`);
    this.ctx.storage.setAlarm(Date.now() + KEEP + SPARE);
  }
  recall() {
    // people: what Google last said about each person, with every finished change on top. asked: when Google last confirmed this person, 0: it has to do so again first. view: the same with the waiting changes on top.
    this.people = new Map(this.sql.exec('SELECT * FROM people').toArray().map(p => [p.key, { ...p, base: JSON.parse(p.base), stored: p.asked, tried: 0, after: 0, missed: false, view: null }]));
    // waiting: changes on their way to Google. n: when it came, which is also its place. sent: it may have reached Google already.
    this.waiting = this.sql.exec('SELECT * FROM waiting ORDER BY n').toArray().map(w => ({ ...w, change: JSON.parse(w.change) }));
    // ids: our numbers and Google's, for changes that still use ours. recent: the newest of them, told to every phone.
    const ids = this.sql.exec('SELECT ours, google FROM ids ORDER BY at').toArray().map(r => [r.ours, JSON.parse(r.google)]); this.ids = Object.fromEntries(ids); this.recent = ids.slice(-30);
    // mute: since when Google gives no clear answer.
    this.mute = JSON.parse(this.sql.exec("SELECT value FROM facts WHERE name = 'mute'").toArray()[0]?.value || 'null');
    if (this.waiting.length) this.ctx.blockConcurrencyWhile(async () => { if (await this.ctx.storage.getAlarm() === null) await this.ctx.storage.setAlarm(Date.now() + SECOND); });
  }

  // ---------- phones ----------

  /** A phone's question: here are my changes (or none), what is the newest? */
  async sync(q) {
    const key = await this.keyOf(q); if (this.known(key)) return this.serve(key, q);
    if (Date.now() - this.away.get(key) < 30 * SECOND) return askGoogle({ elsewhere: true });
    void this.meet(key, q.token); return askGoogle({ meeting: true });
  }
  /** Has Google confirmed this person here lately? */
  known(key) { return Date.now() - this.people.get(key)?.asked < TRUST; }
  /**
   * The same for a question sent as a request or over the open connection. q.n: its number, so the phone knows which question this answers.
   * q.changes: new changes. q.mine: changes this server has taken and the phone has heard nothing about since. q.back: changes the phone wants to bring to Google itself.
   * q.fresh: this phone changed something at Google directly. q.people: and that was about who may see what.
   */
  async serve(key, q) {
    const p = this.people.get(key), now = Date.now(); if (now - p.used > DAY) { p.used = now; this.sql.exec('UPDATE people SET used = ? WHERE key = ?', now, key); }
    if (this.waiting.length && !this.sending && now - this.next() > MINUTE) this.ctx.storage.setAlarm(now); // should never be needed
    if (q.people) this.people.forEach((o, k) => { if (!samePerson(k, key)) this.doubt(o, k); });
    const before = this.view(key), back = names(q.back).length ? this.touch(() => this.giveBack(key, names(q.back))) : undefined, changes = Array.isArray(q.changes) ? q.changes.slice(0, 100) : [], results = changes.length ? this.touch(() => this.take(key, q.token, changes)) : undefined;
    const stale = q.fresh ? !await this.fresh(key, q.token) || undefined : void this.look(key, q.token, { spread: true }); // stale: Google could not be asked
    return this.known(key) ? JSON.stringify({ n: q.n, ...this.answer(key, q, before, changes, back), results, back, stale }) : askGoogle({ meeting: this.people.has(key) || undefined });
  }
  /** q.push: this phone got the change over its open connection a moment ago and needs only the confirmation. looking: newer data may follow, Google is being asked. */
  answer(key, q, before, changes, back) {
    const now = this.view(key), out = { ok: true, v: VERSION, tag: now.tag, cut: this.cut() || undefined, looking: this.looking.has(key) || undefined, ids: Object.fromEntries(this.recent), waiting: this.waiting.filter(w => samePerson(w.key, key)).map(w => w.change.cid) };
    if (now.tag === q.since) out.same = true; else if (q.push) out.pushed = true; else if (before?.tag === q.since) { out.from = q.since; out.patch = diff(before.state, now.state); } else out.state = now.state;
    // What became of its changes: at Google, refused, or unknown here (then the phone sends them again).
    const mine = names(q.mine), all = JSON.stringify([...mine, ...names(changes.map(x => x?.cid))]), among = 'WHERE cid IN (SELECT value FROM json_each(?))'; if (all === '[]') return out;
    const sent = this.sql.exec('SELECT cid FROM done ' + among, all).toArray().map(r => r.cid), refused = this.sql.exec('SELECT cid, about, error FROM refused ' + among, all).toArray();
    const known = new Set([...sent, ...refused.map(r => r.cid), ...this.waiting.map(w => w.change.cid), ...(back || []).map(b => b.cid)]), lost = mine.filter(cid => !known.has(cid));
    return { ...out, sent: sent.length ? sent : undefined, refused: refused.length ? refused : undefined, lost: lost.length ? lost : undefined };
  }
  /** Who is asking: only a fingerprint of the login is kept. The login itself stays here while that phone is connected or its change is on the way. */
  async keyOf(q) {
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(q.token)));
    return btoa(String.fromCharCode(...hash)).replace(/[+/=]/g, c => ({ '+': '-', '/': '_' })[c] || '') + (q.lang === 'ru' ? '.ru' : '.en');
  }

  // An open connection: changes made on other phones arrive over it at once, and this phone sends its own over it. Every message says who it is.
  async fetch() {
    const all = this.open(), nameless = all.filter(c => !c.key).sort((a, b) => a.at - b.at), over = all.length + 1 - ROOM;
    if (over > nameless.length) return new Response(null, { status: 503 }); if (over > 0) nameless.slice(0, over).forEach(c => this.hang(c.ws, 4000, 'who are you')); // full: whoever never said who they are makes room
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server); server.serializeAttachment({ at: Date.now() });
    return new Response(null, { status: 101, webSocket: client });
  }
  async webSocketMessage(ws, text) {
    let q = null; try { q = typeof text === 'string' && text.length < 1e5 && JSON.parse(text); } catch {}
    const key = q?.v === VERSION && looksLikeLogin(q.token) && await this.keyOf(q); if (!key) return this.hang(ws, 4000, 'who are you');
    for (let i = 0; i < 2 && !this.known(key); i++) await this.meet(key, q.token);
    const a = ws.deserializeAttachment() || {}; if (a.gone) return; if (!this.known(key)) return this.hang(ws, 4001, 'not here');
    if (a.key !== key || a.token !== q.token) { ws.serializeAttachment({ at: a.at, key, token: q.token }); this.phones().filter(c => c.key === key).sort((x, y) => y.at - x.at).slice(EACH).forEach(c => this.hang(c.ws, 4002, 'enough')); }
    const answer = await this.serve(key, q); try { ws.send(answer); } catch {} // it may have hung up meanwhile
  }
  webSocketClose(ws, code) { try { ws.close(code >= 1000 && code < 5000 && ![1004, 1005, 1006, 1015].includes(code) ? code : 1000); } catch {} }
  webSocketError(ws) { try { ws.close(1011); } catch {} }
  /** The connections that count. Somebody who is told to go may ignore it: that one is marked and hears nothing more. */
  open() { return this.ctx.getWebSockets().flatMap(ws => { const a = ws.deserializeAttachment(); return a?.gone || ws.readyState !== 1 ? [] : [{ at: 0, ...a, ws }]; }); }
  phones() { return this.open().filter(c => c.key); }
  hang(ws, code, why) { try { ws.serializeAttachment({ gone: 1 }); ws.close(code, why); } catch {} }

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
    const phones = this.phones(), was = new Map(phones.map(c => [c.key, this.view(c.key)])), result = step(), told = new Set();
    this.people.forEach(p => { p.view = null; });
    phones.forEach(({ ws, key }) => {
      const p = this.people.get(key), a = was.get(key), b = this.view(key); if (!a || !b) return;
      if (!this.known(key)) { p.missed = true; return; } // nothing until Google has confirmed this person again
      const tell = news.by && samePerson(news.by, key) ? news.tell : null, full = p.missed; if (a.tag === b.tag && !tell && !full) return; if (full) told.add(p);
      try { ws.send(JSON.stringify({ v: VERSION, tag: b.tag, ...(full ? { state: b.state } : { from: a.tag, patch: a.tag === b.tag ? {} : diff(a.state, b.state) }), ids: news.ids, ...tell })); } catch {}
    });
    told.forEach(p => { p.missed = false; });
    if (this.recheck) { this.recheck = false; this.lookAround(1); } // those who have to be confirmed
    return result;
  }
  /** Google has said something new about this person. at: when it was asked. */
  learn(key, base, tag, at) {
    this.settle();
    const old = this.people.get(key), p = old || { used: Date.now(), asked: 0, tried: 0, after: 0, missed: false }, moved = old && family(old.base) !== family(base);
    Object.assign(p, { base, tag: tag || '', asked: at < p.after ? p.asked : at, view: null }); p.stored = p.asked; this.people.set(key, p);
    this.sql.exec('INSERT OR REPLACE INTO people (key, base, tag, asked, used) VALUES (?, ?, ?, ?, ?)', key, JSON.stringify(base), p.tag, p.asked, p.used);
    if (moved) { this.people.forEach((o, k) => { if (k !== key) this.doubt(o, k); }); this.recheck = true; } // somebody came or went
  }
  /** Google has confirmed this person, and there is nothing new. */
  confirm(key, p, at) { p.asked = at; if (at - p.stored > HOUR) { p.stored = at; this.sql.exec('UPDATE people SET asked = ? WHERE key = ?', at, key); } if (p.missed) this.touch(() => {}); }
  /** What this person may see could have changed: nothing more from here until Google has confirmed it. */
  doubt(p, key) { p.after = Date.now(); if (p.asked === 0) return; p.asked = p.stored = 0; this.sql.exec('UPDATE people SET asked = 0 WHERE key = ?', key); }
  /** Google no longer knows this login here: both copies go, and the phone hears the reason from Google itself. */
  forget(key) {
    [...this.people.keys()].filter(k => samePerson(k, key)).forEach(k => this.wipe(k));
    this.phones().forEach(c => { if (samePerson(c.key, key)) this.hang(c.ws, 4001, 'not here'); });
  }
  wipe(key) { this.people.delete(key); this.sql.exec('DELETE FROM people WHERE key = ?', key); }

  // ---------- changes ----------

  /** Takes the changes this server can make; the phone sends the others to Google itself. x.age: made this long ago. x.was, x.had: what its author saw. x.doubt: the phone may have brought it to Google already. */
  take(key, token, changes) {
    const p = this.people.get(key), now = Date.now(), cut = this.cut();
    return changes.map(x => {
      const cid = String(x?.cid || ''), google = { cid, google: true }; if (!/^[\w-]{8,40}$/.test(cid) || JSON.stringify(x).length > 9000) return google;
      if (this.waiting.some(w => w.change.cid === cid) || ['done', 'refused'].some(t => this.sql.exec(`SELECT 1 FROM ${t} WHERE cid = ?`, cid).toArray().length)) return { cid, ok: true }; // sent twice
      if (cut) return google;
      const S = this.view(key).state, { data } = QUICK.renumber({ data: x.data || {} }, this.ids), at = now - Math.min(Math.max(+x.age || 0, 0), KEEP); let c = null;
      try { if (QUICK.takes(S, x.action, data)) c = QUICK.make(S, { cid, action: x.action, data, at }); } catch {}
      if (!c) return google;
      if (x.was === null || Array.isArray(x.was)) c.was = x.was; if (Array.isArray(x.had)) c.had = x.had; c = QUICK.renumber(c, this.ids);
      if (now - at > LATE && now - p.asked < FRESH && QUICK.fits(S, c) === 'clash') { this.told(key, c, 'late'); return { cid, ok: true }; }
      const w = { n: Math.max(now, (this.waiting.at(-1)?.n || 0) + 1), key, who: p.base.me, token, change: c, tries: 0, next: 0, sent: x.doubt ? 1 : 0 };
      this.sql.exec('INSERT INTO waiting (n, key, who, token, change, tries, next, sent) VALUES (?, ?, ?, ?, ?, 0, 0, ?)', w.n, key, w.who, w.token, JSON.stringify(c), w.sent);
      this.waiting.push(w); p.view = null; if (!this.sending) this.ctx.storage.setAlarm(now);
      return { cid, ok: true };
    });
  }
  /** Google cannot be reached from here: the phone brings these there itself. One that is being sent right now stays. */
  giveBack(key, cids) { return this.waiting.filter(w => w !== this.flying && samePerson(w.key, key) && cids.includes(w.change.cid)).map(w => { this.drop(w); return { cid: w.change.cid, tried: w.sent || w.tries ? 1 : 0 }; }); }
  drop(w) { this.waiting = this.waiting.filter(x => x !== w); this.sql.exec('DELETE FROM waiting WHERE n = ?', w.n); }

  /** Wakes up to bring the waiting changes to Google, one after another; and, after a month without anybody, to clean up. */
  async alarm() {
    if (this.waiting.length) await (this.sending = this.deliver().finally(() => { this.sending = this.flying = null; }));
    const now = Date.now(), next = this.next(), except = this.reread;
    if (except && next > now) { this.reread = null; this.lookAround(now, except); }
    if (this.waiting.length) return this.ctx.storage.setAlarm(Math.max(now, next));
    for (const t of ['done', 'refused', 'ids']) this.sql.exec(`DELETE FROM ${t} WHERE at < ?`, now - MEMORY);
    this.people.forEach((p, key) => { if (now - p.used > KEEP) this.wipe(key); });
    if (this.people.size) return this.ctx.storage.setAlarm(Math.max(now, Math.min(...[...this.people.values()].map(p => p.used)) + KEEP) + SPARE);
    this.ids = {}; this.recent = []; this.mute = null; await this.ctx.storage.deleteAll(); this.lives = false;
  }
  async deliver() {
    for (let i = 0; i < 8; i++) { // Cloudflare allows 50 requests per run; one change takes up to 4
      const now = Date.now(), w = this.next() <= now && this.free().filter(w => w.next <= now).sort((a, b) => a.tries - b.tries || a.n - b.n)[0]; if (!w) return;
      this.flying = w; try { await this.send(w); } catch (e) { console.error(e); if (this.waiting.includes(w)) this.failed(w, { ok: false, error: 'server error' }, now); }
    }
  }
  /** The changes that may go now: in order, but one that keeps failing holds up only what concerns the same thing. */
  free() {
    const out = [], held = [];
    for (const w of this.waiting) { if (!held.some(h => QUICK.meets(h.change, w.change))) { out.push(w); if (w.tries < 3) break; } held.push(w); }
    return out;
  }
  /** When to go on. While Google is silent, the pauses grow with the silence. */
  next() { const m = this.mute, hold = m ? m.last + Math.min(Math.max((m.last - m.since) / 2, 2 * SECOND), 5 * MINUTE) : 0; return this.waiting.length ? Math.max(hold, Math.min(...this.free().map(w => w.next))) : Infinity; }

  async send(w) {
    const c = w.change, lang = w.key.slice(-2), started = Date.now(), p = this.people.get(w.key), once = QUICK.once(c), late = started - c.at > LATE, paid = QUICK.isPaid(c); let j = null, S = null;
    if (QUICK.unnumbered(c)) return this.refuse(w, ''); // the new thing it is about never reached Google
    // Leaving a note or paying a bill twice would really do it twice, and an old change may undo something newer: look first.
    const copy = started - p?.asked < FRESH ? p.base : null;
    if ((once && (w.sent || started - w.n > HELD)) || w.tries > 1 || !p || (c.was !== undefined && (late || paid) && !copy)) { // !p: its author has left this household meanwhile
      const note = c.action === 'note_add'; j = await this.ask({ token: w.token, lang, ...(note ? { action: 'note_del', id: 'none' } : { action: 'state' }) }); // the notes as they were written, not translated
      if (!j?.ok) return this.failed(w, j, started);
      if (j.state && !this.isHome(j.state)) { this.forget(w.key); return this.refuse(w, ''); }
      S = j.state || { ...p?.base, notes: j.notes };
    } else if (late || paid) S = copy;
    const fit = S ? QUICK.fits(S, c) : 'ok';
    if (fit === 'done') return this.finish(w, j || {}, started);
    if (fit === 'clash') { if (j?.state) { this.touch(() => this.learn(w.key, j.state, j.tag, started)); this.lookAround(started); } return this.refuse(w, 'late'); }
    if (once) { w.sent = 1; this.sql.exec('UPDATE waiting SET sent = 1, next = ? WHERE n = ?', started + PATIENCE + FRESH, w.n); } // if this server restarts now, it waits until Google must be through
    this.writes++; j = await this.ask({ ...c.data, token: w.token, lang, action: c.action }); this.writes++;
    if (j?.ok) this.finish(w, j, started); else this.failed(w, j, started);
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
  /** No answer, or a passing problem at Google: try again later. A refusal: take the change back. */
  failed(w, j, started) {
    if (j && !QUICK.passing(j.error)) { this.refuse(w, String(j.error || '').slice(0, 300)); void this.look(w.key, w.token, { force: true }); return; } // is this person still here, and with the same rights?
    const works = !!j || this.heard >= started, now = Date.now(); // Google answers other questions: the trouble is this change
    w.tries = works ? w.tries + 1 : Math.max(w.tries, Math.min(w.tries + 1, 2)); if (works ? w.tries >= 8 : now - w.n > DAY) return this.refuse(w, '');
    w.next = now + (j === undefined && QUICK.once(w.change) ? FRESH : AGAIN[Math.min(w.tries, AGAIN.length) - 1] * SECOND); // undefined: Google may still be busy with it
    this.sql.exec('UPDATE waiting SET tries = ?, next = ? WHERE n = ?', w.tries, w.next, w.n);
  }
  /** Takes a change back. error: Google's words, 'late': somebody was there meanwhile, '': it could not be saved. */
  refuse(w, error) { const tell = { refused: [this.told(w.key, w.change, error)] }; this.touch(() => this.drop(w), { by: w.key, tell }); }
  /** Remembered until its author has certainly heard it. */
  told(key, c, error) {
    const base = this.people.get(key)?.base, about = base ? QUICK.about(base, c) : '';
    this.sql.exec('INSERT OR REPLACE INTO refused (cid, about, error, at) VALUES (?, ?, ?, ?)', c.cid, about, error, Date.now()); return { cid: c.cid, about, error };
  }

  // ---------- Google ----------

  /** One request to Google. null: no clear answer (an error page). undefined: none at all, perhaps it is still busy with it. */
  async ask(body) {
    const started = Date.now(), stop = new AbortController(), timer = setTimeout(() => stop.abort(), PATIENCE); let j;
    try { const r = await fetch(this.env.GOOGLE, { method: 'POST', body: JSON.stringify(body), signal: stop.signal }); j = null; const x = JSON.parse(await r.text()); if (typeof x?.ok === 'boolean' && (x.ok || !QUICK.usedUp(x.error))) j = x; }
    catch {} finally { clearTimeout(timer); } // a timer left running would keep this server awake, and that time is limited
    this.reach(!!j, started); return j;
  }
  /** Keeps count of how long Google has been silent. */
  reach(clear, started) {
    const now = Date.now(), was = this.cut(), m = this.mute; if (clear) this.heard = now; if (clear && !m) return;
    this.mute = clear ? null : { since: m && now - m.last < 10 * MINUTE ? m.since : Math.max(started, this.heard), last: now };
    if (this.lives) this.sql.exec("INSERT OR REPLACE INTO facts (name, value) VALUES ('mute', ?)", JSON.stringify(this.mute));
    if (this.cut() !== was) this.phones().forEach(c => { try { c.ws.send(JSON.stringify({ v: VERSION, cut: !was })); } catch {} });
    if (clear && this.waiting.length && !this.sending) this.ctx.storage.setAlarm(now); // it is back: go on
  }
  /** Is this server cut off from Google? Then the phones ask Google themselves and bring it their changes. */
  cut() { const m = this.mute; return !!m && m.last - m.since > CUT && Date.now() - m.last < 10 * MINUTE; }
  isHome(state) { return String(state?.household?.id) === this.home; }

  /** Refreshes one person's copy in the background. An answer that crossed one of our own changes is not used: it may be older than the change. */
  look(key, token, { spread = false, force = false } = {}) {
    if (this.looking.has(key)) return this.looking.get(key);
    const p = this.people.get(key), started = Date.now(); if (!p || (!force && (started - Math.max(p.asked, p.tried) < LOOK_EVERY || (this.sending && started - p.asked < MINUTE)))) return null; p.tried = started;
    const run = (async () => {
      const writes = this.writes, j = await this.ask({ token, lang: key.slice(-2), action: 'state', since: (started - p.asked < SURE && p.tag) || undefined });
      if (!j || this.people.get(key) !== p) return;
      if (j.ok ? j.state && !this.isHome(j.state) : !QUICK.passing(j.error)) return this.forget(key); // always counts
      if (!j.ok || writes !== this.writes || started < p.after) return;
      if (j.same) return this.confirm(key, p, started);
      this.touch(() => this.learn(key, j.state, j.tag, started));
      if (spread) this.lookAround(started);
    })().finally(() => { this.looking.delete(key); if (started < p.after && this.people.get(key) === p) void this.look(key, token, { force: true }); });
    this.looking.set(key, run); return run;
  }
  /** Something changed at Google: the other people looking at Domo right now see it too. except: a language that has it already. */
  lookAround(since, except) { const met = new Set(); this.phones().forEach(({ key, token }) => { if (met.has(key) || met.size > 7 || key.endsWith('.' + except) || !(this.people.get(key)?.asked < since)) return; met.add(key); void this.look(key, token, { force: true }); }); }
  /** After a phone changed something at Google itself (a voice command, a receipt): waits until this copy has it. false: Google did not answer in time. */
  async fresh(key, token) {
    const since = Date.now(), old = () => this.people.get(key)?.asked < since; this.lookAround(since);
    let timer; const enough = new Promise(done => { timer = setTimeout(done, 20 * SECOND); });
    for (let i = 0; i < 4 && old() && Date.now() - since < 20 * SECOND; i++) await Promise.race([this.sending || this.look(key, token, { force: true }), enough]);
    clearTimeout(timer); return !old();
  }
  /** Somebody new, or somebody Google has not confirmed for long: it says who this is and whether this is their household. */
  async meet(key, token) {
    const busy = this.looking.get(key), now = Date.now(); if (busy) return busy;
    if (!this.people.has(key)) { this.strangers = this.strangers.filter(t => now - t < MINUTE); if (this.strangers.push(now) > 20) return; }
    const run = (async () => {
      for (let i = 0; i < 3; i++) {
        const started = Date.now(), writes = this.writes, j = await this.ask({ token, lang: key.slice(-2), action: 'state' });
        if (!j?.ok || !j.state) { if (j && !QUICK.passing(j.error)) this.forget(key); return; }
        if (!this.isHome(j.state)) { this.forget(key); if (this.away.size > 200) this.away.clear(); this.away.set(key, Date.now()); return; }
        if ((writes === this.writes && !(started < this.people.get(key)?.after)) || i === 2) return this.touch(() => this.learn(key, j.state, j.tag, started));
      }
    })().finally(() => this.looking.delete(key));
    this.looking.set(key, run); return run;
  }
}
