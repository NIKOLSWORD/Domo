// What grows beside Domo from what the family gets done: a snowman while there is snow, a fir tree, flowers, a pumpkin. Everything bought, every paid
// bill and every finished reminder adds a piece, up to five a day; fourteen make it whole. It stands until something is done on another day, then the
// next one begins. Nothing that has grown is ever lost, however long it takes. Counted on this phone (nest_grow); what the others buy or pay counts as
// soon as this phone hears of it. The shapes and the way he tends them: domo-grow.js
import { dayOf } from './finds-33c41099.js';
export const NEED = 14, A_DAY = 5;

/** Each kind: its name, the words when it begins and when it is whole, then what every step brings and how many steps bring the same. */
const T = `snowman|Snowman|Снеговик|Let’s build a snowman! Everything you get done helps.|Лепим снеговика! Каждое ваше дело помогает.|Our snowman is ready!|Наш снеговик готов!
4|more snow|ещё снег
2|the belly|туловище
2|the head|голова
1|coal eyes|глаза-угольки
1|a carrot nose|нос-морковка
1|a smile and buttons|улыбка и пуговицы
1|twig arms|руки-веточки
1|a warm scarf|тёплый шарф
1|a knitted hat|вязаная шапочка
fir|Fir tree|Ёлка|I planted a little tree! Everything you get done dresses it up.|Я посадил ёлочку! Каждое ваше дело её украшает.|Our tree is ready!|Наша ёлка готова!
1|a little fir tree|маленькая ёлочка
4|a taller tree|ёлка повыше
2|a garland|гирлянда
3|more baubles|ещё шары
1|candy canes|леденцы
1|a present|подарок
1|two more presents|ещё два подарка
1|the star|звезда
snowdrops|Snowdrops|Подснежники|Something is coming up here! Everything you get done helps it grow.|Тут что-то пробивается! Каждое ваше дело помогает ему расти.|Our snowdrops are in bloom!|Наши подснежники расцвели!
1|green shoots|зелёные ростки
2|taller leaves|листья повыше
1|the first snowdrop|первый подснежник
6|another snowdrop|ещё подснежник
1|a yellow crocus|жёлтый крокус
1|a violet crocus|сиреневый крокус
1|a white crocus|белый крокус
1|a robin|малиновка
tulips|Tulips|Тюльпаны|I planted something! Everything you get done helps it grow.|Я кое-что посадил! Каждое ваше дело помогает ему расти.|Our tulips are in bloom!|Наши тюльпаны расцвели!
1|green shoots|зелёные ростки
3|taller leaves|листья повыше
1|a red bud|красный бутон
1|a yellow bud|жёлтый бутон
1|a pink bud|розовый бутон
1|a white bud|белый бутон
1|an orange bud|оранжевый бутон
1|a red tulip|красный тюльпан
1|a yellow tulip|жёлтый тюльпан
1|a pink tulip|розовый тюльпан
1|two more tulips|ещё два тюльпана
1|a butterfly|бабочка
sunflower|Sunflower|Подсолнух|I planted a seed! Everything you get done helps it grow.|Я посадил семечко! Каждое ваше дело помогает ему расти.|Our sunflower is smiling!|Наш подсолнух улыбается!
1|a sprout|росток
1|a longer stem|стебель повыше
1|a leaf|листок
3|another leaf|ещё листок
1|a bud|бутон
1|a bigger bud|бутон побольше
1|the first petals|первые лепестки
2|more petals|ещё лепестки
1|the seeds|семечки
1|a ladybird|божья коровка
1|a smile|улыбка
pumpkin|Pumpkin|Тыква|I planted a seed! Everything you get done helps it grow.|Я посадил семечко! Каждое ваше дело помогает ему расти.|Our pumpkin is glowing!|Наша тыква светится!
1|two little leaves|два листочка
1|a long stem|длинный стебель
1|bigger leaves|листья побольше
1|a yellow flower|жёлтый цветок
1|a little green pumpkin|маленькая зелёная тыква
3|a bigger pumpkin|тыква побольше
1|a ripe pumpkin|спелая тыква
1|a small one beside it|маленькая рядом
1|two smiling eyes|смеющиеся глаза
1|a smile|улыбка
1|a candle inside|свеча внутри
1|a crown of leaves|венок из листьев`;
const KIND = {}; for (const line of T.split('\n')) { const w = line.split('|'); if (w.length > 3) KIND[w[0]] = { name: w.slice(1, 3), begin: w.slice(3, 5), whole: w.slice(5), steps: [] }; else { const L = Object.values(KIND).pop().steps; for (let i = +w[0]; i--;) L.push(w.slice(1)); } }
/** The order of the pictures in grown2.webp. */
export const KINDS = Object.keys(KIND);

/** What belongs to a season; `was` is the kind that has just been finished, so that the same one does not come twice where there is a choice. `md`: month and day, 1224 is Christmas Eve. */
export const kindOf = (season, md, was) => { const xmas = md >= 1201 || md <= 115, L = { snow: ['snowman', xmas ? 'fir' : 'snowdrops'], winter: [xmas ? 'fir' : 'snowdrops'], spring: ['tulips'], summer: ['sunflower'], autumn: ['pumpkin'] }[season] || ['tulips']; return L.find(k => k !== was) || L[0]; };
/** A snowman cannot be built without snow, and nobody dresses a fir tree in February. What was begun then goes on as something of the season. */
export const suits = (kind, season, md) => !(kind === 'snowman' && season !== 'snow' || kind === 'fir' && md > 115 && md < 1201);

/** Adds what has been done since the last look. `L`: [name of the thing, when it was done]. Answers null when nothing is new. Each thing counts once a day, five a day at most. */
export function count(v, L, now, kind) {
  const t = dayOf(now), seen = new Set(v.seen), w = { ...v, days: { ...v.days }, made: { ...v.made } }; let news = 0;
  for (const [id, at] of L.slice().sort((a, b) => a[1] - b[1])) {
    const day = Math.min(t, dayOf(at)), key = id + '@' + day; if (day < t - 7 || seen.has(key)) continue;
    if (w.n >= NEED && day > w.last) { if (t <= w.full) continue; w.was = w.kind; w.n = w.shown = 0; w.kind = ''; } // the finished one stands today; from tomorrow on this counts for the next
    seen.add(key); news = 1; if (w.n >= NEED || (w.days[day] || 0) >= A_DAY) continue;
    w.days[day] = (w.days[day] || 0) + 1; if (!w.kind) w.kind = kind(w.was); if (++w.n === NEED) { w.full = t; w.last = day; w.made[w.kind] = (w.made[w.kind] || 0) + 1; }
  }
  if (!news) return null; w.seen = [...seen].filter(k => +k.slice(k.lastIndexOf('@') + 1) >= t - 9); for (const k in w.days) if (+k < t - 9) delete w.days[k]; return w;
}
/** The first time: what was done in the last day is a head start, up to three pieces. One is always there. */
export function begin(L, now, kind, home) { const t = dayOf(now), k = L.filter(([, at]) => now - at < 864e5).length, n = Math.max(1, Math.min(3, k)); return { n, shown: 0, kind: kind(''), was: '', full: 0, last: 0, days: { [t]: Math.min(n, k) }, seen: L.map(([id, at]) => id + '@' + Math.min(t, dayOf(at))).filter(q => +q.slice(q.lastIndexOf('@') + 1) >= t - 9), made: {}, home }; }

/** `ask`: d() Domo or null, home() he is in full view, free() nobody needs him, under() the same in rain or wind, seen() the view is on the screen, act, bub(text, ms), fx, note(n) a tone, cheer() it is finished, album() opens its page, calm. */
export function growing(app, ask) {
  const { store, say } = app, KEY = 'nest_grow', ru = () => app.ru ? 1 : 0, md = () => { const d = new Date(); return (d.getMonth() + 1) * 100 + d.getDate(); }, kind = was => kindOf(app.SCN.season, md(), was), cap = s => s[0].toUpperCase() + s.slice(1);
  let v = null, W = null, busy = 0, odd = 0, asked = 0; const save = () => store.set(KEY, JSON.stringify(v));
  /** Everything on this phone that is done: what was bought, by whomever, the bills with their last payment, and the chores at home. */
  const events = () => [...(app.S.items || []).filter(i => i.done && i.doneAt).map(i => ['i' + i.id, +i.doneAt]), ...(app.S.money?.bills || []).filter(b => b.lastPaid).map(b => ['b' + b.id, +b.lastPaid]), ...(app.S.shelf?.chores || []).flatMap(c => (c.log || []).map(e => ['h' + c.id + e[2], +e[0]]))];
  const ready = () => {
    if (!app.S?.household) return false; const home = String(app.S.household.id || ''); if (!v) { try { const q = JSON.parse(store.get(KEY)); if (q?.days && q.seen && q.made) v = q; } catch (e) {} if (!v) { v = begin(events(), Date.now(), kind, home); save(); } }
    if (v.home !== home) { const w = begin(events(), Date.now(), kind, home); v = { ...v, home, seen: w.seen }; save(); } /* another family: what they did before does not count */ return true; };
  const step = n => KIND[v.kind].steps[n - 1][ru()], add = L => { const w = count(v, L, Date.now(), kind); if (w) { v = w; save(); } };
  /** It has grown, and he says what is new. */
  const landed = n => {
    if (!v || n <= v.shown) return; const first = !v.shown, K = KIND[v.kind]; v.shown = Math.min(n, v.n); save(); asked = 0;
    if (v.shown >= NEED) { ask.bub(K.whole[ru()], 5600); ask.cheer(); } else if (ask.home()) ask.bub(first ? K.begin[ru()] : cap(step(v.shown)) + '!', first ? 7000 : 2600); };
  async function show() {
    const d = ask.d(); if (busy || !v?.kind) return;
    const whole = v.n >= NEED; if (!suits(v.kind, app.SCN.season, md()) && (!whole || dayOf(Date.now()) > v.full)) { odd = odd || Date.now(); if (Date.now() - odd < 9000) return; if (whole) { v.was = v.kind; v.n = 1; v.shown = 0; } /* no finished snowman on the grass either: it has melted, and the next thing begins */ v.kind = kind(v.was); save(); } odd = 0; if (!d?.grows) return; // the forecast may still be on its way: no hurry
    busy = 1; try {
      W = W || await d.grows(); if (W.kind && (W.kind !== v.kind || W.goal > v.n)) await W.leave(); if (W.kind !== v.kind || W.white !== (d.kind === 'snow')) await W.plant(v.kind, v.shown); // the ground has turned white, or green again
      if (v.n > v.shown) { const n = v.n; if (ask.calm) { if (!ask.home() || ask.free()) { W.set(n); landed(n); } } else if (ask.home() && !d.sky?.live) { if (ask.free()) ask.act('tend', { n }); } else if (ask.home() ? ask.under() : ask.seen()) { W.pop(n); landed(n); } } // with the umbrella in his hand he leaves it to the rain; on the other pages it grows at once
    } finally { busy = 0; }
  }
  const look = () => { if (!ready()) return; add(events()); show().catch(e => console.warn('Nothing grows today:', e.message)); };
  return { look, landed,
    /** Something was done that leaves no trace in what the phone knows, like a finished reminder. */
    helped(id) { if (ready()) { add([[id, Date.now()]]); look(); } },
    /** Touched. Whoever touches it again while he is telling gets the page in the album. */
    tap() {
      if (!W?.kind || !v) return; W.tap(); if (Date.now() - asked < 5200) { asked = 0; ask.bub(''); return ask.album(); } asked = Date.now(); const full = (v.days[dayOf(Date.now())] || 0) >= A_DAY, K = KIND[v.kind], n = Math.min(v.n, v.shown || v.n);
      ask.bub(v.n >= NEED ? K.whole[ru()] + say(` ${NEED} things done together.`, ` Вместе сделано ${NEED} дел.`) : full ? say(`${n} of ${NEED}. That is all for today. Tomorrow: ${step(v.n + 1)}.`, `${n} из ${NEED}. На сегодня всё. Завтра: ${step(v.n + 1)}.`) : say(`${n} of ${NEED}. Next: ${step(n + 1)}.`, `${n} из ${NEED}. Дальше: ${step(n + 1)}.`), 5200); },
    /** For the album: how far it is, what counts, and what has been grown so far. */
    page() {
      if (!v && !ready()) return null; const K = KIND[v.kind], n = Math.min(v.n, NEED), whole = n >= NEED, full = (v.days[dayOf(Date.now())] || 0) >= A_DAY, at = k => `--n:${KINDS.indexOf(k)}`, all = KINDS.filter(k => v.made[k]).length;
      return { paint(A) { const at = A.querySelector('.grw .grp'); if (!at || !W?.kind || W.kind !== v.kind || W.gone || v.shown < 1) return; try { const c = W.picture(384, v.shown); c.className = 'grpc'; at.replaceWith(c); } catch (e) { console.warn('No picture of it:', e.message); } },
        key: 'grown', name: say('Grown together', 'Вырастили вместе'), got: all, all: KINDS.length, html: `<div class="grw"><i class="grp${whole ? '' : ' soon'}" style="${at(v.kind)}"></i><div><b>${K.name[ru()]}</b><span>${say(`${n} of ${NEED}`, `${n} из ${NEED}`)}</span><div class="grb" role="img" aria-label="${say(`${n} of ${NEED} pieces`, `Готово ${n} из ${NEED}`)}">${Array.from({ length: NEED }, (_, i) => `<i${i < n ? ' class="on"' : ''}></i>`).join('')}</div><small>${whole ? K.whole[ru()] : (full ? say('Tomorrow: ', 'Завтра: ') : say('Next: ', 'Дальше: ')) + step(n + 1)}</small></div></div>
        <p class="grt">${say('Everything your family gets done adds a piece: something bought, a bill paid, a reminder or a chore finished. Up to five a day.', 'Каждое дело семьи добавляет кусочек: покупка, оплаченный счёт, выполненное напоминание, работа по дому. До пяти в день.')}</p>
        <div class="albg gr3">${KINDS.map(k => { const m = v.made[k]; return `<span role="img" class="${m ? 'has' : ''}" aria-label="${m ? K && KIND[k].name[ru()] + (m > 1 ? ', ×' + m : '') : say('Not grown yet', 'Ещё не выросло')}"><i class="grp" style="${at(k)}"></i>${m > 1 ? `<em>×${m}</em>` : ''}</span>`; }).join('')}</div>` }; },
    get state() { return v; } };
}
