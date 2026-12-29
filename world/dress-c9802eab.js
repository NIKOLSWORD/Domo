// What Domo wears, and why. One rule after the other, and the first that fits wins: the day, the page, the hour, the weather. What somebody picks for him stays on until the next morning.
// On the last day of the year he cannot make up his mind between the Christmas tree and Santa, and asks. How he does that: domo-eve.js. Here: when, the two buttons, and what was chosen.
import { dayOf } from './finds-c9802eab.js';

/** What goes with a page. */
const PAGE = { list: 'shop', debts: 'bank', spent: 'bank', rem: 'bell', meals: 'chef', diary: 'art' };
/** What he says to the things he tries on, one after the other. */
const NO = [['Nooo!', 'Не-е-ет!', 1150], ['No, no, nooo!', 'Нет-нет-нет!', 1250], ['Oops, no!', 'Ой, нет!', 800], ['Ooh! …No.', 'О-о! …Нет.', 900], ['Santa at the beach?', 'Санта на пляже?', 950]], SOUND = [['noo1'], ['noo2'], ['uhoh|noo3', .1], ['ooh', 0], ['hmm|hm', 0]];

export function dresser(app, ask) {
  const { $, SCN, store, say } = app, read = (k, v) => { try { return JSON.parse(store.get(k)) ?? v; } catch { return v; } }, keep = (k, v) => store.set(k, JSON.stringify(v)), hero = document.querySelector('.scene'), hello = document.querySelector('.hello');
  let at = '', since = Date.now(), next = Date.now() + 5000, paged = false, card = null, waits = 0, soon = 0, longing = 0;
  // ---------- the rules ----------
  /** Which day it is for him: his days begin at five in the morning. The last one of the year, the first one, or neither. */
  const feast = () => { const q = new Date(dayOf(Date.now()) * 864e5), m = q.getUTCMonth(), t = q.getUTCDate(), y = q.getUTCFullYear(); return !app.fx() ? {} : m === 11 && t === 31 ? { last: y } : m === 0 && t === 1 ? { first: y, last: y - 1 } : {}; };
  /** What was chosen on the last day of that year. */
  const chosen = y => { const e = read('nest_eve', {}); return e.y >= y ? e.pick || 'tree' : ''; };
  /** The last minutes before midnight and the hours after it: too late to ask, he simply wears the tree. */
  const late = () => { const q = new Date(), t = q.getHours() * 60 + q.getMinutes(); return t >= 1436 || t < 300; };
  /** His own clothes for this moment, as long as nobody has picked something else. */
  const rule = () => {
    const h = new Date().getHours(), { last, first } = feast(), sky = SCN.sky || '';
    if (last && !first) return chosen(last) || (tries().n > 5 || late() ? 'tree' : was()); if (app.party()) return 'party';
    if (!ask.home() && PAGE[ask.page()]) return PAGE[ask.page()]; if (h >= 21 || h < 7 || h < 9 && SCN.time === 'night') return 'night'; /* he gets up when it is light */
    if (first) return chosen(last) === 'santa' ? 'tree' : 'santa'; if (SCN.yule && !SCN.feast?.trial) return 'tree';
    if (/rain|storm/.test(sky)) return 'rain'; const t = app.warmth?.(); if (t == null) return ''; if (t >= 27 && SCN.season !== 'snow' && SCN.time !== 'night') return 'summer';
    return (t <= 0 || t < 3 && was() === 'frost') && SCN.season !== 'snow' ? 'frost' : ''; }; // while it snows his roof stays bare, so that the snow can pile up on it
  const own = () => { const o = read('nest_own', null); return o && o.till > Date.now() ? o : null; }, was = () => { const w = read('nest_worn', null); return w && dayOf(Date.now()) - w.on < 2 ? w.k : ''; }, fits = () => { const o = own(); return o ? o.k : rule(); };
  /** What he wears, or is just putting on. */
  const on = () => { const d = ask.d(), a = d?.act; return !d ? '' : a && /^(change|twirl)$/.test(a.name) ? a.opt.to : d.on; };
  const wore = k => { if (!paged) keep('nest_worn', { k, on: dayOf(Date.now()) }); };
  /** He is about to go: no small habit begins just now. */
  const still = d => { d.nextIdle = Math.max(d.nextIdle || 0, d.t + 2.5); };
  /** Without a word: nobody sees it, or somebody does not like things that move. */
  const quietly = async (d, to) => { if (soon) return; soon = 1; try { await d.sewn(to); if (fits() === to && !d.act) { d.put(to); wore(to); ask.room(); } } finally { soon = 0; } };

  // ---------- the last day of the year ----------
  const year = () => { const f = feast(); return f.first ? 0 : f.last || 0; }, due = () => { const y = year(); return !!y && !chosen(y) && !late(); };
  /** How often he has asked without an answer, and when he may ask again: soon at first, later only now and then. */
  const tries = () => { const e = read('nest_try', {}); return e.y === year() ? e : { n: 0, at: 0 }; }, may = () => { const e = tries(); return e.n < 6 && Date.now() > e.at + [0, 25, 90, 400, 1200, 2400][e.n] * 1000; };
  const shut = () => { clearInterval(waits); hello.classList.remove('hush'); const c = card; card = null; if (c) { c.classList.remove('on'); setTimeout(() => c.remove(), 320); } };
  const answer = (k, self) => { const d = ask.d(); if (!card) return; shut(); keep('nest_eve', { y: year() || feast().last, pick: k }); store.set('nest_own', null); if (!self) { app.sound('ok'); app.feel?.('medium'); } ask.touch(); ask.say(k === 'santa' ? 'hoho|yay' : 'yay|wee', { v: .9 }); if (self) ask.bub(say('The tree, then!', 'Тогда ёлка!'), 1500); if (!d?.chosen?.(k)) quietly(d, k); ask.room(); };
  /** The two buttons. They stand where the greeting is, left of his head, and point at him. */
  function open() {
    shut(); const d = ask.d(), ru = app.ru ? 1 : 0; ask.bub(''); const c = card = document.createElement('div'); c.className = 'pickone'; c.setAttribute('role', 'group'); c.setAttribute('aria-label', say('Which one do you think?', 'Как думаете, что надеть?'));
    c.innerHTML = `<p aria-live="polite">${say('Which one do you think?', 'Как думаете, что надеть?')}</p><div>${[['tree', 1], ['santa', 2]].map(([k, i]) => `<button type="button" data-k="${k}"><i style="--n:${i}"></i><span>${ask.names[k][ru]}</span></button>`).join('')}</div>`;
    c.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) answer(b.dataset.k); }); hero.append(c); fit(); void c.offsetWidth; c.classList.add('on'); hello.classList.add('hush'); let left = 30; waits = setInterval(() => { if (document.hidden || !ask.seen() || app.busy()) return; fit(); left--; if (left === 17) { ask.say('hey|ooh', { v: .8 }); ask.nod(); } if (left <= 0) answer('tree', true); }, 1000); }
  const fit = () => { const d = ask.d(), c = card; if (!c || !d) return; const h = hero.getBoundingClientRect(), g = hello.getBoundingClientRect(), s = $('stage').getBoundingClientRect(), q = d.spot(), left = Math.max(12, g.left - h.left - 10), room = q.x - q.r * .86 + s.left - h.left - left; c.style.left = left + 'px'; c.style.top = Math.max(8, g.top - h.top - 2) + 'px'; c.style.width = Math.max(168, Math.min(268, room)) + 'px'; c.classList.toggle('slim', room < 214); };
  /** He goes, tries things on and asks. Interrupted, he comes back to it later and then asks at once. */
  async function wonder() {
    const d = ask.d(), y = year(), { n } = tries(); if (soon || !y) return; soon = 1;
    try { ask.touch(); await Promise.race([Promise.all([d.eves(), ask.load('yule')]), new Promise(ok => setTimeout(ok, 4000))]); await d.eves(); new Image().src = 'world/v1/wear3.webp'; if (!ask.quiet()) return; keep('nest_try', { y, n: n + 1, at: Date.now() }); if (ask.calm) return open(); d.do('which', {}); if (n) d.hurry(); } catch (e) { console.warn('No question today:', e.message); keep('nest_try', { y, n, at: Date.now() + 60000 }); } finally { soon = 0; } }

  return {
    get on() { return on(); }, get due() { return due(); },
    /** At home he still wears something that no longer fits: nobody drops in and nobody goes to bed before he has changed (but he does not wait for ever). */
    get wants() { const d = ask.d(); if (!d || !ask.home() || due() || fits() === on()) { longing = 0; return false; } longing = longing || Date.now(); return Date.now() - longing < 90000; },
    /** A new day, and he still stands there in his pyjamas: getting dressed comes before the weather, the paper and the presents. */
    get up() { return on() === 'night' && fits() !== 'night' && this.wants; },
    /** He is about to ask: then he begins nothing long before it. */
    get near() { const e = tries(); return due() && e.n < 6 && Date.now() > e.at + [0, 25, 90, 400, 1200, 2400][e.n] * 1000 - 18000; }, get asks() { return !!card || ask.d()?.act?.name === 'which'; },
    /** It is New Year's Eve, and nobody goes to bed. */
    get awake() { const h = new Date().getHours(); return !!year() && (h >= 17 || h < 5); },
    /** What he has on when the app opens: what he wore when it was closed, and on a new phone in the holidays the tree, as in the picture that stands there until he moves. The rest happens before your eyes. */
    async first(d) { d.eve = year() ? 1 : 0; const to = fits(), k = due() && tries().n < 6 ? '' : ask.calm || to === 'party' || year() && late() ? to : !store.get('nest_worn') && SCN.yule ? 'tree' : was(); if (!k) return; await d.sewn(k); d.put(k); wore(k); },
    /** Somebody picks something for him. It stays on until the next morning, or for as long as is said. */
    choose(k, long) { const y = year(), n = (dayOf(Date.now()) + 1) * 864e5 + 36e5; paged = false; next = Date.now() + 9000; if (/^(tree|santa)$/.test(k) && y) { shut(); keep('nest_eve', { y, pick: k }); store.set('nest_own', null); } else keep('nest_own', { k, till: long ? Date.now() + long : n }); wore(k); },
    /** He came back from a page and still wears what went with it: that comes first. */
    get back() { return paged && ask.home(); },
    wait(ms) { if (!paged) next = Math.max(next, Date.now() + ms); },
    /** Somebody opens the stove: at once what goes with it, whatever he was wearing for the page or the day. */
    async now() { const d = ask.d(), to = fits(); if (!d || to === on()) return; await d.sewn(to); if (fits() !== to || ask.home()) return; paged = to === PAGE[ask.page()]; wore(to); at = ask.page(); since = Date.now(); if (ask.calm) return void d.put(to); d.stop(); d.do('twirl', { to }); await new Promise(ok => { let n = 0; const q = setInterval(() => { if (d.act?.name !== 'twirl' || ++n > 80) { clearInterval(q); ok(); } }, 50); }); },
    /** What happened while he tried things on. */
    heard(what, i) { if (what === 'no') { const t = NO[i]; ask.bub(t[app.ru ? 1 : 0], t[2]); ask.say(SOUND[i][0], { v: 1, wait: SOUND[i][1] || 0 }); if (i < 2) app.feel?.('light'); } else if (what === 'ask') { ask.say('hey|ooh', { v: .9 }); open(); } else if (what === 'over') { shut(); if (i) wore(i); else { const e = tries(); keep('nest_try', { ...e, at: Date.now() }); } next = Date.now() + 12000; ask.room(); } },
    /** A page is turned, a visit begins: the question can wait. */
    leave() { const a = ask.d()?.act?.name === 'which'; if (card && !a) shut(); if (a) ask.d().stop(); },
    fit,
    /** Every moment: does he still wear what fits? True when he is about to change: then he starts nothing else. */
    look() {
      const d = ask.d(); if (!d) return false; const e = year() ? 1 : 0; if (d.eve !== e) { d.eve = e; } const now = Date.now(), home = ask.home(), place = home ? 'home' : ask.page(); if (place !== at) { at = place; since = now; if (paged || !home) next = Math.min(next, now + 1800); }
      if (card && !d.act) { if (!ask.calm) shut(); return true; } if (due() && tries().n < 6) { if (!home || ask.visiting() || !may() || ask.idle() < 2200 || !ask.quiet()) return false; wonder(); return true; }
      const to = fits(), has = on(); if (to === has || e && new Date(now).getHours() === 23 && new Date(now).getMinutes() === 59) return false; /* nobody changes during the countdown */ if (soon) { still(d); return true; } if (/^(change|twirl|which)$/.test(d.act?.name || '')) return false; const page = !home && to === PAGE[ask.page()];
      if (ask.calm || !ask.seen()) { if (!d.act && now - since > 700 && (ask.calm || !home)) { paged = page; quietly(d, to); } return false; }
      if (paged || !home) { if (now < next || now - since < 1800 || !ask.free()) return home && now - since < 6000; next = now + 5000; soon = 1; d.sewn(to).then(() => { soon = 0; if (fits() !== to || !ask.free()) return; paged = page; wore(to); d.do('twirl', { to }); }, () => { soon = 0; }); return true; }
      if (d.fridge?.on || !ask.quiet() || next - now > 12000) return false; if (now < next || ask.idle() < (has === 'night' ? 2200 : 5000)) { still(d); if (has === 'night') d.sewn(to).catch(() => {}); /* it is ready by the time he goes */ return true; } next = now + 45000; soon = 1; d.sewn(to).then(() => { soon = 0; if (fits() !== to || !ask.quiet()) return void (next = Date.now() + 4000); wore(to); d.do('change', { to }); ask.room(); }, () => { soon = 0; }); return true; } };
}
