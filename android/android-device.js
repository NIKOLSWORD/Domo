const AndroidDevice = window.DomoAndroid;
let androidAudioSerial = 0, androidAudioInput, pendingReminderRoute = false;
let lastAndroidAlarms = '';


function attachAndroidAudio(onAudio, onError) {
  const id = ++androidAudioSerial;
  androidAudioInput = {id, onAudio, onError};
  AndroidDevice.micStart(id);
  return () => {
    if (androidAudioInput?.id === id) androidAudioInput = null;
    AndroidDevice.micStop(id);
  };
}

window.domoNativePcm = (id, batch) => {
  for (const encoded of batch) {
    if (androidAudioInput?.id !== id) return;
    const raw = atob(encoded);
    for (let offset = 0; offset + 640 <= raw.length; offset += 640) {
      if (androidAudioInput?.id !== id) return;
      const block = new Float32Array(320);
      for (let i = 0; i < 320; i++) {
        const index = offset + i * 2;
        const sample = raw.charCodeAt(index) | (raw.charCodeAt(index + 1) << 8);
        // VOICE_RECOGNITION has no AGC: speech arrives ~4x quieter than in browsers, under the wake/speech gates.
        block[i] = Math.max(-1, Math.min(1, ((sample << 16) >> 16) / 8192));
      }
      androidAudioInput.onAudio(block);
    }
  }
};
window.domoNativeMicError = id => {
  if (androidAudioInput?.id === id) androidAudioInput.onError();
};

function androidReminderTime(date, repeat, firstDay) {
  if (repeat === 'daily') date.setDate(date.getDate() + 1);
  else if (repeat === 'weekly') date.setDate(date.getDate() + 7);
  else if (repeat === 'monthly') {
    date.setDate(1);
    date.setMonth(date.getMonth() + 1);
    const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    date.setDate(Math.min(firstDay, lastDay));
  } else return false;
  return true;
}

function syncAndroidReminders() {
  if (!AndroidDevice.notificationsEnabled() || !S) return;
  const now = Date.now(), alarms = [];
  for (const item of S.reminders || []) {
    const ts = Number(item.ts);
    if (!Number.isFinite(ts) || ts <= 0) continue;
    const date = new Date(ts), firstDay = date.getDate(), leads = item.leads?.length ? item.leads : [0];
    if (ts <= now && item.repeatCode === "none") continue;
    if (ts <= now && ["daily","weekly","monthly"].includes(item.repeatCode)) {
      while (+date <= now && androidReminderTime(date,item.repeatCode,firstDay)) {}
    }
    for (let occurrence = 0; occurrence < 150; occurrence++) {
      if (date.getTime() > now + 366 * 86400000 + 7 * 86400000) break;
      for (const lead of leads) {
        const at = date.getTime() - (Number(lead) || 0) * 60000;
        if (at > now) alarms.push({id:'r:'+item.id+':'+at, at, text:String(item.text || "").slice(0,160)});
      }
      if (!androidReminderTime(date, item.repeatCode, firstDay)) break;
    }
  }
  for (const item of S.dates || []) {
    if (item.inDays == null || !Number.isFinite(Number(item.inDays))) continue;
    const day = new Date();
    day.setHours(9,0,0,0);
    day.setDate(day.getDate() + Number(item.inDays));
    for (const lead of item.leads || [0]) {
      const date = new Date(day);
      date.setDate(day.getDate() - Number(lead));
      if (+date > now) alarms.push({id:'d:'+item.id+':'+(+date), at:+date, text:dateSoon(item, Number(lead)).slice(0,160)});
    }
  }
  try { for (const t of JSON.parse(localStorage.getItem('nest_cook')).ring) if (t.at > now) alarms.push(t); } catch (_) {} // the kitchen timers: nothing is cooking, nothing to add
  try { alarms.push(...androidHomeNews(now)); } catch (e) { console.warn('No notices about food and chores:', e.message); }
  const data = JSON.stringify(alarms.sort((a,b) => a.at - b.at).slice(0,150));
  if (data === lastAndroidAlarms) return;
  lastAndroidAlarms = data;
  AndroidDevice.syncReminders(data);
}

/** At ten in the morning, like the notices of the server for browsers: food with a date that somebody has set, the day before, and the chores that are my turn.
    A chore for any day of the week is said on Monday, and on Saturday when it still has to be done. */
function androidHomeNews(now) {
  const today = nowDay(), days = {}, ten = k => { const d = new Date(now); d.setHours(10, 0, 0, 0); d.setDate(d.getDate() + k); return +d; };
  const add = (kind, k, text) => { const at = ten(k); if (at > now) (days[kind + k] = days[kind + k] || {kind, at, list: []}).list.push(text); };
  if (foodDates() && lvOf('meals') !== 'off') for (const x of stockList()) {
    const left = x.u && x.s ? isoDay(x.u) - today : -1;
    if (left >= 0 && left < 60) add('f', left && ten(left - 1) > now ? left - 1 : left, x.n);
  }
  if (choresOn()) for (let k = 0; k < 14; k++) for (const x of choresOf(today + k)) {
    if (x.done || !x.c.v.b || !x.who || !isMe(x.who) || x.any && ![1, 6].includes(dayParts(today + k).w)) continue;
    add('c', k, (x.c.v.e ? x.c.v.e + ' ' : '') + x.c.v.n);
  }
  return Object.values(days).map(q => ({id: q.kind + ':' + q.at, at: q.at, text: ((q.kind === 'f' ? localLabel('🥛 Eat this first: ', '🥛 Съесть в первую очередь: ') : localLabel('Your turn today: ', 'Сегодня ваша очередь: ')) + q.list.slice(0, 4).join(', ')).slice(0, 160)}));
}

/** Can a kitchen timer ring while Domo is closed? */
window.domoRings = () => AndroidDevice.notificationsEnabled();

/** A notification was tapped: a kitchen timer that has just rung leads back to the stove, everything else to the reminders. */
function androidOpenReminder(tries = 40) {
  let rang = false; try { rang = JSON.parse(localStorage.getItem('nest_cook')).timers.some(t => t.end < Date.now() + 5000 && t.end > Date.now() - 9e5); } catch (_) {}
  if (!rang) return goTab('rem');
  const stove = SCN.go && SCN.go.cooks; if (stove) return stove.open(); if (tries > 0) setTimeout(androidOpenReminder, 250, tries - 1);
}

let clearAndroidReminders = function () {
  lastAndroidAlarms = '';
  AndroidDevice.syncReminders('[]');
}

/** The bars changed (turned, keyboard, split screen): app 18 tells the new room at the top and at the bottom. */
window.domoInsets = (t, b) => { const r = document.documentElement.style; r.setProperty('--sat', t + 'px'); r.setProperty('--sab', b + 'px'); dispatchEvent(new Event('resize')); };

window.domoNativeEvent = kind => {
  if (kind === 'background') {

    if (REC.ctx || REC.starting) finishRec(false);
    resetWakeOnOpen();
  } else if (kind === 'foreground') {
    if ($('menuSheet')?.classList.contains('on')) androidTouchSettings();
    void restoreWakeOnOpen();
    androidApplyUpdate(false);
  } else if (kind === 'reminders') {
    if (S && !S.needsSetup) androidOpenReminder();
    else pendingReminderRoute = true;
  } else if (kind === 'update-ready') {
    updateReady = true;
    androidApplyUpdate(Date.now() < androidPullUntil);
  } else if (/^(list|add|say|note|visit)$/.test(kind)) { // the widget, or Domo's icon held for a moment
    goDo(kind);
  } else if (kind === 'shop-permission') {
    lastAndroidPlaces = ''; syncAndroidPlaces(); paintShopAccess();
  } else if (kind === 'notification-permission') {
    lastAndroidAlarms = '';
    syncAndroidReminders();
    paintAndroidNotifications();
  }
  return true;
};

function paintAndroidNotifications() {
  const status = $('androidNoticeStatus'), toggle = $('androidNoticeToggle');
  if (!status || !toggle) return;
  const allowed = AndroidDevice.notificationGranted(), on = AndroidDevice.notificationsEnabled();
  status.textContent = allowed ? (on ? localLabel('Scheduled reminders are on.', 'Напоминания включены.') :
    localLabel('Scheduled reminders are off.', 'Напоминания выключены.')) :
    localLabel('Android notification permission is off.', 'В Android отключено разрешение на уведомления.');
  toggle.textContent = on && allowed ? localLabel('Turn off reminders','Выключить напоминания') : localLabel('Turn on reminders','Включить напоминания');
}

function openAndroidNotifications() {
  openInfo('<h3>' + localLabel('Android notifications','Уведомления Android') + '</h3>' +
    '<p id="androidNoticeStatus" role="status"></p><p class="sub">' + localLabel('Domo updates the schedule each time the app is open. Android shows the reminders even after you close it.',
      'Домо обновляет расписание, когда приложение открыто. Android покажет напоминания и после закрытия.') +
    '</p><div class="logrow"><button type="button" class="small-btn" id="androidNoticeToggle"></button><button type="button" class="small-btn" id="androidNoticeTest">' +
    localLabel('Send a test','Проверить') + '</button></div>', []);
  paintAndroidNotifications();
  $('androidNoticeToggle').onclick = () => AndroidDevice.notificationSettings(!(AndroidDevice.notificationGranted() && AndroidDevice.notificationsEnabled()));
  $('androidNoticeTest').onclick = () => AndroidDevice.testNotification();
}

window.domoBack = () => navBack();

// How strongly the phone answers the finger is chosen in the menu (buzz() in index.html). Before the sounds came, one switch stood for both: whoever had it off keeps it off.
// A phone that had Domo before the steps came goes on as strong as it was; a new one begins in the middle.
try {
  if (localStorage.getItem('nest_feel_k') === null) localStorage.setItem('nest_feel_k', localStorage.getItem('nest_token') ? '3' : '2');
  if (localStorage.getItem('nest_feel') === null) localStorage.setItem('nest_feel', localStorage.getItem('nest_sounds_off') === '1' ? '0' : '1');
} catch (_) {}
// Capture real interactions even when a sheet or gesture consumes the click.
function androidTap(event) {
  if (!event.isTrusted || document.hidden || event.target.closest?.('[data-feel]')) return;
  const el = event.target.closest?.('button,summary,a[href],[role=button],[role=switch],.switch,.tab,.row.info,.mrow.tap,[data-sw],[data-date],select,input[type=checkbox],input[type=radio]');
  if (!el || el.matches(':disabled,[aria-disabled=true]') || el.closest('[inert]')) return;
  buzz(el.matches('[data-tick],[data-remdone]') ? 'ok' : el.matches('.tab,.switch,[role=switch],input') ? 'light' : 'soft'); // the phone leaves out a second one within 45 ms, so the first must be the right one
}
document.addEventListener('click',androidTap,true);
document.addEventListener('change',e=>{if(e.target.matches('select,input[type=radio],input[type=checkbox]')) androidTap(e)},true);

/** Under the steps in the menu: Android itself may have switched vibration off for touches. */
function androidTouchSettings(){
  let button=$('androidTouchSettings');
  if(!button){
    button=document.createElement('button');
    button.id='androidTouchSettings';button.type='button';button.className='mrow tap';
    button.innerHTML='<span><b></b><i></i></span><span class="chev">›</span>';
    $('feelRow').after(button);
    button.onclick=()=>AndroidDevice.soundSettings();
  }
  button.hidden=!feelK()||!AndroidDevice.touchOff?.();
  button.querySelector('b').textContent=localLabel('Tap vibration is off','Вибрация касаний отключена');
  button.querySelector('i').textContent=localLabel('Android settings, Vibration intensity, System','Настройки Android, Интенсивность вибрации, Система');
}


// Web updates: the APK downloads new bundles from GitHub Pages; switch to one only while nothing is in progress.
let androidPullUntil = 0, androidLastTouch = 0;
const androidDrafts = new Set();
document.addEventListener('input', e => { if (e.target.matches('input,textarea,select,[contenteditable]')) androidDrafts.add(e.target); }, true);
document.addEventListener('pointerdown', () => androidLastTouch = Date.now(), true);
function androidApplyUpdate(manual) {
  if (!updateReady || document.hidden) return;
  for (const el of androidDrafts) if (!el.isConnected || !el.getClientRects().length || el.closest('.sheet:not(.on)') || !el.value) androidDrafts.delete(el);
  if (busy || document.querySelector('[aria-busy=true]') || voiceInProgress() || wakeTraining || androidDrafts.size ||
      document.querySelector('.sheet.on,dialog[open],input:focus,textarea:focus') || (!manual && Date.now() - androidLastTouch < 3000)) {
    if ($('menuSheet').classList.contains('on')) paintUpd(); else toast(t('updReady'));
    return;
  }
  AndroidDevice.applyUpdate();
}
window.swCheck = (manual = false) => {
  if (manual) androidPullUntil = Date.now() + 30000;
  updateReady = AndroidDevice.updateReady(); if (manual && !updateReady) void androidCheckApk(true);
  if (updateReady) androidApplyUpdate(manual);
  else AndroidDevice.checkUpdate(manual);
  return Promise.resolve();
};
window.addEventListener('load', () => setTimeout(() => {
  if (typeof render === 'function' && typeof S !== 'undefined' && document.getElementById('tabs')) AndroidDevice.bundleBooted();
}, 1500));

// ---------- a newer Android app ----------
// The release on GitHub carries its own number (android-18), so putting one out is all it takes. From app 18 on Domo fetches the file himself and hands it
// to Android; 17 leaves the download to the browser; apps before 17 (before 13 they do not even know their number) were signed with a key that is lost and need one reinstall.
let androidAsked = 0;
async function androidCheckApk(manual) {
  if (manual && Date.now() - androidAsked < 6e5) return; // pulled down again within ten minutes: no need to ask twice
  const n = await newestDomo().catch(() => null), here = appHere(); if (!n) return;
  UPD.n = n; paintApk(); if (!n.url || !(n.app > here)) return;
  AndroidDevice.apkGet?.(n.app, true); // over Wi-Fi it is fetched quietly, so that later one tap is enough
  // by itself: a version not offered yet at once, one already offered at most once a day. Pulling down always asks.
  if (!manual && Number(store.get('nest_apk_offer_v') || 0) >= n.app && Date.now() - Number(store.get('nest_apk_offer') || 0) < 864e5) return;
  const taken = () => document.hidden || voiceInProgress() || WXP.open || SCN.go?.open || !!document.querySelector('.sheet.on,dialog[open],input:focus,textarea:focus');
  // by itself it waits until it has been calm for a while: nobody touches anything, and Domo is not in the middle of something (a pastime of his own does not count)
  const from = Date.now(), acting = () => { const d = SCN.d, a = d?.act?.name; return !!a && !d.leisure && (a === 'unwrap' || Date.now() - from < 6e4); };
  if (!manual) for (let calm = 0; calm < 3;) { if (Date.now() - from > 3e5) return; await new Promise(ok => setTimeout(ok, 1500)); calm = taken() || acting() || Date.now() - androidLastTouch < 4000 ? 0 : calm + 1; }
  if (taken() || androidAsked && !manual) return;
  androidAsked = Date.now(); store.set('nest_apk_offer', String(Date.now())); store.set('nest_apk_offer_v', String(n.app));
  androidOffer(n);
}
function androidOffer(n) {
  if (!n?.url) return; const ru = LANG === 'ru', once = appHere() < 17, self = !once && !!AndroidDevice.apkGet, how = L => `<ol class="how">${L.map(x => `<li>${x}</li>`).join('')}</ol>`;
  openInfo(`<div class="news"><div class="nw"><i class="nwi" style="--n:4"></i><span><h3>${ru ? 'Новое приложение Домо' : 'New Domo app'}</h3><small>${once ? (ru ? 'Один раз его нужно переустановить: Android не сможет обновить старое приложение.' : 'This one time it needs a reinstall: Android can’t update over the old app.') : (ru ? `Версия ${n.app} для Android. Ваши данные останутся.` : `Version ${n.app} for Android. Your data stays.`)}</small></span></div></div>`
    + (once ? how(ru ? ['Нажмите «Скачать» и дождитесь загрузки.', 'Удалите это приложение Домо.', 'Откройте DOMO-Android.apk в «Загрузках» и установите.', 'Войдите снова, лучше через Telegram.'] : ['Tap Download and wait until it is done.', 'Uninstall this Domo app.', 'Open DOMO-Android.apk in Downloads and install it.', 'Sign in again, best with Telegram.'])
        + `<p class="sub">${ru ? 'Списки, деньги и напоминания сохранятся. Если Android спросит, разрешите установку приложений из браузера.' : 'Lists, money and reminders are kept. If Android asks, allow installing apps from your browser.'}</p>`
      : self ? '<div id="apkBox" hidden><span class="meter big"><i class="fill"></i></span></div><p class="sub" id="apkSay" role="status"></p>'
      : how(ru ? ['Нажмите «Скачать» и дождитесь загрузки.', 'Откройте файл DOMO-Android.apk и нажмите «Обновить».'] : ['Tap Download and wait until it is done.', 'Open the file DOMO-Android.apk and tap Update.'])
        + `<p class="sub">${ru ? 'Если Android спросит, разрешите установку приложений из браузера.' : 'If Android asks, allow installing apps from your browser.'}</p>`),
    [{ label: ru ? 'Позже' : 'Later', fn: closeInfo }, { label: self ? (ru ? 'Обновить' : 'Update') : ru ? 'Скачать' : 'Download', main: true, fn: () => { if (self) return androidGetApk(n); uiSound('ok'); closeInfo(); location.href = n.url; } }]);
  if (self) paintAndroidApk(n);
}
const androidApk = () => { try { return JSON.parse(AndroidDevice.apkState()); } catch (e) { return {}; } };
let androidApkGo = false;
function androidGetApk(n) {
  const a = androidApk(); uiSound('ok');
  if (a.s === 'ready' && a.code >= n.app) AndroidDevice.apkInstall(); else { androidApkGo = true; AndroidDevice.apkGet(n.app, false); }
  paintAndroidApk(n);
}
/** Follows the download while the page about it is open; when the file is there and checked, Android itself asks the last question. */
function paintAndroidApk(n) {
  clearTimeout(paintAndroidApk.t); const say = $('apkSay'), box = $('apkBox'), b = $('infoActs').querySelector('.main'); if (!say || !b || !$('infoSheet').classList.contains('on')) { androidApkGo = false; return; }
  const a = androidApk(), ru = LANG === 'ru', mb = x => (x / 1e6).toFixed(x < 1e7 ? 1 : 0), size = a.size || n.size, load = a.s === 'loading' && (androidApkGo || !a.quiet), ready = a.s === 'ready' && a.code >= n.app;
  box.hidden = !load; if (load) box.querySelector('.fill').style.width = (size ? Math.min(100, a.done / size * 100) : 4) + '%';
  b.disabled = load; b.textContent = load ? (ru ? 'Загружаю…' : 'Downloading…') : ready ? (ru ? 'Установить' : 'Install') : a.s === 'failed' && androidApkGo ? (ru ? 'Ещё раз' : 'Try again') : ru ? 'Обновить' : 'Update';
  say.textContent = load ? (ru ? `${mb(a.done)} из ${mb(size)} МБ` : `${mb(a.done)} of ${mb(size)} MB`) : ready ? (a.allowed === false ? (ru ? 'Уже загружено. Один раз Android спросит, можно ли Домо ставить обновления: разрешите и вернитесь назад.' : 'Already downloaded. This one time Android asks if Domo may install updates: allow it and go back.') : ru ? 'Уже загружено. Android спросит ещё раз, затем нажмите «Открыть».' : 'Already downloaded. Android asks once more, then tap Open.')
    : a.s === 'failed' && androidApkGo ? ({ space: ru ? 'На телефоне мало места.' : 'There is not enough space on the phone.', file: ru ? 'Файл повреждён. Попробуйте ещё раз.' : 'The file is damaged. Please try again.' }[a.why] || (ru ? 'Нет связи. Загрузка продолжится с того же места.' : 'No connection. The download goes on from where it stopped.'))
    : size ? (ru ? `Загрузка ${mb(size)} МБ` : `${mb(size)} MB to download`) : '';
  if (ready && androidApkGo) { androidApkGo = false; AndroidDevice.apkInstall(); }
  paintAndroidApk.t = setTimeout(paintAndroidApk, load ? 300 : 900, n);
}
window.addEventListener('load', () => setTimeout(androidCheckApk, 6000));

// ---------- "Hello Domo" with the screen off (app 17+): its switch sits right under the one for listening ----------
document.addEventListener('DOMContentLoaded', () => { // this file is read before the page's own script
  if (!AndroidDevice.listening || document.getElementById('nativeListen')) return;
  const row = document.createElement('div'); row.className = 'mrow'; row.innerHTML = '<span><b></b><i></i></span><button type="button" class="switch" id="nativeListen"><i></i></button>'; $('heyBtn').closest('.mrow').after(row);
  window.domoPaintListen = () => {
    const on = !!AndroidDevice.listening(), name = localLabel('Listen with the screen off', 'Слушать с выключенным экраном'), b = row.querySelector('button');
    row.querySelector('b').textContent = name; row.querySelector('span i').textContent = localLabel('Uses more battery', 'Расходует больше заряда'); b.setAttribute('aria-label', name); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); };
  row.querySelector('button').addEventListener('click', () => { uiSound('light'); AndroidDevice.setListening(!AndroidDevice.listening()); });
  $('menuBtn').addEventListener('click', () => setTimeout(domoPaintListen, 0)); domoPaintListen();
});

// Home-screen widget (APK 14+): the open list items, sent to Android whenever they change. Android talks to Google itself, so it gets Google's numbers.
let lastAndroidWidget = '', lastAndroidPlaces = '', lastAndroidAuth = '';
function syncAndroidWidget() {
  if (!AndroidDevice.syncWidget || !S || !Array.isArray(S.items)) return;
  const items = S.items.filter(i => !i.done && !LIVE.isNew(i.id)).map(i => ({id: Number(LIVE.id(i.id)) || 0, n: String(i.n || ''), e: String(i.e || ''), g: String(i.g || 'other')}));
  const data = JSON.stringify({title: localLabel('Shopping list', 'Список покупок'), empty: localLabel('Nothing to buy', 'Ничего не нужно'), items});
  if (data !== lastAndroidWidget) { lastAndroidWidget = data; AndroidDevice.syncWidget(data); }
  syncAndroidPlaces();
}
setInterval(() => { if (!document.hidden) syncAndroidWidget(); }, 3000);
document.addEventListener('visibilitychange', () => { if (document.hidden) syncAndroidWidget(); });
const clearAndroidRemindersBase = clearAndroidReminders;
clearAndroidReminders = () => { // signing out also empties the widget and forgets places, radar and the sign-in on this phone
  clearAndroidRemindersBase();
  lastAndroidWidget = lastAndroidPlaces = lastAndroidAuth = '';
  AndroidDevice.clearWidget?.();
  AndroidDevice.clearPlaces?.();
};

// Smart location (APK 15+): your places and "remind me at work" reminders, watched by Android even when DOMO is closed;
// the store radar finds shops around you by itself. The sign-in token lets Android tell DOMO what happened.
let androidPlacesBusy = false;
window.syncAndroidPlaces = async function syncAndroidPlaces() {
  if (!AndroidDevice.syncPlaces || !S?.deviceAccountKey || androidPlacesBusy) return;
  const token = store.get('nest_token');
  const auth = token ? JSON.stringify({api: API, token, lang: LANG}) : '{}';
  if (auth !== lastAndroidAuth) { lastAndroidAuth = auth; AndroidDevice.setAuth(auth); }
  androidPlacesBusy = true;
  try {
    const p = await placesWithCoords(), places = [];
    if (placeAt(p.homeAt)) places.push({id: 'home', key: 'home', name: localLabel('Home', 'Дом'), lat: p.homeAt[0], lng: p.homeAt[1]});
    if (placeAt(p.workAt)) places.push({id: 'work', key: 'work', name: localLabel('Work', 'Работа'), lat: p.workAt[0], lng: p.workAt[1]});
    (p.extra || []).forEach(x => { if (placeAt(x.at)) places.push({id: String(x.id).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 60) || 'x', key: x.name.toLowerCase(), name: x.name, lat: x.at[0], lng: x.at[1]}); });
    const data = JSON.stringify({places, rems: (S.placeReminders || []).filter(r => !LIVE.isNew(r.id)).map(r => ({id: LIVE.id(r.id), text: r.text, place: r.place}))});
    if (data !== lastAndroidPlaces) { lastAndroidPlaces = data; AndroidDevice.syncPlaces(data); }
  } finally { androidPlacesBusy = false; }
};
function paintShopAccess() {
  const el = $('radarAccess'); if (!el || !AndroidDevice.radarSettings) return;
  const r = JSON.parse(AndroidDevice.radarSettings() || '{}');
  el.textContent = r.location === 'always' ? localLabel('Location is allowed all the time.', 'Геолокация разрешена всегда.') :
    r.location === 'app' ? localLabel('Location works only while Domo is open. Choose “Allow all the time” so alerts reach you in your pocket.', 'Геолокация работает, только пока Домо открыт. Выберите «Разрешить всегда», и подсказки придут, даже когда телефон в кармане.') :
    localLabel('Location is off.', 'Геолокация выключена.');
  $('radarAllow').hidden = r.location === 'always';
  for (const k of ['radar', 'family', 'nudge']) if ($('radar_' + k)) $('radar_' + k).checked = r[k] !== false;
  $('bankAccess').textContent = r.bankAccess ? localLabel('Domo reads payment notifications only from the apps switched on below.', 'Домо читает уведомления о платежах только из включённых ниже приложений.') :
    localLabel('Let Domo see notifications, then switch on your bank’s app below. Nothing is read from apps left off.', 'Разрешите Домо видеть уведомления, затем включите приложение банка ниже. Другие приложения не читаются.');
  $('bankAllow').hidden = !!r.bankAccess;
  if ($('batteryAccess') && AndroidDevice.batteryOk) { const ok = AndroidDevice.batteryOk();
    $('batteryAccess').textContent = ok ? localLabel('Domo may run in the background.', 'Домо может работать в фоне.') :
      localLabel('Your phone may put Domo to sleep, and alerts stop. Allow “Unrestricted” battery use.', 'Телефон может усыпить Домо, и оповещения перестанут приходить. Разрешите «Без ограничений».');
    $('batteryAllow').hidden = ok; }
  const apps = r.bankApps || [];
  $('bankApps').innerHTML = !r.bankAccess ? '' : apps.length ? apps.map(a => `<label class="mrow"><span><b>${esc(a.label)}</b><i>${esc(a.pkg)}</i></span><input type="checkbox" data-bank-app="${esc(a.pkg)}"${a.on ? ' checked' : ''}></label>`).join('') :
    `<p class="sub">${localLabel('Pay with your card once — your bank app will appear here.', 'Оплатите картой один раз — приложение банка появится здесь.')}</p>`;
}
function openShopAlerts() {
  const row = (id, title, sub) => `<label class="mrow"><span><b>${title}</b><i>${sub}</i></span><input type="checkbox" id="radar_${id}"></label>`;
  openInfo(`<h3>${localLabel('Shops, places and card payments', 'Магазины, места и оплаты')}</h3>
    ${row('radar', localLabel('Help in shops', 'Подсказки в магазине'), localLabel('In a shop: what it has from your list and where it is cheaper. The list stays on your lock screen.', 'В магазине: что из списка там есть и где дешевле. Список остаётся на экране блокировки.'))}
    ${row('family', localLabel('Tell the family I am shopping', 'Сообщать семье, что я в магазине'), localLabel('After a few minutes in a shop: “Need anything?”', 'Через пару минут в магазине: «Нужно что-нибудь?»'))}
    ${row('nudge', localLabel('Shop on the way home', 'Магазин по пути домой'), localLabel('On weekday afternoons, as you leave work.', 'По будням, когда вы уходите с работы.'))}
    <h4>${localLabel('Location', 'Геолокация')}</h4><p id="radarAccess" role="status"></p>
    <p class="sub">${localLabel('“Remind me at work” rings when you arrive. Set Home and Work in Places.', '«Напомни на работе» сработает, когда приедете. Дом и работа указаны в «Местах».')}</p>
    <div class="logrow"><button type="button" class="small-btn" id="radarAllow">${localLabel('Allow location', 'Разрешить геолокацию')}</button><button type="button" class="small-btn" id="radarPlaces">${localLabel('Places', 'Места')}</button></div>
    <h4>${localLabel('Battery', 'Батарея')}</h4><p id="batteryAccess" role="status"></p>
    <button type="button" class="small-btn" id="batteryAllow" hidden>${localLabel('Allow background use', 'Разрешить работу в фоне')}</button>
    <h4>${localLabel('Card payments to spending', 'Оплаты картой в расходы')}</h4><p id="bankAccess"></p>
    <button type="button" class="small-btn" id="bankAllow">${localLabel('Allow notification access', 'Разрешить доступ к уведомлениям')}</button>
    <div id="bankApps"></div>`, []);
  paintShopAccess();
  $('radarAllow').onclick = () => AndroidDevice.askShopAccess();
  $('bankAllow').onclick = () => AndroidDevice.openBankAccess();
  $('batteryAllow').onclick = () => AndroidDevice.askBattery?.();
  $('radarPlaces').onclick = () => { closeInfo(); placesSettings(); };
  for (const k of ['radar', 'family', 'nudge']) $('radar_' + k).onchange = e => { AndroidDevice.setRadar(k, e.target.checked); uiSound('light'); };
  $('bankApps').onchange = e => { const a = e.target.closest('[data-bank-app]'); if (a) { AndroidDevice.setBankApp(a.dataset.bankApp, a.checked); uiSound('light'); } };
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) paintShopAccess(); });
