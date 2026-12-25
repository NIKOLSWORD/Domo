// He can speak: what the day brings ("Our day"), the notes on the fridge, and whatever somebody types.
// The day is told in sentences that were recorded for him (tongue.js). Notes and typed words are read with the voice of the phone itself, while he wears his glasses; without such a voice they are not offered.
import { dayOf } from './finds-6457bd47.js';

const N = { one: [['The shopping is done.', 'Всё куплено.'], ['One thing to buy.', 'Нужно купить одну вещь.'], ['Two things to buy.', 'Нужно купить две вещи.'], ['Three things to buy.', 'Нужно купить три вещи.'], ['Four things to buy.', 'Нужно купить четыре вещи.'], ['Five things to buy.', 'Нужно купить пять вещей.'], ['Six things to buy.', 'Нужно купить шесть вещей.'], ['Seven things to buy.', 'Нужно купить семь вещей.'], ['Eight things to buy.', 'Нужно купить восемь вещей.'], ['Nine things to buy.', 'Нужно купить девять вещей.'], ['Ten things to buy.', 'Нужно купить десять вещей.'], ['A whole mountain to buy!', 'Покупок целая гора!']],
  rem: [['', ''], ['One reminder today.', 'Сегодня одно напоминание.'], ['Two reminders today.', 'Сегодня два напоминания.'], ['Three reminders today.', 'Сегодня три напоминания.'], ['Four reminders today.', 'Сегодня четыре напоминания.'], ['Five reminders today.', 'Сегодня пять напоминаний.'], ['So many reminders today!', 'Напоминаний сегодня много!']] };
const HELLO = { night: ['Still awake?', 'Не спится?'], morning: ['Good morning!', 'Доброе утро!'], day: ['Good afternoon!', 'Добрый день!'], evening: ['Good evening!', 'Добрый вечер!'] };
/** The weather in his words: [picture, sentence, how he shows it]. */
const SKY = { sun: [7, 'The sun is out!', 'Светит солнце!', 'sky'], clouds: [8, 'It is cloudy.', 'На улице облачно.', 'sky'], rain: [9, 'It is raining. Take an umbrella!', 'Идёт дождь. Возьмите зонтик!', 'sky'], snow: [10, 'It is snowing!', 'Идёт снег!', 'sky'], storm: [11, 'There is a storm outside. Take an umbrella!', 'На улице гроза. Возьмите зонтик!', 'big'], fog: [12, 'It is foggy outside.', 'На улице туман.', 'think'], wind: [13, 'It is very windy. Hold on tight!', 'Сильный ветер. Держитесь крепче!', 'big'] };
/** Things from the shopping list that he can call by name: words he was taught in the game are in capitals. */
const NAMES = [[/\begg/i, /яйц|яиц/i, 'Eggs.', 'Яйца.'], [/\bmilk\b/i, /молок/i, 'MILK', 'МОЛОКО'], [/\bbread|\bloaf|baguette/i, /хлеб|батон|багет/i, 'BREAD', 'ХЛЕБ'], [/\bbutter\b/i, /масло(?! *(раст|олив|подсол))/i, 'Butter.', 'Масло.'], [/cheese|sulguni/i, /сыр(?!о)|сулугуни/i, 'CHEESE', 'СЫР'], [/\bwater\b/i, /(^|\s)вод[аы](\s|$)/i, 'Water.', 'Вода.'], [/potato/i, /картоф|картош/i, 'Potatoes.', 'Картошка.'], [/onion/i, /(^|\s)лук(\s|$)/i, 'Onions.', 'Лук.'], [/chicken/i, /куриц|курин/i, 'Chicken.', 'Курица.'], [/coffee/i, /кофе/i, 'Coffee.', 'Кофе.'], [/\btea\b/i, /(^|\s)чай(\s|$)/i, 'TEA', 'ЧАЙ'], [/sugar/i, /сахар/i, 'Sugar.', 'Сахар.'], [/tomato/i, /помидор|томат/i, 'Tomatoes.', 'Помидоры.'], [/cucumber/i, /огурц|огурец/i, 'Cucumbers.', 'Огурцы.'], [/\bmeat\b|\bbeef\b|\bpork\b/i, /мяс|говядин|свинин/i, 'Meat.', 'Мясо.'], [/\brice\b/i, /(^|\s)рис(\s|$)/i, 'Rice.', 'Рис.'], [/pasta|macaroni|spaghetti/i, /макарон|паст[аы](\s|$)|спагет/i, 'Pasta.', 'Макароны.'], [/yog/i, /йогурт/i, 'Yogurt.', 'Йогурт.'], [/juice/i, /(^|\s)сок(\s|$)/i, 'Juice.', 'Сок.'], [/toilet/i, /туалетн/i, 'Toilet paper.', 'Туалетная бумага.'], [/\bapple/i, /яблок/i, 'APPLE', 'ЯБЛОКО'], [/banana/i, /банан/i, 'BANANA', 'БАНАН'], [/lemon/i, /лимон/i, 'LEMON', 'ЛИМОН'], [/\bfish\b|salmon|trout/i, /(^|\s)рыб|лосос|форел/i, 'FISH', 'РЫБА'], [/cookie|biscuit/i, /$^/, 'COOKIE', ''], [/carrot/i, /$^/, 'CARROT', ''], [/pizza/i, /пицц/i, 'PIZZA', 'ПИЦЦА'], [/cocoa/i, /какао/i, 'COCOA', 'КАКАО'], [/donut|doughnut/i, /пончик/i, 'DONUT', 'ПОНЧИК'], [/$^/, /арбуз/i, '', 'АРБУЗ'], [/$^/, /эскимо/i, '', 'ЭСКИМО']];
/** The pictures on the shelf (world/v1/talk.webp). */
const PIC = { day: 0, notes: 6, say: 14, buy: 1, rem: 2, bill: 3, dinner: 4, born: 5 };

/** What `ask` can do: d() · on() is it still his turn · all() does he know the whole alphabet · show(text) the words on the screen · speak(text or list) → seconds · act(move, options) · room() · hush() · notes() · cheer() · touch() · leave() */
export function talker(app, ask) {
  const { store, say, esc } = app, KEY = 'nest_talk', k = () => app.ru ? 1 : 0, on = () => dayOf(Date.now()), rest = s => new Promise(f => setTimeout(f, s * 1000)); let v = null, turn = 0, now = null, over = 0;
  const read = () => { if (!v) { try { const q = JSON.parse(store.get(KEY)); if (q && typeof q === 'object') v = q; } catch (e) {} v = v || { on: 0, n: 0, hi: 0 }; } return v; }, save = () => store.set(KEY, JSON.stringify(v)), T = L => L[k()];
  const few = (L, n) => T(L[Math.min(n, L.length - 1)]);
  /** At most six of the things to buy, by name. */
  const names = L => { const out = []; for (const n of L) { const q = NAMES.find(e => e[k()].test(n)), w = q && q[2 + k()]; if (w && !out.includes(w)) out.push(w); if (out.length > 5) break; } return out; };
  const nice = w => { const t = w.replace('.', ''); return /^[^a-zа-яё]+$/.test(t) ? t.charAt(0) + t.slice(1).toLowerCase() : t; };
  const card = (id, pic, text, go) => ({ id, pic, text, go });
  /** The whole day as he tells it: { t: what stands on the screen, say: what is heard when that is not the same, how or act: what he does, card: the picture that lights up }. */
  const plan = () => {
    const F = app.day(), L = [], add = (t, how, c, more) => L.push({ t, how, card: c, ...more }), hour = F.hour, sky = SKY[F.sky === 'partly' ? 'sun' : F.sky], cold = F.temp !== null && F.temp <= -1, hot = F.temp !== null && F.temp >= 30, deg = F.temp === null ? '' : `${Math.round(F.temp)}°`.replace('-', '−');
    add(T(HELLO[hour < 5 || hour > 22 ? 'night' : hour < 12 ? 'morning' : hour < 18 ? 'day' : 'evening']), 'wave', null, { act: 'wave' }); add(say('Here is our day.', 'Вот что у нас сегодня.'), 'open');
    const born = () => { const c = card('born', F.date.kind === 'birthday' ? PIC.born : PIC.day, F.date.name, () => app.open('rem', 'dates')), n = F.date.inDays; if (F.date.kind !== 'birthday') { if (!n) add(say('Today is a special day!', 'Сегодня особенный день!'), 'cheer', c); } else add(n === 0 ? say('Today is a birthday! Hooray!', 'Сегодня день рождения! Ура!') : n === 1 ? say('Tomorrow is a birthday!', 'Завтра день рождения!') : say('A birthday is coming soon.', 'Скоро день рождения.'), n ? 'belly' : 'cheer', c, n ? {} : { party: 1 }); };
    if (F.date && F.date.inDays < 2) born();
    if (sky && (F.light || !/sun|partly/.test(F.sky))) add(sky[1 + k()], sky[3], card('sky', sky[0], deg || say('Weather', 'Погода'), () => app.weather()));
    if (cold) add(say('It is freezing. Wear a hat!', 'Очень холодно. Наденьте шапку!'), 'wag', sky && F.light ? null : card('sky', 10, deg, () => app.weather()), { act: '' }); else if (hot) add(say('It is so hot. Drink some water!', 'Очень жарко. Пейте водичку!'), 'wag', sky ? null : card('sky', 7, deg, () => app.weather()));
    if (F.buy) { const n = F.buy.length, W = names(F.buy); add(few(N.one, n), n > 10 ? 'big' : n ? 'count' : 'cheer', n ? card('buy', PIC.buy, say(`${n} to buy`, `Купить: ${n}`), () => app.open('list')) : null, n && n < 11 ? { act: 'write' } : {}); if (W.length) add(W.map((w, i) => i ? nice(w).toLowerCase() : nice(w)).join(', ') + (n > W.length ? say(` and ${n - W.length} more`, ` и ещё ${n - W.length}`) : '') + '.', 'count', null, { say: W }); }
    if (F.rem?.length) add(few(N.rem, F.rem.length), 'open', card('rem', PIC.rem, F.rem.length === 1 ? F.rem[0] : say(`${F.rem.length} reminders`, `Напоминаний: ${F.rem.length}`), () => app.open('rem', 'plan')), { act: 'ring' });
    if (F.late?.length) add((F.late.length === 1 ? say('One bill is late.', 'Один счёт просрочен.') : say('Some bills are late.', 'Есть просроченные счета.')) + ' ' + say('Oh dear.', 'Ой-ой.'), 'sad', card('bill', PIC.bill, F.late[0], () => app.open('debts', 'bills'))); else if (F.due?.length) add(F.due[0].in ? say('There is something to pay tomorrow.', 'Завтра нужно кое-что оплатить.') : say('There is something to pay today.', 'Сегодня нужно кое-что оплатить.'), 'open', card('bill', PIC.bill, F.due[0].name, () => app.open('debts', 'bills')), { act: 'pay' });
    if (F.dinner !== null && hour < 22) add(F.dinner ? say('Dinner is planned.', 'Ужин уже выбран.') : say('What shall we have for dinner?', 'Что приготовим на ужин?'), F.dinner ? 'belly' : 'think', card('dinner', PIC.dinner, F.dinner || say('Dinner?', 'Ужин?'), () => app.open('meals')));
    if (F.notes) add(say('There is a new note on the fridge.', 'На холодильнике новая записка.'), 'open', card('note', PIC.notes, say('A new note', 'Записка'), () => ask.door()));
    if (F.date && F.date.inDays > 1) born();
    const busy = F.buy?.length || F.rem?.length || F.late?.length || F.due?.length; add(busy ? on() % 2 ? say('That is everything. You can do it!', 'Вот и всё. У вас всё получится!') : say('That is everything. I am right here if you need me.', 'Вот и всё. Если что, я рядом.') : say('Nothing else today. Let us play!', 'Больше никаких дел. Давайте играть!'), 'cheer', null, { last: 1 }); return L; };
  const button = (id, pic, text, more = '', cls = '') => `<button type="button" data-v="talk" data-id="${id}"${cls}><i class="tlk" style="--n:${pic}"></i><span>${esc(text)}</span>${more}</button>`;
  /** Says one thing after the other, with his hands and with the pictures that belong to it. False when something came in between. */
  const run = async (L, o = {}) => {
    const mine = ++turn; clearTimeout(over); now = { L, i: -1, cards: [], done: 0 };
    for (let i = 0; i < L.length; i++) {
      const s = L[i]; if (mine !== turn || !ask.on()) return false; now.i = i; ask.touch(); if (s.card) { now.cards.push(s.card); now.fresh = s.card.id; ask.room(); now.fresh = ''; } ask.show(s.t); const heard = await ask.speak(s.say || s.t); if (mine !== turn || !ask.on()) return false;
      const long = Math.max(heard || Math.max(1.5, .5 + s.t.length * .062), s.act === 'write' ? 1.6 : 0); if (s.party) ask.cheer(1); if (s.act) ask.act(s.act, {}); else ask.act('tell', { how: s.how, d: long + .35 }); await rest(long + (s.last ? .5 : .24)); }
    if (mine !== turn) return false; now.done = 1; ask.room(); if (!o.keep) over = setTimeout(() => { if (mine === turn) ask.leave(); }, 25000); return true; };
  /** With the voice of the phone, his glasses on: a list of { t: what is read, show: what stands on the screen, c: the colour of the sheet }. */
  const aloud = async L => {
    const mine = ++turn; clearTimeout(over); now = { L, i: -1, cards: [], aloud: 1 }; ask.room();
    for (let i = 0; i < L.length; i++) { const s = L[i]; if (mine !== turn || !ask.on()) return false; now.i = i; ask.touch(); ask.show(s.show || s.t, s.n); if (!i) ask.act('recite', { c: s.c, door: ask.near() }); await rest(i ? .25 : .55); if (mine !== turn) return false; ask.mouth(1); await ask.voice.say(s.t); ask.mouth(0); if (mine !== turn) return false; await rest(.45); }
    if (mine !== turn) return false; now = null; ask.quiet(); ask.room(); over = setTimeout(() => { if (mine === turn) ask.leave(); }, 15000); return true; };
  const notes = () => ask.notes().filter(n => ask.voice.can(n.text)).slice(0, 5);
  const line = n => ({ t: (app.isMe(n.by) || !n.by ? '' : ask.voice.of(n.text) === 'ru' ? `${n.by} пишет: ` : ask.voice.of(n.text) === 'en' ? `${n.by} writes: ` : '') + n.text, show: (n.by ? n.by + ': ' : '') + n.text, c: ask.paper(n), n });
  return {
    /** Can he speak? Then what waits today: 1 as long as the day has not been told. */
    get can() { return ask.all(); }, get waits() { return !ask.all() ? null : read().on === on() ? 0 : 1; }, get running() { return !!now && !now.done; }, get first() { return ask.all() && !read().hi; },
    /** The great moment: he knows every letter. */
    async hello() { read().hi = 1; save(); ask.cheer(0); return run([{ t: say('I can speak! I can really speak!', 'Я умею говорить! По-настоящему!'), how: 'cheer' }, { t: say('Every single letter! Thank you for teaching me.', 'Все буквы до единой! Спасибо, что научили меня!'), how: 'me' }, { t: say('Now I can tell you about our day.', 'Теперь я могу рассказать про наш день.'), how: 'open' }], { keep: 1 }).then(ok => { if (ok) { now = null; ask.room(); } return ok; }); },
    async day() { if (!ask.all()) return; read(); const L = plan(); if (v.on !== on()) { v.on = on(); v.n++; save(); } return run(L); },
    async read(n) { const L = n ? [n] : notes(); if (!L.length) return false; const ok = await aloud(L.map(line)); if (ok && !n) ask.seen(); return ok; }, say(t) { return aloud([{ t, show: t, c: '#FFF4DC' }]); },
    stop() { if (!now) return; turn++; now = null; clearTimeout(over); ask.voice.stop(); ask.mouth(0); ask.quiet(); },
    /** On the shelf: first what he can tell, then what the day brings, picture by picture. */
    tiles() {
      const n = notes().length, any = ask.voice.can(); if (now?.aloud) return button('stop', now.L[0].n ? PIC.notes : PIC.say, say('Stop', 'Хватит'));
      if (now && !now.cards.length && !now.done) return button('day', PIC.day, say('Our day', 'Наш день'), '', ' class="lit"'); /* he has only just begun */
      if (now && now.cards.length) return now.cards.map(c => button('c:' + c.id, c.pic, c.text, '', now.fresh === c.id ? ' class="lit"' : '')).join('') + (now.done ? button('day', PIC.day, say('Once more', 'Ещё раз')) : '');
      return button('day', PIC.day, say('Our day', 'Наш день'), read().on === on() ? '' : '<em>1</em>') + (n ? button('notes', PIC.notes, say('Notes', 'Записки'), `<em>${n}</em>`) : '') + (any ? button('say', PIC.say, say('Say it', 'Скажи')) : ''); },
    tap(id) { if (id.slice(0, 2) === 'c:') { const c = now?.cards.find(q => 'c:' + q.id === id); if (c) { this.stop(); ask.leave(); c.go(); } return; } if (id === 'stop') { this.stop(); return ask.room(); } if (id === 'day') return this.day(); if (id === 'notes') return this.read(); if (id === 'say') return ask.ask(); },
    /** For tests. */
    get state() { return { v: read(), now, plan: plan() }; } };
}
