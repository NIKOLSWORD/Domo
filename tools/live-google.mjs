// A made-up Google for testing the live server: it keeps a made-up family's data the way the real server does and is just as slow.
// import { madeUpGoogle } and use .url, or run: node tools/live-google.mjs [port]. No real names, accounts or money.
import http from 'http';
import { demoFixture } from './fixture.demo.mjs';

const LISTS = { groceries: ['🥬', 'Groceries', 'Продукты'], pharmacy: ['💊', 'Pharmacy', 'Аптека'], household: ['🧴', 'Household', 'Для дома'], other: ['📦', 'Other', 'Другое'] };
const BILL_E = { bill: '🧾', tax: '🏛', loan: '🏦', rent: '🏠', subscription: '📺', utility: '💡', insurance: '🛡', other: '📌' }, DATE_E = { birthday: '🎂', anniversary: '💍', nameday: '😇', other: '⭐' };
const EVERY = { en: { daily: 'every day', weekly: 'every week', monthly: 'every month' }, ru: { daily: 'каждый день', weekly: 'каждую неделю', monthly: 'каждый месяц' } };
const AREA = { list_manual_add: 'list', item_edit: 'list', tick: 'list', untick: 'list', del_item: 'list', clear_bought: 'list', low_add: 'list', low_snooze: 'list', low_auto: 'list', cancel_reminder: 'reminders', reminder_edit: 'reminders',
  date_save: 'reminders', date_del: 'reminders', place_rem_done: 'reminders', fin: 'money', note_add: 'notes', note_del: 'notes' };
const FULL = { list: 'full', money: 'full', reminders: 'full', spent: 'full', meals: 'full', diary: 'full', notes: 'full' };
const wait = ms => new Promise(r => setTimeout(r, ms)), lower = s => String(s).toLowerCase(), cents = n => Math.round(n * 100) / 100;
const reads = new Set(['state', 'accounts', 'body_get', 'expenses', 'food_get', 'grocery_history_deals', 'grocery_prices', 'meals_get', 'person', 'receipt_get', 'repeat_buys_get', 'voice_history', 'make_token']);

export function madeUpGoogle({ home = '-1001', speed = 1 } = {}) {
  const fx = { en: demoFixture('en'), ru: demoFixture('ru') }, EN = structuredClone(fx.en({ action: 'state' }).state), RU = structuredClone(fx.ru({ action: 'state' }).state);
  const words = new Map(), both = (a, b) => { if (a && b && a !== b) { words.set(a, { en: a, ru: b }); words.set(b, { en: a, ru: b }); } return a; }, tr = (x, L) => words.get(x)?.[L] ?? x;
  const pair = (A, B, k) => A.forEach((x, i) => both(x[k], B[i]?.[k]));
  pair(EN.items, RU.items, 'n'); pair(EN.reminders, RU.reminders, 'text'); pair(EN.notes, RU.notes, 'text'); pair(EN.money.bills, RU.money.bills, 'name'); pair(EN.dates, RU.dates, 'name'); pair(EN.debts, RU.debts, 'person'); pair(EN.shop.low, RU.shop.low, 'n');
  [['Anna', 'Анна'], ['Mark', 'Марк'], ['Lena', 'Лена'], ['Milk', 'Молоко'], ['Bread', 'Хлеб'], ['Apples', 'Яблоки']].forEach(([a, b]) => both(a, b));
  const people = { u1: { name: 'Anna', lv: FULL, admin: true }, u2: { name: 'Mark', lv: FULL }, u3: { name: 'Lena', lv: { ...FULL, list: 'full', money: 'off', reminders: 'view', spent: 'off', meals: 'view' } }, u9: { name: 'Eve', lv: FULL, home: '-2002' } };
  const D = { seq: 5000, lists: LISTS, autoLow: false, snooze: {}, paused: false,
    items: EN.items.map(i => ({ id: i.id, n: i.n, e: i.e, g: LISTS[i.g] ? i.g : 'household', by: i.by, at: Date.now() - 9e6, done: i.done, doneAt: i.doneAt, doneBy: i.doneBy, cl: i.cl ? { u: 'u2', n: i.cl, ts: Date.now() } : undefined })),
    reminders: EN.reminders.map(r => ({ id: r.id, text: r.text, by: r.by, repeat: r.repeatCode, event: r.leads.some(Boolean) ? r.ts : null, at: r.ts, leads: r.leads.some(Boolean) ? r.leads : null })),
    notes: EN.notes.map(n => ({ ...n, uid: 'u2' })), placeRems: EN.placeReminders.map(r => ({ ...r, place: lower(r.place), uid: 'u1', ts: Date.now() - 9e6 })),
    dates: EN.dates.map(d => ({ id: d.id, name: d.name, kind: d.kind, m: d.m, d: d.d, y: d.y, scope: d.scope, uid: 'u1', leads: [0, 3] })),
    bills: EN.money.bills.map(b => ({ ...b })), expenses: [], low: EN.shop.low };
  const M0 = EN.money.totals.GEL, paid0 = D.bills.filter(b => b.paid).reduce((a, b) => a + b.amount, 0), shared = 4800;
  let rev = 1, lock = Promise.resolve(); const faults = []; const log = [];

  const tbilisi = () => new Date(Date.now() + 4 * 36e5);
  const next = (m, d) => { const t = tbilisi(), noon = Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate(), 12); const on = y => Date.UTC(y, m - 1, m === 2 && d === 29 && y % 4 ? 28 : d, 12); let y = t.getUTCFullYear(); if (on(y) < noon) y++; return { days: Math.round((on(y) - noon) / 864e5), y }; };
  function money(L) {
    const t = tbilisi(), last = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate(), sum = f => D.bills.filter(f).reduce((a, b) => a + b.amount, 0), fresh = D.expenses.reduce((a, e) => a + e.amount, 0);
    const bills = D.bills.map(b => ({ id: b.id, name: tr(b.name, L), amount: b.amount, cur: b.cur, day: b.day, kind: b.kind, emoji: b.emoji, months: b.months || 0, paid: !!b.paid, inDays: Math.min(b.day, last) - t.getUTCDate(), lastPaid: b.lastPaid || 0 }))
      .sort((a, b) => (a.paid - b.paid) || (a.inDays - b.inDays));
    const T = { ...M0, bills: cents(sum(() => true)), billsPaid: cents(sum(b => b.paid)), spent: cents(M0.spent + fresh), cashSpent: cents(M0.cashSpent + fresh) };
    T.leftBeforeWallet = cents(shared - T.cashSpent - (T.bills - T.billsPaid));
    return { ...structuredClone((L === 'ru' ? RU : EN).money), bills, totals: { GEL: T } };
  }
  function state(uid, L) {
    const P = people[uid], base = structuredClone(L === 'ru' ? RU : EN), see = a => P.lv[a] !== 'off', fresh = D.expenses.reduce((a, e) => a + e.amount, 0);
    if (fresh) { const c = base.spending.cats.find(c => c.key === 'bills'); c ? c.amount = cents(c.amount + fresh) : base.spending.cats.push({ key: 'bills', e: '🧾', name: L === 'ru' ? 'Счета' : 'Bills', amount: cents(fresh), cur: 'GEL' }); base.spending.totals[0].amount = cents(base.spending.totals[0].amount + fresh); base.spending.cats.sort((a, b) => b.amount - a.amount); }
    return { ...base, me: tr(P.name, L), lang: L, admin: !!P.admin, deviceAccountKey: 'demo-' + uid, serverVersion: 'made-up',
      household: { ...base.household, id: P.home || home, members: Object.values(people).filter(x => x.home === P.home && !x.removed).map(x => tr(x.name, L)), kind: 'group', paused: D.paused },
      lists: Object.keys(LISTS).map(k => ({ key: k, e: LISTS[k][0], name: LISTS[k][L === 'ru' ? 2 : 1] })),
      items: see('list') ? D.items.map(i => ({ id: i.id, n: tr(i.n, L), e: i.e, at: i.at || 0, doneAt: i.doneAt || 0, g: LISTS[i.g] ? i.g : 'other', by: tr(i.by || '', L), done: !!i.done, doneBy: i.doneBy || '', cl: i.cl && !i.done ? i.cl.n : '' })) : [],
      shop: see('list') ? { ...base.shop, low: D.low.filter(l => !(D.snooze[l.k] > Date.now())).map(l => ({ ...l, n: tr(l.n, L) })) } : null,
      money: see('money') ? money(L) : null, debts: see('money') ? base.debts : [], spending: see('spent') ? { ...base.spending, ym: base.money.monthKey } : null,
      reminders: see('reminders') ? D.reminders.slice().sort((a, b) => (a.event || a.at) - (b.event || b.at)).map(r => ({ id: r.id, text: tr(r.text, L), originalText: r.text, repeatCode: r.repeat, by: r.by, ts: r.event || r.at, when: 'w', next: 'n', soon: 's',
        repeat: r.repeat !== 'none' ? EVERY[L][r.repeat] : '', alerts: [], leads: r.event ? r.leads : [], hasVoiceTranscript: false })) : [],
      dates: see('reminders') ? D.dates.filter(e => e.scope !== 'me' || e.uid === uid).map(e => { const n = next(e.m, e.d); return { id: e.id, name: tr(e.name, L), kind: e.kind, e: DATE_E[e.kind], m: e.m, d: e.d, y: e.y || 0, scope: e.scope, leads: e.leads, mine: e.uid === uid, me: false, member: '', inDays: n.days, turns: e.y ? n.y - e.y : 0 }; }).sort((a, b) => a.inDays - b.inDays) : [],
      notes: see('notes') ? D.notes.map(n => ({ ...n, text: tr(n.text, L), by: tr(n.by, L), to: tr(n.to, L) })) : [],
      placeReminders: D.placeRems.filter(r => r.uid === uid).map(r => ({ id: r.id, text: r.text, place: r.place, ts: r.ts })), autoLow: D.autoLow, perm: { role: P.admin ? 'adult' : 'member', badge: '', lv: { ...P.lv }, voice: true } };
  }
  const trim = () => { const done = D.items.filter(i => i.done).sort((a, b) => (a.doneAt || 0) - (b.doneAt || 0)), drop = done.slice(0, Math.max(0, done.length - 15)); D.items = D.items.filter(i => !drop.includes(i)); };
  const addItems = (names, list, who) => names.forEach(name => { const ex = D.items.find(i => lower(i.n) === lower(name)); if (ex) { ex.done = false; return; } D.items.push({ id: ++D.seq, n: name, e: (LISTS[list] || LISTS.other)[0], g: LISTS[list] ? list : 'other', by: who, at: Date.now() }); });
  const leads = L => { const out = (Array.isArray(L) ? L : [0]).map(Number).filter(m => isFinite(m) && m >= 0 && m <= 86400).map(Math.round); return out.length ? [...new Set(out)].sort((a, b) => b - a) : [60]; };
  const byName = (L, name) => { const n = lower(name || '').trim(); return n ? L.find(x => lower(x.name) === n) || L.find(x => lower(x.name).includes(n) || n.includes(lower(x.name))) : null; };

  // What each action does, in the real server's words. Returns extra fields for the answer; throws to refuse.
  const DO = {
    tick: (q, who) => { const i = D.items.find(i => i.id === Number(q.id)); if (i) { i.done = true; i.doneAt = Date.now(); i.doneBy = who; } trim(); },
    untick: q => { const i = D.items.find(i => i.id === Number(q.id)); if (i) { i.done = false; delete i.doneAt; } },
    del_item: q => { D.items = D.items.filter(i => i.id !== Number(q.id)); }, clear_bought: () => { D.items = D.items.filter(i => !i.done); },
    item_edit: q => { const n = String(q.name || '').trim().slice(0, 100), i = D.items.find(i => i.id === Number(q.id)); if (!n) throw Error('Enter a name.'); if (!i) throw Error('Item not found.'); i.n = n; },
    item_claim: (q, who, uid) => { const i = D.items.find(i => i.id === Number(q.id)); if (!i) return; if (q.on) i.cl = { u: uid, n: who, ts: Date.now() }; else delete i.cl; },
    list_manual_add: (q, who) => { const names = [...new Set((Array.isArray(q.names) ? q.names : [q.name]).map(x => String(x || '').trim().slice(0, 100)).filter(Boolean))].slice(0, 30); if (!names.length) throw Error('Choose an item to add.'); addItems(names, /^[a-z_]{1,24}$/.test(q.list || '') ? q.list : 'groceries', who); },
    low_add: (q, who) => { const x = D.low.find(l => l.k === q.k); if (x) { addItems([x.n], 'groceries', who); D.snooze[q.k] = Date.now() + 3 * 864e5; } }, low_snooze: q => { D.snooze[q.k] = Date.now() + 7 * 864e5; }, low_auto: q => { D.autoLow = !!q.on; },
    cancel_reminder: q => { D.reminders = D.reminders.filter(r => r.id !== Number(q.id)); },
    reminder_edit: q => { const text = String(q.text || '').trim().slice(0, 250), ts = Number(q.ts), r = D.reminders.find(r => r.id === Number(q.id)); if (!text || !(ts > 0) || !['none', 'daily', 'weekly', 'monthly'].includes(q.repeat)) throw Error('Invalid reminder.'); if (!r) throw Error('Not found.');
      const L = leads(q.leads); r.text = text; r.repeat = q.repeat; if (r.event || L.some(Boolean)) { r.event = ts; r.leads = L; } else r.at = ts; },
    place_rem_add: (q, who, uid) => { const text = String(q.text || '').trim().slice(0, 200), place = lower(String(q.place || '').trim()).slice(0, 40); if (!text || !place) throw Error('Write the reminder and pick a place.'); D.placeRems = D.placeRems.slice(-29).concat({ id: ++D.seq, text, place, uid, ts: Date.now() }); },
    place_rem_done: (q, who, uid) => { const ids = (Array.isArray(q.ids) ? q.ids : [q.id]).map(Number); D.placeRems = D.placeRems.filter(r => !(ids.includes(r.id) && r.uid === uid)); },
    date_save: (q, who, uid) => { const x = q.data || {}, name = String(x.name || '').trim().slice(0, 40), m = Number(x.m), d = Number(x.d), y = Number(x.y) || 0; if (!name || !(m >= 1 && m <= 12) || !(d >= 1 && d <= 31)) throw Error('Name and date, please.');
      const kind = DATE_E[x.kind] ? x.kind : 'birthday', old = x.id ? D.dates.find(e => e.id === x.id) : D.dates.find(e => lower(e.name) === lower(name) && e.kind === kind), e = old || { id: (Date.now() + ++D.seq).toString(36), uid };
      Object.assign(e, { name, kind, m, d, y: y > 1900 && y <= new Date().getFullYear() ? y : old && !x.y ? old.y : 0, scope: x.scope === 'me' ? 'me' : x.scope === 'family' ? 'family' : old ? old.scope : 'family', leads: Array.isArray(x.leads) ? x.leads.map(Number).filter(n => [0, 1, 3, 7, 14].includes(n)) : old ? old.leads : [0, 3] }); if (!old) D.dates.push(e); },
    date_del: q => { D.dates = D.dates.filter(e => e.id !== q.id); },
    note_add: (q, who, uid) => { const text = String(q.text || '').trim().slice(0, 200); if (!text) throw Error('Write something first.'); D.notes = D.notes.concat({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), by: who, uid, to: q.to && !/^(everyone|all|все|всем)$/i.test(q.to) ? q.to : '', text, ts: Date.now() }).slice(-12); return { notes: structuredClone(D.notes), state: undefined }; },
    note_del: q => { D.notes = D.notes.filter(n => n.id !== q.id); return { notes: structuredClone(D.notes), state: undefined }; },
    fin: (q, who) => { const x = q.data || {}, b = D.bills.find(b => b.id === Number(x.id)); let note = '';
      if (q.op === 'bill_save') { let s = x.id ? b : byName(D.bills, x.name); if (!s) { s = { id: ++D.seq, lastPaid: 0 }; D.bills.push(s); } s.name = String(x.name || s.name || 'Bill').slice(0, 40); if (Number(x.amount)) s.amount = Math.abs(Number(x.amount)); s.amount = s.amount || 0; s.cur = String(x.currency || s.cur || 'GEL').toUpperCase().slice(0, 3);
        if (Number(x.day)) s.day = Math.min(31, Math.max(1, Math.round(Number(x.day)))); s.day = s.day || 1; s.kind = BILL_E[x.kind] ? x.kind : s.kind || 'bill'; s.emoji = String(x.emoji || s.emoji || BILL_E[s.kind]).slice(0, 4); if (x.months !== undefined) s.months = Math.max(0, Number(x.months) || 0); }
      if (q.op === 'bill_paid' && b) { b.paid = true; if (b.months) b.months = Math.max(0, b.months - 1); b.lastPaid = Date.now(); D.expenses.push({ amount: b.amount, cur: b.cur, name: b.name, who }); note = '✅ ' + b.name; }
      if (q.op === 'bill_unpaid' && b) b.paid = false; if (q.op === 'bill_del') D.bills = D.bills.filter(b => b.id !== Number(x.id)); return { note }; },
    say: (q, who) => { const t = String(q.text || ''), r = t.match(/(\d{4}-\d\d-\d\d) (\d\d:\d\d): (.+)$/), buy = t.match(/^(?:buy|купить|купи) (.+)$/i);
      if (r) { D.reminders.push({ id: ++D.seq, text: r[3], by: who, repeat: 'none', event: null, at: Date.parse(r[1] + 'T' + r[2] + ':00+04:00'), leads: null }); return { go: 'reminders' }; } if (buy) { addItems(buy[1].split(/,| and | и /).map(x => x.trim()), 'groceries', who); return { go: 'list' }; } return { answer: 'OK' }; },
    admin_user: (q, who, uid) => { if (uid !== 'u1') throw Error('Not allowed.'); if (q.op === 'revoke') people[q.id].removed = true; return { state: undefined, admin: {} }; },
    make_token: (q, who, uid) => ({ token: 'v1.' + uid + '.' + who + '.sig', state: undefined }) };

  /** One request, as the real server handles it: slow, one writer at a time, always an answer in JSON. */
  async function answer(q) {
    const act = q.action || 'state', L = q.lang === 'ru' ? 'ru' : 'en', uid = /^v1\.(u\d)\./.exec(q.token || '')?.[1] || /^tg\.(u\d)$/.exec(q.initData || '')?.[1], P = people[uid]; log.push({ act, uid, at: Date.now(), q });
    try {
      if (!P) { await wait(700 * speed); throw Error('Please connect Domo again.'); } if (P.removed) { await wait(700 * speed); throw Error('Your access to Domo was removed.'); }
      const tag = () => ['r' + rev, uid, L, tbilisi().toISOString().slice(0, 10)].join('|'); // as at the real server, a new day is a new tag
      if (act === 'state') { const now = tag(); if (q.since === now) { await wait(900 * speed); return { ok: true, same: true, tag: now }; } const s = state(uid, L); await wait(2600 * speed); return { ok: true, state: s, tag: now }; }
      if (AREA[act] && P.lv[AREA[act]] !== 'full') { await wait(800 * speed); throw Error(L === 'ru' ? '🔒 Попросите взрослого' : '🔒 Ask a grown-up to do that'); }
      if (!DO[act]) { const a = structuredClone(fx[L](q)); await wait(1500 * speed); if (!reads.has(act)) rev++; if (a.state) a.state = state(uid, L); return a; }
      let more; await (lock = lock.catch(() => {}).then(async () => { await wait((act === 'say' ? 5200 : 700) * speed); more = DO[act](q, P.name, uid) || {}; if (!reads.has(act)) rev++; })); await wait(1900 * speed);
      return { ok: true, state: state(uid, L), ...more };
    } catch (e) { return { ok: false, error: e.message }; }
  }

  // Google's web apps answer a POST with "look over there": the result is fetched with a second request.
  let n = 0; const ready = new Map(), sockets = new Set();
  const server = http.createServer((req, res) => {
    const cors = { 'access-control-allow-origin': '*' }, url = new URL(req.url, 'http://x');
    if (url.pathname === '/echo') { const body = ready.get(url.searchParams.get('k')); ready.delete(url.searchParams.get('k')); res.writeHead(body ? 200 : 404, { ...cors, 'content-type': 'application/json' }); return res.end(body || ''); }
    let raw = ''; req.on('data', d => raw += d).on('end', async () => {
      let q = {}; try { q = JSON.parse(raw); } catch {}
      const f = faults.findIndex(f => (f.act === (q.action || 'state') || f.act === '*') && (!f.via || f.via === url.searchParams.get('via')) && (!f.when || f.when(q))), fault = f < 0 ? null : faults[f]; if (fault && --fault.times <= 0) faults.splice(f, 1);
      if (fault?.how === 'down') { log.push({ act: q.action, down: true, at: Date.now(), q }); await wait(300 * speed); res.writeHead(500, { ...cors, 'content-type': 'text/html' }); return res.end('<html>Sorry, unable to open the file at this time.</html>'); }
      if (fault?.how === 'refuse') { log.push({ act: q.action, refused: true, at: Date.now(), q }); await wait(700 * speed); }
      const a = fault?.how === 'refuse' ? { ok: false, error: fault.error || 'Not allowed.' } : await answer(q);
      if (fault?.how === 'lost') { res.writeHead(502, cors); return res.end('<html>Bad gateway</html>'); } // done, but nobody hears about it
      if (fault?.how === 'slow') await wait(fault.ms || 8000);
      if (!server.listening) return; const k = String(++n); ready.set(k, JSON.stringify(a)); res.writeHead(302, { ...cors, location: `http://127.0.0.1:${server.address().port}/echo?k=${k}` }); res.end();
    });
  }).on('connection', s => { sockets.add(s); s.on('close', () => sockets.delete(s)); });
  const G = { data: D, people, state, answer, log, words, bump: () => rev++, forgetRev: () => { rev = 0; }, // the real one forgets after six hours and starts from 0 again
    count: act => log.filter(l => l.act === act && !l.down && !l.refused).length, fail: (act, how, times = 1, x = {}) => faults.push({ act, how, times, ...x }), heal: () => faults.splice(0),
    listen: (port = 0) => new Promise(r => server.listen(port, '127.0.0.1', () => { G.url = `http://127.0.0.1:${server.address().port}/exec?api=1`; r(G); })), close: () => new Promise(r => { sockets.forEach(s => s.destroy()); server.close(r); }) };
  return G;
}
if (import.meta.url === 'file://' + process.argv[1]) madeUpGoogle().listen(+process.argv[2] || 6200).then(g => console.log('made-up Google at ' + g.url));
