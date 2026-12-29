// The five presents under the Christmas tree. Until New Year Domo only shakes them and guesses; from the first of January everybody may open each of them once, on their own phone.
// Here are the rules, what he says, the letter and the star with the luck in it. The boxes and his two moves are in domo-gift.js.
import { dayOf, shuffle } from './finds-c9802eab.js';

/** What he hears when he shakes them: red, tall, orange, blue, and the one with the ears. */
const GUESS = [['Rattle, rattle. Building blocks?', 'Гремит. Может, кубики?'], ['Light as a feather. A letter?', 'Лёгкий как пёрышко. Письмо?'], ['Sniff, sniff. It smells of gingerbread!', 'Нюх-нюх. Пахнет пряником!'], ['So small, and it jingles.', 'Такой маленький, а звенит.'], ['Something rolls in there. And it has ears!', 'Там что-то катается. И у неё ушки!']];
/** What comes out. */
const OUT = [['Look up! Happy New Year!', 'Смотрите вверх! С Новым годом!'], ['A letter for you!', 'Письмо для вас!'], ['Gingerbread. It looks like me!', 'Пряник. Похож на меня!'], ['A star, and it is full of luck!', 'Звезда, а в ней удача!'], ['This one is for the cat!', 'А это котику!']];
/** Tapped once more when it is open. */
const EMPTY = { 2: ['Only crumbs left. They were good crumbs.', 'Остались одни крошки. Вкусные.'], 4: ['The cat has moved in there.', 'Туда уже вселился котик.'] };
/** The sound of each, shaken: name, how loud, how high. */
const RATTLE = [['rattle1|rattle2', .75, 1], ['page1|page2', .4, 1.25], ['cloth', .5, .85], ['bell', .22, 1.7], ['wool1|wool2', .8, .9]];
/** Luck for a year. Everybody in the family gets another one, and keeps it. */
const LUCK = [
  ['A trip you will still talk about in ten years.', 'Поездка, о которой вы будете рассказывать и через десять лет.'], ['Every sock finds its partner.', 'У каждого носка найдётся пара.'], ['The bread comes out right the first time.', 'Хлеб получится с первого раза.'],
  ['Sunshine on Saturdays, rain on Mondays.', 'По субботам солнце, а дождь только по понедельникам.'], ['Somebody you miss calls first.', 'Тот, по кому вы скучаете, позвонит первым.'], ['Nothing but green lights on the way home.', 'По дороге домой только зелёный свет.'],
  ['Your best idea comes in the shower, and you remember it.', 'Лучшая идея придёт в душе, и вы её не забудете.'], ['All the tangerines are sweet.', 'Все мандарины окажутся сладкими.'], ['You will laugh until your belly hurts, at least twice a week.', 'Смеяться до слёз, не реже двух раз в неделю.'],
  ['Money in the pocket of last winter’s coat.', 'Деньги в кармане прошлогоднего пальто.'], ['A new friend, possibly with four paws.', 'Новый друг, возможно с четырьмя лапами.'], ['Nothing boils over: not the milk, and not you.', 'Ничего не убежит: ни молоко, ни терпение.']];

/** `ask`: d(), calm, here() can he do it now, act(name, options), tell(text, ms), fx, voice, load(pack), feel, cheer(seconds), toy(place) the wool goes to the cat, snack(food, n) goes on his shelf, name() who is looking, facts() what he has done so far, room() the shelf is drawn again. */
export function presents(app, ask) {
  const { store, say, SCN } = app, KEY = 'nest_gifts', ru = () => app.ru ? 1 : 0, today = () => dayOf(Date.now()), ALL = GUESS.length; let busy = 0, wish = -1, seen = null, turn = 0;
  /** The winter a day belongs to: the year of its New Year. */
  const winter = () => new Date(Date.now() + 183 * 864e5).getFullYear();
  const read = () => { let v = null; try { v = JSON.parse(store.get(KEY)); } catch (e) {} return v && v.y === winter() && Array.isArray(v.o) ? v : { y: winter(), o: [], h: 0 }; }, keep = v => store.set(KEY, JSON.stringify(v));
  /** From the first of January on. Whoever puts the tree away before that opens them on its last day. While the holidays are only tried out in the menu, they stay shut. */
  const may = () => { const t = new Date(), md = String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'), F = SCN.feast || {}; return !!SCN.yule && !F.trial && (F.to >= F.from ? md === F.to : t.getMonth() < 6); };
  const nights = () => { const t = new Date(), F = SCN.feast || {}, [m, q] = (F.to >= F.from ? F.to : '01-01').split('-').map(Number), at = new Date(F.to >= F.from ? t.getFullYear() : winter(), m - 1, q); return Math.max(1, Math.round((at - new Date(t.getFullYear(), t.getMonth(), t.getDate())) / 864e5)); };
  const notYet = () => { const n = nights(); return n > 40 ? say('Not before New Year!', 'Только на Новый год!') : n === 1 ? say('Not yet! Only one more night.', 'Ещё рано! Осталась одна ночь.') : say(`Not yet! ${n} more nights.`, `Ещё рано! ${app.plural(n, 'Осталась', 'Осталось', 'Осталось')} ${n} ${app.plural(n, 'ночь', 'ночи', 'ночей')}.`); };
  const closed = () => { const { o } = read(); return Array.from({ length: ALL }, (_, i) => i).filter(i => !o.includes(i)); };
  const over = name => new Promise(ok => { const from = Date.now(), w = setInterval(() => { if (ask.d()?.act?.name !== name || Date.now() - from > 26000) { clearInterval(w); ok(); } }, 60); }), rest = ms => new Promise(ok => setTimeout(ok, ms));

  // ---------- what is in them ----------
  function letter() {
    const f = ask.facts(), n = ask.name(), L = []; if (f.finds) L.push(app.ru ? `принёс домой ${f.finds} ${app.plural(f.finds, 'находку', 'находки', 'находок')}` : `brought home ${f.finds} ${f.finds === 1 ? 'find' : 'finds'}`); if (f.letters) L.push(app.ru ? `выучил ${f.letters} ${app.plural(f.letters, 'букву', 'буквы', 'букв')}` : `learned ${f.letters} ${f.letters === 1 ? 'letter' : 'letters'}`); if (f.friends) L.push(app.ru ? `подружился с ${f.friends} ${app.plural(f.friends, 'зверем', 'зверями', 'зверями')}` : `made ${f.friends} ${f.friends === 1 ? 'friend' : 'friends'} in the woods`);
    const did = L.length > 1 ? L.slice(0, -1).join(', ') + say(' and ', ' и ') + L[L.length - 1] : L[0];
    app.sheet(`<div class="dmail"><i class="dmails" aria-hidden="true"></i><h3>${say('Hello', 'Привет')}${n ? ', ' + app.esc(n) : ''}!</h3><p>${say('A new year begins, so I wrote you a letter. I practised the capital letters all week.', 'Начинается новый год, и я написал вам письмо. Заглавные буквы тренировал всю неделю.')}</p>${did ? `<p>${say(`So far I have ${did}. The cat helped by sleeping next to it.`, `Я уже ${did}. Котик помогал: спал рядом.`)}</p>` : ''}<p>${say('I wish you warm evenings, sweet tangerines, and somebody who asks how your day was. If nobody does, I will.', 'Желаю вам тёплых вечеров, сладких мандаринов и чтобы кто-нибудь спрашивал, как прошёл день. Если никто не спросит, спрошу я.')}</p><p>${say('Thank you for having me.', 'Спасибо, что я живу у вас.')}</p><b>${say('Your Domo', 'Ваш Домо')}</b></div>`, [{ label: say('Thank you, Domo', 'Спасибо, Домо'), main: true, fn: () => { app.close(); ask.act('love'); } }]);
  }
  function luck() {
    const who = String(ask.name() || ''), y = read().y, F = ask.family(), at = Math.max(0, F.indexOf(who)), L = shuffle(LUCK, 'luck' + y), l = L[at % L.length][ru()];
    app.sheet(`<div class="fnd luck"><div class="fnp"><svg viewBox="0 0 120 120" aria-hidden="true"><path d="M60 15l13.200 28.400 31.100 3.700-23 21.300 6.100 30.700L60 83.800 32.600 99.100l6.100-30.700-23-21.300 31.100-3.700z"/></svg></div><p class="fnn">${say(`Your luck for ${y}`, `Ваша удача на ${y} год`)}</p><p class="fnl">${l}</p><small>${say('It counts from today and does not expire.', 'Действует с сегодняшнего дня, срока годности нет.')}</small></div>`, [{ label: say('I’ll take it', 'Беру'), main: true, fn: () => { app.close(); ask.act('love'); } }]);
  }
  /** After the box is open. `at`: where the thing was, in his world. */
  async function give(i) {
    if (i === 0) { ask.tell(OUT[0][ru()], 5200); ask.cheer(7); }
    else if (i === 1) { if (!app.busy()) letter(); }
    else if (i === 2) { ask.snack('ginger', 2); if (ask.here() && !ask.calm) { ask.act('eat', { food: 'ginger' }); await over('eat'); } ask.tell(say('Two more are on my shelf. For later!', 'Ещё два лежат на моей полке. На потом!'), 4200); }
    else if (i === 3) { if (!app.busy()) luck(); }
    if (!closed().length && i !== 1 && i !== 3) setTimeout(() => ask.tell(say('That was the last one. The cat gets the boxes.', 'Это был последний. Коробки достанутся котику.'), 5200), i === 0 ? 7600 : 5200);
    ask.room();
  }
  const opened = i => { const v = read(); if (v.o.includes(i)) return; v.o.push(i); keep(v); app.paint?.(); };
  async function open(i) {
    const d = ask.d(); busy = 1;
    try {
      if (!d?.gifts || ask.calm || !ask.here()) { opened(i); d?.gifts?.set(read().o); ask.feel('ok'); if (d) d.dirty = true; return void await give(i); }
      ask.load('yule'); ask.load('hobby'); if (i === 4) ask.load('pets'); if (d.astray) await Promise.race([d.home(true), rest(5000)]).catch(() => 0);
      await Promise.race([Promise.all([d.gifts.prize(i), i === 2 ? d.taste('ginger') : 0]), rest(3500)]).catch(() => 0); await Promise.race([d.ready(), rest(1200)]); if (!ask.here()) return;
      ask.tell(''); d.stop(); ask.act('gift', { i }); await over('gift'); if (read().o.includes(i)) { if (i === 1 || i === 3) await rest(150); await give(i); }
    } finally { busy = 0; }
  }
  async function shake(i) {
    const d = ask.d(); if (ask.calm || !d?.gifts) return ask.tell(`${GUESS[i][ru()]} ${notYet()}`, 5200); if (!ask.here()) return d.gifts.rattle(i);
    busy = 1; try { ask.load('yule'); ask.load('hobby'); if (i === 4) ask.load('pets'); if (d.astray) await Promise.race([d.home(true), rest(5000)]).catch(() => 0); if (!ask.here()) return; ask.tell(''); d.stop(); ask.act('guess', { i }); await over('guess'); } finally { busy = 0; }
  }
  const again = i => { if (i === 0) { ask.tell(say('Once more? Gladly!', 'Ещё раз? С радостью!'), 3000); ask.cheer(4); } else if (i === 1) letter(); else if (i === 3) luck(); else { ask.d()?.gifts?.rattle(i, .6); ask.tell(EMPTY[i][ru()], 3600); } };

  return {
    /** How many wait, or null as long as they stay shut. */ get left() { return may() ? closed().length : null; },
    get busy() { return !!busy; },
    tap(i) { ask.feel('light'); if (busy) { /* his hands are full: this one is next */ if (wish < 0) { const w = setInterval(() => { if (busy) return; clearInterval(w); const n = wish; wish = -1; if (n >= 0 && ask.here()) this.tap(n); }, 250); } wish = i; return void ask.d()?.gifts?.rattle(i, .6); } const v = read(); v.h = today(); keep(v); /* whoever has found them needs no hint */ if (read().o.includes(i)) again(i); else if (may()) open(i); else shake(i); },
    /** From the list of the day: the next one that is still shut. */
    next() { const c = closed(); this.tap(c.length ? c[0] : 1); },
    /** What his moves report. */
    heard(what, i) {
      const d = ask.d(), pan = -.3; if (what === 'rattle') { const [n, v, rate] = RATTLE[i]; ask.fx(n, { v, rate: rate * (.94 + Math.random() * .12), pan: ask.d()?.act ? -.12 : pan }); }
      else if (what === 'grab') ask.fx('pat1|pat2', { v: .4, rate: 1.15, pan }); else if (what === 'down') ask.fx('snow1|snow3', { v: .45, pan }); else if (what === 'lid') ask.fx('snow2', { v: .35, rate: 1.2, pan });
      else if (what === 'guess') { ask.tell(GUESS[i][ru()], 2600); } else if (what === 'no') { ask.tell(notYet(), 4200); ask.feel('soft'); }
      else if (what === 'open') { opened(i); ask.feel('ok'); ask.fx('lid', { v: .8 }); ask.fx('twinkle', { v: .55, wait: .08 }); if (i) setTimeout(() => ask.tell(OUT[i][ru()], 3000), 650); }
      else if (what === 'prize') { if (i === 0) ask.fx('throw', { v: .4, rate: .7 }); else if (i === 4) { ask.toy(arguments[2]); } else if (i === 3) ask.fx('twinkle', { v: .4, rate: 1.3 }); } },
    /** The boxes are new, or it is another day: those that are open lie open. */
    lay() { const g = ask.d()?.gifts; if (g && g !== seen) { seen = g; turn = 0; } if (g && turn !== today() && !busy) { turn = today(); g.set(read().o); } },
    /** Once a winter he shows them, and from New Year on once a day, as long as one is left. */
    look() {
      const d = ask.d(), v = read(); if (busy || !d?.gifts || !SCN.yule || (SCN.feast || {}).trial || v.h === today()) return false; const c = closed(), yes = may(); if (yes ? !c.length : v.h) return false; v.h = today(); keep(v); if (!ask.calm) ask.d().gifts.rattle(yes ? c[0] : 0, .8);
      ask.tell(yes ? c.length === ALL ? say('It is time! Which present shall I open?', 'Пора! Какой подарок откроем?') : say(`${c.length} ${c.length === 1 ? 'present is' : 'presents are'} still shut.`, `${app.plural(c.length, 'Остался', 'Осталось', 'Осталось')} ещё ${c.length} ${app.plural(c.length, 'подарок', 'подарка', 'подарков')}.`) : say('Presents! I promised not to look inside.', 'Подарки! Я обещал не подглядывать.'), 5600); return true; } };
}
