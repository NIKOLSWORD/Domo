// Domo in the app. This file arrives after the page is usable: he wakes up, acts out what the family does, changes his clothes,
// minds the weather, keeps the notes on the fridge and has time to play. Without 3D everything works the same with a still picture.
const FOOD = { // the order is the order of the pictures in snacks3.webp
  bread: ['Bread', 'Хлеб', 'Still warm!', 'Ещё тёплый!', /\b(bread|buns?|baguette|toast|lavash|shoti)\b|хлеб|батон|булоч|лаваш|багет|шоти/i],
  cheese: ['Cheese', 'Сыр', 'Sulguni is my favourite.', 'Сулугуни — мой любимый.', /\b(cheese|sulguni|feta|mozzarella)\b|(^|[^а-яё])сыр|сулугуни|моцарел/i],
  milk: ['Milk', 'Молоко', 'Aah, cold milk.', 'Ах, холодное молочко.', /\bmilk\b|молок/i],
  berry: ['Strawberry', 'Клубника', 'So sweet!', 'Какая сладкая!', /\b(strawberr(y|ies)|berr(y|ies))\b|клубник|ягод|малин/i],
  tomato: ['Tomato', 'Помидор', 'Mm, juicy.', 'М-м, сочный.', /\btomato(es)?\b|помидор|томат/i],
  apple: ['Apple', 'Яблоко', 'Crunchy!', 'Хрустит!', /\bapples?\b|яблок/i],
  beet: ['Beetroot', 'Свёкла', 'Sweet, and a little earthy.', 'Сладкая и пахнет огородом.', /\bbeet(root)?s?\b|св[её]кл|буряк/i],
  cookie: ['Cookie', 'Печенье', 'Just one more?', 'Ещё одно?', /\b(cookies?|biscuits?|gingerbread)\b|печень|пряник/i],
  ice: ['Ice cream', 'Мороженое', 'Slowly, slowly…', 'Потихоньку, потихоньку…', /\b(ice ?cream|gelato|sundae)\b|морожен|пломбир|эскимо/i],
  chili: ['Chilli', 'Острый перец', 'I am not scared of it.', 'Я его не боюсь.', /\b(chill?i(es)?|chill?y|jalape[nñ]os?|hot peppers?)\b|чили|острый перец|халапеньо/i],
  lemon: ['Lemon', 'Лимон', 'It looks so sweet.', 'На вид такой сладкий.', /\b(lemons?|limes?)\b|лимон(?!ад)|лайм/i],
  melon: ['Watermelon', 'Арбуз', 'Summer in one slice.', 'Лето в одном ломтике.', /\bwater ?melons?\b|арбуз/i],
  corn: ['Popcorn', 'Попкорн', 'I can catch it!', 'Я умею ловить!', /\bpop ?corn\b|попкорн/i],
  pizza: ['Pizza', 'Пицца', 'With a lot of cheese!', 'Сыра побольше!', /\bpizzas?\b|пицц/i],
  donut: ['Donut', 'Пончик', 'It has a window.', 'А в нём окошко.', /\bdo(ugh)?nuts?\b|пончик|донат/i],
  banana: ['Banana', 'Банан', 'Wait, is it ringing?', 'Погодите, он звонит?', /\bbananas?\b|банан/i],
  carrot: ['Carrot', 'Морковка', 'Like a bunny.', 'Как зайчик.', /\bcarrots?\b|морков/i],
  cocoa: ['Cocoa', 'Какао', 'With marshmallows!', 'С зефирками!', /\b(cocoa|hot chocolate)\b|какао|горячий шоколад/i],
  tangerine: ['Tangerine', 'Мандарин', 'It smells of holidays.', 'Пахнет праздником.', /\b(tangerines?|mandarins?|clementines?|satsumas?)\b|мандарин|клементин/i] };
/** The ten that have a story of their own. Three of them come to him every morning, the same for the whole family; the first time there is one of each. */
const NEW = ['ice', 'banana', 'chili', 'pizza', 'cocoa', 'corn', 'donut', 'melon', 'lemon', 'carrot'], treatsOf = day => { const L = shuffle(NEW, 'treats' + Math.floor(day / 10)); return [0, 1, 2].map(k => L[(day % 10 * 3 + k) % 10]); };
/** What he says while he does something, and for how long it stands there. */
const SAYS = { wait: ['Wait here, one moment!', 'Минутку, я сейчас!', 0], oops: ['Oops!', 'Ой!', 1500], later: ['I’ll tidy that up later!', 'Потом уберу!', 2100], whoa: ['Whoa-oa-oa!', 'Ой-ой-ой!', 1300], whose: ['Who left that here?', 'Кто это тут бросил?', 2300], share: ['And one for you!', 'А это тебе!', 1800], freeze: ['Brain freeze!', 'Мозг замёрз!', 2000], hot: ['Hot! Hot! Hot!', 'Ой, как остро!', 2300], again: ['Again!', 'Ещё!', 1300], sour: ['So sour!', 'Кисло-то как!', 1500], seeds: ['Ptoo!', 'Тьфу!', 1500],
  watch: ['Watch this!', 'Смотрите!', 1700], see: ['I can see you!', 'Я вас вижу!', 1700], hello: ['Hello? Yes…', 'Алло? Да…', 2000], foryou: ['It’s for you!', 'Это вас!', 1500], fog: ['I can’t see! Wipe my glass?', 'Ничего не вижу! Протрёте стекло?', 5600], clear: ['Ah, there you are!', 'А, вот вы где!', 1700] };
const WEAR = { // the order is the order of the pictures in wear.webp
  '': ['Just Domo', 'Просто Домо', 'Just me again.', 'Снова просто я.'], tree: ['Christmas tree', 'Ёлка', 'Do I twinkle?', 'Я сверкаю?'], santa: ['Santa', 'Санта', 'Ho ho ho!', 'Хо-хо-хо!'],
  rain: ['Raincoat', 'Дождевик', 'Let it pour.', 'Пусть льёт.'], night: ['Pyjamas', 'Пижама', 'Ready for a story.', 'Готов к сказке.'], summer: ['Sun hat', 'Панама', 'Where is the beach?', 'Где тут пляж?'],
  chef: ['Chef', 'Повар', 'Who is hungry?', 'Кто голодный?'], party: ['Party hat', 'Колпак', 'Whose birthday is it?', 'У кого день рождения?'] };
const BOX = { snow: ['tree', 'santa'], winter: ['chef', 'night'], spring: ['rain', 'chef'], summer: ['summer', 'chef'], autumn: ['rain', 'chef'] };
const GAMES = { // the order is the order of the pictures in games2.webp
  snow: ['Snowballs', 'Снежки', 'Snowball fight! First to five wins.', 'Играем в снежки! До пяти.'], ball: ['Ball', 'Мяч', 'Keep the ball up!', 'Не дайте мячу упасть!'], five: ['High five', 'Дай пять', 'Up high!', 'Дай пять!'],
  bubbles: ['Bubbles', 'Пузыри', 'Pop them, and listen.', 'Лопайте пузыри и слушайте.'], fire: ['Fireworks', 'Салют', 'Tap the sky!', 'Коснитесь неба!'], abc: ['Letters', 'Буквы'], word: ['Words', 'Слова'] };
/** What the bubbles play, one note each: Twinkle, twinkle; Ode to Joy; Jingle Bells; Happy birthday. Half steps from the first note. */
const TUNES = { night: [0, 0, 7, 7, 9, 9, 7, 5, 5, 4, 4, 2, 2, 0], day: [4, 4, 5, 7, 7, 5, 4, 2, 0, 0, 2, 4, 4, 2, 2], festive: [4, 4, 4, 4, 4, 4, 4, 7, 0, 2, 4, 5, 5, 5, 5, 5, 4, 4, 4, 4, 2, 2, 4, 2, 7], party: [-5, -5, -3, -5, 0, -1, -5, -5, -3, -5, 2, 0, -5, -5, 7, 4, 0, -1, -3, 5, 5, 4, 0, 2, 0] };
/** What he does for himself: place in cozy.webp, names, and for the fruit one name for every season. */
const FRUIT = ['winter', 'autumn', 'spring', 'summer'], COZY = { strum: [1, 'Guitar', 'Гитара'], tea: [2, 'Tea', 'Чай'], read: [3, 'A book', 'Книга'], juggle: [5, 'Juggle', 'Цирк'], sweep: [4, 'Tidy up', 'Уборка'], dance: [0, 'Dance', 'Танец', 'Everybody dance.', 'Танцуют все.'] };
const ASK = { feed: ['Three treats every morning, and a bite of what you buy.', 'Каждое утро три угощения и по кусочку от покупок.'], play: ['What shall we play?', 'Во что сыграем?'], dress: ['What should I wear?', 'Что мне надеть?'], cozy: ['Sit with me for a while. What shall I do?', 'Посидим вместе. Чем мне заняться?'], cat: ['My little friend wants to play. Stroke it, too!', 'Мой маленький друг хочет играть. И погладьте его!'] };
/** What the cat likes: place in kitty3.webp, names, and what Domo says to it. */
const CAT = { wool: [0, 'Wool', 'Клубок', 'Roll the wool with your finger!', 'Катните клубок пальцем!'], light: [1, 'Firefly', 'Светлячок', 'The firefly follows your finger, and the cat follows the firefly.', 'Светлячок летит за пальцем, а котик за светлячком.'], milk: [2, 'Milk', 'Молоко', 'A bowl of milk, little one.', 'Миска молока для малыша.'], fish: [3, 'Fish', 'Рыбка', 'Who would like a fish?', 'Кому рыбку?'], cuddle: [4, 'Cuddle', 'Обнять', 'Come here, you.', 'Иди ко мне.'] };
const MEOW = { belly: ['Now the belly!', 'Теперь пузико!'], gotcha: ['Gotcha!', 'Попались!'], milk: ['All gone. It has a moustache!', 'Всё выпил. И усы от молока!'], oof: ['Oof! Got you.', 'Ух! Поймал тебя.'], sneeze: ['Bless you!', 'Будь здоров!'], dizzy: ['Its own tail. Every time.', 'Опять гонялся за хвостом.'], paw: ['It gives you its paw.', 'Он даёт вам лапку.'], gone: ['Got it! Or not?', 'Поймал! Или нет?'], got: ['Caught it!', 'Поймал!'], wash: ['Very clean now.', 'Чистюля.'], stretch: ['Did you sleep well?', 'Выспался?'] };
const SAID = { strum: ['A little tune I made up.', 'Эту мелодию я сам сочинил.'], tea: ['Careful, it is hot.', 'Осторожно, горячо.'], read: ['Where was I? Ah yes, page seven.', 'На чём я остановился? Ага, страница семь.'], juggle: ['Three at once. Watch!', 'Сразу три. Смотрите!'], sweep: ['Nice and tidy. Now it is cozy.', 'Чисто. Вот теперь уютно.'] };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, body = document.body;
const I = { book: '<path d="M12 6.300C10.300 5 7.700 4.500 4.500 4.700v13.200c3.200-.2 5.800.3 7.500 1.600 1.700-1.300 4.300-1.800 7.500-1.600V4.700C16.300 4.500 13.700 5 12 6.300zM12 6.300v13.200"/>', cozy: '<path d="M4.500 10.500h11.500v4.700a4.800 4.800 0 0 1-4.800 4.800h-1.900a4.800 4.800 0 0 1-4.800-4.800zM16 12h1.600a2.400 2.400 0 0 1 0 4.800h-1.900M8.300 3.500c-1.200 1.300 1.200 2.200 0 3.700M12.300 3.500c-1.200 1.300 1.200 2.200 0 3.700"/>', cat: '<path d="M5.300 10.100V4.600l3.900 2.600a9 9 0 0 1 5.600 0l3.900-2.600v5.500a6.800 6.800 0 0 1 .8 3.200c0 3.600-3.400 6.200-7.500 6.200s-7.500-2.600-7.500-6.200c0-1.200.3-2.300.8-3.200zM9.200 12.400v.8M14.800 12.400v.8M10.700 15.500c.3.700 1.300.7 1.300 0 0 .7 1 .7 1.300 0"/>', feed: '<path d="M12 8c-1.2-1.3-3-1.7-4.6-1C5 8 4.500 11 5.500 14.200c.9 3 2.600 5.300 4.300 5.300 1 0 1.400-.5 2.200-.5s1.200.5 2.200.5c1.700 0 3.400-2.300 4.300-5.300 1-3.200.5-6.200-1.900-7.200-1.600-.7-3.400-.3-4.600 1zM12 8c0-2 .8-3.600 2.800-4.300"/>', ball: '<circle cx="12" cy="12" r="8.5"/><path d="M4 9.500c5 1.500 11 1.500 16 0M5 16.800c4.500-1.300 9.500-1.300 14 0"/>', dress: '<path d="M7 4.500c3 2 7 2 10 0l1 4.500c-4 2.500-8 2.500-12 0zM13.500 10.800l1.500 9M17.500 9.500l2 8.500M15 19.800l4.500-1.800"/>',
  any: '<path d="M3 7h3.200c2 0 3.300 1 4.300 2.600l3 4.800c1 1.600 2.300 2.600 4.300 2.600H21M18 4.200L21 7l-3 2.800M18 14.200l3 2.800-3 2.800M3 17h3.200c1.500 0 2.600-.6 3.500-1.600M14 8.600C14.900 7.600 16 7 17.500 7H21"/>', dance: '<path d="M9 17.500V6l10-2v11.500"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/>',
  loud: '<path d="M4 9.8v4.4h3.2L11.5 18V6L7.2 9.8zM15 9.3a4 4 0 0 1 0 5.4M17.6 6.8a7.5 7.5 0 0 1 0 10.4"/>', mute: '<path d="M4 9.8v4.4h3.2L11.5 18V6L7.2 9.8zM15.5 9.7l4.8 4.8M20.3 9.7l-4.8 4.8"/>' };
const ico = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`, clip = (v, a, b) => Math.max(a, Math.min(b, v)), el = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };

import { fridge, PAPER, hue } from './cooler.js'; import { finds, dayOf, shuffle } from './finds.js'; import { growing } from './grow.js'; import { visitors } from './guests.js'; import { letters } from './letters.js'; import { orchard } from './tree.js';

export async function start(app) {
  const { $, SCN, store, say, esc } = app, cv = $('domo'), hero = document.querySelector('.scene'), read = (k, v) => { try { return JSON.parse(store.get(k)) ?? v; } catch { return v; } }, keep = (k, v) => store.set(k, JSON.stringify(v));
  let d = null, box = null, game = '', last = Date.now(), hush = 0, touched = 0, press = null, wear = '', worn = '', kept = false, wearAt = Date.now() + 15000, care = 'feed', bt = 0, loop = '', snacks = read('nest_snacks', ['cookie', 'cheese', 'berry']), best = +store.get('nest_ball') || 0;
  const visiting = () => body.classList.contains('visiting'), today = () => app.tab === 'today', wide = matchMedia('(min-width:900px)'), where = () => visiting() ? 'play' : today() || wide.matches ? 'home' : 'peek'; // on a computer the view has its own column
  wide.addEventListener?.('change', () => d?.frame(where()));
  const act = (n, o) => { last = Date.now(); if (d && !(F.busy && !/fridge|push/.test(n))) d.do(n, o); };
  /** Nobody needs him right now: the only time he does something of his own accord. */
  const quiet = wx => d && d.visible && !d.act && (wx || !d.sky?.live) && d.mood === 'idle' && !document.hidden && !press && !loop && !F.el && scrollY < 90 && !app.busy() && (visiting() ? !game && !d.kitty?.toy : today());

  // ---------- what he says ----------
  const bub = (t, ms) => {
    const b = $('bub'); clearTimeout(bt); const hi = document.querySelector('.hello'); if (!t || !d) { b.classList.remove('on'); hi.classList.remove('hush'); return; } b.textContent = t;
    const q = d.spot(), a = $('stage').getBoundingClientRect(), h = hero.getBoundingClientRect(), cx = q.x + a.left - h.left, cy = q.y + a.top - h.top, x = cx - q.r * .72, y = cy - q.r * .62, H = d.house, bird = H?.here && (H.on || H.heads) === 'lamp' ? d.onPage(d.perch.x, d.perch.z, d.perch.y).y + a.top - h.top + 6 : 0; /* never in front of the owl on the lamp */
    let left = 0, top = 0; const put = (edge, roof) => { left = Math.max(edge, x - b.offsetWidth); top = Math.max(bird || roof, y - b.offsetHeight); return top + b.offsetHeight > cy - q.r * .56 && left + b.offsetWidth > cx - q.r * .95; };
    b.style.maxWidth = ''; b.classList.remove('under');
    /* never over his face: many words first get all the width beside the buttons, and if that is not enough they go below his chin */
    if (put(12, 10)) { b.style.maxWidth = Math.max(170, visiting() ? 250 : document.querySelector('.top .btns').getBoundingClientRect().left - h.left - 14) + 'px'; if (put(8, 4)) { b.classList.add('under'); top = cy + q.r * .6; } }
    b.style.left = left + 'px'; b.style.top = top + 'px'; b.classList.add('on');
    hi.classList.toggle('hush', !visiting() && top + h.top < hi.querySelector('h1').getBoundingClientRect().bottom + 4); /* on a short screen his words take the greeting's place */ if (ms) bt = setTimeout(() => bub(''), ms); };
  /** A bird on the lamp whose head would stand in the greeting: the greeting makes room until it flies on. */
  let perch = ''; const roost = () => { const H = d?.house, on = H?.here && (H.on || H.heads) || ''; if (on === perch) return; perch = on; const hi = document.querySelector('.hello'), h = hi.querySelector('h1').getBoundingClientRect(), g = H?.g, q = on === 'lamp' && g && d.onPage(d.perch.x, d.perch.z, d.perch.y + g.is.tall * g.is.k), a = $('stage').getBoundingClientRect(); hi.classList.toggle('roost', !!q && q.y + a.top < h.bottom + 2 && q.x + a.left - 40 < h.right); };
  const words = (t, wait) => { if (F.el) return K.talk(t, 2600, wait === false); const w = $('dWords'); if (w) w.textContent = t; if (wait !== false) wait ? setTimeout(() => { if (w?.textContent === t) E.talk(t); }, wait) : E.talk(t); };
  /** His sounds: they arrive a moment after him, and until then nothing is heard. */
  let E = new Proxy({}, { get: () => () => null });

  // ---------- the family's notes: the fridge falls next to him, the view goes close to the door, later he pushes it away ----------
  const F = { get el() { return K.el; }, busy: false, till: 0, want: 0 }, notes = () => (app.S?.notes || []).slice().sort((a, b) => b.ts - a.ts);
  const fresh = () => notes().filter(n => n.ts > app.seen() && !app.isMe(n.by)), paint3d = () => d?.fridge?.notes(notes().map(n => ({ t: n.text, w: n.by || '', c: PAPER[hue(n)] })));
  /** Where the door is on the screen while it is small: the fridge itself, or the line with the notes. */
  const small = () => { const f = today() && !visiting() && d?.fridge?.mode === 'stand' && d.visible && d.fridge.rect(), s = $('stage').getBoundingClientRect(); if (f && f.w > 8) return { x: f.x + s.left, y: f.y + s.top, w: f.w, h: f.h, real: 1 }; const n = $('notes').getBoundingClientRect(); return n.height && n.bottom > 0 && n.top < innerHeight ? { x: n.left, y: n.top, w: n.width, h: n.height } : { x: innerWidth * .3, y: innerHeight * .4, w: innerWidth * .4, h: innerHeight * .4 }; };
  /** The fridge close up (cooler.js): the notes on its door, the food behind it. */
  const K = fridge(app, { d: () => d, say: t => E.talk(t), fx: (n, o) => E.fx(n, o), act: (n, o) => { last = Date.now(); d?.do(n, o); }, small, touch: paint3d, back() { last = Date.now(); F.till = Date.now() + 75000; if (d) { d.frame(where(), true); d.visible = seenStage; if (d.size()) d.draw(); } } });
  /** What he brings home from his walks (finds.js): the bundle beside him, the find of the day, the album. */
  const G = finds(app, { d: () => d, here: () => !!d && d.visible !== false && !F.el && !F.busy && !game && !d.sky?.live && !BUSY.test(d.act?.name || '') && (visiting() || today() && scrollY < 90), bub: (t, ms) => visiting() ? t && words(t, false) : bub(t, ms), act: (n, o) => act(n, o), fx: (n, o) => E.fx(n, o), load: p => app.sounds.on && app.snd.load(p), back() { last = Date.now(); if (d && !d.act && (visiting() || today())) act('love'); }, paint() { shelfed(); if (!d) app.paint(); }, more: () => [O.page(), A.page(), H.page(), C.page()] });
  /** What grows beside him from what the family gets done (grow.js). */
  const H = growing(app, { d: () => d, calm, home: () => visiting() || today(), free: () => quiet() && !F.want && !goal && !d.astray && Date.now() - last > 1500 && Date.now() > hush, under: () => quiet(1) && !F.want && !goal && !d.astray, seen: () => seenStage && !F.el && scrollY < 140, act: (n, o) => act(n, o), bub: (t, ms) => visiting() ? t && words(t, false) : bub(t, ms), album: () => G.album('grown'),
    cheer() { offer = Date.now() + 90000; if (!calm && (visiting() || today())) setTimeout(() => d?.confetti(), 500); } });
  /** The animals that drop in on him (guests.js). */
  const C = visitors(app, { d: () => d, visiting: () => visiting(), words: t => words(t), bub: (t, ms) => bub(t, ms), act: (n, o) => act(n, o), load: p => app.sounds.on && app.snd.load(p), feel: k => app.feel?.(k), room: () => care === 'cat' && room(),
    free: night => d.visible !== false && !d.act && !d.sky?.live && !document.hidden && !press && !loop && !F.el && !F.busy && !F.want && !goal && !d.astray && !d.fridge?.on && scrollY < 90 && !app.busy() && (visiting() ? !game && !d.kitty?.toy : today()) && (d.mood === 'idle' || night && d.mood === 'sleep') && Date.now() - last > 2600 });
  /** The letters he learns and the words he makes of them (letters.js). */
  const A = letters(app, { d: () => d, visiting: () => visiting(), near: () => visiting() || Date.now() - touched < 6500, act: (n, o) => { touched = Date.now(); act(n, o); }, words: (t, w) => words(t, w), bub: (t, ms) => bub(t, ms), voice: (n, o) => E.voice(n, app.ru, o), fx: (n, o) => E.fx(n, o), load: p => app.sounds.on && app.snd.load(p), feel: k => app.feel?.(k), room: () => visiting() && care === 'play' && room(), on: g => visiting() && game === g, over: () => { if (/abc|word/.test(game)) start(''); if (visiting()) room(); }, deed: k => deed(k), edge() { const q = $('vBook')?.getBoundingClientRect(); return q?.width ? q.left - 8 - cv.getBoundingClientRect().left : 0; }, cheer() { if (!d || calm) return; app.snd.load('party'); d.toys().then(B => { box = B; B.show(6); }).catch(() => 0); } });
  /** The family's tangerine tree (tree.js). `tag`: the day and the height, in large letters, as long as the picture is close. */
  const O = orchard(app, { d: () => d, calm, here: () => visiting() || today() && scrollY < 200, free: () => quiet() && !F.want && !goal && !d.astray && !d.act && Date.now() - last > 1200, act: (n, o) => { touched = Date.now(); if (game) { start(''); if (visiting()) room(); } act(n, o); }, words: t => visiting() ? t && words(t) : bub(t, 6500), say: (n, o) => E.say(n, o), fx: (n, o) => E.fx(n, o), note: (n, v, wait) => app.snd.play('ui', 'k', { v: app.hear() ? v : 0, rate: Math.pow(2, n / 12), pan: .3, wait }), load: p => app.sounds.on && app.snd.load(p), feel: k => app.feel?.(k), tag(a, b) { const t = $('dayTx'); t.innerHTML = `<b>${a}</b>${b}`; t.classList.add('on'); }, album: () => G.album('tree'), room: () => { if (visiting()) room(); } });
  const door = (slap, inside) => { bub(''); K.open(slap, inside); }, shut = () => K.shut(), doorIn = slap => K.notes(slap);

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
  // ---------- what he does for himself, once he has been left in peace for a while ----------
  let ownAt = Date.now() + 22000, own = '', peelAt = 0;
  /** The banana peel he meant to tidy away stays where it is until he steps on it, tomorrow if need be. */
  const peel = async () => { if (calm || !(read('nest_peel', 0) > dayOf(Date.now()) - 3)) return; await d.taste('banana'); if (!d.peel?.on) { d.rind().lie(1); peelAt = Date.now() + 6000; } };
  async function leisure() {
    const here = visiting(), idle = () => !calm && !goal && !d.astray && !d.later && !d.fridge?.on && !d.sky?.wet() && !(d.petting > 0) && Date.now() - last > (here ? 9000 : 11000) && quiet(); if (!d || Date.now() < ownAt || !idle()) return;
    if (d.peel?.on === 1 && !d.sky?.on && Date.now() > peelAt) { ownAt = Date.now() + 40000; return void d.do('walk', { x: d.peel.x - .1, z: .34 }); }
    ownAt = Date.now() + 15000; const H = await d.hobbies(); if (!idle()) return; const L = H.fits(d).filter(n => n !== own), near = d.cat?.g.visible && d.sky.sits && !d.kitty?.on && !d.kitty?.toy; own = near && own !== 'pat' && Math.random() < .3 ? 'pat' : L[Math.random() * L.length | 0]; d.do(own); /* the cat beside him gets stroked now and then */ ownAt = Date.now() + (here ? 26000 : 46000) + Math.random() * 20000; }
  /** Snow goes on falling while nobody looks: about three hours from a bare roof to a thick one. */
  const snowed = () => { if (!d || SCN.season !== 'snow') return; const [a = .3, b = .3, t = Date.now()] = read('nest_roof', []), h = Math.max(0, Date.now() - t) / 36e5; d.snow = Math.min(.93, a + h * .3); d.snowR = Math.min(.93, b + h * .3); };
  const roof = () => { if (d && SCN.season === 'snow') keep('nest_roof', [+Math.min(1, d.snow).toFixed(2), +Math.min(1, d.snowR).toFixed(2), Date.now()]); };
  /** His lamp burns brighter with everything done today. */
  const warm = n => { const k = new Date().toDateString(), w = read('nest_warm', {}), v = w.d === k ? w : { d: k, n: 0 }; if (n) { v.n += n; keep('nest_warm', v); } if (d) d.warm = Math.min(1, .3 + v.n * .07); return v.n; };

  // ---------- the time, the season, the weather ----------
  let told = 'clear'; const scene = () => { if (!d) return; if (d.kind !== SCN.season || d.time !== SCN.time) { d.season(SCN.season, SCN.time); snowed(); } if (told !== SCN.sky) report(false); SCN.letters(); };
  /** Today's treats that are still there. */
  const treat = () => { const on = dayOf(Date.now()), t = read('nest_treats', null); if (t && t.on === on) return t.left; const left = t ? treatsOf(on) : NEW.slice(); keep('nest_treats', { on, left }); return left; };
  const report = show => { if (!d) { SCN.ask = { show }; return; } told = SCN.sky; if (show && (F.el || F.busy || visiting() || !today())) show = false; d.forecast(SCN.sky, show && !calm).catch(e => console.warn('No weather today:', e.message)); };

  // ---------- visiting him ----------
  function room() {
    const n = warm(0), T = treat(), c = [...T, ...snacks].reduce((m, f) => (m[f] = (m[f] || 0) + 1, m), {}), K = Object.keys(FOOD), W = Object.keys(WEAR), ru = app.ru ? 1 : 0, pic = (a, id, i, name, more = '', on) => `<button type="button" data-v="${a}" data-id="${id}" ${/wear|game/.test(a) ? `class="worn" aria-pressed="${on}"` : ''}><i style="--n:${i}"></i>${name}${more}</button>`, sh = $('dShelf'), of = care === 'play' && game === 'word' ? 'word' : care, at = sh.dataset.of === of ? sh.scrollLeft : 0, more = care === 'play' ? { abc: A.wins, word: A.words } : {}; sh.dataset.of = of;
    $('lampTx').innerHTML = `<b>${say('Domo’s lamp', 'Фонарь Домо')}</b>${n ? say(`Lit by ${n} thing${n > 1 ? 's' : ''} you did today`, `Сегодня сделано дел: ${n}`) : say('It waits for the first thing you do today', 'Ждёт первого дела за сегодня')}`;
    $('dActs').innerHTML = [['feed', say('Feed', 'Кормить')], ['play', say('Play', 'Играть')], ['dress', say('Dress up', 'Наряды')], ['cozy', say('Cozy', 'Уют')], ...d ? [['cat', say('Friends', 'Друзья')]] : []].map(([k, t]) => `<button type="button" data-v="care" data-id="${k}" aria-pressed="${care === k}">${ico(k === 'play' ? 'ball' : k)}${t}</button>`).join('');
    sh.innerHTML = care === 'feed' ? [...new Set([...T, ...K.filter(f => c[f])])].map(f => pic('feed', f, K.indexOf(f), FOOD[f][ru], c[f] > 1 ? `<em>${c[f]}</em>` : '')).join('') || `<p>${say('All eaten! Three new treats come in the morning. Food you tick off the shopping list lands here too.', 'Всё съедено! Утром придут три новых угощения. Сюда попадает и еда, отмеченная в списке покупок.')}</p>`
      : care === 'dress' ? `<button type="button" data-v="wear" data-id="any">${ico('any')}${say('Surprise me', 'Удиви меня')}</button>` + W.map((w, i) => pic('wear', w, i, WEAR[w][ru], '', w === wear)).join('')
      : care === 'cat' ? C.tiles() + Object.keys(CAT).map(k => pic('cat', k, CAT[k][0], CAT[k][1 + ru]).replace('data-v', `${/wool|light/.test(k) ? `aria-pressed="${d?.kitty?.toy === k}" ` : ''}data-v`)).join('')
      : care === 'play' && game === 'word' ? A.tiles()
      : care === 'play' ? playable().map(g => pic('game', g, Object.keys(GAMES).indexOf(g), GAMES[g][ru], more[g] ? `<em>${more[g]}</em>` : '', g === game).replace('class="worn', 'class="worn game')).join('')
      : (O.ready ? pic('cozy', 'tree', 0, say('Our tree', 'Наше дерево'), O.due ? '<em>1</em>' : O.ripe ? `<em>${O.ripe}</em>` : '').replace('<i ', '<i class="tri" ') : '') + Object.keys(COZY).map(k => pic('cozy', k, COZY[k][0] < 5 ? COZY[k][0] : 5 + Math.max(0, FRUIT.indexOf(SCN.season)), COZY[k][1 + ru])).join('');
    /* more games than there is room for: the last one is cut in half, so that everybody sees there is more */ if (of === 'play') { const W = sh.clientWidth, n = sh.children.length, fit = W / 61 | 0; sh.style.setProperty('--tw', n > fit && W ? W / (fit - .5) + 'px' : '61px'); }
    sh.scrollLeft = at; if (care === 'dress') sh.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  /** The music is his own kalimba; in the festive days it is Jingle Bells. */
  const dance = () => act('dance', app.festive() ? { tune: 'jingle', beat: .52, long: 8.6 } : { tune: 'dance', beat: .4, long: 6.6 });
  /** Snowballs need snow, fireworks a reason. */
  const playable = () => ['abc', ...A.any ? ['word'] : [], ...Object.keys(GAMES).filter(g => !/abc|word/.test(g) && (g !== 'snow' || SCN.season === 'snow') && (g !== 'fire' || !calm && (app.festive() || app.party() || newYear() < 864e5)))];
  /** One game at a time; the same button ends it. Whoever is out for a walk comes back first. */
  const start = g => {
    if (game === 'ball') d?.play(false); else if (/abc|word/.test(game)) { game = ''; A.stop(); } else if (game) box?.end(); game = g; document.body.classList.toggle('sky', /abc|word/.test(g)); if (!g) return; if (!d) return void (g === 'abc' ? A.play() : g === 'word' && A.spell()); if (/^(five|blow|throw|gaze|dance|wave)$/.test(d.act?.name)) d.stop(); // no waiting for the last thing to end
    const go = () => { if (game !== g || !visiting()) return; if (g === 'ball') d.play(true); else if (g === 'abc') A.play(); else if (g === 'word') A.spell(); else d.toys().then(B => { box = B; if (game === g && visiting()) B.start(g); }).catch(e => { console.warn('No game:', e.message); if (game === g) { game = ''; room(); } }); };
    if (d.astray && /snow|ball|abc|word/.test(g)) d.home(true).then(go); else go(); };
  let next = '', turn = 0, taken = 0;
  const V = {
    care(k) { if ((k !== 'play' || game === 'word') && game) start(''); friends(k === 'cat'); care = k; if (k === 'cozy') cosy(); words(k === 'play' && game ? GAMES[game][app.ru ? 3 : 2] : k === 'cat' && C.line() || ASK[k][app.ru ? 1 : 0]); room(); },
    /** The guest's treat, a call, or somebody by name. */
    pal(k) { last = Date.now(); if (k === 'food') C.feed(); else C.call(k === 'call' ? '' : k); },
    async cozy(k) { if (k === 'tree') { last = Date.now(); return O.tap(); } if (k === 'dance') { dance(); return words(COZY.dance[3 + (app.ru ? 1 : 0)], false); } try { last = Date.now(); await Promise.race([Promise.all([d?.hobbies(), app.sounds.on && app.snd.load('hobby')]), new Promise(ok => setTimeout(ok, 2500))]); if (!visiting()) return; act(k); own = k; ownAt = Date.now() + 40000; words(SAID[k][app.ru ? 1 : 0]); } catch (e) { console.warn('No hobby:', e.message); } },
    /** Toys stay out until they are put away; milk, a fish and a cuddle happen once. */
    async cat(k) {
      last = Date.now(); const line = CAT[k][app.ru ? 4 : 3], S = await d.pal(), K = d.kitty; if (!visiting()) return; S.visit(); if (/wool|light/.test(k)) { if (S.wet()) return words(say('Not in the rain. The cat stays dry with me.', 'Не под дождём. Котик сидит со мной под зонтом.')); const on = K.toy !== k; if (on && d.leisure) d.stop(); K.play(on ? k : ''); words(on ? line : say('That was fun!', 'Было весело!')); return room(); }
      K.play(''); if (K.on && !/back|drink/.test(K.name)) K.end(); room(); if (k !== 'milk') { if (d.act?.name !== k) act(k); return words(line); } if (K.name === 'drink' || K.wish) return words(say('It is still drinking.', 'Ещё пьёт.')); await K.pour(); K.wish = 'drink'; words(line); },
    /** A letter of the word he is making. */
    put(i, b) { last = Date.now(); const q = b.getBoundingClientRect(); A.put(+i, b, q.left + q.width / 2 - cv.getBoundingClientRect().left); },
    game(k) { last = Date.now(); if (/abc|word/.test(k) && k !== game) { const t = k === 'abc' ? A.hint() : ''; if (t) { start(''); if (t !== true) words(t); return room(); } start(k); return room(); } if (k === 'five') { if (game === 'ball' || game === 'snow') start(''); five(); return room(); } if (k === game) { start(''); words(say('That was fun!', 'Было весело!')); } else { start(k); words(k === 'ball' && best ? say(`Best so far: ${best}.`, `Рекорд: ${best}.`) : GAMES[k][app.ru ? 3 : 2]); } room(); },
    feed(k) {
      const T = treat(), n = T.indexOf(k), m = snacks.indexOf(k); if (n < 0 && m < 0) return;
      if (d?.act?.name === 'eat') { clearInterval(turn); if (next !== k) words(say('One after the other!', 'Всё по порядку!'), false); next = k; turn = setInterval(() => { if (visiting() && d.act?.name === 'eat') return; clearInterval(turn); const q = next; next = ''; if (q && visiting()) V.feed(q); }, 250); return; } // his mouth is full: this one is next
      if (n >= 0) { T.splice(n, 1); keep('nest_treats', { on: dayOf(Date.now()), left: T }); } else { snacks.splice(m, 1); keep('nest_snacks', snacks); } const b = d && !calm && $('dShelf').querySelector(`[data-id="${k}"]`), r = b && b.getBoundingClientRect(), R = r && cv.getBoundingClientRect(); act('eat', { food: k, ...r ? { from: clip(r.left + r.width / 2 - R.left, R.width * .08, R.width * .92) } : {} }); words(FOOD[k][app.ru ? 3 : 2]);
      if (!r) return room(); /* its picture stays until his hand is there */ clearTimeout(taken); const gone = () => { clearTimeout(taken); d.onFetch = null; b.classList.add('taken'); setTimeout(() => visiting() && room(), 190); }; d.onFetch = x => { E.fx('pop1', { v: .5, rate: 1.25, pan: clip(x / 2, -.8, .8) }); app.feel?.('light'); gone(); }; taken = setTimeout(gone, 1600); },
    wear(k) { if (!d) return; if (k === 'any') { const L = Object.keys(WEAR).filter(w => w && w !== wear); k = L[Math.random() * L.length | 0]; } const line = WEAR[k][app.ru ? 3 : 2]; if (k === wear) return words(line); wear = k; kept = !!k; worn = k || worn; wearAt = Date.now() + 80000; if (calm) d.sewn(k).then(() => { if (wear === k) d.put(k); }); else act('change', { to: k, sure: 1, quick: 1 }); words(calm ? line : say('One moment!', 'Минутку!')); room(); } };
  /** What a word makes him do as soon as he can say it. */
  const deed = async k => {
    const [n, o] = k.split(':'), go = () => visiting() && !game && !F.el; if (!d || !go()) return; last = Date.now();
    try {
      if (n === 'eat') { await d.taste(o); if (go()) act('eat', { food: o }); }
      else if (n === 'cozy') { if (o === 'dance') return dance(); await Promise.race([Promise.all([d.hobbies(), app.sounds.on && app.snd.load('hobby')]), new Promise(ok => setTimeout(ok, 2500))]); if (go()) act(own = o); }
      else if (n === 'cat') { const S = await d.pal(); if (!go()) return; S.visit(); if (o !== 'milk') return act(o); V.care('cat'); V.cat(o); }
      else if (n === 'pal') { if (C.here()) act('love'); else C.call(o, true); } else if (n === 'wear') { if (o === wear) return dance(); V.wear(o); } else if (n === 'game') V.game(o); else if (n === 'snow') SCN.season === 'snow' ? V.game(n) : act('warm');
      else if (n === 'fire') { act('love'); if (calm) return; app.snd.load('party'); box = await d.toys(); if (go()) box.show(4); } else if (n === 'nap') { d.sleep(); setTimeout(() => d.mood === 'sleep' && d.wake(), 5600); } else act(n);
    } catch (e) { console.warn('Not now:', e.message); } };
  /** He holds up his hand and waits. `once`: only a quick one, because something is done. */
  const five = once => d && d.toys().then(B => { box = B; if (once ? d.act && !/tick|pay|dance|love/.test(d.act.name) : F.busy) return; act('five', { once, win: 1.7 - Math.min(.8, (read('nest_fives', 0) % 6) * .16) }); bub(once ? say('High five!', 'Дай пять!') : '', 5200); if (!once) words(GAMES.five[app.ru ? 3 : 2]); }).catch(e => console.warn('No hand:', e.message));
  const mute = () => { const b = $('vMute'), on = app.sounds.on; b.innerHTML = ico(on ? 'loud' : 'mute'); b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', say('Domo’s sounds', 'Звуки Домо')); };
  /** The way to the album; a dot says that something waits. */
  const shelfed = () => { const b = $('vBook'); if (!b) return; b.innerHTML = ico('book') + (G.due ? '<em></em>' : ''); b.setAttribute('aria-label', say('Domo’s album', 'Альбом Домо') + (G.due ? say(', something new', ', есть новая') : '')); };
  /** One thing he can do that nobody has tried yet, said when a visit has been quiet for a while. */
  let taught = 0; const teach = () => { clearTimeout(taught); taught = setTimeout(() => { if (!visiting() || game || F.el || d?.act || Date.now() - last < 6500) return; const L = [['lift', say('Take me by the roof and lift me up!', 'Возьмите меня за крышу и поднимите!')], ['five', say('Under Play there is a high five waiting.', 'В разделе «Играть» ждёт «Дай пять».')], ...d?.sky?.sits ? [['cat', say('Stroke the cat for a while. It has a surprise.', 'Погладьте котика подольше. Будет сюрприз.')]] : [], ['walk', say('Tap the ground and I will walk there.', 'Коснитесь земли, и я туда пойду.')]].filter(([k]) => !read('nest_did', {})[k]); if (L.length) words(L[0][1]); }, 9000); };
  const did = k => { const m = read('nest_did', {}); if (!m[k]) { m[k] = 1; keep('nest_did', m); } };
  /** The cat's own page on the shelf: it comes over, and there is more ground to play on. */
  const friends = on => { if (!d) return; if (!on) return d.kitty?.stage(0); d.pal().then(S => { if (care !== 'cat' || !visiting()) return; S.visit(); d.kitty.stage(1); }).catch(e => console.warn('No cat:', e.message)); };
  const cosy = () => { app.snd.load('hobby'); d?.hobbies().catch(() => 0); };
  function visit(on, show) {
    if (on === visiting()) return on && show ? V.care(show) : 0; if (on && !$('dWords')) {
      const c = el('section', 'care', '<div><p class="dsay" id="dWords" aria-live="polite"></p><div class="shelf" id="dShelf"></div><div class="vacts" id="dActs"></div></div>'), l = el('div', 'lampTx'), b = el('button', 'glassy vback'), q = el('button', 'glassy vback vmute'), k = el('button', 'glassy vback vbook'); c.setAttribute('aria-label', 'Domo'); l.id = 'lampTx'; b.type = 'button'; b.id = 'vBack'; b.onclick = () => visit(false); q.type = 'button'; q.id = 'vMute'; q.onclick = () => { app.sounds.set(!app.sounds.on); mute(); if (app.sounds.on) { app.unlock(); E.ready(); act('giggle'); } }; k.type = 'button'; k.id = 'vBook'; k.onclick = () => { app.sound('light'); G.album(); }; body.append(l, b, q, k, c); c.addEventListener('click', e => { const q = e.target.closest('[data-v]'); if (q) V[q.dataset.v](q.dataset.id, q); }); }
    if (on) { if (F.busy) { clearTimeout(F.guard); F.busy = false; if (fresh().length) F.want = 1; if (d?.act?.name === 'fridge') d.stop(); } /* a note on its way waits until the visit is over */ if (d?.fridge?.on) d.fridge.set(false); scrollTo(0, 0); } body.classList.toggle('visiting', on); SCN.remeasure(); bub('');
    if (on) { mute(); shelfed(); $('vBack').textContent = say('Done', 'Готово'); care = show || 'feed'; if (show === 'cozy') cosy(); friends(show === 'cat'); words(show ? show === 'cat' && C.line() || ASK[show][app.ru ? 1 : 0] : say('Hi! Stroke my head, or give me a treat.', 'Привет! Погладьте меня или угостите чем-нибудь.'), 800); app.unlock(); E.ready(); room(); d?.frame('play'); act('wave'); d?.toys().then(B => { box = B; }).catch(() => 0); teach(); $('vBack').focus({ preventScroll: true }); setTimeout(async () => { for (const f of new Set([...treat(), ...snacks])) { if (!visiting()) return; await d?.taste(f); } }, 900); }
    else { start(''); d?.play(false); d?.kitty?.stage(0); d?.frame(where()); $('visitBtn').focus({ preventScroll: true }); } app.nav();
  }

  /** Snow on the glass of the screen: it sticks, slides and melts. */
  const splat = q => { const r = cv.getBoundingClientRect(), i = el('i', 'splat'), w = Math.min(r.width, r.height, 620) * (.82 + Math.random() * .2); i.style.cssText = `left:${clip(q.x, r.width * .3, r.width * .7) + r.left}px;top:${clip(q.y, r.height * .28, r.height * .66) + r.top}px;width:${w}px;height:${w}px;--n:${Math.random() * 3 | 0};--r:${Math.random() * 40 - 20 | 0}deg`; body.append(i); setTimeout(() => i.remove(), 3300); };
  /** How long until the next year, in milliseconds. */
  const newYear = () => +new Date(new Date().getFullYear() + 1, 0, 1) - Date.now();
  let counting = 0;
  /** The last minute of the year. He counts on his glass; the sky answers. Somebody who is typing is left in peace. */
  const midnight = () => {
    const left = newYear(); if (left > 70000 || counting || !app.fx()) return; counting = 1; d.toys().then(B => { box = B; }).catch(() => 0); app.snd.load('party'); app.snd.load('ui'); if (today() && !visiting() && !F.el) bub(say('One minute to go!', 'Осталась минута!'), 5000);
    const at = Date.now() + left; setTimeout(async () => { if (document.hidden || app.busy() || calm) return; if (F.el) { K.shut(); K.shut(); } if (game) { start(''); if (visiting()) room(); } if (d.astray) d.home(true); const B = await d.toys(); box = B; d.wake(); d.do('count', { at, year: new Date(at).getFullYear() }); }, Math.max(0, left - 10350)); setTimeout(() => { counting = 0; touched = last = Date.now(); }, left + 30000); };

  // ---------- touching him ----------
  const spotOf = e => { const r = cv.getBoundingClientRect(); return { r, h: d.hit(e.clientX - r.left, e.clientY - r.top) }; }, tell = (type, e) => $('av').dispatchEvent(new PointerEvent(type, { clientX: e.clientX, clientY: e.clientY, button: 0, pointerId: e.pointerId, bubbles: false }));
  const BUSY = /^(wx|change|fridge|push|slide|count)$/, liftable = () => box && visiting() && !F.el && !/abc|word/.test(game) && !/ball|snow/.test(d.mood) && !BUSY.test(d.act?.name || '');
  const lift3d = e => { const r = cv.getBoundingClientRect(); if (!press || !liftable() || !box.grab(e.clientX - r.left, e.clientY - r.top)) return false; press.up = 1; d.petting = 0; app.feel?.(10); did('lift'); return true; };
  cv.addEventListener('pointerdown', e => { if (!d) return; const { r, h } = spotOf(e), px = e.clientX - r.left, py = e.clientY - r.top;
    { const K = d.kitty; if (visiting() && !F.el && K?.toy && (K.toy === 'light' || K.wool.hit(px, py) || !h.on)) { last = Date.now(); press = { x: e.clientX, y: e.clientY, far: 0, h: {}, t: 0, toy: K, mine: 1 }; return K.touch('down', px, py); } } // the firefly and the wool follow the finger
    if (box) { const P = box.palm(); if (P && (Math.hypot(P.x - px, P.y - py) < Math.max(46, P.k * .42) || visiting() && /head|body/.test(h.on || ''))) { last = Date.now(); box.slap(); press = null; return; } if (visiting() && !F.el && game === 'abc' && d.abc?.tap(px, py)) { last = Date.now(); press = null; return; } if (visiting() && !F.el && (game === 'snow' || game === 'bubbles' || game === 'fire' && !h.on) && box.tap(px, py)) { last = Date.now(); press = game === 'bubbles' ? { x: e.clientX, y: e.clientY, far: 99, h: {}, t: 0, pops: 1, mine: 1 } : null; return; } }
    press = { x: e.clientX, y: e.clientY, far: 0, h, t: e.timeStamp, mine: /head|body|cat|find|guest|letter/.test(h.on || '') }; if (visiting() && /head|body/.test(h.on || '')) press.wait = setTimeout(() => { if (press && press.far < 10 && !press.pet) lift3d(e); }, 460); /* held for a moment: he comes along */ if (h.on === 'fridge') press.wait = setTimeout(() => { if (press && press.far < 12) { press = null; app.feel?.(12); door(false, true); } }, 430); /* a long touch opens it at once */ if (d.mood === 'ball') { d.bv.y = Math.max(d.bv.y, 3.6); d.bv.x += (e.clientX - r.left < r.width / 2 ? .5 : -.5); } else if (!visiting() && !F.el && /head|body/.test(h.on || '')) { press.told = 1; tell('pointerdown', e); } });
  cv.addEventListener('pointermove', e => { if (!d) return; const { r, h } = spotOf(e); if (press?.toy) { last = Date.now(); return press.toy.touch('move', e.clientX - r.left, e.clientY - r.top); } if (press?.up) return box.carry(e.clientX - r.left, e.clientY - r.top); if (press?.pops) return void (game === 'bubbles' && box.tap(e.clientX - r.left, e.clientY - r.top)); if (press && (press.wiped || /head|body/.test(h.on || '')) && (d.wipe(e.clientX - r.left, e.clientY - r.top, press.wiped) || press.wiped)) { press.wiped = 1; press.far += 20; clearTimeout(press.wait); if (d.film.fog > .4 && Date.now() - (press.sq || 0) > 170) { press.sq = Date.now(); app.feel?.('light'); E.fx('rub', { v: .55, rate: .92 + Math.random() * .2 }); } return; } /* his glass is steamed up: the finger wipes it, and until it lets go it does nothing else */
    if (press) { if (press.told) tell('pointermove', e); press.far += Math.abs(e.movementX || 0) + Math.abs(e.movementY || 0) || 3; { const up = press.y - e.clientY, side = Math.abs(e.clientX - press.x); if (up > 8 && up > side * 1.4 && !press.pet && /head|body/.test(press.h.on || '') && liftable()) { if (up > 32) { clearTimeout(press.wait); lift3d(e); } return; } } /* straight up: he is lifted; to and fro: he is stroked */ if (press.far > 14 && press.h.on === 'cat') { last = Date.now(); const on = d.kitty?.rub(e.clientX - r.left); if (Date.now() - (press.purr || 0) > 900) { if (!press.purr) words(say('Purr, purr.', 'Мур-мур.'), false); press.purr = Date.now(); app.feel?.('purr'); if (!on) d.sky?.purr(); } } else if (press.far > 14 && press.h.on === 'guest') { last = Date.now(); if (C.rub(e.clientX - r.left) && Date.now() - (press.purr || 0) > 900) { press.purr = Date.now(); app.feel?.('purr'); } } else if (press.far > 14 && press.mine && /head|body/.test(h.on || '')) { d.petting = .7; d.tickle = h.on === 'body' ? d.t + .5 : 0; d.petX = clip(h.x, -1, 1); if (!press.pet) { press.pet = 1; if (d.leisure) d.stop(); words(d.tickle ? say('Hee hee, that tickles!', 'Хи-хи, щекотно!') : say('He likes that.', 'Ему нравится.'), false); } if (press.far > 420 && !press.love) { press.love = 1; d.petting = 0; act('love'); } return; } } if (e.pointerType === 'mouse') { const c = h.on ? 'pointer' : ''; if (cv.style.cursor !== c) cv.style.cursor = c; } if (e.pointerType === 'mouse' || press) d.look = { x: clip(h.x / 2, -1, 1), y: clip(h.y / 2, -1, 1) }; });
  /** He walks to where the finger pointed; busy with something, he goes there as soon as he is done. */
  let heard = 0, goal = null; const still = () => calm || /snow|abc|word/.test(game) || where() === 'peek' || F.busy || F.el || loop || d.mood !== 'idle';
  const stroll = e => {
    if (still()) return; const r = cv.getBoundingClientRect(), to = d.aimAt(e.clientX - r.left, e.clientY - r.top); if (!to) return;
    const q = d.onPage(to.x, to.z), h = hero.getBoundingClientRect(), i = el('i', 'ping'); i.style.cssText = `left:${q.x + r.left - h.left}px;top:${q.y + r.top - h.top}px`; hero.append(i); setTimeout(() => i.remove(), 900);
    goal = { to, t: d.t }; setOff(); };
  const setOff = () => { if (!goal || d.later || /^(wx|change|fridge|push|slide|eat|cook)$/.test(d.act?.name || '')) return; const { to, t } = goal; goal = null; if (d.t - t > 15 || still()) return; did('walk'); to.back = d.sky?.wet() ? 1 : 0; act('walk', to); };
  const lift = e => { const p = press; press = null; if (p) clearTimeout(p.wait); if (!d || p?.pops) return; if (p?.toy) { const r = cv.getBoundingClientRect(); return p.toy.touch('up', e.clientX - r.left, e.clientY - r.top); } if (p?.up) { last = Date.now(); return box.let(); } if (p?.told) tell(e.type, e); if (p && e.type === 'pointerup' && p.far < 12 && d.mood !== 'ball' && e.timeStamp - p.t < (p.wait ? 600 : 1500)) { /* measured by the finger, not by when a busy phone gets round to it */ const on = p.h.on; if (on === 'fridge') door(); else if (on === 'find') { app.sound('light'); G.tap(); } else if (on === 'letter') A.tap(); else if (on === 'tree') O.tap(); else if (on === 'grow') { E.fx(SCN.season === 'snow' ? 'snow1|snow3' : 'grass1|grass3', { v: .6, pan: -.35 }); E.say('giggle1|mhm|ooh', { v: .7, over: false }); H.tap(); } else if (on === 'lamp') act('lamp'); else if (on === 'guest') C.tap(); else if (on === 'cat') { const r = cv.getBoundingClientRect(), did = d.kitty?.tap(d.kitty.nose(e.clientX - r.left, e.clientY - r.top)); app.feel?.('light'); if (!did) { d.sky.purr(); words(say('Purr, purr.', 'Мур-мур.'), false); } else if (MEOW[did]) words(MEOW[did][app.ru ? 1 : 0], false); } else if (/head|body/.test(on || '') && !visiting() && !F.el) app.talk(); else if (on && d.snow > .3) { act('shake'); words(say('Snow everywhere.', 'Снег повсюду.'), 1100); } else if (on) act('giggle'); else stroll(e); } d.look = null; };
  // stroking him must not move the page: a finger that starts on him or on the cat is his; beside him the page scrolls as always
  cv.addEventListener('touchmove', e => { if (press?.mine && e.cancelable) { e.preventDefault(); e.stopPropagation(); } }, { passive: false });
  cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift); cv.addEventListener('pointerleave', () => { if (d && !press) d.look = null; });
  addEventListener('pointerdown', () => { last = touched = Date.now(); d?.wake(); if (d && !heard) { heard = 1; E.ready(); } }, { passive: true }); addEventListener('keydown', e => { touched = Date.now(); if (e.key === 'Escape' && !e.defaultPrevented && !app.busy()) { if (F.el) K.shut(); else if (visiting()) visit(false); } });

  // ---------- what the page can ask for ----------
  let seenStage = true; const go = SCN.go = {
    scene, report, visit, shut, act(n, o) { if (/^(pay|dance)$/.test(n)) offer = Date.now() + 90000; act(n, o); }, /* the list is empty, or a bill is paid: worth a high five */ get open() { return F.el ? 'door' : visiting() ? 'visit' : ''; }, door: inside => door(false, inside === true), food: () => K.stock(), finds: at => G.album(at), unwrap: () => G.tap(), get found() { return { n: G.count(), all: G.all, due: G.due }; },
    /** Words in the bubble beside him. */ says: (t, ms) => bub(t, ms), /** What a word makes him do. */ deed,
    page() { bub(''); if (d?.shot) d.stop(); d?.frame(where()); if (where() === 'peek') d?.home(true); }, spot: () => { if (!d) return null; const q = d.spot(), a = $('stage').getBoundingClientRect(); return { x: q.x + a.left, y: q.y + a.top, r: q.r }; },
    /** While he listens or thinks he keeps doing it until the answer is there. */
    hold(n) { loop = n || ''; if (!n) return; clearInterval(hold); const turn = () => { if (!loop || !d) return clearInterval(hold); if (!d.act) d.do(loop); }; act(loop); hold = setInterval(turn, 300); },
    done(n) { loop = ''; touched = Date.now(); clearInterval(hold); if (d?.act && /think|listen/.test(d.act.name)) d.stop(); if (n) act(n); },
    bought(name) { const f = [...NEW, ...Object.keys(FOOD)].find(k => FOOD[k][4].test(name)); if (f && snacks.length < 12) { snacks.unshift(f); keep('nest_snacks', snacks); } warm(1); setTimeout(H.look, 60); if (visiting()) room(); }, warm,
    /** Done, and worth a piece of what grows beside him: a bill, a debt, a reminder. */
    helped(id) { warm(1); H.helped(id); if (visiting()) room(); },
    /** Something to celebrate: a birthday, New Year, or simply a tap on the party. */
    cheer(why) { touched = Date.now(); const n = why === 'ny' ? 'love' : 'party'; if (d?.act?.name !== 'unwrap') act(n); if (!d || calm || !today() || !seenStage) return false; app.snd.load('party'); d.toys().then(B => { box = B; B.show(why === 'ny' ? 8 : why ? 5 : 3); }).catch(() => 0); return true; }, get game() { return game; },
    note(mine) { if (mine) { touched = Date.now(); if (today() && !visiting()) deliver(true); } else if (fresh().length) F.want = 1; else if (F.el || d?.fridge?.on) { paint3d(); doorIn(); } } };
  let hold = 0, offer = 0; if (fresh().length) F.want = 1;

  // ---------- he wakes up ----------
  try {
    const { Domo } = await import('./domo.js');
    const me = await Domo.make(cv, { calm, known: read('nest_sharp', null) }, x => { x.season(SCN.season, SCN.time); x.frame(where(), true); });
    d = SCN.d = me; d.onShot = on => { body.classList.toggle('close', on); if (!on) $('dayTx').classList.remove('on'); }; d.onSharp = v => keep('nest_sharp', v); warm(0); d.warmNow = d.warm; scene(); d.frame(where(), true); d.off = store.get('nest_lamp') === 'off'; snowed();
    if (app.birthday() && !calm) { wear = worn = 'party'; await d.sewn('party'); d.put('party'); }
    d.onScore = n => { if (n > best) store.set('nest_ball', String(best = n)); words(say(`${n} in a row. Best so far: ${best}.`, `Подряд: ${n}. Рекорд: ${best}.`), false); E.score(n); if (n % 5 === 0) app.feel?.(8); }; d.onDrop = n => { E.drop(n); words(n ? say(`Dropped after ${n}. Domo is throwing again.`, `Мяч упал после ${n}. Домо бросает ещё раз.`) : say('Tap the ball to help Domo keep it up.', 'Касайтесь мяча и помогайте Домо.'), false); };
    d.onDuel = (ev, me, his, q) => {
      const score = say(`You ${me}, Domo ${his}.`, `Вы ${me}, Домо ${his}.`), S = { throw: () => E.fx('throw', { v: .55, rate: 1.1 }), make: () => E.fx('snowball', { v: .7 }), his: () => { E.fx('throw', { v: .8 }); E.say('hup|wee', { v: .8, over: false }); }, hit: () => { E.fx('splat', { v: .9 }); E.say('oof|brr|whoa|giggle1|laugh'); words(score, false); }, miss: () => { E.say('nuhuh|giggle1|giggle3', { over: false }); words(say('Missed me!', 'Мимо!'), false); }, block: () => { E.fx('splat', { v: .7, rate: 1.2 }); E.say('wow|ooh'); words(say(`Right out of the air! ${score}`, `Прямо в воздухе! ${score}`), false); },
        splat: () => { E.fx('splat', { v: 1 }); E.fx('flump', { v: .5, wait: .05 }); E.say('giggle1|giggle2|laugh', { wait: .15 }); splat(q); app.feel?.(26); words(score, false); }, cat: () => { E.fx('splat', { v: .6 }); E.fx('meow2', { v: 1 }); words(say('Hey, the cat is not playing!', 'Эй, кот не играет!'), false); }, lamp: () => { E.fx('splat', { v: .5 }); E.fx('bell', { v: .35, rate: 1.5 }); },
        won: () => { E.say('yay|laugh'); words(say(`You win, ${me} to ${his}!`, `Вы победили, ${me}:${his}!`), false); }, lost: () => { E.say('tada|yay'); words(say(`Domo wins, ${his} to ${me}. Again?`, `Победил Домо, ${his}:${me}. Ещё раз?`), false); }, again: () => words(say('New round. Your throw!', 'Новый раунд. Ваш бросок!')) }; S[ev]?.(); last = Date.now(); };
    /** A bubble bursts: the next note of a song. */
    d.onPop = (n, r, x) => { const T = TUNES[app.party() ? 'party' : app.festive() ? 'festive' : d.night ? 'night' : 'day'], i = (n - 1) % T.length; E.fx('pop1|pop2', { v: .45, rate: 1.35 - r }); app.snd.play('ui', 'k', { v: app.sounds.on ? .3 : 0, rate: Math.pow(2, T[i] / 12) }); if (i === T.length - 1) { act('love'); words(say('That was the whole song!', 'Вот и вся песенка!')); } else if (n % 10 === 0) words(say(`${n} bubbles popped.`, `Лопнуло пузырей: ${n}.`), false); };
    d.onCatch = n => { if (n === 99) { E.fx('pat1', { v: .6 }); E.say('tada|yay', { v: .85 }); } else E.fx('pat1|pat2', { v: .28, rate: 1.25 + Math.random() * .3 }); }; d.onPlop = out => { E.fx(out ? 'pop2' : 'pop1', { v: out ? .8 : .5, rate: out ? .8 : .62 }); E.say(out ? 'wow|whoa' : 'uhoh|ooh', { wait: .12 }); }; d.onStroke = () => E.fx('brush', { v: .26, rate: 1.3 + Math.random() * .25, long: .42 });
    d.onStir = () => E.fx('cloth', { v: .5, rate: 1.1, pan: -.35 }); d.onFind = k => { if (k === 'open') G.opened(); else E.fx(SCN.season === 'snow' ? 'snow2' : 'grass2', { v: .5, pan: -.35 }); };
    d.onTend = n => { H.landed(n); last = Date.now(); }; d.onGrow = n => { const T = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21, 24]; app.snd.play('ui', 'k', { v: app.hear() ? .3 : 0, rate: Math.pow(2, (T[(n - 1) % 14] - 5) / 12), pan: -.3 }); };
    d.onBlow = () => E.fx('gust', { v: .12, rate: 1.9, long: .5 });
    d.onFive = k => { if (k === 'ask') words(say('Down low!', 'А теперь снизу!')); else if (k === 'slow') { E.say('giggle1|giggle2|giggle3|laugh'); words(say('Too slow!', 'Не успели!'), false); } else { E.fx('clap', { v: 1 }); app.feel?.(18); bub(''); const n = read('nest_fives', 0) + 1; keep('nest_fives', n); did('five'); E.say(k === 'low' ? 'yay|laugh|wow' : 'yay|wee|ooh', { wait: .08 }); if (visiting()) words(k === 'low' ? say(`Quick! That was high five number ${n}.`, `Вот это скорость! Это уже «пять» номер ${n}.`) : say('Yes!', 'Есть!'), false); } };
    d.onLand = hard => { E.fx(SCN.season === 'snow' ? 'flump' : 'land', { v: Math.min(1, .35 + hard * .09) }); if (hard > 3) E.fx('land', { v: .5 }); E.say(hard > 5.2 ? 'oof|uhoh' : hard > 1.2 ? 'ooh|hup' : 'mhm'); if (hard > 3) app.feel?.(Math.min(40, hard * 5)); };
    d.onPeel = on => { keep('nest_peel', on ? dayOf(Date.now()) : 0); if (on) { peelAt = Date.now() + 14000; ownAt = Math.min(Math.max(ownAt, peelAt), Date.now() + 24000); } }; d.onThud = () => { app.feel?.('heavy'); if (visiting()) words(say('Ouch. That was my bottom.', 'Ай. Это была моя попа.'), 700); };
    d.onDone = (n, hard) => { if (n === 'lift') { E.say(hard > 5.2 ? 'laugh|yay|giggle2' : 'giggle1|giggle3'); words(hard > 5.2 ? say('Again, again!', 'Ещё, ещё!') : say('Hee hee. Higher!', 'Хи-хи. Выше!'), false); } };
    /** What the cat is up to: heard, felt when a finger is on it, and now and then Domo says something about it. */
    d.onTele = (out, k) => E.tele(out, k); let mews = 0; d.onCat = (what, x, v) => { E.cat(what, x, v); if (what === 'gotcha') app.feel?.('medium'); if (what === 'belly') did('cat'); if (what === 'tired') return visiting() && room(); if (!visiting() || !MEOW[what] || /paw|wash|stretch/.test(what) || /got$|gone/.test(what) && (Date.now() < mews || d.act)) return; mews = Date.now() + 9000; if (!/abc|word/.test(game)) words(MEOW[what][app.ru ? 1 : 0], false); };
    d.onGuest = (what, kind, x, v) => { E.guest(what, kind, x, v); C.heard(what, kind); roost(); }; d.wild = () => C.wild();
    d.onRocket = pan => E.fx('throw', { v: .3, rate: .62, pan });
    d.onBurst = (x, y, color) => { if (app.sounds.on) app.snd.play('party', Math.random() < .5 ? 'boom1' : 'boom2', { v: .3 + Math.random() * .16, rate: .88 + Math.random() * .26, pan: clip(x / cv.clientWidth * 1.6 - .8, -.8, .8), wait: .09 }); if (SCN.time !== 'night' && SCN.time !== 'evening') return; const r = cv.getBoundingClientRect(), i = el('i', 'burst'); i.style.cssText = `left:${x + r.left}px;top:${y + r.top}px;--c:${color}`; $('sky').append(i); setTimeout(() => i.remove(), 1100); };
    d.onCount = n => { if (n) { app.snd.play('ui', 'k', { v: .4, rate: Math.pow(2, (12 - n) / 12) }); if (n < 4) E.say(['', 'b1', 'b3', 'b5'][n], { v: 1 }); } else { E.say('yay|wow'); app.snd.play('party', 'jingle', { v: .4, wait: 1.2 }); app.newYear?.(); if (visiting()) words(say('Happy New Year!', 'С Новым годом!')); else bub(say('Happy New Year!', 'С Новым годом!'), 6500); } };
    d.onFlash = () => { E.flash(); const i = document.querySelector('#sky i'); i.classList.remove('on'); void i.offsetWidth; if (!calm) i.classList.add('on'); }; d.onStar = () => { const u = document.querySelector('#sky u'); u.classList.remove('on'); void u.offsetWidth; u.classList.add('on'); };
    d.onLetter = (what, ch, x, i) => A.heard(what, ch, x, i); d.onTree = (what, x) => { if (/^(sown|grow|joy)$/.test(what)) hush = Date.now() + 9000; O.heard(what, x); };
    d.onLamp = on => { store.set('nest_lamp', on ? null : 'off'); E.lamp(on); if (visiting()) words(on ? say('Let there be light.', 'Да будет свет.') : say('Shh, the lamp is asleep.', 'Тсс, фонарь спит.'), 1300); };
    d.onSay = (k, to) => {
      if (k === 'tada' && visiting() && care === 'dress') words(WEAR[to][app.ru ? 3 : 2], 950); const S = { ...SAYS, note: F.mine ? ['On the fridge!', 'На холодильник!', 1500] : ['A note for you!', 'Записка для вас!', 1500], tada: to ? ['Ta-da!', 'Та-дам!', 2300] : ['Just me again!', 'Снова просто я!', 2300] }[k], t = S ? S[app.ru ? 1 : 0] : '';
      if (F.el) return t ? K.talk(t, S[2] || 2600, true) : 0; bub(t, S?.[2] || 0); };
    d.onFridge = k => { if (k === 'thud') { E.thud(); app.feel?.(18); } else if (k === 'look' && F.busy) { F.busy = false; clearTimeout(F.guard); F.till = Date.now() + 75000; if (today() && !visiting() && !app.busy() && scrollY < 200) door(F.mine); } };
    import('./domo-sound.js').then(m => { E = m.ears(d, app.snd, { on: () => app.hear(), visit: () => visiting() || !!F.el, near: () => visiting() || !!F.el || d.visible !== false && Date.now() - touched < 6500, waiting: () => app.waiting(), late: () => { const h = new Date().getHours(); return h > 21 || h < 8; } }); if (visiting() || heard) E.ready(); else if (app.sounds.on && !navigator.connection?.saveData) setTimeout(() => E.ready(), 3000); }).catch(e => console.warn('Domo makes no sounds:', e.message));
    d.run(); setTimeout(() => K.warm(false), 2500); setTimeout(() => G.lay().catch(e => console.warn('No finds today:', e.message)), 1600); setTimeout(() => peel().catch(() => 0), 4200); new IntersectionObserver(e => { seenStage = e[0].isIntersecting; if (!F.el) d.visible = seenStage; }).observe($('stage')); document.addEventListener('visibilitychange', () => document.hidden ? roof() : snowed()); addEventListener('pagehide', roof);
    requestAnimationFrame(() => requestAnimationFrame(() => { body.classList.add('live'); if (today() && !d.act) act('wave'); if (SCN.ask) { const s = SCN.ask; SCN.ask = null; setTimeout(() => report(s.show && today()), 1700); } else if (SCN.sky !== 'clear') report(false); }));
    setInterval(() => {
      if (document.hidden) return; SCN.paint(); midnight(); G.turn(); C.stay(); A.turn(); O.look();
      if (goal) setOff();
      else if (offer > Date.now() && !visiting() && quiet() && !d.astray && Date.now() - last > 1200) { offer = 0; five(true); }
      else if (F.want && today() && !visiting() && quiet() && Date.now() - last > 1500) deliver(false);
      else if (!F.want && !d.astray && quiet() && Date.now() - last > 2600 && !d.fridge?.on && G.tell()) last = Date.now();
      else if (!F.want && !d.astray && quiet() && Date.now() - last > 5200 && !d.fridge?.on && !(d.house?.here) && (O.tell() || A.tell())) last = Date.now();
      else if (H.look(), d.act?.name === 'tend') last = Date.now();
      else if (d.fridge?.mode === 'stand' && !F.el && !F.busy && Date.now() > F.till) { if (today() && !visiting()) { if (quiet() && Date.now() - last > 4000) d.do('push'); } else d.fridge.set(false); }
      else if (C.look()) { ownAt = Math.max(ownAt, Date.now() + 16000); wearAt = Math.max(wearAt, Date.now() + 20000); }
      else { change(); leisure(); }
      if (d.astray && !d.act && !press && Date.now() - last > 24000) d.home();
      if (SCN.time === 'night' && !d.sky?.live && Date.now() - last > (visiting() ? 75000 : 40000) && d.mood === 'idle' && !d.act && !d.fridge?.on) d.sleep();
    }, 1500);
  } catch (e) { console.warn('Domo is shown as a picture:', e.message); body.classList.add('still'); G.lay().catch(() => 0); H.look(); setInterval(() => { if (!document.hidden) H.look(); }, 4000); if (fresh().length && today()) setTimeout(() => { if (!app.busy() && scrollY < 90) deliver(false); }, 1800); }
  return go;
}
