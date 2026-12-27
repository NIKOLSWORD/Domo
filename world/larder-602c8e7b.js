// Food that wants to be eaten today. Once a day he sniffs at it and says so; a tap on his words leads to everything that is at home.
// The dates belong to the page (index.html: goodTill, eatToday), the move is in domo-fresh.js.
import { dayOf } from './finds-602c8e7b.js'; import { SCULPTED } from './cooler-602c8e7b.js';

/** app: the page. ask: { d(), free(), act(name, options), bub(text, ms, go), load(pack) } from the view with Domo. */
export function larder(app, ask) {
  const { say, store } = app, KEY = 'nest_first', day = () => dayOf(Date.now()); let tried = 0;
  /** What he found out. "It" is never named by a pronoun: a name can be one thing or many. */
  const words = (x, g, more) => { const n = x.n, t = g.guess ? say(`${n}: smells good! Best eaten today.`, `${n}: пахнет вкусно! Лучше съесть сегодня.`) : g.left < 0 ? say(`${n}: the last day was yesterday. Will you have a look?`, `${n}: срок вышел вчера. Проверите?`) : g.left ? say(`${n}: good until tomorrow. Shall we cook something?`, `${n}: до завтра ещё годится. Приготовим что-нибудь?`) : say(`${n}: today is the last day. Shall we cook something?`, `${n}: сегодня последний день. Приготовим что-нибудь?`);
    return t + (more ? ' ' + say(`And there ${more === 1 ? 'is one more thing' : `are ${more} more things`} to use up.`, `И ещё ${more} ${app.plural(more, 'продукт', 'продукта', 'продуктов')}.`) : ''); };
  return {
    /** True as soon as he has something to say today. */
    look() {
      const h = new Date().getHours(), on = day(); if (tried === on || h < 9 || h > 20 || !app.food.dates || app.food.off || +store.get(KEY) >= on) return false;
      const L = app.food.first(); if (!L.length) return false; tried = on; const { x, g } = L[0], p = app.pic(x.n, x.e), k = app.pics[p], food = SCULPTED[k] || 'pic:' + (p < 0 ? app.pics.indexOf('box') : p);
      (async () => { const d = ask.d(); try { ask.load('pets'); await import('./domo-fresh-602c8e7b.js'); await d.taste(food); await d.ready(); } catch (e) { console.warn('Nothing to sniff at:', e.message); }
        if (!ask.free()) { tried = 0; return; } store.set(KEY, String(on)); const bad = !g.guess && g.left < 0; if (d.F[food]?.stage.length) { ask.act('sniff', { food, bad }); ask.voice(bad ? 'uhoh' : 'yum1', { wait: 3.1, v: .7 }); } setTimeout(() => ask.bub(words(x, g, L.length - 1), 8500, () => app.open('meals', 'home')), d.act?.name === 'sniff' ? 2700 : 0); })(); return true; } };
}
