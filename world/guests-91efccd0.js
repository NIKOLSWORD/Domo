// Who drops in on Domo and when: the page's side of domo-guests.js. Each animal has its season and its hours; the frog comes with the rain, the owl at night.
// They come on their own, and more often the better friends they are: every visit with a meal adds a heart, up to five. Whoever has all five comes when it is
// called by name, unless it sleeps. The first call of a day is always answered. Kept on this phone (nest_pals).
import { dayOf } from './finds-91efccd0.js';

/** Name; the same as somebody who is called or fed; what he says when it comes, and when it is an old friend; its treat, what he says with it; when it is to be seen. The order is the order of the pictures in pals.webp and of the treats in kitty3.webp. */
const T = `robin|Robin|Малиновка|the robin|малиновку|Look, a robin!|Смотрите, малиновка!|The robin is back!|Малиновка снова тут!|Seeds|Зёрнышки|Come, eat out of my hand.|Лети сюда, ешь прямо с ладошки.|in winter|зимой
bunny|Bunny|Зайчик|the bunny|зайчика|Look, a bunny!|Смотрите, зайчик!|The bunny is back!|Зайчик снова тут!|Carrot|Морковка|A carrot for you!|Держи морковку!|in spring|весной
duck|Duckling|Утёнок|the duckling|утёнка|Look, a duckling!|Смотрите, утёнок!|The duckling is back!|Утёнок снова тут!|Peas|Горошек|Peas for you. Catch them all!|Вот тебе горошек. Собирай!|in summer|летом
hedgehog|Hedgehog|Ёжик|the hedgehog|ёжика|Look, a hedgehog!|Смотрите, ёжик!|The hedgehog is back!|Ёжик снова тут!|Apple|Яблоко|An apple, and the rest to take home.|Вот яблочко, а остаток унеси домой.|in autumn|осенью
frog|Frog|Лягушонок|the frog|лягушонка|Look, a frog!|Смотрите, лягушонок!|The frog is back!|Лягушонок снова тут!|A fly|Мушка|Watch this. Here comes a fly…|Смотрите, сейчас будет ловко…|in the rain|в дождь
owl|Owl|Совёнок|the owl|совёнка|Look, an owl!|Смотрите, совёнок!|The owl is back!|Совёнок снова тут!|Cookie|Печенье|A cookie for the night shift.|Печенье тому, кто ночью не спит.|at night|ночью`;
const PAL = {}; for (const line of T.split('\n')) { const w = line.split('|'); PAL[w[0]] = { name: w.slice(1, 3), whom: w.slice(3, 5), look: w.slice(5, 7), back: w.slice(7, 9), food: w.slice(9, 11), give: w.slice(11, 13), when: w.slice(13) }; }
export const PALS = Object.keys(PAL), HEARTS = 5;
/** Who belongs to a season by day; a name that stands there more often comes more often. */
const OFTEN = { snow: 'robin robin robin bunny', winter: 'robin robin robin bunny', spring: 'bunny bunny bunny robin duck', summer: 'duck duck duck bunny hedgehog', autumn: 'hedgehog hedgehog hedgehog robin bunny' }, cold = s => /snow|winter/.test(s);
/** Why it stays away now, or nothing. `o`: season, night, wet. */
export const rests = (k, o) => /frog|hedgehog/.test(k) && cold(o.season) ? 'cold' : k === 'owl' ? o.night ? o.wet ? 'wet' : '' : 'day' : o.night && !/frog|hedgehog/.test(k) ? 'night' : o.wet && !/frog|duck/.test(k) ? 'wet' : '';
/** Who comes now: first of all somebody who has never been here, then rather not the same one twice. `r`: two numbers from 0 to 1. Nobody goes out on a rainy winter night. */
export function whoComes(o, got = {}, last = '', r = [Math.random(), Math.random()]) {
  const L = (o.wet ? 'frog frog frog duck' : o.night ? 'owl owl owl hedgehog' : OFTEN[o.season] || OFTEN.spring).split(' ').filter(k => !rests(k, o)); if (!L.length) return '';
  const fresh = L.filter(k => !got[k]), other = L.filter(k => k !== last), M = fresh.length ? fresh : r[0] < .6 && other.length ? other : L; return fresh.length ? M[0] : M[Math.min(M.length - 1, r[1] * M.length | 0)]; }
const HOUR = 36e5, /* hours until the next one comes on its own, by the number of its hearts */ GAP = [9, 8, 7, 5, 4, 3], /* and until a call is answered again */ SOON = [1, .8, .6, .4, .3, .2];

/** `ask`: d() Domo or null, free() nobody needs him, visiting(), act, words(text) what he says to somebody who is with him, bub(text, ms) the same on Today, load(sound pack), feel, room() the shelf is painted again, album() opens their page. */
export function visitors(app, ask) {
  const { store, say } = app, KEY = 'nest_pals', ru = () => app.ru ? 1 : 0, since = Date.now(); let v = null, coming = 0, ahead = null, late = 0;
  const read = () => { if (!v) { try { const q = JSON.parse(store.get(KEY)); if (q?.got) v = q; } catch (e) {} v = v || { got: {}, at: 0, call: 0, last: '' }; } return v; }, save = () => store.set(KEY, JSON.stringify(v));
  const house = () => ask.d()?.house, here = () => house()?.here || house()?.away ? house().g.kind : '', hearts = k => Math.min(HEARTS, read().got[k]?.[1] || 0), tell = (t, ms) => ask.visiting() ? ask.words(t) : ask.bub(t, ms);
  const now = () => ({ season: app.SCN.season, night: app.SCN.time === 'night', wet: !!ask.d()?.sky?.wet() || /rain|storm/.test(app.SCN.sky) });
  /** The one who comes next. It stays the same until something changes, for its shadow is on the button. */
  const next = () => { const o = now(), q = [o.season, o.night, o.wet, read().at].join(); if (ahead?.q !== q) ahead = { q, k: whoComes(o, v.got, v.last) }; return ahead.k; };
  /** In it comes. False when it cannot be now. */
  async function come(k) { const d = ask.d(); if (coming || !d?.guests || here()) return false; coming = 1; try { ask.load('pets'); const H = await d.guests(); return await H.invite(k, { tame: hearts(k), long: 75 }); } catch (e) { console.warn('Nobody came:', e.message); return false; } finally { coming = 0; } }
  /** Domo gives it what it likes. */
  async function feed() {
    const H = house(), d = ask.d(), k = here(); if (!k || H.meal || /^(bye|gale)$/.test(H.name)) return; if (H.name === 'aside') return tell(say('In a moment, it is coming back.', 'Минутку, сейчас вернётся.'), 2400); if (H.meals > 2) return tell(say('Quite full. Thank you!', 'Наелся. Спасибо!').replace('Наелся', k === 'robin' ? 'Наелась' : 'Наелся'), 2600);
    if (d.act && /^(eat|change|which|wx|treat|call|fridge|push|count)$/.test(d.act.name)) return tell(say('One after the other!', 'Всё по порядку!'), 2000); ask.act('treat'); tell(PAL[k].give[ru()], 3000); }
  /** Called: by name, or whoever is near. He whistles, and somebody comes, or nobody does. */
  async function call(name, sure) {
    const d = ask.d(), k = name || next(); if (!d?.guests || coming || here()) return; read(); if (d.act && /^(eat|change|which|wx|treat|call|fridge|push|count)$/.test(d.act.name)) return ask.words(say('One after the other!', 'Всё по порядку!')); const o = now(), why = name && !sure ? rests(name, o) : '', today = dayOf(Date.now()), who = k && PAL[k].name[ru()];
    const ok = k && !why && (name || v.call !== today || Date.now() - v.at > SOON[hearts(k)] * HOUR), later = say('Nobody is near right now. Try again a little later.', 'Сейчас рядом никого. Попробуйте чуть позже.');
    /* the answer comes at once, the whistle as soon as the animals are loaded */
    ask.words(ok ? say('Who is coming?', 'Кто же придёт?') : why === 'cold' ? say(`${The(k)} sleeps until spring.`, `${who} спит до весны.`) : why === 'day' ? say(`${The(k)} sleeps in the daytime.`, `${who} днём спит.`) : why === 'night' ? say(`${The(k)} is asleep. Call in the morning.`, `${who} уже спит. Позовите утром.`) : why === 'wet' ? say(`${The(k)} does not like the rain.`, `${who} не любит дождь.`) : !k ? say('Nobody goes out in this rain.', 'В такой дождь никто не выходит.') : later);
    if (ok) { v.call = today; save(); } ask.load('pets'); await d.guests().catch(() => 0); if (!ask.visiting()) return; ask.act('call', { none: ok ? 0 : 1 });
    if (ok) setTimeout(async () => { if (!await come(k) && ask.visiting() && !here()) ask.words(later); }, 1300); }
  const The = k => 'The' + PAL[k].whom[0].slice(3), pic = (k, cls = '') => `<i class="vst${cls}" style="--n:${PALS.indexOf(k)}"></i>`, HEART = 'M6 10.600C2.600 8.300 1 6.600 1 4.300 1 2.700 2.200 1.600 3.600 1.600c1 0 1.900.5 2.400 1.400.5-.9 1.400-1.400 2.400-1.400C9.800 1.600 11 2.700 11 4.300c0 2.300-1.600 4-5 6.300z', row = n => `<svg viewBox="0 0 68 12" aria-hidden="true">${Array.from({ length: HEARTS }, (_, i) => `<path${i < n ? ' class="on"' : ''} transform="translate(${i * 14})" d="${HEART}"/>`).join('')}</svg>`;
  return { here, call, feed, next,
    /** By itself, when a while has passed since the last one. At night the owl comes even while he sleeps. */
    look() { const d = ask.d(); if (!d?.guests || coming || here() || Date.now() - since < 6500 || Date.now() < late || !ask.free(app.SCN.time === 'night')) return false; const k = next(); if (!k || Date.now() - read().at < GAP[hearts(k)] * HOUR) return false; if (d.mood === 'sleep' && k !== 'owl') return false; late = Date.now() + 9000; come(k); return true; },
    /** Whoever is played with stays, up to five minutes. */
    stay() { const H = house(); if (H?.here && H.until > 0 /* it is not leaving already */ && ask.visiting() && !document.hidden && H.t - (H.since || 0) < 300) H.until = Math.max(H.until, H.t + 20); },
    /** What is heard from it (d.onGuest). */
    heard(what, k) {
      const d = ask.d(), H = house(); read(); if (what === 'come') { const t = PAL[k][v.got[k] ? 'back' : 'look'][ru()]; setTimeout(() => here() === k && tell(t, 2600), 500); } /* he sees it before it has landed */ else if (what === 'here') { const g = v.got[k] = v.got[k] || [0, 0, dayOf(Date.now())]; g[0]++; v.at = Date.now(); v.last = k; save(); if (ask.visiting()) ask.room(); }
      else if (what === 'fed') { ask.feel('ok'); const n = hearts(k); if (H.meals === 1 && n < HEARTS) { v.got[k][1] = n + 1; save(); tell(n + 1 === HEARTS ? say(`Best friends! Now you can call ${PAL[k].whom[0]} by name.`, `Лучшие друзья! Теперь ${PAL[k].whom[1]} можно позвать по имени.`) : n ? say(`${n + 1} hearts of ${HEARTS}. It will come more often now.`, `Сердечек: ${n + 1} из ${HEARTS}. Теперь будет заходить чаще.`) : say('You have a new friend!', 'У вас новый друг!'), 4200); } if (ask.visiting()) ask.room(); }
      else if (what === 'gone') { v.at = Math.max(v.at, Date.now() - 6e5); save(); setTimeout(() => ask.visiting() && ask.room(), 60); } else if (what === 'bye') { if (ask.visiting()) ask.words(say('Bye-bye! Come again!', 'Пока-пока! Приходи ещё!')); } },
    /** A tap: hungry guests are fed first, the others answer in their own way. */
    tap() { const H = house(), d = ask.d(); if (!H?.here) return; ask.feel('light'); if (!H.meals && !H.meal && !d.act && d.mood === 'idle' && H.name !== 'come' && !H.crowd) return feed(); H.tap(); },
    /** Stroked: `x` in the picture. */
    rub(x) { return house()?.rub(x); },
    /** The one who is blown past when a storm is shown: of the season, whatever the weather. */
    wild() { const o = { ...now(), wet: false }; return here() || whoComes(o, PALS.reduce((m, k) => (m[k] = 1, m), {}), read().last); },
    /** Their places on the shelf: the treat of whoever is here; otherwise a call, and everybody who comes by name. */
    tiles() { const k = here(), one = (id, i, t, more = '') => `<button type="button" data-v="pal" data-id="${id}"${more}>${i}${t}</button>`; if (!ask.d()?.guests) return ''; ask.d().guests().catch(() => 0); /* so that they are near when somebody calls */ if (k) return one('food', `<i style="--n:${5 + PALS.indexOf(k)}"></i>`, PAL[k].food[ru()]); const n = next(); return one('call', pic(n || 'robin', n && read().got[n] ? '' : ' who'), say('Call', 'Позвать')) + PALS.filter(q => hearts(q) === HEARTS && q !== n).map(q => one(q, pic(q), PAL[q].name[ru()])).join(''); },
    /** What he says when somebody opens that shelf. */
    line() { const k = here(); return k ? say(`${The(k)} is visiting. Treat it, or stroke it!`, `У нас в гостях ${PAL[k].name[1].toLowerCase()}. Угостите и погладьте!`) : ''; },
    /** For the album: who has been here. */
    page() {
      if (!ask.d()?.guests) return null; read(); const n = PALS.filter(k => v.got[k]).length;
      return { key: 'pals', name: say('Visitors', 'Гости'), got: n, all: PALS.length, html: `<div class="pals">${PALS.map(k => { const g = v.got[k], P = PAL[k], h = hearts(k); return `<span role="img" class="${g ? 'has' : ''}" aria-label="${g ? say(`${P.name[0]}, ${h} hearts of ${HEARTS}`, `${P.name[1]}, сердечек: ${h} из ${HEARTS}`) : say(`Not seen yet: comes ${P.when[0]}`, `Ещё не заходил: появляется ${P.when[1]}`)}">${pic(k)}<b>${g ? P.name[ru()] : P.when[ru()]}</b>${g ? row(h) : ''}</span>`; }).join('')}</div>
        <p class="grt">${say('They drop in on their own, each in its season. Feed them, and they come more often. With five hearts they come when you call their name.', 'Они заходят сами, каждый в своё время года. Кормите их, и они будут заходить чаще. С пятью сердечками приходят, когда их зовут по имени.')}</p>` }; },
    get state() { return read(); } };
}
