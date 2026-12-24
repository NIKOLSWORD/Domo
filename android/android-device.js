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
      if (+date > now) alarms.push({id:'d:'+item.id+':'+(+date), at:+date, text:String(item.name || "").slice(0,160)});
    }
  }
  const data = JSON.stringify(alarms.sort((a,b) => a.at - b.at).slice(0,150));
  if (data === lastAndroidAlarms) return;
  lastAndroidAlarms = data;
  AndroidDevice.syncReminders(data);
}

let clearAndroidReminders = function () {
  lastAndroidAlarms = '';
  AndroidDevice.syncReminders('[]');
}

window.domoNativeEvent = kind => {
  if (kind === 'background') {

    if (REC.ctx || REC.starting) finishRec(false);
    resetWakeOnOpen();
  } else if (kind === 'foreground') {
    if ($('menuSheet')?.classList.contains('on')) androidTouchSettings();
    void restoreWakeOnOpen();
    androidApplyUpdate(false);
  } else if (kind === 'reminders') {
    if (S && !S.needsSetup) goTab('rem');
    else pendingReminderRoute = true;
  } else if (kind === 'update-ready') {
    updateReady = true;
    androidApplyUpdate(Date.now() < androidPullUntil);
  } else if (kind === 'list' || kind === 'add') {
    const go = () => { if (typeof S === 'undefined' || !S || S.needsSetup) return setTimeout(go, 300); goTab('list'); if (kind === 'add') $('say').focus(); };
    go();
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

// Vibration has its own switch in the menu, next to the sounds. Before the sounds came, one switch stood for both: whoever had it off keeps it off.
try { if (localStorage.getItem('nest_feel') === null) localStorage.setItem('nest_feel', localStorage.getItem('nest_sounds_off') === '1' ? '0' : '1'); } catch (_) {}
const feelOn = () => store.get('nest_feel') !== '0';
const FEEL = { ok: 'ok', tick: 'ok', add: 'ok', pay: 'ok', note: 'ok', heavy: 'heavy', medium: 'medium', del: 'medium', soft: 'soft' };
window.feel = style => { if (feelOn() && androidFingerActive()) AndroidDevice.haptic(FEEL[style] || 'light'); };
window.feelHold = ms => { if (!feelOn() || document.hidden) return null; AndroidDevice.holdHaptic(true); const stop = () => AndroidDevice.holdHaptic(false), timer = setTimeout(stop, ms); return () => { clearTimeout(timer); stop(); }; };
// Capture real interactions even when a sheet or gesture consumes the click.
function androidTap(event) {
  if (!event.isTrusted || !feelOn() || document.hidden) return;
  const el = event.target.closest?.('button,summary,a[href],[role=button],[role=switch],.switch,.tab,.row.info,.mrow.tap,[data-sw],[data-date],select,input[type=checkbox],input[type=radio]');
  if (!el || el.matches(':disabled,[aria-disabled=true]') || el.closest('[inert]')) return;
  AndroidDevice.haptic(el.matches('.tab,.switch,[role=switch],input') ? 'light' : 'soft');
}
document.addEventListener('click',androidTap,true);
// Haptics only answer the finger (taps, long presses, holds), never results that arrive later.
let androidFingerDown = false, androidFingerUp = 0;
document.addEventListener('pointerdown', () => androidFingerDown = true, true);
for (const type of ['pointerup','pointercancel']) document.addEventListener(type, () => { androidFingerDown = false; androidFingerUp = Date.now(); }, true);
const androidFingerActive = () => androidFingerDown || Date.now() - androidFingerUp < 300;
document.addEventListener('change',e=>{if(e.target.matches('select,input[type=radio],input[type=checkbox]')) androidTap(e)},true);

function androidTouchSettings(){
  let row=$('androidFeel'), button=$('androidTouchSettings');
  if(!row){
    row=document.createElement('div');row.className='mrow';
    row.innerHTML='<span><b id="androidFeelLabel"></b></span><button type="button" class="switch" id="androidFeel" aria-labelledby="androidFeelLabel"><i></i></button>';
    $('domoSoundToggle').closest('.mrow').after(row); row=$('androidFeel');
    row.onclick=()=>{ store.set('nest_feel', feelOn() ? '0' : '1'); androidTouchSettings(); if (feelOn()) AndroidDevice.haptic('ok'); uiSound(feelOn() ? 'on' : 'off'); };
  }
  $('androidFeelLabel').textContent=localLabel('Vibration','Вибрация');
  row.classList.toggle('on',feelOn());row.setAttribute('aria-pressed',String(feelOn()));
  if(!button){
    button=document.createElement('button');
    button.id='androidTouchSettings';button.type='button';button.className='mrow tap';
    button.innerHTML='<span><b></b><i></i></span><span class="chev">›</span>';
    row.closest('.mrow').after(button);
    button.onclick=()=>AndroidDevice.soundSettings();
  }
  button.hidden=!feelOn()||!AndroidDevice.touchOff?.();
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
    toast(t('updReady'));
    return;
  }
  AndroidDevice.applyUpdate();
}
window.swCheck = (manual = false) => {
  if (manual) androidPullUntil = Date.now() + 30000;
  updateReady = AndroidDevice.updateReady();
  if (updateReady) androidApplyUpdate(manual);
  else AndroidDevice.checkUpdate(manual);
  return Promise.resolve();
};
window.addEventListener('load', () => setTimeout(() => {
  if (typeof render === 'function' && typeof S !== 'undefined' && document.getElementById('tabs')) AndroidDevice.bundleBooted();
}, 1500));

// New APK: offer it once a day when GitHub Releases has a newer app than the one installed.
// APKs before 13 have no nativeVersion(), so they count as 0 and are offered the update too.
async function androidCheckApk() {
  try {
    const info = await (await fetch('https://nikolsword.github.io/Domo/android/manifest.json', {cache:'no-store'})).json();
    const installed = Number(AndroidDevice.nativeVersion?.() || 0), seen = Number(store.get('nest_apk_offer_v') || 0);
    // Apps before 17 were signed with a key that is lost, so 17 can't install over them. reinstallNative is a separate
    // field so that pages that only know the old "tap Update" text never offer it.
    const reinstall = installed < 17 && info.reinstallNative > installed;
    if (reinstall) info.latestNative = info.reinstallNative;
    // a version not offered yet → ask now; one already offered → ask again at most once a day
    if (seen >= info.latestNative && Date.now() - Number(store.get('nest_apk_offer') || 0) < 864e5) return;
    if (!info.apkUrl || !(info.latestNative > installed) || document.hidden || document.querySelector('.sheet.on')) return;
    store.set('nest_apk_offer', String(Date.now())); store.set('nest_apk_offer_v', String(info.latestNative));
    openInfo(reinstall ? `<h3>${localLabel('New Domo app: reinstall once', 'Новое приложение Домо: переустановите один раз')}</h3>
      <p>${localLabel('It can hear “Hello Domo” with the screen off. This one time Android can’t update over the old app, so:',
        'Теперь слышит «Привет, Домо» и с выключенным экраном. В этот раз Android не сможет обновить старое приложение, поэтому:')}</p>
      <ol style="margin:8px 0;padding-inline-start:22px;line-height:1.5"><li>${localLabel('Tap Download and wait until it finishes.', 'Нажмите «Скачать» и дождитесь загрузки.')}</li>
      <li>${localLabel('Uninstall this Domo app.', 'Удалите это приложение Домо.')}</li>
      <li>${localLabel('Open DOMO-Android.apk in Downloads and install it.', 'Откройте DOMO-Android.apk в «Загрузках» и установите.')}</li>
      <li>${localLabel('Sign in again, best with Telegram.', 'Войдите снова, лучше через Telegram.')}</li></ol>
      <p class="sub">${localLabel('Lists, money and reminders are kept. If Android asks, allow installing apps from your browser.',
        'Списки, деньги и напоминания сохранятся. Если Android спросит, разрешите установку приложений из браузера.')}</p>` : `<h3>${localLabel('New version of the Domo app', 'Новая версия приложения Домо')}</h3>
      <p>${localLabel('An updated Android app is ready. Download it, open the file and tap Update. Your data stays.',
        'Готово обновлённое приложение для Android. Скачайте, откройте файл и нажмите «Обновить». Данные сохранятся.')}</p>
      <p class="sub">${localLabel('If Android asks, allow installing apps from your browser.', 'Если Android спросит, разрешите установку приложений из браузера.')}</p>`, [
      {label: localLabel('Later', 'Позже'), fn: closeInfo},
      {label: localLabel('Download', 'Скачать'), main: true, fn: () => { closeInfo(); location.href = info.apkUrl; }}
    ]);
  } catch (_) {}
}
window.addEventListener('load', () => setTimeout(androidCheckApk, 6000));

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
