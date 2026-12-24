// Domo and its live server together: the real app in real browsers as several phones of a made-up family, the real server code, a made-up Google.
// Nothing real is contacted. Run it from a folder where playwright is found:
//   LIVE_TOOLS=<folder with miniflare> node <repo>/tools/live-app-test.mjs [en|ru] [part of a test's name | 1/3 for the first third]
//   LIVE_TOOLS=… node <repo>/tools/live-app-test.mjs serve <port> [speed]      a family to look at in any browser: /?as=u1&name=Anna&l=en&live=1
import { createRequire } from 'module';
import { existsSync, readFileSync, rmSync } from 'fs';
import http from 'http';
import net from 'net';
import path from 'path';
import { madeUpGoogle } from './live-google.mjs';
import { liveServer } from './live-test.mjs';

const ROOT = path.join(import.meta.dirname, '..'), wait = ms => new Promise(r => setTimeout(r, ms)), [mode, more, pace] = process.argv.slice(2);
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript', json: 'application/json', webmanifest: 'application/manifest+json', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', woff2: 'font/woff2', wav: 'audio/wav' };

/** One phone's own way to a server. While it is shut nothing gets through, not even what a page sends while it is being closed (the browser's own offline mode lets that pass). */
async function door(to) {
  const port = +new URL(to).port, ends = new Set(); let shut = false;
  const server = net.createServer(a => { a.on('error', () => {}); if (shut) return a.destroy(); const b = net.connect(port, '127.0.0.1').on('error', () => {}); for (const [x, y] of [[a, b], [b, a]]) { ends.add(x); x.on('close', () => { ends.delete(x); y.destroy(); }).pipe(y); } });
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const cut = () => ends.forEach(x => x.destroy());
  return { url: to.replace(':' + port, ':' + server.address().port), shut() { shut = true; cut(); }, open() { shut = false; }, stop() { server.close(); cut(); } };
}
/** Serves the app with the made-up Google and the local live server in place of the real addresses. */
async function site(root = ROOT, port = 0) {
  const doors = new Map(), to = { google: '', live: '', all: false, minute: 60000 }, // minute: how long the app waits before it takes something back or looks again
    server = http.createServer((q, r) => {
    const own = doors.get(/\bphone=(\d+)/.exec(q.headers.cookie || '')?.[1]), google = own?.google.url || to.google, live = own?.live.url || to.live;
    const u = decodeURIComponent(new URL(q.url, 'http://x').pathname), f = path.join(root, u === '/' ? 'index.html' : u.slice(1)); if (!f.startsWith(root) || !existsSync(f)) { r.statusCode = 404; return r.end(); }
    let b = readFileSync(f); r.setHeader('content-type', TYPES[f.split('.').pop()] || 'application/octet-stream');
    if (f.endsWith('index.html')) b = b.toString().replace(/https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec/g, google.split('?')[0]).replace("const LIVE_URL = '', LIVE_ALL = false;", `const LIVE_URL = '${live}', LIVE_ALL = ${to.all};`).replace('const MINUTE = 60000', 'const MINUTE = ' + to.minute)
      .replace('<head>', `<head><script>window.__err=[];addEventListener('error',e=>__err.push(e.message||'file '+(e.target?.src||e.target?.href)),true);addEventListener('unhandledrejection',e=>__err.push('promise: '+(e.reason?.message||e.reason)));
        {const p=new URLSearchParams(location.search),k='made-up:'+p.get('as');if(p.get('as')&&!localStorage.getItem(k)){localStorage.setItem(k,1);localStorage.setItem('nest_token','v1.'+p.get('as')+'.'+(p.get('name')||'x')+'.sig');localStorage.setItem('nest_lang',p.get('l')||'en');localStorage.setItem('nest_wx_seen',String(Date.now()));localStorage.setItem('nest_nseen','9999999999999');if(p.get('live'))localStorage.setItem('domo_live',p.get('live'));}}</script>`);
    r.end(b);
  });
  await new Promise(r => server.listen(port, '127.0.0.1', r)); port = server.address().port;
  return { to, doors, origin: 'http://localhost:' + port, stop: () => new Promise(r => { doors.forEach(d => { d.google.stop(); d.live.stop(); }); server.closeAllConnections(); server.close(r); }) };
}
/** One made-up family: its app address, its Google and its live server. */
async function family({ speed = .06, port, livePort, persist } = {}) {
  const change = {}; // of the live server's own times
  const app = await site(ROOT, port), google = await madeUpGoogle({ speed }).listen(), start = p => liveServer(google.url, { origins: app.origin + ' ' + app.origin.replace('localhost', '127.0.0.1'), persist, port: p, change });
  const F = { app, google, live: await start(livePort), async down() { F.port = +new URL(F.live.url).port; await F.live.stop(); }, async up() { F.live = await start(F.port); }, async stop() { await Promise.all([app.stop(), google.close(), F.live.stop().catch(() => {})]); } };
  app.to.google = google.url; app.to.live = F.live.url; F.change = change; return F;
}

if (mode === 'serve') {
  const F = await family({ speed: +pace || 1, port: +more || 6140 }); console.log(`${F.app.origin}/?as=u1&name=Anna&l=en&live=1   (Google ${F.google.url}, live ${F.live.url})`);
  http.createServer(async (q, r) => { const u = new URL(q.url, 'http://x'); try { if (u.pathname === '/down') await F.down(); if (u.pathname === '/up') await F.up(); if (u.pathname === '/fail') F.google.fail(u.searchParams.get('act'), u.searchParams.get('how'), +u.searchParams.get('times') || 1); if (u.pathname === '/heal') F.google.heal();
    const D = F.google.data; r.end(JSON.stringify({ items: D.items, notes: D.notes, bills: D.bills, reminders: D.reminders, dates: D.dates, expenses: D.expenses })); } catch (e) { r.statusCode = 500; r.end(String(e)); } }).listen((+more || 6140) + 1, '127.0.0.1');
} else await run();

async function run() {
  const { chromium, devices } = createRequire(path.join(process.cwd(), 'x.js'))('playwright'), L1 = mode === 'ru' ? 'ru' : 'en', L2 = L1 === 'ru' ? 'en' : 'ru', part = /^(en|ru)$/.test(mode || '') ? more : mode;
  const browser = await chromium.launch(), NAME = { u1: { en: 'Anna', ru: 'Анна' }, u2: { en: 'Mark', ru: 'Марк' }, u3: { en: 'Lena', ru: 'Лена' } };
  const is = (what, ok, got) => { if (!ok) throw Error(what + (got === undefined ? '' : ' — got ' + JSON.stringify(got))); };
  const until = async (what, fn, ms = 12000) => { const t = Date.now(); let last; while (Date.now() - t < ms) { try { if (last = await fn()) return Date.now() - t; } catch (e) { last = e.message; } await wait(15); } throw Error('waited in vain: ' + what + (last ? ' — ' + last : '')); };

  /** Somebody's phone with the app open. live '1': the trial switch is on. */
  async function phone(F, uid, lang, { live = '1', tg, ...options } = {}) {
    const ctx = await browser.newContext({ ...devices['Pixel 7'], locale: lang === 'ru' ? 'ru-RU' : 'en-GB', serviceWorkers: 'block', ...options }), errors = [];
    await ctx.route(/telegram\.org|accounts\.google\.com|photon\.komoot|open-meteo|googleapis|gstatic|unpkg|tile\.|nominatim/, r => r.abort()); await ctx.route(/\/world\/[\w-]+\.js/, r => r.abort());
    if (tg) await ctx.addInitScript(({ uid, id }) => { const no = () => {}; localStorage.setItem('domo_live', '1'); localStorage.setItem('nest_wx_seen', String(Date.now())); window.Telegram = { WebApp: new Proxy({ initData: 'tg.' + uid, initDataUnsafe: { user: { id } }, platform: 'ios', version: '8.0', themeParams: {}, isVersionAtLeast: () => false, viewportHeight: 800, viewportStableHeight: 800 }, { get: (t, k) => k in t ? t[k] : new Proxy(no, { get: () => no }) }) }; }, { uid, id: tg });
    const page = await ctx.newPage(), P = { ctx, page, uid, lang, errors, ev: (fn, x) => page.evaluate(fn, x) }; page.on('pageerror', e => errors.push(e.message));
    P.open = async () => { await page.goto(`${F.app.origin}/?check=1&as=${tg ? '' : uid}&name=x&l=${lang}&live=${live}`); await page.waitForFunction(() => typeof S !== 'undefined' && S && document.querySelector('#view .view')); if (tg) await P.ev(l => { if (LANG !== l) setLang(l); }, lang); return P; };
    P.ready = () => until(uid + ' is connected', () => P.ev(() => LIVE.state().open)); P.tab = async t => { await P.ev(() => document.activeElement?.blur()); await wait(60); await P.page.click(`.tab[data-t="${t}"]`); await wait(350); };
    P.type = async text => { await P.page.fill('#say', text); await P.page.press('#say', 'Enter'); }; P.item = n => P.ev(n => S.items.find(i => i.n === n), n);
    P.row = n => P.ev(n => { const r = [...document.querySelectorAll('#view li.row[data-item]')].find(r => r.innerText.includes(n)); return r ? r.classList.contains('done') ? 'bought' : r.classList.contains('leave') ? 'leaving' : 'to buy' : ''; }, n);
    P.same = async () => { // does this phone show exactly what Google has?
      // Google leaves the names of who buys and who bought in their original spelling, and nobody sees who bought a thing that is back on the list
      const plain = x => JSON.stringify(x, (k, v) => ['when', 'next', 'soon', 'alerts', 'ts', 'at', 'doneAt', 'uid', 'lastPaid'].includes(k) ? undefined : k === 'cl' || k === 'doneBy' ? F.google.words.get(v)?.en ?? v : v && v.done === false ? { ...v, doneBy: '' } : v), real = F.google.state(uid, P.lang), mine = await P.ev(() => { const x = JSON.parse(JSON.stringify(S)); for (const k of ['items', 'reminders', 'placeReminders', 'notes', 'dates']) x[k]?.forEach(r => { r.id = LIVE.id(r.id); }); x.money?.bills.forEach(r => { r.id = LIVE.id(r.id); }); return x; });
      return ['items', 'reminders', 'placeReminders', 'notes', 'dates', 'money', 'shop', 'autoLow'].filter(k => plain(real[k]) !== plain(mine[k])).map(k => { const A = [].concat(mine[k]?.bills || mine[k]), B = [].concat(real[k]?.bills || real[k]), i = A.findIndex((x, i) => plain(x) !== plain(B[i])); return `${k} (${A.length}/${B.length}): ${plain(A[i] ?? mine[k]?.totals)?.slice(0, 400)} instead of ${plain(B[i] ?? real[k]?.totals)?.slice(0, 400)}`; }); };
    P.again = async (url = '/?check=1') => { const page = P.page = await ctx.newPage(); page.on('pageerror', e => errors.push(e.message)); P.ev = (fn, x) => page.evaluate(fn, x); await page.goto(F.app.origin + url); await page.waitForFunction(() => typeof S !== 'undefined' && S && document.querySelector('#view .view')); return P; }; // closed before: opens Domo anew
    const doors = { google: await door(F.google.url), live: await door(F.live.url) }, n = String(F.app.doors.size + 1); F.app.doors.set(n, doors); await ctx.addCookies([{ name: 'phone', value: n, url: F.app.origin }]);
    P.offline = async () => { doors.google.shut(); doors.live.shut(); await ctx.setOffline(true); await until(uid + ' is offline', () => P.ev(() => !navigator.onLine && !LIVE.state().open)); }; P.online = async () => { doors.google.open(); doors.live.open(); await ctx.setOffline(false); };
    P.later = async ms => { await P.page.close(); await wait(300); await ctx.setOffline(false); const x = await ctx.newPage(); await x.goto(F.app.origin + '/privacy.html'); await x.evaluate(ms => { for (const k of Object.keys(localStorage)) if (k.startsWith('domo_out_')) { const c = JSON.parse(localStorage.getItem(k)); c.at -= ms; c.change.at -= ms; localStorage.setItem(k, JSON.stringify(c)); } }, ms); await x.close(); }; // Domo is closed; when it is opened again, its changes are this much older
    P.told = () => P.page.innerText('#pending').then(x => x.replace(/\s+/g, ' ')); P.settled = () => until(uid + ' has nothing waiting', () => P.ev(() => !LIVE.state().waiting)); return P;
  }
  const end = async (F, ...phones) => { // at the end of every test: all phones show what Google has, and nothing broke
    for (const p of phones) { await p.settled(); await until(`${p.uid} (${p.lang}) shows what Google has`, async () => { const d = await p.same(); if (d.length) throw Error(d.join('\n        ')); return true; }, 8000); is(p.uid + ' without errors', !p.errors.length && !(await p.ev(() => __err.filter(e => !/^file |world\//.test(e)))).length, [p.errors, await p.ev(() => __err)]); }
  };

  const tests = {
    async 'a tick shows on the other phone at once'(F) {
      const [a, b] = await Promise.all([phone(F, 'u1', L1).then(p => p.open()), phone(F, 'u2', L2).then(p => p.open())]); await Promise.all([a.ready(), b.ready()]); await Promise.all([a.tab('list'), b.tab('list')]);
      const id = await a.ev(() => S.items.find(i => !i.done).id), there = (p, st) => p.ev(([id, st]) => !!document.querySelector(`[data-list-basket] [data-${st}="${id}"]`), [id, st]);
      const t = Date.now(); await a.page.click(`#view [data-tick="${id}"]`); await until('Mark sees it in the basket', () => there(b, 'untick')); const far = Date.now() - t; await until('Anna sees it in the basket', () => there(a, 'untick'));
      is('said who bought it', await b.ev(id => S.items.find(i => i.id === id).doneBy, id) === NAME.u1[L2]); await until('Google has it', () => F.google.data.items.find(i => i.id === id).done);
      await b.page.click(`[data-list-basket] [data-untick="${id}"]`); await until('back on Anna’s list', () => a.ev(id => !!document.querySelector(`#view [data-tick="${id}"]`), id)); await end(F, a, b); return `the other phone after ${far} ms`;
    },
    async 'new things can be used before Google knows them'(F) {
      const [a, b] = await Promise.all([phone(F, 'u1', L1).then(p => p.open()), phone(F, 'u2', L1).then(p => p.open())]); await Promise.all([a.ready(), b.ready()]); await Promise.all([a.tab('list'), b.tab('list')]);
      const t = Date.now(); await a.type('Toothpicks, 2 sponges'); await until('Anna sees both', async () => await a.row('Toothpicks') && await a.row('sponges')); const own = Date.now() - t; await until('Mark sees both', async () => await b.row('Toothpicks') && await b.row('sponges')); const far = Date.now() - t;
      const id = (await a.item('Toothpicks')).id; is('own number for now', await a.ev(id => LIVE.isNew(id), id)); await a.page.click(`#view [data-tick="${id}"]`); await until('ticked for Mark', async () => await b.row('Toothpicks') === 'bought');
      await b.ev(() => openItem(S.items.find(i => i.n.includes('sponges')).id)); await wait(400); await b.page.click('.item-options summary'); await wait(150); await b.page.click('#itemEdit'); await wait(450); await b.page.locator('#infoBody input').first().fill('3 sponges'); await b.page.click('#infoActs .main');
      await until('Google numbered it', () => a.ev(id => !LIVE.isNew(id), id)); is('the row keeps its number here', (await a.item('Toothpicks')).id === id); await until('ticked at Google', () => F.google.data.items.find(i => i.n === 'Toothpicks')?.done); is('once at Google', F.google.data.items.filter(i => i.n === 'Toothpicks').length === 1);
      await end(F, a, b); return `own phone ${own} ms, the other ${far} ms`;
    },
    async 'delete with undo'(F) {
      const [a, b] = await Promise.all([phone(F, 'u1', L1).then(p => p.open()), phone(F, 'u2', L2).then(p => p.open())]); await Promise.all([a.ready(), b.ready()]); await a.tab('list'); await b.tab('list');
      const id = await a.ev(() => S.items.find(i => !i.done).id), gone = p => p.ev(id => !document.querySelector(`#view [data-item="${id}"]`), id), remove = async () => { await a.ev(id => openItem(id), id); await wait(450); await a.page.click('.item-options summary'); await wait(150); await a.page.click('#itemDelete'); await until('gone here', () => gone(a)); };
      await remove(); await a.page.click('#undoBar button'); await until('back', async () => !await gone(a)); await wait(6500); is('nothing was deleted', F.google.data.items.some(i => i.id === id) && !await gone(b));
      await remove(); await until('gone for Mark after the time to undo', () => gone(b), 9000); await until('gone at Google', () => !F.google.data.items.some(i => i.id === id)); await end(F, a, b);
    },
    async 'notes on the fridge'(F) {
      const [a, b] = await Promise.all([phone(F, 'u1', L1).then(p => p.open()), phone(F, 'u2', L2).then(p => p.open())]); await Promise.all([a.ready(), b.ready()]);
      await a.page.click('[data-note-add]'); await a.page.fill('#nIn', 'Soup is on the stove'); await a.page.click('#nTo button >> nth=1'); const to = await a.page.innerText('#nTo .on'); await a.page.click('#infoActs .main'); await until('on Anna’s fridge', async () => /Soup is on/.test(await a.page.innerText('#notes')));
      await until('on Mark’s fridge', async () => /Soup is on/.test(await b.page.innerText('#notes'))); const seen = await b.ev(() => { const n = S.notes.at(-1); return [n.by, n.to]; }); is('from Anna to the right person, in Mark’s language', seen[0] === NAME.u1[L2] && seen[1] && (L1 === L2 || seen[1] !== to), [seen, to]);
      await until('one at Google', () => F.google.data.notes.filter(n => n.text === 'Soup is on the stove').length === 1); await b.ev(() => noteDown(S.notes.find(n => /Soup/.test(n.text)).id)); await until('taken down everywhere', async () => !/Soup is on/.test(await a.page.innerText('#notes'))); await until('and at Google', () => !F.google.data.notes.some(n => /Soup/.test(n.text)));
      await a.page.click('[data-note-add]'); await a.page.fill('#nIn', 'Quick'); await a.page.click('#infoActs .main'); await until('a new note', () => a.ev(() => S.notes.some(n => n.text === 'Quick'))); await a.ev(() => noteDown(S.notes.find(n => n.text === 'Quick').id)); await a.settled(); await wait(600); is('left and taken down in one breath', !F.google.data.notes.some(n => n.text === 'Quick') && !await b.ev(() => S.notes.some(n => n.text === 'Quick'))); await end(F, a, b);
    },
    async 'reminders, places and dates'(F) {
      const [a, b] = await Promise.all([phone(F, 'u1', L1).then(p => p.open()), phone(F, 'u2', L2).then(p => p.open())]); await Promise.all([a.ready(), b.ready()]);
      const rd = await a.page.locator('#view [data-remdone]').first().getAttribute('data-remdone'); await a.page.locator('#view [data-remdone]').first().click(); await until('done for Mark after the time to undo', () => b.ev(id => !S.reminders.some(r => r.id === +id), rd), 9000); await until('and at Google', () => !F.google.data.reminders.some(r => r.id === +rd));
      await a.ev(() => dateForm()); await wait(400); await a.page.fill('#dName', 'Grandma Nino'); await a.page.fill('#dDay', '14'); await a.page.selectOption('#dMon', '3'); await a.page.fill('#dYear', '1950'); await a.page.click('#infoActs .main'); await until('Mark has the birthday', () => b.ev(() => S.dates.some(d => d.name === 'Grandma Nino' && d.m === 3 && d.d === 14 && d.turns > 70)));
      await until('Google too', () => F.google.data.dates.some(d => d.name === 'Grandma Nino')); await b.ev(() => dateForm(S.dates.find(d => d.name === 'Grandma Nino'))); await wait(400); await b.page.fill('#dDay', '15'); await b.page.click('#infoActs .main'); await until('Anna has the new day', () => a.ev(() => S.dates.some(d => d.name === 'Grandma Nino' && d.d === 15)));
      await a.ev(() => newReminderForm()); await wait(400); await a.page.fill('#newRemText', 'Take the parcel'); await a.page.click('#newRemMode [data-v="place"]'); await a.page.click('#infoActs .main'); await until('Anna has the place reminder', () => a.ev(() => S.placeReminders.some(r => r.text === 'Take the parcel'))); await until('Google too', () => F.google.data.placeRems.some(r => r.text === 'Take the parcel'));
      is('Mark does not see it', !await b.ev(() => S.placeReminders.some(r => r.text === 'Take the parcel'))); await a.ev(() => placeRemDone([S.placeReminders.find(r => r.text === 'Take the parcel').id])); await until('and it can be ticked off', () => !F.google.data.placeRems.some(r => r.text === 'Take the parcel'));
      await a.ev(() => newReminderForm()); await wait(400); await a.page.fill('#newRemText', 'Water the plants'); await a.page.click('#infoActs .main'); await until('a timed reminder, made by Google, reaches Mark', () => b.ev(() => S.reminders.some(r => r.text === 'Water the plants'))); await end(F, a, b);
    },
    async 'bills'(F) {
      const [a, b] = await Promise.all([phone(F, 'u1', L1).then(p => p.open()), phone(F, 'u2', L2).then(p => p.open())]); await Promise.all([a.ready(), b.ready()]); await a.tab('debts'); await b.tab('debts');
      const id = +await a.page.locator('[data-billpay]').first().getAttribute('data-billpay'), left = p => p.page.innerText('#view .sum b'), was = await left(a), n = F.google.data.expenses.length;
      const press = p => p.ev(id => document.querySelector(`[data-billpay="${id}"]`).click(), id); await Promise.all([press(a), press(b)]); await until('paid on both', async () => await a.ev(id => S.money.bills.find(x => x.id === id).paid, id) && await b.ev(id => S.money.bills.find(x => x.id === id).paid, id)); await until('Google has the expense', () => F.google.data.expenses.length > n); await wait(1200);
      is('one expense', F.google.data.expenses.length === n + 1, F.google.data.expenses.length - n); is('what is left stays the same', await left(a) === was, [was, await left(a)]);
      await a.ev(id => call('fin', { op: 'bill_unpaid', data: { id } }), id); await until('not paid after all, also for Mark', () => b.ev(id => !S.money.bills.find(x => x.id === id).paid, id));
      await a.ev(() => billForm()); await wait(400); await a.page.fill('#fName', 'Swimming'); await a.page.fill('#fAmt', '75'); await a.page.fill('#fDay', '28'); await a.page.click('#infoActs .main'); await until('Mark sees the new bill', () => b.ev(() => S.money.bills.some(x => x.name === 'Swimming' && x.amount === 75))); await until('Google too', () => F.google.data.bills.some(x => x.name === 'Swimming')); await end(F, a, b);
    },
    async 'what Google does itself reaches everybody'(F) {
      const [a, b] = await Promise.all([phone(F, 'u1', L1).then(p => p.open()), phone(F, 'u2', L2).then(p => p.open())]); await Promise.all([a.ready(), b.ready()]); await b.tab('list');
      const id = await a.ev(() => S.items.find(i => !i.done).id); await b.page.click(`#view [data-tick="${id}"]`); await a.type(L1 === 'ru' ? 'купи Eggs и Tea' : 'buy Eggs and Tea'); await until('Anna has it', () => a.ev(() => S.items.some(i => i.n === 'Eggs') && S.items.some(i => i.n === 'Tea'))); const t = Date.now(); await until('Mark has it', async () => await b.row('Eggs') && await b.row('Tea')); const far = Date.now() - t;
      is('and the tick made meanwhile stays', await a.ev(id => S.items.find(i => i.id === id).done, id) && await b.ev(id => S.items.find(i => i.id === id).done, id)); await end(F, a, b); return `the other phone ${far} ms after the first`;
    },
    async 'without internet, closed and opened again'(F) {
      const [a, b] = await Promise.all([phone(F, 'u1', L1).then(p => p.open()), phone(F, 'u2', L2).then(p => p.open())]); await Promise.all([a.ready(), b.ready()]); await a.tab('list'); await b.tab('list');
      const id = await a.ev(() => S.items.find(i => !i.done).id); await a.offline(); await a.page.click(`#view [data-tick="${id}"]`); await a.type('Matches'); await until('both show here', async () => await a.row('Matches') && await a.ev(id => S.items.find(i => i.id === id).done, id)); await until('a quiet line says they wait', async () => /2/.test(await a.page.innerText('#pending')), 9000);
      is('Mark has neither', !await b.row('Matches')); await a.online(); await until('Mark has both', async () => await b.row('Matches') && await b.ev(id => S.items.find(i => i.id === id).done, id)); await until('the line goes', async () => !(await a.page.innerText('#pending')).trim(), 6000);
      // everything unreachable, and the app is closed before anything could be sent
      F.google.fail('*', 'down', 9999); await F.down(); await a.type('Candles'); await until('Candles here', () => a.row('Candles')); await a.page.close(); a.page = await a.ctx.newPage(); a.page.on('pageerror', e => a.errors.push(e.message)); const page = a.page; Object.assign(a, { ev: (fn, x) => page.evaluate(fn, x) });
      await page.goto(`${F.app.origin}/?check=1`); await page.waitForFunction(() => typeof S !== 'undefined' && S && document.querySelector('#view .view')); is('still there after opening again', await a.ev(() => S.items.some(i => i.n === 'Candles'))); F.google.heal(); await F.up(); await until('Google gets it', () => F.google.data.items.some(i => i.n === 'Candles'), 25000); await until('Mark sees it', () => b.row('Candles'), 25000); is('once', F.google.data.items.filter(i => i.n === 'Candles').length === 1); await until('both connected again', async () => await b.ev(() => LIVE.state().open) && await a.ev(() => LIVE.state().open), 40000); await end(F, a, b);
    },
    async 'the live server disappears and comes back'(F) {
      const [a, b] = await Promise.all([phone(F, 'u1', L1).then(p => p.open()), phone(F, 'u2', L2).then(p => p.open())]); await Promise.all([a.ready(), b.ready()]); await a.tab('list'); await b.tab('list'); await F.down();
      const id = await a.ev(() => S.items.find(i => !i.done).id), t = Date.now(); await a.page.click(`#view [data-tick="${id}"]`); await until('at once on this phone', () => a.ev(id => S.items.find(i => i.id === id).done, id)); await until('Google gets it directly', () => F.google.data.items.find(i => i.id === id).done, 15000); const direct = Date.now() - t;
      await a.type('Batteries'); await until('new things too', () => F.google.data.items.some(i => i.n === 'Batteries'), 15000); await b.ev(() => call('state', null, { fresh: true })); await until('Mark gets it from Google', () => b.row('Batteries'), 9000); is('once', F.google.data.items.filter(i => i.n === 'Batteries').length === 1);
      await F.up(); await until('both connected again', async () => { for (const p of [a, b]) await p.ev(() => { if (!LIVE.state().open) call('state', null, { silent: true }).catch(() => {}); }); await wait(500); return await a.ev(() => LIVE.state().open) && await b.ev(() => LIVE.state().open); }, 75000); await a.page.click(`[data-list-basket] [data-untick="${id}"]`); await until('at once again', () => b.ev(id => !S.items.find(i => i.id === id).done, id), 3000); await end(F, a, b); return `Google had it after ${direct} ms`;
    },
    async 'Google says no, or nothing'(F) {
      const [a, b] = await Promise.all([phone(F, 'u1', L1).then(p => p.open()), phone(F, 'u2', L2).then(p => p.open())]); await Promise.all([a.ready(), b.ready()]); await a.tab('list'); await b.tab('list'); const id = await a.ev(() => S.items.find(i => !i.done).id);
      F.google.fail('tick', 'refuse', 1, { error: 'The list is closed.' }); await a.page.click(`#view [data-tick="${id}"]`); await until('Anna reads why', async () => /The list is closed/.test(await a.page.innerText('#pending .no'))); await until('taken back on both', async () => !await a.ev(id => S.items.find(i => i.id === id).done, id) && !await b.ev(id => S.items.find(i => i.id === id).done, id));
      F.google.fail('list_manual_add', 'refuse', 1, { error: 'No room.' }); await a.type('Honey'); await until('typed words come back to the field', async () => await a.page.inputValue('#say') === 'Honey' && !await a.row('Honey')); is('and it says what it was about', /Honey.*No room/.test(await a.page.innerText('#pending .no >> nth=0')), await a.page.innerText('#pending')); await wait(3000); is('it stays until it is tapped away', await a.page.locator('#pending .no').count() === 2); for (const left of [1, 0]) { await a.page.click('#pending .no:not(.out) .xx >> nth=0'); await until('then it goes', async () => await a.page.locator('#pending .no').count() === left); } // the second one moves up when the first is gone await a.page.fill('#say', '');
      F.google.fail('tick', 'down', 2); await a.page.click(`#view [data-tick="${id}"]`); await until('Mark sees it while Google is away', () => b.ev(id => S.items.find(i => i.id === id).done, id)); await until('Google gets it later', () => F.google.data.items.find(i => i.id === id).done, 15000); await end(F, a, b);
    },
    async 'a child’s phone'(F) {
      const [a, c] = await Promise.all([phone(F, 'u1', L1).then(p => p.open()), phone(F, 'u3', L1).then(p => p.open())]); await Promise.all([a.ready(), c.ready()]); await c.tab('list'); const id = await c.ev(() => S.items.find(i => !i.done).id); await c.page.click(`#view [data-tick="${id}"]`); await until('Anna sees the child’s tick', () => a.ev(id => S.items.find(i => i.id === id).done, id));
      is('no money on the child’s phone', await c.ev(() => !S.money && !S.spending)); await a.ev(() => billPaid(S.money.bills.find(b => !b.paid).id)); await a.settled(); await wait(400); is('still none', await c.ev(() => !S.money && !S.spending)); is('no switch for the child', await c.ev(() => { openMenu(); return $('mLive').hidden === !liveOn(); })); await end(F, a, c);
    },
    async 'changing the language'(F) {
      const a = await (await phone(F, 'u1', 'en')).open(); await a.ready(); await a.tab('list'); await a.type('Toothpicks'); await until('added', () => a.row('Toothpicks')); await a.ev(() => setLang('ru')); a.lang = 'ru'; await until('the page is Russian', () => a.ev(() => S.lang === 'ru' && S.items.some(i => i.n === 'Toothpicks')), 15000); await a.ready();
      const id = await a.ev(() => S.items.find(i => !i.done).id); await a.page.click(`#view [data-tick="${id}"]`); await until('Google has it', () => F.google.data.items.find(i => i.id === id).done); await a.ev(() => setLang('en')); a.lang = 'en'; await until('and back', () => a.ev(() => S.lang === 'en')); await a.ready(); await end(F, a);
    },
    async 'the switch in the menu and signing out'(F) {
      const a = await (await phone(F, 'u1', L1, { live: '0' })).open(), b = await (await phone(F, 'u2', L2)).open(); await b.ready(); await b.tab('list'); is('off to begin with', !await a.ev(() => LIVE.active())); await a.page.click('#menuBtn'); await wait(400); is('Anna sees the switch', await a.page.locator('#liveBtn').isVisible());
      await a.page.click('#liveBtn'); await until('it says connected', async () => await a.ev(() => LIVE.state().open && $('liveSub').textContent === localLabel('Connected', 'Подключено')), 9000); await a.page.click('#liveBtn'); is('off again', !await a.ev(() => LIVE.active())); await a.ev(() => closeMenu()); await wait(300); await a.tab('list');
      const id = await a.ev(() => S.items.find(i => !i.done).id); await a.page.click(`#view [data-tick="${id}"]`); await until('works as before', () => F.google.data.items.find(i => i.id === id).done); await b.ev(() => call('state', null, { fresh: true })); await until('Mark finds it', () => b.ev(id => S.items.find(i => i.id === id).done, id)); await end(F, b);
      await a.ev(() => openMenu()); await a.page.click('#liveBtn'); await until('on', () => a.ev(() => LIVE.state().open)); await a.page.click('#mSignOut'); await wait(300); await a.page.locator('#infoActs button').last().click(); await until('signed out', () => a.ev(() => !S && !localStorage.getItem('nest_token')), 8000); is('nothing is left', await a.ev(() => !LIVE.state().open && !Object.keys(localStorage).some(k => /^domo_live_|^domo_out_|^nc_state/.test(k))), await a.ev(() => Object.keys(localStorage))); is('no errors', !a.errors.length, a.errors);
    },
    async 'opening again'(F) {
      const [a, b] = await Promise.all([phone(F, 'u1', L1).then(p => p.open()), phone(F, 'u2', L1).then(p => p.open())]); await Promise.all([a.ready(), b.ready()]); await wait(1500); await a.page.goto('about:blank'); await b.tab('list'); await b.type('Yoghurt'); await until('Google has it', () => F.google.data.items.some(i => i.n === 'Yoghurt')); const direct = []; a.page.on('request', r => { if (/exec/.test(r.url()) && /"state"/.test(r.postData() || '')) direct.push(r.postData()); });
      await a.page.goto(`${F.app.origin}/?check=1`); const ms = await a.page.waitForFunction(() => typeof S !== 'undefined' && S && S.items.some(i => i.n === 'Yoghurt') && performance.now()).then(h => h.jsonValue()); is('without asking Google', !direct.length, direct); await a.ready(); await end(F, a, b); return `news on the screen ${Math.round(ms)} ms after opening`;
    },
    // ---- trouble ----
    async 'only the live server is cut off from Google'(F) {
      const [a, b] = await Promise.all([phone(F, 'u1', L1).then(p => p.open()), phone(F, 'u2', L2).then(p => p.open())]); await Promise.all([a.ready(), b.ready()]); await a.tab('list'); await b.tab('list'); F.google.fail('*', 'down', 9999, { via: 'live' });
      const id = await b.ev(() => S.items.find(i => !i.done).id), t = Date.now(); await a.type('Candles'); await b.page.click(`#view [data-tick="${id}"]`); await until('both see both at once', async () => await b.row('Candles') && await a.ev(id => S.items.find(i => i.id === id).done, id)); F.google.data.items.push({ id: 9001, n: 'Nappies', e: '🥬', g: 'groceries', by: 'Anna', at: Date.now(), done: false }); F.google.bump();
      await until('Google gets both from the phones', () => F.google.data.items.some(i => i.n === 'Candles') && F.google.data.items.find(i => i.id === id).done, 45000); const ms = Date.now() - t; await until('both see what is new at Google', async () => await a.row('Nappies') && await b.row('Nappies'), 35000); is('once', F.google.data.items.filter(i => i.n === 'Candles').length === 1); is('nobody is told of trouble', !await a.page.locator('#pending .no').count() && !await b.page.locator('#pending .no').count());
      F.google.heal(); await until('back to the live server', async () => { for (const p of [a, b]) await p.ev(() => { if (!LIVE.state().usable) call('state', null, { silent: true }).catch(() => {}); }); await wait(700); return await a.ev(() => LIVE.state().usable) && await b.ev(() => LIVE.state().usable); }, 45000); await until('and connected', async () => await a.ev(() => LIVE.state().open && !!LIVE.state().tag) && await b.ev(() => LIVE.state().open && !!LIVE.state().tag), 30000);
      await b.page.click(`[data-list-basket] [data-untick="${id}"]`); await until('at once again', () => a.ev(id => !S.items.find(i => i.id === id).done, id), 3000); await end(F, a, b); return `Google had both after ${ms} ms`;
    },
    async 'the live server disappears with changes it has taken'(F) {
      F.app.to.minute = 6000; F.change['const HELD = 30 * SECOND'] = 'const HELD = 3 * SECOND'; const [a, b] = await Promise.all([phone(F, 'u1', L1).then(p => p.open()), phone(F, 'u2', L2).then(p => p.open())]); await Promise.all([a.ready(), b.ready()]); await a.tab('list'); const n = F.google.data.expenses.length; F.google.fail('*', 'down', 9999, { via: 'live' }); const id = await a.ev(() => S.items.find(i => !i.done).id);
      await a.page.click(`#view [data-tick="${id}"]`); await a.ev(() => { void call('fin', { op: 'bill_paid', data: { id: 32 } }); void call('note_add', { text: 'Keys are under the mat' }); }); await until('the live server has them', () => a.ev(() => LIVE.state().onWay === 3)); await F.down(); const t = Date.now(), asking = setInterval(() => a.ev(() => { call('state', null, { silent: true }).catch(() => {}); }).catch(() => {}), 1500); // Google answers long before the minute is over, and then only says that there is nothing new
      await until('Google gets the tick from the phone', () => F.google.data.items.find(i => i.id === id).done, 45000); await until('the payment and the note too', () => F.google.data.bills.find(x => x.id === 32).paid && F.google.data.notes.some(x => /under the mat/.test(x.text)), 45000); const ms = Date.now() - t; clearInterval(asking); F.google.heal(); await F.up();
      await until('both connected again', async () => { for (const p of [a, b]) await p.ev(() => { if (!LIVE.state().open) call('state', null, { silent: true }).catch(() => {}); }); await wait(500); return await a.ev(() => LIVE.state().open) && await b.ev(() => LIVE.state().open); }, 75000); await wait(4000); is('paid once', F.google.data.expenses.length === n + 1, F.google.data.expenses.length - n); is('one note', F.google.data.notes.filter(x => /under the mat/.test(x.text)).length === 1); await end(F, a, b); return `Google had them after ${ms} ms`;
    },
    async 'closed while Google is busy with a note and a payment'(F) {
      F.app.to.minute = 6000; const a = await (await phone(F, 'u1', L1)).open(); await a.ready(); const n = F.google.data.expenses.length; await F.down(); await until('it talks to Google itself', async () => { await a.ev(() => call('state', null, { silent: true }).catch(() => {})); return !await a.ev(() => LIVE.state().usable); });
      F.google.fail('note_add', 'slow', 1, { ms: 2500 }); await a.ev(() => { void call('note_add', { text: 'Dinner at seven' }); }); await until('Google writes the note down', () => F.google.data.notes.some(x => x.text === 'Dinner at seven')); await a.page.close(); await a.again(); is('it is still on its way', await a.ev(() => LIVE.state().waiting) === 1);
      F.google.fail('fin', 'slow', 1, { ms: 2500 }); await a.ev(() => { void call('fin', { op: 'bill_paid', data: { id: 32 } }); }); await until('Google notes the payment', () => F.google.data.expenses.length > n, 20000); await a.page.close(); await a.again(); await until('both are certain', () => a.ev(() => !LIVE.state().waiting), 30000);
      is('one note', F.google.data.notes.filter(x => x.text === 'Dinner at seven').length === 1); is('one payment', F.google.data.expenses.length === n + 1); is('nobody is told of trouble', !await a.page.locator('#pending .no').count()); await end(F, a);
    },
    async 'the answer got lost, then the live server is back'(F) {
      F.app.to.minute = 6000; const a = await (await phone(F, 'u1', L1)).open(), b = await (await phone(F, 'u2', L2)).open(); await a.ready(); await F.down(); F.google.fail('note_add', 'lost', 1); await a.ev(() => { void call('note_add', { text: 'Back at nine' }); }); await until('Google has it', () => F.google.data.notes.some(x => x.text === 'Back at nine'), 20000); await F.up();
      await until('certain again', () => a.ev(() => !LIVE.state().waiting && !LIVE.state().onWay), 45000); is('sent once', F.google.count('note_add') === 1, F.google.count('note_add')); is('one note', F.google.data.notes.filter(x => x.text === 'Back at nine').length === 1); await b.ev(() => call('state', null, { fresh: true })); await end(F, a, b);
    },
    async 'a change from hours ago does not undo something newer'(F) {
      const [a, b] = await Promise.all([phone(F, 'u1', L1).then(p => p.open()), phone(F, 'u2', L1).then(p => p.open())]); await Promise.all([a.ready(), b.ready()]);
      for (const [live, id, theirs] of [[true, 1, 'Oat milk'], [false, 3, 'Cherry tomatoes']]) { // over the live server, then straight to Google
        if (!live) await F.down(); await a.offline(); await a.ev(id => { void call('item_edit', { id, name: 'Mine ' + id }); void call('tick', { id: id + 1 }); }, id); await wait(300); await a.later(3 * 36e5);
        await b.ev(([id, name]) => { void call('item_edit', { id, name }); }, [id, theirs]); await until('Google has the newer name', () => F.google.data.items.find(i => i.id === id).n === theirs, 20000); await a.online(); await a.again();
        await until('Anna is told', async () => new RegExp(`Mine ${id}.*${L1 === 'ru' ? 'изменил' : 'meanwhile'}`).test(await a.told()), 30000); await until('what nobody else touched is done', () => F.google.data.items.find(i => i.id === id + 1).done, 20000); is('the newer name stays', F.google.data.items.find(i => i.id === id).n === theirs); await until('Anna sees it', () => a.ev(([id, n]) => S.items.find(i => i.id === id).n === n, [id, theirs]));
      }
      await end(F, a);
    },
    async 'after ten days a change is told, not made'(F) {
      const a = await (await phone(F, 'u1', L1)).open(); await a.ready(); await a.tab('list'); await a.offline(); await a.type('Honey'); await until('here', () => a.row('Honey')); await a.later(11 * 864e5); await a.online(); await a.again();
      await until('Anna is told', async () => /Honey/.test(await a.told()), 9000); await a.tab('list'); is('the words are back in the field', await a.page.inputValue('#say') === 'Honey', await a.page.inputValue('#say')); await wait(2500); is('Google never got it', !F.google.data.items.some(i => i.n === 'Honey')); await end(F, a);
    },
    async 'the phone has no room left'(F) {
      const [a, b] = await Promise.all([phone(F, 'u1', L1).then(p => p.open()), phone(F, 'u2', L1).then(p => p.open())]); await Promise.all([a.ready(), b.ready()]); await a.tab('list'); await b.tab('list'); await wait(1500); await a.ev(() => { let n = 0; for (let size = 5e5; size >= 1; size = Math.floor(size / 4)) for (;;) try { localStorage.setItem('junk' + n++, 'x'.repeat(size)); } catch (e) { break; } });
      const long = 'Birthday cake with cherries, two layers, from the bakery at the corner'; for (let i = 0; i < 12; i++) { await b.ev(name => call('list_manual_add', { names: [name] }), long + ' ' + i); } await until('Anna sees the news', () => a.ev(n => S.items.some(i => i.n === n), long + ' 11')); await a.type('Honey'); await until('a change of her own gets through', () => F.google.data.items.some(i => i.n === 'Honey')); await wait(1500); await a.page.close(); await a.again();
      await until('after opening again the news is there', () => a.ev(n => S.items.some(i => i.n === n) && S.items.some(i => i.n === 'Honey'), long + ' 11'), 9000); await a.ready(); await end(F, a, b);
    },
    async 'Google refuses while the app is closed'(F) {
      const a = await (await phone(F, 'u1', L1)).open(); await a.ready(); await a.tab('list'); F.google.fail('list_manual_add', 'down', 1); F.google.fail('list_manual_add', 'refuse', 1, { error: 'No room.' }); await a.type('Honey'); await until('the live server has it', () => a.ev(() => LIVE.state().onWay === 1)); await a.page.close(); await wait(4000); is('Google has refused it', F.google.log.some(l => l.act === 'list_manual_add' && l.refused), F.google.log.slice(-4));
      await a.again(); await until('Anna reads it at the next opening', async () => /Honey.*No room/.test(await a.told()), 9000); await a.tab('list'); is('the words are back in the field', await a.page.inputValue('#say') === 'Honey'); await a.page.close(); await a.again(); await a.ready(); await wait(1000); is('and only once', !/Honey/.test(await a.told())); await end(F, a);
    },
    async 'somebody is taken out of the family'(F) {
      const [a, b] = await Promise.all([phone(F, 'u1', L1).then(p => p.open()), phone(F, 'u2', L2).then(p => p.open())]); await Promise.all([a.ready(), b.ready()]); await a.ev(() => call('admin_user', { id: 'u2', op: 'revoke' })); const t = Date.now(); await until('Mark is out', () => b.ev(() => !LIVE.state().open), 5000); const ms = Date.now() - t; await a.ev(() => { void call('note_add', { text: 'The door code is 4711' }); }); await a.settled(); await wait(1500);
      is('and reads nothing new', !/4711/.test(await b.ev(() => JSON.stringify(S) + JSON.stringify(localStorage)))); await end(F, a); return `out after ${ms} ms`;
    },
    async 'open in two windows on one phone'(F) {
      F.app.to.minute = 6000; const a = await (await phone(F, 'u1', L1)).open(); await a.ready(); await F.down(); await until('it talks to Google itself', async () => { await a.ev(() => call('state', null, { silent: true }).catch(() => {})); return !await a.ev(() => LIVE.state().usable); }); const n = F.google.data.expenses.length;
      F.google.fail('note_add', 'lost', 1); F.google.fail('fin', 'lost', 1); await a.ev(() => { void call('note_add', { text: 'Feed the cat' }); void call('fin', { op: 'bill_paid', data: { id: 32 } }); }); await until('Google has both', () => F.google.data.notes.some(x => x.text === 'Feed the cat') && F.google.data.expenses.length > n, 20000); const first = a.page, look = a.ev; await a.again();
      await until('both windows are certain', async () => !await a.ev(() => LIVE.state().waiting) && !await look(() => LIVE.state().waiting), 40000); is('one note', F.google.data.notes.filter(x => x.text === 'Feed the cat').length === 1); is('one payment', F.google.data.expenses.length === n + 1); await first.close(); await end(F, a);
    },
    async 'inside Telegram'(F) {
      const a = await (await phone(F, 'u1', L1, { tg: 4242 })).open(), b = await (await phone(F, 'u2', L2)).open(); await b.ready(); await until('gets its own login once', () => a.ev(() => !!localStorage.getItem('domo_live_tg')), 9000); await a.ready(); is('only once', F.google.log.filter(l => l.act === 'make_token').length === 1); await a.tab('list'); await b.tab('list');
      const id = await a.ev(() => S.items.find(i => !i.done).id); await a.page.click(`#view [data-tick="${id}"]`); await until('Mark sees it', () => b.ev(id => S.items.find(i => i.id === id).done, id)); await end(F, a, b);
    },
  };
  const third = /^(\d)\/(\d)$/.exec(part || ''); let bad = 0; const list = Object.entries(tests).filter(([name], i) => !part || (third ? i % third[2] === third[1] - 1 : name.includes(part))), jobs = list[Symbol.iterator]();
  await Promise.all([1, 2].map(async () => { for (const [name, fn] of jobs) {
    const t = Date.now(); let F, limit; try { F = await family({ speed: +process.env.LIVE_SPEED || .06, persist: `${process.env.LIVE_TMP || process.env.LIVE_TOOLS}/app-${process.pid}-${list.findIndex(x => x[0] === name)}` }); const said = await Promise.race([fn(F), new Promise((_, no) => { limit = setTimeout(() => no(Error('took too long')), 100000); })]); console.log(`ok   ${name} (${((Date.now() - t) / 1000).toFixed(1)} s)${said ? ': ' + said : ''}`); }
    catch (e) { bad++; console.log(`BAD  ${name} (${((Date.now() - t) / 1000).toFixed(1)} s)\n     ${String(e.message).slice(0, 2500)}`); } finally { clearTimeout(limit); await F?.stop().catch(() => {}); }
  } }));
  for (let i = 0; i < list.length; i++) rmSync(`${process.env.LIVE_TMP || process.env.LIVE_TOOLS}/app-${process.pid}-${i}`, { recursive: true, force: true });
  await browser.close(); console.log(bad ? bad + ' BAD' : 'all good'); process.exit(bad ? 1 : 0);
}
