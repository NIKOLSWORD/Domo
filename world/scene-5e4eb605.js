// Domo in the app. This file arrives after the page is usable: he wakes up, acts out what the family does, changes his clothes,
// minds the weather, keeps the notes on the fridge and has time to play. Without 3D everything works the same with a still picture.
const FOOD = { // the order is the order of the pictures in snacks.webp
  bread: ['Bread', 'Хлеб', 'Still warm!', 'Ещё тёплый!', /\b(bread|buns?|baguette|toast|lavash|shoti)\b|хлеб|батон|булоч|лаваш|багет|шоти/i],
  cheese: ['Cheese', 'Сыр', 'Sulguni is my favourite.', 'Сулугуни — мой любимый.', /\b(cheese|sulguni|feta|mozzarella)\b|(^|[^а-яё])сыр|сулугуни|моцарел/i],
  milk: ['Milk', 'Молоко', 'Aah, cold milk.', 'Ах, холодное молочко.', /\bmilk\b|молок/i],
  berry: ['Strawberry', 'Клубника', 'So sweet!', 'Какая сладкая!', /\b(strawberr(y|ies)|berr(y|ies))\b|клубник|ягод|малин/i],
  tomato: ['Tomato', 'Помидор', 'Mm, juicy.', 'М-м, сочный.', /\btomato(es)?\b|помидор|томат/i],
  apple: ['Apple', 'Яблоко', 'Crunchy!', 'Хрустит!', /\bapples?\b|яблок/i],
  beet: ['Beetroot', 'Свёкла', 'Sweet, and a little earthy.', 'Сладкая и пахнет огородом.', /\bbeet(root)?s?\b|св[её]кл|буряк/i],
  cookie: ['Cookie', 'Печенье', 'Just one more?', 'Ещё одно?', /\b(cookies?|biscuits?|gingerbread)\b|печень|пряник/i] };
const WEAR = { // the order is the order of the pictures in wear.webp
  '': ['Just Domo', 'Просто Домо', 'Just me again.', 'Снова просто я.'], tree: ['Christmas tree', 'Ёлка', 'Do I twinkle?', 'Я сверкаю?'], santa: ['Santa', 'Санта', 'Ho ho ho!', 'Хо-хо-хо!'],
  rain: ['Raincoat', 'Дождевик', 'Let it pour.', 'Пусть льёт.'], night: ['Pyjamas', 'Пижама', 'Ready for a story.', 'Готов к сказке.'], summer: ['Sun hat', 'Панама', 'Where is the beach?', 'Где тут пляж?'],
  chef: ['Chef', 'Повар', 'Who is hungry?', 'Кто голодный?'], party: ['Party hat', 'Колпак', 'Whose birthday is it?', 'У кого день рождения?'] };
const BOX = { snow: ['tree', 'santa'], winter: ['chef', 'night'], spring: ['rain', 'chef'], summer: ['summer', 'chef'], autumn: ['rain', 'chef'] };
const PAPER = ['#FFE79A', '#FFD0B4', '#CFE6F5', '#FBC6CE', '#FFF4DC'], MAGNET = ['#D8483C', '#E8872B', '#2F7F8C', '#F0B429', '#C2457A'], calm = matchMedia('(prefers-reduced-motion:reduce)').matches, body = document.body;
const I = { feed: '<path d="M12 8c-1.2-1.3-3-1.7-4.6-1C5 8 4.500 11 5.500 14.200c.9 3 2.600 5.300 4.300 5.300 1 0 1.400-.5 2.200-.5s1.200.5 2.200.5c1.700 0 3.400-2.300 4.300-5.300 1-3.200.5-6.200-1.900-7.200-1.600-.7-3.400-.3-4.600 1zM12 8c0-2 .8-3.600 2.800-4.300"/>', ball: '<circle cx="12" cy="12" r="8.5"/><path d="M4 9.500c5 1.500 11 1.500 16 0M5 16.800c4.500-1.300 9.500-1.300 14 0"/>', dress: '<path d="M7 4.500c3 2 7 2 10 0l1 4.500c-4 2.500-8 2.500-12 0zM13.500 10.800l1.500 9M17.500 9.500l2 8.500M15 19.800l4.500-1.800"/>',
  any: '<path d="M3 7h3.200c2 0 3.300 1 4.300 2.600l3 4.800c1 1.600 2.300 2.600 4.300 2.600H21M18 4.200L21 7l-3 2.800M18 14.200l3 2.800-3 2.800M3 17h3.200c1.500 0 2.600-.6 3.500-1.600M14 8.600C14.900 7.600 16 7 17.500 7H21"/>', dance: '<path d="M9 17.500V6l10-2v11.500"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/>',
  loud: '<path d="M4 9.8v4.4h3.2L11.5 18V6L7.2 9.8zM15 9.3a4 4 0 0 1 0 5.4M17.6 6.8a7.5 7.5 0 0 1 0 10.4"/>', mute: '<path d="M4 9.8v4.4h3.2L11.5 18V6L7.2 9.8zM15.5 9.7l4.8 4.8M20.3 9.7l-4.8 4.8"/>' };
const ico = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`, clip = (v, a, b) => Math.max(a, Math.min(b, v)), el = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };

export async function start(app) {
  const { $, SCN, store, say, esc } = app, cv = $('domo'), hero = document.querySelector('.scene'), read = (k, v) => { try { return JSON.parse(store.get(k)) ?? v; } catch { return v; } }, keep = (k, v) => store.set(k, JSON.stringify(v));
  let d = null, last = Date.now(), touched = 0, press = null, wear = '', worn = '', kept = false, wearAt = Date.now() + 15000, care = 'feed', bt = 0, loop = '', snacks = read('nest_snacks', ['cookie', 'cheese', 'berry']), best = +store.get('nest_ball') || 0;
  const visiting = () => body.classList.contains('visiting'), today = () => app.tab === 'today', wide = matchMedia('(min-width:900px)'), where = () => visiting() ? 'play' : today() || wide.matches ? 'home' : 'peek'; // on a computer the view has its own column
  wide.addEventListener?.('change', () => d?.frame(where()));
  const act = (n, o) => { last = Date.now(); if (d && !(F.busy && !/fridge|push/.test(n))) d.do(n, o); };
  /** Nobody needs him right now: the only time he does something of his own accord. */
  const quiet = () => d && d.visible && !d.act && !d.sky?.live && d.mood === 'idle' && !document.hidden && !press && !loop && !F.el && scrollY < 90 && !app.busy() && (visiting() ? care !== 'ball' : today());

  // ---------- what he says ----------
  const bub = (t, ms) => {
    const b = $('bub'); clearTimeout(bt); const hi = document.querySelector('.hello'); if (!t || !d) { b.classList.remove('on'); hi.classList.remove('hush'); return; } b.textContent = t;
    const q = d.spot(), a = $('stage').getBoundingClientRect(), h = hero.getBoundingClientRect(), x = q.x + a.left - h.left - q.r * .72, y = q.y + a.top - h.top - q.r * .62; b.style.left = Math.max(12, x - b.offsetWidth) + 'px'; const top = Math.max(10, y - b.offsetHeight); b.style.top = top + 'px'; b.classList.add('on');
    hi.classList.toggle('hush', !visiting() && top + h.top < hi.querySelector('h1').getBoundingClientRect().bottom + 4); /* on a short screen his words take the greeting's place */ if (ms) bt = setTimeout(() => bub(''), ms); };
  const words = (t, wait) => { const w = $('dWords'); if (w) w.textContent = t; if (wait !== false) wait ? setTimeout(() => { if (w?.textContent === t) E.talk(t); }, wait) : E.talk(t); };
  /** His sounds: they arrive a moment after him, and until then nothing is heard. */
  let E = new Proxy({}, { get: () => () => null });

  // ---------- the family's notes: the fridge falls next to him, the view goes close to the door, later he pushes it away ----------
  const F = { el: null, busy: false, till: 0, want: 0 }, notes = () => (app.S?.notes || []).slice().sort((a, b) => b.ts - a.ts), hue = n => [...String(n.text)].reduce((a, c) => a + c.charCodeAt(0), 0) % 5;
  const fresh = () => notes().filter(n => n.ts > app.seen() && !app.isMe(n.by)), paint3d = () => d?.fridge?.notes(notes().map(n => ({ t: n.text, w: n.by || '', c: PAPER[hue(n)] })));
  const paper = (n, i) => `<div class="dnote" data-id="${esc(n.id)}" style="--c:${PAPER[hue(n)]};--r:${((i * 37) % 7 - 3) * .7}deg;--m:${MAGNET[i % 5]}"><p>${esc(n.text)}</p><small>${esc(n.by || '')}${n.to ? ' → ' + esc(n.to) : ''}, ${esc(app.when(n.ts))}</small>${app.can('notes') ? `<button type="button" data-off="${esc(n.id)}" aria-label="${say('Take down: ', 'Снять: ')}${esc(n.text)}">✕</button>` : ''}</div>`;
  const doorIn = slap => { const L = notes(), box = F.el?.querySelector('.dnotes'); if (!box) return; box.innerHTML = L.map(paper).join('') || `<p class="dnone">${say('No notes yet. Leave the first one.', 'Записок пока нет. Оставьте первую.')}</p>`; if (slap && !calm) box.querySelector('.dnote')?.classList.add('slap'); };
  /** Where the door is on the screen while it is small: the fridge itself, or the line with the notes. */
  const small = () => { const f = today() && !visiting() && d?.fridge?.mode === 'stand' && d.visible && d.fridge.rect(), s = $('stage').getBoundingClientRect(); if (f && f.w > 8) return { x: f.x + s.left, y: f.y + s.top, w: f.w, h: f.h, real: 1 }; const n = $('notes').getBoundingClientRect(); return n.height && n.bottom > 0 && n.top < innerHeight ? { x: n.left, y: n.top, w: n.width, h: n.height } : { x: innerWidth * .3, y: innerHeight * .4, w: innerWidth * .4, h: innerHeight * .4 }; };
  const grow = (box, out) => { const a = small(), b = box.getBoundingClientRect(), far = { transform: `translate(${a.x - b.left}px,${a.y - b.top}px) scale(${a.w / b.width},${a.h / b.height})` }, L = a.real ? [{ ...far, opacity: 0 }, { ...far, opacity: 1, offset: .08 }, { transform: 'none', opacity: 1 }] : [{ ...far, opacity: 0 }, { transform: 'none', opacity: 1 }];
    return box.animate(out ? L.reverse().map(({ offset, ...k }) => offset ? { ...k, offset: .92 } : k) : L, { duration: out ? 420 : 640, easing: out ? 'cubic-bezier(.5,.05,.3,1)' : 'cubic-bezier(.3,.8,.2,1)' }); };
  function door(slap) {
    if (F.el) return doorIn(slap); const back = document.activeElement;
    F.el = el('div', 'door', `<div class="dshade"></div><div class="fdoor"><i class="dsplit"></i><i class="dgrip"></i><i class="dgrip low"></i><div class="dnotes"></div><div class="dfoot">${app.can('notes') ? `<button type="button" class="fbtn" data-add>${say('Leave a note', 'Оставить записку')}</button>` : ''}<button type="button" class="fbtn plain" data-out>${say('Done', 'Готово')}</button></div></div>`);
    F.down = false; F.born = Date.now(); /* after a tap a phone sends a click of its own to the same place: it belongs to the fridge outside, not to the door that has just opened */
    Object.assign(F.el, { onpointerdown: () => { F.down = true; }, onclick: e => { if (!F.down && e.detail && Date.now() - F.born < 1500) return; const off = e.target.closest('[data-off]'); if (off) { const n = off.parentNode; n.classList.add('fall'); setTimeout(() => { app.takeDown(off.dataset.off); paint3d(); doorIn(); }, calm ? 0 : 320); } else if (e.target.closest('[data-add]')) app.newNote(); else shut(); } }); F.el.setAttribute('role', 'dialog'); F.el.setAttribute('aria-modal', 'true'); F.el.setAttribute('aria-label', say('Notes on the fridge', 'Записки на холодильнике'));
    body.append(F.el); F.back = back; doorIn(slap); bub(''); requestAnimationFrame(() => F.el?.classList.add('on')); if (!calm) grow(F.el.querySelector('.fdoor')); F.el.querySelector('[data-out]').focus({ preventScroll: true }); app.markSeen(); setTimeout(() => { if (F.el && d) d.visible = false; }, 700); app.nav();
  }
  function shut() {
    const e = F.el; if (!e) return; F.el = null; last = Date.now(); F.till = Date.now() + 75000; if (d) d.visible = seenStage; e.classList.remove('on'); e.classList.add('off'); const done = () => { e.remove(); }; if (calm) done(); else grow(e.querySelector('.fdoor'), true).onfinish = done; setTimeout(done, 700);
    if (F.back?.isConnected && F.back !== body) F.back.focus?.({ preventScroll: true }); app.nav();
  }
  /** A new note: he looks up, the fridge lands beside him, he reads it, and the door comes close. */
  async function deliver(mine) {
    if (F.busy) return; F.want = 0; if (F.el) { paint3d(); return doorIn(mine); }
    if (!d || !today() || visiting() || d.sky?.wet() || d.sky?.live) return door(mine);
    F.busy = true; scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
    try { await d.cooler(); paint3d(); await document.fonts?.load('700 27px Caveat', 'Aя').catch(() => 0); paint3d(); if (calm) { d.fridge.set(true); F.busy = false; return door(mine); }
      if (d.fridge.on) { F.busy = false; return door(mine); }
      F.mine = mine; for (let n = 0; d.astray && n < 3 && today() && !visiting(); n++) await d.home(true); if (!today() || visiting()) { F.busy = false; if (fresh().length) F.want = 1; return; } d.do('fridge'); F.guard = setTimeout(() => { if (F.busy) { F.busy = false; if (today() && !visiting() && !F.el && !app.busy()) door(F.mine); } }, 5200);
    } catch (e) { F.busy = false; door(mine); }
  }

  // ---------- clothes, by himself: only while nobody needs him ----------
  async function change() {
    if (!d || calm || kept || SCN.season === 'snow' && !wear && d.snowR > .5 && !d.sky?.wet() || d.fridge?.on || Date.now() < wearAt || Date.now() - last < 7000 || !quiet()) return;
    const L = (app.party() ? ['party'] : [...(SCN.time === 'night' ? ['night'] : []), ...(/rain|storm/.test(SCN.sky) ? ['rain'] : SCN.season === 'snow' && !app.festive() ? ['night', 'chef'] : BOX[SCN.season])]).filter(w => w !== worn), to = wear ? '' : L[Math.random() * L.length | 0]; if (to == null) return void (wearAt = Date.now() + 60000);
    wearAt = Date.now() + 70000 + Math.random() * 25000; await d.sewn(to); if (!quiet()) return void (wearAt = Date.now() + 12000); worn = to || worn; wear = to; d.do('change', { to }); if (visiting()) room();
  }
  /** Snow goes on falling while nobody looks: about three hours from a bare roof to a thick one. */
  const snowed = () => { if (!d || SCN.season !== 'snow') return; const [a = .3, b = .3, t = Date.now()] = read('nest_roof', []), h = Math.max(0, Date.now() - t) / 36e5; d.snow = Math.min(.93, a + h * .3); d.snowR = Math.min(.93, b + h * .3); };
  const roof = () => { if (d && SCN.season === 'snow') keep('nest_roof', [+Math.min(1, d.snow).toFixed(2), +Math.min(1, d.snowR).toFixed(2), Date.now()]); };
  /** His lamp burns brighter with everything done today. */
  const warm = n => { const k = new Date().toDateString(), w = read('nest_warm', {}), v = w.d === k ? w : { d: k, n: 0 }; if (n) { v.n += n; keep('nest_warm', v); } if (d) d.warm = Math.min(1, .3 + v.n * .07); return v.n; };

  // ---------- the time, the season, the weather ----------
  let told = 'clear'; const scene = () => { if (!d) return; if (d.kind !== SCN.season || d.time !== SCN.time) { d.season(SCN.season, SCN.time); snowed(); } if (told !== SCN.sky) report(false); SCN.letters(); };
  const report = show => { if (!d) { SCN.ask = { show }; return; } told = SCN.sky; if (show && (F.el || F.busy || visiting() || !today())) show = false; d.forecast(SCN.sky, show && !calm).catch(e => console.warn('No weather today:', e.message)); };

  // ---------- visiting him ----------
  function room() {
    const n = warm(0), c = snacks.reduce((m, f) => (m[f] = (m[f] || 0) + 1, m), {}), K = Object.keys(FOOD), W = Object.keys(WEAR), ru = app.ru ? 1 : 0, pic = (a, id, i, name, more = '', on) => `<button type="button" data-v="${a}" data-id="${id}" ${a === 'wear' ? `class="worn" aria-pressed="${on}"` : ''}><i style="--n:${i}"></i>${name}${more}</button>`, sh = $('dShelf'), at = sh.dataset.of === care ? sh.scrollLeft : 0; sh.dataset.of = care;
    $('lampTx').innerHTML = `<b>${say('Domo’s lamp', 'Фонарь Домо')}</b>${n ? say(`Lit by ${n} thing${n > 1 ? 's' : ''} you did today`, `Сегодня сделано дел: ${n}`) : say('It waits for the first thing you do today', 'Ждёт первого дела за сегодня')}`;
    $('dActs').innerHTML = [['feed', say('Feed', 'Кормить')], ['ball', say('Play', 'Играть')], ['dress', say('Dress up', 'Наряды')], ['dance', say('Dance', 'Танец')]].map(([k, t]) => `<button type="button" data-v="care" data-id="${k}" aria-pressed="${care === k}">${ico(k)}${t}</button>`).join('');
    sh.innerHTML = care === 'feed' ? K.filter(f => c[f]).map(f => pic('feed', f, K.indexOf(f), FOOD[f][ru], c[f] > 1 ? `<em>${c[f]}</em>` : '')).join('') || `<p>${say('Food you tick off the shopping list lands here.', 'Сюда попадает еда, которую вы отмечаете в списке покупок.')}</p>`
      : care === 'dress' ? `<button type="button" data-v="wear" data-id="any">${ico('any')}${say('Surprise me', 'Удиви меня')}</button>` + W.map((w, i) => pic('wear', w, i, WEAR[w][ru], '', w === wear)).join('')
      : `<p>${care === 'ball' ? say('Tap the ball to keep it in the air.', 'Касайтесь мяча, чтобы он не упал.') : say('Tap Dance again for another round.', 'Нажмите «Танец» ещё раз.')}</p>`;
    sh.scrollLeft = at; if (care === 'dress') sh.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  /** The music is his own kalimba; in the festive days it is Jingle Bells. */
  const dance = () => act('dance', app.festive() ? { tune: 'jingle', beat: .52, long: 8.6 } : { tune: 'dance', beat: .4, long: 6.6 });
  const V = {
    care(k) { care = k; if (k === 'ball' && d?.astray) d.home(true).then(() => { if (care === 'ball' && visiting()) d.play(true); }); else d?.play(k === 'ball'); if (k === 'ball') words(best ? say(`Best so far: ${best}.`, `Рекорд: ${best}.`) : say('Keep the ball up!', 'Не дайте мячу упасть!')); else if (k === 'dance') { dance(); words(say('Everybody dance.', 'Танцуют все.'), false); } else words(k === 'feed' ? say('Food you buy becomes my snack.', 'Что вы купили, то я и ем.') : say('What should I wear?', 'Что мне надеть?')); room(); },
    feed(k) { const n = snacks.indexOf(k); if (n < 0 || d?.act?.name === 'eat') return; snacks.splice(n, 1); keep('nest_snacks', snacks); act('eat', { food: k }); words(FOOD[k][app.ru ? 3 : 2]); room(); },
    wear(k) { if (!d) return; if (k === 'any') { const L = Object.keys(WEAR).filter(w => w && w !== wear); k = L[Math.random() * L.length | 0]; } const line = WEAR[k][app.ru ? 3 : 2]; if (k === wear) return words(line); wear = k; kept = !!k; worn = k || worn; wearAt = Date.now() + 80000; if (calm) d.sewn(k).then(() => { if (wear === k) d.put(k); }); else act('change', { to: k, sure: 1, quick: 1 }); words(calm ? line : say('One moment!', 'Минутку!')); room(); } };
  const mute = () => { const b = $('vMute'), on = app.sounds.on; b.innerHTML = ico(on ? 'loud' : 'mute'); b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', say('Domo’s sounds', 'Звуки Домо')); };
  function visit(on) {
    if (on === visiting()) return; if (on && !$('dWords')) {
      const c = el('section', 'care', '<div><p class="dsay" id="dWords" aria-live="polite"></p><div class="shelf" id="dShelf"></div><div class="vacts" id="dActs"></div></div>'), l = el('div', 'lampTx'), b = el('button', 'glassy vback'), q = el('button', 'glassy vback vmute'); c.setAttribute('aria-label', 'Domo'); l.id = 'lampTx'; b.type = 'button'; b.id = 'vBack'; b.onclick = () => visit(false); q.type = 'button'; q.id = 'vMute'; q.onclick = () => { app.sounds.set(!app.sounds.on); mute(); if (app.sounds.on) { app.unlock(); E.ready(); act('giggle'); } }; body.append(l, b, q, c); c.addEventListener('click', e => { const q = e.target.closest('[data-v]'); if (q) V[q.dataset.v](q.dataset.id); }); }
    if (on) { if (F.busy) { clearTimeout(F.guard); F.busy = false; if (fresh().length) F.want = 1; if (d?.act?.name === 'fridge') d.stop(); } /* a note on its way waits until the visit is over */ if (d?.fridge?.on) d.fridge.set(false); scrollTo(0, 0); } body.classList.toggle('visiting', on); SCN.remeasure(); bub('');
    if (on) { mute(); $('vBack').textContent = say('Done', 'Готово'); care = 'feed'; words(say('Hi! Stroke my head, or give me something you bought.', 'Привет! Погладьте меня или угостите чем-нибудь из покупок.'), 800); app.unlock(); E.ready(); room(); d?.frame('play'); act('wave'); $('vBack').focus({ preventScroll: true }); setTimeout(async () => { for (const f of new Set(snacks)) { if (!visiting()) return; await d?.taste(f); } }, 900); }
    else { d?.play(false); d?.frame(where()); $('visitBtn').focus({ preventScroll: true }); } app.nav();
  }

  // ---------- touching him ----------
  const spotOf = e => { const r = cv.getBoundingClientRect(); return { r, h: d.hit(e.clientX - r.left, e.clientY - r.top) }; }, tell = (type, e) => $('av').dispatchEvent(new PointerEvent(type, { clientX: e.clientX, clientY: e.clientY, button: 0, pointerId: e.pointerId, bubbles: false }));
  cv.addEventListener('pointerdown', e => { if (!d) return; const { r, h } = spotOf(e); press = { x: e.clientX, y: e.clientY, far: 0, h, t: Date.now(), mine: /head|body|cat/.test(h.on || '') }; if (d.mood === 'ball') { d.bv.y = Math.max(d.bv.y, 3.6); d.bv.x += (e.clientX - r.left < r.width / 2 ? .5 : -.5); } else if (!visiting() && /head|body/.test(h.on || '')) { press.told = 1; tell('pointerdown', e); } });
  cv.addEventListener('pointermove', e => { if (!d) return; const { h } = spotOf(e); if (press) { if (press.told) tell('pointermove', e); press.far += Math.abs(e.movementX || 0) + Math.abs(e.movementY || 0) || 3; if (press.far > 14 && press.h.on === 'cat') { if (Date.now() - (press.purr || 0) > 900) { press.purr = Date.now(); d.sky?.purr(); words(say('Purr, purr.', 'Мур-мур.'), false); } } else if (press.far > 14 && press.mine && /head|body/.test(h.on || '')) { d.petting = .7; d.tickle = h.on === 'body' ? d.t + .5 : 0; d.petX = clip(h.x, -1, 1); if (!press.pet) { press.pet = 1; words(d.tickle ? say('Hee hee, that tickles!', 'Хи-хи, щекотно!') : say('He likes that.', 'Ему нравится.'), false); } if (press.far > 420 && !press.love) { press.love = 1; d.petting = 0; act('love'); } return; } } if (e.pointerType === 'mouse' || press) d.look = { x: clip(h.x / 2, -1, 1), y: clip(h.y / 2, -1, 1) }; });
  /** He walks to where the finger pointed; busy with something, he goes there as soon as he is done. */
  let heard = 0, goal = null; const still = () => calm || where() === 'peek' || F.busy || F.el || loop || d.mood !== 'idle';
  const stroll = e => {
    if (still()) return; const r = cv.getBoundingClientRect(), to = d.aimAt(e.clientX - r.left, e.clientY - r.top); if (!to) return;
    const q = d.onPage(to.x, to.z), h = hero.getBoundingClientRect(), i = el('i', 'ping'); i.style.cssText = `left:${q.x + r.left - h.left}px;top:${q.y + r.top - h.top}px`; hero.append(i); setTimeout(() => i.remove(), 900);
    goal = { to, t: d.t }; setOff(); };
  const setOff = () => { if (!goal || d.later || /^(wx|change|fridge|push|slide|eat|cook)$/.test(d.act?.name || '')) return; const { to, t } = goal; goal = null; if (d.t - t > 15 || still()) return; to.back = d.sky?.wet() ? 1 : 0; act('walk', to); };
  const lift = e => { const p = press; press = null; if (!d) return; if (p?.told) tell(e.type, e); if (p && e.type === 'pointerup' && p.far < 12 && d.mood !== 'ball' && Date.now() - p.t < 600) { const on = p.h.on; if (on === 'fridge') door(); else if (on === 'lamp') act('lamp'); else if (on === 'cat') { d.sky.purr(); words(say('Purr, purr.', 'Мур-мур.'), false); } else if (/head|body/.test(on || '') && !visiting()) app.talk(); else if (on && d.snow > .3) { act('shake'); words(say('Snow everywhere.', 'Снег повсюду.'), 1100); } else if (on) act('giggle'); else stroll(e); } d.look = null; };
  // stroking him must not move the page: a finger that starts on him or on the cat is his; beside him the page scrolls as always
  cv.addEventListener('touchmove', e => { if (press?.mine && e.cancelable) { e.preventDefault(); e.stopPropagation(); } }, { passive: false });
  cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift); cv.addEventListener('pointerleave', () => { if (d && !press) d.look = null; });
  addEventListener('pointerdown', () => { last = touched = Date.now(); d?.wake(); if (d && !heard) { heard = 1; E.ready(); } }, { passive: true }); addEventListener('keydown', e => { touched = Date.now(); if (e.key === 'Escape' && !app.busy()) { if (F.el) shut(); else if (visiting()) visit(false); } });

  // ---------- what the page can ask for ----------
  let seenStage = true; const go = SCN.go = {
    scene, report, act, visit, shut, get open() { return F.el ? 'door' : visiting() ? 'visit' : ''; }, door: () => door(),
    page() { bub(''); d?.frame(where()); if (where() === 'peek') d?.home(true); }, spot: () => { if (!d) return null; const q = d.spot(), a = $('stage').getBoundingClientRect(); return { x: q.x + a.left, y: q.y + a.top, r: q.r }; },
    /** While he listens or thinks he keeps doing it until the answer is there. */
    hold(n) { loop = n || ''; if (!n) return; clearInterval(hold); const turn = () => { if (!loop || !d) return clearInterval(hold); if (!d.act) d.do(loop); }; act(loop); hold = setInterval(turn, 300); },
    done(n) { loop = ''; touched = Date.now(); clearInterval(hold); if (d?.act && /think|listen/.test(d.act.name)) d.stop(); if (n) act(n); },
    bought(name) { const f = Object.keys(FOOD).find(k => FOOD[k][4].test(name)); if (f && snacks.length < 12) { snacks.unshift(f); keep('nest_snacks', snacks); } warm(1); }, warm,
    /** Something to celebrate: a birthday, New Year, or simply a tap on the party. */
    cheer(why) { touched = Date.now(); act(why === 'ny' ? 'love' : 'party'); },
    note(mine) { if (mine) { touched = Date.now(); if (today() && !visiting()) deliver(true); } else if (fresh().length) F.want = 1; else if (F.el || d?.fridge?.on) { paint3d(); doorIn(); } } };
  let hold = 0; if (fresh().length) F.want = 1;

  // ---------- he wakes up ----------
  try {
    const { Domo } = await import('./domo-5e4eb605.js');
    const me = await Domo.make(cv, { calm }, x => { x.season(SCN.season, SCN.time); x.frame(where(), true); });
    d = SCN.d = me; warm(0); d.warmNow = d.warm; scene(); d.frame(where(), true); d.off = store.get('nest_lamp') === 'off'; snowed();
    if (app.birthday() && !calm) { wear = worn = 'party'; await d.sewn('party'); d.put('party'); }
    d.onScore = n => { if (n > best) store.set('nest_ball', String(best = n)); words(say(`${n} in a row. Best so far: ${best}.`, `Подряд: ${n}. Рекорд: ${best}.`), false); E.score(n); if (n % 5 === 0) navigator.vibrate?.(8); }; d.onDrop = n => { E.drop(n); words(n ? say(`Dropped after ${n}. Domo is throwing again.`, `Мяч упал после ${n}. Домо бросает ещё раз.`) : say('Tap the ball to help Domo keep it up.', 'Касайтесь мяча и помогайте Домо.'), false); };
    d.onFlash = () => { E.flash(); const i = document.querySelector('#sky i'); i.classList.remove('on'); void i.offsetWidth; if (!calm) i.classList.add('on'); }; d.onStar = () => { const u = document.querySelector('#sky u'); u.classList.remove('on'); void u.offsetWidth; u.classList.add('on'); };
    d.onLamp = on => { store.set('nest_lamp', on ? null : 'off'); E.lamp(on); if (visiting()) words(on ? say('Let there be light.', 'Да будет свет.') : say('Shh, the lamp is asleep.', 'Тсс, фонарь спит.'), 1300); };
    d.onSay = (k, to) => { if (k === 'tada' && visiting() && care === 'dress') words(WEAR[to][app.ru ? 3 : 2], 950); bub({ wait: say('Wait here, one moment!', 'Минутку, я сейчас!'), oops: say('Oops!', 'Ой!'), share: say('And one for you!', 'А это тебе!'), note: F.mine ? say('On the fridge!', 'На холодильник!') : say('A note for you!', 'Записка для вас!'), tada: to ? say('Ta-da!', 'Та-дам!') : say('Just me again!', 'Снова просто я!') }[k] || '', { tada: 2300, oops: 1500, share: 1800, note: 1500 }[k] || 0); };
    d.onFridge = k => { if (k === 'thud') { E.thud(); navigator.vibrate?.(18); } else if (k === 'look' && F.busy) { F.busy = false; clearTimeout(F.guard); F.till = Date.now() + 75000; if (today() && !visiting() && !app.busy() && scrollY < 200) door(F.mine); } };
    import('./domo-sound-5e4eb605.js').then(m => { E = m.ears(d, app.snd, { on: () => app.hear(), visit: visiting, near: () => visiting() || d.visible !== false && Date.now() - touched < 6500, waiting: () => app.waiting(), late: () => { const h = new Date().getHours(); return h > 21 || h < 8; } }); if (visiting() || heard) E.ready(); else if (app.sounds.on && !navigator.connection?.saveData) setTimeout(() => E.ready(), 3000); }).catch(e => console.warn('Domo makes no sounds:', e.message));
    d.run(); new IntersectionObserver(e => { seenStage = e[0].isIntersecting; if (!F.el) d.visible = seenStage; }).observe($('stage')); document.addEventListener('visibilitychange', () => document.hidden ? roof() : snowed()); addEventListener('pagehide', roof);
    requestAnimationFrame(() => requestAnimationFrame(() => { body.classList.add('live'); if (today() && !d.act) act('wave'); if (SCN.ask) { const s = SCN.ask; SCN.ask = null; setTimeout(() => report(s.show && today()), 1700); } else if (SCN.sky !== 'clear') report(false); }));
    setInterval(() => {
      if (document.hidden) return; SCN.paint();
      if (goal) setOff();
      else if (F.want && today() && !visiting() && quiet() && Date.now() - last > 1500) deliver(false);
      else if (d.fridge?.mode === 'stand' && !F.el && !F.busy && Date.now() > F.till) { if (today() && !visiting()) { if (quiet() && Date.now() - last > 4000) d.do('push'); } else d.fridge.set(false); }
      else change();
      if (d.astray && !d.act && !press && Date.now() - last > 24000) d.home();
      if (SCN.time === 'night' && !d.sky?.live && Date.now() - last > (visiting() ? 75000 : 40000) && d.mood === 'idle' && !d.act && !d.fridge?.on) d.sleep();
    }, 1500);
  } catch (e) { console.warn('Domo is shown as a picture:', e.message); body.classList.add('still'); if (fresh().length && today()) setTimeout(() => { if (!app.busy() && scrollY < 90) deliver(false); }, 1800); }
  return go;
}
