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
    syncAndroidShops(); paintShopAccess();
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
  toggle.textContent = on && allowed ? localLabel('Turn off reminders','Выключить напоминания') : localLabel('Enable reminders','Включить напоминания');
}

function openAndroidNotifications() {
  openInfo('<h3>🔔 ' + localLabel('Android notifications','Уведомления Android') + '</h3>' +
    '<p id="androidNoticeStatus" role="status"></p><div class="logrow"><button class="small-btn" id="androidNoticeToggle"></button>' +
    '<button class="small-btn ghost" id="androidNoticeTest">' + localLabel('Send test notification','Отправить тест') +
    '</button></div><p>' + localLabel('DOMO syncs reminders when the app is open. Android can deliver them after you close it.',
      'Домо обновляет расписание при открытии приложения. Android может показать уведомление после закрытия.') + '</p>', []);
  paintAndroidNotifications();
  $('androidNoticeToggle').onclick = () => AndroidDevice.notificationSettings(!(AndroidDevice.notificationGranted() && AndroidDevice.notificationsEnabled()));
  $('androidNoticeTest').onclick = () => AndroidDevice.testNotification();
}

window.domoBack = () => navBack();

 // Capture real interactions even when a sheet or gesture consumes the click.
function androidTap(event) {
  if (!event.isTrusted || !uiSoundsOn() || document.hidden) return;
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
  let button=$('androidTouchSettings');
  if(!button){
    button=document.createElement('button');
    button.id='androidTouchSettings';button.type='button';button.className='mrow tap';
    button.innerHTML='<span class="menu-item-icon">📳</span><span><b></b><i></i></span><span class="chev">›</span>';
    $('uiSoundToggle').closest('.mrow').after(button);
    button.onclick=()=>AndroidDevice.soundSettings();
  }
  button.hidden=!AndroidDevice.touchOff?.();
  button.querySelector('b').textContent=localLabel('Tap vibration is off','Вибрация касаний отключена');
  button.querySelector('i').textContent=localLabel('Open Android settings → Vibration intensity → System','Настройки Android → Интенсивность вибрации → Система');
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
    if (Date.now() - Number(store.get('nest_apk_offer') || 0) < 864e5) return;
    const info = await (await fetch('https://nikolsword.github.io/Domo/android/manifest.json', {cache:'no-store'})).json();
    const installed = Number(AndroidDevice.nativeVersion?.() || 0);
    if (!info.apkUrl || !(info.latestNative > installed) || document.hidden || document.querySelector('.sheet.on')) return;
    store.set('nest_apk_offer', String(Date.now()));
    openInfo(`<h3>📲 ${localLabel('New DOMO app version', 'Новая версия приложения DOMO')}</h3>
      <p>${localLabel('An updated Android app is ready. Download it, open the file and tap Update — your data stays.',
        'Готово обновлённое приложение для Android. Скачайте, откройте файл и нажмите «Обновить» — данные сохранятся.')}</p>
      <p class="sub">${localLabel('If Android asks, allow installing apps from your browser.', 'Если Android спросит, разрешите установку приложений из браузера.')}</p>`, [
      {label: localLabel('Later', 'Позже'), fn: closeInfo},
      {label: localLabel('Download', 'Скачать'), main: true, fn: () => { closeInfo(); location.href = info.apkUrl; }}
    ]);
  } catch (_) {}
}
window.addEventListener('load', () => setTimeout(androidCheckApk, 6000));

// Home-screen widget (APK 14+): the open list items, sent to Android whenever they change.
let lastAndroidWidget = '', lastShopAccount = '';
function syncAndroidWidget() {
  if (!AndroidDevice.syncWidget || !S || !Array.isArray(S.items)) return;
  const items = S.items.filter(i => !i.done).map(i => ({n: String(i.n || ''), e: String(i.e || ''), g: String(i.g || 'other')}));
  const data = JSON.stringify({title: localLabel('Shopping list', 'Список покупок'), empty: localLabel('Nothing to buy 🎉', 'Ничего не нужно 🎉'), items});
  if (data !== lastAndroidWidget) { lastAndroidWidget = data; AndroidDevice.syncWidget(data); }
  if (S.deviceAccountKey && lastShopAccount !== S.deviceAccountKey) { lastShopAccount = S.deviceAccountKey; syncAndroidShops(); }
}
setInterval(() => { if (!document.hidden) syncAndroidWidget(); }, 3000);
document.addEventListener('visibilitychange', () => { if (document.hidden) syncAndroidWidget(); });
const clearAndroidRemindersBase = clearAndroidReminders;
clearAndroidReminders = () => { // signing out also empties the widget and forgets the shop alerts on this phone
  clearAndroidRemindersBase();
  lastAndroidWidget = ''; lastShopAccount = '';
  AndroidDevice.clearWidget?.();
  AndroidDevice.syncShops?.('[]');
};

// Near-a-shop reminders (APK 14+): shops saved on this phone; Android watches for them even when DOMO is closed.
const shopsKey = () => S?.deviceAccountKey ? 'nest_shops_' + S.deviceAccountKey : '';
function readShops() { try { return JSON.parse(store.get(shopsKey()) || '[]'); } catch (_) { return []; } }
function syncAndroidShops() {
  if (!AndroidDevice.syncShops || !shopsKey()) return;
  const lists = S?.lists || [];
  AndroidDevice.syncShops(JSON.stringify(readShops().map(s => ({...s, listName: lists.find(l => l.key === s.list)?.name || localLabel('All lists', 'Все списки')}))));
}
function paintShopAccess() {
  const el = $('shopAccess');
  if (!el) return;
  const access = AndroidDevice.shopAccess();
  el.textContent = access === 'always' ? localLabel('✅ Location: allowed all the time.', '✅ Геолокация: разрешена всегда.')
    : access === 'app' ? localLabel('⚠️ Location is only allowed while DOMO is open. Choose “Allow all the time” so it works in your pocket.', '⚠️ Геолокация разрешена только при открытом Домо. Выберите «Разрешить всегда», чтобы работало в кармане.')
    : localLabel('⚠️ Location is off for DOMO.', '⚠️ Геолокация для Домо выключена.');
  $('shopAllow').hidden = access === 'always';
}
function openShopAlerts() {
  if (!shopsKey()) return toast(localLabel('Refresh DOMO to load your account', 'Обновите Домо, чтобы загрузить профиль'));
  const lists = S?.lists || [], shops = readShops();
  const listLabel = key => { const l = lists.find(x => x.key === key); return l ? l.e + ' ' + l.name : localLabel('All lists', 'Все списки'); };
  openInfo(`<h3>📍 ${localLabel('Near-a-shop reminders', 'Напоминания у магазина')}</h3>
    <p>${localLabel('When you walk past a saved shop and its list has things on it, DOMO sends a notification — at most once every 3 hours per shop.',
      'Когда вы проходите мимо сохранённого магазина, а в его списке что-то есть, Домо пришлёт уведомление — не чаще раза в 3 часа.')}</p>
    <p class="sub" id="shopAccess" role="status"></p>
    <button type="button" class="small-btn" id="shopAllow">${localLabel('Allow location', 'Разрешить геолокацию')}</button>
    <div id="shopList" style="margin-top:12px">${shops.map(s => `<div style="display:flex;align-items:center;gap:12px;margin:10px 0"><span style="flex:1;min-width:0"><b>${esc(s.name)}</b><br><small>${esc(listLabel(s.list))}</small></span>
      <button type="button" class="small-btn ghost" style="flex:none;width:auto;padding:8px 16px" data-shop-del="${esc(s.id)}" aria-label="${localLabel('Remove', 'Удалить')}">✕</button></div>`).join('')}</div>
    <h3 style="margin-top:16px">${localLabel('Add a shop', 'Добавить магазин')}</h3>
    ${field('shopName', localLabel('Shop name', 'Название магазина'), '', 'Carrefour')}
    <label class="fld"><span>${localLabel('Remind me about', 'Напоминать о')}</span><select id="shopListPick">${lists.map(l =>
      `<option value="${esc(l.key)}">${l.e} ${esc(l.name)}</option>`).join('')}<option value="">${localLabel('All lists', 'Все списки')}</option></select></label>
    <button type="button" class="small-btn" id="shopHere">📍 ${localLabel('Save where I am now', 'Сохранить, где я сейчас')}</button>
    <p class="sub">${localLabel('Stand in or right next to the shop when you save it.', 'Сохраняйте, когда вы в магазине или прямо у входа.')}</p>`, []);
  paintShopAccess();
  $('shopAllow').onclick = () => AndroidDevice.askShopAccess();
  $('shopList').onclick = e => {
    const del = e.target.closest('[data-shop-del]');
    if (!del) return;
    store.set(shopsKey(), JSON.stringify(readShops().filter(s => s.id !== del.dataset.shopDel)));
    syncAndroidShops(); del.parentElement.remove(); uiSound('medium');
  };
  $('shopHere').onclick = async () => {
    const name = $('shopName').value.trim().slice(0, 40);
    if (!name) { $('shopName').focus(); return toast(localLabel('Type the shop’s name first', 'Сначала введите название магазина')); }
    if (readShops().length >= 20) return toast(localLabel('You can save up to 20 shops', 'Можно сохранить до 20 магазинов'));
    const button = $('shopHere'); button.disabled = true;
    try {
      const p = await domoPosition();
      const shop = {id: Date.now().toString(36), name, lat: +(+p.latitude).toFixed(5), lng: +(+p.longitude).toFixed(5), list: $('shopListPick').value};
      store.set(shopsKey(), JSON.stringify(readShops().concat(shop)));
      syncAndroidShops(); uiSound('ok'); toast(localLabel('Shop saved', 'Магазин сохранён'));
      if (AndroidDevice.shopAccess() !== 'always') AndroidDevice.askShopAccess();
      openShopAlerts();
    } catch (_) {
      toast(localLabel('Couldn’t get your location — check that location is on', 'Не удалось определить место — проверьте, что геолокация включена'));
    } finally { button.disabled = false; }
  };
}
