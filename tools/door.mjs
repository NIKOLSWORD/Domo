// A made-up server that decides who gets in, with the same rules as the real one: with "Invite only" it refuses people it has never seen,
// an invitation lets one person in and lasts 7 days, and a used one is passed over in silence at the Google sign-in. Nothing reaches the real server.
import { demoFixture } from './fixture.demo.mjs';
export const REFUSED = 'Domo is invite-only — ask the admin for an invite link.', USED = 'That invite link is not valid any more — ask for a new one.';
/** homes: who lives where at the start. Everybody else is a stranger. */
export function door({ signups = 'invite', homes = { nick: 'home', anna: 'home', tim: 'home' }, solo = [] } = {}) {
  const P = { home: { ...homes }, seen: {}, setup: {}, inv: {}, pair: {}, shut: {}, title: { home: 'Home', lake: 'Lake house' } }, log = []; let n = 0;
  for (const id of [...Object.keys(homes), ...solo]) { P.seen[id] = 1; P.setup[id] = homes[id] ? 'household' : 'personal'; }
  const use = (id, code, quiet) => { const v = P.inv[code]; delete P.inv[code]; if (!v || !(v.exp > Date.now())) { if (quiet) return; throw Error(USED); } if (v.to) { P.home[id] = v.to; P.setup[id] = 'household'; } P.seen[id] = 1; };
  const access = id => { if (P.shut[id]) throw Error(P.shut[id]); if (!P.home[id] && !P.seen[id] && signups === 'invite') throw Error(REFUSED); P.seen[id] = 1; };
  const up = t => t[0].toUpperCase() + t.slice(1), answer = (q, lang) => { log.push(q); try {
    if (q.action === 'pair_check') { const t = P.pair[q.code]; delete P.pair[q.code]; return { ok: true, token: t || null }; }
    if (q.action === 'google_login') { const id = String(q.credential || ''); if (!id || id === 'late') throw Error('Google sign-in failed.'); if (q.join) use(id, q.join, true); access(id); return { ok: true, token: 'tok-' + id }; }
    const id = String(q.token || q.initData || '').replace(/^tok-/, ''); if (!id) throw Error('Please connect Domo again.'); if (q.action === 'join') use(id, String(q.code || '')); access(id);
    if (q.action === 'setup') { P.setup[id] = q.mode; if (q.mode === 'household') P.home[id] = 'own-' + id; }
    const out = structuredClone(demoFixture(lang)(/^(join|setup)$/.test(q.action) ? { action: 'state' } : q)), h = P.home[id], people = Object.keys(P.home).filter(x => P.home[x] === h).map(up);
    if (out.state) Object.assign(out.state, { me: up(id), admin: id === 'nick', needsSetup: !h && !P.setup[id], perm: { ...out.state.perm, role: id === 'tim' ? 'kid' : 'adult' }, household: h ? { id: h, title: P.title[h] || 'Home', kind: 'household', members: people } : { id, title: 'Personal', kind: 'personal', members: [up(id)] } });
    if (q.action === 'home_invite') out.invite = 'https://nikolsword.github.io/Domo/#join=' + make(h);
    if (out.accounts) { const who = x => ({ id: x, name: up(x), type: 'google', seen: Date.now(), status: 'active', me: x === id, admin: x === 'nick', perm: { role: x === 'tim' ? 'kid' : 'adult' } }); Object.assign(out.accounts, { me: who(id), admin: id === 'nick', provider: 'google', signups, home: { ...out.accounts.home, id: h || id, title: h ? P.title[h] || 'Home' : 'Personal', kind: h ? 'household' : 'personal', members: h ? Object.keys(P.home).filter(x => P.home[x] === h).map(who) : [who(id)] } }); }
    return out;
  } catch (e) { return { ok: false, error: e.message }; } };
  /** to: the family it leads into, '' for a Domo of their own. days: how long it still works. */
  const make = (to = 'home', days = 7) => { const c = ('a1b2c3d4e5f6' + (++n)).padEnd(14, '0'); P.inv[c] = { to, exp: Date.now() + days * 864e5 }; return c; };
  return { P, log, make, answer };
}
/** Google's own button is not reachable in the tests: this one says straight away who presses it (window.WHO, otherwise "mom"). */
export const GOOGLE = `window.google={accounts:{id:{initialize(o){window.GSI=o},renderButton(el){const b=document.createElement('button');b.id='gsiBtn';b.textContent='Sign in with Google';b.style.cssText='height:40px;width:'+(300)+'px;max-width:100%;border-radius:20px;border:1px solid #747775;background:#fff;color:#1f1f1f;font:500 14px Arial';b.onclick=()=>GSI.callback({credential:window.WHO||'mom'});el.replaceChildren(b)}}}};`;
/** Somebody's browser, with a memory of its own. */
export async function visitor(browser, D, { url, lang = 'en', hash = '', keep = {}, who, telegram, world, blocked = 0, ...options }) { // blocked: how many times Google's script doesn't arrive
  const ctx = await browser.newContext({ locale: lang === 'ru' ? 'ru-RU' : 'en-GB', timezoneId: 'Asia/Tbilisi', serviceWorkers: 'block', ...options });
  await ctx.addInitScript(({ keep, who }) => { if (who) window.WHO = who; if (localStorage.getItem('set')) return; localStorage.setItem('set', '1'); for (const k in keep) localStorage.setItem(k, keep[k]); }, { who, keep: { nest_lang: lang, nest_wx_seen: String(Date.now()), nest_nseen: '9999999999999', nest_news: '2099', ...keep } });
  if (telegram) await ctx.addInitScript(id => { sessionStorage.setItem('nest_tg', '1'); const f = () => {}; window.Telegram = { WebApp: new Proxy({ initData: 'tok-' + id, initDataUnsafe: {}, platform: 'android', version: '8.0', themeParams: {}, isVersionAtLeast: () => false }, { get: (o, k) => k in o ? o[k] : f }) }; }, telegram);
  let cut = false; await ctx.route(/script\.google\.com/, async r => { if (cut) return r.abort(); let q = {}; try { q = JSON.parse(r.request().postData() || '{}'); } catch {} await r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(D.answer(q, lang)) }).catch(() => {}); });
  await ctx.route(/telegram\.org|photon\.komoot|open-meteo|googleapis|gstatic|unpkg|tile\.|nominatim|api\.github/, r => r.abort());
  await ctx.route(/accounts\.google\.com\/gsi/, r => blocked-- > 0 ? r.abort() : r.fulfill({ contentType: 'text/javascript', body: GOOGLE })); await ctx.route(/t\.me\//, r => r.abort()); if (!world) await ctx.route(/\/world\/[\w-]+\.js/, r => r.abort());
  const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message)); await page.goto(url + hash, { waitUntil: 'load' }); await page.waitForTimeout(600);
  const look = () => page.evaluate(() => { const words = e => e ? e.innerText.replace(/\s+/g, ' ').trim() : '', sheet = document.querySelector('#infoSheet.on'); return { title: document.body.classList.contains('signin') ? words(document.querySelector('.gate h2')) : '', card: document.body.classList.contains('signin') ? words(document.getElementById('view')) : '', said: words(document.getElementById('gateSay')), in: typeof S !== 'undefined' && S && !S.needsSetup ? S.household.title : '', setup: typeof S !== 'undefined' && !!S?.needsSetup, sheet: sheet ? words(sheet) : '', toast: document.getElementById('toast').classList.contains('show') ? document.getElementById('toast').textContent : '', at: location.hash, code: localStorage.getItem('nest_join') || '' }; });
  /** waits until `f` is true of what is on the screen, and returns that */
  const until = async f => { let L; for (let i = 0; i < 60; i++) { L = await look().catch(() => null); if (L && f(L)) return L; await page.waitForTimeout(100); } return L; };
  return { ctx, page, errors, look, until, offline: v => { cut = v; }, paste: async text => { await page.fill('#joinIn', text); await page.press('#joinIn', 'Enter'); }, google: () => page.click('#gsiBtn'), close: () => ctx.close() };
}
