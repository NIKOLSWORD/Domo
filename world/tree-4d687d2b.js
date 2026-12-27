// The family's tangerine tree: what happens on which day, what he says about it, and what is kept. It is looked after once a day (a day begins at five); a day
// that was missed never harms it, it simply waits. Counted on this phone (nest_tree). The tree itself, and the way he looks after it: domo-tree.js
import { dayOf } from './finds-4d687d2b.js';

/** The days that have something of their own. */
const T = `0|There. Now it sleeps, and tomorrow we look.|Вот так. Теперь она поспит, а завтра посмотрим.
1|Look, it came out! Good morning, little one.|Смотрите, проклюнулся росток! С добрым утром!
2|It has a real leaf now. I counted twice.|У него настоящий листик. Я пересчитал два раза.
3|I told it a joke. It grew a little.|Я рассказал ему шутку. Он подрос.
4|It is taller than my foot.|Он уже выше моей ступни.
5|The cat asked if it can sit on it. Not yet.|Кот спросил, можно ли на него сесть. Пока нет.
6|It leans toward the light. Smart tree.|Он тянется к свету. Умное деревце.
7|One week! It needs a name.|Неделя! Ему нужно имя.
8|I think it likes my singing.|Кажется, ему нравится, как я пою.
9|It bumps its head on the glass.|Деревце уже упирается в стекло.
10|No more glass! It is a big tree now. Almost.|Стекло больше не нужно! Дерево уже большое. Почти.
11|It is flowering! One white star.|Оно цветёт! Одна белая звёздочка.
12|The flower is gone, but look what is there now.|Цветок облетел, но посмотрите, что на его месте.
13|A tiny green tangerine! I will guard it.|Крошечный зелёный мандарин! Я его посторожу.
14|Two weeks. It has more leaves than I can count.|Две недели. Листьев больше, чем я умею считать.
15|The pot is getting small. I have an idea.|Горшок уже тесный. У меня есть идея.
16|A new pot. Now its feet have room.|Новый горшок. Теперь корням просторно.
17|Still green. I check every hour.|Пока зелёный. Я проверяю каждый час.
18|It is turning yellow!|Он желтеет!
19|Almost orange. I can wait. No, I can not.|Почти оранжевый. Я потерплю. Нет, не потерплю.
20|It is ripe! The very first one. Pick it!|Созрел! Самый первый. Сорвите его!
21|Three weeks. It is as tall as the cat.|Три недели. Дерево ростом с кота.
30|A whole month! I am so proud of us.|Целый месяц! Я нами горжусь.
50|Fifty days. That is half of a hundred. I checked.|Пятьдесят дней. Это полсотни. Я проверил.
100|One hundred days! We grew a tree. A real one.|Сто дней! Мы вырастили дерево. Настоящее.`;
export const DAYS = Object.fromEntries(T.split('\n').map(l => { const w = l.split('|'); return [w[0], w.slice(1)]; }));
/** For all the other days. */
export const MORE = [['It grew again. I saw it.', 'Подросло. Я сам видел.'], ['Drink up, tree.', 'Пей, деревце.'], ['I sang to it. It did not complain.', 'Я ему спел. Оно не жаловалось.'], ['New leaves! Hello, hello.', 'Новые листья! Привет, привет!'], ['Good tree. Good us.', 'Хорошее дерево. И мы хорошие.'], ['One day we will sit under it.', 'Когда-нибудь мы сядем под ним.'], ['It says thank you. Very quietly.', 'Оно говорит спасибо. Очень тихо.'], ['A robin asked about it.', 'О нём спрашивала малиновка.'], ['I like how it smells.', 'Мне нравится, как оно пахнет.']];
export const SAY = {
  seed: ['I found a seed in my tangerine. Shall we plant it?', 'Я нашёл в мандарине косточку. Посадим?'], due: ['Our tree is waiting for you. Tap it!', 'Наше дерево вас ждёт. Коснитесь его!'], sprout: ['Shall we look if something came out?', 'Посмотрим, не проклюнулась ли косточка?'],
  waited: ['It waited for us. Trees are patient.', 'Оно нас ждало. Деревья терпеливые.'], garden: ['Out into the garden! Now its feet can run.', 'В сад! Теперь корням есть где разгуляться.'],
  first: ['The first one ever! It tastes like sunshine.', 'Самый первый! На вкус как солнышко.'], ripe: ['Our own tangerine! Nothing tastes better.', 'Наш собственный мандарин! Вкуснее не бывает.'], named: ['What a good name! I wrote it down.', 'Какое хорошее имя! Я его записал.'] };
/** What the album remembers: from which day on, and its words before and after. */
const STEPS = [[1, 'The sprout', 'Росток'], [2, 'The first leaf', 'Первый листик'], [7, 'A name', 'Имя'], [10, 'No more glass', 'Без стекла'], [11, 'The first flower', 'Первый цветок'], [16, 'A bigger pot', 'Горшок побольше'], [20, 'The first tangerine', 'Первый мандарин'], [30, 'One month', 'Целый месяц'], [50, 'Fifty days', 'Пятьдесят дней'], [100, 'One hundred days', 'Сто дней']];
/** How tall it is, as people say it. */
export const cm = n => n < 1 ? 0 : Math.round(2 + 1.9 * Math.min(n, 150) - .004 * Math.min(n, 150) ** 2);
/** The chores at home water it, too: what they add, 0 to 1, and in centimetres. Most of it comes from the first fifty. */
export const sips = h => 1 - Math.exp(-Math.max(0, h || 0) / 45);
/** How it is looked after on the way to day n: under the glass (it is cold, and it still fits), in the snow, or in the warm seasons. */
export const riteOf = (n, bell, snow) => bell ? ['heart', 'wipe', 'sing'][n % 3] : snow ? ['water', 'wipe', 'sing'][n % 3] : n % 3 ? 'water' : 'sing';
/** He sings it a song. */
const TUNE = [0, 0, 7, 7, 9, 9, 7, 7];

/** `ask`: d() Domo or null, here() he and the tree can be seen, free() nobody needs him, act(name, opt), words(text) in the bubble or below him, fx, note(n, o) a tone, load(pack), feel, tag(title, line) the big letters in the corner, album(), name() somebody may type a name, calm, room() the shelf has to be drawn anew. */
export function orchard(app, ask) {
  const { store, say, esc } = app, KEY = 'nest_tree', ru = () => app.ru ? 1 : 0, today = () => dayOf(Date.now()), one = (L, i) => L[(i * 7 + 3) % L.length];
  let W = null, v = null, busy = 0, want = 0, asked = 0, gap = 0, failed = 0;
  const save = () => store.set(KEY, JSON.stringify(v));
  const read = () => { if (!v) { try { const q = JSON.parse(store.get(KEY)); if (q && Number.isFinite(q.n) && q.picked) v = q; } catch (e) {} v = v || { n: -1, on: 0, from: 0, name: '', picked: {}, eaten: 0, told: 0, free: 0 }; } return v; };
  /** Something can be done for it today. */
  const due = () => read().n < 0 || today() > v.on;
  const rite = () => W.d.sky?.wet?.() ? 'sing' /* the rain waters it */ : riteOf(v.n + 1, W.bell, W.d.kind === 'snow'), title = n => say(`Day ${n}`, `День ${n}`), more = n => Math.min(cm(n), Math.round(30 * sips(v.help))), high = n => cm(n) + more(n), size = n => n < 1 ? '' : say(`${high(n)} cm tall`, `${high(n)} см`), called = () => v.name || say('Our tree', 'Наше дерево');

  /** While it waits it looks like it: snow or frost on the glass and the lights out, or thirsty leaves. */
  function mood(now) {
    if (!W || /^(care|sow)$/.test(W.d.act?.name || '')) return; const D = v.n >= 0 && due(), how = D ? rite() : ''; W.empty = v.n < 0; if (D && W.bell && !W.misted) { W.misted = 1; W.fog(); } if (!D) W.misted = 0;
    W.snowy = how === 'heart' ? 0 : undefined; W.capTo = /wipe|heart/.test(how) ? 1 : 0; W.warmTo = W.cold && v.n >= 0 && !D ? 1 : 0; W.dryTo = how === 'water' ? .8 : how === 'sing' ? .45 : 0; if (now) { W.cap = W.capTo; W.warm = W.warmTo; W.dry = W.dryTo; W.lift = W.bell ? 0 : 1; W.lay(); } }
  async function show() { W.empty = v.n < 0; W.name = v.name; W.sips(sips(v.help), true); await W.set(Math.max(0, v.n), { free: !!v.free, picked: v.picked }); mood(1); }
  let owed = 0;
  /** Finished chores, whoever did them, as the family's shelf counts them. One that is taken back is taken off again; a chore that is given up keeps what it has added. */
  function count() {
    const L = app.S?.shelf?.chores; if (!L || read().n < 0) return; const saw = v.saw || {}; let k = 0; for (const c of L) { k += (+c.n || 0) - (saw[c.id] || 0); saw[c.id] = +c.n || 0; }
    if (!k && v.saw) return; const ids = Object.keys(saw); if (ids.length > 120) for (const id of ids.slice(0, ids.length - 120)) if (!L.some(c => c.id === id)) delete saw[id]; v.saw = saw; v.help = Math.max(0, (v.help || 0) + k); save(); if (k > 0) owed = 1; else W?.sips(sips(v.help)); }
  /** Seen as soon as somebody looks its way: it gulps, sparkles and stretches a little. */
  function drinks() { owed = 0; W.sips(sips(v.help)); W.tap(); ask.d()?.bag?.burst?.(W.mark().add({ x: 0, y: .05, z: .35 }), 7); ask.fx('gulp', { v: .5, pan: .35, rate: 1.3 }); ask.feel('light'); const t = today(); if (v.sipped !== t && ask.free()) { v.sipped = t; save(); ask.words(say('Chores done, and our tree had a big sip!', 'Дела сделаны, и наше дерево сделало большой глоток!')); } }
  /** Every second and a half: is it there, does it wear the right season, is somebody waiting for it to be looked after. */
  function look() {
    const d = ask.d(); if (!d?.orchard || busy || failed > 2) return; read(); if (!W) { busy = 1; d.orchard().then(q => { W = q; return show(); }).then(() => ask.room() /* its tile in the shelf */).catch(e => { failed++; W = null; console.warn('No tree today:', e.message); }).finally(() => { busy = 0; }); return; }
    if (W.wants !== d.kind + W.free && !W.away) { busy = 1; W.dress().then(() => mood(1)).catch(e => console.warn('The tree keeps its old coat:', e.message)).finally(() => { busy = 0; }); return; }
    count(); mood(); if (owed && ask.here() && W.vis > .9 && W.n === W.goal && !/^(care|sow|tick|five)$/.test(d.act?.name || '')) drinks(); if (due() && ask.here()) ask.load('treats'); if (want && ask.free()) care(); }
  /** Somebody wants to look after it now. */
  function care() {
    const d = ask.d(); if (!W || !due()) return false; if (d.fridge?.on) { want = 1; if (d.fridge.mode === 'stand') ask.act('push'); return true; } if (/^(care|sow)$/.test(d.act?.name || '')) return true; want = 0; ask.words('');
    if (v.n < 0) { if (ask.calm) { heard('sown', 0); show(); tell(DAYS[0]); } else ask.act('sow', {}); return true; }
    const n = v.n + 1, out = n >= 30 && !v.free && !W.cold, o = { how: rite(), n, out }; if (ask.calm) { v.free = v.free || out ? 1 : 0; heard('grow', n); show(); tell(line()); } else ask.act('care', o); return true; }
  const tell = q => q && ask.words(q[ru()]), line = () => v.free && !v.moved ? (v.moved = 1, save(), SAY.garden) : DAYS[v.n] || (gap > 2 ? SAY.waited : one(MORE, v.n));

  /** What is seen in the picture is heard, and counted. */
  function heard(w, x) {
    W = W || ask.d()?.tree; if (!W) return; read(); const P = { pan: .35 }, fx = (n, v, o) => ask.fx(n, { ...P, v, ...o }), S = {
      seed: () => { fx('twinkle', .5, { pan: 0 }); ask.say('ooh|wow', { wait: .25 }); }, drop: () => fx('seed', .7), pat: () => { fx('pat1|pat2', .5, { rate: .8 }); ask.feel('light'); }, pour: () => fx('pour', .45, { long: 1.5 }), glass: () => { fx('plink', .4, { rate: .75 }); ask.feel('light'); }, lift: () => { fx('plink', .4, { rate: 1.1 }); ask.say('hup', { v: .6 }); },
      wipe: () => { fx(x ? 'snow2|snow4|snow1' : 'brush', .6, { rate: 1.2 }); ask.feel('light'); }, rub: () => { fx('rub', .4, { rate: .9 + Math.random() * .25 }); ask.feel('light'); }, blow: () => fx('blow', .55, { pan: 0 }), draw: () => fx('rub', .28, { rate: 1.5 }), note: () => { fx('la', .5, { pan: 0, rate: 2 ** ((TUNE[x % 8] - 5) / 12) }); ask.note(TUNE[x % 8] - 5, .16); }, light: () => fx('lampon', .4),
      grow: () => { [0, 4, 7, 12].forEach((q, i) => ask.note(q, .24, .1 * i)); fx('twinkle', .45, { wait: .3 }); ask.feel('ok'); }, joy: () => { ask.say('yay|wee|ooh', { v: .8 }); setTimeout(() => tell(v.n ? line() : DAYS[0]), 900); } };
    if (w === 'sown' && v.n < 0) { v.n = 0; v.on = v.from = today(); save(); W.empty = false; ask.tag(say('Planted', 'Посажено'), say('Good night, little seed', 'Спи, косточка')); ask.note(0, .24); ask.note(7, .24, .15); }
    if (w === 'grow' && x > v.n) { gap = today() - v.on; v.n = x; v.on = today(); if (W.free || W.away) v.free = 1; save(); ask.tag(title(x), size(x)); }
    S[w]?.(); if (/sown|grow|joy/.test(w)) ask.room(); if (w === 'joy' && v.n >= 7 && !v.name && !v.asked) { v.asked = 1; save(); setTimeout(() => ask.free() && baptise(), 4300); } }

  /** Touched: what is waiting comes first, then a ripe one, then it tells about itself. */
  function tap() {
    if (!W?.kind) return; if (due()) { W.tap(); return care(); } if (W.ripe.length) return pick(); W.tap(); ask.fx('grass1|grass2|brush', { v: .5, pan: .35, rate: 1.3 }); if (Date.now() - asked < 5200) { asked = 0; ask.words(''); return ask.album(); } asked = Date.now();
    ask.words(v.n < 1 ? say('It sleeps in the earth. Tomorrow we look.', 'Косточка спит в земле. Завтра посмотрим.') : say(`${called()}: day ${v.n}, ${high(v.n)} cm. Tomorrow it grows again.`, `${called()}: день ${v.n}, ${high(v.n)} см. Завтра подрастёт ещё.`)); }
  /** One off the branch: the long arm fetches it, and it is eaten on the spot. The flower that comes in its place needs some days. */
  async function pick() {
    const d = ask.d(), j = W.ripe[0]; if (j === undefined || /^(eat|care)$/.test(d.act?.name || '')) return; const off = () => { if (v.picked[j] > v.n) return; v.picked[j] = v.n + 4; v.eaten = (v.eaten || 0) + 1; save(); W.picked = v.picked; W.v += 1.2; W.lay(); ask.room(); }, first = !v.eaten;
    ask.load('treats'); if (ask.calm) { off(); return tell(first ? SAY.first : SAY.ripe); } await d.taste('tangerine'); ask.act('eat', { food: 'tangerine', from: 0, at: W.spot(j), got: () => { off(); ask.fx('snap', { v: .6, pan: .35 }); ask.feel('light'); setTimeout(() => tell(first ? SAY.first : SAY.ripe), 3600); } }); }

  // ---------- its name ----------
  function baptise() {
    const L = app.ru ? ['Мандаринка', 'Рыжик', 'Солнышко'] : ['Sunny', 'Mandy', 'Little Orange'];
    app.sheet(`<div class="treen"><h3>${say('What shall we call our tree?', 'Как назовём наше дерево?')}</h3><p>${say('Domo writes the name on a little board and puts it into the pot.', 'Домо напишет имя на дощечке и поставит её в горшок.')}</p><div class="fld"><input id="treeName" maxlength="16" autocomplete="off" enterkeyhint="done" aria-label="${say('Name of the tree', 'Имя дерева')}" placeholder="${say('Its name', 'Имя')}" value="${esc(v.name)}"></div><div class="treeo">${L.map(n => `<button type="button" class="chip" data-n="${n}">${n}</button>`).join('')}</div></div>`,
      [{ label: say('Later', 'Позже'), fn: () => app.close() }, { label: say('That is its name', 'Так и назовём'), main: true, fn: () => { const n = i.value.replace(/\s+/g, ' ').trim().slice(0, 16); if (!n) return i.focus(); v.name = n; save(); app.close(); if (W) { W.name = n; W.board(); } ask.room(); setTimeout(() => { if (W) { W.tap(); ask.d()?.bag?.burst?.(W.mark(), 7); } ask.fx('pencil', { v: .5 }); tell(SAY.named); }, 420); } }]);
    const i = document.getElementById('treeName'); if (!i) return; i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); document.querySelector('#infoActs .main, #infoActs [class*=main]')?.click(); } }); document.querySelector('.treeo')?.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { i.value = b.dataset.n; i.focus(); } }); }

  const when = k => new Intl.DateTimeFormat(app.ru ? 'ru' : 'en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(k * 864e5));
  return { look, tap, care, heard, /** How tall it is, in centimetres; 0 while it is a seed. */ get cm() { return cm(Math.max(0, read().n)); }, /** A chore has just been ticked. */ sip: () => count(), name: baptise, get due() { return !!W?.kind && due(); }, /** The same before it is there. */ get waits() { return failed > 2 ? null : due() ? 1 : 0; }, get ripe() { return !due() && W?.ripe?.length || 0; }, get ready() { return !!W?.kind; },
    /** Once a day, as long as something can be done: he says so. */
    tell() { if (!W?.kind || !due() || v.told === today() || W.vis < .9) return false; v.told = today(); save(); W.tap(); ask.d()?.bag?.burst?.(W.mark().add({ x: 0, y: .1, z: .35 }), 5); ask.words((v.n < 0 ? SAY.seed : v.n < 1 ? SAY.sprout : SAY.due)[ru()], 6500); return true; },
    page() {
      read(); const n = Math.max(0, v.n), L = STEPS.map(([k, a, b]) => { const on = k === 7 ? !!v.name : n >= k; return `<li${on ? ' class="on"' : ''}><b>${on || k === 7 && n >= 7 ? say(a, b) : n >= k - 12 ? say(a, b) : '?'}</b><small>${on && k !== 7 ? say('done', 'есть') : on ? esc(v.name) : say(`day ${k}`, `день ${k}`)}</small></li>`; }).join('');
      return { paint(A) { const at = A.querySelector('.treep'); if (!at || !W?.kind || !W.picture) return; try { const c = W.picture(420); c.className = 'treep'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', called()); at.replaceWith(c); } catch (e) { console.warn('No picture of the tree:', e.message); } },
        tap(b) { if (b.dataset.tree === 'name') { app.close(); setTimeout(baptise, 380); } }, key: 'tree', name: say('Our tree', 'Наше дерево'), got: Math.min(100, n), all: 100,
        html: `<div class="treeh"><i class="treep"></i><div><b>${v.name ? esc(v.name) : say('Our tangerine tree', 'Наше мандариновое дерево')}</b>${v.n < 0 ? `<span>${say('The pot is ready. Tap it, and Domo plants the seed.', 'Горшок готов. Коснитесь его, и Домо посадит косточку.')}</span>` : `<span>${n < 1 ? say('Asleep in the earth', 'Спит в земле') : say(`Day ${n}, ${high(n)} cm tall`, `День ${n}, ${high(n)} см`)}</span><small>${say(`Planted on ${when(v.from)}`, `Посажено ${when(v.from)}`)}${v.eaten ? say(`. Tangerines eaten: ${v.eaten}`, `. Съедено мандаринов: ${v.eaten}`) : ''}</small>`}${n >= 7 || v.name ? `<button type="button" class="btn" data-tree="name">${v.name ? say('Another name', 'Другое имя') : say('Give it a name', 'Дать имя')}</button>` : ''}</div></div><ul class="trees">${L}</ul>
        <p class="grt">${say('Look after it once a day and it grows a little every time. A missed day does it no harm, it simply waits for you.', 'Ухаживайте за деревом раз в день, и оно каждый раз немного подрастёт. Пропущенный день ему не вредит: оно просто подождёт.')}${!app.S?.shelf || v.n < 0 ? '' : ' ' + (v.help ? say(`The chores you finish water it, too: ${v.help} so far${more(n) ? `, that is ${more(n)} cm` : ''}.`, `Домашние дела тоже его поливают: сделано ${v.help}${more(n) ? `, это +${more(n)} см` : ''}.`) : say('The chores you finish water it, too.', 'Сделанные домашние дела тоже его поливают.'))}</p>` }; },
    get state() { return { v: read(), W, want }; }, /** For tests. */ reset() { v = null; W = null; } };
}
