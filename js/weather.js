/* Dữ liệu dự báo công khai từ Open-Meteo, địa điểm cố định tại khu vực Liên Quan. */
const weatherCacheKey = 'lichtruc-kcb-weather-thach-that-v1';
const weatherInterval = 30 * 60 * 1000;
const weatherURL = 'https://api.open-meteo.com/v1/forecast?latitude=21.05723&longitude=105.57919&current=temperature_2m,weather_code,is_day&daily=temperature_2m_min,temperature_2m_max&timezone=Asia%2FHo_Chi_Minh&forecast_days=2';
const weatherClock = new Intl.DateTimeFormat('vi-VN', {
  timeZone:'Asia/Ho_Chi_Minh', hour:'2-digit', minute:'2-digit',
  day:'2-digit', month:'2-digit', year:'numeric', hourCycle:'h23'
});
const weatherCodes = new Map([
  [0,['Trời quang','clear']], [1,['Ít mây','partly-cloudy']], [2,['Có mây','partly-cloudy']],
  [3,['Nhiều mây','cloud']], [45,['Sương mù','fog']], [48,['Sương mù đóng băng','fog']],
  ...[51,53,55,56,57].map(code => [code,['Mưa phùn','rain']]),
  ...[61,63,65,66,67].map(code => [code,['Mưa','rain']]),
  ...[80,81,82].map(code => [code,['Mưa rào','rain']]),
  ...[71,73,75,77,85,86].map(code => [code,['Tuyết','snow']]),
  ...[95,96,99].map(code => [code,['Dông','storm']])
]);
let weatherRecord = readWeatherCache(), weatherPending = false, weatherFailed = false, weatherLastAttempt = 0;

function validWeatherData(record) {
  return record && [record.temp,record.low,record.high,record.fetchedAt].every(Number.isFinite)
    && record.high >= record.low && record.fetchedAt > 0 && Number.isInteger(record.code)
    && [0,1].includes(record.isDay) && /^\d{4}-\d{2}-\d{2}$/.test(record.day);
}

function readWeatherCache() {
  try {
    const value = JSON.parse(localStorage.getItem(weatherCacheKey));
    return validWeatherData(value) ? value : null;
  } catch (_) {
    return null;
  }
}

function parseWeather(data, fetchedAt) {
  const current = data?.current, daily = data?.daily;
  const day = typeof current?.time === 'string' ? current.time.slice(0,10) : '';
  const index = Array.isArray(daily?.time) ? daily.time.indexOf(day) : -1;
  const record = {temp:current?.temperature_2m, code:current?.weather_code, isDay:current?.is_day,
    day, low:daily?.temperature_2m_min?.[index], high:daily?.temperature_2m_max?.[index], fetchedAt};
  if (!validWeatherData(record)) throw new Error('Dữ liệu thời tiết không hợp lệ');
  return record;
}

function weatherBody() {
  const source = '<a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo</a>';
  if (!weatherRecord) {
    return `<div><h3>Thạch Thất, Hà Nội</h3><p>${weatherPending ? 'Đang cập nhật thời tiết…' : 'Chưa có dữ liệu thời tiết'}</p>
      <small>Nguồn: ${source}</small></div>`;
  }
  const {temp,low,high,code,isDay,day,fetchedAt} = weatherRecord;
  let [label,icon] = weatherCodes.get(code) || ['Chưa rõ trạng thái','cloud'];
  if (isDay === 0 && ['clear','partly-cloudy'].includes(icon)) icon = 'night';
  const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
  const stale = offline || weatherFailed || day !== vietnamDateKey() || new Date().getTime() - fetchedAt >= weatherInterval;
  const dayLabel = day === vietnamDateKey() ? 'Hôm nay' : day.split('-').reverse().slice(0,2).join('/');
  return `<div class="smart-row">
    <img class="weather-icon" width="48" height="48" src="assets/illustrations/icons/weather-${icon}.svg" alt="">
    <div class="grow"><h3>Thạch Thất, Hà Nội</h3><p>${label}</p>
      <small>${dayLabel} · Thấp ${Math.round(low)}° · Cao ${Math.round(high)}°</small></div>
    <strong class="weather-temp">${Math.round(temp)}°C</strong></div>
    <small class="weather-source">${stale ? 'Dữ liệu lưu · ' : ''}Cập nhật ${weatherClock.format(new Date(fetchedAt))} · ${source}</small>`;
}

function refreshWeatherWidget() {
  const widget = document.querySelector('[data-weather-widget]');
  if (widget) widget.innerHTML = weatherBody();
}

async function refreshWeather() {
  if (typeof fetch !== 'function' || V.tab !== 'td' || key(...V.sel) !== vietnamDateKey() || document.hidden) return;
  const now = new Date().getTime();
  if (weatherPending || (typeof navigator !== 'undefined' && navigator.onLine === false)) return;
  if (weatherRecord && weatherRecord.day === vietnamDateKey() && now - weatherRecord.fetchedAt < weatherInterval) return;
  if (now - weatherLastAttempt < 5 * 60 * 1000) return;
  weatherLastAttempt = now;
  weatherPending = true;
  refreshWeatherWidget();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const result = await fetch(weatherURL, {signal:controller.signal});
    if (!result.ok) throw new Error('Không tải được thời tiết');
    weatherRecord = parseWeather(await result.json(), new Date().getTime());
    weatherFailed = false;
    try { localStorage.setItem(weatherCacheKey, JSON.stringify(weatherRecord)); } catch (_) { /* Giữ bản mới trong phiên. */ }
  } catch (_) {
    weatherFailed = true;
  } finally {
    clearTimeout(timer);
    weatherPending = false;
    refreshWeatherWidget();
  }
}

if (typeof window.addEventListener === 'function') {
  window.addEventListener('online', () => { weatherLastAttempt = 0; refreshWeatherWidget(); refreshWeather(); });
  window.addEventListener('offline', refreshWeatherWidget);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshWeather(); });
  setInterval(refreshWeather, 60 * 1000);
}
