// Somebody else's birthday. The cake and the candles are only for the person whose day it is (cake.js); here is what all the others can do: wish something nice, wrap a present, send a hug, dance.
// And the presents that have come for me: Domo brings them as soon as he has a moment. How they travel, the sheets and the boxes on the page: index.html (GIFTS). The two scenes: domo-parcel.js.
import { dayOf } from './finds-c9802eab.js';

/** ask: d(), calm, on() this page is open, visiting(), free() he has nothing to do, act, words, bub, fx, voice, load, room(), over(), candles(), dance(), title(). */
export function party(app, ask) {
  const { say, store } = app, P = app.presents; let asked = 0, busy = 0, now = [], guard = 0, wet = 0;
  const today = () => dayOf(Date.now()), read = () => { try { return JSON.parse(store.get('nest_wish')) || {}; } catch { return {}; } }, keep = o => store.set('nest_wish', JSON.stringify({ ...read(), ...o }));
  /** The first feast of the day, when it is not mine. */
  const feast = () => { const q = app.feasts()[0]; return q && q.role !== 'mine' ? q : null; }, can = () => app.hugs.can(), sent = q => app.feastSent(q);
  const line = q => sent(q) ? P.away(q.to.join(say(' and ', ' и '))) : app.feastName(q.d) + ' ' + (q.role === 'kin' ? can() ? say('Shall we send something nice?', 'Отправим что-нибудь приятное?') : say('Shall we celebrate?', 'Отпразднуем?') : say('Is it you, or somebody we can send a present to?', 'Это вы? Или кому-то из семьи отправим подарок?'));
  const names = L => { const N = [...new Set(L.map(n => n.by || say('Somebody', 'Кто-то')))]; return N.length < 2 ? N[0] : N.slice(0, -1).join(', ') + say(' and ', ' и ') + N[N.length - 1]; };
  const came = L => L.length === 1 ? say(`A present from ${names(L)}!`, `Вам подарок! От кого: ${names(L)}`) : say(`${L.length} presents for you, from ${names(L)}!`, `Вам ${L.length} ${app.plural(L.length, 'подарок', 'подарка', 'подарков')}! От кого: ${names(L)}`);
  const show = () => { if (now.length) { const L = now; now = []; P.shown(L.map(n => n.id)); app.feel('light'); } }, over = () => { clearTimeout(guard); busy = 0; };
  const ready = async () => { const d = ask.d(); await Promise.all([d.parcels(), Promise.race([Promise.all(['hug', 'yule'].map(p => ask.load(p))), new Promise(ok => setTimeout(ok, 1500))])]); await d.ready(); };
  async function bring(L) {
    const d = ask.d(); busy = 1; now = L; clearTimeout(guard); guard = setTimeout(() => { show(); over(); }, 20000); try { await ready(); } catch (e) { console.warn('No parcel:', e.message); show(); return over(); }
    if (!ask.free()) { now = []; return over(); } d.house?.vanish(); ask.bub(came(L), 5600); ask.act('bringbox', { box: P.of(L[0]).box }); if (d.act?.name !== 'bringbox' && !d.later) { show(); over(); } }
  return {
    get busy() { return !!busy; },
    /** For the pictures of the day: 1 there is something to send, 0 done, null nobody's feast but mine. */
    get left() { const q = feast(); return !q ? null : sent(q) || read().on === today() && (q.role !== 'kin' || !can()) ? 0 : 1; },
    /** The page about it in a visit. */
    open() { const d = ask.d(), q = feast(); if (!q) return ask.over(); const first = read().on !== today(); keep({ on: today() }); ask.load('party'); ask.words(line(q)); ask.room(); if (d && !ask.calm && !d.act) { ask.act('party'); if (first) { d.confetti(); ask.fx('popper', { v: .5 }); } } },
    tiles() {
      const q = feast(); if (!q) return ''; const e = app.esc, one = q.role === 'kin' && q.to.length === 1 ? q.to[0] : '', b = (id, t, c = '') => `<button type="button" data-v="party" data-id="${id}"${c ? ` class="${c}"` : ''}>${t}</button>`;
      return `<div class="hs"><div class="hsb">${can() ? b('gift', sent(q) ? say('Another present', 'Другой подарок') : say('Wrap a present', 'Упаковать подарок'), sent(q) ? '' : 'go') : ''}${q.role === 'guest' ? b('me', say('That’s me!', 'Это я!')) : ''}${can() && q.role === 'kin' ? b('hug', one ? say(`Hug ${e(one)}`, `Обнять: ${e(one)}`) : say('Send a hug', 'Послать объятия')) : ''}${q.role === 'kin' ? b('dance', say('Dance', 'Танцевать')) : b('candles', say('Light the candles', 'Зажечь свечи'))}${b('stop', say('Back', 'Назад'), 'q')}</div></div>`; },
    do(k) {
      const q = feast(); if (k === 'stop' || !q) return ask.over(); if (k === 'gift') return P.make(q.d); if (k === 'hug') return app.hugs.make(q.to[0]); if (k === 'dance') return ask.dance(); if (k === 'candles') return ask.candles();
      if (k === 'me') { app.itsMe(q.d); ask.candles(); } },
    /** Once on the day he brings it up. */
    look() { const q = feast(); if (!q || asked === today() || sent(q) || read().told === today() || read().on === today()) return false; asked = today(); keep({ told: today() }); ask.bub(line(q), 9500, () => ask.open()); return true; },
    /** He has a moment: is there a present to bring? */
    bringing() { if (busy) return true; const L = P.fresh(); if (!L.length) return false; const d = ask.d(), full = d.sky?.wet(); /* his hands are full with the umbrella */ if (!ask.calm && (full || !ask.free())) { if (!wet) wet = Date.now(); if (!full || Date.now() - wet < 9000) return false; }
      wet = 0; if (!ask.calm && !full) { bring(L); return true; } now = L; ask.bub(came(L), 5200); if (!ask.calm) d.hearts(6); show(); return true; },
    /** One is on its way: he throws it off and waves. */
    sent(to, box) { const d = ask.d(), t = P.away(to), tell = () => { if (ask.visiting()) { ask.words(t); if (ask.on()) ask.room(); } else ask.bub(t, 5200); }; if (!d || !d.visible) return false; if (ask.calm) { tell(); d.hearts(6); return true; }
      (async () => { try { await ready(); if (!busy) ask.act('sendbox', { box }); } catch (e) { console.warn('No parcel:', e.message); } tell(); })(); return true; },
    /** What happens in the two scenes. */
    heard(what) {
      const { fx, voice } = ask; switch (what) {
        case 'come': fx('heart', { v: .6, pan: .4, rate: 1.12 }); break;
        case 'got': fx('catch', { v: .7 }); voice('ooh|wow', { wait: .1 }); app.feel('light'); break;
        case 'rattle': fx('rattle1|rattle2', { v: .7 }); break;
        case 'show': voice('yay|tada', { v: .85 }); break;
        case 'go': fx('throw', { v: .4, rate: .85 }); break;
        case 'down': fx('twinkle', { v: .5 }); show(); break;
        case 'make': fx('glow', { v: .45, rate: 1.15 }); break;
        case 'pat': fx('pat1|pat2', { v: .45, rate: 1.1 }); break;
        case 'fly': fx('fly', { v: .75, pan: .3 }); voice('wee|hup', { v: .8 }); app.feel('light'); break;
        case 'wave': voice('hey|yay', { v: .7 }); break;
        case 'end': show(); over(); break;
      } },
    /** The page changes. */
    leave() { const d = ask.d(); if (/^(bringbox|sendbox)$/.test(d?.act?.name || '')) d.stop(); else if (busy && !d?.later) { now = []; over(); } }
  };
}
