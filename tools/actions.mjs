// Domo behaviour check: does what a person does (add, tick, approve, move between pages, sign out) with the made-up family.
// Nothing reaches the real server. Usage: serve the repo on port 5180 (see check.mjs), then  node <repo>/tools/actions.mjs [en|ru]
import { createRequire } from 'module';
import path from 'path';
import { demoFixture } from './fixture.demo.mjs';
const { chromium, devices } = createRequire(path.join(process.cwd(), 'x.js'))('playwright');
const lang = process.argv[2] === 'ru' ? 'ru' : 'en', browser = await chromium.launch(), results = [];
const is = (name, ok, got) => { results.push(!!ok); console.log((ok ? '  ok    ' : '  WRONG ') + name + (ok ? '' : ' — got ' + JSON.stringify(got))); };

async function app({ fx, ...options } = {}) {
  const answer = demoFixture(lang), calls = [], errors = [];
  const ctx = await browser.newContext({ ...devices['Pixel 7'], locale: lang === 'ru' ? 'ru-RU' : 'en-GB', serviceWorkers: 'block', ...options });
  await ctx.addInitScript(l => { if (sessionStorage.getItem('set')) return; sessionStorage.setItem('set', '1'); localStorage.setItem('nest_token', 'offline-check'); localStorage.setItem('nest_lang', l); localStorage.setItem('nest_wx_seen', String(Date.now())); }, lang);
  await ctx.route(/script\.google\.com/, async r => { let q = {}; try { q = JSON.parse(r.request().postData() || '{}'); } catch {} calls.push(q);
    const out = structuredClone(answer(q)), res = fx ? await fx(q, out) : out; if (res === 'offline') return r.abort(); await r.fulfill({ contentType: 'application/json', body: JSON.stringify(res || out) }).catch(() => {}); });
  await ctx.route(/telegram\.org|accounts\.google\.com|photon\.komoot|open-meteo|googleapis|gstatic|unpkg|tile\.|nominatim/, r => r.abort());
  const page = await ctx.newPage(); page.on('pageerror', e => errors.push(e.message));
  await page.goto((process.env.DOMO_URL || 'http://localhost:5180/') + '?check=1'); await page.waitForFunction(() => typeof S !== 'undefined' && S && document.querySelector('#view .view')); await page.waitForTimeout(500);
  return { ctx, page, calls, errors, tab: t => page.click(`.tab[data-t="${t}"]`).then(() => page.waitForTimeout(450)) };
}
const tests = {
  async 'opening'() {
    const { page, calls, errors } = await app();
    is('asks the server for the state once', calls.filter(c => c.action === 'state').length === 1, calls.map(c => c.action));
    await page.waitForTimeout(2600); is('keeps Today for the next opening', await page.evaluate(() => (localStorage.getItem('nc_snap') || '').length > 500));
    await page.reload({ waitUntil: 'domcontentloaded' }); await page.waitForTimeout(700); is('opens again without errors', !errors.length, errors);
    await page.evaluate(() => cacheClear()); is('sign-out clears the kept page', await page.evaluate(() => !localStorage.getItem('nc_snap')));
  },
  async 'shopping list'() {
    let fail = false; const { page, calls, errors, tab } = await app({ fx: (q, o) => fail && q.action !== 'state' ? { ok: false, error: 'test failure' } : new Promise(f => setTimeout(() => f(o), 250)) });
    await tab('list'); await page.fill('#listAddIn', 'Butter, 2 lemons'); await page.press('#listAddIn', 'Enter'); await page.waitForTimeout(80);
    const s = await page.evaluate(() => ({ rows: document.querySelectorAll('#view .adding').length, left: $('listAddIn').value, focus: document.activeElement.id }));
    is('typed items show at once, box empty, keyboard stays', s.rows === 2 && !s.left && s.focus === 'listAddIn', s);
    is('they are sent', calls.some(c => JSON.stringify(c).includes('lemons')), calls.slice(-2)); await page.waitForTimeout(600);
    fail = true; await page.fill('#listAddIn', 'Honey'); await page.press('#listAddIn', 'Enter'); await page.waitForTimeout(700);
    is('if sending fails the text comes back', await page.inputValue('#listAddIn') === 'Honey', await page.inputValue('#listAddIn')); fail = false;
    const before = await page.evaluate(() => S.items.filter(i => !i.done).length); await page.click('#view .row.li .check >> nth=0'); await page.waitForTimeout(150);
    is('ticking works at once', await page.evaluate(() => S.items.filter(i => !i.done).length) === before - 1); await page.waitForTimeout(700);
    await page.click('#listTools'); await page.waitForTimeout(450); is('list tools open', await page.evaluate(() => $('infoSheet').classList.contains('on')));
    await page.goBack(); await page.waitForTimeout(450); is('the phone’s Back closes them', await page.evaluate(() => !$('infoSheet').classList.contains('on') && tab === 'list'));
    is('no script errors', !errors.length, errors);
  },
  async 'approvals'() {
    const { page, calls, errors } = await app(); const box = await page.locator('#view .approve button').last().boundingBox(), w = page.viewportSize().width;
    is('the ✓ button is fully on the screen', box && box.x >= 0 && box.x + box.width <= w && box.width >= 40, box); const n = calls.length;
    await page.locator('#view .approve button').last().click(); await page.waitForTimeout(500); is('✓ sends the answer', calls.slice(n).some(c => c.action === 'pend_ok'), calls.slice(n)); is('no script errors', !errors.length, errors);
  },
  async 'moving around'() {
    const { page, errors, tab } = await app(); await tab('meals'); await page.click('[data-food-sec="weight"]'); await page.waitForTimeout(450); is('Food › Weight opens', await page.evaluate(() => tab === 'diary' && DIARY.mode === 'weight'));
    await tab('debts'); await page.evaluate(() => scrollTo(0, 400)); await page.waitForTimeout(100); await tab('debts'); await page.waitForTimeout(500); is('tapping the open tab goes back to its top', await page.evaluate(() => scrollY) < 5, await page.evaluate(() => scrollY));
    await tab('rem'); await page.click('[data-plan-sec="dates"]'); await page.waitForTimeout(450); is('Plan › Dates opens', await page.evaluate(() => REMSUB.v === 'dates'));
    is('one tab is lit', await page.evaluate(() => [...document.querySelectorAll('.tab.on')].map(b => b.dataset.t).join()) === 'rem'); is('no script errors', !errors.length, errors);
  },
  async 'snow stays on its cards'() {
    const { page, errors, tab } = await app({ fx: (q, o) => { if (o.state) o.state.festive = { ...(o.state.festive || {}), on: true, from: '01-01', to: '12-31' }; return o; } });
    const off = () => page.evaluate(() => { SNOW.surf.forEach(s => { const p = pileOf(s); p.h.fill(5); p.at = performance.now(); driftDraw(s, p); });
      const drifts = [...document.querySelectorAll('.fxdrifts .drift')].map(e => e.getBoundingClientRect()), cards = [...document.querySelectorAll('#view .card')].map(e => e.getBoundingClientRect()).filter(r => r.width);
      return Math.max(...cards.map(r => Math.min(...drifts.filter(q => Math.abs(q.left - r.left) < 1.5 && Math.abs(q.width - r.width) < 1.5).map(q => Math.abs(q.top + DRIFT - r.top)), 999))); });
    await tab('list'); is('after opening a page', await off() < 1.5, await off());
    await tab('today'); await tab('list'); is('after leaving it and coming back', await off() < 1.5, await off());
    await page.mouse.wheel(0, 300); await page.waitForTimeout(80); is('while scrolling', await off() < 1.5, await off());
    const deep = () => page.evaluate(() => [...SNOW.piles.values()].reduce((a, p) => a + p.h.reduce((x, y) => x + y, 0), 0)), was = await deep(), v = page.viewportSize();
    await page.setViewportSize({ width: v.width, height: v.height - 60 }); await page.waitForTimeout(250); is('the address bar sliding keeps the snow', await deep() > was * .95 && await off() < 1.5, [was, await deep()]);
    await page.setViewportSize({ width: 740, height: 400 }); await page.waitForTimeout(400); is('turning the phone keeps the snow', await deep() > was * .8 && await off() < 1.5, [was, await deep(), await off()]); is('no script errors', !errors.length, errors);
  },
  async 'replacing a planned meal'() {
    const { page, errors, tab } = await app(); await tab('meals'); await page.waitForTimeout(500); await page.locator('[data-meal]').nth(1).click(); await page.waitForTimeout(600);
    const pin = page.locator('[data-meal-pin]'); if (!await pin.count()) { is('the day picker is there', false); return; }
    const days = await pin.evaluate(e => [...e.options].map(o => o.value).filter(Boolean)); let asked = 0;
    for (const d of days) { await pin.selectOption(d).catch(() => {}); await page.waitForTimeout(350); if (await page.evaluate(() => [...document.querySelectorAll('.sheet.on,.ask-sheet,[role=alertdialog]')].some(e => /Replace|Заменить/.test(e.innerText)))) { asked = 1; break; } }
    is('asks before replacing', asked, days); is('no script errors', !errors.length, errors);
  },
  async 'words fit their buttons'() { // small and usual phones, normal and larger phone text (Android multiplies every font size)
    const bad = []; for (const [width, zoom] of [[360, 1], [393, 1], [393, 1.15]]) {
      const { ctx, page, tab } = await app({ viewport: { width, height: 760 } });
      if (zoom > 1) await page.evaluate(z => { for (const sheet of document.styleSheets) for (const r of sheet.cssRules) if (/seg\.nav button|^\.tab$/.test(r.selectorText) && r.style.fontSize) r.style.fontSize = `calc(${r.style.fontSize} * ${z})`; segReset(); }, zoom);
      for (const t of ['debts', 'rem', 'meals']) { await tab(t);
        const n = await page.evaluate(() => document.querySelectorAll('.seg.nav button').length);
        for (let i = 0; i < n; i++) { await page.locator('.seg.nav button').nth(i).click(); await page.waitForTimeout(520); bad.push(...await page.evaluate(where => { const out = [], bar = document.querySelector('.seg.nav'), B = bar.getBoundingClientRect();
          for (const e of [...bar.children, ...document.querySelectorAll('#tabs .tab')]) { const w = e.querySelector('.tl') || e, q = document.createRange(); q.selectNodeContents(w); const x = q.getBoundingClientRect(), r = e.getBoundingClientRect(); if (r.width && Math.min(x.left - r.left, r.right - x.right) < 3) out.push(where + w.textContent); }
          const on = bar.querySelector('.on').getBoundingClientRect(), p = getComputedStyle(bar, '::before'), left = B.left - bar.scrollLeft + new DOMMatrix(p.transform).e; if (Math.abs(left - on.left) > 2 || Math.abs(parseFloat(p.width) - on.width) > 2) out.push(where + 'orange button is not under ' + bar.querySelector('.on').textContent); return out; }, width + ' x' + zoom + ' ')); } }
      await ctx.close(); }
    is('section and tab words fit whole, the orange button sits under the chosen one', !bad.length, bad.slice(0, 6));
  },
  async 'child account, empty home, no motion'() {
    const kid = await app({ fx: (q, o) => { if (o.state) o.state.perm = { role: 'kid', voice: true, lv: { list: 'ask', money: 'off', reminders: 'view', spent: 'off', meals: 'view', diary: 'off', notes: 'full' } }; return o; } });
    is('a child without money access sees no Money tab', await kid.page.evaluate(() => !document.querySelector('.tab[data-t="debts"]').offsetWidth)); for (const t of ['list', 'rem', 'meals', 'today']) await kid.tab(t);
    is('no script errors for a child', !kid.errors.length, kid.errors);
    const empty = await app({ reducedMotion: 'reduce', fx: (q, o) => { if (o.state) Object.assign(o.state, { items: [], reminders: [], debts: [], notes: [], dates: [], pending: [], approvals: [], receipts: [] }); return o; } });
    for (const t of ['list', 'debts', 'rem', 'meals', 'today']) { await empty.tab(t); const x = await empty.page.evaluate(() => $('view').innerText); if (/undefined|NaN|\[object/.test(x) || x.trim().length < 8) is('empty ' + t, false, x.slice(0, 80)); }
    is('no script errors in an empty home', !empty.errors.length, empty.errors); is('reduced motion: no falling snow', await empty.page.evaluate(() => !SNOW.raf || !SNOW.flakes.length));
  },
};
await Promise.all(Object.entries(tests).map(async ([name, run]) => { try { await run(); } catch (e) { is(name, false, e.message.split('\n')[0]); } }));
console.log(results.every(Boolean) ? 'All ' + results.length + ' behaviour checks pass (' + lang + ').' : results.filter(x => !x).length + ' of ' + results.length + ' WRONG (' + lang + ').');
await browser.close(); process.exit(results.every(Boolean) ? 0 : 1);
