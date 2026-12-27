// Hugs in the family. Somebody sends one from their phone, and here Domo brings it as soon as the app is open and he has a moment: a heart floats down, he hugs you, and a card stays on the page.
// The notes that carry the hugs, the sheet to send one and the card: index.html (HUGS). The scene itself: domo-hug.js.

/** ask: d() Domo, calm, say(en, ru), bub, words, act(name, opt), free() he has nothing to do, home() where the view belongs, visiting(), fx, voice, feel, load(). */
export function hugs(app, ask) {
  const { $, say } = app, H = app.hugs, hello = document.querySelector('.hello'); let busy = 0, now = [], wet = 0, guard = 0;
  /** "Anna and Mark": who hugs. */
  const names = L => { const N = [...new Set(L.map(n => n.by || say('Somebody', 'Кто-то')))]; return N.length < 2 ? N[0] : N.slice(0, -1).join(', ') + say(' and ', ' и ') + N[N.length - 1]; }, many = L => new Set(L.map(n => n.by)).size > 1;
  const line = L => many(L) ? say(`${names(L)} hug you!`, `${names(L)} обнимают вас!`) : say(`${names(L)} hugs you!`, `${names(L)} обнимает вас!`);
  /** The page below his picture, or nothing when it lies beside it. */
  const below = () => { const p = document.querySelector(ask.visiting() ? '.care' : '.paper'), r = p && p.getBoundingClientRect(); return !r || r.left > 40 || innerWidth - r.right > 40 ? null : () => { const q = p.getBoundingClientRect(); return { left: 0, top: q.top, width: innerWidth, height: innerHeight - q.top }; }; };
  /** He holds it firmly: what stands on the page gives way a little. */
  const page = () => ask.visiting() ? [document.querySelector('.care>div')] : [$('hugs'), $('view'), $('notes')], press = k => { for (const e of page()) if (e) { e.style.transformOrigin = '50% 40%'; e.style.transform = k > .003 ? `scale(${(1 - .036 * k).toFixed(4)},${(1 - .006 * k).toFixed(4)})` : ''; } };
  const show = () => { if (now.length) { const L = now; now = []; H.shown(L.map(n => n.id)); app.feel('light'); } }, over = () => { clearTimeout(guard); busy = 0; hello.classList.remove('hush', 'told'); press(0); };
  /** A hug: with a heart from the family, or just so, because somebody asked him for one. */
  async function give(L) {
    const d = ask.d(); busy = 1; now = L || []; clearTimeout(guard); guard = setTimeout(() => { show(); over(); }, 20000);
    try { await Promise.all([d.hugs(), Promise.race([ask.load(), new Promise(ok => setTimeout(ok, 1500))])]); await d.ready(); } catch (e) { console.warn('No hug:', e.message); show(); over(); return; }
    if (L && !ask.free() || !L && !ask.visiting()) { now = []; over(); return; } // something came in between: he tries again later
    d.house?.vanish(); if (L) ask.bub(line(L)); ask.act('hug', { gift: L ? 1 : 0, page: below(), press }); if (d.act?.name !== 'hug' && !d.later) { show(); over(); }
  }
  return {
    get busy() { return !!busy; },
    /** He has a moment: is there a hug to bring, or one of mine that has arrived? */
    look() {
      const d = ask.d(); if (busy) return true; const L = H.fresh(); if (L.length) {
        const full = d.sky?.wet(); /* his hands are full with the umbrella */ if (!ask.calm && (full || !ask.free())) { if (!wet) wet = Date.now(); if (!full || Date.now() - wet < 9000) return false; }
        wet = 0; if (!ask.calm && !full) { give(L); return true; } now = L; ask.bub(line(L), 5200); if (!ask.calm) d.hearts(9); show(); return true; }
      const G = H.got(); if (!G.length) return false; const N = [...new Set(G)].join(say(' and ', ' и ')); ask.bub(say(`Your hug has reached ${N}!`, `Ваши объятия долетели: ${N}!`), 6000); if (!ask.calm) ask.act('love'); ask.voice('aww|yay'); return true;
    },
    /** Somebody asked for a hug, in the visit. */
    me() { if (busy) return; if (ask.calm) { ask.d()?.hearts(9); return; } give(null); },
    /** One is on its way: he presses the heart, lets it fly and waves. */
    sent(to) { const d = ask.d(), t = H.away(to), tell = () => ask.visiting() ? ask.words(t) : ask.bub(t, 5200); if (!d || !d.visible) return false; if (ask.calm) { tell(); d.hearts(9); return true; }
      (async () => { try { await d.hugs(); ask.load(); await d.ready(); if (!busy) ask.act('sendhug'); } catch (e) { console.warn('No heart:', e.message); } tell(); })(); return true; },
    /** What happens in the scene. */
    heard(what) {
      const d = ask.d(), { fx, voice } = ask; switch (what) {
        case 'come': fx('heart', { v: .7, pan: .4 }); break;
        case 'got': fx('catch', { v: .7 }); voice('aww|ooh', { wait: .1 }); break;
        case 'in': fx('glow', { v: .6 }); ask.bub(''); if (!ask.visiting()) hello.classList.add('hush'); break;
        case 'wide': voice('hup|yay', { v: .8 }); break;
        case 'near': d.frame('hug'); ask.bub(''); hello.classList.add('hush'); break;
        case 'hold': fx('squeeze', { v: .8 }); voice('mmm1|mmm2', { wait: .15 }); app.feel('medium'); hello.classList.add('hush'); break;
        case 'hum': fx('squeeze', { v: .45, rate: .94 }); voice('mmm3|mmm2|mmm1', { v: .85, wait: .1 }); app.feel('light'); break;
        case 'go': show(); break;
        case 'back': d.frame(ask.home()); hello.classList.remove('hush'); voice('giggle1|yay|laugh', { v: .85 }); if (ask.visiting()) ask.words(say('There. All warm now.', 'Ну вот, теперь тепло.')); break;
        case 'end': d.frame(ask.home()); show(); over(); break;
        case 'make': fx('glow', { v: .5, rate: 1.12 }); break;
        case 'fly': fx('fly', { v: .75, pan: .3 }); voice('wee|hup', { v: .8 }); app.feel('light'); break;
        case 'wave': voice('hey|yay', { v: .7 }); break;
      }
    },
    /** The page changes, or a finger scrolls away while he holds it. */
    leave() { const d = ask.d(); if (/^(hug|sendhug)$/.test(d?.act?.name || '')) d.stop(); else if (busy && !d?.later) { now = []; over(); } }
  };
}
