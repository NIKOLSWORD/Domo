// Hide and seek with Domo: your eyes close, he counts to three and is gone. Tap where you think he is; "warm" and "cold" tell how near you are, and the cat knows.
// Here are the rounds, the closed eyes and every word. The places, and how he peeks out of them, are in domo-hide.js.
const N = 5;
const TX = {
  start: [['Hide and seek! Close your eyes, I will count to three.', 'Играем в прятки! Закройте глаза, считаю до трёх.']],
  again: [['Again! Eyes closed…', 'Ещё разок! Закройте глаза…'], ['This time you will never find me. Eyes closed!', 'Теперь точно не найдёте. Закройте глаза!'], ['I know a very good place. No peeking!', 'Я знаю отличное место. Не подглядывать!']], last: [['The last one. Eyes closed!', 'Последний раз. Закройте глаза!']],
  where: [['Where am I? Tap where you think I am.', 'Где я? Коснитесь места, где я спрятался.']], seek: [['Come and find me!', 'Ищите меня!'], ['Where am I?', 'Где я?'], ['Ready! Bet you can’t see me.', 'Готово! Меня совсем не видно.']],
  low: [['You looked over the edge! Clever.', 'Вы заглянули за край! Умно.']], top: [['My boots gave me away!', 'Меня выдали ботинки!']], side: [['Was it my ear?', 'Это ухо меня выдало?'], ['I was sure nobody looks there!', 'Я думал, туда никто не смотрит!']],
  post: [['But I had my eyes closed!', 'Но я же закрыл глаза!']], fir: [['I was being a Christmas tree!', 'А я притворялся ёлочкой!']], snow: [['Brr! It was cold in there.', 'Брр! Там было холодно.']], hay: [['Achoo! Hay in my nose.', 'Апчхи! Сено в носу.']], leaf: [['It is so cozy in the leaves.', 'В листьях так уютно.']], far: [['I was pretending to be a house!', 'А я притворялся домиком!']],
  quick: [['Already? You peeked!', 'Уже? Вы подглядывали!']], cat: [['The cat told you! Well, all right.', 'Это котик подсказал! Ну ладно.']], lost: [['I win this one! I was here all along.', 'Этот раунд мой! Я всё время был тут.']],
  psst: [['Psst! Over here!', 'Псс! Я тут!']], ask: [['It saw where I went. Follow the cat!', 'Котик всё видел. Идите за ним!']], peek: ['No peeking!', 'Не подглядывать!'], tired: ['Shall we play on later?', 'Доиграем потом?'], wet: ['Not in this weather. All my hiding places are wet!', 'Не в такую погоду. Все мои укрытия мокрые!'], rain: ['It is starting to rain! We will play on later.', 'Начинается дождь! Доиграем потом.'] };
const NEAR = [['Cold', 'Холодно'], ['Warm', 'Тепло'], ['Hot!', 'Горячо!']];
/** His own shape, very small: one for every round. */
const HOUSE = '<svg viewBox="0 0 26 26" aria-hidden="true"><path d="M13 3.200l3.800 3V4.600h3v3.900l2.700 2.100c.9.700.5 2.200-.7 2.200v7.400c0 1.600-1.200 2.800-2.800 2.800H7c-1.600 0-2.800-1.200-2.800-2.800v-7.400c-1.200 0-1.600-1.500-.7-2.200z"/></svg>';

export function seek(app, ask) {
  const { say, store } = app, L = t => t[app.ru ? 1 : 0], one = k => L(TX[k][Math.random() * TX[k].length | 0]), hero = document.querySelector('.scene');
  let on = false, phase = '', at = 0, done = {}, round = 0, marks = [], order = [], times = [], tick = 0, el = null, place = '', taps = 0, idle = 0, told = 0, spoke = 0;
  const d = () => ask.d(), den = () => d().den, now = () => d().t, t = () => now() - at, to = p => { phase = p; at = now(); done = {}; }, once = id => done[id] ? false : done[id] = true;
  const read = () => { try { return JSON.parse(store.get('nest_hide')) || {}; } catch { return {}; } }, sec = v => String(Math.round(v * 10) / 10).replace('.', app.ru ? ',' : '.');
  /** Feet in the snow or the grass: n steps, from here to there. */
  const feet = (n, from, till, v0, v1, wait = 0, gap = .15) => { for (let i = 0; i < n; i++) { const q = i / Math.max(1, n - 1); ask.fx(d().kind === 'snow' ? 'snow1|snow2|snow3|snow4' : 'grass1|grass2|grass3|grass4', { v: v0 + (v1 - v0) * q, pan: Math.max(-.85, Math.min(.85, from + (till - from) * q)), wait: wait + i * gap, rate: 1.1 + Math.random() * .15 }); } };
  const side = () => den().from.x / 3.2;

  // ---------- your eyes ----------
  const lids = () => {
    if (!el) { el = document.createElement('div'); el.className = 'lids'; el.innerHTML = '<i></i><div><svg viewBox="0 0 220 74" aria-hidden="true"><path d="M18 22q34 34 68 0M27 34l-9 12M52 40v15M77 34l9 12M134 22q34 34 68 0M143 34l-9 12M168 40v15M193 34l9 12"/></svg><b></b><span></span></div>'; el.addEventListener('pointerdown', e => { e.preventDefault(); if (phase === 'dark' && once('peek')) { el.lastChild.lastChild.textContent = L(TX.peek); ask.say('nuhuh|giggle1', { over: false }); } }); }
    if (!el.isConnected) hero.append(el); return el; };
  const count = n => { const b = lids().querySelector('b'); b.textContent = n; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); ask.tock(.55, .8 + .1 * (3 - n)); ask.say(['b1', 'b4', 'b2'][3 - n], { v: [.8, .5, .28][3 - n], over: true }); }; // he counts aloud, and further away every time
  const shut = () => { const e = lids(); e.lastChild.lastChild.textContent = ''; e.querySelector('b').textContent = ''; e.classList.add('on'); void e.offsetWidth; e.classList.add('shut'); };
  const open = () => { if (!el) return; el.classList.remove('shut'); const e = el; setTimeout(() => { if (!e.classList.contains('shut')) e.classList.remove('on'); }, 380); };

  // ---------- the rounds ----------
  /** Where the fourth little house of the village stands in this window. */
  const village = () => {
    const D = den(), im = document.querySelector('#sky img.on'), c = d().canvas.getBoundingClientRect(); D.far = null; if (!im?.naturalWidth) return; const r = im.getBoundingClientRect(), k = Math.max(r.width / im.naturalWidth, r.height / im.naturalHeight), x = r.left + (r.width - im.naturalWidth * k) * .22 + 625 * k - c.left, y = r.top + r.height - im.naturalHeight * k + 886 * k - c.top;
    if (x > 40 && x < c.width - 40 && y > 120 && y < c.height * .93 && D.clear(x)) D.far = { x, y, h: Math.max(30, 66 * k) }; };
  const deal = () => { const P = den().places, last = read().last; for (let i = P.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [P[i], P[j]] = [P[j], P[i]]; } /* not the hardest place first, and not where he was the last time */ while (P.length > 1 && (P[0] === 'far' || P[0] === last)) P.push(P.shift()); order = P.slice(0, N); while (order.length < N) order.push(P[order.length % P.length]); };
  const next = () => {
    const D = den(); village(); if (!round) deal(); place = order[round]; if (place === 'far' && !D.far || !D.places.includes(place)) place = 'heap'; taps = told = 0; to('show'); D.cover(); ask.words(round ? round === N - 1 ? one('last') : one('again') : one('start')); ask.room(); };
  const found = cat => {
    const D = den(), T = t(), d1 = d(); to('found'); marks[round] = 1; times.push(T); idle = 0; ask.feel('medium'); const k = place === 'heap' ? d1.kind === 'snow' ? 'snow' : /spring|summer/.test(d1.kind) ? 'hay' : 'leaf' : place === 'post' && d1.yule ? 'fir' : /left|right/.test(place) ? 'side' : place;
    D.out(); d1.hearts?.(3, .5); ask.words(told ? one('cat') : T < 2.2 ? one('quick') : one(k), false); ask.room(); };
  const lost = () => { const D = den(), d1 = d(); to('found'); marks[round] = 0; if (!taps) idle++; D.out(true); ask.words(one('lost'), false); ask.room(); };
  const end = () => {
    const w = marks.filter(m => m).length, R = read(), b = times.length ? Math.min(...times) : 0, rec = b && (!R.best || b < R.best); store.set('nest_hide', JSON.stringify({ n: (R.n || 0) + 1, best: rec ? Math.round(b * 100) / 100 : R.best || 0, last: place })); to('end'); const fast = b ? say(` The fastest took ${sec(b)} seconds.`, ` Быстрее всего: за ${sec(b)} с.`) + (rec && R.best ? say(' A new record!', ' Новый рекорд!') : '') : '';
    ask.over(); if (w === N) { ask.say('yay|tada', { wait: .1 }); ask.cheer(); } else ask.say('giggle2|yay'); ask.act('love'); ask.words((w === N ? say('All five! Nobody hides from you.', 'Все пять! От вас не спрячешься.') : say(`You found me ${w} times out of ${N}.`, `Вы нашли меня: ${w} из ${N}.`)) + fast, false); };
  const quit = line => { ask.over(); if (line) ask.words(L(line), false); };
  /** Asked, or because it takes too long: the cat goes there. */
  const spy = show => { const K = d().kitty, D = den(); if (!K) return; if (show) D.told = 1; if (K.name !== 'spy') { if (!K.start('spy')) K.wish = 'spy'; } };

  function turn() {
    const D = den(), d1 = d(); if (!on) return; if (!ask.on()) return void api.stop(); if (d1.sky?.wet?.()) return quit(TX.rain); const T = t();
    if (phase === 'show') { if (T > (round ? 1.5 : 2.5)) { to('dark'); shut(); } }
    else if (phase === 'dark') {
      if (T > .42 && once('3')) { count(3); D.go(place); { const S = d1.sky; if (S?.cat && !S.sits) S.come(true); } /* in the dark the cat is back at its place as well */ const x = side(); feet(place === 'far' ? 13 : 9, 0, x, .55, place === 'far' ? .06 : .2, .1, place === 'far' ? .16 : .13); }
      if (T > 1.12 && once('2')) count(2); if (T > 1.82 && once('1')) { count(1); const x = side(); if (place === 'heap') ask.fx(d1.kind === 'snow' ? 'flump' : 'grass2', { v: .5, pan: x }); else if (place === 'low') ask.fx('hop', { v: .5, pan: x }); else if (place === 'top') ask.say('hup', { v: .5, over: false }); }
      if (T > 2.3 && once('hee') && Math.random() < .75) ask.say('giggle1|giggle3', { v: place === 'far' ? .3 : .6, over: false });
      if (T > 2.6) { open(); to('seek'); spoke = 3 + Math.random() * 2; ask.words(round ? one('seek') : one('where'), false); ask.room(); if (Math.random() < .3) spy(); } }
    else if (phase === 'seek') {
      D.level = T > 17 ? 2 : T > 8 ? 1 : 0;
      if (T > spoke) { spoke = T + 3.6 + Math.random() * 2.4; ask.say(Math.random() < .7 ? 'giggle1|giggle2|giggle3' : 'hmm|ooh|la', { v: place === 'far' ? .35 : Math.min(.85, .4 + T * .03), over: false }); }
      if (T > 9 && once('cat')) spy(); if (T > 14 && once('psst')) { D.next = 0; ask.words(one('psst')); } if (T > 21 && once('show')) spy(true); if (T > 32) lost(); }
    else if (phase === 'found') { if (D.mode === 'stay' && T > 2.3 || T > 7) { round++; if (round >= N) end(); else if (idle > 1) quit(TX.tired); else next(); } }
  }
  /** What he does, heard. */
  const SOUND = { peek: x => { if (/heap/.test(place)) ask.fx(d().kind === 'snow' ? 'snow2|snow4' : 'grass2|grass4', { v: .4, pan: x / 3.2 }); }, pop: () => ask.say(marks[round] === 1 ? 'wow|yay|laugh|giggle2' : 'tada|laugh'), fall: () => { ask.fx('throw', { v: .4, rate: .8 }); }, burst: () => { ask.fx(d().kind === 'snow' ? 'flump' : 'grass1', { v: .8 }); ask.fx(d().kind === 'snow' ? 'snow3' : 'grass3', { v: .7, wait: .08 }); }, run: x => feet(11, x / 3.2, 0, .1, .6, 0, .155), land: () => { ask.fx(d().kind === 'snow' ? 'flump' : 'land', { v: .5 }); ask.feel('light'); } };

  const api = {
    get on() { return on; }, get phase() { return phase; }, get place() { return place; }, /** Why not now? */ hint() { const S = d()?.sky; return S?.wet?.() || /rain|storm|wind/.test(S?.on || '') ? L(TX.wet) : ''; },
    async play() {
      if (on) return; on = true; round = idle = 0; marks = []; times = []; phase = ''; ask.load('party'); ask.did('hide'); ask.room();
      try { const D = await d().dens(); if (d().sky?.cat || d().pal) d().pal().then(S => on && S.visit()).catch(() => 0); d().kitty?.play?.(''); d().frame('seek'); await D.ready(); if (!on || !ask.on()) return; const q = document.getElementById('lampTx')?.getBoundingClientRect(); D.sat = q ? Math.max(0, q.top - 18) : 0; next(); clearInterval(tick); tick = setInterval(turn, 90); }
      catch (e) { console.warn('No hiding today:', e.message); if (on) ask.over(); } },
    stop() { if (!on) return; on = false; clearInterval(tick); phase = ''; open(); if (d()?.kitty?.name === 'spy') d().kitty.end(1); den()?.over(); ask.frame(); },
    /** A finger on the picture. */
    tap(px, py, what) {
      if (!on) return; idle = 0; if (phase !== 'seek') return; const c = den().cue(), D = d(), far = Math.hypot(px - c.x, py - c.y); if (far < c.r) return found(); if (what === 'cat') return api.do('cat'); taps++; const W = Math.min(D.w, D.h, 620), k = far < W * .3 ? 2 : far < W * .52 ? 1 : 0, b = document.createElement('b'), r = D.canvas.getBoundingClientRect(), h = hero.getBoundingClientRect();
      b.className = 'warmth w' + k; b.textContent = L(NEAR[k]); b.style.cssText = `left:${Math.max(56, Math.min(r.width - 56, px)) + r.left - h.left}px;top:${Math.max(64, py) + r.top - h.top}px`; hero.append(b); setTimeout(() => b.remove(), 1250); ask.fx('pop2', { v: .4, rate: [.72, .95, 1.25][k], pan: (px / D.w - .5) * 1.2 }); ask.feel('light'); if (k === 2 && Math.random() < .6) ask.say('giggle1|giggle3', { v: .6, over: false }); },
    do(k) { if (k === 'stop') return quit(['That was fun!', 'Было весело!']); idle = 0; if (phase !== 'seek') return; if (k === 'give') return lost(); if (k === 'cat' && !told) { told = 1; spy(true); ask.words(one('ask')); ask.room(); } },
    /** Under the picture: a little house for every round, and what else one can do. */
    tiles() {
      const w = marks.filter(m => m).length, off = phase !== 'seek' ? ' aria-disabled="true"' : '', b = (id, t, more = '') => `<button type="button" data-v="seek" data-id="${id}"${more}>${t}</button>`;
      return `<div class="hs"><div class="hsr" role="img" aria-label="${say(`Round ${Math.min(round + 1, N)} of ${N}, found: ${w}`, `Раунд ${Math.min(round + 1, N)} из ${N}, найдено: ${w}`)}">${Array.from({ length: N }, (_, i) => `<i class="${marks[i] === 1 ? 'got' : marks[i] === 0 ? 'no' : i === round ? 'now' : ''}">${HOUSE}</i>`).join('')}</div><div class="hsb">${b('cat', say('Ask the cat', 'Спросить котика'), told ? ' aria-disabled="true"' : off)}${b('give', say('I give up', 'Сдаюсь'), off)}${b('stop', say('Stop', 'Хватит'), ' class="q"')}</div></div>`; },
    /** What he does (domo-hide.js). Called away in the middle: the game is over. */
    heard(what, x = 0) { if (what === 'off') return void (on && ask.over()); if (!on) return; SOUND[what]?.(x); if (what === 'pop' && /left|right|post/.test(place)) feet(6, x / 3.2, 0, .3, .55, .32, .14); } };
  return api;
}
