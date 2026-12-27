// The New Year card: somebody writes a few words, Domo holds them up beside the tree (domo-card.js), and the picture goes out by whatever this phone sends pictures with.
import { dayOf } from './finds-33c41099.js';

const WISH = [['Happy New\u00a0Year!', 'С\u00a0Новым годом!'], ['Merry Christmas!', 'С\u00a0Рождеством!'], ['May your home always be warm!', 'Пусть у\u00a0вас дома всегда будет тепло!'], ['Twelve happy months, one after the other!', 'Двенадцать счастливых месяцев подряд!'], ['More hugs, fewer dishes!', 'Больше объятий, меньше посуды!'], ['A year full of good news!', 'Пусть в\u00a0новом году будут только хорошие новости!'], ['Something warm in the pot and somebody at the door!', 'Пусть на плите будет вкусно, а\u00a0в\u00a0дверях\u00a0— гости!']];
const PAGE = 'https://nikolsword.github.io/Domo/card.html#';

export function cards(app, ask) {
  const { $, SCN, store, esc, say } = app, app18 = window.DomoAndroid, chat = window.Telegram?.WebApp?.initData ? window.Telegram.WebApp : null, read = () => { try { return JSON.parse(store.get('nest_card')) || {}; } catch { return {}; } }, keep = v => store.set('nest_card', JSON.stringify(v));
  let o = null, file = null, link = '', url = '', turn = 0, timer = 0, wish = 0;
  const year = () => { const q = new Date(dayOf(Date.now()) * 864e5); return q.getUTCFullYear() + (q.getUTCMonth() > 5 ? 1 : 0); };
  /** "Anna, Mark & Lena" */
  const all = () => { const L = app.family().map(m => String(m.name || m)); return L.length < 2 ? L[0] || '' : L.length > 5 ? L[0] : L.slice(0, -1).join(', ') + (app.ru ? ' и ' : ' & ') + L[L.length - 1]; };
  /** Who can take the picture along: the Android app itself, the phone's own sharing, or a small page in the browser that has it. */
  const way = () => app18?.sharePicture ? 'app' : file && navigator.canShare?.({ files: [file] }) ? 'phone' : app18 || chat ? 'page' : 'save';
  const text = blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = no; r.readAsDataURL(blob); }), jpeg = (c, q) => new Promise(ok => c.toBlob(ok, 'image/jpeg', q));
  /** The same picture, small enough to travel inside an address. Nothing of it reaches a server: what stands behind # stays on the phone. */
  async function pack(c) { const s = document.createElement('canvas'); s.width = 864; s.height = 1080; const x = s.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, 864, 1080); let b; for (const kind of ['image/webp', 'image/jpeg']) { for (const q of [.86, .78, .68, .56, .42, .3]) { b = await new Promise(ok => s.toBlob(ok, kind, q)); if (!b || b.type !== kind || b.size < 82000) break; } if (b && b.type === kind) break; } return PAGE + (app.ru ? 'ru' : 'en') + '.' + (await text(b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  const ready = on => { document.querySelectorAll('#infoActs .btn').forEach(b => { b.disabled = !on; }); $('ncPic')?.classList.toggle('making', !on); };
  async function shoot() {
    clearTimeout(timer); const mine = ++turn, d = ask.d(); if (!d || !$('ncPic')) return; ready(false); file = null; link = '';
    try {
      await d.cards(); const c = await d.portrait({ ...o, words: o.words.trim() || WISH[0][app.ru ? 1 : 0] }); if (mine !== turn || !$('ncPic')) return; if (!c) throw Error('no picture');
      const b = await jpeg(c, .92); if (mine !== turn || !$('ncPic')) return; file = new File([b], 'domo-new-year.jpg', { type: 'image/jpeg' }); if (way() === 'page') link = await pack(c); if (mine !== turn || !$('ncPic')) return;
      const u = URL.createObjectURL(b), i = $('ncPic').querySelector('img'); i.onload = () => { if (url && url !== u) URL.revokeObjectURL(url); url = u; }; i.src = u; i.hidden = false; $('ncPic').classList.add('has'); ready(true);
    } catch (e) { console.warn('No card:', e.message); if (mine === turn && $('ncPic')) { $('ncPic').classList.remove('making'); $('ncPic').querySelector('p').textContent = say('That did not work. Change a word and I will try again.', 'Не получилось. Измените слово, и я попробую ещё раз.'); } } }
  const later = ms => { clearTimeout(timer); keep({ ...read(), o }); timer = setTimeout(shoot, ms); };
  const sent = () => { keep({ ...read(), o, y: year() }); app.sound('ok'); app.feel?.('ok'); app.close(); ask.sent(); };
  const save = () => { if (!file) return; const a = document.createElement('a'); a.href = url; a.download = file.name; document.body.append(a); a.click(); a.remove(); app.toast(say('Saved with your downloads', 'Сохранено в загрузках')); };
  async function send() {
    if (!file) return; const w = way(); if (w === 'save') return save(); if (w === 'page') { if (!link) return; if (chat) chat.openLink(link); else location.href = link; return void setTimeout(sent, 900); }
    if (w === 'app') { try { app18.sharePicture(await text(file), file.name); sent(); } catch (e) { app.toast(say('That did not work', 'Не получилось')); } return; }
    try { await navigator.share({ files: [file] }); sent(); } catch (e) { if (e?.name !== 'AbortError') save(); } }

  return {
    get can() { return !!ask.d() && !!SCN.yule; },
    open() {
      if (!this.can) return; const m = read().o || {}, ru = app.ru ? 1 : 0, now = SCN.time; o = { words: m.words || WISH[0][ru], from: m.from ?? all(), wear: /^(tree|santa)$/.test(ask.worn()) ? ask.worn() : m.wear || 'tree', time: m.time || (now === 'day' ? 'day' : now === 'night' ? 'night' : 'evening') };
      const two = (id, L, on) => `<div class="seg" id="${id}" style="grid-template-columns:repeat(${L.length},minmax(0,1fr))">${L.map(([k, t]) => `<button type="button" data-k="${k}" class="${k === on ? 'on' : ''}" aria-pressed="${k === on}">${t}</button>`).join('')}</div>`;
      app.sheet(`<div class="hd"><h3>${say('New Year card', 'Новогодняя открытка')}</h3></div><div class="ncpic making" id="ncPic"><img alt="${say('Domo holds up your words', 'Домо держит ваши слова')}" hidden><p role="status">${say('Domo is getting ready…', 'Домо готовится…')}</p></div>
        <div class="ncw"><label class="fld"><span>${say('Your words', 'Ваши слова')}</span><textarea class="ntext" id="ncWords" rows="2" maxlength="90">${esc(o.words)}</textarea></label><button type="button" class="small-btn" id="ncMore">${say('Another wish', 'Другое')}</button></div>
        <label class="fld"><span>${say('From', 'От кого')}</span><input id="ncFrom" maxlength="44" value="${esc(o.from)}" autocomplete="off"></label>
        ${two('ncWear', [['tree', say('Christmas tree', 'Ёлка')], ['santa', say('Santa', 'Санта')]], o.wear)}${two('ncTime', [['day', say('Day', 'День')], ['evening', say('Evening', 'Вечер')], ['night', say('Night', 'Ночь')]], o.time)}`,
        [...app18 || chat || !navigator.canShare ? [] : [{ label: say('Save picture', 'Сохранить'), fn: save }], { label: app18 || chat || navigator.canShare ? say('Send', 'Отправить') : say('Save picture', 'Сохранить'), main: true, fn: send }]);
      $('ncWords').addEventListener('input', e => { o.words = e.target.value; later(700); }); $('ncFrom').addEventListener('input', e => { o.from = e.target.value; later(700); });
      $('ncMore').addEventListener('click', () => { wish = (wish + 1) % WISH.length; if (WISH[wish][ru] === o.words) wish = (wish + 1) % WISH.length; o.words = $('ncWords').value = WISH[wish][ru]; app.sound('light'); later(60); });
      for (const [id, k] of [['ncWear', 'wear'], ['ncTime', 'time']]) $(id).addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b || o[k] === b.dataset.k) return; o[k] = b.dataset.k; $(id).querySelectorAll('button').forEach(q => { q.classList.toggle('on', q === b); q.setAttribute('aria-pressed', q === b); }); app.sound('light'); later(60); });
      shoot(); },
    /** Around New Year he asks once a day whether a card shall go out, until one has. */
    look() { const q = new Date(dayOf(Date.now()) * 864e5), k = (q.getUTCMonth() + 1) * 100 + q.getUTCDate(), m = read(); if (!this.can || !app.fx() || SCN.feast?.trial || !(k === 1230 || k === 1231 || k === 101) || m.y === year() || m.on === dayOf(Date.now())) return false; keep({ ...m, on: dayOf(Date.now()) }); ask.act('think'); { const a = ask.d()?.act; setTimeout(() => { if (a && ask.d()?.act === a) ask.d().stop(); }, 5200); } /* a thought has no end of its own */ ask.tell(say('Shall we send a New Year card?', 'Отправим новогоднюю открытку?'), 9000, () => this.open()); return true; } };
}
