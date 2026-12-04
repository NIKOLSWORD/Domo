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

function clearAndroidReminders() {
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
