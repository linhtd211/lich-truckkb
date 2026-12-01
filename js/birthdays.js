/* Ngày sinh nhật dùng tháng/ngày dương lịch và ID cán bộ, không lưu năm sinh. */
const birthdayDefaultDays = 3;
const birthdayLocalKey = 'lichtruc-kcb-birthdays-v1';
const birthdayZone = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit'
});
let birthdayCloud = null;
let birthdayPublic = new Map();
let birthdayLocal;
let birthdayReminderDays = birthdayDefaultDays;

function vietnamDateKey(date = new Date()) {
  const parts = Object.fromEntries(birthdayZone.formatToParts(date).map(part => [part.type, part.value]));
  return parts.year + '-' + parts.month + '-' + parts.day;
}

function validBirthday(day, month) {
  return Number.isInteger(day) && Number.isInteger(month) && month >= 1 && month <= 12
    && day >= 1 && day <= new Date(Date.UTC(2000, month, 0)).getUTCDate();
}

function readLocalBirthdays() {
  const entries = new Map();
  let days = birthdayDefaultDays;
  try {
    const saved = JSON.parse(localStorage.getItem(birthdayLocalKey));
    for (const [id, value] of Object.entries(saved?.entries || {})) {
      if (value && validBirthday(value.day, value.month)) {
        entries.set(id, {day:value.day, month:value.month, visible:value.visible === true});
      }
    }
    if (validBirthdayReminder(saved?.days)) days = saved.days;
  } catch (_) { /* Lịch trực vẫn hoạt động nếu không có bộ nhớ cục bộ. */ }
  return {entries, days};
}

function localBirthdays() {
  if (!birthdayLocal) birthdayLocal = readLocalBirthdays();
  return birthdayLocal;
}

function validBirthdayReminder(days) {
  return Number.isInteger(days) && days >= 0 && days <= 30;
}

function birthdayPeople(year, month, day) {
  const records = cloudOn() ? birthdayPublic : localBirthdays().entries;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return cur().flatMap(id => {
    const entry = records.get(String(id)), person = byId(id);
    if (!person || !entry || (!cloudOn() && !entry.visible) || entry.month !== month) return [];
    return Math.min(entry.day, daysInMonth) === day ? [person] : [];
  });
}

function upcomingBirthdays(today = vietnamDateKey()) {
  const [year, month, day] = P(today);
  const limit = cloudOn() ? birthdayReminderDays : localBirthdays().days;
  const upcoming = [];
  for (let offset = 0; offset <= limit; offset++) {
    const dt = new Date(Date.UTC(year, month - 1, day + offset));
    const date = key(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate());
    const people = birthdayPeople(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
    if (people.length) upcoming.push({date, offset, people});
  }
  return upcoming;
}

function birthdayIcon() {
  return '<img class="birthday-icon" src="assets/illustrations/icons/birthday-cake.svg" width="24" height="24" alt="">';
}

function birthdayNames(people) {
  return '<ul class="birthday-names">' + people.map(person => '<li>' + esc(person.name) + '</li>').join('') + '</ul>';
}

function birthdayGreeting(people) {
  return people.length ? `<section class="card birthday-greeting smart-row">
    ${birthdayIcon()}<div class="grow"><h3>Chúc mừng sinh nhật</h3>
    ${birthdayNames(people)}<p>Chúc đồng nghiệp một ngày nhiều niềm vui.</p></div></section>` : '';
}

function birthdayUpcomingCard() {
  const dates = upcomingBirthdays();
  if (!dates.length) return '';
  return `<section class="card birthday-upcoming"><h3>${birthdayIcon()} Sinh nhật sắp tới</h3>
    ${dates.map(({date, offset, people}) => `<button type="button" class="birthday-date-row" onclick="openDay('${date}')">
      <span class="birthday-date-chip">${fmt(date).replace(/\/\d{4}$/, '')}</span>
      <span class="grow">${people.map(person => `<strong>${esc(person.name)}</strong>`).join('')}
      <small>${offset ? 'Còn '+offset+' ngày' : 'Hôm nay'}</small></span></button>`).join('')}</section>`;
}

function birthdayEditable() {
  return ADM && (!cloudOn() || birthdayCloud?.ready === true);
}

function birthdayEditor(id) {
  if (!birthdayEditable()) return '';
  const record = (cloudOn() ? birthdayCloud.entries : localBirthdays().entries).get(String(id));
  return `<details class="birthday-editor">
    <summary>${record ? 'Sinh nhật '+record.day+'/'+record.month : 'Thêm sinh nhật'}</summary>
    <form onsubmit="event.preventDefault(); saveBirthday(${id}, this)">
      <div class="birthday-fields">
        <label>Ngày<input type="number" name="day" min="1" max="31" required value="${record?.day ?? ''}"></label>
        <label>Tháng<input type="number" name="month" min="1" max="12" required value="${record?.month ?? ''}"></label>
      </div>
      <label class="birthday-consent"><input type="checkbox" name="visible" ${record?.visible ? 'checked' : ''}>Hiện trên lịch xem không đăng nhập</label>
      <p class="sm mut">Chỉ bật khi cán bộ đồng ý.</p>
      <div class="staff-entry-actions">
        <button type="submit" class="sbtn">Lưu sinh nhật</button>
        ${record ? `<button type="button" class="sbtn" onclick="saveBirthday(${id}, this.form, true)">Xóa sinh nhật</button>` : ''}
      </div>
    </form>
  </details>`;
}

function birthdaySettingsCard() {
  if (cloudOn() && !birthdayEditable()) {
    return `<section class="card"><h3>Sinh nhật cán bộ</h3><p class="sm mut">${birthdayCloud?.message || 'Đang xác minh quyền quản trị sinh nhật…'}</p>
      ${birthdayCloud?.message ? '<button type="button" class="sbtn" onclick="birthdayCloud.load()">Thử lại</button>' : ''}</section>`;
  }
  const days = cloudOn() ? birthdayReminderDays : localBirthdays().days;
  return `<section class="card"><h3>Cài đặt nhắc sinh nhật</h3>
    <form onsubmit="event.preventDefault(); saveBirthdayReminder(this)">
      <label class="sm" for="birthday-reminder">Nhắc trước (ngày)</label>
      <input type="number" id="birthday-reminder" name="days" min="0" max="30" required value="${days}">
      <button class="sbtn" type="submit">Lưu cài đặt</button>
    </form></section>`;
}

function writeLocalBirthdays(entries, days) {
  localStorage.setItem(birthdayLocalKey, JSON.stringify({entries:Object.fromEntries(entries),days}));
  birthdayLocal = {entries, days};
}

async function saveBirthday(id, form, remove = false) {
  if (!birthdayEditable() || !cur().some(member => String(member) === String(id)) || form.dataset.saving) return;
  const record = remove ? null : {
    day:Number(form.elements.day.value), month:Number(form.elements.month.value),
    visible:form.elements.visible.checked
  };
  if (record && !validBirthday(record.day, record.month)) return toast('Ngày sinh nhật không hợp lệ');
  form.dataset.saving = '1';
  try {
    if (cloudOn()) {
      await birthdayCloud.write(String(id), record);
    } else {
      const {entries: stored, days} = localBirthdays();
      const entries = new Map(stored);
      if (record) entries.set(String(id), record); else entries.delete(String(id));
      writeLocalBirthdays(entries, days);
    }
    render();
    toast(remove ? 'Đã xóa sinh nhật' : 'Đã lưu sinh nhật');
  } catch (_) {
    toast('Chưa xác nhận được thay đổi sinh nhật. Hãy kiểm tra quyền và kết nối.');
  } finally {
    delete form.dataset.saving;
  }
}

async function saveBirthdayReminder(form) {
  if (!birthdayEditable() || form.dataset.saving) return;
  const days = form.elements.days.valueAsNumber;
  if (!validBirthdayReminder(days)) return toast('Nhập số ngày nhắc từ 0 đến 30');
  form.dataset.saving = '1';
  try {
    if (cloudOn()) await birthdayCloud.writeSettings(days);
    else writeLocalBirthdays(localBirthdays().entries, days);
    render();
    toast('Đã lưu số ngày nhắc');
  } catch (_) {
    toast('Chưa xác nhận được cài đặt. Hãy kiểm tra quyền và kết nối.');
  } finally {
    delete form.dataset.saving;
  }
}

if (typeof window.addEventListener === 'function') {
  window.addEventListener('storage', event => {
    if (event.key !== birthdayLocalKey || cloudOn()) return;
    birthdayLocal = undefined;
    if (V.tab !== 'ad') render();
  });
}
