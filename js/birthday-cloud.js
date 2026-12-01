/* Firestore riêng cho sinh nhật. Dữ liệu quản trị đọc qua REST để không đi vào
   cache IndexedDB của SDK lịch trực. Hai bản ghi được ghi nguyên tử bằng commit. */
(function () {
  if (!CLOUD) return;

  const auth = firebase.auth(), db = firebase.firestore();
  const privateCollection = 'kcbBirthdayPrivate';
  const publicCollection = 'kcbBirthdayPublic';
  const settingsPath = 'kcbBirthdaySettings/reminder';
  const documentsPath = 'projects/' + encodeURIComponent(window.FIREBASE_CONFIG.projectId) + '/databases/(default)/documents';
  const baseURL = 'https://firestore.googleapis.com/v1/' + documentsPath;

  function repaint() {
    const active = document.activeElement;
    if (V.tab === 'ad' && active?.closest?.('#app form')) return;
    if (V.tab !== 'st') render();
  }

  async function request(user, path, body) {
    if (!user || auth.currentUser !== user || !navigator.onLine) throw new Error('Cần kết nối và quyền quản trị');
    const token = await user.getIdToken();
    if (auth.currentUser !== user) throw new Error('Phiên đăng nhập đã đổi');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const result = await fetch(baseURL + path, {
        method:body ? 'POST' : 'GET', cache:'no-store', signal:controller.signal,
        headers:body ? {Authorization:'Bearer '+token,'Content-Type':'application/json'} : {Authorization:'Bearer '+token},
        body:body ? JSON.stringify(body) : undefined
      });
      if (!result.ok) throw new Error('Firestore HTTP ' + result.status);
      return await result.json();
    } finally {
      clearTimeout(timer);
    }
  }

  function updateDocument(path, data) {
    const fields = Object.fromEntries(Object.entries(data).map(([key, value]) =>
      [key, typeof value === 'boolean' ? {booleanValue:value} : {integerValue:String(value)}]
    ));
    return {update:{name:documentsPath+'/'+path, fields}};
  }

  let loadGeneration = 0, authorizedUser = null;
  birthdayCloud = {
    entries: new Map(), message:'',
    get ready() { return authorizedUser !== null && authorizedUser === auth.currentUser; },
    async load() {
      const user = auth.currentUser, generation = ++loadGeneration;
      this.entries = new Map();
      authorizedUser = null;
      this.message = '';
      if (!user) return repaint();
      try {
        const entries = new Map();
        let pageToken = '';
        do {
          const query = '?pageSize=100' + (pageToken ? '&pageToken='+encodeURIComponent(pageToken) : '');
          const page = await request(user, '/'+privateCollection+query);
          for (const doc of page.documents || []) {
            const fields = doc.fields || {};
            const day = Number(fields.day?.integerValue), month = Number(fields.month?.integerValue);
            if (validBirthday(day, month)) {
              entries.set(doc.name.split('/').pop(), {day,month,visible:fields.visible?.booleanValue === true});
            }
          }
          pageToken = page.nextPageToken || '';
        } while (pageToken && generation === loadGeneration);
        if (generation === loadGeneration && auth.currentUser === user) {
          this.entries = entries;
          authorizedUser = user;
        }
      } catch (_) {
        if (generation === loadGeneration) this.message = 'Chưa tải được dữ liệu sinh nhật. Kiểm tra mạng, quyền quản trị và Firestore Rules.';
      }
      if (generation === loadGeneration) repaint();
    },
    async write(id, record) {
      const user = auth.currentUser, generation = loadGeneration;
      if (!this.ready || !user) throw new Error('Chưa xác minh quyền');
      const privatePath = privateCollection + '/' + id, publicPath = publicCollection + '/' + id;
      const privateWrite = record ? updateDocument(privatePath, record) : {delete:documentsPath+'/'+privatePath};
      const publicWrite = record?.visible
        ? updateDocument(publicPath, {day:record.day,month:record.month})
        : {delete:documentsPath+'/'+publicPath};
      await request(user, ':commit', {writes:[privateWrite, publicWrite]});
      if (auth.currentUser === user && generation === loadGeneration) {
        if (record) this.entries.set(id, record); else this.entries.delete(id);
      }
    },
    async writeSettings(days) {
      if (!this.ready) throw new Error('Chưa xác minh quyền');
      await request(auth.currentUser, ':commit', {writes:[updateDocument(settingsPath,{days})]});
      birthdayReminderDays = days;
    }
  };

  db.collection(publicCollection).onSnapshot(snap => {
    const entries = new Map();
    snap.forEach(doc => {
      const {day, month} = doc.data();
      if (validBirthday(day, month)) entries.set(doc.id, {day,month});
    });
    birthdayPublic = entries;
    repaint();
  }, () => { birthdayPublic = new Map(); repaint(); });
  db.doc(settingsPath).onSnapshot(snap => {
    const days = snap.data()?.days;
    birthdayReminderDays = validBirthdayReminder(days) ? days : birthdayDefaultDays;
    if (V.tab === 'ev' || V.tab === 'ad') repaint();
  }, () => { birthdayReminderDays = birthdayDefaultDays; });
  auth.onAuthStateChanged(() => birthdayCloud.load());
  window.addEventListener('online', () => { if (auth.currentUser && !birthdayCloud.ready) birthdayCloud.load(); });
})();
