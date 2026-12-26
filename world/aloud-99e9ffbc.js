// Reads any text aloud with the voice the phone has on board: the notes on the fridge, an answer, or what somebody types for him.
// What the family writes stays on the phone, so voices that need a server are not used. A page inside the Android app has no voices of its own; from version 18 on the app lends it the phone's.
const ODD = /albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|eddy|flo\b|grandma|grandpa|reed|rocko|sandy|shelley|fred|junior|kathy|ralph/i, HIGH = { en: 1.55, ru: 1.5 };

/** `ask.on()`: may there be sound? `ask.changed()`: the phone has just told us its voices. */
export function aloud(app, ask) {
  const S = window.speechSynthesis, N = typeof window.DomoAndroid?.speak === 'function' ? window.DomoAndroid : null; let own = {}, now = null, n = 0, open = false, tries = 0; const kept = [];
  /** The language of a text, by its letters. */
  const of = t => { const c = r => (String(t).match(r) || []).length, ru = c(/[а-яё]/gi), en = c(/[a-z]/gi), ka = c(/[ა-ჿ]/g); return ka > ru && ka > en ? 'ka' : ru > en ? 'ru' : en ? 'en' : app.ru ? 'ru' : 'en'; };
  /** Which voices are there? The answer may take a moment, so it is asked for early. */
  const look = () => {
    const was = Object.keys(own).join(); if (N) { let q = {}; try { q = JSON.parse(N.voices()); } catch (e) {} own = { ...q.en ? { en: 1 } : {}, ...q.ru ? { ru: 1 } : {} }; if (/asleep|loading/.test(q.s) && tries++ < 12) setTimeout(look, 700); }
    else if (S) { const L = (S.getVoices() || []).filter(v => v.localService && !ODD.test(v.name)), best = k => { const M = L.filter(v => new RegExp('^' + k + '\\b', 'i').test(v.lang.replace('_', '-'))); return M.find(v => v.default) || M.find(v => /samantha|milena|enhanced|natural/i.test(v.name)) || M[0]; }; own = {}; for (const k of ['en', 'ru']) { const v = best(k); if (v) own[k] = v; } }
    if (Object.keys(own).join() !== was) ask.changed(); };
  if (S && !N) { S.addEventListener?.('voiceschanged', look); if (!S.addEventListener) S.onvoiceschanged = look; } setTimeout(look, 0);
  const can = t => !!own[t === undefined ? app.ru ? 'ru' : 'en' : of(t)], heard = f => { const q = now; if (!q) return; now = null; clearTimeout(q.late); q.done(f); };
  const stop = () => { n++; if (N) N.speakStop(); else if (S && (now || S.speaking || S.pending)) S.cancel(); heard(false); };
  if (N) window.domoNativeSpoke = (id, what) => { if (now && id === 'domo' + now.n && /end|error/.test(what)) heard(what === 'end'); };
  return {
    can, of, stop,
    /** Phones let a page speak only after a touch. This is that touch: nothing is heard. */
    wake() { if (open || N || !S) return; open = true; const u = new SpeechSynthesisUtterance(' '); u.volume = 0; kept.push(u); S.speak(u); },
    /** Reads it; done when the last word is spoken. With his sounds off, or without a voice, it takes as long as reading it does. */
    say(t) { stop(); t = String(t).trim(); return new Promise(done => {
      const k = of(t), loud = ask.on() && can(t); now = { n, done, late: setTimeout(() => { if (loud) { if (N) N.speakStop(); else S.cancel(); } heard(false); }, loud ? 4000 + t.length * 140 : 900 + t.length * 62) }; if (!loud) return;
      if (N) return N.speak('domo' + n, t, k, HIGH[k], 1); const my = n, L = t.match(/[^.!?…\n]+[.!?…\n]*/g) || [t]; kept.length = 0;
      L.forEach((p, i) => { const u = new SpeechSynthesisUtterance(p.trim()); u.voice = own[k]; u.lang = own[k].lang; u.pitch = HIGH[k]; u.rate = 1; const end = ok => () => { if (my === n && (i === L.length - 1 || !ok)) heard(ok); }; u.onend = end(true); u.onerror = end(false); kept.push(u); /* a voice whose sentence is forgotten never says that it is done */ S.speak(u); }); }); },
    get busy() { return !!now; } };
}
