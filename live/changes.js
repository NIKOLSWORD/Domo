// The family's quick changes (list, notes, reminders, dates, bills): what each one does to the data a phone shows.
// The app and the live server use this same code, so a change looks the same everywhere before Google has it.
// Rule for everything here: laying a change over data that already contains it changes nothing.
// tools/live-test.mjs checks that the copy inside index.html is identical (everything between the two marks).
/* quick:start */
const QUICK = (() => {
  const low = s => String(s ?? '').trim().toLowerCase(), cut = (s, n) => String(s ?? '').trim().slice(0, n), cents = n => Math.round(n * 100) / 100;
  // Each change and the permission it needs ('' = anyone who sees that page).
  const AREA = { tick: 'list', untick: 'list', del_item: 'list', clear_bought: 'list', item_edit: 'list', list_manual_add: 'list', low_add: 'list', low_snooze: 'list', low_auto: 'list', item_claim: '',
    cancel_reminder: 'reminders', reminder_edit: 'reminders', date_save: 'reminders', date_del: 'reminders', place_rem_done: 'reminders', place_rem_add: '', note_add: 'notes', note_del: 'notes', fin: 'money' };
  const DATE_E = { birthday: '🎂', anniversary: '💍', nameday: '😇', other: '⭐' }, BILL_E = { bill: '🧾', tax: '🏛', loan: '🏦', rent: '🏠', subscription: '📺', utility: '💡', insurance: '🛡', other: '📌' };
  const REPEAT = { none: ['', ''], daily: ['every day', 'каждый день'], weekly: ['every week', 'каждую неделю'], monthly: ['every month', 'каждый месяц'] };
  const level = (S, area) => S.perm?.lv?.[area] || 'full', sees = (S, area) => level(S, area) !== 'off';
  const has = (list, id) => (list || []).some(x => x.id === id);
  const bill = c => c.data.data || {}, isPaid = c => c.action === 'fin' && c.data.op === 'bill_paid';

  // Google numbers new things itself. Until then they carry a number made from the change, so the phone and the server pick the same one.
  function tempId(cid, i = 0) {
    let a = 0x811c9dc5, b = 0x41c6ce57;
    for (const ch of cid) { const c = ch.charCodeAt(0); a = Math.imul(a ^ c, 0x01000193); b = Math.imul(b ^ c, 0x5bd1e995); }
    return 1e15 + ((a >>> 0) * 232 + (b >>> 0) % 232) * 100 + i;
  }
  const isTemp = id => typeof id === 'number' ? id >= 1e15 : /^tmp/.test(String(id));

  // Days in Tbilisi (UTC+4 all year), as Google counts them.
  const today = at => new Date(at + 4 * 36e5);
  function dueIn(day, at) { const t = today(at), last = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate(); return Math.min(Math.max(1, +day || 1), last) - t.getUTCDate(); }
  function nextDate(m, d, at) {
    const t = today(at), noon = Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate(), 12), leap = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
    const on = y => Date.UTC(y, m - 1, m === 2 && d === 29 && !leap(y) ? 28 : d, 12);
    let year = t.getUTCFullYear(); if (on(year) < noon) year++;
    return { inDays: Math.round((on(year) - noon) / 864e5), year };
  }

  const names = d => (Array.isArray(d.names) ? d.names : [d.name]).map(n => cut(n, 100)).filter((n, i, L) => n && L.findIndex(x => low(x) === low(n)) === i).slice(0, 30);
  const leadsOf = L => { const out = (Array.isArray(L) ? L : [0]).map(Number).filter(m => Number.isFinite(m) && m >= 0 && m <= 86400).map(Math.round); return out.length ? [...new Set(out)].sort((a, b) => b - a) : [60]; };
  const billNamed = (list, name) => { const n = low(name); return n ? list.find(b => low(b.name) === n) || list.find(b => low(b.name).includes(n) || n.includes(low(b.name))) : undefined; };
  const dateKind = x => DATE_E[x.kind] ? x.kind : 'birthday';

  /** Rows of the list, reminders and bills have numbers; a button may hand them over as text. */
  function clean(action, d) {
    const num = v => typeof v === 'string' && /^\d{1,16}$/.test(v) ? Number(v) : v, out = { ...d }; if (/^(note|date)_/.test(action)) return out;
    if (d?.id !== undefined) out.id = num(d.id);
    if (Array.isArray(d?.ids)) out.ids = d.ids.map(num);
    if (d?.data?.id !== undefined) out.data = { ...d.data, id: num(d.data.id) };
    return out;
  }

  /** Can this change be made here and now? If not, it goes to Google the usual way, and Google explains why when it refuses. */
  function takes(S, action, d, now = Date.now()) {
    d = clean(action, d);
    if (!S || S.needsSetup || S.household?.paused || !Object.hasOwn(AREA, action) || (AREA[action] && level(S, AREA[action]) !== 'full')) return false;
    const x = d.data || {};
    switch (action) {
      case 'tick': case 'untick': case 'del_item': case 'cancel_reminder': return Number.isFinite(d.id);
      case 'item_claim': return sees(S, 'list') && Number.isFinite(d.id);
      case 'item_edit': return !!cut(d.name, 100) && has(S.items, d.id);
      case 'list_manual_add': return names(d).length > 0;
      case 'low_add': return (S.shop?.low || []).some(l => l.k === d.k);
      case 'reminder_edit': return !!cut(d.text, 250) && +d.ts > now && Object.hasOwn(REPEAT, d.repeat) && has(S.reminders, d.id);
      case 'date_save': return !!cut(x.name, 40) && !x.date && x.m >= 1 && x.m <= 12 && x.d >= 1 && x.d <= 31;
      case 'place_rem_add': return !!cut(d.text, 200) && !!cut(d.place, 40);
      case 'note_add': return !!cut(d.text, 200);
      case 'fin': return !!S.money && (d.op === 'bill_save' ? !!cut(x.name, 40) || has(S.money.bills, x.id) : d.op === 'bill_paid' || d.op === 'bill_unpaid' ? has(S.money.bills, x.id) : d.op === 'bill_del');
      default: return true;
    }
  }

  /** Fixes what depends on the data the change was made on: which rows it means, and the numbers of new ones. */
  function make(S, { cid, action, data, at }) {
    const d = clean(action, data), c = { cid, action, data: d, at };
    if (action === 'list_manual_add' || action === 'low_add') {
      const list = action === 'low_add' ? 'groceries' : /^[a-z_]{1,24}$/.test(d.list || '') ? d.list : 'groceries', shop = (S.lists || []).find(l => l.key === list);
      const wanted = action === 'low_add' ? [cut(S.shop.low.find(l => l.k === d.k).n, 100)] : names(d);
      c.rows = wanted.map((n, i) => ({ id: S.items.find(x => low(x.n) === low(n))?.id ?? tempId(cid, i), n, g: shop ? list : 'other', e: shop?.e || '📦' }));
    } else if (action === 'note_add') { c.id = 'tmp' + cid; c.had = (S.notes || []).map(n => n.id); }
    else if (action === 'place_rem_add') { c.id = tempId(cid); c.had = (S.placeReminders || []).map(r => r.id); }
    else if (action === 'date_save') { const x = d.data, L = S.dates || [], old = L.find(e => e.id === x.id) || L.find(e => low(e.name) === low(x.name) && e.kind === dateKind(x)); c.id = old?.id || 'tmp' + cid; c.sameName = low(old?.name) === low(x.name); }
    else if (action === 'fin' && d.op === 'bill_save') { const x = d.data, L = S.money.bills, old = x.id ? L.find(b => b.id === x.id) : billNamed(L, x.name); c.id = old?.id || tempId(cid); c.sameName = low(old?.name) === low(x.name); }
    c.was = seen(S, c); return c;
  }

  function trimBasket(items) { // the basket keeps the newest 15, as Google does
    const done = items.filter(i => i.done); if (done.length <= 15) return items;
    const drop = new Set(done.sort((a, b) => (a.doneAt || 0) - (b.doneAt || 0)).slice(0, done.length - 15).map(i => i.id));
    return items.filter(i => !drop.has(i.id));
  }

  function changeBills(S, c, who) {
    const M = S.money, op = c.data.op, x = bill(c), at = c.at, was = M.bills, out = {}; let list = was, spent = null;
    if (op === 'bill_del') list = was.filter(b => b.id !== x.id);
    else if (op === 'bill_unpaid') list = was.map(b => b.id === x.id ? { ...b, paid: false } : b);
    else if (op === 'bill_paid') {
      const b = was.find(b => b.id === x.id); if (!b || b.paid) return out;
      spent = { cur: b.cur, amount: Math.abs(Number(x.amount) || b.amount || 0) };
      list = was.map(y => y === b ? { ...b, paid: true, months: b.months ? Math.max(0, b.months - 1) : 0, lastPaid: at } : y);
    } else {
      const old = was.find(b => b.id === c.id) || (x.id ? undefined : was.find(b => low(b.name) === low(x.name))), b = { id: c.id, months: 0, paid: false, lastPaid: 0, ...old };
      if (!c.sameName || !old) b.name = String(x.name || b.name || 'Bill').slice(0, 40); // unchanged: everybody keeps the name in their own language
      b.amount = Math.abs(Number(x.amount)) || b.amount || 0;
      b.cur = String(x.currency || x.cur || b.cur || 'GEL').toUpperCase().slice(0, 3);
      b.day = Number(x.day) ? Math.min(31, Math.max(1, Math.round(Number(x.day)))) : b.day || 1;
      b.kind = BILL_E[x.kind] ? x.kind : b.kind || 'bill'; b.emoji = String(x.emoji || b.emoji || BILL_E[b.kind]).slice(0, 4);
      if (x.months !== undefined) b.months = Math.max(0, Number(x.months) || 0);
      b.inDays = dueIn(b.day, at);
      list = old ? was.map(y => y === old ? b : y) : was.concat(b);
    }
    list = list.slice().sort((a, b) => (a.paid - b.paid) || (a.inDays - b.inDays) || (a.id - b.id));
    const sum = (L, cur, paid) => L.reduce((n, b) => n + (b.cur === cur && (!paid || b.paid) ? b.amount : 0), 0), totals = { ...M.totals };
    new Set(was.concat(list).map(b => b.cur)).forEach(cur => {
      const all = sum(list, cur) - sum(was, cur), paid = sum(list, cur, 1) - sum(was, cur, 1), now = spent?.cur === cur ? spent.amount : 0; if (!all && !paid && !now) return;
      const t = totals[cur] || { expected: 0, received: 0, expectedRemaining: 0, otherIncome: 0, bills: 0, billsPaid: 0, spent: 0, cashSpent: 0, repayments: 0, friendCardSpent: 0, leftBeforeWallet: 0 };
      totals[cur] = { ...t, bills: cents(t.bills + all), billsPaid: cents(t.billsPaid + paid), spent: cents(t.spent + now), cashSpent: cents((t.cashSpent ?? t.spent) + now) };
      if (t.leftBeforeWallet !== undefined) totals[cur].leftBeforeWallet = cents(t.leftBeforeWallet + paid - all - now);
    });
    out.money = { ...M, bills: list, totals };
    const purse = spent && M.actualBalances?.[spent.cur];
    if (purse && at > purse.at) out.money.actualBalances = { ...M.actualBalances, [spent.cur]: { ...purse, amount: cents(purse.amount - spent.amount) } };
    const P = S.spending;
    if (spent && P && P.ym === M.monthKey) { // a paid bill is also an expense of this month
      const add = (L, same, fresh) => L.some(same) ? L.map(r => same(r) ? { ...r, amount: cents(r.amount + spent.amount) } : r) : L.concat({ ...fresh, amount: spent.amount, cur: spent.cur });
      const mine = r => r.key === 'bills' && r.cur === spent.cur, cat = (P.allCats || []).find(r => r.key === 'bills') || { key: 'bills', e: '🧾', name: 'Bills' };
      out.spending = { ...P, cats: add(P.cats, mine, cat).sort((a, b) => b.amount - a.amount), totals: add(P.totals, r => r.cur === spent.cur, {}) };
      if (P.budgets) out.spending.budgets = P.budgets.map(b => mine(b) ? { ...b, spent: cents((b.spent || 0) + spent.amount) } : b);
    }
    return out;
  }

  /** The data after this change. view: { who: the author's name in this person's app, mine: is this person the author, name: a name in this person's language }. */
  function apply(S, c, view) {
    const d = c.data, at = c.at, who = view.who, set = part => Object.assign({}, S, part), row = (list, id, fn) => list.map(x => x.id === id ? fn(x) : x);
    switch (c.action) {
      case 'tick': return set({ items: trimBasket(row(S.items, d.id, i => i.done ? i : { ...i, done: true, doneAt: at, doneBy: who, cl: '' })) });
      case 'untick': return set({ items: row(S.items, d.id, i => i.done ? { ...i, done: false, doneAt: 0, doneBy: '' } : i) });
      case 'del_item': return set({ items: S.items.filter(i => i.id !== d.id) });
      case 'clear_bought': return set({ items: S.items.filter(i => !i.done) });
      case 'item_edit': return set({ items: row(S.items, d.id, i => ({ ...i, n: cut(d.name, 100) })) });
      case 'item_claim': return set({ items: row(S.items, d.id, i => i.done ? i : { ...i, cl: d.on ? who : '' }) });
      case 'list_manual_add': case 'low_add': case 'low_snooze': {
        const out = {}, own = c.action === 'low_add' && S.shop?.low?.find(l => l.k === d.k)?.n;
        if (sees(S, 'list') && c.rows) out.items = c.rows.reduce((L, r) => {
          const old = L.find(i => i.id === r.id) || L.find(i => low(i.n) === low(r.n));
          return old ? old.done ? L.map(i => i === old ? { ...i, done: false, doneAt: 0, doneBy: '' } : i) : L : L.concat({ id: r.id, n: own || r.n, e: r.e, at, doneAt: 0, g: r.g, by: who, done: false, doneBy: '', cl: '' });
        }, S.items);
        if (d.k && S.shop?.low) out.shop = { ...S.shop, low: S.shop.low.filter(l => l.k !== d.k) };
        return set(out);
      }
      case 'low_auto': return set({ autoLow: !!d.on });
      case 'cancel_reminder': return set({ reminders: S.reminders.filter(r => r.id !== d.id) });
      case 'reminder_edit': {
        const leads = leadsOf(d.leads), text = cut(d.text, 250);
        return set({ reminders: row(S.reminders, d.id, r => ({ ...r, text: text === r.originalText ? r.text : text, originalText: text, ts: +d.ts, repeatCode: d.repeat, repeat: REPEAT[d.repeat][S.lang === 'ru' ? 1 : 0],
          leads: r.leads?.length || leads.some(Boolean) ? leads : [] })).sort((a, b) => a.ts - b.ts || a.id - b.id) });
      }
      case 'place_rem_add': { const text = cut(d.text, 200), place = low(cut(d.place, 40)), L = S.placeReminders || [];
        return !view.mine || L.some(r => r.id === c.id || (r.text === text && low(r.place) === place && r.ts >= at - 6e4)) ? S : set({ placeReminders: L.concat({ id: c.id, text, place, ts: at }).slice(-30) }); }
      case 'place_rem_done': { const ids = (Array.isArray(d.ids) ? d.ids : [d.id]).map(Number); return view.mine ? set({ placeReminders: (S.placeReminders || []).filter(r => !ids.includes(r.id)) }) : S; }
      case 'date_save': {
        if (!sees(S, 'reminders')) return S;
        const x = d.data, L = S.dates || [], kind = dateKind(x), old = L.find(e => e.id === c.id) || (x.id ? undefined : L.find(e => low(e.name) === low(x.name) && e.kind === kind));
        const scope = x.scope === 'me' || x.scope === 'family' ? x.scope : old?.scope || 'family', rest = L.filter(e => e !== old), m = +x.m, day = +x.d, n = nextDate(m, day, at);
        if (scope === 'me' && !(old ? old.mine : view.mine)) return set({ dates: rest });
        const y = +x.y > 1900 && +x.y <= today(at).getUTCFullYear() ? +x.y : !+x.y && old ? old.y || 0 : 0;
        return set({ dates: rest.concat({ id: c.id, member: '', me: false, mine: view.mine, ...old, name: c.sameName && old ? old.name : cut(x.name, 40), kind, e: DATE_E[kind], m, d: day, y, scope, inDays: n.inDays, turns: y ? n.year - y : 0,
          leads: Array.isArray(x.leads) ? x.leads.map(Number).filter(l => [0, 1, 3, 7, 14].includes(l)) : old?.leads || [0, 3] }).sort((a, b) => a.inDays - b.inDays || (a.id < b.id ? -1 : 1)) });
      }
      case 'date_del': return set({ dates: (S.dates || []).filter(e => e.id !== d.id) });
      case 'note_add': { const text = cut(d.text, 200), to = /^(everyone|all|все|всем)$/i.test(d.to || '') ? '' : cut(d.to, 40), L = S.notes || [];
        return !sees(S, 'notes') || L.some(n => n.id === c.id || (n.text === text && n.ts >= at - 6e4 && low(n.to) === low(to && view.name(to)))) ? S : set({ notes: L.concat({ id: c.id, by: who, uid: '', to: to && view.name(to), text, ts: at }).slice(-12) }); }
      case 'note_del': return set({ notes: (S.notes || []).filter(n => n.id !== d.id) });
      case 'fin': return S.money ? set(changeBills(S, c, who)) : S;
    }
    return S;
  }

  // ---------- does a change still fit? It may have waited: on a phone without internet, or here while Google was away. ----------

  /** What a change depends on: a few fields of its row, as its author saw them. null: there was no such row. undefined: it depends on nothing. */
  function seen(S, c) {
    const d = c.data, x = d.data || {}, of = (L, id, fields) => { const row = (L || []).find(r => r.id === id); return row ? fields(row) : null; };
    switch (c.action) {
      case 'tick': case 'untick': return of(S.items, d.id, i => [!!i.done]);
      case 'item_claim': return of(S.items, d.id, i => [!!i.done, !!i.cl]);
      case 'item_edit': case 'del_item': return of(S.items, d.id, i => [i.n]);
      case 'clear_bought': return S.items.filter(i => i.done).map(i => i.id);
      case 'cancel_reminder': return of(S.reminders, d.id, r => [r.originalText]);
      case 'reminder_edit': return of(S.reminders, d.id, r => [r.originalText, r.repeatCode === 'none' ? r.ts : r.ts % 864e5, r.repeatCode]); // a repeated one moves on by itself, its time of day stays
      case 'date_del': return of(S.dates, d.id, e => [e.name, e.m, e.d, e.y || 0]);
      case 'date_save': return of(S.dates, (S.dates || []).find(e => e.id === c.id || (!x.id && low(e.name) === low(x.name) && e.kind === dateKind(x)))?.id, e => [e.name, e.m, e.d, e.y || 0]);
      case 'fin': { const L = S.money?.bills; if (!L) return undefined;
        if (d.op === 'bill_save') return of(L, (L.find(b => b.id === c.id) || (x.id ? null : billNamed(L, x.name)))?.id, b => [b.name, b.amount, b.cur, b.day]);
        return of(L, x.id, b => d.op === 'bill_del' ? [b.name] : [S.money.monthKey, !!b.paid]); }
    }
  }
  /** Sending these twice would do them twice at Google: look first whenever it is not certain what happened. */
  const once = c => c.action === 'note_add' || c.action === 'place_rem_add' || isPaid(c);
  /** The same words can go to two people: is this note for somebody else than the one asked for? Google may write a name another way, so only names of the family count. */
  const other = (S, n, to) => { const all = /^(everyone|all|все|всем)$/i, L = (S.household?.members || []).map(low), a = low(n.to), b = all.test(to || '') ? '' : low(to); return a !== b && (!a || L.includes(a)) && (!b || L.includes(b)); };
  /** Has Google already done it? S: what Google says now. c.had: what was there before the change was made. */
  function there(S, c) {
    if (isPaid(c)) return !!S.money?.bills.find(b => b.id === bill(c).id)?.paid;
    const d = c.data, text = cut(d.text, 200), added = L => (L || []).filter(x => !c.had?.includes(x.id) && x.text === text);
    return c.action === 'note_add' ? added(S.notes).some(n => !other(S, n, d.to)) : c.action === 'place_rem_add' && added(S.placeReminders).some(r => low(r.place) === low(cut(d.place, 40)));
  }
  /** Compared with what Google says now: 'ok': send it. 'done': it is there already. 'clash': somebody has changed the same thing meanwhile, and theirs stays. */
  function fits(S, c) {
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), was = c.was, now = seen(S, c);
    if (isPaid(c) && was && now && was[0] !== now[0]) return 'clash'; // the payment was for another month
    if (once(c) && there(S, c)) return 'done';
    if (was === undefined || now === undefined || same(was, now)) return 'ok';
    if (c.action === 'clear_bought') return !now.length ? 'done' : now.every(id => was?.includes(id)) ? 'ok' : 'clash';
    if (!now) return isPaid(c) || /_edit$|_save$/.test(c.action) || c.data.op === 'bill_save' ? 'clash' : 'done'; // the row is gone
    return same(seen(apply(S, { ...c, at: Date.now() }, { who: S.me, mine: true, name: x => x }), c), now) ? 'done' : 'clash';
  }
  /** Do two changes concern the same thing? Then they have to stay in order. */
  function meets(a, b) {
    const page = c => c.action === 'item_claim' ? 'list' : /^place_/.test(c.action) ? 'places' : /^date_/.test(c.action) ? 'dates' : AREA[c.action];
    const about = c => { const d = c.data, x = d.data || {}; return [d.id, x.id, c.id, ...(d.ids || []), ...(c.rows || []).flatMap(r => [r.id, low(r.n)]), d.k, low(d.name), low(x.name), /_add$/.test(c.action) && low(d.text), c.action === 'low_auto' && '*auto'].filter(v => v || v === 0).map(String); };
    if (page(a) !== page(b)) return false; if (a.action === 'clear_bought' || b.action === 'clear_bought') return true;
    const A = about(a); return about(b).some(v => A.includes(v));
  }
  /** A change to something new that Google has not numbered yet: it cannot be sent before that. */
  const unnumbered = c => [c.data.id, c.data.data?.id, ...(c.data.ids || [])].some(id => id !== undefined && isTemp(id));

  /** Words somebody wrote: Google translates them for people who use Domo in another language. */
  const wrote = c => /_add$|_edit$|_save$/.test(c.action) || (c.action === 'fin' && c.data.op === 'bill_save');

  /** Google has numbered the new things: { our number: Google's }. before and after: the author's data on both sides of the change. */
  function numbers(c, before, after) {
    const out = {}, fresh = (a, b) => (b || []).filter(x => !has(a, x.id)), take = (temp, x) => { if (x && isTemp(temp)) out[temp] = x.id; };
    if (c.rows) {
      const left = fresh(before.items, after.items), rest = [];
      c.rows.forEach(r => { if (!isTemp(r.id)) return; const named = x => low(x.n) === low(r.n), i = left.findIndex(named), old = i < 0 && (after.items || []).find(named); if (i >= 0) take(r.id, left.splice(i, 1)[0]); else if (old) take(r.id, old); else rest.push(r); });
      rest.forEach(r => take(r.id, left.shift())); // shown in another language than it was typed in: by order
    } else if (c.action === 'note_add') { const text = cut(c.data.text, 200); take(c.id, (after.notes || []).filter(n => n.text === text && !c.had?.includes(n.id) && !other(after, n, c.data.to)).pop() || fresh(before.notes, after.notes).pop()); }
    else if (c.action === 'place_rem_add') { const text = cut(c.data.text, 200); take(c.id, (after.placeReminders || []).filter(x => x.text === text && !c.had?.includes(x.id)).pop() || fresh(before.placeReminders, after.placeReminders).pop()); }
    else if (c.action === 'date_save') { const x = c.data.data; take(c.id, (after.dates || []).find(e => low(e.name) === low(x.name) && e.kind === dateKind(x)) || fresh(before.dates, after.dates)[0]); }
    else if (c.action === 'fin' && c.data.op === 'bill_save') take(c.id, billNamed(after.money?.bills || [], bill(c).name) || fresh(before.money?.bills, after.money?.bills)[0]);
    return out;
  }
  /** The same change with Google's numbers in place of ours. */
  function renumber(c, ids) {
    const real = id => id !== undefined && Object.hasOwn(ids, id) ? ids[id] : id, d = { ...c.data }, out = { ...c, data: d };
    if (d.id !== undefined) d.id = real(d.id);
    if (Array.isArray(d.ids)) d.ids = d.ids.map(real);
    if (d.data?.id !== undefined) d.data = { ...d.data, id: real(d.data.id) };
    if (c.id !== undefined) out.id = real(c.id);
    if (c.had) out.had = c.had.map(real);
    if (c.action === 'clear_bought' && Array.isArray(c.was)) out.was = c.was.map(real);
    if (c.rows) out.rows = c.rows.map(r => ({ ...r, id: real(r.id) }));
    return out;
  }
  /** What a change was about, in words: for telling its author that it could not be saved. */
  function about(S, c) {
    const d = c.data, id = d.data?.id ?? d.id, rows = { reminders: [S.reminders, S.dates, S.placeReminders], notes: [S.notes], money: [S.money?.bills] }[AREA[c.action]] || [S.items], row = rows.flatMap(L => L || []).find(x => x.id === id);
    return cut(c.rows?.map(r => r.n).join(', ') || d.text || d.name || d.data?.name || row?.n || row?.text || row?.name, 80);
  }
  /** Names differ by language: the same person sits at the same place in everybody's member list. */
  const nameFor = (viewer, author) => name => { const i = (author.household?.members || []).findIndex(m => low(m) === low(name)); return viewer.household?.members?.[i] || name; };

  /** Google had a problem of its own: worth trying again. Anything else it says is a refusal. */
  const passing = error => /lock|timed? ?out|too many|try again|попробуй|quota|rate limit|temporar|unavailable|internal error|server error|exception|service /i.test(error || '');
  /** It will not work again today: as if there were no answer. */
  const usedUp = error => /too many times|quota|for one day/i.test(error || '');

  return { passing, usedUp, takes, make, apply, once, isPaid, there, fits, meets, unnumbered, wrote, numbers, renumber, about, nameFor, isTemp };
})();
/* quick:end */
export { QUICK };
