// The birthday cake: whose day it is, every word, the buttons, the breath and the finger, and what comes after what.
// The cake itself, its flames and everything Domo does beside it are in domo-cake.js. Breath is only measured (app.breath in index.html): nothing is recorded, nothing is sent.
import { dayOf } from './finds-602c8e7b.js';

const TX = {
  dusk: [['Lights out!', 'Гасим свет!'], ['Now it has to be dark.', 'А теперь пусть стемнеет.']], wish: [['Close your eyes and make a wish.', 'Закройте глаза и загадайте желание.']],
  blow: ['Now blow them out, or wipe over them with your finger.', 'А теперь задуйте свечи или проведите по огонькам пальцем.'], finger: ['Now wipe over the flames with your finger.', 'А теперь проведите по огонькам пальцем.'], ear: ['Blow! I only measure how hard, nothing is recorded.', 'Дуйте! Я только измеряю силу, ничего не записываю.'],
  deaf: ['I can’t hear you blow. Your finger works, too!', 'Не слышу, как вы дуете. Но можно и пальцем!'], soft: ['A little harder! Hold the phone closer.', 'Чуть сильнее! Поднесите телефон ближе.'], help: ['Shall I help? One, two, three…', 'Помочь? Раз, два, три…'],
  brave: [['One is still burning! Once more.', 'Одна ещё горит! Ещё разок.'], ['That one is brave! Try again.', 'Эта самая упрямая! Ещё раз.']], all: [['All out! Your wish is on its way.', 'Все погасли! Желание уже летит.']],
  serve: ['Who gets the first slice?', 'Кому первый кусочек?'], next: ['And who gets the next one?', 'А кому следующий?'], mine: ['Mmm! I put extra cream in it.', 'М-м! Крема я не пожалел.'], give: ['Here you are, little one!', 'Держи, малыш!'], cat: ['Now it has a cream beard!', 'Теперь у котика кремовая борода!'], both: ['What a party! The rest is for all of you.', 'Вот это праздник! Остальное для всей семьи.'], bye: ['That was a lovely party!', 'Какой чудесный получился праздник!'] };
/** One candle for the panel: its flame is only there while it burns. */
const CANDLE = '<svg viewBox="0 0 18 34" aria-hidden="true"><path class="f" d="M9 1.500c3 4 4.200 5.900 4.200 8a4.200 4.200 0 0 1-8.400 0c0-2.100 1.200-4 4.200-8z"/><path class="w" d="M9 14.500v3"/><rect x="5" y="17.500" width="8" height="15" rx="2.500"/><path class="s" d="M5.300 25.500l7.400-4M5.300 31l7.400-4"/></svg>', MIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9.500h9.500a2.700 2.700 0 1 0-2.600-3.500M3 13.500h14.500a2.900 2.900 0 1 1-2.800 3.700M3 17.500h7"/></svg>';
const UP = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24]; // every candle that catches sounds one step higher

export function feast(app, ask) {
  const { say, store } = app, L = t => t[app.ru ? 1 : 0], one = k => L(TX[k][Math.random() * TX[k].length | 0]), min = Math.min, max = Math.max;
  let on = false, phase = '', at = 0, done = {}, tick = 0, who = null, helped = false, ear = 0, deaf = false, quiet = 0, weak = 0, last = 0, ate = {}, down = null, asked = 0;
  const d = () => ask.d(), C = () => d()?.cake, now = () => d().t, T = () => now() - at, to = p => { phase = p; at = now(); done = {}; ask.room(); }, once = id => done[id] ? false : done[id] = true, day = () => dayOf(Date.now());
  const read = () => { try { return JSON.parse(store.get('nest_cake')) || {}; } catch { return {}; } }, keep = o => store.set('nest_cake', JSON.stringify({ ...read(), ...o }));

  /** Whose day it is. On all the other days it is a rehearsal for the next birthday. */
  const guest = () => {
    const D = (app.S?.dates || []).filter(q => q && q.kind !== 'other'), today = D.filter(q => q.inDays === 0), B = today.filter(q => q.kind === 'birthday'), b = B[0] || today[0], years = q => Number.isFinite(+q?.turns) ? max(0, min(999, +q.turns)) : 0;
    if (b) return { real: 1, kind: b.kind, name: B.length > 1 ? B.slice(0, 2).map(q => q.name).join(say(' and ', ' и ')) : b.name || '', one: B.length < 2 && b.name, n: b.kind === 'nameday' ? 0 : years(b), me: B.length < 2 && (b.me || !b.member && app.isMe(b.name)) };
    const n = D.filter(q => q.kind === 'birthday' && q.inDays > 0).sort((a, c) => a.inDays - c.inDays)[0]; return { real: 0, kind: 'birthday', name: n?.name || '', n: years(n), in: n?.inDays || 0 }; };
  const days = n => app.ru ? `${n} ${app.plural(n, 'день', 'дня', 'дней')}` : n === 1 ? '1 day' : `${n} days`, years = n => app.ru ? `${n} ${app.plural(n, 'год', 'года', 'лет')}` : n === 1 ? '1 year' : `${n} years`;
  const hello = g => !g.real ? g.name ? say(`Let’s practise! ${g.name} is next, in ${days(g.in)}.`, `Потренируемся! Следующий праздник: ${g.name}, через ${days(g.in)}.`) : say('Let’s practise! Tell me your birthdays in Plan, and I bake for each of them.', 'Потренируемся! Запишите дни рождения в «Планах», и я испеку торт на каждый.')
    : g.kind === 'birthday' ? say(`Happy birthday, ${g.name}! I baked this cake.`, `С днём рождения, ${g.name}! Я испёк торт.`) : app.wish({ kind: g.kind }) + say(' I baked this cake.', ' Я испёк торт.');
  const count = g => { const n = C().L.length; return !g.n ? say('Seven candles, for good luck.', 'Семь свечей, на счастье.') : g.n > 10 ? say(`${g.n}! Every year a good one.`, `${g.n}! И каждый год хороший.`) : n === 1 ? say('One candle, the very first!', 'Одна свеча, самая первая!') : say(`${n} candles, one for every year.`, `${n} ${app.plural(n, 'свеча', 'свечи', 'свечей')}, по одной за каждый год.`); };

  // ---------- the breath ----------
  const hush = () => { ear = 0; app.breath.stop(); C()?.blow(0); };
  async function listen(own) {
    if (ear || phase !== 'blow' || deaf || helped) return; ear = 1; quiet = now(); weak = 0; ask.hush(); if (own) ask.words(L(TX.ear), false); ask.room();
    app.breath.start(k => { if (!ear || phase !== 'blow') return; if (k > .2) { quiet = now(); if (k < .5) weak += .045; } C()?.blow(k); }, why => { ear = 0; C()?.blow(0); if (!on) return; if (why !== 'busy') { deaf = true; if (phase === 'blow') ask.words(L(TX.deaf), false); } ask.room(); }); }
  let kept = 0; const keepEar = () => { if (!kept) { kept = 1; if (!read().ear) keep({ ear: 1 }); } }; // it worked once: from now on he listens by himself when it is time to blow

  // ---------- one thing after the other ----------
  const lie = () => { to('come'); ask.words(hello(who), 700); };
  const burn = () => { to('wish'); ask.words(one('wish')); const K = C(), s = ask.tune(); K.song = s; K.go('wish'); if (s) d().chat = { a: now() + .3, b: now() + s - .5 }; };
  const ready = () => { helped = false; ask.hush(); to('blow'); last = now(); const K = C(); K.go('blow'); d().chat = null; const can = app.breath.can && !deaf; ask.words(L(can ? TX.blow : TX.finger)); if (can && read().ear) app.breath.ready().then(q => { if (q && phase === 'blow') listen(); }).catch(() => 0); };
  const gone = () => { hush(); to('out'); const K = C(); K.go('out'); ask.feel('medium'); ask.say('yay|tada|wow', { wait: .12 }); ask.words(one('all'), 500); if (who.real) keep({ done: day() }); };
  const serve = () => { C().go('serve'); to('serve'); ask.words(L(TX.serve)); };
  const quit = line => { ask.over(); if (line) ask.words(L(line), false); };

  function turn() {
    if (!on) return; if (!ask.on()) return void api.stop(); const D = d(), K = D.cake, t = T(); if (D.act?.name !== 'cake') return ask.over(); // somebody needs him: the cake can wait
    if (ear && !app.breath.on) { ear = 0; K.blow(0); ask.room(); }
    if (phase === 'come') { if (t > 1.5 && once('lay')) { ask.fx('throw', { v: .3, rate: .8 }); K.lay(); } if (K.landed && K.set && now() - K.set > 1.7 && once('dusk')) to('dusk'); }
    else if (phase === 'dusk') { if (once('low')) { if (!ask.dark()) { ask.words(one('dusk')); ask.lights('night'); } else at -= .9; } if (t > 1.5 && once('match')) K.light1(); }
    else if (phase === 'wish') { const s = K.song || 0; if (t > (s ? s + 1.1 : 4.6)) ready(); }
    else if (phase === 'blow') {
      if (ear && now() - quiet > 7 && once('soft')) ask.words(L(TX.soft)); if (weak > 1.6 && once('soft')) ask.words(L(TX.soft));
      if (now() - last > 26 && once('help')) { helped = true; hush(); ask.room(); ask.words(L(TX.help)); done.puff = now() + 1.5; } if (done.puff && now() > done.puff) { K.blow(now() < done.puff + 3.4 ? 1 : 0); if (once('huff')) ask.fx('huff', { v: .5 }); if (now() > done.puff + 4) for (const c of K.L) if (c.fire) K.douse(c); } }
    else if (phase === 'out') { if (t > .95 && once('light')) ask.lights(''); if (t > 1.25 && once('cheer')) ask.cheer(); if (t > 3.9) serve(); }
    else if (phase === 'serve') { if (K.mode === 'serve' && now() - max(at, last) > 75) quit(TX.bye); }
  }
  /** What happens beside the cake, heard and answered. */
  const SOUND = {
    land: () => { ask.fx('land', { v: .55 }); ask.fx('tink', { v: .3, wait: .06 }); ask.say('ooh|wow', { wait: .15 }); ask.feel('light'); }, pop: (n, q) => ask.fx('pop2', { v: .34, rate: .9 + .7 * n / max(4, q) }), laid: () => ask.words(count(who)), match: () => ask.fx('match', { v: .5 }), lit: (x, n) => ask.fx('lit', { v: .5, rate: 2 ** (UP[min(n, UP.length - 1)] / 12), pan: x * .5 }), matchout: () => ask.fx('poof', { v: .4, rate: 1.15 }), burning: burn,
    brave: () => { ask.fx('lit', { v: .4 }); ask.say('ooh|uhoh', { over: false }); ask.words(one('brave'), false); }, poof: (x, left) => { last = now(); if (ear) keepEar(); ask.fx('poof', { v: .5, rate: .9 + Math.random() * .3, pan: x * .5 }); ask.feel('light'); ask.room(); }, all: gone, thump: () => ask.fx('thud', { v: .35, rate: 1.3 }), slice: x => ask.fx('throw', { v: .35, pan: x * .3 }),
    catch: () => { ask.fx('pat1', { v: .4 }); for (const [i, w] of [.55, 1.55, 2.5].entries()) { ask.fx(i % 2 ? 'munch1' : 'munch2', { v: .5, wait: w }); ask.say(['nom', 'nyam', 'nom'][i], { v: .6, wait: w + .12, over: false }); } ask.say('yum1|yum2', { wait: 3.5 }); }, plate: x => ask.fx('tink', { v: .3, pan: x * .3 }), eaten: () => { last = now(); after(TX.mine); }, fed: () => { last = now(); after(TX.cat); }, nocat: () => { ate.cat = 1; C().go('serve'); ask.room(); } };
  const after = line => { ask.words(ate.domo && ate.cat ? L(TX.both) : L(line) + ' ' + L(TX.next), false); ask.room(); };

  const api = {
    get on() { return on; }, get phase() { return phase; }, get listening() { return !!ear; }, /** Today's candles are blown out. */ get done() { return read().done === day(); }, get who() { return who || guest(); },
    async play() {
      if (on) return; on = true; who = guest(); ate = {}; phase = ''; deaf = false; down = null; keep({ on: day() }); for (const p of ['cake', 'party', 'cook']) ask.load(p); app.awake(true); ask.room();
      try { const D = d(); ask.clear(); const K = await D.bakes(); if (!on) return; D.pal().then(S => on && S.visit()).catch(() => 0); D.kitty?.play?.(''); D.frame('cake'); K.years(who.n); D.taste('cake').catch(() => 0); await D.ready(); if (!on || !ask.on()) return; D.do('cake'); if (D.act?.name !== 'cake') return ask.over(); K.come(); lie(); clearInterval(tick); tick = setInterval(turn, 60); }
      catch (e) { console.warn('No cake today:', e.message); if (on) ask.over(); } },
    stop() { if (!on) return; on = false; clearInterval(tick); hush(); ask.hush(); phase = ''; ask.lights(''); app.awake(false); const D = d(); if (D) { D.chat = null; if (D.act?.name === 'cake') D.stop(); D.cake?.leave(); } ask.frame(); ask.back(); },
    /** A finger on the picture: it wipes over the flames; later it shows who gets a slice. */
    touch(what, x, y, over) {
      if (!on) return; if (what === 'up') { down = null; return; } const K = C(); last = now(); if (phase === 'blow') { if (what === 'down') { down = { x, y }; K.wipe(x, y, x, y, 24); } else if (down) { K.wipe(down.x, down.y, x, y); down = { x, y }; } } else if (phase === 'serve' && what === 'down') { if (over === 'cat') api.do('cat'); else if (/head|body/.test(over || '')) api.do('domo'); } },
    do(k) {
      if (k === 'stop') return quit(TX.bye); if (!on || !C()) return; last = now(); const K = C(), free = phase === 'serve' && K.mode === 'serve';
      if (k === 'ready' && phase === 'wish') return ready(); if (k === 'ear' && phase === 'blow') { if (ear) { hush(); ask.words(L(TX.finger), false); return ask.room(); } return void listen(true); }
      if (k === 'domo' && free && !ate.domo) { ate.domo = 1; K.go('eat'); ask.room(); } else if (k === 'cat' && free && !ate.cat) { ate.cat = 1; K.go('cat'); ask.words(L(TX.give)); ask.room(); }
      else if (k === 'again' && free) { ate = {}; K.years(who.n); K.again(); d().ready().catch(() => 0); to('come'); done.lay = true; ask.words(say('Fresh candles!', 'Новые свечи!')); } else if (k === 'hug' && who.one) app.hugs.make(who.one); },
    /** Above the picture, in his handwriting. */
    title() {
      const g = who || guest(), e = app.esc, big = (a, b) => `<b class="bday">${e(a)}${b ? '<br>' + e(b) : ''}</b>`, line = t => t ? `<span>${e(t)}</span>` : '';
      return !g.real ? big(say('Candle rehearsal', 'Репетиция со свечами')) + line(g.name ? say(`Next: ${g.name}, in ${days(g.in)}`, `Следующий праздник: ${g.name}, через ${days(g.in)}`) : '') : g.kind === 'birthday' ? big(say('Happy birthday,', 'С днём рождения,'), g.name + '!') + line(g.n && g.one ? say(`${g.n} today`, `Сегодня ${years(g.n)}`) : '') : big(app.wish({ kind: g.kind })) + line([g.name, g.n ? years(g.n) : ''].filter(Boolean).join(', ')); },
    /** Under the picture: the candles that still burn, and what one can do now. */
    tiles() {
      const K = C(), all = K?.L || [], n = all.filter(c => c.fire).length, b = (id, t, more = '') => `<button type="button" data-v="feast" data-id="${id}"${more}>${t}</button>`, stop = b('stop', phase === 'serve' ? say('Done', 'Готово') : say('Stop', 'Хватит'), ' class="q"'), busy = K && K.mode !== 'serve' ? ' aria-disabled="true"' : '';
      if (phase === 'serve') return `<div class="hs"><div class="hsb">${b('domo', say('Domo', 'Домо'), ate.domo ? ' aria-disabled="true"' : busy)}${b('cat', say('The cat', 'Котик'), ate.cat ? ' aria-disabled="true"' : busy)}${b('again', say('Light again', 'Зажечь снова'), busy)}${who?.real && who.one && !who.me && app.hugs.can() ? b('hug', say(`Hug ${app.esc(who.one)}`, `Обнять: ${app.esc(who.one)}`)) : ''}${stop}</div></div>`;
      return `<div class="hs"><div class="hsr ckl" role="img" aria-label="${say(`Candles burning: ${n} of ${all.length}`, `Горит свечей: ${n} из ${all.length}`)}">${all.map(c => `<i${c.fire ? ' class="got"' : ''}>${CANDLE}</i>`).join('')}</div><div class="hsb">${phase === 'wish' ? b('ready', say('I have my wish', 'Загадано')) : ''}${phase === 'blow' && app.breath.can && !deaf && !helped ? b('ear', MIC + (ear ? say('Blow now!', 'Дуйте!') : say('Blow into the phone', 'Дуть в телефон')), ` class="ear${ear ? ' on' : ''}" aria-pressed="${!!ear}"`) : ''}${stop}</div></div>`; },
    /** Once on the day itself he brings it up. */
    look() { if (asked === day() || !app.party() || read().on === day()) return false; asked = day(); const g = guest(); keep({ on: day() }); ask.bub(!g.real ? '' : g.kind === 'birthday' ? say(`There is a cake for ${g.name}! Shall we light the candles?`, `${g.name}: сегодня праздник! Зажжём свечи на торте?`) : say('There is a cake! Shall we light the candles?', 'У нас сегодня торт! Зажжём свечи?'), 9500, () => ask.open()); return true; },
    /** What the cake tells (domo-cake.js). Called away in the middle: it is over. */
    heard(what, x = 0, n = 0) { if (what === 'off') return void (on && ask.over()); if (on) SOUND[what]?.(x, n); } };
  return api;
}
