// ==========================================
// 0. STATO IN MEMORIA, TEMI & SINCRONIZZAZIONE CLOUD GOOGLE
// ==========================================
let use24HourFormat = localStorage.getItem('bloom_use_24h') !== 'false';
let customStudySettings = JSON.parse(localStorage.getItem('bloom_custom_study') || '{"study":35,"break":10}');
let themeConfig = JSON.parse(localStorage.getItem('bloom_theme_config') || '{"type":"dark","hex":"#d88c9a","mode":"dark"}');

const BloomDB = {
  async init() { return true; },
  async get(key, fallback = null) { return fallback; },
  async set(key, value, skipCloud = false) {
    if (!skipCloud && typeof saveCloudBackupToDrive === 'function') {
      await saveCloudBackupToDrive();
    }
  }
};

window.resetAppStateToEmpty = function() {
  tasks = [];
  localEvents = [];
  googleEvents = [];
  budgetLimit = 60;
  transactions = [];
  journalEntries = [];
  cycleData = null;
  witchRituals = [];
  mediaItems = [];

  renderTasks();
  renderCalendarSection();
  renderUpcomingWidget([]);
  renderBudget();
  renderJournalCalendar();
  renderJournal();
  renderCycle();
  if (typeof renderRituals === 'function') renderRituals();
  if (typeof renderMediaList === 'function') renderMediaList();
};

window.getLocalBackupPayload = function() {
  return {
    updatedAt: Date.now(),
    budgetLimit,
    transactions,
    journalEntries,
    cycleData,
    localEvents,
    witchRituals,
    mediaItems,
    use24HourFormat,
    customStudySettings,
    themeConfig
  };
};

window.applyCloudBackup = function(cloudData) {
  if (!cloudData) return;
  budgetLimit = cloudData.budgetLimit || 60;
  transactions = Array.isArray(cloudData.transactions) ? cloudData.transactions : [];
  journalEntries = Array.isArray(cloudData.journalEntries) ? cloudData.journalEntries : [];
  cycleData = cloudData.cycleData || null;
  localEvents = Array.isArray(cloudData.localEvents) ? cloudData.localEvents : [];
  witchRituals = Array.isArray(cloudData.witchRituals) ? cloudData.witchRituals : [];
  mediaItems = Array.isArray(cloudData.mediaItems) ? cloudData.mediaItems : [];

  if (typeof cloudData.use24HourFormat === 'boolean') {
    use24HourFormat = cloudData.use24HourFormat;
    localStorage.setItem('bloom_use_24h', String(use24HourFormat));
  }
  if (cloudData.customStudySettings && cloudData.customStudySettings.study) {
    customStudySettings = cloudData.customStudySettings;
    localStorage.setItem('bloom_custom_study', JSON.stringify(customStudySettings));
  }
  if (cloudData.themeConfig) {
    themeConfig = cloudData.themeConfig;
    localStorage.setItem('bloom_theme_config', JSON.stringify(themeConfig));
    applySavedThemeConfig(themeConfig);
  }

  updateClockFormatButtons();
  updateDateAndClock();
  renderBudget();
  renderJournalCalendar();
  renderJournal();
  renderCycle();
  renderCalendarSection();
  if (typeof renderRituals === 'function') renderRituals();
  if (typeof renderMediaList === 'function') renderMediaList();
  if (typeof syncCustomStudyInputs === 'function') syncCustomStudyInputs();
};

// ==========================================
// 0B. IMPOSTAZIONI: SOTTOCATEGORIE ACCOUNT & PERSONALIZZA
// ==========================================
window.switchSettingsSubtab = function(subtab) {
  const isAccount = subtab === 'account';
  document.getElementById('settings-tab-account')?.classList.toggle('active', isAccount);
  document.getElementById('settings-tab-personalizza')?.classList.toggle('active', !isAccount);

  const pAcc = document.getElementById('settings-panel-account');
  const pPers = document.getElementById('settings-panel-personalizza');
  if (pAcc) pAcc.style.display = isAccount ? 'flex' : 'none';
  if (pPers) pPers.style.display = !isAccount ? 'flex' : 'none';
};

const ITALIAN_COLOR_MAP = {
  'rosa': '#e598a8',
  'rosa chiaro': '#f2b5c4',
  'lilla': '#b892ff',
  'viola': '#9d65c9',
  'lavanda': '#b497d6',
  'salvia': '#84a59d',
  'verde': '#6a997b',
  'verde salvia': '#84a59d',
  'verde bosco': '#4a7c59',
  'blu': '#5c85d6',
  'blu notte': '#4a6fa5',
  'azzurro': '#72a1e5',
  'celeste': '#8ecae6',
  'rosso': '#c94a5a',
  'bordeaux': '#8f3949',
  'borgogna': '#802b3c',
  'pesca': '#f4a28c',
  'corallo': '#e07a5f',
  'oro': '#d4a359',
  'giallo': '#e2b857',
  'marrone': '#9c6b53'
};

function resolveColorToHex(inputStr) {
  const clean = (inputStr || '').trim().toLowerCase();
  if (ITALIAN_COLOR_MAP[clean]) return ITALIAN_COLOR_MAP[clean];
  if (/^#[0-9a-f]{6}$/i.test(clean)) return clean;
  if (/^[0-9a-f]{6}$/i.test(clean)) return '#' + clean;
  return '#c45d76';
}

function hexToHsl(hex) {
  let r = parseInt(hex.slice(1, 3), 16) / 255;
  let g = parseInt(hex.slice(3, 5), 16) / 255;
  let b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;
  if (max === min) { h = s = 0; }
  else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function buildPaletteFromHex(hex, mode = 'dark') {
  const { h, s } = hexToHsl(hex);
  const sat = Math.max(28, Math.min(68, s));
  if (mode === 'light') {
    return {
      isLight: true,
      bgPage: `hsl(${h}, ${Math.min(45, sat)}%, 95%)`,
      bgSurface: `hsl(${h}, ${Math.min(50, sat)}%, 98%)`,
      bgElevated: `hsl(${h}, ${Math.min(42, sat)}%, 90%)`,
      bgSidebar: `hsl(${h}, ${Math.min(44, sat)}%, 92%)`,
      textMain: `hsl(${h}, 32%, 18%)`,
      textMuted: `hsl(${h}, 20%, 42%)`,
      primary: `hsl(${h}, ${sat}%, 48%)`,
      deep: `hsl(${h}, ${Math.min(48, sat)}%, 82%)`,
      blush: `hsl(${h}, 42%, 26%)`,
      borderSoft: `hsla(${h}, ${sat}%, 45%, 0.28)`
    };
  }
  return {
    isLight: false,
    bgPage: `hsl(${h}, 24%, 7%)`,
    bgSurface: `hsl(${h}, 22%, 11%)`,
    bgElevated: `hsl(${h}, 22%, 15%)`,
    bgSidebar: `hsl(${h}, 24%, 9%)`,
    textMain: `hsl(${h}, 30%, 94%)`,
    textMuted: `hsl(${h}, 18%, 68%)`,
    primary: `hsl(${h}, ${sat}%, 68%)`,
    deep: `hsl(${h}, 36%, 30%)`,
    blush: `hsl(${h}, ${Math.min(75, sat + 12)}%, 86%)`,
    borderSoft: `hsla(${h}, ${sat}%, 70%, 0.24)`
  };
}

function clearCustomCssVars() {
  const vars = ['--bg-page', '--bg-surface', '--bg-elevated', '--bg-sidebar', '--text-main', '--text-muted', '--rose-primary', '--rose-deep', '--rose-blush', '--border-soft', '--lace-border', '--hero-grad', '--flip-grad'];
  vars.forEach(v => document.documentElement.style.removeProperty(v));
}

function applySavedThemeConfig(cfg) {
  if (!cfg) return;
  clearCustomCssVars();
  document.body.classList.remove('theme-light');

  if (cfg.type === 'light') {
    document.body.classList.add('theme-light');
  } else if (cfg.type === 'custom' && cfg.hex) {
    const p = buildPaletteFromHex(cfg.hex, cfg.mode || 'dark');
    if (p.isLight) document.body.classList.add('theme-light');
    const r = document.documentElement.style;
    r.setProperty('--bg-page', p.bgPage);
    r.setProperty('--bg-surface', p.bgSurface);
    r.setProperty('--bg-elevated', p.bgElevated);
    r.setProperty('--bg-sidebar', p.bgSidebar);
    r.setProperty('--text-main', p.textMain);
    r.setProperty('--text-muted', p.textMuted);
    r.setProperty('--rose-primary', p.primary);
    r.setProperty('--rose-deep', p.deep);
    r.setProperty('--rose-blush', p.blush);
    r.setProperty('--border-soft', p.borderSoft);
    r.setProperty('--lace-border', p.borderSoft);
    r.setProperty('--hero-grad', `linear-gradient(135deg, ${p.bgSurface} 0%, ${p.bgElevated} 100%)`);
    r.setProperty('--flip-grad', `linear-gradient(180deg, ${p.bgElevated} 0%, ${p.bgSurface} 100%)`);
  }

  document.getElementById('theme-btn-dark')?.classList.toggle('active', cfg.type === 'dark');
  document.getElementById('theme-btn-light')?.classList.toggle('active', cfg.type === 'light');
}

window.applyPresetTheme = async function(type) {
  themeConfig = { type, hex: type === 'light' ? '#c45d76' : '#d88c9a', mode: type };
  localStorage.setItem('bloom_theme_config', JSON.stringify(themeConfig));
  applySavedThemeConfig(themeConfig);
  if (typeof saveCloudBackupToDrive === 'function') await saveCloudBackupToDrive();
};

window.syncFavColorFromPicker = function(hex) {
  const txt = document.getElementById('fav-color-text');
  if (txt) txt.value = hex;
  previewCustomColorPalette();
};

function renderSinglePreviewBox(prefix, p) {
  const card = document.getElementById(`preview-${prefix}-card`);
  const title = document.getElementById(`preview-${prefix}-title`);
  const desc = document.getElementById(`preview-${prefix}-desc`);
  const swatches = document.getElementById(`preview-${prefix}-swatches`);
  if (card) {
    card.style.background = p.bgPage;
    card.style.borderColor = p.primary;
    card.style.color = p.textMain;
  }
  if (title) title.style.color = p.blush;
  if (desc) desc.style.color = p.textMuted;
  if (swatches) {
    swatches.innerHTML = [p.bgPage, p.bgSurface, p.deep, p.primary, p.blush]
      .map(c => `<span class="swatch-dot" style="background:${c};"></span>`)
      .join('');
  }
}

window.previewCustomColorPalette = function() {
  const txtVal = document.getElementById('fav-color-text')?.value || '#c45d76';
  const hex = resolveColorToHex(txtVal);
  const picker = document.getElementById('fav-color-picker');
  if (picker && /^#[0-9a-f]{6}$/i.test(hex)) picker.value = hex;

  renderSinglePreviewBox('light', buildPaletteFromHex(hex, 'light'));
  renderSinglePreviewBox('dark', buildPaletteFromHex(hex, 'dark'));
};

window.applyGeneratedPalette = async function(modeVal) {
  const txtVal = document.getElementById('fav-color-text')?.value || '#c45d76';
  const hex = resolveColorToHex(txtVal);
  themeConfig = { type: 'custom', hex, mode: modeVal };
  localStorage.setItem('bloom_theme_config', JSON.stringify(themeConfig));
  applySavedThemeConfig(themeConfig);
  if (typeof saveCloudBackupToDrive === 'function') await saveCloudBackupToDrive();
};

async function fetchConnectedGoogleEmail() {
  const emailEl = document.getElementById('settings-user-email');
  if (!emailEl) return;
  try {
    const tokenObj = (typeof gapi !== 'undefined' && gapi.client) ? gapi.client.getToken() : null;
    if (!tokenObj || !tokenObj.access_token) {
      emailEl.textContent = 'Non connesso';
      return;
    }
    const res = await fetch('[https://www.googleapis.com/oauth2/v3/userinfo](https://www.googleapis.com/oauth2/v3/userinfo)', {
      headers: { Authorization: `Bearer ${tokenObj.access_token}` }
    });
    if (res.ok) {
      const info = await res.json();
      if (info && info.email) {
        emailEl.textContent = info.email;
        return;
      }
    }
  } catch (e) {}
  emailEl.textContent = 'Account Google attivo';
}

window.openSettingsModal = function() {
  const modal = document.getElementById('settings-modal');
  if (!modal) return;
  updateClockFormatButtons();
  previewCustomColorPalette();
  fetchConnectedGoogleEmail();
  const savedLoc = JSON.parse(localStorage.getItem('bloom_weather_loc') || '{"name":"Trento"}');
  const cityLabel = document.getElementById('settings-city-name');
  if (cityLabel) cityLabel.textContent = savedLoc.name || 'Trento';
  modal.style.display = 'flex';
  if (navCollapsible) navCollapsible.classList.remove('open');
};

window.closeSettingsModal = function() {
  const modal = document.getElementById('settings-modal');
  if (modal) modal.style.display = 'none';
};

window.deleteAccountAndResetAll = async function() {
  const step1 = confirm('Sei sicura di voler eliminare l’account e resettare TUTTI i dati (diario, budget, eventi, tarocchi, libreria e impostazioni)?');
  if (!step1) return;
  const step2 = confirm('Conferma definitiva: tutti i dati verranno azzerati anche sul backup Google Drive. Continuare?');
  if (!step2) return;

  resetAppStateToEmpty();
  themeConfig = { type: 'dark', hex: '#d88c9a', mode: 'dark' };
  use24HourFormat = true;
  customStudySettings = { study: 35, break: 10 };

  if (typeof saveCloudBackupToDrive === 'function') {
    await saveCloudBackupToDrive();
  }

  localStorage.clear();
  applySavedThemeConfig(themeConfig);
  closeSettingsModal();

  if (typeof logoutGoogleAccount === 'function') {
    logoutGoogleAccount();
  }
  alert('Account scollegato e tutti i dati sono stati resettati.');
};

applySavedThemeConfig(themeConfig);

// ==========================================
// 0C. METEO & PREVISIONI PROSSIMI GIORNI (OPEN-METEO)
// ==========================================
function weatherCodeToInfo(code) {
  if (code === 0) return { icon: '☀️', label: 'Sereno' };
  if (code <= 3) return { icon: '⛅', label: 'Parz. nuvoloso' };
  if (code <= 48) return { icon: '🌫️', label: 'Nebbia' };
  if (code <= 67) return { icon: '🌧️', label: 'Pioggia' };
  if (code <= 77) return { icon: '❄️', label: 'Neve' };
  if (code <= 82) return { icon: '🌦️', label: 'Rovesci' };
  return { icon: '⛈️', label: 'Temporale' };
}

async function fetchWeatherByCoords(lat, lon, cityName) {
  const cityEl = document.getElementById('weather-city-label');
  const tempEl = document.getElementById('weather-now-temp');
  const iconEl = document.getElementById('weather-now-icon');
  const descEl = document.getElementById('weather-now-desc');
  const gridEl = document.getElementById('weather-forecast-grid');
  const heroIcon = document.getElementById('hero-weather-icon');
  const heroText = document.getElementById('hero-weather-text');
  const settingsCity = document.getElementById('settings-city-name');
  if (settingsCity) settingsCity.textContent = cityName;

  try {
    const url = `[https://api.open-meteo.com/v1/forecast?latitude=$](https://api.open-meteo.com/v1/forecast?latitude=$){lat}&longitude=${lon}&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`;
    const res = await fetch(url);
    const data = await res.json();

    if (cityEl) cityEl.textContent = `CLIMA • ${cityName.toUpperCase()}`;
    if (data.current) {
      const nowInfo = weatherCodeToInfo(data.current.weather_code);
      const deg = `${Math.round(data.current.temperature_2m)}°C`;
      if (tempEl) tempEl.textContent = deg;
      if (iconEl) iconEl.textContent = nowInfo.icon;
      if (descEl) descEl.textContent = `${nowInfo.label} • Previsioni prossimi 5 giorni:`;
      if (heroIcon) heroIcon.textContent = nowInfo.icon;
      if (heroText) heroText.textContent = `${deg} • ${nowInfo.label} (${cityName})`;
    }

    if (gridEl && data.daily && data.daily.time) {
      gridEl.innerHTML = data.daily.time.map((dateStr, idx) => {
        const dObj = new Date(dateStr + 'T12:00:00');
        const dayShort = idx === 0 ? 'Oggi' : dObj.toLocaleDateString('it-IT', { weekday: 'short' });
        const info = weatherCodeToInfo(data.daily.weather_code[idx]);
        const tMax = Math.round(data.daily.temperature_2m_max[idx]);
        const tMin = Math.round(data.daily.temperature_2m_min[idx]);
        return `
          <div class="weather-day-pill">
            <div style="color:var(--rose-primary); font-weight:600; text-transform:capitalize;">${dayShort}</div>
            <div style="font-size:1.15rem; margin:3px 0;">${info.icon}</div>
            <div style="color:var(--text-main); font-weight:600;">${tMax}°</div>
            <div class="muted-text" style="font-size:0.68rem;">${tMin}°</div>
          </div>
        `;
      }).join('');
    }
  } catch (e) {
    if (descEl) descEl.textContent = 'Impossibile caricare il meteo al momento.';
  }
}

window.changeWeatherCity = async function() {
  const query = prompt('In che città ti trovi? (es. Trento, Milano, Roma, Edimburgo):');
  if (!query || !query.trim()) return;
  try {
    const geoRes = await fetch(`[https://geocoding-api.open-meteo.com/v1/search?name=$](https://geocoding-api.open-meteo.com/v1/search?name=$){encodeURIComponent(query.trim())}&count=1&language=it&format=json`);
    const geoData = await geoRes.json();
    if (geoData.results && geoData.results.length > 0) {
      const loc = geoData.results[0];
      localStorage.setItem('bloom_weather_loc', JSON.stringify({ lat: loc.latitude, lon: loc.longitude, name: loc.name }));
      fetchWeatherByCoords(loc.latitude, loc.longitude, loc.name);
    } else {
      alert('Città non trovata.');
    }
  } catch (e) {}
};

function initWeatherWidget() {
  const savedLoc = JSON.parse(localStorage.getItem('bloom_weather_loc') || 'null');
  if (savedLoc) {
    fetchWeatherByCoords(savedLoc.lat, savedLoc.lon, savedLoc.name);
    return;
  }
  fetchWeatherByCoords(46.0679, 11.1211, 'Trento');
}

function toLocalIsoDate(dateObj) {
  return `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}-${String(dateObj.getDate()).padStart(2, '0')}`;
}

function formatHourMinute(hour24, min = 0) {
  const mm = String(min).padStart(2, '0');
  if (use24HourFormat) {
    return `${String(hour24).padStart(2, '0')}:${mm}`;
  }
  const suffix = hour24 >= 12 ? 'PM' : 'AM';
  const h12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${h12}:${mm} ${suffix}`;
}

function formatEventTimeRange(ev) {
  if (!ev.start || !ev.start.includes('T')) return '';
  const startDt = new Date(ev.start);
  const startStr = formatHourMinute(startDt.getHours(), startDt.getMinutes());
  if (ev.end && ev.end.includes('T')) {
    const endDt = new Date(ev.end);
    const endStr = formatHourMinute(endDt.getHours(), endDt.getMinutes());
    return `${startStr} - ${endStr}`;
  }
  return startStr;
}

window.setClockFormat = async function(is24h) {
  use24HourFormat = is24h;
  localStorage.setItem('bloom_use_24h', String(is24h));
  updateClockFormatButtons();
  updateDateAndClock();
  renderCalendarSection();
  if (typeof saveCloudBackupToDrive === 'function') await saveCloudBackupToDrive();
};

function updateClockFormatButtons() {
  document.getElementById('fmt-24h-btn')?.classList.toggle('active', use24HourFormat);
  document.getElementById('fmt-12h-btn')?.classList.toggle('active', !use24HourFormat);
  document.getElementById('settings-24h-btn')?.classList.toggle('active', use24HourFormat);
  document.getElementById('settings-12h-btn')?.classList.toggle('active', !use24HourFormat);
}

// ==========================================
// 1. DATA ODIERNA, FLIP CLOCK (12H / 24H) & CALENDARIO HERO
// ==========================================
let lastHour = null, lastMin = null, lastSec = null;

function setFlipDigit(elId, val, prevVal) {
  const el = document.getElementById(elId);
  if (!el) return;
  const formatted = String(val).padStart(2, '0');
  if (formatted !== prevVal) {
    el.textContent = formatted;
    el.classList.remove('flip-animate');
    void el.offsetWidth;
    el.classList.add('flip-animate');
  }
  return formatted;
}

function updateDateAndClock() {
  const now = new Date();
  const dateEl = document.getElementById('current-date');
  if (dateEl) {
    dateEl.textContent = '☽ ' + now.toLocaleDateString('it-IT', {
      weekday: 'long',
      day: 'numeric',
      month: 'long'
    }).toUpperCase();
  }

  let h = now.getHours();
  const ampmLabel = document.getElementById('flip-ampm-label');
  if (!use24HourFormat) {
    const suffix = h >= 12 ? 'PM' : 'AM';
    h = h % 12 === 0 ? 12 : h % 12;
    if (ampmLabel) ampmLabel.textContent = `SEC • ${suffix}`;
  } else {
    if (ampmLabel) ampmLabel.textContent = 'SEC';
  }

  lastHour = setFlipDigit('flip-hours', h, lastHour);
  lastMin = setFlipDigit('flip-minutes', now.getMinutes(), lastMin);
  lastSec = setFlipDigit('flip-seconds', now.getSeconds(), lastSec);
}
updateClockFormatButtons();
updateDateAndClock();
setInterval(updateDateAndClock, 1000);

function renderHomeMiniCalendar() {
  const container = document.getElementById('home-mini-calendar');
  const titleEl = document.getElementById('home-month-title');
  if (!container) return;

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const todayDate = now.getDate();

  const monthNamesEn = [
    'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
    'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'
  ];

  if (titleEl) titleEl.textContent = monthNamesEn[month];

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const startOffset = firstDay === 0 ? 6 : firstDay - 1;

  const headers = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];
  let html = headers.map(h => `<div class="ed-cal-head">${h}</div>`).join('');

  for (let i = 0; i < startOffset; i++) html += `<div></div>`;
  for (let d = 1; d <= daysInMonth; d++) {
    const isToday = d === todayDate;
    html += `<div class="ed-cal-num ${isToday ? 'today' : ''}">${d}</div>`;
  }

  container.innerHTML = html;
}

// ==========================================
// 2. NAVIGAZIONE TRA SCHEDE & TENDINA MOBILE
// ==========================================
const navItems = document.querySelectorAll('.nav-links li');
const tabs = document.querySelectorAll('.tab-content');
const mobileToggle = document.getElementById('mobile-menu-toggle');
const navCollapsible = document.getElementById('nav-collapsible');
const mobileCurrentLabel = document.getElementById('mobile-current-tab');

if (mobileToggle && navCollapsible) {
  mobileToggle.addEventListener('click', () => {
    navCollapsible.classList.toggle('open');
  });
}

navItems.forEach(item => {
  item.addEventListener('click', () => {
    navItems.forEach(i => i.classList.remove('active'));
    tabs.forEach(t => t.classList.remove('active'));

    item.classList.add('active');
    const target = item.getAttribute('data-tab');
    const tabEl = document.getElementById(`tab-${target}`);
    if (tabEl) tabEl.classList.add('active');

    if (mobileCurrentLabel) {
      mobileCurrentLabel.textContent = item.getAttribute('data-label') || item.textContent.trim();
    }
    if (navCollapsible) navCollapsible.classList.remove('open');
  });
});

// ==========================================
// 3. GESTIONE TASK
// ==========================================
let tasks = [];
const taskList = document.getElementById('task-list');
const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const taskCategory = document.getElementById('task-category');

function renderTasks(limit = null) {
  if (!taskList) return;
  taskList.innerHTML = '';
  const visibleTasks = limit ? tasks.filter(t => !t.done).slice(0, limit) : tasks;

  visibleTasks.forEach(task => {
    const li = document.createElement('li');
    li.className = `task-item ${task.done ? 'done' : ''}`;
    li.innerHTML = `
      <div class="task-left" onclick="toggleTask('${task.id}')">
        <input type="checkbox" ${task.done ? 'checked' : ''} />
        <span>${task.text}</span>
      </div>
      <span class="tag">${task.category}</span>
    `;
    taskList.appendChild(li);
  });
}

async function saveAndRender(limit = null) {
  await BloomDB.set('bloom_tasks', tasks);
  renderTasks(limit);
}

if (taskForm) {
  taskForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = taskInput.value.trim();
    if (!text) return;

    let googleId = null;
    if (typeof createGoogleTask === 'function') {
      googleId = await createGoogleTask(text);
    }

    tasks.unshift({
      id: googleId || Date.now().toString(),
      text: text,
      category: taskCategory.value,
      done: false,
      isGoogle: !!googleId
    });
    taskInput.value = '';
    await saveAndRender();
  });
}

window.toggleTask = async function(id) {
  let targetTask;
  tasks = tasks.map(t => {
    if (String(t.id) === String(id)) {
      targetTask = { ...t, done: !t.done };
      return targetTask;
    }
    return t;
  });

  if (targetTask && targetTask.isGoogle && typeof completeGoogleTask === 'function') {
    await completeGoogleTask(targetTask.id, targetTask.done);
  }
  await saveAndRender();
};

// ==========================================
// 4. FESTIVITÀ, CALENDARI (24H + ORA FINE) & CALENDARIO CELTICO
// ==========================================
function getItalianHoliday(dateStr) {
  const parts = dateStr.split('-');
  if (parts.length < 3) return null;
  const year = parseInt(parts[0], 10);
  const mmdd = `${parts[1]}-${parts[2]}`;

  const fixedHolidays = {
    '01-01': 'Capodanno',
    '01-06': 'Epifania',
    '04-25': 'Festa della Liberazione',
    '05-01': 'Festa dei Lavoratori',
    '06-02': 'Festa della Repubblica',
    '08-15': 'Ferragosto',
    '11-01': 'Ognissanti',
    '12-08': 'Immacolata Concezione',
    '12-25': 'Natale',
    '12-26': 'Santo Stefano'
  };

  if (fixedHolidays[mmdd]) return fixedHolidays[mmdd];

  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;

  const easter = new Date(year, month - 1, day);
  const easterMonday = new Date(year, month - 1, day + 1);
  const fmt = (dt) => `${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;

  if (mmdd === fmt(easter)) return 'Pasqua';
  if (mmdd === fmt(easterMonday)) return 'Lunedì dell’Angelo';

  return null;
}

let localEvents = [];
let googleEvents = [];
let currentCalFilter = 'all';
let currentCalView = 'week7';
let weekOffset = 0;
let monthOffset = 0;

function isExamOrHomeworkEvent(ev) {
  if (!ev) return false;
  if (ev.type === 'verifica') return true;
  const t = (ev.title || '').toLowerCase();
  return t.includes('verifica') || t.includes('interrogazione') || t.includes('compito') || t.includes('esame') || t.includes('test');
}

function getAllCombinedEvents() {
  return [...localEvents, ...googleEvents].map(ev => ({
    ...ev,
    type: isExamOrHomeworkEvent(ev) ? 'verifica' : (ev.type || 'personale')
  }));
}

window.mergeGoogleEvents = async function(gEvents) {
  googleEvents = gEvents;
  renderCalendarSection();
  renderUpcomingWidget(getAllCombinedEvents());
};

async function addNewCalendarEvent(title, dateStr, startTimeStr, endTimeStr, type) {
  const startVal = startTimeStr ? `${dateStr}T${startTimeStr}:00` : dateStr;
  const endVal = (startTimeStr && endTimeStr) ? `${dateStr}T${endTimeStr}:00` : null;
  const normalizedType = (type === 'verifica' || isExamOrHomeworkEvent({ title, type })) ? 'verifica' : type;

  const newEv = {
    id: 'loc_' + Date.now(),
    title,
    start: startVal,
    end: endVal,
    type: normalizedType,
    isLocal: true
  };

  localEvents.push(newEv);
  await BloomDB.set('bloom_events', localEvents);

  renderCalendarSection();
  renderUpcomingWidget(getAllCombinedEvents());

  if (typeof createGoogleCalendarEvent === 'function') {
    const synced = await createGoogleCalendarEvent(title, dateStr, startTimeStr, normalizedType, endTimeStr);
    if (synced && typeof syncGoogleCalendars === 'function') {
      localEvents = localEvents.filter(ev => ev.id !== newEv.id);
      await BloomDB.set('bloom_events', localEvents);
      await syncGoogleCalendars();
    }
  }
}

const addEventForm = document.getElementById('add-event-form');
if (document.getElementById('ev-date')) document.getElementById('ev-date').value = toLocalIsoDate(new Date());

if (addEventForm) {
  addEventForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('ev-title').value.trim();
    const dateStr = document.getElementById('ev-date').value;
    const startTimeStr = document.getElementById('ev-time').value;
    const endTimeStr = document.getElementById('ev-end-time').value;
    const type = document.getElementById('ev-type').value;
    if (!title || !dateStr) return;
    document.getElementById('ev-title').value = '';
    document.getElementById('ev-end-time').value = '';
    await addNewCalendarEvent(title, dateStr, startTimeStr, endTimeStr, type);
  });
}

document.getElementById('cal-prev-btn')?.addEventListener('click', () => {
  if (currentCalView === 'month' || currentCalFilter === 'celtico') monthOffset--;
  else weekOffset--;
  renderCalendarSection();
});

document.getElementById('cal-next-btn')?.addEventListener('click', () => {
  if (currentCalView === 'month' || currentCalFilter === 'celtico') monthOffset++;
  else weekOffset++;
  renderCalendarSection();
});

document.getElementById('cal-today-btn')?.addEventListener('click', () => {
  weekOffset = 0;
  monthOffset = 0;
  renderCalendarSection();
});

window.openQuickEventModal = function(dateStr, timeStr = '') {
  const modal = document.getElementById('quick-event-modal');
  if (!modal) return;
  document.getElementById('q-ev-date').value = dateStr;
  document.getElementById('q-ev-time').value = timeStr;

  if (timeStr) {
    const [hh, mm] = timeStr.split(':').map(Number);
    const nextH = (hh + 1) % 24;
    document.getElementById('q-ev-end-time').value = `${String(nextH).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  } else {
    document.getElementById('q-ev-end-time').value = '';
  }

  document.getElementById('q-ev-title').value = '';
  document.getElementById('q-ev-type').value = (currentCalFilter !== 'all' && currentCalFilter !== 'celtico') ? currentCalFilter : 'personale';

  const niceDate = new Date(dateStr + 'T00:00:00').toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'short' });
  document.getElementById('modal-slot-label').textContent = timeStr ? `${niceDate} • ore ${timeStr}` : `${niceDate} (Tutto il giorno)`;

  modal.style.display = 'flex';
  setTimeout(() => document.getElementById('q-ev-title').focus(), 50);
};

window.closeQuickEventModal = function() {
  const modal = document.getElementById('quick-event-modal');
  if (modal) modal.style.display = 'none';
};

document.getElementById('quick-event-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = document.getElementById('q-ev-title').value.trim();
  const dateStr = document.getElementById('q-ev-date').value;
  const startTimeStr = document.getElementById('q-ev-time').value;
  const endTimeStr = document.getElementById('q-ev-end-time').value;
  const type = document.getElementById('q-ev-type').value;
  if (!title || !dateStr) return;
  closeQuickEventModal();
  await addNewCalendarEvent(title, dateStr, startTimeStr, endTimeStr, type);
});

window.deleteLocalEvent = async function(event, id) {
  if (event) {
    event.preventDefault();
    event.stopPropagation();
  }
  const strId = String(id);
  const targetGoogle = googleEvents.find(e => String(e.id) === strId);
  const targetLocal = localEvents.find(e => String(e.id) === strId);

  localEvents = localEvents.filter(e => String(e.id) !== strId);
  googleEvents = googleEvents.filter(e => String(e.id) !== strId);

  renderCalendarSection();
  renderUpcomingWidget(getAllCombinedEvents());

  if (targetLocal && typeof saveCloudBackupToDrive === 'function') await saveCloudBackupToDrive();
  if (targetGoogle && typeof deleteGoogleCalendarEvent === 'function') await deleteGoogleCalendarEvent(targetGoogle.id);
};

document.querySelectorAll('.filter-chip[data-cal]').forEach(chip => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('.filter-chip[data-cal]').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    currentCalFilter = chip.getAttribute('data-cal');

    const viewSwitcher = document.getElementById('standard-view-switcher');
    if (viewSwitcher) viewSwitcher.style.display = currentCalFilter === 'celtico' ? 'none' : 'flex';

    if (currentCalFilter === 'celtico') renderCalendarSection();
    else if (currentCalFilter === 'scuola') setCalendarView('week5');
    else if (currentCalFilter === 'personale') setCalendarView('month');
    else if (currentCalFilter === 'verifica') setCalendarView('exams');
    else setCalendarView('week7');
  });
});

document.querySelectorAll('.view-btn[data-view]').forEach(btn => {
  btn.addEventListener('click', () => setCalendarView(btn.getAttribute('data-view')));
});

function setCalendarView(viewName) {
  currentCalView = viewName;
  document.querySelectorAll('.view-btn[data-view]').forEach(b => b.classList.toggle('active', b.getAttribute('data-view') === viewName));
  renderCalendarSection();
}

function getMondayWithOffset(offsetWeeks = 0) {
  const now = new Date();
  const day = now.getDay() === 0 ? 7 : now.getDay();
  const monday = new Date(now);
  monday.setDate(now.getDate() - day + 1 + (offsetWeeks * 7));
  monday.setHours(0, 0, 0, 0);
  return monday;
}

function renderCalendarSection() {
  const container = document.getElementById('calendar-view-container');
  const periodLabel = document.getElementById('cal-period-label');
  if (!container) return;

  if (currentCalFilter === 'celtico') {
    if (typeof renderCelticCalendar === 'function') {
      renderCelticCalendar(container, periodLabel, monthOffset);
    }
    return;
  }

  const allEvents = getAllCombinedEvents();
  const filtered = allEvents.filter(ev => {
    if (currentCalFilter === 'all') return true;
    if (currentCalFilter === 'verifica') return isExamOrHomeworkEvent(ev);
    return ev.type === currentCalFilter;
  });

  if (currentCalView === 'week7' || currentCalView === 'week5') {
    const daysCount = currentCalView === 'week5' ? 5 : 7;
    const dayLabels = ['LUN', 'MAR', 'MER', 'GIO', 'VEN', 'SAB', 'DOM'].slice(0, daysCount);
    const monday = getMondayWithOffset(weekOffset);
    const lastDay = new Date(monday);
    lastDay.setDate(monday.getDate() + daysCount - 1);

    if (periodLabel) {
      const startStr = monday.toLocaleDateString('it-IT', { day: 'numeric', month: 'short' });
      const endStr = lastDay.toLocaleDateString('it-IT', { day: 'numeric', month: 'short', year: 'numeric' });
      periodLabel.textContent = `${startStr} – ${endStr}`;
    }

    const weekDates = [];
    for (let i = 0; i < daysCount; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const iso = toLocalIsoDate(d);
      weekDates.push({ label: `${dayLabels[i]} ${d.getDate()}`, iso, holiday: getItalianHoliday(iso) });
    }

    let html = `<div class="schedule-scroll-wrap"><div class="schedule-grid cols-${daysCount}">`;
    html += `<div class="sched-corner">ORA</div>`;
    weekDates.forEach(wd => {
      const holBadge = wd.holiday ? `<span class="holiday-tag">★ ${wd.holiday}</span>` : '';
      html += `<div class="sched-day-head ${wd.holiday ? 'holiday-head' : ''}">${wd.label}${holBadge}</div>`;
    });

    html += `<div class="sched-allday-label">Giorno</div>`;
    weekDates.forEach(wd => {
      const allDayEvs = filtered.filter(ev => ev.start === wd.iso);
      const holPill = wd.holiday ? `<div class="holiday-pill">${wd.holiday}</div>` : '';
      const evPills = allDayEvs.map(ev => `<div class="cal-event ${ev.type}" onclick="event.stopPropagation()"><span>${ev.title}</span><button class="delete-btn" onclick="deleteLocalEvent(event, '${ev.id}')">×</button></div>`).join('');
      html += `<div class="sched-allday-cell" onclick="openQuickEventModal('${wd.iso}', '')">${holPill}${evPills}</div>`;
    });

    for (let hour = 0; hour <= 23; hour++) {
      const hourInputVal = String(hour).padStart(2, '0') + ':00';
      const hourDisplay = formatHourMinute(hour, 0);
      html += `<div class="sched-hour-label">${hourDisplay}</div>`;
      weekDates.forEach(wd => {
        const slotEvs = filtered.filter(ev => ev.start.startsWith(wd.iso + 'T') && new Date(ev.start).getHours() === hour);
        const evHtml = slotEvs.map(ev => {
          const rangeStr = formatEventTimeRange(ev);
          return `<div class="cal-event ${ev.type}" onclick="event.stopPropagation()"><span><strong>${rangeStr}</strong> ${ev.title}</span><button class="delete-btn" onclick="deleteLocalEvent(event, '${ev.id}')">×</button></div>`;
        }).join('');
        html += `<div class="sched-slot" onclick="openQuickEventModal('${wd.iso}', '${hourInputVal}')">${evHtml}</div>`;
      });
    }
    html += `</div></div>`;
    container.innerHTML = html;

  } else if (currentCalView === 'month') {
    const now = new Date();
    const targetDate = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
    const year = targetDate.getFullYear();
    const month = targetDate.getMonth();

    if (periodLabel) periodLabel.textContent = targetDate.toLocaleDateString('it-IT', { month: 'long', year: 'numeric' });

    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();
    const startOffset = firstDay === 0 ? 6 : firstDay - 1;
    const todayIso = toLocalIsoDate(now);

    const weekLabels = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'];
    let html = `<div class="month-grid">`;
    weekLabels.forEach(w => { html += `<div class="month-weekday">${w}</div>`; });
    for (let i = 0; i < startOffset; i++) html += `<div class="month-cell" style="opacity:0.35; cursor:default;"></div>`;

    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const isToday = dateStr === todayIso;
      const holiday = getItalianHoliday(dateStr);
      const dayEvs = filtered.filter(ev => ev.start.startsWith(dateStr));
      const holHtml = holiday ? `<div class="holiday-pill">★ ${holiday}</div>` : '';
      const evBadges = dayEvs.map(ev => {
        const range = formatEventTimeRange(ev);
        return `<div class="cal-event ${ev.type}" onclick="event.stopPropagation()" style="padding:2px 5px; font-size:0.7rem;"><span>${range ? range + ' ' : ''}${ev.title}</span><button class="delete-btn" onclick="deleteLocalEvent(event, '${ev.id}')">×</button></div>`;
      }).join('');
      html += `<div class="month-cell ${isToday ? 'today' : ''}" onclick="openQuickEventModal('${dateStr}', '15:00')"><span class="month-day-num">${day}</span>${holHtml}${evBadges}</div>`;
    }
    html += `</div>`;
    container.innerHTML = html;

  } else if (currentCalView === 'exams') {
    if (periodLabel) periodLabel.textContent = 'Lista Verifiche & Compiti';
    const examItems = allEvents
      .filter(ev => isExamOrHomeworkEvent(ev))
      .sort((a, b) => new Date(a.start) - new Date(b.start));

    if (examItems.length === 0) {
      container.innerHTML = `<p class="muted-text">Nessuna verifica o compito in lista. Aggiungi un evento scegliendo "Verifica / Interrogazione" per vederlo qui automaticamente!</p>`;
      return;
    }
    let html = `<ul class="task-list">`;
    examItems.forEach(ev => {
      const dateLabel = new Date(ev.start).toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' });
      const rangeStr = formatEventTimeRange(ev);
      html += `
        <li class="task-item">
          <div><span class="dot verifica"></span><strong>${ev.title}</strong> ${rangeStr ? `<span class="muted-text" style="font-size:0.8rem;">(${rangeStr})</span>` : ''}</div>
          <div style="display:flex; align-items:center; gap:8px;">
            <span class="date-pill">${dateLabel}</span>
            <button class="delete-btn" onclick="deleteLocalEvent(event, '${ev.id}')">×</button>
          </div>
        </li>`;
    });
    html += `</ul>`;
    container.innerHTML = html;
  }
}

window.renderUpcomingWidget = function(events) {
  const list = document.getElementById('upcoming-list');
  if (!list) return;
  const schoolEvents = events
    .filter(e => isExamOrHomeworkEvent(e) || e.type === 'scuola')
    .sort((a, b) => new Date(a.start) - new Date(b.start))
    .slice(0, 4);
  list.innerHTML = '';
  if (schoolEvents.length === 0) {
    list.innerHTML = '<li class="muted-text">Nessuna verifica imminente</li>';
    return;
  }
  schoolEvents.forEach(ev => {
    const dayLabel = new Date(ev.start).toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric' });
    const li = document.createElement('li');
    li.innerHTML = `<div><span class="dot ${ev.type}"></span> ${ev.title}</div><span class="date-pill">${dayLabel}</span>`;
    list.appendChild(li);
  });
};

// ==========================================
// 5. FILTRO ENERGIA & PANIC BUTTON
// ==========================================
document.querySelectorAll('.energy-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.energy-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderTasks(btn.getAttribute('data-energy') === 'low' ? 2 : null);
  });
});

document.getElementById('panic-btn')?.addEventListener('click', () => {
  alert('Modalità Gentile attiva: teniamo visibile solo 1 micro-task alla volta. Tutto il resto può aspettare domani.');
  renderTasks(1);
});

// ==========================================
// 6. BUDGET PLANNER
// ==========================================
let budgetLimit = 60;
let transactions = [];
const limitInput = document.getElementById('weekly-limit-input');

document.getElementById('save-limit-btn')?.addEventListener('click', async () => {
  const val = parseFloat(limitInput.value);
  if (val > 0) {
    budgetLimit = val;
    await BloomDB.set('bloom_budget_limit', budgetLimit);
    renderBudget();
  }
});

document.getElementById('budget-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const type = document.getElementById('tx-type').value;
  const desc = document.getElementById('tx-desc').value.trim();
  const cat = document.getElementById('tx-cat').value;
  const amount = parseFloat(document.getElementById('tx-amount').value);
  if (!desc || isNaN(amount) || amount <= 0) return;

  transactions.unshift({
    id: Date.now(),
    type,
    desc,
    cat,
    amount,
    date: new Date().toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit' })
  });

  await BloomDB.set('bloom_transactions', transactions);
  document.getElementById('tx-desc').value = '';
  document.getElementById('tx-amount').value = '';
  renderBudget();
});

window.deleteTransaction = async function(id) {
  transactions = transactions.filter(t => t.id !== id);
  await BloomDB.set('bloom_transactions', transactions);
  renderBudget();
};

function renderBudget() {
  if (!limitInput) return;
  limitInput.value = budgetLimit;
  const list = document.getElementById('budget-list');
  if (!list) return;
  list.innerHTML = '';

  let totalSpent = 0;
  let totalIncome = 0;

  transactions.forEach(tx => {
    if (tx.type === 'expense') totalSpent += tx.amount;
    else totalIncome += tx.amount;

    const li = document.createElement('li');
    li.className = 'task-item';
    const sign = tx.type === 'expense' ? '-' : '+';
    const amountColor = tx.type === 'expense' ? '#e06d7d' : '#8fa399';
    li.innerHTML = `
      <div><strong>${tx.desc}</strong><span class="tag" style="margin-left:8px;">${tx.cat}</span><span class="muted-text" style="font-size:0.78rem; margin-left:6px;">${tx.date}</span></div>
      <div style="display:flex; align-items:center; gap:10px;"><strong style="color:${amountColor};">${sign} € ${tx.amount.toFixed(2)}</strong><button class="delete-btn" onclick="deleteTransaction(${tx.id})">✕</button></div>
    `;
    list.appendChild(li);
  });

  const remaining = budgetLimit + totalIncome - totalSpent;
  const percent = Math.min(100, Math.round((totalSpent / (budgetLimit + totalIncome)) * 100));

  document.getElementById('budget-total-spent').textContent = `€ ${totalSpent.toFixed(2)}`;
  document.getElementById('budget-total-left').textContent = `€ ${remaining.toFixed(2)}`;
  document.getElementById('budget-total-income').textContent = `€ ${totalIncome.toFixed(2)}`;
  document.getElementById('home-budget-spent').textContent = `€ ${totalSpent.toFixed(2)} spesi`;
  document.getElementById('home-budget-limit').textContent = `su € ${(budgetLimit + totalIncome).toFixed(2)}`;
  document.getElementById('home-budget-bar').style.width = `${percent}%`;
}

// ==========================================
// 7. DIARIO, CICLO & ESPORTAZIONE FASCICOLO PDF
// ==========================================
let cycleData = null;

function getMoonPhaseForDate(dateStr) {
  const d = new Date(dateStr + 'T12:00:00');
  const knownNewMoon = Date.UTC(2000, 0, 6, 18, 14, 0);
  const synodicMonth = 29.53058867 * 24 * 60 * 60 * 1000;
  const phase = (((d.getTime() - knownNewMoon) % synodicMonth) + synodicMonth) % synodicMonth / synodicMonth;

  if (phase < 0.0625 || phase >= 0.9375) return '🌑 Luna Nuova';
  if (phase < 0.1875) return '🌒 Luna Crescente';
  if (phase < 0.3125) return '🌓 Primo Quarto';
  if (phase < 0.4375) return '🌔 Gibbosa Crescente';
  if (phase < 0.5625) return '🌕 Luna Piena';
  if (phase < 0.6875) return '🌖 Gibbosa Calante';
  if (phase < 0.8125) return '🌗 Ultimo Quarto';
  return '🌘 Luna Calante';
}

function getCyclePhaseForDate(dateStr) {
  if (!cycleData || !cycleData.startDate) return 'Ciclo non impostato';
  const start = new Date(cycleData.startDate + 'T00:00:00');
  const target = new Date(dateStr + 'T00:00:00');
  const diffDays = Math.floor((target - start) / (1000 * 60 * 60 * 24));
  const len = parseInt(cycleData.length, 10) || 28;
  const currentDay = ((diffDays % len) + len) % len + 1;

  if (currentDay <= 5) return `Fase Mestruale (Giorno ${currentDay})`;
  if (currentDay >= 12 && currentDay <= 16) return `Fase Ovulatoria (Giorno ${currentDay})`;
  if (currentDay > 16) return `Fase Luteale (Giorno ${currentDay})`;
  return `Fase Follicolare (Giorno ${currentDay})`;
}

let selectedMood = 'Serena';
document.querySelectorAll('.mood-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    selectedMood = btn.getAttribute('data-mood');
  });
});

let journalEntries = [];
let selectedJournalDate = toLocalIsoDate(new Date());
let journalMonthOffset = 0;

window.openNotebookModal = function() {
  const modal = document.getElementById('notebook-modal');
  if (!modal) return;
  const niceDate = new Date(selectedJournalDate + 'T00:00:00').toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).toUpperCase();
  document.getElementById('nb-date-kicker').textContent = niceDate;
  document.getElementById('nb-cycle-badge').textContent = getCyclePhaseForDate(selectedJournalDate);
  document.getElementById('nb-moon-badge').textContent = getMoonPhaseForDate(selectedJournalDate);
  document.getElementById('journal-entry').value = '';
  modal.style.display = 'flex';
  setTimeout(() => document.getElementById('journal-entry').focus(), 50);
};

window.closeNotebookModal = function() {
  const modal = document.getElementById('notebook-modal');
  if (modal) modal.style.display = 'none';
};

document.getElementById('jcal-prev')?.addEventListener('click', () => { journalMonthOffset--; renderJournalCalendar(); });
document.getElementById('jcal-next')?.addEventListener('click', () => { journalMonthOffset++; renderJournalCalendar(); });

window.selectJournalDay = function(dateIso) {
  selectedJournalDate = dateIso;
  renderJournalCalendar();
  renderJournal();
};

function renderJournalCalendar() {
  const grid = document.getElementById('journal-calendar-grid');
  const label = document.getElementById('jcal-month-label');
  if (!grid) return;

  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth() + journalMonthOffset, 1);
  const year = target.getFullYear();
  const month = target.getMonth();

  if (label) label.textContent = target.toLocaleDateString('it-IT', { month: 'long', year: 'numeric' });

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const startOffset = firstDay === 0 ? 6 : firstDay - 1;

  const headers = ['L', 'M', 'M', 'G', 'V', 'S', 'D'];
  let html = headers.map(h => `<div class="mini-cal-head">${h}</div>`).join('');
  for (let i = 0; i < startOffset; i++) html += `<div></div>`;
  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const isSelected = iso === selectedJournalDate;
    const hasEntry = journalEntries.some(entry => (entry.dayIso || '').startsWith(iso));
    html += `<div class="jcal-day ${isSelected ? 'selected' : ''} ${hasEntry ? 'has-entry' : ''}" onclick="selectJournalDay('${iso}')">${d}</div>`;
  }
  grid.innerHTML = html;
}

document.getElementById('save-journal-btn')?.addEventListener('click', async () => {
  const text = document.getElementById('journal-entry').value.trim();
  if (!text) return;
  const timeNow = new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
  journalEntries.unshift({
    id: Date.now(),
    dayIso: selectedJournalDate,
    mood: selectedMood,
    cyclePhase: getCyclePhaseForDate(selectedJournalDate),
    moonPhase: getMoonPhaseForDate(selectedJournalDate),
    text,
    time: timeNow
  });
  await BloomDB.set('bloom_journal', journalEntries);
  closeNotebookModal();
  renderJournalCalendar();
  renderJournal();
});

window.deleteJournal = async function(id) {
  journalEntries = journalEntries.filter(j => j.id !== id);
  await BloomDB.set('bloom_journal', journalEntries);
  renderJournalCalendar();
  renderJournal();
};

function renderJournal() {
  const container = document.getElementById('journal-history');
  const dayLabelEl = document.getElementById('journal-selected-date-label');
  const countBadge = document.getElementById('journal-day-count');
  if (!container) return;

  const todayIso = toLocalIsoDate(new Date());
  if (dayLabelEl) {
    const moonToday = getMoonPhaseForDate(selectedJournalDate);
    const labelText = selectedJournalDate === todayIso ? 'Oggi' : new Date(selectedJournalDate + 'T00:00:00').toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' });
    dayLabelEl.textContent = `${labelText} • ${moonToday}`;
  }

  const dayEntries = journalEntries.filter(entry => entry.dayIso ? entry.dayIso === selectedJournalDate : selectedJournalDate === todayIso);
  if (countBadge) countBadge.textContent = dayEntries.length === 1 ? '1 pagina' : `${dayEntries.length} pagine`;

  container.innerHTML = '';
  if (dayEntries.length === 0) {
    container.innerHTML = '<p class="muted-text">Nessuna pagina scritta in questo giorno. Clicca "+ Scrivi sul quaderno" per iniziare!</p>';
    return;
  }

  dayEntries.forEach(entry => {
    const div = document.createElement('div');
    div.className = 'journal-card';
    div.innerHTML = `
      <div class="journal-card-top"><span>Ore ${entry.time || ''}</span><button class="delete-btn" onclick="deleteJournal(${entry.id})">✕</button></div>
      <div class="journal-meta-badges">
        <span class="j-pill">Mood: <strong>${entry.mood}</strong></span>
        <span class="j-pill cycle">${entry.cyclePhase || getCyclePhaseForDate(entry.dayIso || selectedJournalDate)}</span>
        <span class="j-pill moon">${entry.moonPhase || getMoonPhaseForDate(entry.dayIso || selectedJournalDate)}</span>
      </div>
      <p style="font-size:0.92rem; line-height:1.55; white-space:pre-wrap;">${entry.text}</p>
    `;
    container.appendChild(div);
  });
}

window.exportJournalPDF = function() {
  const win = window.open('', '_blank');
  if (!win) return;
  const entriesHtml = journalEntries.length === 0
    ? '<p>Nessuna pagina salvata nel diario.</p>'
    : journalEntries.map(e => `
      <div style="border-bottom:1px solid #cbb6bc; padding:18px 0; page-break-inside:avoid;">
        <div style="font-size:12px; letter-spacing:1.2px; color:#6b3746; text-transform:uppercase;">
          ${e.dayIso} • Ore ${e.time || ''} • ${e.moonPhase || ''} • ${e.cyclePhase || ''} • Mood: ${e.mood}
        </div>
        <p style="font-family:Georgia, serif; font-size:16px; line-height:1.7; margin-top:8px; white-space:pre-wrap;">${e.text}</p>
      </div>
    `).join('');

  win.document.write(`
    <html><head><title>Bloom — Archivio Diario</title></head>
    <body style="font-family:Georgia, serif; max-width:740px; margin:40px auto; color:#1f1619; background:#faf6f7; padding:24px;">
      <div style="border-bottom:2px solid #6b3746; padding-bottom:12px; margin-bottom:24px;">
        <div style="font-size:11px; letter-spacing:2px; color:#6b3746;">BLOOM • PERSONAL ARCHIVE</div>
        <h1 style="margin:6px 0 0; font-size:28px;">Fascicolo del Diario & Fasi Lunari</h1>
      </div>
      ${entriesHtml}
      <script>window.onload = function(){ window.print(); };<\/script>
    </body></html>
  `);
  win.document.close();
};

document.getElementById('cycle-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const startDate = document.getElementById('last-period-date').value;
  const length = parseInt(document.getElementById('cycle-length').value, 10) || 28;
  if (!startDate) return;
  cycleData = { startDate, length };
  await BloomDB.set('bloom_cycle', cycleData);
  renderCycle();
  renderJournal();
});

function renderCycle() {
  if (!cycleData || !cycleData.startDate) return;
  const dateInput = document.getElementById('last-period-date');
  const lenInput = document.getElementById('cycle-length');
  if (dateInput) dateInput.value = cycleData.startDate;
  if (lenInput) lenInput.value = cycleData.length;

  const start = new Date(cycleData.startDate + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const len = parseInt(cycleData.length, 10) || 28;
  const diffDays = Math.floor((today - start) / (1000 * 60 * 60 * 24));
  const currentDay = ((diffDays % len) + len) % len + 1;
  const daysLeft = len - currentDay;

  const nextDate = new Date(today);
  nextDate.setDate(today.getDate() + daysLeft);
  const nextDateStr = nextDate.toLocaleDateString('it-IT', { day: 'numeric', month: 'long' });

  let phase = 'Fase Follicolare';
  let tip = 'Energia in salita e mente più lucida: ottimo momento per affrontare le task più impegnative o studiare argomenti nuovi.';

  if (currentDay <= 5) {
    phase = 'Fase Mestruale';
    tip = 'Energia fisiologicamente più bassa: usa il filtro "Fusa" se serve, concediti pause e non sovraccaricarti di impegni.';
  } else if (currentDay >= 12 && currentDay <= 16) {
    phase = 'Fase Ovulatoria';
    tip = 'Picco di energia e socievolezza: sfrutta questo slancio per interrogazioni, progetti di gruppo o task rimandate.';
  } else if (currentDay > 16) {
    phase = 'Fase Luteale';
    tip = 'Possibile calo di dopamina e voglia di acquisti impulsivi: tieni d’occhio il Budget Planner e spezza lo studio in blocchi da 20 minuti.';
  }

  const progressPct = Math.min(100, Math.round((currentDay / len) * 100));
  document.getElementById('detail-phase-name').textContent = phase;
  document.getElementById('detail-day-count').textContent = `Giorno ${currentDay}`;
  document.getElementById('detail-next-date').innerHTML = `Prossimo arrivo stimato: <strong>${nextDateStr}</strong> (tra ${daysLeft} giorni)`;
  document.getElementById('detail-adhd-tip').textContent = tip;
  document.getElementById('home-cycle-badge').textContent = phase;
  document.getElementById('home-cycle-prediction').innerHTML = `Giorno <strong>${currentDay}</strong> • Prossimo ciclo tra <strong>${daysLeft} giorni</strong>.`;
  document.getElementById('home-cycle-bar').style.width = `${progressPct}%`;
}

// ==========================================
// 8. NOTIFICHE
// ==========================================
let remindersEnabled = false;
let reminderIntervalId = null;

function updateNotifyButtonUI() {
  const btn = document.getElementById('notify-btn');
  if (!btn) return;
  if (remindersEnabled) {
    btn.textContent = 'Promemoria Attivi ✓';
    btn.style.borderColor = '#8fa399';
    btn.style.color = '#8fa399';
  } else {
    btn.textContent = 'Attiva Promemoria';
    btn.style.borderColor = '';
    btn.style.color = '';
  }
}

window.requestNotificationPermission = async function() {
  if (!('Notification' in window)) return;
  if (remindersEnabled) {
    remindersEnabled = false;
    if (reminderIntervalId) clearInterval(reminderIntervalId);
    updateNotifyButtonUI();
    return;
  }
  const permission = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
  if (permission === 'granted') {
    remindersEnabled = true;
    updateNotifyButtonUI();
    new Notification('Promemoria attivi', { body: 'Ti avviserò sulle task aperte e sugli eventi imminenti.', icon: 'assets/img/oggi.jpg' });
  }
};

// ==========================================
// 9. AVVIO
// ==========================================
function initBloomApp() {
  resetAppStateToEmpty();
  renderHomeMiniCalendar();
  initWeatherWidget();
}

initBloomApp();