// What Domo can say in whole sentences. They were recorded once and made small (tools/sounds/speech.py talk): one table and one file for each language in world/s6,
// every sentence a little mp3 of its own. The table comes when somebody is with him, the file when he knows the letters of at least one sentence, and only the one he is about to say gets unpacked.
const far = /appassets/.test(location.hostname) ? 'https://nikolsword.github.io/Domo/' : ''; // the Android app does not bring them along
const flat = t => t.toLowerCase().replace(/[’']/g, '').replace(/[^0-9a-zа-яё]+/g, ' ').trim(), STEP = 1 / 30;

/** `ask.knows(text)`: does he know every letter of it? `ask.mean()`: no large files, please. */
export function tongue(app, ask) {
  const P = {}, keys = [], lang = () => app.ru ? 'ru' : 'en', snd = app.snd;
  /** In the app the answers are kept in a store of their own; on the web the service worker does that. */
  const get = async url => { const c = far && window.caches && await caches.open('domo-voice').catch(() => null), was = c && await c.match(url).catch(() => null); if (was) return was; const r = await fetch(far + url); if (!r.ok) throw Error(r.status); if (c) c.put(url, r.clone()).catch(() => 0); return r; };
  const pack = k => P[k] || (P[k] = { at: null, data: null, lost: 0 });
  /** The table: which sentences there are, where each begins in the file and how long it is. */
  const table = (k = lang()) => { const p = pack(k); if (p.at || p.asking || Date.now() - p.lost < 30000) return p.asking; return p.asking = get(`world/s6/talk-${k}.json`).then(r => r.json()).then(L => { let at = 0; p.at = new Map(L.map(([t, size, ms]) => { const q = [flat(t), { t, at, size, ms }]; at += size; return q; })); p.size = at; }).catch(e => { p.lost = Date.now(); console.warn('No sentences:', e.message); }).then(() => { p.asking = null; }); };
  const file = (k = lang()) => { const p = pack(k); if (p.data || p.fetching) return p.data ? Promise.resolve(p.data) : p.fetching; if (Date.now() - p.lost < 30000) return Promise.reject(Error('later')); return p.fetching = get(`world/s6/talk-${k}.bin`).then(r => r.arrayBuffer()).then(b => { if (b.byteLength !== p.size) throw Error('cut off'); return p.data = b; }).catch(e => { p.lost = Date.now(); throw e; }).finally(() => { p.fetching = null; }); };
  const cut = t => (t.match(/[^.!?…:]+[.!?…:]*/g) || []).map(q => q.trim()).filter(Boolean);
  /** A sentence with somebody's name at its end is said without it: "Hi, Anna!" becomes "Hi!" */
  const row = t => { const M = pack(lang()).at; return M && (M.get(flat(t)) || M.get(flat(t.replace(/,[^,]*$/, '')))); }, can = t => { const q = row(t); return q && ask.knows(q.t) ? q : null; };
  /** How loud he is in every thirtieth of a second, so that his mouth can follow. */
  const lips = (buf, from = 0, long = buf.duration) => { const d = buf.getChannelData(0), n = buf.sampleRate * STEP | 0, a = Math.max(0, from * buf.sampleRate | 0), N = Math.max(1, Math.ceil(long / STEP)), L = new Float32Array(N); let top = 1e-6; for (let i = 0; i < N; i++) { let s = 0; for (let j = 0; j < n; j += 3) { const v = d[a + i * n + j] || 0; s += v * v; } L[i] = Math.sqrt(s * 3 / n); if (L[i] > top) top = L[i]; } for (let i = 0; i < N; i++) L[i] = Math.pow(L[i] / top, .7); return L; };
  return {
    /** Fetches what he will need: the table, and the sentences themselves as soon as he can say one. */
    ready() { if (ask.mean()) return; const k = lang(), p = pack(k), go = () => { if (p.at && !p.data && !p.fetching && [...p.at.values()].some(q => ask.knows(q.t))) file(k).catch(e => console.warn('No voice:', e.message)); }; if (p.at) go(); else table(k)?.then(go); },
    /** The sentences of a text that he can say, in their order. */
    parts(t) { return cut(t).map(can).filter(Boolean); },
    /** Is every sentence of it one that he can say? */
    whole(t) { const L = cut(t); return L.length > 0 && L.every(can); },
    /** One sentence, unpacked: under this name the loudspeaker finds it. */
    async get(q, k = lang()) {
      const key = `~${k}${q.at}`, was = snd.bag[key]; if (was) return was.wait; const B = snd.bag[key] = { off: 0 };
      B.wait = (async () => { const data = (await file(k)).slice(q.at, q.at + q.size), Off = window.OfflineAudioContext || window.webkitOfflineAudioContext, c = (() => { try { return new Off(1, 1, 24000); } catch (e) { return new Off(1, 1, 44100); } })(), buf = await new Promise((ok, no) => { c.decodeAudioData(data, ok, no)?.catch?.(no); }); snd.at[key] = { x: [0, buf.duration] }; B.lips = lips(buf); B.buf = buf; keys.push(key); while (keys.length > 14) { const old = keys.shift(); delete snd.bag[old]; delete snd.at[old]; } return key; })().catch(e => { delete snd.bag[key]; throw e; });
      return B.wait; },
    lips, STEP,
    /** How many he can say, and how many there are. */
    get count() { const p = pack(lang()); if (!p.at) { table(); return null; } const L = [...p.at.values()]; return [L.filter(q => ask.knows(q.t)).length, L.length]; },
    /** One of them for the album: as he will speak one day. */
    sample: t => row(t) || null, table: () => pack(lang()).at ? null : table(), all: () => [...pack(lang()).at?.values() || []].filter(q => ask.knows(q.t)).map(q => q.t), get size() { return keys.length; } };
}
