// The letters Domo learns and the words he makes of them: what hides today, what he knows already, what he says about it, the page in the album.
// The clay letters, the balloons and his moves are in domo-letters.js, his recorded voice in domo-sound.js (world/s5).
import { dayOf, shuffle } from './finds-97795bb8.js';

/** Three letters a day: two hide around him, the third is won with the balloons. In this order every day brings at least two new words. */
const ORDER = { en: 'MAPBELNOWCHTKRSDFUIJQGXZVY', ru: 'МАПДКОЛТУБИНГЕРВЗСЁЖЦЙЧЮФЫЯХШЬЩЪЭ' }, SHEET = { en: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', ru: 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ' };
/** New words a day, how often a letter has to be caught. */
const WORDS_A_DAY = 3, CATCH = 3;
/** Where letters hide, and what he says when nobody has seen one yet. */
const WHERE = {
  front: ['Look, something is lying at my feet.', 'Смотрите, у моих ног что-то лежит.'], behind: ['I think there is something behind me.', 'Кажется, у меня за спиной что-то есть.'],
  post: ['There is something on my lamp post.', 'На моём фонаре что-то висит.'], fir: ['There is something on my Christmas tree.', 'На моей ёлке что-то висит.'], roof: ['Is there something on my roof?', 'У меня на крыше что-то лежит?'], sky: ['A balloon! What is hanging from it?', 'Воздушный шарик! А что на нём висит?'] };
/** The words: his riddle, and what he does when he can say it (deed in scene.js). */
const WORDS = {
  en: [['MAMA', 'She hugs you first and asks later.', 'love'], ['PAPA', 'He opens every jar and says it was easy.', 'love'],
    ['BALL', 'It is round and never sits still.', 'game:ball'], ['LAMP', 'It stands next to me and glows.', 'lamp'], ['APPLE', 'Red, round, and it crunches.', 'eat:apple'],
    ['MOON', 'A night light for everybody.', 'wear:night'], ['BANANA', 'Yellow, and I use it as a telephone.', 'eat:banana'], ['LEMON', 'Yellow, and so sour!', 'eat:lemon'], ['WOW', 'You say it when the fireworks start.', 'fire'], ['NO', 'Not yes, but…', 'no'], ['OWL', 'It sleeps all day and asks “who?” at night.', 'pal:owl'],
    ['TEA', 'Hot, in a cup, and very cozy.', 'cozy:tea'], ['CAT', 'It purrs and thinks it is the boss.', 'cat:cuddle'], ['HAT', 'I wear it on my roof.', 'wear:any'], ['COCOA', 'Sweet, hot, and it leaves a moustache.', 'eat:cocoa'], ['HELLO', 'The first thing I say to you.', 'wave'], ['HOME', 'It looks like me, and it is the best place to be.', 'love'],
    ['SNOW', 'White, cold, and made for throwing.', 'snow'], ['STAR', 'It is far away and still winks at me.', 'fire'], ['BOOK', 'Full of stories, and it never needs charging.', 'cozy:read'], ['CARROT', 'Orange, and every bunny wants it.', 'eat:carrot'], ['CHEESE', 'People say it when I take their picture.', 'eat:cheese'], ['SLEEP', 'I do it at night, with a tiny snore.', 'nap'],
    ['SUN', 'It wakes me up every morning.', 'wear:summer'], ['DONUT', 'A cake with nothing in the middle.', 'eat:donut'], ['BREAD', 'It is best when it is still warm.', 'eat:bread'], ['DANCE', 'What my feet do when they hear music.', 'cozy:dance'], ['DUCK', 'It is fluffy and always a little wet.', 'pal:duck'], ['BUBBLE', 'Round, shiny, and gone when you touch it.', 'game:bubbles'],
    ['MILK', 'White, and it gives the cat a moustache.', 'cat:milk'], ['COOKIE', 'One is never enough.', 'eat:cookie'], ['FISH', 'The cat dreams about it.', 'cat:fish'], ['KISS', 'You give it away and still have it.', 'love'], ['QUACK', 'What a duck says.', 'pal:duck'],
    ['PIZZA', 'Round, in a square box, cut into triangles.', 'eat:pizza'], ['GUITAR', 'Six strings and a lot of patience.', 'cozy:strum'], ['JUGGLE', 'Three things in the air, none on the floor.', 'cozy:juggle'], ['FROG', 'It is green and loves the rain.', 'pal:frog'], ['HUG', 'It only works with two.', 'cat:cuddle'], ['XMAS', 'Lights, presents and a tree.', 'wear:tree'],
    ['PARTY', 'Confetti, hats and everybody you like.', 'party'], ['YAY', 'You shout it when it worked.', 'party'], ['YES', 'Not no, but…', 'tick'], ['LOVE', 'The more you give, the more there is.', 'love'], ['FIVE', 'As many fingers as you have on one hand.', 'game:five']],
  ru: [['МАМА', 'Сначала обнимет, а потом спросит.', 'love'], ['ПАПА', 'Откроет любую банку и скажет, что было легко.', 'love'],
    ['ДОМ', 'Он похож на меня, и лучше места нет.', 'love'], ['КАКАО', 'Сладкое, горячее и оставляет усы.', 'eat:cocoa'], ['ДА', 'Не «нет», а…', 'tick'],
    ['КОТ', 'Мурчит и думает, что он тут главный.', 'cat:cuddle'], ['ЛАМПА', 'Светит, когда темно.', 'lamp'], ['МОЛОКО', 'Белое, и от него у кота усы.', 'cat:milk'], ['УТКА', 'Крякает и всегда немножко мокрая.', 'pal:duck'],
    ['БАНАН', 'Жёлтый, и по нему можно позвонить.', 'eat:banana'], ['ЛИМОН', 'Жёлтый и такой кислый!', 'eat:lemon'], ['ЛУНА', 'Ночник сразу для всех.', 'wear:night'], ['ОБНИМИ', 'Скажите это, когда хочется тепла.', 'cat:cuddle'],
    ['КНИГА', 'В ней полно историй, а заряжать её не надо.', 'cozy:read'], ['ГИТАРА', 'Шесть струн и много терпения.', 'cozy:strum'], ['УРА', 'Так кричат, когда получилось.', 'party'], ['НЕТ', 'Не «да», а…', 'no'], ['ДРУГ', 'С ним и помолчать хорошо.', 'game:five'],
    ['АРБУЗ', 'Зелёный снаружи, красный внутри, а косточки летят во все стороны.', 'eat:melon'], ['СНЕГ', 'Белый, холодный, и им здорово кидаться.', 'snow'], ['ЗВЕЗДА', 'Она далеко-далеко, а мне подмигивает.', 'fire'], ['ПРИВЕТ', 'Это я говорю вам первым делом.', 'wave'], ['СОВА', 'Днём спит, а ночью ухает.', 'pal:owl'], ['СОН', 'Он приходит, когда закроешь глаза.', 'nap'],
    ['ТАНЕЦ', 'Вот что бывает, когда ноги услышали музыку.', 'cozy:dance'], ['ПИЦЦА', 'Круглая, коробка квадратная, а куски треугольные.', 'eat:pizza'], ['ЁЛКА', 'Зимой и летом одним цветом.', 'wear:tree'], ['ЁЖИК', 'Маленький, колючий и смешно фыркает.', 'pal:hedgehog'], ['СОЛНЦЕ', 'Оно будит меня каждое утро.', 'wear:summer'],
    ['ЧАЙ', 'Горячий, в чашке и очень уютный.', 'cozy:tea'], ['ПОНЧИК', 'Вкусный, а в середине ничего нет.', 'eat:donut'], ['ЛЮБЛЮ', 'Самое тёплое слово на свете.', 'love'], ['ЗАЙКА', 'Длинные уши, короткий хвост.', 'pal:bunny'], ['САЛЮТ', 'Бах, и всё небо в огоньках!', 'fire'],
    ['МЯЧ', 'Круглый и не умеет стоять на месте.', 'game:ball'], ['ЯБЛОКО', 'Круглое, красное и хрустит.', 'eat:apple'], ['СЫР', 'Жёлтый, с дырками. Его любят мыши и я.', 'eat:cheese'], ['РЫБА', 'Кот видит её во сне.', 'cat:fish'], ['ПУЗЫРИ', 'Круглые, блестят. Тронешь, и нет их.', 'game:bubbles'],
    ['ХЛЕБ', 'Вкуснее всего, пока тёплый.', 'eat:bread'], ['ШАПКА', 'Я ношу её на крыше.', 'wear:any'], ['ФОНАРЬ', 'Стоит рядом со мной и светит.', 'lamp'], ['ПЯТЬ', 'Столько пальцев на одной руке.', 'game:five'],
    ['БОРЩ', 'Красный, горячий, и к нему сметана.', 'cook'], ['СЪЕЛ', 'Куда делось печенье? Я его…', 'eat:cookie'], ['ЭСКИМО', 'Мороженое на палочке, в шоколаде.', 'eat:ice']] };

export const BOOK = { ORDER, SHEET, WORDS, WHERE };

/** `ask`: d() Domo or null, visiting(), quiet() nobody needs him, act, words(text) what he says to somebody who is with him, bub(text, ms) the same on Today, voice(name, o) his recorded voice, fx, load(sound pack), feel, room() the shelf is painted again, on(game) is it still being played, over() a game has ended, edge() where the buttons over the sky begin (css px), deed(what) what a word makes him do, cheer(). */
export function letters(app, ask) {
  const { store, say } = app, KEY = 'nest_abc', since = Date.now(); let all = null, coming = 0, game = null, now = null, prev = '', asked = null;
  const lang = () => app.ru ? 'ru' : 'en', order = () => ORDER[lang()], today = () => dayOf(Date.now()), save = () => store.set(KEY, JSON.stringify(all));
  const read = () => { if (!all) { try { all = JSON.parse(store.get(KEY)); } catch (e) {} if (!all || typeof all !== 'object') all = {}; } const k = lang(), v = all[k]; return v && typeof v.got === 'string' && Array.isArray(v.hid) && v.words ? v : (all[k] = { on: 0, got: '', hid: [], win: '', words: {} }); };
  const lies = h => WHERE[h.where === 'post' && ask.d().yule ? 'fir' : h.where]; // in the holidays the tree stands where the lamp post stood
  /** The next one in the row that is neither known nor waiting somewhere. */
  const next = v => [...order()].find(c => !v.got.includes(c) && v.win !== c && !v.hid.some(h => h[0] === c)) || '';
  /** A new day fills up what has been found. What nobody found stays where it is, and days without a visit cost nothing. */
  const fill = () => { const v = read(), on = today(); if (v.on === on) return v; const L = v.on ? shuffle(Object.keys(WHERE), lang() + on) : ['front', 'behind']; v.on = on; while (v.hid.length < 2) { const c = next(v), w = L.find(q => !v.hid.some(h => h[1] === q)); if (!c || !w) break; v.hid.push([c, w]); } v.win = v.win || next(v); save(); return v; };
  const learnt = (v, ch) => { if (!v.got.includes(ch)) v.got += ch; v.hid = v.hid.filter(h => h[0] !== ch); if (v.win === ch) v.win = ''; save(); };
  const can = v => WORDS[lang()].filter(([w]) => !v.words[w] && [...w].every(c => v.got.includes(c))), done = v => Object.values(v.words).filter(t => t === v.on).length, fresh = v => Math.max(0, Math.min(WORDS_A_DAY - done(v), can(v).length));
  const tell = (t, ms) => ask.visiting() ? ask.words(t) : ask.bub(t, ms), glyph = (c, k = lang()) => `<i class="ltr ltr-${k}" style="--n:${SHEET[k].indexOf(c)}"></i>`;
  const many = n => say(`${n} letter${n > 1 ? 's' : ''}`, `${n} ${app.plural(n, 'букву', 'буквы', 'букв')}`);
  /** What he says about a new letter. */
  const count = (v, ch) => v.got.length === 1 ? say(`${ch}! My very first letter!`, `${ch}! Моя самая первая буква!`) : v.got.length === order().length ? say('Every single letter! Thank you for teaching me.', 'Все буквы до единой! Спасибо, что научили меня!') : fresh(v) ? ask.visiting() ? say(`${ch}! I know ${many(v.got.length)} now. Shall we make a word?`, `${ch}! Я знаю уже ${many(v.got.length)}. Сложим слово?`) : say(`${ch}! That is enough for a word. Come and visit me!`, `${ch}! Уже хватит на слово. Загляните ко мне!`) : say(`${ch}! I know ${many(v.got.length)} now.`, `${ch}! Я знаю уже ${many(v.got.length)}.`);
  const said = (ch, isNew) => { const v = { ...read() }; v.got = [...v.got].filter(c => !row.some(h => h.ch === c)).join(''); /* those that still wait are not in the number yet */ tell(isNew ? count(v, ch) : say(`Right! That is ${ch}.`, `Верно! Это ${ch}.`), 5200); if (isNew && v.got.length === order().length) { ask.cheer(); ask.whole(); } if (ask.visiting()) ask.room(); };
  /** The letter he is looking for, on his glass and aloud. */
  const show = () => { if (!game) return; game.at = Date.now(); ask.act('utter', { text: game.want }); };
  const end = () => { const q = now; if (!q) return; now = null; const n = Object.keys(read().words).length; ask.over(); ask.words(!q.isNew ? say('I still know it!', 'Помню, помню!') : n === 1 ? say('My very first word!', 'Моё самое первое слово!') : say(`I can say ${n} words now.`, `Я умею говорить уже ${n} ${app.plural(n, 'слово', 'слова', 'слов')}.`)); setTimeout(() => ask.visiting() && ask.deed(q.deed), 1900); };

  /** The sentences on the page of the album: how many he can say already, and a few of them to listen to. Until he can say any, one shows how he will sound. */
  const lines = A => {
    const box = A?.querySelector('.abcl'), T = ask.speech(), c = box && T.count; if (!box) return; if (!c) { const w = T.table(); if (w && !box.dataset.w) { box.dataset.w = 1; w.then(() => box.isConnected && T.count && lines(A)); } return; }
    const many = t => Math.min(3, t.split(' ').length), L = c[0] ? shuffle(T.all(), 'lines' + today()).sort((a, b) => many(b) - many(a)).slice(0, 8) : [], /* whole sentences first, single words only when he has nothing else */ full = c[0] >= c[1], chip = t => `<button type="button" data-say="${app.esc(t)}">${app.esc(t)}</button>`;
    box.innerHTML = `<h4>${say('My sentences', 'Мои предложения')}</h4><p class="grt">${!c[0] ? say('When he knows enough letters he will speak in whole sentences. This is how that will sound:', 'Когда букв хватит, он заговорит целыми предложениями. Вот как это будет звучать:') : full ? say('He can say everything now: your day, the notes on the fridge, and whatever you type for him. All of it is under Play.', 'Теперь он умеет говорить всё: расскажет про ваш день, прочтёт записки и скажет то, что вы напишете. Это в разделе «Играть».') : say(`He can say ${c[0]} of ${c[1]}. With every letter there are more, and when he knows them all he tells you about your day.`, `Он умеет говорить ${c[0]} из ${c[1]}. С каждой буквой их больше, а когда узнает все, расскажет вам про ваш день.`)}</p><div class="abcw">${(L.length ? L : [say('I can speak!', 'Я умею говорить!')]).map(chip).join('')}</div>`; };

  /** Found while he is still learning another: it counts at once, waits where it is, and comes next. */
  const row = [], learns = () => { const d = ask.d(); return d?.act?.name === 'learn' || d?.later?.name === 'learn'; };
  const up = () => { const d = ask.d(); if (!row.length || !d?.abc) return; if (learns()) return void setTimeout(up, 220); if (!ask.here()) return void (row.length = 0); /* he is not to be seen any more; it has counted long ago */ const h = row.shift(); if (h.held || !d.abc.hid.includes(h)) return up(); ask.load('abc-' + lang()); ask.bub('', 0); ask.act('learn', { ch: h.ch, h }); if (row.length) setTimeout(up, 220); };

  return {
    /** Does he know every letter of this text? Is this one of his words, and has he any? Does he know the whole alphabet? */
    knows(t) { const got = read().got; return [...t.toUpperCase()].every(c => got.includes(c) || !SHEET[lang()].includes(c)); }, word: w => !!read().words[w], get wordy() { return Object.keys(read().words).length > 0; }, get all() { return read().got.length >= order().length; },
    /** Looks after the letters around him: those of today, in the language of the page; a hat pushes the one on his roof elsewhere. */
    turn() {
      const d = ask.d(); if (!d?.letters) return; const v = fill(); if (!d.abc) { if (coming || !v.hid.length || Date.now() - since < 3500 || document.hidden) return; coming = 1; d.letters().catch(e => console.warn('No letters:', e.message)).then(() => { coming = 0; }); return; }
      if (/^learn$/.test(d.act?.name) || d.later?.name === 'learn') return; const hat = d.wear.suit || d.wear.party, spare = Object.keys(WHERE).find(w => w !== 'roof' && !v.hid.some(h => h[1] === w)); d.abc.hide([...v.hid.map(([c, w]) => [c, w === 'roof' && hat ? spare : w]), ...row.map(h => [h.ch, h.where])]);
      if (v.hid.length && ask.near() && !navigator.connection?.saveData) ask.load('abc-' + lang()); /* somebody is here and a letter waits: his first word must not come late */
      if (game && !d.act && Date.now() - game.at > 11000) show();
    },
    /** Once a day, when nobody has seen the letters yet. */
    tell() { const d = ask.d(), v = read(); if (v.told === v.on || !d?.abc) return false; const h = d.abc.hid.find(q => q.vis > .95); if (!h) return false; v.told = v.on; save(); d.abc.stir(h); tell(v.got ? say(...lies(h)) : say('I would love to learn to speak. Can you find a letter?', 'Я так хочу научиться говорить! Найдёте букву?'), 6500); return true; },
    /** The one under the finger. It counts at once, whatever comes in between. */
    tap(h) { const d = ask.d(); if (!d?.abc || !h || h.held || row.includes(h)) return; ask.feel('light'); learnt(read(), h.ch); row.push(h); if (row.length > 1 || learns()) { d.abc.stir(h); ask.fx('plink', { v: .4, rate: 1.2 }); } up(); },
    /** Everything is won today, but something still hides: he says where, and asked once more he fetches it himself. Otherwise nothing. */
    hint() { const v = fill(), A = ask.d()?.abc, L = A && !v.win ? A.hid.filter(h => h.vis > .6 && !h.held) : [], h = L.includes(asked) ? asked : L[Math.random() * L.length | 0]; if (!h) return ''; if (h === asked) { asked = null; this.tap(h); return true; } asked = h; A.stir(h); return say(...lies(h)); },
    /** The balloons: he looks for one letter, three times. */
    async play() {
      const v = fill(), d = ask.d(), want = v.win || !d && v.hid[0]?.[0] /* no view, nothing to find there */ || v.got[Math.random() * v.got.length | 0] || ''; if (!want) return ask.over(); const isNew = !v.got.includes(want); ask.load('abc-' + lang());
      if (!d) { learnt(v, want); ask.over(); return said(want, isNew); } const known = shuffle([...v.got].filter(c => c !== want), 'k' + Date.now()).slice(0, 3), pool = [...new Set([...known, ...shuffle([...order()].filter(c => c !== want), 'o' + Date.now())])].slice(0, 5);
      ask.words(say(`Catch the ${want}, three times!`, `Поймайте букву ${want}, три раза!`)); const A = await d.letters(); if (!ask.on('abc')) return; game = { want, isNew, at: Date.now() }; for (const c of [want, ...pool]) A.shape(c); A.start({ want, pool, need: CATCH }); show();
    },
    /** A word: he asks a riddle, the letters are put in order. New ones first; then one that he knows already. */
    async spell() {
      const v = fill(), d = ask.d(), n = fresh(v), K = WORDS[lang()].filter(([w]) => v.words[w]), q = n ? can(v)[0] : K.filter(([w]) => w !== prev || K.length < 2)[Math.random() * Math.max(1, K.length - (K.some(([w]) => w === prev) && K.length > 1 ? 1 : 0)) | 0]; if (!q) return ask.over();
      const [w, clue, deed] = q, more = shuffle([...v.got].filter(c => !w.includes(c)), w).slice(0, w.length < 4 ? 2 : w.length < 5 ? 1 : 0); prev = w; let L = [], i = 0; do L = shuffle([...w, ...more], w + Date.now() + i++); while (L.join('').startsWith(w) && i < 9); now = { w, clue, deed, isNew: !!n, at: 0, miss: 0, tiles: L.map(c => ({ c })) }; const mine = now;
      ask.load('abc-' + lang()); ask.load('say-' + lang()); ask.words(clue + ' ' + say('Guess!', 'Угадайте!')); ask.room(); if (!d) return; const A = await d.letters(); if (now === mine && ask.on('word')) { A.lay(w, ask.edge()); for (let j = 0; j < mine.at; j++) A.set(j); /* somebody was faster than the balloons */ }
    },
    /** A letter of the word was chosen: `b` its button, `x` where it stands under the picture. */
    put(i, b, x) {
      const t = now?.tiles[i], d = ask.d(); if (!t || t.used || now.at >= now.w.length) return; if (t.c !== now.w[now.at]) { now.miss++; ask.feel('soft'); ask.fx('pop2', { v: .5, rate: .7 }); d?.abc?.no(); b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); if (now.miss > 1) { const j = now.tiles.findIndex(q => !q.used && q.c === now.w[now.at]), e = b.parentElement.children[j]; e?.classList.remove('here'); void e?.offsetWidth; e?.classList.add('here'); } return; }
      t.used = 1; now.miss = 0; b.classList.add('used'); b.classList.remove('here', 'nope'); ask.feel('light'); ask.fx('pop1', { v: .55, rate: 1 + now.at * .06 }); const n = now.at++; d?.abc?.set(n, x, b); if (document.activeElement === b) b.parentElement.querySelector('button:not(.used)')?.focus({ preventScroll: true }); b.disabled = true; if (!d) ask.words([...now.w].map((c, j) => j < now.at ? c : '_').join(' '), false);
      if (now.at < now.w.length) return; const v = read(), mine = now; if (now.isNew && !v.words[now.w]) { v.words[now.w] = v.on; save(); } /* it counts from here on */ ask.feel('ok'); setTimeout(() => { if (now !== mine) return; if (d) ask.act('speak', { text: mine.w }); if (!d || d.act?.name !== 'speak') end(); }, d ? 1250 : 500);
    },
    /** Whatever was going on is over. */
    stop() { const A = ask.d()?.abc; game = now = null; A?.finish(); A?.clear(1); if (ask.d()?.act?.name === 'utter') ask.d().stop(); },
    /** What happens to the letters (d.onLetter) and what is heard of it. */
    heard(what, ch, x = 0, i = 0) {
      const pan = Math.max(-.7, Math.min(.7, x / 4)), v = read();
      if (what === 'try') ask.voice(ch, { v: .55, rate: .93 }); else if (what === 'say' || what === 'word') ask.voice(ch, { v: 1 }); else if (what === 'land') { ask.fx('plink', { v: .5, rate: Math.pow(2, [0, 2, 4, 7, 9, 12, 14][i % 7] / 12), pan }); ask.voice(ch, { v: .7, wait: .04 }); }
      else if (what === 'take') { ask.fx('pop1', { v: .5, rate: 1.15, pan }); ask.feel('light'); } else if (what === 'pop') { ask.fx('pop1|pop2', { v: .8, rate: 1.1, pan }); ask.feel('light'); if (game) game.at = Date.now(); } else if (what === 'dive') ask.fx('pop2', { v: .35, rate: 1.1 + i * .1, pan });
      else if (what === 'wrong') { ask.fx('pop2', { v: .4, rate: .7, pan }); ask.voice(ch, { v: .7 }); if (game) { game.at = Date.now(); ask.words(say(`That is ${ch}. I am looking for ${game.want}.`, `Это ${ch}. А я ищу ${game.want}.`), false); } }
      else if (what === 'learnt') { if (!game) return said(ch, true); const g = game; game = null; if (g.isNew) learnt(v, ch); ask.over(); said(ch, g.isNew); } else if (what === 'spoken') end();
    },
    /** On the shelf: the letters of the word that is being made. */
    tiles() { return now ? now.tiles.map((t, i) => `<button type="button" data-v="put" data-id="${i}" aria-label="${t.c}"${t.used ? ' class="used" disabled' : ''}>${glyph(t.c)}</button>`).join('') : ''; },
    /** What the two games have in store: 1 for a letter to win, the number of new words. */
    /** How many letters today still has, or null when he knows them all; and how many words, null while he cannot make any or when none is left. */
    get left() { const v = fill(); return v.got.length >= order().length ? null : v.hid.length + (v.win ? 1 : 0); }, get more() { const v = fill(), n = Object.keys(v.words).length; return n >= WORDS[lang()].length && !done(v) || !n && !fresh(v) ? null : fresh(v); },
    get wins() { const v = fill(); return (v.win ? 1 : 0) + (ask.d() ? 0 : v.hid.length); }, get words() { return fresh(fill()); }, get any() { const v = fill(); return !!fresh(v) || Object.keys(v.words).length > 0; },
    /** For the album: the alphabet and the words. Everything he knows can be heard again. */
    page() {
      const v = fill(), k = lang(), W = Object.keys(v.words), n = v.got.length, N = order().length;
      return { key: 'abc', name: say('Letters', 'Буквы'), got: n, all: N, html: `<div class="abcs">${[...SHEET[k]].map(c => v.got.includes(c) ? `<button type="button" data-say="${c}" aria-label="${c}">${glyph(c)}</button>` : `<span role="img" aria-label="${say(`${c}, not found yet`, `${c}, ещё не найдена`)}">${glyph(c)}</span>`).join('')}</div>
        ${W.length ? `<h4>${say('My words', 'Мои слова')}</h4><div class="abcw">${W.map(w => `<button type="button" data-say="${w}">${w.charAt(0) + w.slice(1).toLowerCase()}</button>`).join('')}</div>` : ''}<div class="abcl"></div><p class="grt">${n < N ? say('Every morning two letters hide around Domo, and one more can be won with the balloons under Play. As soon as he knows enough of them, you can teach him words.', 'Каждое утро рядом с Домо прячутся две буквы, а ещё одну можно выиграть с шариками в разделе «Играть». Когда букв хватит, научите его словам.') : say('He knows the whole alphabet. New words are waiting under Play.', 'Он знает весь алфавит. Новые слова ждут в разделе «Играть».')}</p>`, paint: lines, tap: b => { const t = b.dataset.say; if (/[^А-ЯЁA-Z]/.test(t)) return ask.sample(t); ask.load((t.length > 1 ? 'say-' : 'abc-') + k); ask.voice(t, { v: 1 }); } };
    },
    /** For tests. */
    get state() { return { v: read(), now, game }; } };
}
