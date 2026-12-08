/* Load after the main Deen Sphere script. Uses existing Tracker and prayer helpers. */
(() => {
  let busy = false;
  let lastPayload = '';
  let lastUid = '';
  const flag = uid => `u:${uid}:widget-sync-enabled`;
  const current = () => window.fb?.auth?.currentUser;
  const ref = (uid, name) => window.fb.doc(window.fb.db, 'users', uid, 'data', name);
  const ready = () => typeof S !== 'undefined' && current() && S.settings?.setupDone && S.profile && !['splash','auth','setup-location'].includes(S.screen);
  async function snapshot(uid) {
    const now = new Date();
    const today = dateStr(now);
    const week = _trackerDays('week', now);
    const month = _trackerDays('month', now);
    const dates = [...new Set([...week, ...month].map(dateStr))].filter(ds => ds <= today);
    const rows = new Map();
    // Use the app's cache, and fetch each missing day only once.
    for (let i = 0; i < dates.length; i += 7) {
      await Promise.all(dates.slice(i, i + 7).map(async ds => {
        if (current()?.uid !== uid) throw Error('Account changed');
        const cached = S.dayCache[ds];
        if (cached) { rows.set(ds, cached); return; }
        const snap = await Promise.race([
          window.fb.getDoc(ref(uid, 'day:' + ds)),
          new Promise((_, reject) => setTimeout(() => reject(Error('History read timed out')), 10000))
        ]);
        if (current()?.uid !== uid || snap.metadata.fromCache) throw Error('Fresh history unavailable');
        rows.set(ds, snap.exists() ? snap.data().value : _trackerEmptyDay());
      }));
    }
    if (current()?.uid !== uid) throw Error('Account changed');
    const day = rows.get(today) || _trackerEmptyDay();
    const routine = _routineStatsForDate(day, now);
    const stats = (range, days) => _computeTrackerStats(range, days.map(d => rows.get(dateStr(d)) || _trackerEmptyDay()), days).avgPct;
    const q = S.quranProgress || {surah:1,verse:1};
    const surah = SURAHS.find(x => x.num === Number(q.surah));
    const prayers = [];
    // Provide today and the next two days, using the website's selected city and method.
    for (let i = -1; i < 3; i++) {
      const d = prayerLocalDate(now); d.setDate(d.getDate() + i);
      const times = timesForDate(d);
      for (const key of ['fajr','dhuhr','asr','maghrib','isha']) {
        const time = new Date(times[key]);
        if (!Number.isFinite(time.getTime())) continue;
        const display = fmtPrayerTime(time);
        time.setSeconds(0,0);
        prayers.push({name:key[0].toUpperCase()+key.slice(1), time:time.getTime(), display, date:dateStr(d)});
      }
    }
    return {
      date:today,
      prayerDate:dateStr(prayerLocalDate(now)),
      prayerTimezone:getPrayerTimezone(),
      city:String(S.settings.location?.label || '').slice(0,100),
      prayers,
      routine:{done:routine.done,total:routine.total,pct:routine.total ? Math.round(routine.done/routine.total*100) : 0},
      salah:Object.values(day.salah || {}).filter(v => v === 'completed').length,
      adhkar:{morning:!!day.adhkar?.morning,evening:!!day.adhkar?.evening},
      quran:{name:surah?.translit || 'Quran',arabic:surah?.arName || '',verse:Number(q.verse)||1,total:surah?.verses || 0},
      tracker:{week:stats('week',week),month:stats('month',month)}
    };
  }
  async function sync(force = false) {
    if (busy || !ready() || document.visibilityState !== 'visible') { if (force) throw Error('Widget sync not ready'); return; }
    const uid = current().uid;
    if (!force && !(Number(localStorage.getItem(flag(uid))) > Date.now())) return;
    busy = true;
    try {
      const data = await snapshot(uid);
      if (current()?.uid !== uid) throw Error('Account changed');
      const serialized = JSON.stringify(data);
      if (force || uid !== lastUid || serialized !== lastPayload) {
        await window.fb.setDoc(ref(uid,'widget-export'), {value:{...data,updatedAt:Date.now()},updatedAt:Date.now()});
        lastUid = uid; lastPayload = serialized;
      }
    } finally { busy = false; }
  }
  window.connectDeenWidget = async () => {
    if (!ready() || busy) return alert('Open Deen Sphere and try again.');
    if (!confirm('Share prayer times and worship progress with your personal iPhone widget? Connecting again replaces the previous access code.')) return;
    const uid = current().uid;
    if (!/^[A-Za-z0-9_-]{1,128}$/.test(uid)) return alert('This account ID is not supported.');
    const hex = bytes => Array.from(bytes, b => b.toString(16).padStart(2,'0')).join('');
    const secret = hex(crypto.getRandomValues(new Uint8Array(32)));
    const hash = hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(secret))));
    try {
      await sync(true);
      if (current()?.uid !== uid) throw Error('Account changed');
      const expiresAt = Date.now() + 30 * 86400000;
      await window.fb.setDoc(ref(uid,'widget-access'),{enabled:true,hash,expiresAt});
      if (current()?.uid !== uid) throw Error('Account changed');
      localStorage.setItem(flag(uid),String(expiresAt));
      const field = document.getElementById('deen-widget-code');
      const panel = document.getElementById('deen-widget-code-panel');
      if (field && panel) { field.value = uid+'.'+secret; panel.hidden = false; }
      else prompt('Copy this private code into Scriptable. Do not share it. Expires in 30 days.',uid+'.'+secret);
    } catch(e) { console.warn('Widget connection failed',e); alert('Could not connect widget. Check your network and Firebase permissions.'); }
  };
  window.refreshDeenWidget = async () => {
    try { if (!ready() || !(Number(localStorage.getItem(flag(current().uid))) > Date.now())) return alert('Connect the widget first on this browser.');
      await sync(true); alert('Widget data saved. iOS decides when to refresh the Home Screen.');
    } catch(e) { alert('Widget sync failed. Try again online.'); }
  };
  window.disconnectDeenWidget = async () => {
    if (!current() || !confirm('Revoke the existing widget access code?')) return;
    const uid = current().uid;
    localStorage.removeItem(flag(uid));
    try { await window.fb.setDoc(ref(uid,'widget-access'),{enabled:false,hash:'',expiresAt:0}); const field=document.getElementById('deen-widget-code'); if(field)field.value=''; const panel=document.getElementById('deen-widget-code-panel'); if(panel)panel.hidden=true; alert('Widget access revoked.'); }
    catch(e) { alert('Revocation failed. Try again online.'); }
  };
  window.copyDeenWidgetCode = async () => {
    const field = document.getElementById('deen-widget-code');
    if (!field?.value) return;
    try { await navigator.clipboard.writeText(field.value); alert('Private widget code copied.'); }
    catch { field.focus(); field.select(); alert('Select and copy the access code manually.'); }
  };
  const auto = () => sync().catch(e => console.warn('Widget sync unavailable',e));
  setInterval(auto, 5*60*1000);
  window.addEventListener('focus',auto);
  document.addEventListener('visibilitychange',auto);
})();

