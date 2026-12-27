// Domo release check: opens every tab, form and menu in Chrome and in WebKit (Safari's engine) at phone size,
// in English and Russian, against recorded server answers (tools/fixture.local.json — never committed, it holds real family data)
// or, when that file is absent, against the made-up family in tools/fixture.demo.mjs.
// Nothing reaches the real server. Usage, from a folder where `playwright` is installed:
//   python -m http.server 5180 --bind 127.0.0.1 -d <repo>      (in another terminal)
//   node <repo>/tools/check.mjs [--engine=webkit|chromium] [--lang=en|ru] [--dark] [--android]
// Exit code 1 when any problem is found.
import { createRequire } from 'module';
import { readFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

const require = createRequire(path.join(process.cwd(), 'x.js'));
const { webkit, chromium, devices } = require('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const fxPath = path.join(here, 'fixture.local.json');
const fixture = existsSync(fxPath) ? JSON.parse(readFileSync(fxPath, 'utf8')) : null;
const { demoFixture } = await import('./fixture.demo.mjs');
const arg = n => (process.argv.find(a => a.startsWith('--' + n + '=')) || '').split('=')[1];
const engines = arg('engine') ? [arg('engine')] : ['chromium', 'webkit'];
const base = (process.env.DOMO_URL || 'http://localhost:5180/') + (process.argv.includes('--android') ? 'android/' : '');
const TABS = ['today', 'list', 'debts', 'rem', 'spent', 'meals', 'diary'];
const problems = [];
const note = (where, what) => { const line = where + ' — ' + what; if (!problems.includes(line)) problems.push(line); };

// Looks at what is on screen right now and returns anything that looks broken.
const AUDIT = () => {
  const out = [], vw = innerWidth, seen = el => { const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    if (el.checkVisibility && !el.checkVisibility({ checkVisibilityCSS: true, checkOpacity: true })) return false; // folded <details>, content-visibility
    return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > .05 && r.bottom > 0 && r.top < innerHeight * 6; };
  const label = el => (el.getAttribute('aria-label') || (el.getAttribute('aria-labelledby') || '').split(' ').map(id => document.getElementById(id)?.textContent || '').join(' ') || el.textContent || el.title || el.value || '').replace(/\s+/g, ' ').trim();
  const sheet = [...document.querySelectorAll('.sheet.on,#infoSheet.on,#menuSheet.on')].pop();
  const root = sheet || document.body, name = el => (el.id ? '#' + el.id : el.className ? '.' + String(el.className).split(' ')[0] : el.tagName.toLowerCase());
  // 1. broken text
  const text = root.innerText || '';
  for (const bad of ['undefined', 'NaN', '[object Object]', 'null GEL', 'Invalid Date']) {
    const at = text.indexOf(bad); if (at >= 0) out.push('text "' + bad + '" on screen: …' + text.slice(Math.max(0, at - 30), at + bad.length + 20).replace(/\s+/g, ' ') + '…');
  }
  // 2. sideways overflow of the page
  if (document.documentElement.scrollWidth > vw + 1) out.push('page scrolls sideways (' + document.documentElement.scrollWidth + ' > ' + vw + ')');
  // 3. things sticking out of the screen or clipped text, buttons without a name, tiny tap targets
  for (const el of root.querySelectorAll('button,a[href],[role="button"],summary,input,select,textarea,label.mrow')) {
    if (!seen(el) || el.closest('[hidden],[aria-hidden="true"]')) continue;
    if (!sheet && el.closest('.sheet,#infoSheet,#menuSheet')) continue;
    const r = el.getBoundingClientRect();
    if (r.right > vw + 2 || r.left < -2) { if (!el.closest('.pick,.seg,.lowrow,.wxp-hours,[data-scroll-x],.chips,.fxstyles,.week')) out.push(name(el) + ' "' + label(el).slice(0, 30) + '" sticks out sideways (' + Math.round(r.left) + '…' + Math.round(r.right) + ')'); }
    if (/^(BUTTON|A|SUMMARY)$/.test(el.tagName) && !label(el) && !el.querySelector('svg,img,video')) out.push(name(el) + ' has no label');
    if (/^(BUTTON|A)$/.test(el.tagName) && !label(el) && !el.getAttribute('aria-label') && el.querySelector('svg,img')) out.push(name(el) + ' icon button has no accessible name');
    if (/^(BUTTON|A|SUMMARY)$/.test(el.tagName) && (r.width < 30 || r.height < 30) && !el.closest('.chips,.mini,[data-tiny]')) out.push(name(el) + ' "' + label(el).slice(0, 24) + '" tap target is small (' + Math.round(r.width) + '×' + Math.round(r.height) + ')');
  }
  // 4. text cut off inside single-line boxes
  for (const el of root.querySelectorAll('b,span,i,small,h2,h3,button')) {
    if (!seen(el) || el.children.length) continue;
    const cs = getComputedStyle(el);
    if (cs.overflow === 'hidden' && cs.textOverflow !== 'ellipsis' && el.scrollWidth > el.clientWidth + 2 && el.clientWidth > 0) out.push(name(el) + ' text is cut off without "…": "' + el.textContent.trim().slice(0, 40) + '"');
  }
  // 5. boxes side by side that do not line up, values that do not fit (tools/rows.js)
  for (const x of ROWS(root)) out.push('crooked row: ' + x);
  if (sheet) for (const x of CUTS(sheet)) out.push('cut off: ' + x);
  // 6. broken images
  for (const img of root.querySelectorAll('img')) if (seen(img) && img.complete && !img.naturalWidth) out.push('image failed to load: ' + (img.getAttribute('src') || '').slice(0, 60));
  return [...new Set(out)];
};

for (const engineName of engines) {
  const browser = await (engineName === 'webkit' ? webkit : chromium).launch();
  for (const lang of arg('lang') ? [arg('lang')] : ['en', 'ru']) {
    const demo = demoFixture(lang);
    const ctx = await browser.newContext({ ...devices[engineName === 'webkit' ? 'iPhone 14' : 'Pixel 7'], locale: lang === 'ru' ? 'ru-RU' : 'en-GB', serviceWorkers: 'block', colorScheme: process.argv.includes('--dark') ? 'dark' : 'light' });
    await ctx.addInitScript(l => { try { localStorage.setItem('nest_token', 'offline-check'); localStorage.setItem('nest_lang', l); localStorage.setItem('nest_wx_seen', String(Date.now())); localStorage.setItem('nest_balloon', '1'); } catch (e) {} }, lang);
    await ctx.addInitScript({ path: path.join(here, 'rows.js') });
    const writes = [];
    await ctx.route(/script\.google\.com/, async route => {
      let body = {}; try { body = JSON.parse(route.request().postData() || '{}'); } catch (e) {}
      if (!fixture) return route.fulfill({ contentType: 'application/json', body: JSON.stringify(demo(body)) });
      const hit = fixture[body.action];
      if (!hit) writes.push(body.action);
      await route.fulfill({ contentType: 'application/json', body: JSON.stringify(hit || (body.action === 'state' ? { ok: true, state: fixture.state?.state } : { ok: true, state: fixture.state?.state })) });
    });
    await ctx.route(/telegram\.org|accounts\.google\.com|photon\.komoot|open-meteo|googleapis|gstatic|unpkg|tile\.|nominatim/, r => r.abort());
    const page = await ctx.newPage();
    const tag = engineName + '/' + lang;
    page.on('pageerror', e => note(tag, 'script error: ' + e.message));
    page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR|blocked|access control|due to access control checks/i.test(m.text())) note(tag, 'console error: ' + m.text().slice(0, 200)); });
    await page.goto(base + '?check=1', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => typeof S !== 'undefined' && S && document.querySelector('#view .view'), null, { timeout: 15000 }).catch(() => note(tag, 'app did not start within 15 s'));
    const audit = async where => { for (const p of await page.evaluate(AUDIT).catch(e => ['audit failed: ' + e.message])) note(tag + ' ' + where, p); };
    const closeSheets = () => page.evaluate(() => { try { closeInfo(); } catch (e) {} try { closeMenu && closeMenu(); } catch (e) {} document.querySelectorAll('.sheet.on').forEach(s => s.classList.remove('on')); });

    for (const t of TABS) {
      await page.evaluate(t => goTab(t), t); await page.waitForTimeout(900);
      await audit('tab ' + t);
      // every fold-out on the tab
      const folds = await page.evaluate(() => document.querySelectorAll('#view details:not([open])>summary').length);
      for (let i = 0; i < folds; i++) { await page.evaluate(i => document.querySelectorAll('#view details:not([open])>summary')[0]?.click(), i); await page.waitForTimeout(380); }
      if (folds) await audit('tab ' + t + ' (fold-outs open)');
      // sub-tabs
      const subs = await page.evaluate(() => [...document.querySelectorAll('#view .seg button:not(.on)')].length);
      for (let i = 0; i < Math.min(subs, 4); i++) {
        const name = await page.evaluate(i => { const b = [...document.querySelectorAll('#view .seg button:not(.on)')][i]; if (!b) return ''; const n = b.innerText.trim(); b.click(); return n; }, 0);
        await page.waitForTimeout(700); await audit('tab ' + t + ' › ' + name);
      }
    }
    // the hand menu and every manual form
    await page.evaluate(() => goTab('list')); await page.waitForTimeout(500);
    const hand = await page.evaluate(() => { openHandMenu(); return document.querySelectorAll('[data-hand]').length; });
    await page.waitForTimeout(400); await audit('Add by hand menu');
    if (!hand) note(tag, 'Add by hand menu is empty');
    for (let i = 0; i < hand; i++) {
      const name = await page.evaluate(i => { goTab('list', true); openHandMenu(); const b = document.querySelectorAll('[data-hand]')[i]; if (!b) return ''; const n = b.innerText.trim(), own = b.getAttribute('role') === 'switch'; b.click(); return own ? '' : n; }, i); // a switch only turns something on, what opens no window leads to a page
      if (!name) { await closeSheets(); continue; } await page.waitForTimeout(700);
      const open = await page.evaluate(() => document.querySelector('#infoSheet')?.classList.contains('on') || !!document.querySelector('.sheet.on'));
      await audit((open ? 'form: ' : 'page: ') + name); await closeSheets(); await page.waitForTimeout(250);
    }
    // Back from a form opened from the hand menu returns to the menu; Back again closes it
    await page.evaluate(() => { goTab('list'); openHandMenu(); document.querySelector('[data-hand]').click(); }); await page.waitForTimeout(500);
    const step1 = await page.evaluate(() => ({ form: !!document.getElementById('handItems'), back: !document.getElementById('infoBack').hidden }));
    await page.evaluate(() => navBack()); await page.waitForTimeout(400);
    const step2 = await page.evaluate(() => ({ menu: document.querySelectorAll('[data-hand]').length > 0 && document.getElementById('infoSheet').classList.contains('on'), back: !document.getElementById('infoBack').hidden }));
    await page.evaluate(() => navBack()); await page.waitForTimeout(400);
    const step3 = await page.evaluate(() => document.getElementById('infoSheet').classList.contains('on'));
    if (!step1.form || !step1.back || !step2.menu || step2.back || step3) note(tag + ' back', 'form→menu→closed went wrong: ' + JSON.stringify({ step1, step2, step3 }));
    // Hold-a-tab quick menus: a form opens on top of the menu, Back returns to the menu, Back again closes it
    for (const name of ['list', 'debts', 'rem', 'meals']) {
      const r = await page.evaluate(async name => {
        const sheet = document.getElementById('infoSheet'), title = () => (document.querySelector('#infoBody h3')?.textContent || '').trim();
        goTab(name); await new Promise(r => setTimeout(r, 300));
        if (!openTabQuickActions(name)) return 'no menu';
        const menu = title(), rows = [...document.querySelectorAll('[data-quick-action]')], out = [];
        for (let i = 0; i < rows.length; i++) {
          if (title() !== menu || !sheet.classList.contains('on')) { closeInfo(); goTab(name, true); openTabQuickActions(name); } const row = document.querySelectorAll('[data-quick-action]')[i], opens = row.dataset.quickAction, was = title(); row.click(); await new Promise(r => setTimeout(r, 250));
          if (!sheet.classList.contains('on') || title() === was || document.getElementById('infoBack').hidden && typeof tab !== 'undefined' && tab !== name) continue; // not a form: the camera, or a page of its own
          const form = title(), back = !document.getElementById('infoBack').hidden; navBack(); await new Promise(r => setTimeout(r, 250));
          if (!back || title() !== menu || !sheet.classList.contains('on') || document.querySelectorAll('[data-quick-action]').length !== rows.length) out.push(form + ' did not go back to the menu');
        }
        navBack(); await new Promise(r => setTimeout(r, 300));
        if (sheet.classList.contains('on')) out.push('menu did not close');
        return out.join('; ') || 'ok';
      }, name);
      if (r !== 'ok') note(tag + ' quick menu ' + name, r);
    }
    // Cancel inside a form is also one step back; the page buttons open their form with no Back
    await page.evaluate(() => { openHandMenu(); document.querySelector('[data-hand]').click(); }); await page.waitForTimeout(400);
    await page.evaluate(() => [...document.querySelectorAll('#infoActs button')].find(b => !b.classList.contains('main')).click()); await page.waitForTimeout(400);
    if (!await page.evaluate(() => document.querySelectorAll('[data-hand]').length > 0)) note(tag + ' back', 'Cancel in a form did not return to the hand menu');
    await closeSheets();
    for (const [t, sel, field] of [['debts', '[data-debtadd]', 'debtPerson']]) {
      await page.evaluate(t => goTab(t), t); await page.waitForTimeout(700);
      await page.evaluate(() => moneySection('debts')); await page.waitForTimeout(500);
      const r = await page.evaluate(([sel, field]) => { const b = document.querySelector('#view ' + sel); if (!b) return 'button missing'; b.click(); return document.getElementById(field) ? (document.getElementById('infoBack').hidden ? 'ok' : 'unexpected Back') : 'form did not open'; }, [sel, field]);
      if (r !== 'ok') note(tag + ' page button ' + sel, r);
      await audit('page button ' + sel); await closeSheets(); await page.waitForTimeout(250);
    }
    // menu, note sheet, map button
    await page.evaluate(() => goTab('today')); await page.waitForTimeout(500);
    for (const [sel, name] of [['#menuBtn', 'menu'], ['[data-note-add]', 'note'], ['#listTools', 'list tools']]) {
      if (sel === '#listTools') { await page.evaluate(() => goTab('list')); await page.waitForTimeout(400); }
      if (!await page.evaluate(sel => { const b = document.querySelector(sel); b?.click(); return !!b; }, sel)) continue; await page.waitForTimeout(700); await audit(name + ' sheet'); await closeSheets(); await page.waitForTimeout(250);
    }
    await ctx.close();
  }
  await browser.close();
}
console.log(problems.length ? problems.length + ' problem(s):\n' + problems.map(p => ' • ' + p).join('\n') : 'All clear: no problems found.');
process.exit(problems.length ? 1 : 0);
