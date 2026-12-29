// "Today with Domo": the few little things that wait every day, as five pictures under the title of a visit. Whatever is done gets a tick; nothing of it can be missed or lost.
// On the button that leads there a dot says that something waits. Only the days on which something was done are counted, on this phone (nest_day).
import { dayOf } from './finds-c9802eab.js';

/** Its picture, its name for those who listen to the page, the name of its own sheet of pictures, and the word that stands under it. */
const KINDS = { party: [0, 'A birthday in the family', 'Праздник в семье', 'gft', 'Party', 'Праздник'], cake: [0, 'The cake', 'Праздничный торт', 'cke', 'Cake', 'Торт'], gift: [0, 'Presents under the tree', 'Подарки под ёлкой', 'gft', 'Presents', 'Подарки'], find: [0, 'The find of the day', 'Находка дня', '', 'Bundle', 'Узелок'], abc: [1, 'Letters', 'Буквы', '', 'Letters', 'Буквы'], word: [2, 'Words', 'Слова', '', 'Words', 'Слова'], treat: [3, 'A treat for Domo', 'Угощение для Домо', '', 'Treat', 'Угощение'], tree: [4, 'Our tree', 'Наше дерево', '', 'Tree', 'Дерево'], talk: [0, 'Our day', 'Наш день', 'tlk', 'Our day', 'Наш день'] };

/** `ask.state()`: how much waits of each kind, 0 when it is done, null when it is not part of the day. */
export function daily(app, ask) {
  const { store, say } = app, KEY = 'nest_day', on = () => dayOf(Date.now()); let v = null, was = {}, at = 0;
  const read = () => { if (!v) { try { const q = JSON.parse(store.get(KEY)); if (q && Number.isFinite(q.n)) v = q; } catch (e) {} v = v || { on: 0, n: 0, whole: 0 }; } return v; };
  const list = () => Object.entries(ask.state()).filter(([, n]) => n !== null && n !== undefined), left = L => L.filter(([, n]) => n > 0).length;
  /** The first thing done on a day makes it a day together. */
  const count = L => { read(); if (L.length > left(L) && v.on !== on()) { v.on = on(); v.n++; store.set(KEY, JSON.stringify(v)); } };
  const days = () => app.ru ? `Вместе уже ${v.n} ${app.plural(v.n, 'день', 'дня', 'дней')}` : v.n === 1 ? 'Our first day together' : `${v.n} days together`;
  return {
    /** The title of a visit with the pictures below it. */
    html() {
      const L = list(), n = left(L), all = L.length; count(L); if (at !== on()) { at = on(); was = {}; } const fresh = L.filter(([k, q]) => !q && was[k] > 0).map(([k]) => k); for (const [k, q] of L) was[k] = q;
      const line = !n ? say('All done. ', 'Всё готово. ') + days() : n === all ? say('Little things for today', 'Маленькие дела на сегодня') : say(`${all - n} of ${all} done`, `Готово ${all - n} из ${all}`);
      return `<b>${say('Today with Domo', 'Сегодня с Домо')}</b><span>${line}</span><div class="dayrow${all > 4 ? ' many' : ''}" role="group" aria-label="${say('Today with Domo', 'Сегодня с Домо')}">${L.map(([k, q]) => `<button type="button" class="glassy${q ? '' : ' ok'}${fresh.includes(k) ? ' new' : ''}" data-day="${k}" aria-label="${say(KINDS[k][1], KINDS[k][2])}, ${q ? say('waiting', 'ждёт') + (q > 1 ? ': ' + q : '') : say('done for today', 'на сегодня готово')}"><i${KINDS[k][3] ? ` class="${KINDS[k][3]}"` : ''} style="--n:${KINDS[k][0]}"></i>${q > 1 ? `<em>${q}</em>` : ''}<small>${say(KINDS[k][4], KINDS[k][5])}</small></button>`).join('')}</div>`; },
    /** How many things wait. */
    get left() { return left(list()); },
    /** Everything is done: true once a day. */
    whole() { const L = list(); if (!L.length || left(L)) return false; count(L); if (v.whole === on()) return false; v.whole = on(); store.set(KEY, JSON.stringify(v)); return true; },
    get state() { return { v: read(), list: list() }; } };
}
