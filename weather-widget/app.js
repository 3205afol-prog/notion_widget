const DEFAULT_PLACE = { name: '稲城市', latitude: 35.65, longitude: 139.50 };
let place;
try { place = JSON.parse(localStorage.getItem('weather-widget-place')) || DEFAULT_PLACE; }
catch { place = DEFAULT_PLACE; }

const glyphPath = name => `characters/${name}.png`;
function renderGlyphs(containerId, value) {
  const node = document.getElementById(containerId);
  node.replaceChildren();
  for (const character of String(value)) {
    const filename = /^\d$/.test(character) ? character : character === '/' ? 'slash' : null;
    if (!filename) continue;
    const image = document.createElement('img');
    image.src = glyphPath(filename);
    image.alt = '';
    if (character === '/') image.className = 'slash';
    node.append(image);
  }
  node.setAttribute('aria-label', String(value));
}
function renderWeekday(day) {
  const node = document.getElementById('weekday');
  node.replaceChildren();
  for (const letter of day) {
    const image = document.createElement('img');
    image.src = glyphPath(letter);
    image.alt = '';
    node.append(image);
  }
  node.setAttribute('aria-label', day);
}
function iconFor(code) {
  if (code >= 95) return ['thunderstorm.gif', '雷雨'];
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return ['snowy.gif', '雪'];
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return ['rainy.gif', '雨'];
  if (code === 0 || code === 1) return ['sunny.gif', '晴れ'];
  return ['cloudy.gif', 'くもり'];
}
const setStatus = message => { document.getElementById('status').textContent = message; };

async function loadWeather() {
  try {
    const params = new URLSearchParams({
      latitude: place.latitude,
      longitude: place.longitude,
      current: 'temperature_2m,weather_code',
      daily: 'weather_code,precipitation_probability_max',
      timezone: 'auto',
      forecast_days: '1'
    });
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, { cache: 'no-store' });
    if (!response.ok) throw new Error('forecast request failed');
    const data = await response.json();
    const [year, month, day] = data.daily.time[0].split('-').map(Number);
    const weekday = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
    renderGlyphs('monthday', `${month}/${String(day).padStart(2, '0')}`);
    renderWeekday(weekday);
    renderGlyphs('temperature', Math.round(data.current.temperature_2m));
    renderGlyphs('precipitation', Math.round(data.daily.precipitation_probability_max[0] ?? 0));
    const [filename, description] = iconFor(data.daily.weather_code[0]);
    const icon = document.getElementById('weather-icon');
    icon.src = `weather_icons/${filename}`;
    icon.alt = description;
    const updated = data.current.time.slice(11, 16);
    setStatus(`${place.name} · 更新 ${updated}`);
  } catch {
    setStatus('天気情報を取得できません。通信を確認してください。');
  }
}

const dialog = document.getElementById('location-dialog');
document.getElementById('location-button').addEventListener('click', () => {
  dialog.hidden = false;
  document.getElementById('location-input').focus();
});
document.getElementById('location-cancel').addEventListener('click', () => { dialog.hidden = true; });
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.hidden = true; });
document.getElementById('location-form').addEventListener('submit', async event => {
  event.preventDefault();
  const query = document.getElementById('location-input').value.trim();
  const message = document.getElementById('location-message');
  message.textContent = '場所を検索しています…';
  try {
    const params = new URLSearchParams({ name: query, count: '1', language: 'ja', format: 'json' });
    const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${params}`);
    if (!response.ok) throw new Error('geocoding request failed');
    const result = (await response.json()).results?.[0];
    if (!result) { message.textContent = '場所が見つかりませんでした。別の地名をお試しください。'; return; }
    place = {
      name: [result.name, result.admin1].filter(Boolean).join('、'),
      latitude: result.latitude,
      longitude: result.longitude
    };
    localStorage.setItem('weather-widget-place', JSON.stringify(place));
    dialog.hidden = true;
    await loadWeather();
  } catch {
    message.textContent = '場所を検索できません。通信を確認してください。';
  }
});

loadWeather();
setInterval(loadWeather, 30 * 60 * 1000);
