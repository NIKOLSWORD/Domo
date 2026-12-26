// Tests the live server (live/worker.js) in Cloudflare's own engine, with made-up phones and a made-up Google. Nothing real is contacted.
// Usage: node tools/live-test.mjs [part of a test's name | 1/2 for the first half]      needs miniflare: LIVE_TOOLS=<folder with node_modules>
import { createRequire } from 'module';
import crypto from 'crypto';
import net from 'net';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';
import { madeUpGoogle } from './live-google.mjs';
import { QUICK } from '../live/changes.js';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '..'), need = createRequire(path.join(process.env.LIVE_TOOLS || ROOT, 'x.js'));
const { Miniflare, convertV4MiniflareOptions } = need('miniflare');
const HOME = '-1001', ORIGIN = 'https://nikolsword.github.io', wait = ms => new Promise(r => setTimeout(r, ms)), only = process.argv[2];
// A door for the tests only: which life of the store is this? A store that slept has a new one.
const DOOR = `import app, { Home as H } from './worker.js';
export class Home extends H { constructor(c, e) { super(c, e); this.life = crypto.randomUUID(); } peek() { return this.life; } }
export default { fetch(request, env, ctx) { const m = /^\\/life\\/([\\w-]+)$/.exec(new URL(request.url).pathname); return m ? env.HOME.get(env.HOME.idFromName(m[1])).peek().then(x => new Response(x)) : app.fetch(request, env, ctx); } };`;

/** The server in Cloudflare's engine. change: alters its text first, to make its long times short: { 'const TRUST = 36 * HOUR': 'const TRUST = SECOND' }. */
export async function liveServer(google, { persist, origins = '', port, change = {} } = {}) {
  const file = name => { let contents = readFileSync(path.join(ROOT, 'live', name), 'utf8'); if (name === 'worker.js') for (const [a, b] of Object.entries(change)) { if (!contents.includes(a)) throw Error('not in worker.js: ' + a); contents = contents.replace(a, b); } return { type: 'ESModule', path: name, contents }; };
  const mf = new Miniflare(convertV4MiniflareOptions({ telemetry: { enabled: false }, ...(persist ? { resourcePersistencePath: persist } : {}), name: 'domo-live', modules: [{ type: 'ESModule', path: 'door.js', contents: DOOR }, file('worker.js'), file('changes.js')], modulesRoot: '/', compatibilityDate: '2026-12-01',
    ...(port ? { port } : {}), bindings: { GOOGLE: google.replace(/\?api=1$/, '?api=1&via=live'), ORIGINS: ORIGIN + ' ' + origins }, durableObjects: { HOME: { className: 'Home', useSQLite: true } } }));
  const url = String(await mf.ready).replace(/\/$/, ''); return { mf, url, life: (home = HOME) => fetch(url + '/life/' + home).then(r => r.text()), stop: () => mf.dispose() };
}

/** A made-up phone: keeps what the server told it, exactly as the app does. */
export class Phone {
  constructor(server, uid, lang = 'en', name = 'x') { Object.assign(this, { server, lang, uid, token: `v1.${uid}.${name}.sig`, S: null, tag: '', mine: new Set(), refused: [], sent: [], lost: [], cut: false, gaps: 0, asked: 0, heard: 0, ids: {}, asks: new Map() }); }
  async ask(more = {}, home = HOME) {
    const n = ++this.asked, body = { v: 1, n, token: this.token, lang: this.lang, since: this.tag, mine: [...this.mine], ...more };
    if (this.live && home === HOME) return new Promise(done => { this.asks.set(n, done); this.ws.send(JSON.stringify({ ...body, push: more.changes ? 1 : undefined })); });
    const r = await fetch(`${this.server.url}/api/${home}`, { method: 'POST', headers: { Origin: ORIGIN }, body: JSON.stringify(body) }), j = await r.json();
    if (j.ok) this.hear(j, n); return j;
  }
  /** n: the number of the question, undefined for news from the open connection, which alone decides what is shown while it is open. */
  hear(j, n) {
    if (n === undefined || (!this.live && n > this.heard)) {
      if (n) this.heard = n;
      if (j.state) { this.S = j.state; this.tag = j.tag; } else if (j.patch && j.from === this.tag) { this.S = { ...this.S, ...j.patch }; this.tag = j.tag; } else if (j.patch && j.tag !== this.tag) { this.gaps++; this.tag = ''; } // the same news twice, by push and as an answer, is no gap
    }
    if (j.ids) Object.assign(this.ids, j.ids); if (j.cut || j.n !== undefined) this.cut = !!j.cut;
    // Its changes are remembered until it is known what became of them. What the server says about others is not for this phone.
    for (const x of j.results || []) if (x.ok) this.mine.add(x.cid);
    for (const cid of j.sent || []) if (this.mine.delete(cid)) this.sent.push(cid); for (const x of j.refused || []) if (this.mine.delete(x.cid)) this.refused.push(x); for (const cid of j.lost || []) if (this.mine.delete(cid)) this.lost.push(cid);
  }
  change(action, data = {}, cid = 'c' + Math.random().toString(36).slice(2, 12), more = {}) { return this.ask({ changes: [{ cid, action, data, ...more }] }).then(j => ({ ...j, cid })); }
  /** Waits until Google has everything this phone changed. */
  async quiet(ms = 20000) { await until(this.uid + ' has nothing waiting', async () => !(await this.ask()).waiting?.length, ms); return this; }
  /** Opens the app: the first time Google has to say who this is. */
  async open() { for (let i = 0; i < 60; i++) { const j = await this.ask(); if (j.ok) return this; await wait(100); } throw Error('never opened'); }
  async connect() {
    this.ws = new WebSocket(`${this.server.url.replace('http', 'ws')}/ws/${HOME}`, { headers: { Origin: ORIGIN } });
    this.ws.onmessage = m => { if (m.data !== 'pong') { const j = JSON.parse(m.data); this.hear(j); this.live = true; this.asks.get(j.n)?.(j); this.asks.delete(j.n); } }; this.ws.onclose = e => { this.closed = e.code; this.live = false; };
    await new Promise((ok, no) => { this.ws.onopen = ok; this.ws.onerror = () => no(Error('no connection')); }); this.ws.send(JSON.stringify({ v: 1, token: this.token, lang: this.lang, since: this.tag })); return this;
  }
  item(n) { return this.S.items.find(i => i.n === n); }
}
const until = async (what, fn, ms = 15000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await fn()) return Date.now() - t; await wait(20); } throw Error('waited in vain: ' + what); };
const is = (what, ok) => { if (!ok) throw Error(what); };
const flat = S => JSON.stringify(S, (k, v) => ['when', 'next', 'soon', 'alerts'].includes(k) ? undefined : v);

const tests = {
  async 'a change reaches every phone at once and Google a moment later'(g, s) {
    const anna = await new Phone(s, 'u1').open(), mark = await (await new Phone(s, 'u2', 'ru').open()).connect(), lena = await (await new Phone(s, 'u3').open()).connect(); await wait(200);
    const t = Date.now(), r = await anna.change('tick', { id: 1 }), own = Date.now() - t; is('own answer has it', r.ok && anna.S.items.find(i => i.id === 1).done);
    const far = await until('Mark sees it', () => mark.S.items.find(i => i.id === 1).done); await until('Lena sees it', () => lena.S.items.find(i => i.id === 1).done);
    is('in Mark’s language', mark.S.items.find(i => i.id === 1).doneBy === 'Анна'); is('Google not yet', !g.data.items.find(i => i.id === 1).done);
    await until('Google has it', () => g.data.items.find(i => i.id === 1).done); await until('no longer waiting', async () => !(await anna.ask()).waiting.length); return `own phone ${own} ms, others ${far} ms`;
  },
  async 'new things get Google’s numbers, also when changed before that'(g, s) {
    const anna = await new Phone(s, 'u1').open(), mark = await (await new Phone(s, 'u2').open()).connect();
    await anna.change('list_manual_add', { names: ['Honey', 'Salt'], list: 'groceries' }); const temp = anna.item('Honey').id; is('temporary number', QUICK.isTemp(temp) && anna.item('Salt').id === temp + 1);
    await until('Mark sees it', () => mark.item('Honey')); is('same number', mark.item('Honey').id === temp);
    await mark.change('tick', { id: temp }); await anna.change('item_edit', { id: temp + 1, name: 'Sea salt' });
    await until('Google has all three', () => g.data.items.some(i => i.n === 'Honey' && i.done) && g.data.items.some(i => i.n === 'Sea salt')); await until('settled', async () => !(await anna.ask()).waiting.length && !(await mark.ask()).waiting.length);
    is('real numbers', !anna.S.items.some(i => QUICK.isTemp(i.id)) && !mark.S.items.some(i => QUICK.isTemp(i.id))); is('phones know the pairs', mark.ids[temp] === mark.item('Honey').id);
    is('one of each', g.data.items.filter(i => i.n === 'Honey').length === 1); await anna.change('del_item', { id: temp }); is('old number still works', !anna.item('Honey'));
  },
  async 'fifty quick taps from three people end up right'(g, s) {
    const P = [await new Phone(s, 'u1').open(), await (await new Phone(s, 'u2', 'ru').open()).connect(), await (await new Phone(s, 'u3').open()).connect()]; let n = 0;
    const jobs = []; for (let i = 0; i < 50; i++) { const p = P[i % 3], id = 1 + (i * 7) % 7; jobs.push(p.change(['tick', 'untick', 'item_claim', 'tick', 'untick'][i % 5], { id, on: true })); if (i % 6 === 0) await wait(30); if (i % 10 === 0) jobs.push(p.change('list_manual_add', { names: ['Thing ' + i], list: 'groceries' })); n++; } await Promise.all(jobs);
    const seen = P[0].S; await until('all at Google', async () => !(await P[0].ask()).waiting.length && !(await P[1].ask()).waiting.length && !(await P[2].ask()).waiting.length, 60000); await wait(100);
    for (const p of P) { is(p.uid + ' missed nothing', p.gaps === 0); const real = g.state(p.uid, p.lang); is(p.uid + ' equals Google', JSON.stringify(p.S.items.map(i => [i.id, i.done])) === JSON.stringify(real.items.map(i => [i.id, i.done]))); } is('five things', g.data.items.filter(i => i.n.startsWith('Thing')).length === 5); return seen.items.length + ' items';
  },
  async 'a change sent twice is made once'(g, s) {
    const anna = await new Phone(s, 'u1').open(); await anna.change('note_add', { text: 'Back at six', to: 'Mark' }, 'cid-note-1'); await anna.change('note_add', { text: 'Back at six', to: 'Mark' }, 'cid-note-1');
    await until('done', async () => !(await anna.ask()).waiting.length); await anna.change('note_add', { text: 'Back at six', to: 'Mark' }, 'cid-note-1'); await wait(300); is('one note', g.data.notes.filter(n => n.text === 'Back at six').length === 1 && g.count('note_add') === 1);
  },
  async 'an answer that got lost does not pay a bill twice'(g, s) {
    const anna = await new Phone(s, 'u1').open(), before = g.data.expenses.length; g.fail('fin', 'lost'); await anna.change('fin', { op: 'bill_paid', data: { id: 32 } }); is('paid at once', anna.S.money.bills.find(b => b.id === 32).paid);
    await until('settled', async () => !(await anna.ask()).waiting.length); is('one expense', g.data.expenses.length === before + 1); is('still paid', anna.S.money.bills.find(b => b.id === 32).paid);
    for (const [to, cid] of [['Mark', 'cid-hug-1'], ['Lena', 'cid-hug-2'], ['', 'cid-hug-3']]) await anna.change('note_add', { text: '🤗', to }, cid); await until('settled', async () => !(await anna.ask()).waiting.length); is('three hugs, one for each', g.data.notes.filter(n => n.text === '🤗').map(n => n.to || '-').sort().join() === '-,Lena,Mark', g.data.notes);
    g.fail('note_add', 'lost'); await anna.change('note_add', { text: 'Call me' }); await until('settled', async () => !(await anna.ask()).waiting.length); is('one note', g.data.notes.filter(n => n.text === 'Call me').length === 1);
    g.fail('place_rem_add', 'lost'); await anna.change('place_rem_add', { text: 'Stamps', place: 'work' }); await until('settled', async () => !(await anna.ask()).waiting.length); is('one reminder', g.data.placeRems.filter(r => r.text === 'Stamps').length === 1);
  },
  async 'a bill paid on two phones is one expense'(g, s) {
    const anna = await new Phone(s, 'u1').open(), mark = await new Phone(s, 'u2').open(); await Promise.all([anna, mark].map(p => p.change('fin', { op: 'bill_paid', data: { id: 32 } }))); await until('settled', async () => !(await anna.ask()).waiting.length && !(await mark.ask()).waiting.length); is('one expense', g.data.expenses.length === 1);
  },
  async 'Google down: nothing is lost'(g, s) {
    const anna = await new Phone(s, 'u1').open(); g.fail('*', 'down', 3); await anna.change('tick', { id: 2 }); await anna.change('list_manual_add', { names: ['Tea'] }); is('shown', anna.item('Tea') && anna.S.items.find(i => i.id === 2).done);
    await until('Google has both', () => g.data.items.some(i => i.n === 'Tea') && g.data.items.find(i => i.id === 2).done, 40000);
  },
  async 'a refusal takes the change back and says why'(g, s) {
    const anna = await (await new Phone(s, 'u1').open()).connect(), mark = await (await new Phone(s, 'u2').open()).connect(); await wait(100); g.fail('item_edit', 'refuse', 1, { error: 'Item not found.' });
    const r = await anna.change('item_edit', { id: 4, name: 'Feta' }); is('shown first', anna.item('Feta')); await until('taken back', () => !anna.item('Feta') && !mark.item('Feta')); is('told', anna.refused.some(x => x.cid === r.cid && x.error === 'Item not found.' && x.about === 'Feta')); is('only the author', !mark.refused.length);
    const away = await new Phone(s, 'u1', 'ru').open(); g.fail('item_edit', 'refuse', 1, { error: 'Нет.' }); anna.ws.close(); await wait(100); await away.change('item_edit', { id: 4, name: 'Брынза' }); await until('told at the next question', async () => { await away.ask(); return away.refused.some(x => x.error === 'Нет.'); });
  },
  async 'a child changes only what it may'(g, s) {
    const lena = await new Phone(s, 'u3').open(); const no = await lena.change('cancel_reminder', { id: 11 }); is('sent to Google instead', no.results[0].google); is('no money shown', lena.S.money === null);
    const yes = await lena.change('tick', { id: 3 }); is('list works', yes.results[0].ok && lena.S.items.find(i => i.id === 3).done); is('Google asked nothing', !g.count('cancel_reminder'));
  },
  async 'a phone hears when Google could not be asked'(g, s) {
    const anna = await (await new Phone(s, 'u1').open()).connect(); await until('connected', () => anna.live); let j = await anna.ask({ fresh: 1 }); is('fresh from Google', j.ok && !j.stale);
    g.fail('state', 'down', 50); j = await anna.ask({ fresh: 1 }); is('says that this is the old data', j.ok && j.stale === true); is('and still shows it', anna.S.items.length > 0); g.heal(); j = await anna.ask({ fresh: 1 }); is('fresh again', j.ok && !j.stale);
    g.fail('state', 'slow', 1, { ms: 24000 }); const t = Date.now(); j = await anna.ask({ fresh: 1 }); is('waits no longer than 20 s', j.stale && Date.now() - t < 21500); return `gave up after ${((Date.now() - t) / 1000).toFixed(1)} s`;
  },
  async 'strangers cannot keep the family out'(g, s) {
    const anna = await new Phone(s, 'u1').open(), mark = await (await new Phone(s, 'u2').open()).connect(), knock = () => new Promise(done => { const w = new WebSocket(`${s.url.replace('http', 'ws')}/ws/${HOME}`, { headers: { Origin: ORIGIN } }); w.onopen = () => done(w); w.onerror = () => done(null); });
    const idle = []; for (let i = 0; i < 7; i++) idle.push(...await Promise.all(Array.from({ length: 10 }, knock))); // seventy connections that never say who they are
    await anna.connect(); await until('Anna gets in', () => anna.live); await anna.change('tick', { id: 4 }); await until('Mark was not thrown out', () => mark.S.items.find(i => i.id === 4).done); idle.forEach(w => w?.close());
  },
  async 'strangers and other homes learn nothing'(g, s) {
    const eve = new Phone(s, 'u9'), nobody = new Phone(s, 'u5'), anna = await new Phone(s, 'u1').open(); for (let i = 0; i < 12; i++) { const a = await eve.ask(), b = await nobody.ask(); is('nothing for them', !a.ok && !a.state && !b.ok && !b.state); await wait(60); }
    is('told to go elsewhere', (await eve.ask()).elsewhere); is('nothing kept about an unknown home', (await eve.ask({}, 'nowhere')).google); const r = await fetch(`${s.url}/api/${HOME}`, { method: 'POST', headers: { Origin: 'https://evil.example' }, body: '{}' }); is('other sites refused', r.status === 403);
    await eve.connect(); await until('connection closed', () => eve.closed); is('nothing heard', !eve.S); for (const body of ['', 'null', '[]', '{"v":1}', '{"v":1,"token":5}', '{"v":2,"token":"v1.u1.x.y"}']) { const q = await fetch(`${s.url}/api/${HOME}`, { method: 'POST', headers: { Origin: ORIGIN }, body }); is('answers nonsense calmly', q.status === 200 && !(await q.json()).ok); }
    is('bad changes', (await anna.ask({ changes: [null, {}, { cid: 'abcdefgh', action: 'constructor' }, { cid: 'abcdefgi', action: 'tick', data: null }, { cid: 'abcdefgj', action: 'reset_all', data: {} }] })).results.every(r => r.google || r.ok));
  },
  async 'somebody removed loses the copy'(g, s) {
    const mark = await (await new Phone(s, 'u2').open()).connect(); g.people.u2.removed = true; await until('copy gone', async () => { await wait(300); return !(await mark.ask()).ok; }, 20000); is('connection closed', await until('closed', () => mark.closed) >= 0);
  },
  async 'something done at Google itself (a voice command) reaches everybody'(g, s) {
    const anna = await new Phone(s, 'u1').open(), mark = await (await new Phone(s, 'u2', 'ru').open()).connect(); await wait(100); await g.answer({ token: anna.token, action: 'say', text: 'buy Lamp oil', lang: 'en' }); await anna.ask({ fresh: 1 }); is('Anna has it', anna.item('Lamp oil')); const ms = await until('Mark has it', () => mark.item('Lamp oil')); return `Mark ${ms} ms after Anna`;
  },
  async 'the server restarts in the middle'(g, s, again) {
    const anna = await new Phone(s, 'u1').open(); g.fail('*', 'down', 2); await anna.change('tick', { id: 5 }); await anna.change('note_add', { text: 'Keys are at the neighbours' }); const s2 = await again(), late = new Phone(s2, 'u1'); late.tag = anna.tag; late.S = anna.S;
    const j = await late.ask(); is('still knows', j.ok && late.S.items.find(i => i.id === 5).done && late.S.notes.some(n => n.text.startsWith('Keys'))); await until('delivered', () => g.data.items.find(i => i.id === 5).done && g.data.notes.some(n => n.text.startsWith('Keys')), 40000); is('once', g.data.notes.filter(n => n.text.startsWith('Keys')).length === 1);
  },
  async 'wakes up by itself after a restart and still knows the family'(g, s, again) {
    const anna = await new Phone(s, 'u1').open(); await wait(100); g.fail('tick', 'down', 1); await anna.change('tick', { id: 5 }); const s2 = await again(); // no phone asks anything now
    await until('delivered', () => g.data.items.find(i => i.id === 5).done, 40000); await wait(500); const j = await new Phone(s2, 'u1').ask(); is('Anna is still known', j.ok, j);
  },
  async 'numbers of new things are told after a restart too'(g, s, again) {
    const anna = await new Phone(s, 'u1').open(); await wait(100); await anna.change('list_manual_add', { names: ['Honey'], list: 'groceries' }); const ours = anna.item('Honey').id; await until('Google has it', () => g.data.items.some(i => i.n === 'Honey')); await wait(500);
    const late = new Phone(await again(), 'u1'); late.tag = anna.tag; late.S = anna.S; await late.ask(); is('the number', late.ids[ours] === g.data.items.find(i => i.n === 'Honey').id, late.ids);
  },
  async 'patience is counted across restarts'(g, s, again) { // otherwise a change Google cannot digest would be tried for ever
    const anna = await new Phone(s, 'u1').open(), tries = () => g.log.filter(l => l.act === 'tick' && l.refused).length; await wait(100); g.fail('tick', 'refuse', 99, { error: 'Service error.' });
    await anna.change('tick', { id: 5 }); await until('two tries', () => tries() === 2, 9000); await wait(900); await again(); await until('the third', () => tries() >= 3, 20000); await wait(4500); is('the fourth takes longer', tries() === 3, tries());
  },
  // ---- who may see what ----
  async 'somebody who was removed reads nothing new'(g, s) {
    const anna = await (await new Phone(s, 'u1').open()).connect(), mark = await new Phone(s, 'u2').open(), ru = await new Phone(s, 'u2', 'ru').open(), mute = await (await new Phone(s, 'u2').open()).connect(), knows = p => /4711/.test(JSON.stringify(p.S)); await until('connected', () => anna.live && mute.live); await wait(200);
    g.people.u2.removed = true; g.bump(); await anna.ask({ fresh: 1 }); await anna.change('note_add', { text: 'The door code is 4711' }); is('Anna has it', knows(anna));
    for (const p of [mark, ru]) { const j = await p.ask(); is(`nothing for him (${p.lang})`, !j.ok && !knows(p)); } await until('his open connection is closed', () => mute.closed, 5000); is('and heard nothing', !knows(mute));
  },
  async 'somebody who was removed cannot stay by keeping busy'(g, s) {
    const anna = await (await new Phone(s, 'u1').open()).connect(), mark = await (await new Phone(s, 'u2').open()).connect(); await until('connected', () => anna.live && mark.live); await wait(200); g.people.u2.removed = true; let on = true, n = 0;
    const talk = (async () => { while (on && mark.live) { n++; mark.ws.send(JSON.stringify({ v: 1, n: 1000 + n, token: mark.token, lang: 'en', since: mark.tag, changes: Array.from({ length: 5 }, (_, i) => ({ cid: `mk${n}x${i}abcdefg`, action: 'tick', data: { id: 777 } })) })); await wait(300); } })();
    try { return `out after ${await until('he is out', () => mark.closed, 9000)} ms`; } finally { on = false; await talk; }
  },
  async 'less to see counts at once'(g, s) { // somebody's rights are changed from another phone
    const anna = await new Phone(s, 'u1').open(), mark = await new Phone(s, 'u2').open(); is('sees the bills', mark.S.money.bills.length); await wait(200); g.people.u2.lv = { ...g.people.u2.lv, money: 'off' }; g.bump(); await anna.ask({ fresh: 1, people: 1 });
    const late = new Phone(s, 'u2'); for (let i = 0; !late.S && i < 60; i++) { const j = await late.ask(); is('no bills in any answer', !j.state?.money); await wait(50); } is('sees the rest', late.S?.items.length && late.S.money === null); is('Anna is not kept waiting', (await anna.ask()).ok);
  },
  async 'a copy nobody confirmed for long is not shown first'(g, s) {
    const anna = await new Phone(s, 'u1').open(), mark = await new Phone(s, 'u2').open(); await wait(200); g.people.u2.lv = { ...g.people.u2.lv, money: 'off' }; g.bump(); await wait(1500); const late = new Phone(s, 'u2'), j = await late.ask(); is('first ask Google', !j.ok && j.google, Object.keys(j)); await late.open(); is('then as it is now', late.S.money === null && anna.S.money);
  },
  async 'after some minutes Google is asked for everything again'(g, s) { // its short answer "nothing new" can be wrong after hours
    const anna = await new Phone(s, 'u1').open(); await wait(200); g.forgetRev(); g.bump(); g.forgetRev(); await anna.ask({ fresh: 1 }); g.data.items.push({ id: 9001, n: 'Nappies', e: '🥬', g: 'groceries', by: 'Anna', at: Date.now(), done: false }); g.bump(); g.forgetRev(); await wait(600); await anna.ask({ fresh: 1 }); await anna.ask(); is('the new thing is there', anna.item('Nappies'));
  },
  // ---- Google cannot be reached from here ----
  async 'cut off from Google: phones are told and take their changes back'(g, s) {
    const anna = await (await new Phone(s, 'u1').open()).connect(), mark = await new Phone(s, 'u2').open(); await until('connected', () => anna.live); await wait(200); g.fail('*', 'down', 9999, { via: 'live' });
    const r = await anna.change('tick', { id: 1 }); is('taken', r.results[0].ok); const ms = await until('Anna’s phone is told', () => anna.cut, 30000); is('Mark’s with the next answer', (await mark.ask()).cut);
    const no = await anna.change('tick', { id: 2 }); is('nothing more is taken', no.results[0].google); const j = await anna.ask({ back: [r.cid, 'not-known-here'] }); is('given back, and that it was tried', j.back?.length === 1 && j.back[0].cid === r.cid && j.back[0].tried, j.back); is('not shown any more', !anna.S.items.find(i => i.id === 1).done);
    g.heal(); await until('works again', async () => { const j = await anna.ask({ fresh: 1 }); return j.ok && !j.cut && !j.stale; }, 20000); await wait(1500); is('nothing was sent twice', !g.count('tick')); is('takes changes again', (await anna.change('tick', { id: 3 })).results[0].ok); return `told after ${(ms / 1000).toFixed(1)} s`;
  },
  async 'one change Google cannot digest does not hold up the others'(g, s) {
    const anna = await new Phone(s, 'u1').open(), mark = await new Phone(s, 'u2').open(); await wait(200); g.fail('item_edit', 'down', 9999); await anna.change('item_edit', { id: 4, name: 'Feta' }); await anna.change('item_claim', { id: 4, on: true }); await mark.change('tick', { id: 1 }); await mark.change('note_add', { text: 'Back at nine' });
    const ms = await until('Mark’s changes are at Google', () => g.data.items.find(i => i.id === 1).done && g.data.notes.some(n => n.text === 'Back at nine'), 25000); is('what concerns the same thing waits its turn', !g.count('item_claim')); g.heal(); await until('and is done in the end', () => g.count('item_claim') && g.data.items.find(i => i.id === 4).n === 'Feta', 65000); return `after ${(ms / 1000).toFixed(1)} s`;
  },
  async 'it asks less and less often while Google is away'(g, s) {
    const anna = await new Phone(s, 'u1').open(); await wait(200); g.fail('*', 'down', 9999); const t = Date.now(); await anna.change('fin', { op: 'bill_paid', data: { id: 32 } }); await wait(20000); const tries = g.log.filter(l => l.down).length; is('a handful of tries in 20 s', tries >= 3 && tries <= 6, tries); g.heal(); await anna.ask({ fresh: 1 }); const back = Date.now(); await until('it goes on as soon as Google answers again', () => g.data.expenses.length === 1, 5000); return `${tries} tries, delivered ${Date.now() - back} ms after Google was back`;
  },
  // ---- what became of a change ----
  async 'a refusal is told until its author has heard it'(g, s) {
    const phone = await new Phone(s, 'u1').open(), tablet = await (await new Phone(s, 'u1').open()).connect(), ask = body => fetch(`${s.url}/api/${HOME}`, { method: 'POST', headers: { Origin: ORIGIN }, body: JSON.stringify({ v: 1, token: phone.token, lang: 'en', since: phone.tag, ...body }) }); await until('connected', () => tablet.live);
    g.fail('note_add', 'refuse', 1, { error: 'Not allowed.' }); const r = await phone.change('note_add', { text: 'The doctor called' }); await wait(700); await ask({ mine: [r.cid] }); await ask({ mine: [r.cid] }); // the answers get lost on the way
    await phone.ask(); is('told at last, and what it was about', phone.refused.some(x => x.cid === r.cid && x.error === 'Not allowed.' && x.about === 'The doctor called'), phone.refused); is('not the tablet’s business', !tablet.refused.length && !tablet.S.notes.some(n => /doctor/.test(n.text)));
  },
  async 'a phone learns what became of each change'(g, s, again) {
    const anna = await new Phone(s, 'u1').open(); await wait(200); const r = await anna.change('tick', { id: 1 }); await until('at Google', () => g.data.items.find(i => i.id === 1).done); await wait(300); const s2 = await again(), late = new Phone(s2, 'u1'); late.mine = new Set([r.cid, 'never-heard-of']); let j = await late.ask(); is('one is at Google, the other unknown', late.sent.includes(r.cid) && late.lost.includes('never-heard-of'), j);
    const twice = [await late.change('fin', { op: 'bill_paid', data: { id: 32 } }), await new Phone(s2, 'u2').open().then(async m => { const x = await m.change('fin', { op: 'bill_paid', data: { id: 32 } }); await m.quiet(); is('somebody was faster: done all the same', !m.mine.size && !m.lost.length, [...m.mine]); return x; })]; is('both taken', twice.every(x => x.results[0].ok)); await late.quiet(); is('one expense', g.data.expenses.length === 1);
  },
  // ---- never twice, never lost ----
  async 'what the phone may have brought to Google itself is looked up first'(g, s) {
    const anna = await new Phone(s, 'u1').open(), had = anna.S.notes.map(n => n.id); await wait(200); await g.answer({ token: anna.token, action: 'note_add', text: 'Dinner at eight' }); await g.answer({ token: anna.token, action: 'fin', op: 'bill_paid', data: { id: 32 } }); await anna.ask({ fresh: 1 }); // both answers got lost on the way to the phone, and this server has seen both already
    await anna.ask({ changes: [{ cid: 'lost-note-1', action: 'note_add', data: { text: 'Dinner at eight' }, had, doubt: 1 }, { cid: 'lost-bill-1', action: 'fin', data: { op: 'bill_paid', data: { id: 32 } }, was: [anna.S.money.monthKey, false], doubt: 1 }] }); await anna.quiet(); is('one note, one expense', g.data.notes.filter(n => n.text === 'Dinner at eight').length === 1 && g.data.expenses.length === 1, [g.data.notes.length, g.data.expenses.length]); is('and one on the phone', anna.S.notes.filter(n => n.text === 'Dinner at eight').length === 1);
  },
  async 'another note of the same person does not hide a lost one'(g, s) {
    const anna = await new Phone(s, 'u1').open(); await wait(200); g.fail('note_add', 'down', 1); await anna.change('note_add', { text: 'Keys are at the neighbours' }); await wait(600); await g.answer({ token: anna.token, action: 'note_add', text: 'Back at nine' }); await until('both are at Google', () => g.data.notes.some(n => /^Keys/.test(n.text)) && g.data.notes.some(n => /^Back at nine/.test(n.text)), 40000);
    g.fail('note_add', 'lost', 1); await anna.change('note_add', { text: 'Молоко' }); await anna.quiet(40000); is('written in another language than the app’s: still found', g.data.notes.filter(n => n.text === 'Молоко').length === 1, g.data.notes.map(n => n.text));
  },
  async 'a change from days ago does not undo something newer'(g, s) {
    const anna = await new Phone(s, 'u1').open(), mark = await new Phone(s, 'u2').open(), old = 2 * 864e5, item = id => g.data.items.find(i => i.id === id), bill = id => g.data.bills.find(b => b.id === id), month = anna.S.money.monthKey; await wait(200);
    await mark.change('item_edit', { id: 4, name: 'Feta for the party' }); await mark.change('fin', { op: 'bill_save', data: { id: 33, amount: '199', day: '5' } }); await mark.change('tick', { id: 2 }); await mark.quiet(); const L = [
      { cid: 'old-edit-1', action: 'item_edit', data: { id: 4, name: 'Cheap cheese' }, was: ['Sulguni cheese'] }, { cid: 'old-bill-1', action: 'fin', data: { op: 'bill_save', data: { id: 33, name: 'Car loan', amount: '10', currency: 'GEL', day: '5' } }, was: ['Car loan', 186, 'GEL', bill(33).day] },
      { cid: 'old-paid-1', action: 'fin', data: { op: 'bill_paid', data: { id: 31 } }, was: ['2026-01', false] }, { cid: 'old-tick-1', action: 'tick', data: { id: 1 }, was: [false] }, { cid: 'old-tick-2', action: 'tick', data: { id: 2 }, was: [false] }, { cid: 'old-add-01', action: 'list_manual_add', data: { names: ['Candles'], list: 'groceries' } }, { cid: 'old-gone-1', action: 'item_edit', data: { id: 5, name: 'Eggs × 12' }, was: ['Eggs × 10'] }];
    await anna.ask({ changes: L.map(c => ({ ...c, age: old })) }); await anna.quiet(); is('Mark’s words and amount stay', item(4).n === 'Feta for the party' && bill(33).amount === 199, [item(4).n, bill(33).amount]); is('last month’s payment is not this month’s', !bill(31).paid && !g.data.expenses.length && month !== '2026-01');
    is('what nobody touched is done', item(1).done && item(2).done && item(5).n === 'Eggs × 12' && g.data.items.some(i => i.n === 'Candles')); is('Anna is told about the three', anna.refused.length === 3 && anna.refused.every(x => x.error === 'late') && anna.refused.some(x => /Cheap cheese/.test(x.about)), anna.refused); is('her phone shows what Google has', anna.item('Feta for the party'));
  },
  async 'a change that waited here for long does not undo something newer'(g, s) {
    const anna = await new Phone(s, 'u1').open(); await wait(200); g.fail('*', 'down', 9999, { via: 'live' }); await anna.change('item_edit', { id: 4, name: 'Cheap cheese' }); await wait(2500); await g.answer({ token: 'v1.u2.x.sig', action: 'item_edit', id: 4, name: 'Feta for the party' }); g.heal(); await anna.quiet(40000); is('the newer words stay', g.data.items.find(i => i.id === 4).n === 'Feta for the party', g.data.items.find(i => i.id === 4).n); is('and she is told', anna.refused[0]?.error === 'late', anna.refused);
  },
  // ---- connections, sleep, cleaning up ----
  async 'strangers with made-up logins cannot keep the family out'(g, s) { // they say something once and then ignore that the server hangs up
    const anna = await new Phone(s, 'u1').open(), port = +new URL(s.url).port, frame = text => { const p = Buffer.from(text), m = crypto.randomBytes(4), head = p.length < 126 ? Buffer.from([0x81, 0x80 | p.length]) : Buffer.from([0x81, 0x80 | 126, p.length >> 8, p.length & 255]); return Buffer.concat([head, m, Buffer.from(p.map((b, i) => b ^ m[i % 4]))]); };
    const knock = i => new Promise(done => { const c = net.connect(port, '127.0.0.1'); let got = '', up = false; c.on('error', () => done(null)); c.write(`GET /ws/${HOME} HTTP/1.1\r\nHost: x\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nOrigin: ${ORIGIN}\r\nSec-WebSocket-Version: 13\r\nSec-WebSocket-Key: ${crypto.randomBytes(16).toString('base64')}\r\n\r\n`); c.on('data', d => { got += d.toString('latin1'); if (!up && got.includes('\r\n\r\n')) { up = true; if (!/^HTTP\/1.1 101/.test(got)) return done(null); c.write(frame(JSON.stringify({ v: 1, token: 'v1.made-up-' + i, lang: 'en' }))); done(c); } }); });
    const crowd = []; for (let i = 0; i < 70; i += 10) crowd.push(...await Promise.all(Array.from({ length: 10 }, (_, k) => knock(i + k)))); try { await wait(1500); await anna.connect(); await until('Anna gets in', () => anna.live, 3000); is('and works', (await anna.change('tick', { id: 4 })).ok); is('Google was not asked about all of them', g.log.filter(l => l.act === 'state' && !l.uid).length <= 21); } finally { crowd.forEach(c => c?.destroy()); }
  },
  async 'one login keeps its newest five connections'(g, s) {
    const L = []; for (let i = 0; i < 8; i++) { const p = await new Phone(s, 'u1').open(); await p.connect(); await until('connected', () => p.live); L.push(p); await wait(30); } const mark = await (await new Phone(s, 'u2').open()).connect(); await until('Mark gets in', () => mark.live); await until('the oldest are closed', () => L.slice(0, 3).every(p => p.closed)); is('the others are not', L.slice(3).every(p => p.live) && mark.live); await mark.change('tick', { id: 1 }); await until('and hear the news', () => L.slice(3).every(p => p.S.items.find(i => i.id === 1).done));
  },
  async 'it sleeps when nobody needs it'(g, s) { // the free plan counts the time it is awake
    const anna = await (await new Phone(s, 'u1').open()).connect(); await until('connected', () => anna.live); await anna.change('tick', { id: 1 }); await until('at Google', () => g.data.items.find(i => i.id === 1).done); await wait(300); const life = await s.life(), t = Date.now(); await wait(14000); is('slept', await s.life() !== life); is('the connection is still there', anna.live); await anna.change('tick', { id: 2 }); is('and works', anna.S.items.find(i => i.id === 2).done && anna.S.items.find(i => i.id === 1).done);
  },
  async 'copies nobody uses any more are wiped'(g, s) {
    const anna = await new Phone(s, 'u1').open(); is('known', (await anna.ask()).ok); await wait(5000); is('forgotten', (await anna.ask()).meeting);
  },
  async 'a refresh that crossed a change is not used'(g, s) {
    const anna = await new Phone(s, 'u1').open(); await wait(300); g.fail('state', 'slow', 1, { ms: 1200 }); g.bump(); const slow = anna.ask({ fresh: 1 }); await wait(150); await anna.change('tick', { id: 4 }); await slow; is('tick still there', anna.S.items.find(i => i.id === 4).done); await until('settled', async () => !(await anna.ask()).waiting.length); is('and after', anna.S.items.find(i => i.id === 4).done);
  },
  async 'every quick change ends exactly as Google has it'(g, s) {
    const anna = await new Phone(s, 'u1').open(), mark = await (await new Phone(s, 'u2', 'ru').open()).connect(), soon = Date.now() + 2 * 864e5; await wait(100);
    const all = [['tick', { id: 1 }], ['untick', { id: 8 }], ['del_item', { id: 3 }], ['item_edit', { id: 4, name: 'Feta' }], ['item_claim', { id: 1, on: true }], ['list_manual_add', { names: ['Plasters'], list: 'pharmacy' }], ['low_add', { k: 'butter' }], ['low_snooze', { k: 'rice' }], ['low_auto', { on: true }], ['cancel_reminder', { id: 12 }], ['reminder_edit', { id: 11, text: 'Dentist', ts: soon, repeat: 'none', leads: [0] }], ['reminder_edit', { id: 13, text: 'Riding', ts: soon, repeat: 'weekly', leads: [60] }], ['place_rem_add', { text: 'Stamps', place: 'work' }], ['place_rem_done', { ids: [41] }], ['date_save', { data: { name: 'Nino', kind: 'birthday', d: 9, m: 9, y: 1990, scope: 'family', leads: [0] } }], ['date_del', { id: 'd2' }], ['note_add', { text: 'Hi', to: 'Mark' }], ['note_del', { id: 'n1' }], ['fin', { op: 'bill_paid', data: { id: 32 } }], ['fin', { op: 'bill_unpaid', data: { id: 34 } }], ['fin', { op: 'bill_save', data: { name: 'Gym', amount: '80', currency: 'GEL', day: '12', kind: 'subscription', emoji: '📺' } }], ['fin', { op: 'bill_del', data: { id: 31 } }], ['clear_bought', {}]];
    for (const [a, d] of all) { const r = await anna.change(a, d); is(a + ' taken', r.results[0].ok); } await until('settled', async () => !(await anna.ask()).waiting.length, 60000); await until('Mark too, in his language', () => mark.S.notes.some(n => n.text === 'Hi') && mark.item('Масло')); await wait(900);
    for (const p of [anna, mark]) { const want = g.state(p.uid, p.lang), got = p.S; for (const k of ['items', 'reminders', 'dates', 'placeReminders', 'autoLow', 'money']) { const x = v => flat(v).replace(/"(at|doneAt|lastPaid|ts)":\d+/g, '"$1":0').replace(/"doneBy":"[^"]*"/g, ''); if (x(got[k]) !== x(want[k])) { const A = x(got[k]), B = x(want[k]); let i = 0; while (A[i] === B[i]) i++; throw Error(`${p.uid} ${k}: …${A.slice(Math.max(0, i - 60), i + 90)} | ${B.slice(Math.max(0, i - 20), i + 90)}`); } } } is('nobody missed news', !mark.gaps);
  }
};

/** Long times made short for one test. */
const SHORT = {
  'a copy nobody confirmed for long is not shown first': { 'const TRUST = 36 * HOUR': 'const TRUST = SECOND' },
  'after some minutes Google is asked for everything again': { 'const SURE = 4 * MINUTE': 'const SURE = SECOND / 2' },
  'a change that waited here for long does not undo something newer': { 'const LATE = 2 * MINUTE': 'const LATE = SECOND' },
  'copies nobody uses any more are wiped': { 'const KEEP = 30 * DAY': 'const KEEP = SECOND', 'const SPARE = DAY': 'const SPARE = SECOND' }
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [, i, of] = /^(\d)\/(\d)$/.exec(only || '') || [], names = Object.keys(tests).filter((n, k) => i ? k % of === i - 1 : !only || n.includes(only)); let bad = 0;
  await Promise.all([0, 1, 2].map(async w => { for (const name of names.filter((n, i) => i % 3 === w)) { // three at a time
    const g = await madeUpGoogle({ home: HOME, speed: .06 }).listen(), dir = process.env.LIVE_TMP ? `${process.env.LIVE_TMP}/s${w}-${Date.now()}` : undefined, open = [], start = () => liveServer(g.url, { persist: dir, change: SHORT[name] }); let s, t = Date.now();
    try { s = await start(); open.push(s); t = Date.now(); const note = await tests[name](g, s, async () => { await s.stop(); open.pop(); s = await start(); open.push(s); return s; }); console.log(`ok   ${name} (${((Date.now() - t) / 1000).toFixed(1)} s)${note ? ': ' + note : ''}`); } catch (e) { bad++; console.log(`FAIL ${name}: ${e.message}`); }
    for (const x of open) await x.stop(); await g.close(); } }));
  console.log(bad ? bad + ' failed' : 'all good'); process.exit(bad ? 1 : 0);
}
