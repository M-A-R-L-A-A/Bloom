// ==========================================
// 1. STATO GLOBALE & BACKUP CLOUD GOOGLE
// ==========================================
let use24HourFormat = localStorage.getItem('bloom_use_24h') !== 'false';
let customStudySettings = JSON.parse(localStorage.getItem('bloom_custom_study') || '{"study":35,"break":10}');
let themeConfig = JSON.parse(localStorage.getItem('bloom_theme_config') || '{"type":"dark","hex":"#d98fa0","mode":"dark"}');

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
  window.tasks = [];
  window.localEvents = [];
  window.googleEvents = [];
  window.budgetLimit = 60;
  window.transactions = [];
  window.journalEntries = [];
  window.cycleData = null;
  window.witchRituals = [];
  window.mediaItems = [];

  if (typeof renderTasks === 'function') renderTasks();
  if (typeof renderCalendarSection === 'function') renderCalendarSection();
  if (typeof renderUpcomingWidget === 'function') renderUpcomingWidget([]);
  if (typeof renderBudget === 'function') renderBudget();
  if (typeof renderJournalCalendar === 'function') renderJournalCalendar();
  if (typeof renderJournal === 'function') renderJournal();
  if (typeof renderCycle === 'function') renderCycle();
  if (typeof renderRituals === 'function') renderRituals();
  if (typeof renderMediaList === 'function') renderMediaList();
};

window.getLocalBackupPayload = function() {
  return {
    updatedAt: Date.now(),
    budgetLimit: window.budgetLimit || 60,
    transactions: window.transactions || [],
    journalEntries: window.journalEntries || [],
    cycleData: window.cycleData || null,
    localEvents: window.localEvents || [],
    witchRituals: window.witchRituals || [],
    mediaItems: window.mediaItems || [],
    use24HourFormat,
    customStudySettings,
    themeConfig
  };
};

window.applyCloudBackup = function(cloudData) {
  if (!cloudData) return;
  window.budgetLimit = cloudData.budgetLimit || 60;
  window.transactions = Array.isArray(cloudData.transactions) ? cloudData.transactions : [];
  window.journalEntries = Array.isArray(cloudData.journalEntries) ? cloudData.journalEntries : [];
  window.cycleData = cloudData.cycleData || null;
  window.localEvents = Array.isArray(cloudData.localEvents) ? cloudData.localEvents : [];
  window.witchRituals = Array.isArray(cloudData.witchRituals) ? cloudData.witchRituals : [];
  window.mediaItems = Array.isArray(cloudData.mediaItems) ? cloudData.mediaItems : [];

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
  if (typeof renderBudget === 'function') renderBudget();
  if (typeof renderJournalCalendar === 'function') renderJournalCalendar();
  if (typeof renderJournal === 'function') renderJournal();
  if (typeof renderCycle === 'function') renderCycle();
  if (typeof renderCalendarSection === 'function') renderCalendarSection();
  if (typeof renderRituals === 'function') renderRituals();
  if (typeof renderMediaList === 'function') renderMediaList();
  if (typeof syncCustomStudyInputs === 'function') syncCustomStudyInputs();
};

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
  if (typeof renderCalendarSection === 'function') renderCalendarSection();
  if (typeof saveCloudBackupToDrive === 'function') await saveCloudBackupToDrive();
};

function updateClockFormatButtons() {
  document.getElementById('fmt-24h-btn')?.classList.toggle('active', use24HourFormat);
  document.getElementById('fmt-12h-btn')?.classList.toggle('active', !use24HourFormat);
  document.getElementById('settings-24h-btn')?.classList.toggle('active', use24HourFormat);
  document.getElementById('settings-12h-btn')?.classList.toggle('active', !use24HourFormat);
}

// ==========================================
// 2. DATA, FLIP CLOCK & CALENDARIO MINI HOME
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
// 3. NAVIGAZIONE TRA SCHEDE & TENDINA MOBILE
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
// 4. IMPOSTAZIONI, TEMI & GENERATORE PALETTE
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
  return '#c4687f';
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
  const vars = ['--bg-page', '--bg-surface', '--bg-elevated', '--bg-sidebar', '--text-main', '--text-muted', '--rose-primary', '--rose-deep', '--rose-blush', '--border-soft', '--hero-grad', '--flip-grad'];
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
    r.setProperty('--hero-grad', `linear-gradient(135deg, ${p.bgSurface} 0%, ${p.bgElevated} 100%)`);
    r.setProperty('--flip-grad', `linear-gradient(180deg, ${p.bgElevated} 0%, ${p.bgSurface} 100%)`);
  }

  document.getElementById('theme-btn-dark')?.classList.toggle('active', cfg.type === 'dark');
  document.getElementById('theme-btn-light')?.classList.toggle('active', cfg.type === 'light');
}

window.applyPresetTheme = async function(type) {
  themeConfig = { type, hex: type === 'light' ? '#c4687f' : '#d98fa0', mode: type };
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
  const txtVal = document.getElementById('fav-color-text')?.value || '#c4687f';
  const hex = resolveColorToHex(txtVal);
  const picker = document.getElementById('fav-color-picker');
  if (picker && /^#[0-9a-f]{6}$/i.test(hex)) picker.value = hex;

  renderSinglePreviewBox('light', buildPaletteFromHex(hex, 'light'));
  renderSinglePreviewBox('dark', buildPaletteFromHex(hex, 'dark'));
};

window.applyGeneratedPalette = async function(modeVal) {
  const txtVal = document.getElementById('fav-color-text')?.value || '#c4687f';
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
    const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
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
  const step1 = confirm('Sei sicura di voler eliminare l’account e resettare TUTTI i dati (diario, budget, eventi, tarocchi, rune, libreria e impostazioni)?');
  if (!step1) return;
  const step2 = confirm('Conferma definitiva: tutti i dati verranno azzerati anche sul backup Google Drive. Continuare?');
  if (!step2) return;

  resetAppStateToEmpty();
  themeConfig = { type: 'dark', hex: '#d98fa0', mode: 'dark' };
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

// ==========================================
// 5. METEO & PREVISIONI PROSSIMI GIORNI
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
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`;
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
    const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query.trim())}&count=1&language=it&format=json`);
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

// ==========================================
// 6. NOTIFICHE & AVVIO CORE
// ==========================================
let remindersEnabled = false;
let reminderIntervalId = null;

function updateNotifyButtonUI() {
  const btn = document.getElementById('notify-btn');
  if (!btn) return;
  if (remindersEnabled) {
    btn.textContent = 'Promemoria Attivi ✓';
    btn.style.borderColor = '#8fa699';
    btn.style.color = '#8fa699';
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

applySavedThemeConfig(themeConfig);
updateClockFormatButtons();
updateDateAndClock();
setInterval(updateDateAndClock, 1000);
renderHomeMiniCalendar();
initWeatherWidget();