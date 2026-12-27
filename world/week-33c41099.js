// The Sunday edition of "Domo News": the family's week in numbers, what the next one brings, and one number Domo has made up himself.
// The facts come from the page (index.html: weekFacts, weekMoney) and stay on the phone. Whoever misses it on Sunday finds it in Monday's paper.
const JOKES = [
  ['126', 'hours the cat slept. That is an estimate.', 'часов спал котик. Примерно.'], ['1', 'sock is still missing.', 'носок так и не нашёлся.'], ['14', 'times Domo checked the fridge. To be safe.', 'раз Домо заглянул в холодильник. На всякий случай.'], ['7', 'mornings, and Domo was up first every time.', 'утр подряд Домо вставал раньше всех.'],
  ['3', 'fish swam through the cat’s dreams.', 'рыбки проплыли мимо котика во сне.'], ['0', 'regrets about the last cookie.', 'сожалений о последнем печенье.'], ['2', 'naps in one afternoon. A personal best.', 'раза вздремнул за один день. Личный рекорд.'], ['41', 'times the cat was called beautiful. She agrees.', 'комплимент получил котик. И со всеми согласен.'],
  ['5', 'clouds that looked like a potato.', 'облаков были похожи на картошку.'], ['1', 'very good idea. Domo has written it down somewhere.', 'отличная мысль. Домо её где-то записал.']];

/** app: the page. ask: { tree() its height in cm or 0, finds(from) how many are new since that day, album() }. */
export function sunday(app, ask) {
  const { say, esc, store } = app, KEY = 'nest_week', read = () => { try { return JSON.parse(store.get(KEY)) || {}; } catch (e) { return {}; } }, many = (n, en1, en, r1, r2, r5) => app.ru ? app.plural(n, r1, r2, r5) : n === 1 ? en1 : en, H = t => `<h4 class="np-h">${t}</h4>`;
  /** How the tree has grown: last Sunday's height is remembered here. */
  const grown = (mon, keep) => { const now = ask.tree(), v = read(); if (!now) return null; if (keep && v.mon !== mon) store.set(KEY, JSON.stringify({ ...v, mon, cm: now, was: v.cm || 0 })); const was = v.mon === mon ? v.was : v.cm; return { now, more: was && now > was ? now - was : 0 }; };

  function numbers(w, mon) {
    const L = [], put = (n, text, more, to) => L.push({ n, text, more, to }), C = w.chores;
    if (w.bought) put(w.bought >= w.cap ? w.cap + '+' : w.bought, many(w.bought, 'thing carried home', 'things carried home', 'покупку принесли домой', 'покупки принесли домой', 'покупок принесли домой'), '', ['list']);
    if (w.bills) put(w.bills, many(w.bills, 'bill paid', 'bills paid', 'счёт оплатили', 'счёта оплатили', 'счетов оплатили'), '', ['debts', 'bills']);
    if (C) { const who = Object.entries(C).sort((a, b) => b[1] - a[1]), n = who.reduce((q, x) => q + x[1], 0); if (n) put(n, many(n, 'chore done', 'chores done', 'дело сделали по дому', 'дела сделали по дому', 'дел сделали по дому'), who.length > 1 ? who.slice(0, 5).map(x => `${x[0]} ${x[1]}`).join(', ') + '.' + (who[0][1] > who[1][1] ? ' ' + say(`Golden broom of the week: ${who[0][0]}.`, `Золотой веник недели: ${who[0][0]}.`) : '') : '', ['rem', 'chores']); }
    for (const j of w.jars || []) put(j.text, j.x > 0 ? say('put aside', 'отложили в копилку') : say('taken out of the jar', 'взяли из копилки'), '', ['debts', 'jar']);
    if (w.hugs) put(w.hugs, many(w.hugs, 'hug sent', 'hugs sent', 'раз обнялись издалека', 'раза обнялись издалека', 'раз обнялись издалека'));
    const T = grown(mon); if (T) put(say(`${T.now} cm`, `${T.now} см`), say('of tangerine tree', 'мандаринового дерева'), T.more ? say(`${T.more} more than a week ago.`, `На ${T.more} больше, чем неделю назад.`) : '');
    const f = ask.finds(mon); if (f) put(f, many(f, 'new find in Domo’s album', 'new finds in Domo’s album', 'новая находка в альбоме Домо', 'новые находки в альбоме Домо', 'новых находок в альбоме Домо'), '', 'album');
    const J = JOKES[Math.floor(mon / 7) % JOKES.length]; put(J[0], J[app.ru ? 2 : 1]); return L;
  }
  const cell = (q, i) => { const tag = q.to ? 'button type="button"' : 'div'; return `<${tag} class="np-num"${q.to ? ` data-num="${i}"` : ''}><b>${esc(q.n)}</b><span>${esc(q.text)}${/[.!]$/.test(q.text) || q.more ? '' : '.'}${q.more ? '. ' + esc(q.more) : ''}</span></${q.to ? 'button' : 'div'}>`; };

  /** What was spent, with a column for each day. The highest one carries its number; a tap on another day moves it there. */
  function money(box, m, back) {
    if (!m) { box.remove(); return; } const top = Math.max(...m.days), best = m.days.indexOf(top), diff = Math.round(m.sum - m.before), near = m.before > 0 && Math.abs(diff) <= m.before * .05, than = back ? ['the week before', 'неделей раньше'] : ['by this time last week', 'к этому часу неделю назад'];
    box.classList.remove('wait'); box.innerHTML = !m.sum ? `<p class="np-sum"><b>0</b> ${say('spent. The wallet has slept well.', 'потратили. Кошелёк отлично выспался.')}</p>` : `<p class="np-sum"><b>${esc(app.sum(m.sum, m.cur))}</b> ${back ? say('spent last week', 'за прошлую неделю') : say('spent this week', 'за эту неделю')}</p>
      ${m.before > 0 ? `<p class="np-cmp">${near ? back ? say('About as much as the week before.', 'Примерно столько же, сколько неделей раньше.') : say('About as much as by this time last week.', 'Примерно столько же, сколько к этому часу неделю назад.') : diff < 0 ? say(`${esc(app.sum(-diff, m.cur))} less than ${than[0]}.`, `На ${esc(app.sum(-diff, m.cur))} меньше, чем ${than[1]}.`) : say(`${esc(app.sum(diff, m.cur))} more than ${than[0]}.`, `На ${esc(app.sum(diff, m.cur))} больше, чем ${than[1]}.`)}</p>` : ''}
      <div class="np-bars" role="group" aria-label="${say('Spent on each day', 'Траты по дням')}">${m.days.map((v, i) => `<button type="button" data-day="${i}" aria-pressed="${i === best}" aria-label="${esc(m.names[i][0])}: ${esc(app.sum(v, m.cur))}"><em>${esc(app.sum(v, m.cur, true))}</em><i style="height:${v > 0 ? Math.max(3, Math.round(v / top * 84)) : 0}px"></i><small>${esc(m.names[i][1])}</small></button>`).join('')}</div>
      ${m.top ? `<p class="np-cmp">${say('The biggest', 'Самая большая покупка')}: ${esc(m.top.note)}, ${esc(app.sum(m.top.amount, m.cur))}.</p>` : ''}${m.also ? `<p class="np-cmp">${say('And', 'И ещё')} ${esc(m.also)}.</p>` : ''}`;
    box.querySelectorAll('[data-day]').forEach(b => b.addEventListener('click', () => { app.sound('light'); app.feel?.('soft'); box.querySelectorAll('[data-day]').forEach(q => q.setAttribute('aria-pressed', String(q === b))); }));
  }

  return {
    /** The Monday whose week is told: on Sunday the one that ends today, on Monday the one before, for whoever has missed it. */
    get now() { const d = app.week.day; return d === 0 ? app.week.monday : 0; }, get missed() { const v = read(), m = app.week.monday - 7; return app.week.day === 1 && v.seen !== m ? m : 0; },
    html(mon, head) {
      const w = app.week.facts(mon), L = numbers(w, mon); this.list = L;
      return `${head ? H(say('The week in numbers', 'Неделя в цифрах')) : ''}${w.money ? `<section class="np-money wait" aria-live="polite"><p class="np-cmp">${say('Domo is still adding up the receipts…', 'Домо ещё складывает чеки…')}</p><div class="np-bars" aria-hidden="true">${[30, 52, 24, 66, 44, 84, 38].map(h => `<span><i style="height:${h}px"></i><small>&nbsp;</small></span>`).join('')}</div></section>` : ''}
        <div class="np-nums">${L.map(cell).join('')}</div>${w.next ? `${H(say('Coming up', 'Впереди'))}${w.next.length ? `<ul class="np-next">${w.next.map((x, i) => `<li><button type="button" data-next="${i}"><b>${esc(x.day)}</b><span>${esc(x.text)}</span></button></li>`).join('')}</ul>` : `<p class="np-text">${say('Nothing planned. How nice.', 'Никаких планов. Красота.')}</p>`}` : ''}`;
    },
    /** The page is there: fills in the money, and makes the numbers lead where they belong. */
    wire(p, mon) {
      const box = p.querySelector('.np-money'), L = this.list, w = app.week.facts(mon), leave = go => { app.sound('light'); app.close(); setTimeout(go, 260); }; grown(mon, true); store.set(KEY, JSON.stringify({ ...read(), seen: mon })); app.week.read();
      p.querySelectorAll('[data-num]').forEach(b => b.addEventListener('click', () => { const to = L[b.dataset.num].to; leave(() => to === 'album' ? ask.album() : app.open(...to)); })); p.querySelectorAll('[data-next]').forEach(b => b.addEventListener('click', () => leave(w.next[b.dataset.next].go)));
      if (box) app.week.money(mon).then(m => box.isConnected && money(box, m, mon < app.week.monday)).catch(e => { console.warn('The week is not added up:', e.message); box.remove(); });
    } };
}
