// Tests the live server (live/worker.js) in Cloudflare's own engine, with made-up phones and a made-up Google. Nothing real is contacted.
// Usage: node tools/live-test.mjs [part of a test's name]      needs miniflare: LIVE_TOOLS=<folder with node_modules>
import { createRequire } from 'module';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';
import { madeUpGoogle } from './live-google.mjs';
import { QUICK } from '../live/changes.js';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '..'), need = createRequire(path.join(process.env.LIVE_TOOLS || ROOT, 'x.js'));
const { Miniflare, convertV4MiniflareOptions } = need('miniflare');
const HOME = '-1001', ORIGIN = 'https://nikolsword.github.io', wait = ms => new Promise(r => setTimeout(r, ms)), only = process.argv[2];
const file = name => ({ type: 'ESModule', path: name, contents: readFileSync(path.join(ROOT, 'live', name), 'utf8') });

export async function liveServer(google, { persist, origins = '', port } = {}) {
  const mf = new Miniflare(convertV4MiniflareOptions({ telemetry: { enabled: false }, ...(persist ? { resourcePersistencePath: persist } : {}), name: 'domo-live', modules: [file('worker.js'), file('changes.js')], modulesRoot: '/', compatibilityDate: '2026-12-01',
    ...(port ? { port } : {}), bindings: { GOOGLE: google, ORIGINS: ORIGIN + ' ' + origins }, durableObjects: { HOME: { className: 'Home', useSQLite: true } } }));
  const url = await mf.ready; return { mf, url: String(url).replace(/\/$/, ''), stop: () => mf.dispose() };
}

/** A made-up phone: keeps what the server told it, exactly as the app does. */
export class Phone {
  constructor(server, uid, lang = 'en', name = 'x') { Object.assign(this, { server, lang, uid, token: `v1.${uid}.${name}.sig`, S: null, tag: '', refused: [], sent: [], gaps: 0, asked: 0, heard: 0, ids: {}, asks: new Map() }); }
  async ask(more = {}, home = HOME) {
    const n = ++this.asked, body = { v: 1, n, token: this.token, lang: this.lang, since: this.tag, ...more };
    if (this.live && home === HOME) return new Promise(done => { this.asks.set(n, done); this.ws.send(JSON.stringify({ ...body, push: more.changes ? 1 : undefined })); });
    const r = await fetch(`${this.server.url}/api/${home}`, { method: 'POST', headers: { Origin: ORIGIN }, body: JSON.stringify(body) }), j = await r.json();
    if (j.ok) this.hear(j, n); return j;
  }
  /** n: the number of the question, undefined for news from the open connection, which alone decides what is shown while it is open. */
  hear(j, n) {
    if (n === undefined || (!this.live && n > this.heard)) {
      if (n) this.heard = n;
      if (j.state) { this.S = j.state; this.tag = j.tag; } else if (j.patch && j.from === this.tag) { this.S = { ...this.S, ...j.patch }; this.tag = j.tag; } else if (j.patch) { this.gaps++; this.tag = ''; }
    }
    if (j.ids) Object.assign(this.ids, j.ids); if (j.refused) this.refused.push(...j.refused); if (j.sent) this.sent.push(...j.sent);
  }
  change(action, data = {}, cid = 'c' + Math.random().toString(36).slice(2, 12)) { return this.ask({ changes: [{ cid, action, data }] }).then(j => ({ ...j, cid })); }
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

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const names = Object.keys(tests).filter(n => !only || n.includes(only)); let bad = 0;
  await Promise.all([0, 1, 2].map(async w => { for (const name of names.filter((n, i) => i % 3 === w)) { // three at a time
    const g = await madeUpGoogle({ home: HOME, speed: .06 }).listen(), dir = process.env.LIVE_TMP ? `${process.env.LIVE_TMP}/s${w}-${Date.now()}` : undefined, open = []; let s = await liveServer(g.url, { persist: dir }); open.push(s); const t = Date.now();
    try { const note = await tests[name](g, s, async () => { await s.stop(); open.pop(); s = await liveServer(g.url, { persist: dir }); open.push(s); return s; }); console.log(`ok   ${name} (${((Date.now() - t) / 1000).toFixed(1)} s)${note ? ': ' + note : ''}`); } catch (e) { bad++; console.log(`FAIL ${name}: ${e.message}`); }
    for (const x of open) await x.stop(); await g.close(); } }));
  console.log(bad ? bad + ' failed' : 'all good'); process.exit(bad ? 1 : 0);
}
