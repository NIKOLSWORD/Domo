// Cook with Domo: one step at a time, in letters that can be read from the stove. The times in the text become timers that ring, and Domo does at his own little stove what the step says (domo-cook.js).
// Everything is kept on the phone: whoever closes the app in the middle finds step and timers again.
const { min, max, ceil, floor, abs, round } = Math;

// ---------- what is in the words of a step ----------
const L = '\\p{L}', WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, forty: 40, 'одну': 1, 'один': 1, 'две': 2, 'два': 2, 'три': 3, 'четыре': 4, 'пять': 5, 'шесть': 6, 'семь': 7, 'восемь': 8, 'девять': 9, 'десять': 10, 'двенадцать': 12, 'пятнадцать': 15, 'двадцать': 20, 'тридцать': 30, 'сорок': 40 };
const UNIT = 'hours?|hrs?|h|minutes?|mins?|seconds?|secs?|час(?:а|ов|ик|ика)?|ч(?!\\.? ?[лЛ])|минут(?:а|ы|у|ку|ки|ок)?|мин|секунд(?:а|ы|у)?|сек', secs = u => /^(h|ч)/i.test(u) ? 3600 : /^(m|м)/i.test(u) ? 60 : 1, half = { '½': .5, '¼': .25, '¾': .75 };
const num = s => { s = s.trim().toLowerCase(); if (WORDS[s]) return WORDS[s]; const f = s.slice(-1); return half[f] ? (parseFloat(s) || 0) + half[f] : parseFloat(s.replace(',', '.')); };
const FIXED = [['an hour and a half|one and a half hours|полтора часа|полутора часов', 5400], ['three[- ]quarters of an hour|три четверти часа', 2700], ['half an hour|half[- ]an[- ]hour|half hour|полчаса|получаса|полчасика', 1800], ['(?:a )?quarter of an hour|четверть часа', 900], ['an hour|(?:на|через|около|примерно|ещё|еще) час', 3600], ['a couple of minutes|пару минут', 120], ['a minute|(?:на|через|ещё|еще) минут(?:у|ку)', 60]];
/** The times in a step: [{ at, to, s }], where they stand in the text and how many seconds they are. Of "30–40 minutes" it is the first number: then somebody has a look. */
export function times(text) {
  const R = [], free = (a, b) => !R.some(r => a < r.to && b > r.at), put = (at, to, s) => { if (s >= 20 && s <= 43200 && free(at, to) && !/(every|each|кажд\p{L}*)\s+$/iu.test(text.slice(max(0, at - 14), at))) R.push({ at, to, s: round(s) }); };
  for (const [re, s] of FIXED) for (const m of text.matchAll(new RegExp(`(^|[^${L}\\d])(${re})(?![${L}])`, 'giu'))) put(m.index + m[1].length, m.index + m[0].length, s);
  for (const m of text.matchAll(new RegExp(`(^|[^${L}\\d.,/])(\\d+(?:[.,]\\d+)?|\\d*[ \\u00a0]?[½¼¾]|${Object.keys(WORDS).join('|')})(?:[ \\u00a0]?(?:-|–|—|to|or|до|или)[ \\u00a0]?\\d+(?:[.,]\\d+)?)?[ \\u00a0-]*(${UNIT})(?![${L}])`, 'giu'))) put(m.index + m[1].length, m.index + m[0].length, num(m[2]) * secs(m[3]));
  R.sort((a, b) => a.at - b.at); for (let i = 1; i < R.length; i++) if (R[i - 1].s >= 3600 && R[i].s < 3600 && /^[ \u00a0]*(and|и)?[ \u00a0]*$/i.test(text.slice(R[i - 1].to, R[i].at))) { R[i - 1].s += R[i].s; R[i - 1].to = R[i].to; R.splice(i--, 1); } // one hour and twenty minutes
  return R.slice(0, 3);
}
/** What he does for which words. */
const DEEDS = { bake: 'bake(?!d)|baking(?! (?:powder|soda|sheet|tray|paper|dish|tin))|oven|roast(?!ed)|preheat|broil|grill|запек|запёк|запеч|выпек|духов|испеч|испёк|гриль', beat: 'whisk(?!ed)|beat(?!en)|knead|combine|dough|batter|blend|mash|fold in|mix(?!ture|ed)|взбей|взбива|взбить|смеша(?!нн)|переме[шс]|замес|замеш|тесто|теста|размеш|размя|разомн|соедин', chop: 'chop(?!ped)|cut|slic(?!ed)|dice(?!d)|dicing|peel(?!ed)|mince(?!d)|grate(?!d)|crush(?!ed)|halve(?!d|s)|shred(?!ded)|trim|quarter(?! of)|нареж|нареза(?!нн)|порежь|поруб|измельч(?!ённ|енн)|натри|натере|потри|очист|почист|нашинк|разреж|кубик|ломтик|соломк', wait: 'rest(?! of|aurant)|cool|chill(?!i)|refrigerat|fridge|marinat|soak|set aside|let (?:it )?stand|leave(?!s)|rise|freez|overnight|охлад|остуд|остын|отдох|отдых|холодильн|настоя|марин|замоч|отстав|поднят|подойти|оставь|постоя|морозил', serve: 'serve|serving|garnish|enjoy|sprinkle|drizzle|подава|подать|подай|украс|посып|разлож|разлей|приятного', stir: 'stir|simmer|boil|cook|fry|sauté|saute|heat|pan(?![a-z])|pot(?![a-z])|brown(?! (?:sugar|rice|bread|onion))|melt(?!ed)|steam|sear|toast|pour|add|вари|вари|свари|отвари|туши|потуши|жарь|обжар|пожар|поджар|помеш|кипя|кипен|огн|сковор|кастрюл|нагре|разогре|добав|влей|всып|припуст|растоп|подрум' };
const FIND = Object.entries(DEEDS).map(([k, re]) => [k, new RegExp(`(^|[^${L}])(?:${re})`, 'giu')]);
/** What he does during this step, in the order in which the words say it; `t` = the place of the time that is running: only that part. */
export function deeds(text, t) {
  const A = []; for (const [k, re] of FIND) for (const m of text.matchAll(re)) A.push([m.index + m[1].length, k]); A.sort((a, b) => a[0] - b[0]); if (t !== undefined) { const q = A.filter(a => a[0] < t).pop() || A[0]; return [q ? q[1] : 'stir']; }
  const R = []; for (const [, k] of A) if (R[R.length - 1] !== k) R.push(k); return R.length ? R.slice(0, 4) : ['ready'];
}
const PLAIN = /^(fresh|dried|ground|large|small|medium|big|white|black|red|green|yellow|olive|extra|virgin|boneless|skinless|chopped|sliced|minced|grated|whole|cooked|raw|plain|unsalted|salted|ripe|baby|sweet|hot|cold|warm|lean|low|fat|free|of|and|or|for|with|the|to|taste|optional|cups?|cans?|packs?|pieces?|bunch|cloves?|или|для|без|под|кожи|костей|вкусу|на|из|со)$/;
/** Which of the things this step speaks about: their numbers. */
export function needs(text, items) {
  const T = ' ' + text.toLowerCase().replace(/ё/g, 'е') + ' ', has = re => new RegExp(`[^${L}]${re}(?![${L}])`, 'iu').test(T);
  return items.map((q, i) => { const W = q.n.toLowerCase().replace(/ё/g, 'е').replace(/\([^)]*\)/g, ' ').split(/[^\p{L}]+/u).filter(w => w.length > 2 && !PLAIN.test(w)), N = W.filter(w => !/[а-я]/.test(w) || !/(ый|ий|ой|ая|яя|ое|ее|ые|ие)$/.test(w) || w.length < 5), S = N.length ? [...N, ...W.filter(w => /^(кури|говя|свин|рыб)/.test(w)).map(w => w.slice(0, 4))] : W;
    return S.some(w => { if (/[а-я]/.test(w)) { let s = w.length > 4 ? w.replace(/(ами|ями|ов|ев|ей|ам|ям|ах|ях|ом|ем|а|я|о|е|ы|и|у|ю|ь)$/, '') : w.replace(/[аяоеыиуюь]$/, ''); if (s.length < 3) s = w.slice(0, 3); const e = s.replace(/ец$/, 'ц'); return has(`(?:${s}|${e === 'яйц' ? 'яиц' : e})${L}{0,4}`); } const s = w.replace(/ies$/, '').replace(/(oes)$/, 'o').replace(/([^s])s$/, '$1'); return has(`${s}(?:s|es|ies|y)?`); }) ? i : -1; }).filter(i => i >= 0);
}

// ---------- the view ----------
const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`, ICO = { clock: svg('<circle cx="12" cy="13.2" r="7.6"/><path d="M12 9v4.4l2.7 1.7M9.6 2.8h4.8"/>'), list: svg('<path d="M9.5 6h11M9.5 12h11M9.5 18h11"/><path d="M3.4 6.1l1.2 1.2 2.1-2.5M3.4 12.1l1.2 1.2 2.1-2.5M3.4 18.1l1.2 1.2 2.1-2.5"/>'), loud: svg('<path d="M4 9.6v4.8h3.4l4.6 3.9V5.7L7.4 9.6z"/><path d="M15.4 9.2a4 4 0 0 1 0 5.6M18 6.8a7.4 7.4 0 0 1 0 10.4"/>'), x: svg('<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>'), tick: svg('<path d="M5.5 12.6l4.2 4.2 8.8-9.4"/>') };
const CLOSED = 6 * 36e5;

export function kitchen(app, ask) {
  const { $, store, esc, say } = app, body = document.body, calm = ask.calm, still = () => { try { return JSON.parse(store.get('nest_cook')); } catch { return null; } };
  let S = null, on = false, el = null, lock = null, wait = 0, rings = 0, spoke = 0, fade = 0, shown = '', from = 0, scroll = 0, focus = null, plan = [], heard = false;
  const keep = () => { if (S) { S.on = Date.now(); S.ring = alarms(); store.set('nest_cook', JSON.stringify(S)); } else localStorage.removeItem('nest_cook'); };
  const clock = ms => { const s = max(0, ceil(ms / 1000)), h = floor(s / 3600), m = String(floor(s / 60) % 60), q = String(s % 60).padStart(2, '0'); return h ? `${h}:${m.padStart(2, '0')}:${q}` : `${m}:${q}`; };
  const long = s => { const h = floor(s / 3600), m = floor(s % 3600 / 60), q = s % 60; return [h && say(`${h} h`, `${h} ч`), m && say(`${m} min`, `${m} мин`), q && say(`${q} sec`, `${q} сек`)].filter(Boolean).join(' '); };
  const last = () => S.steps.length + 1, words = (t, ms = 3600) => ask.bub(t || '', t ? ms : 0);
  const running = () => S ? S.timers.filter(t => !t.over) : [], next = () => running().sort((a, b) => a.end - b.end)[0];

  // ---------- the timers ----------
  const start = (i, k) => { const t = times(S.steps[i])[k]; if (!t || S.timers.some(q => q.i === i && q.k === k && !q.over)) return; S.timers = S.timers.filter(q => !(q.i === i && q.k === k)); S.timers.push({ i, k, s: t.s, end: Date.now() + t.s * 1000, all: t.s * 1000 }); app.sound('ok'); app.feel?.('medium'); app.unlock(); app.snd.load('cook'); if (!S.told) { S.told = 1; const w = app.rings() ? say('I’ll ring even when the phone is locked.', 'Позвоню, даже если телефон заблокирован.') : say('Keep me open, then I can ring!', 'Не закрывайте меня, и я позвоню!'); if (ask.d()) { words(w, 6000); spoke = Date.now(); } else app.toast(w); } changed(); act(); };
  const more = (t, s) => { if (t.over) { t.over = 0; t.end = Date.now(); t.all = 0; } t.end += s * 1000; t.all += s * 1000; app.sound('light'); changed(); act(); };
  const drop = t => { S.timers = S.timers.filter(q => q !== t); if (!S.timers.some(q => q.over)) quiet(); app.sound('light'); changed(); act(); };
  const quiet = () => { clearInterval(rings); rings = 0; };
  /** The time is up: it rings until somebody comes, but not longer than a minute. */
  const ring = t => { t.over = Date.now(); const late = Date.now() - t.end > 20000; keep(); app.alarms(); if (!late) { let n = 0; const go = () => { if (n++ > 11) return quiet(); app.snd.play('cook', 'timer', { v: .75 }); if (n < 4) app.feel?.('heavy'); }; quiet(); go(); rings = setInterval(go, 5000); } const d = ask.d(); if (on) { d?.kitchen?.bell(); if (!late) ask.voice('hey|ooh', { v: .9, wait: .9 }); words(say('Ding! Have a look.', 'Дзынь! Проверьте.')); } changed(); act(); };
  /** What the phone itself should ring for when the page sleeps. Only the Android app can do that; it finds the list in the memory (`ring`). */
  const alarms = () => running().map(t => ({ id: `t:${t.i}-${t.k}:${t.end}`, at: t.end + 2500, text: `${S.title}: ${say('time’s up', 'время вышло')} (${long(t.s)})`.slice(0, 160) }));
  const card = t => { const left = t.end - Date.now(), u = t.over ? 1 : min(1, max(0, 1 - left / (t.all || 1))), id = `${t.i}.${t.k}`, step = say(`Step ${t.i + 1}`, `Шаг ${t.i + 1}`); return t.over ? `<div class="ck-t over" data-t="${id}"><span><b>${say('Time’s up!', 'Время вышло!')}</b><small>${step}, ${long(t.s)}</small></span><button type="button" data-ck="more" data-s="300">${say('+5 min', '+5 мин')}</button><button type="button" class="ok" data-ck="drop">OK</button></div>` : `<div class="ck-t" data-t="${id}" style="--u:${u.toFixed(4)}"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16.5"/><circle class="go" cx="20" cy="20" r="16.5" pathLength="100" style="stroke-dashoffset:${(100 * u).toFixed(2)}"/></svg><b class="num">${clock(left)}</b><small>${step}, ${long(t.s)}</small><button type="button" data-ck="more" data-s="60">${say('+1 min', '+1 мин')}</button><button type="button" class="x" data-ck="drop" aria-label="${say('Stop the timer', 'Остановить таймер')}">${ICO.x}</button></div>`; };
  function timers() {
    if (!el || !S) return; const i = S.at - 1, own = i >= 0 && i < S.steps.length ? times(S.steps[i]).map((t, k) => S.timers.some(q => q.i === i && q.k === k) ? '' : `<button type="button" class="ck-s" data-ck="start" data-k="${k}" aria-label="${say('Start timer', 'Засечь время')}: ${long(t.s)}">${ICO.clock}<span data-s="${say('Start', 'Пуск')}">${say('Start timer', 'Засечь время')}</span><b>${long(t.s)}</b></button>`).join('') : '', all = S.timers.slice().sort((a, b) => (b.over || 0) - (a.over || 0) || a.end - b.end).map(card).join(''), key = own + '|' + S.timers.map(t => [t.i, t.k, t.over ? 1 : 0, t.all].join('.')).join();
    const box = el.querySelector('.ck-ts'); if (box.dataset.key !== key) { box.dataset.key = key; box.innerHTML = all + own; box.classList.toggle('duo', box.children.length > 1 && !S.timers.some(t => t.over)); fit(); } else for (const t of S.timers) if (!t.over) { const c = box.querySelector(`[data-t="${t.i}.${t.k}"]`), left = t.end - Date.now(); if (c) { c.querySelector('.num').textContent = clock(left); c.querySelector('.go').style.strokeDashoffset = (100 * min(1, max(0, 1 - left / (t.all || 1)))).toFixed(2); } }
  }
  /** Four times a second, as long as something is running: the numbers, the ring, the clock on his glass. */
  const turn = () => { if (!S) return; for (const t of running()) if (Date.now() >= t.end) ring(t); if (on) timers(); row(); if (on) glass(); if (on && Date.now() - spoke > 26000 && !document.hidden) chat(); };
  const beat = () => { clearInterval(wait); wait = S && (on || S.timers.length) ? setInterval(turn, 250) : 0; };
  const changed = () => { keep(); app.alarms(); timers(); row(); glass(); beat(); };

  // ---------- the small line on the other pages: it leads back to the stove ----------
  function row() {
    let r = $('cookRow'); if (!S || on || S.at < 1 && !S.timers.length) { if (r) r.remove(); return; }
    if (!r) { r = document.createElement('div'); r.id = 'cookRow'; r.className = 'ckrow'; r.innerHTML = '<button type="button" class="go"><i></i><span><b></b><small></small></span><em></em></button><button type="button" class="x"></button>'; $('dock').prepend(r); r.querySelector('.go').onclick = () => { app.sound('light'); open(); }; r.querySelector('.x').innerHTML = ICO.x; r.querySelector('.x').setAttribute('aria-label', say('Stop cooking', 'Закончить готовку')); r.querySelector('.x').onclick = async () => { app.sound('light'); if (!running().length || await app.sure(say('Stop cooking? The timer stops, too.', 'Закончить готовку? Таймер тоже остановится.'), say('Stop', 'Закончить'))) end(); }; }
    const over = S.timers.find(t => t.over), n = next(), set = (q, t) => { const e = r.querySelector(q); if (e.textContent !== t) e.textContent = t; }; r.classList.toggle('over', !!over); set('b', S.title); set('small', over ? say('Time’s up! Have a look.', 'Время вышло! Проверьте.') : S.at > S.steps.length ? say('Ready to serve', 'Можно подавать') : S.at ? say(`Step ${S.at} of ${S.steps.length}`, `Шаг ${S.at} из ${S.steps.length}`) : say('Getting ready', 'Подготовка')); set('em', over ? '0:00' : n ? clock(n.end - Date.now()) : say('Back', 'Вернуться'));
  }

  // ---------- what Domo does ----------
  /** The next timer goes onto his glass. */
  const glass = () => { const K = ask.d()?.kitchen, n = on && next(); if (!K) return; if (!n) { K.time = null; return; } if (!K.time || K.time.end !== n.end) K.time = { end: n.end, total: n.all }; };
  /** Whatever the step says: first one thing, then the other. While a timer of this step runs, only what takes so long. */
  function act() {
    const d = ask.d(), K = d?.kitchen; if (!S || !K) return; const i = S.at - 1; if (i < 0) plan = ['ready']; else if (i >= S.steps.length) plan = ['serve']; else { const t = S.timers.find(q => q.i === i && !q.over); plan = t ? deeds(S.steps[i], times(S.steps[i])[t.k]?.at) : deeds(S.steps[i]); } from = Date.now(); doit(); }
  const doit = () => { const K = ask.d()?.kitchen; if (!K || !plan.length) return; const n = min(plan.length - 1, floor((Date.now() - from) / 17000)), k = plan[n]; if (K.want !== k) { K.want = k; fade = Date.now(); if (k === 'chop' || k === 'bake') spoke = Date.now() - 20000; } };
  const LINES = { ready: [['Everything ready?', 'Всё готово?'], ['Hands washed?', 'Руки помыли?']], stir: [['Mmm, it smells good.', 'М-м, как пахнет!'], ['Round and round.', 'Помешиваем, помешиваем.'], ['Shall I taste it?', 'Можно попробую?']], chop: [['Mind your fingers!', 'Берегите пальцы!'], ['Chop, chop, chop.', 'Тук-тук-тук.']], beat: [['Nice and smooth.', 'Чтобы без комочков.'], ['My arm is getting strong.', 'Вот это зарядка!']], bake: [['It is rising!', 'Поднимается!'], ['Careful, it is hot!', 'Осторожно, горячо!']], wait: [['Is it ready yet?', 'Уже готово?'], ['Waiting is the hardest part.', 'Ждать труднее всего.']], serve: [['We did it!', 'У нас получилось!']] };
  let said = 0; const chat = () => { spoke = Date.now(); const K = ask.d()?.kitchen, l = LINES[K?.want || (S.at ? 'stir' : 'ready')]; if (S.timers.some(t => t.over)) return; const t = l[said++ % l.length]; words(t[app.ru ? 1 : 0]); if (said < 6) ask.voice('mm1|hm|mhm|ooh', { v: .6, over: false }); };
  /** His stove makes itself heard at the beginning of a step, then it gets quiet: cooking takes long. */
  const noise = w => { if (Date.now() - fade > 15000 && !/taste|tada|put|plop|tink|lid/.test(w)) return; const q = { cut: ['chop', .5, 3], put: ['put', .5], plop: ['plop', .5], drum: ['drum', .28], whisk: ['whisk', .34, 2], tink: ['tink', .4], lid: ['dome', .5] }[w]; if (q) return app.sounds.on && app.hear() && app.snd.play('cook', q[0] + (q[2] ? 1 + floor(Math.random() * q[2]) : ''), { v: q[1], rate: .95 + Math.random() * .1 }); if (w === 'taste') ask.voice('mm1|mm2|yum1', { v: .8 }); else if (w === 'tada') ask.voice('tada|yay', { v: .9 }); };
  /** He goes to his stove, in his chef's clothes. */
  async function begin() {
    const d = ask.d(); if (!d) return; try { ask.clear(); const K = await d.cooks(); app.snd.load('cook'); if (!on) return; await d.ready?.(); await ask.dress(); if (!on) return; d.onCook = noise; d.pal().then(q => q.visit()).catch(() => 0); K.want = plan[0] || 'ready'; if (!d.act || d.act.name !== 'kitchen') d.do('kitchen'); if (calm) { K.come(true); } act(); glass(); for (const i of S.got) if (S.at < 1) thing(i, true); } catch (e) { console.warn('No stove today:', e.message); } }
  const thing = (i, yes) => { const K = ask.d()?.kitchen, q = S.items[i], n = q ? app.pic(q.n) : -1; if (K && n >= 0) K.thing(n, yes); };

  // ---------- the page ----------
  const mark = i => { const t = S.steps[i], T = times(t); let h = '', at = 0; for (const q of T) { const w = t.slice(q.at, q.to); h += esc(t.slice(at, q.at)) + `<b>${esc(w.length < 15 ? w.replace(/ /g, '\u00a0') : w)}</b>`; /* a short time stays on one line */ at = q.to; } return h + esc(t.slice(at)); };
  const pic = n => { const i = app.pic(n); return i >= 0 ? `<i class="ck-p" style="--x:${i % 12};--y:${floor(i / 12)}"></i>` : ''; };
  function page() {
    const n = S.steps.length, i = S.at; if (i < 1) { const got = S.got.length, all = S.items.length; return all ? `<h3>${say('What you need', 'Что понадобится')}</h3><ul class="ck-l">${S.items.map((q, k) => `<li><button type="button" data-ck="got" data-i="${k}" aria-pressed="${S.got.includes(k)}"><i class="ck-o">${ICO.tick}</i>${pic(q.n)}<span>${esc(q.n)}${q.have === false ? `<small>${say('to buy', 'купить')}</small>` : ''}</span><em>${esc(q.q || '')}</em></button></li>`).join('')}</ul>` : `<h3>${say('Shall we?', 'Начнём?')}</h3><p class="ck-x">${say(`${n} steps`, app.plural(n, 'шаг', 'шага', 'шагов'))}</p>`; }
    if (i > n) { const m = round((Date.now() - S.t0) / 60000); return `<h3 class="ck-end">${say('Enjoy your meal!', 'Приятного аппетита!')}</h3><p class="ck-x">${esc(S.title)}${m > 3 && m < 600 ? say(`, cooked in ${long(m * 60)}.`, `, готово за ${long(m * 60)}.`) : '.'}</p>`; }
    const N = needs(S.steps[i - 1], S.items); return `<p class="ck-x big">${mark(i - 1)}</p>${N.length ? `<ul class="ck-n">${N.map(k => `<li>${pic(S.items[k].n)}<span>${esc(S.items[k].n)}</span>${S.items[k].q ? `<em>${esc(S.items[k].q)}</em>` : ''}</li>`).join('')}</ul>` : ''}`;
  }
  const head = () => { const n = S.steps.length, i = S.at; return i < 1 ? S.items.length ? say(`${S.got.length} of ${S.items.length} ready`, `Готово: ${S.got.length} из ${S.items.length}`) : '' : i > n ? say('Done', 'Готово') : say(`Step ${i} of ${n}`, `Шаг ${i} из ${n}`); };
  function frame() {
    const n = S.steps.length, i = S.at, bar = el.querySelector('.ck-b'); bar.innerHTML = Array.from({ length: n + 1 }, (_, k) => `<i class="${k < i ? 'on' : k === i ? 'at' : ''}"></i>`).join(''); bar.setAttribute('aria-label', head()); el.querySelector('.ck-h b').textContent = head(); el.querySelector('.ck-h h2').textContent = S.title;
    const l = el.querySelector('[data-ck=list]'), r = el.querySelector('[data-ck=read]'), a = el.querySelector('[data-ck=all]'); l.hidden = i < 1 || !S.items.length; a.hidden = i > 0 || !S.items.length || S.got.length === S.items.length; r.hidden = i < 1 || i > n || !ask.reads(S.steps[i - 1]); r.setAttribute('aria-pressed', String(heard));
    const b = el.querySelector('[data-ck=back]'), g = el.querySelector('[data-ck=next]'); b.hidden = i < 1; g.textContent = i < 1 ? say('Start cooking', 'Начать готовить') : i === n ? say('It’s ready!', 'Готово!') : i > n ? S.ate ? say('I ate this', 'Я это съел(а)') : say('Finish', 'Закончить') : say('Next', 'Дальше');
  }
  /** As big as there is room for. */
  const SIZES = [40, 36, 32, 29, 26.5, 24, 22];
  function fit() { if (!el) return; const p = el.querySelector('.ck-c'), q = p.querySelector('.ck-pg:not(.off)'), W = p.clientWidth, H = p.clientHeight; if (!q || !W) return; if (!q.querySelector('.big')) return void q.style.removeProperty('--z'); for (const z of SIZES) { if (z > 34 && W < 480 || z > 30 && W < 330 || z < 24 && W > 350) continue; q.style.setProperty('--z', z + 'px'); if (q.scrollHeight <= H + 1) break; } p.classList.toggle('long', q.scrollHeight > H + 2); }
  function paint(dir) {
    const c = el.querySelector('.ck-c'), old = c.querySelector('.ck-pg:not(.off)'), q = document.createElement('div'); q.className = 'ck-pg'; q.innerHTML = page(); if (old) { old.classList.add('off'); old.setAttribute('aria-hidden', 'true'); if (dir && !calm && old.animate) old.animate([{ transform: old.style.transform || 'none', opacity: 1 }, { transform: `translateX(${-dir * 46}%)`, opacity: 0 }], { duration: 210, easing: 'cubic-bezier(.4,0,.8,.6)', fill: 'forwards' }).onfinish = () => old.remove(); else old.remove(); }
    c.append(q); c.scrollTop = 0; frame(); el.querySelector('.ck-ts').dataset.key = '-'; timers(); fit(); if (dir && !calm && q.animate) q.animate([{ transform: `translateX(${dir * 46}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, delay: 70, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' });
  }
  function go(dir) {
    if (!S) return; const n = last(), to = S.at + dir; if (to < 0) return; if (to > n) return finish(); if (S.at < 1 && dir > 0) { S.t0 = S.t0 || Date.now(); ask.d()?.kitchen?.tip(); } S.at = to; app.sound(to === n ? 'ok' : 'light'); app.feel?.('light'); keep(); paint(dir); act(); words(''); spoke = Date.now() - 17000; ask.hush(); if (heard) read(); beat(); }
  /** A step is read aloud; whoever wants that once gets it for the next ones, too. */
  const read = () => { const i = S.at - 1; if (i >= 0 && i < S.steps.length && ask.reads(S.steps[i])) ask.read(S.steps[i]); };
  function finish() { const f = S.ate, t = S.title; if (f) app.ate?.(f); ask.done(S.id); app.sound('ok'); end(); app.toast?.(say(`${t}: enjoy!`, `${t}: приятного аппетита!`)); }
  /** It is over: nothing is kept, nothing rings any more. */
  function end() { quiet(); S = null; keep(); app.alarms(); beat(); if (on) ask.close(); row(); }

  const tap = e => { const b = e.target.closest('[data-ck]'); if (!b || !S) return; const k = b.dataset.ck, t = b.closest('[data-t]'), T = t && S.timers.find(q => `${q.i}.${q.k}` === t.dataset.t); if (T?.over) quiet();
    if (k === 'next') go(1); else if (k === 'back') go(-1); else if (k === 'start') start(S.at - 1, +b.dataset.k); else if (k === 'more' && T) more(T, +b.dataset.s); else if (k === 'drop' && T) drop(T);
    else if (k === 'got') { const i = +b.dataset.i, yes = !S.got.includes(i); S.got = yes ? [...S.got, i] : S.got.filter(q => q !== i); b.setAttribute('aria-pressed', String(yes)); app.sound(yes ? 'tick' : 'untick'); app.feel?.('light'); keep(); frame(); thing(i, yes); if (yes && S.got.length === S.items.length) { words(say('That’s everything!', 'Всё на месте!')); ask.voice('yay|ooh', { v: .8 }); } }
    else if (k === 'all') { const L = S.items.map((_, i) => i).filter(i => !S.got.includes(i)); app.sound('ok'); L.forEach((i, n) => setTimeout(() => { if (!S || S.got.includes(i)) return; S.got.push(i); el.querySelector(`[data-i="${i}"]`)?.setAttribute('aria-pressed', 'true'); thing(i, true); keep(); frame(); }, calm ? 0 : n * 90)); }
    else if (k === 'list') { app.sound('open'); app.sheet(`<h3>${say('What you need', 'Что понадобится')}</h3><div class="ck-sheet">${S.items.map(q => `<div class="kv"><span>${esc(q.n)}</span><b>${esc(q.q || '')}</b></div>`).join('')}</div>`, []); }
    else if (k === 'read') { heard = !heard; b.setAttribute('aria-pressed', String(heard)); app.sound(heard ? 'on' : 'off'); if (heard) { app.unlock(); read(); } else ask.hush(); } };
  /** The page follows the finger to the side. */
  let hand = Date.now(), press = null; const down = e => { if (e.pointerType === 'mouse' && e.button || e.target.closest('.ck-l,button')) return; press = { x: e.clientX, y: e.clientY, id: e.pointerId, far: 0, go: 0 }; };
  const move = e => { if (!press || e.pointerId !== press.id) return; const dx = e.clientX - press.x, dy = e.clientY - press.y; if (!press.go) { if (abs(dy) > 10 && abs(dy) > abs(dx)) { press = null; return; } if (abs(dx) < 9) return; press.go = 1; } press.far = dx; const q = el.querySelector('.ck-pg:not(.off)'), end = dx > 0 && S.at < 1 || dx < 0 && S.at >= last(); if (q) q.style.transform = `translateX(${end ? dx * .22 : dx}px)`; };
  const up = e => { const p = press; press = null; if (!p || !p.go) return; const q = el.querySelector('.ck-pg:not(.off)'), dir = p.far < 0 ? 1 : -1, ok = e.type === 'pointerup' && abs(p.far) > 54 && !(dir < 0 && S.at < 1) && !(dir > 0 && S.at >= last()); if (ok) return go(dir); if (!q) return; const was = q.style.transform; q.style.transform = ''; if (!calm && q.animate) q.animate([{ transform: was }, { transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.8,.3,1)' }); };

  function build() {
    if (el) return; el = document.createElement('section'); el.className = 'cook'; el.id = 'cook'; el.setAttribute('aria-label', say('Cook with Domo', 'Готовим с Домо'));
    el.innerHTML = `<div><div class="ck-b" role="img"></div><div class="ck-h"><div><h2></h2><b></b></div><button type="button" class="ck-g" data-ck="all">${say('All here', 'Всё есть')}</button><button type="button" class="ck-g" data-ck="list" aria-label="${say('Ingredients', 'Продукты')}">${ICO.list}<span>${say('Ingredients', 'Продукты')}</span></button><button type="button" class="ck-g ck-i" data-ck="read" aria-label="${say('Read aloud', 'Читать вслух')}">${ICO.loud}</button></div><div class="ck-c" aria-live="polite"></div><div class="ck-ts"></div><div class="ck-go"><button type="button" class="btn" data-ck="back">${say('Back', 'Назад')}</button><button type="button" class="btn main" data-ck="next"></button></div></div>`; body.append(el); void el.offsetWidth;
    addEventListener('pointerdown', () => { hand = Date.now(); const d = ask.d(); if (d) d.slow = false; }, { passive: true, capture: true }); el.addEventListener('click', tap); const c = el.querySelector('.ck-c'); c.addEventListener('pointerdown', down); addEventListener('pointermove', move, { passive: true }); addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('resize', () => on && setTimeout(fit, 80)); addEventListener('keydown', e => { if (!on || app.busy() || e.altKey || e.ctrlKey || e.metaKey) return; if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (S) turn(); if (on) awake(); } });
  }
  /** The screen stays on as long as the recipe is open. Not every phone allows it. */
  const awake = async () => { try { if (!navigator.wakeLock || lock && !lock.released) return; lock = await navigator.wakeLock.request('screen'); if (!on) sleep(); else if (S?.at < 1) words(say('The screen stays on.', 'Экран не погаснет.')); } catch { lock = null; } }, sleep = () => { const l = lock; lock = null; l?.release?.().catch?.(() => 0); };

  return {
    get on() { return on; }, get busy() { return !!S; }, title: () => S?.title || '',
    open, end, row, fit,
    /** Every moment while he cooks: whatever interrupted him, he goes on. */
    turn() { const d = ask.d(); if (!on || !d?.kitchen) return; d.slow = Date.now() - hand > 45000; /* nobody has touched the phone for a while: he moves a little less often, that saves the battery */ doit(); if (!d.act && d.mood === 'idle' && d.kitchen.on) d.do('kitchen'); },
    /** The view is closed. The step and the timers stay. */
    left() { if (!on) return; on = false; ask.hush(); sleep(); const d = ask.d(); if (d) { d.kitchen?.leave(calm); if (d.act?.name === 'kitchen') d.stop(); d.onCook = null; d.slow = false; } if (S && S.at < 1 && !S.timers.length) { S = null; keep(); } row(); beat(); },
    /** After a restart: what was cooking? */
    resume() { const o = still(); if (!o || !Array.isArray(o.steps) || !Array.isArray(o.timers) || Date.now() - o.on > CLOSED && !o.timers.some(t => !t.over && t.end > Date.now())) { if (o) localStorage.removeItem('nest_cook'); return; } S = o; if (o.timers.some(t => !t.over)) app.snd.load('cook'); turn(); row(); beat(); }
  };
  /** Opens the stove: with a new dish, or with the one that is already cooking. */
  async function open(dish) {
    if (dish && S && S.id !== dish.id && (running().length || S.at > 0 && S.at <= S.steps.length)) { if (!await app.sure(say(`“${S.title}” is still cooking. Stop it?`, `«${S.title}» ещё готовится. Закончить?`), say('Stop it and cook this', 'Закончить и готовить это'))) return; quiet(); S = null; }
    if (dish) { const o = S && S.id === dish.id && S.at > 0 ? S : null; S = o || { id: dish.id, title: dish.title, items: dish.items || [], steps: dish.steps, minutes: dish.minutes || 0, ate: dish.ate || '', at: 0, got: [], timers: [], t0: 0, on: Date.now() }; }
    if (!S || on) return; build(); on = true; hand = Date.now(); keep(); ask.open(); paint(0); row(); beat(); awake(); act(); begin(); spoke = Date.now() - 18000; el.querySelector('[data-ck=next]').focus({ preventScroll: true }); }
}
