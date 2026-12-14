// ==========================================
// 0. STATO IN MEMORIA + SINCRONIZZAZIONE CLOUD GOOGLE
// ==========================================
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

  renderTasks();
  renderCalendarSection();
  renderUpcomingWidget([]);
  renderBudget();
  renderJournalCalendar();
  renderJournal();
  renderCycle();
};

window.getLocalBackupPayload = function() {
  return {
    updatedAt: Date.now(),
    budgetLimit,
    transactions,
    journalEntries,
    cycleData,
    localEvents
  };
};

window.applyCloudBackup = function(cloudData) {
  if (!cloudData) return;
  budgetLimit = cloudData.budgetLimit || 60;
  transactions = Array.isArray(cloudData.transactions) ? cloudData.transactions : [];
  journalEntries = Array.isArray(cloudData.journalEntries) ? cloudData.journalEntries : [];
  cycleData = cloudData.cycleData || null;
  localEvents = Array.isArray(cloudData.localEvents) ? cloudData.localEvents : [];

  renderBudget();
  renderJournalCalendar();
  renderJournal();
  renderCycle();
  renderCalendarSection();
};

function toLocalIsoDate(dateObj) {
  return `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}-${String(dateObj.getDate()).padStart(2, '0')}`;
}
// ==========================================
// 1. DATA ODIERNA, FLIP CLOCK & CALENDARIO EDITORIALE HERO
// ==========================================
let lastHour = null, lastMin = null, lastSec = null;

function setFlipDigit(elId, val, prevVal) {
  const el = document.getElementById(elId);
  if (!el) return;
  const formatted = String(val).padStart(2, '0');
  if (formatted !== prevVal) {
    el.textContent = formatted;
    el.classList.remove('flip-animate');
    void el.offsetWidth; // riavvia animazione flip
    el.classList.add('flip-animate');
  }
  return formatted;
}

function updateDateAndClock() {
  const now = new Date();
  const dateEl = document.getElementById('current-date');
  if (dateEl) {
    dateEl.textContent = now.toLocaleDateString('it-IT', {
      weekday: 'long',
      day: 'numeric',
      month: 'long'
    }).toUpperCase();
  }

  lastHour = setFlipDigit('flip-hours', now.getHours(), lastHour);
  lastMin = setFlipDigit('flip-minutes', now.getMinutes(), lastMin);
  lastSec = setFlipDigit('flip-seconds', now.getSeconds(), lastSec);
}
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

  if (titleEl) {
    titleEl.textContent = monthNamesEn[month];
  }

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const startOffset = firstDay === 0 ? 6 : firstDay - 1;

  const headers = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];
  let html = headers.map(h => `<div class="ed-cal-head">${h}</div>`).join('');

  for (let i = 0; i < startOffset; i++) {
    html += `<div></div>`;
  }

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
    document.getElementById(`tab-${target}`).classList.add('active');

    if (mobileCurrentLabel) {
      mobileCurrentLabel.textContent = item.getAttribute('data-label') || item.textContent.trim();
    }
    if (navCollapsible) {
      navCollapsible.classList.remove('open');
    }
  });
});

// ==========================================
// 3. GESTIONE TASK (IndexedDB + Google Tasks)
// ==========================================
let tasks = [];

const taskList = document.getElementById('task-list');
const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const taskCategory = document.getElementById('task-category');

function renderTasks(limit = null) {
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
// 4. FESTIVITÀ ITALIANE + CALENDARI CON FRECCE E CLICK CELLA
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
let weekOffset = 0;  // 0 = settimana corrente, -1 = scorsa, +1 = prossima
let monthOffset = 0; // 0 = mese corrente

function getAllCombinedEvents() {
  return [...localEvents, ...googleEvents];
}

window.mergeGoogleEvents = async function(gEvents) {
  googleEvents = gEvents;
  await BloomDB.set('bloom_google_events_cache', googleEvents);
  renderCalendarSection();
  renderUpcomingWidget(getAllCombinedEvents());
};

async function addNewCalendarEvent(title, dateStr, timeStr, type) {
  const startVal = timeStr ? `${dateStr}T${timeStr}:00` : dateStr;

  const newEv = {
    id: 'loc_' + Date.now(),
    title,
    start: startVal,
    type,
    isLocal: true
  };

  localEvents.push(newEv);
  await BloomDB.set('bloom_events', localEvents);

  renderCalendarSection();
  renderUpcomingWidget(getAllCombinedEvents());

  if (typeof createGoogleCalendarEvent === 'function') {
    const synced = await createGoogleCalendarEvent(title, dateStr, timeStr, type);
    if (synced && typeof syncGoogleCalendars === 'function') {
      localEvents = localEvents.filter(ev => ev.id !== newEv.id);
      await BloomDB.set('bloom_events', localEvents);
      await syncGoogleCalendars();
    }
  }
}

const addEventForm = document.getElementById('add-event-form');
document.getElementById('ev-date').value = toLocalIsoDate(new Date());

addEventForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = document.getElementById('ev-title').value.trim();
  const dateStr = document.getElementById('ev-date').value;
  const timeStr = document.getElementById('ev-time').value;
  const type = document.getElementById('ev-type').value;

  if (!title || !dateStr) return;
  document.getElementById('ev-title').value = '';
  await addNewCalendarEvent(title, dateStr, timeStr, type);
});

// Frecce Precedente / Oggi / Successiva
document.getElementById('cal-prev-btn').addEventListener('click', () => {
  if (currentCalView === 'month') monthOffset--;
  else weekOffset--;
  renderCalendarSection();
});

document.getElementById('cal-next-btn').addEventListener('click', () => {
  if (currentCalView === 'month') monthOffset++;
  else weekOffset++;
  renderCalendarSection();
});

document.getElementById('cal-today-btn').addEventListener('click', () => {
  weekOffset = 0;
  monthOffset = 0;
  renderCalendarSection();
});

// Click diretto sulla cella giorno/ora -> modal
window.openQuickEventModal = function(dateStr, timeStr = '') {
  const modal = document.getElementById('quick-event-modal');
  if (!modal) return;

  document.getElementById('q-ev-date').value = dateStr;
  document.getElementById('q-ev-time').value = timeStr;
  document.getElementById('q-ev-title').value = '';

  const defaultType = currentCalFilter !== 'all' ? currentCalFilter : 'personale';
  document.getElementById('q-ev-type').value = defaultType;

  const niceDate = new Date(dateStr + 'T00:00:00').toLocaleDateString('it-IT', {
    weekday: 'long',
    day: 'numeric',
    month: 'short'
  });
  document.getElementById('modal-slot-label').textContent = timeStr
    ? `${niceDate} • ore ${timeStr}`
    : `${niceDate} (Tutto il giorno)`;

  modal.style.display = 'flex';
  setTimeout(() => document.getElementById('q-ev-title').focus(), 50);
};

window.closeQuickEventModal = function() {
  const modal = document.getElementById('quick-event-modal');
  if (modal) modal.style.display = 'none';
};

const quickEventForm = document.getElementById('quick-event-form');
if (quickEventForm) {
  quickEventForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('q-ev-title').value.trim();
    const dateStr = document.getElementById('q-ev-date').value;
    const timeStr = document.getElementById('q-ev-time').value;
    const type = document.getElementById('q-ev-type').value;

    if (!title || !dateStr) return;
    closeQuickEventModal();
    await addNewCalendarEvent(title, dateStr, timeStr, type);
  });
}

window.deleteLocalEvent = async function(event, id) {
  if (event) {
    event.preventDefault();
    event.stopPropagation();
  }
  const target = localEvents.find(e => String(e.id) === String(id));
  localEvents = localEvents.filter(e => String(e.id) !== String(id));

  if (typeof BloomDB !== 'undefined' && BloomDB.set) {
    await BloomDB.set('bloom_events', localEvents);
  }
  if (typeof renderCalendarSection === 'function') renderCalendarSection();
  if (typeof renderUpcomingEvents === 'function') renderUpcomingEvents();
  if (typeof saveCloudBackupToDrive === 'function') saveCloudBackupToDrive();

  if (target && target.isGoogle && typeof deleteGoogleCalendarEvent === 'function') {
    await deleteGoogleCalendarEvent(target.id);
  }
};

document.querySelectorAll('.filter-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    currentCalFilter = chip.getAttribute('data-cal');

    if (currentCalFilter === 'scuola') setCalendarView('week5');
    else if (currentCalFilter === 'personale') setCalendarView('month');
    else if (currentCalFilter === 'verifica') setCalendarView('exams');
    else setCalendarView('week7');
  });
});

document.querySelectorAll('.view-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    setCalendarView(btn.getAttribute('data-view'));
  });
});

function setCalendarView(viewName) {
  currentCalView = viewName;
  document.querySelectorAll('.view-btn').forEach(b => {
    b.classList.toggle('active', b.getAttribute('data-view') === viewName);
  });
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

  const filtered = getAllCombinedEvents().filter(ev => {
    if (currentCalFilter === 'all') return true;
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
      weekDates.push({
        label: `${dayLabels[i]} ${d.getDate()}`,
        iso,
        holiday: getItalianHoliday(iso)
      });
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
      const evPills = allDayEvs.map(ev => {
        const delBtn = `<button class="delete-btn" onclick="deleteLocalEvent(event, '${ev.id}')">×</button>`;
        return `<div class="cal-event ${ev.type}" onclick="event.stopPropagation()"><span>${ev.title}</span>${delBtn}</div>`;
      }).join('');
      html += `<div class="sched-allday-cell" onclick="openQuickEventModal('${wd.iso}', '')">${holPill}${evPills}</div>`;
    });

    for (let hour = 8; hour <= 21; hour++) {
      const hourStr = String(hour).padStart(2, '0') + ':00';
      html += `<div class="sched-hour-label">${hourStr}</div>`;

      weekDates.forEach(wd => {
        const slotEvs = filtered.filter(ev => {
          if (!ev.start.startsWith(wd.iso + 'T')) return false;
          const evHour = new Date(ev.start).getHours();
          return evHour === hour;
        });

        const evHtml = slotEvs.map(ev => {
          const d = new Date(ev.start);
          const mins = String(d.getMinutes()).padStart(2, '0');
          const delBtn = `<button class="delete-btn" onclick="deleteLocalEvent(event, '${ev.id}')">×</button>`;
          return `<div class="cal-event ${ev.type}" onclick="event.stopPropagation()"><span>${hour}:${mins} ${ev.title}</span>${delBtn}</div>`;
        }).join('');

        html += `<div class="sched-slot" onclick="openQuickEventModal('${wd.iso}', '${hourStr}')">${evHtml}</div>`;
      });
    }

    html += `</div></div>`;
    container.innerHTML = html;

  } else if (currentCalView === 'month') {
    const now = new Date();
    const targetDate = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
    const year = targetDate.getFullYear();
    const month = targetDate.getMonth();

    if (periodLabel) {
      periodLabel.textContent = targetDate.toLocaleDateString('it-IT', { month: 'long', year: 'numeric' });
    }

    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();
    const startOffset = firstDay === 0 ? 6 : firstDay - 1;
    const todayIso = toLocalIsoDate(now);

    const weekLabels = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'];
    let html = `<div class="month-grid">`;
    weekLabels.forEach(w => { html += `<div class="month-weekday">${w}</div>`; });

    for (let i = 0; i < startOffset; i++) {
      html += `<div class="month-cell" style="opacity:0.35; cursor:default;"></div>`;
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const isToday = dateStr === todayIso;
      const holiday = getItalianHoliday(dateStr);
      const dayEvs = filtered.filter(ev => ev.start.startsWith(dateStr));

      const holHtml = holiday ? `<div class="holiday-pill">★ ${holiday}</div>` : '';
      const evBadges = dayEvs.map(ev => {
        const delBtn = ev.isLocal ? `<button class="delete-btn" onclick="deleteLocalEvent(event, '${ev.id}')">✕</button>` : '';
        return `<div class="cal-event ${ev.type}" onclick="event.stopPropagation()" style="padding:2px 5px; font-size:0.7rem;"><span>${ev.title}</span>${delBtn}</div>`;
      }).join('');

      html += `
        <div class="month-cell ${isToday ? 'today' : ''}" onclick="openQuickEventModal('${dateStr}', '15:00')">
          <span class="month-day-num">${day}</span>
          ${holHtml}
          ${evBadges}
        </div>
      `;
    }
    html += `</div>`;
    container.innerHTML = html;

  } else if (currentCalView === 'exams') {
    if (periodLabel) periodLabel.textContent = 'Tutte le verifiche e scadenze';
    const sorted = [...filtered].sort((a, b) => new Date(a.start) - new Date(b.start));
    if (sorted.length === 0) {
      container.innerHTML = `<p class="muted-text">Nessuna verifica o scadenza in lista.</p>`;
      return;
    }

    let html = `<ul class="task-list">`;
    sorted.forEach(ev => {
      const d = new Date(ev.start);
      const dateLabel = d.toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' });
      const delBtn = ev.isLocal ? `<button class="delete-btn" onclick="deleteLocalEvent(event, '${ev.id}')">✕</button>` : '';
      html += `
        <li class="task-item">
          <div>
            <span class="dot ${ev.type}"></span>
            <strong>${ev.title}</strong>
          </div>
          <div style="display:flex; align-items:center; gap:8px;">
            <span class="date-pill">${dateLabel}</span>
            ${delBtn}
          </div>
        </li>
      `;
    });
    html += `</ul>`;
    container.innerHTML = html;
  }
}

window.renderUpcomingWidget = function(events) {
  const list = document.getElementById('upcoming-list');
  if (!list) return;

  const schoolEvents = events
    .filter(e => e.type === 'verifica' || e.type === 'scuola')
    .sort((a, b) => new Date(a.start) - new Date(b.start))
    .slice(0, 4);

  list.innerHTML = '';
  if (schoolEvents.length === 0) {
    list.innerHTML = '<li class="muted-text">Nessuna verifica imminente</li>';
    return;
  }

  schoolEvents.forEach(ev => {
    const d = new Date(ev.start);
    const dayLabel = d.toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric' });
    const li = document.createElement('li');
    li.innerHTML = `
      <div><span class="dot ${ev.type}"></span> ${ev.title}</div>
      <span class="date-pill">${dayLabel}</span>
    `;
    list.appendChild(li);
  });
};

// 5. Filtro Energia ADHD & Panic Button
document.querySelectorAll('.energy-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.energy-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const level = btn.getAttribute('data-energy');
    renderTasks(level === 'low' ? 2 : null);
  });
});

document.getElementById('panic-btn').addEventListener('click', () => {
  alert('Modalità Gentile attiva: teniamo visibile solo 1 micro-task alla volta. Tutto il resto può aspettare domani.');
  renderTasks(1);
});

// ==========================================
// 6. BUDGET PLANNER COMPLETO (IndexedDB)
// ==========================================
let budgetLimit = 60;
let transactions = [];

const limitInput = document.getElementById('weekly-limit-input');

document.getElementById('save-limit-btn').addEventListener('click', async () => {
  const val = parseFloat(limitInput.value);
  if (val > 0) {
    budgetLimit = val;
    await BloomDB.set('bloom_budget_limit', budgetLimit);
    renderBudget();
  }
});

document.getElementById('budget-form').addEventListener('submit', async (e) => {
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
  limitInput.value = budgetLimit;
  const list = document.getElementById('budget-list');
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
      <div>
        <strong>${tx.desc}</strong>
        <span class="tag" style="margin-left: 8px;">${tx.cat}</span>
        <span class="muted-text" style="font-size: 0.78rem; margin-left: 6px;">${tx.date}</span>
      </div>
      <div style="display:flex; align-items:center; gap: 10px;">
        <strong style="color:${amountColor};">${sign} € ${tx.amount.toFixed(2)}</strong>
        <button class="delete-btn" onclick="deleteTransaction(${tx.id})" title="Elimina">✕</button>
      </div>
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
// 7. DIARIO CON QUADERNO A QUADRETTI, MOOD, CICLO & LUNA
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

  const niceDate = new Date(selectedJournalDate + 'T00:00:00').toLocaleDateString('it-IT', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).toUpperCase();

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

document.getElementById('jcal-prev').addEventListener('click', () => {
  journalMonthOffset--;
  renderJournalCalendar();
});

document.getElementById('jcal-next').addEventListener('click', () => {
  journalMonthOffset++;
  renderJournalCalendar();
});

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

  if (label) {
    label.textContent = target.toLocaleDateString('it-IT', { month: 'long', year: 'numeric' });
  }

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const startOffset = firstDay === 0 ? 6 : firstDay - 1;

  const headers = ['L', 'M', 'M', 'G', 'V', 'S', 'D'];
  let html = headers.map(h => `<div class="mini-cal-head">${h}</div>`).join('');

  for (let i = 0; i < startOffset; i++) {
    html += `<div></div>`;
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const isSelected = iso === selectedJournalDate;
    const hasEntry = journalEntries.some(entry => (entry.dayIso || '').startsWith(iso));
    html += `<div class="jcal-day ${isSelected ? 'selected' : ''} ${hasEntry ? 'has-entry' : ''}" onclick="selectJournalDay('${iso}')">${d}</div>`;
  }

  grid.innerHTML = html;
}

document.getElementById('save-journal-btn').addEventListener('click', async () => {
  const text = document.getElementById('journal-entry').value.trim();
  if (!text) return;

  const timeNow = new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
  const moonPhase = getMoonPhaseForDate(selectedJournalDate);
  const cyclePhase = getCyclePhaseForDate(selectedJournalDate);

  journalEntries.unshift({
    id: Date.now(),
    dayIso: selectedJournalDate,
    mood: selectedMood,
    cyclePhase,
    moonPhase,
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
    const labelText = selectedJournalDate === todayIso
      ? 'Oggi'
      : new Date(selectedJournalDate + 'T00:00:00').toLocaleDateString('it-IT', {
          weekday: 'long',
          day: 'numeric',
          month: 'long'
        });
    dayLabelEl.textContent = `${labelText} • ${moonToday}`;
  }

  const dayEntries = journalEntries.filter(entry => {
    if (entry.dayIso) return entry.dayIso === selectedJournalDate;
    return selectedJournalDate === todayIso;
  });

  if (countBadge) {
    countBadge.textContent = dayEntries.length === 1 ? '1 pagina' : `${dayEntries.length} pagine`;
  }

  container.innerHTML = '';
  if (dayEntries.length === 0) {
    container.innerHTML = '<p class="muted-text">Nessuna pagina scritta in questo giorno. Clicca "+ Scrivi sul quaderno" per iniziare!</p>';
    return;
  }

  dayEntries.forEach(entry => {
    const cycleLabel = entry.cyclePhase || getCyclePhaseForDate(entry.dayIso || selectedJournalDate);
    const moonLabel = entry.moonPhase || getMoonPhaseForDate(entry.dayIso || selectedJournalDate);

    const div = document.createElement('div');
    div.className = 'journal-card';
    div.innerHTML = `
      <div class="journal-card-top">
        <span>Ore ${entry.time || ''}</span>
        <button class="delete-btn" onclick="deleteJournal(${entry.id})">✕</button>
      </div>
      <div class="journal-meta-badges">
        <span class="j-pill">Mood: <strong>${entry.mood}</strong></span>
        <span class="j-pill cycle">${cycleLabel}</span>
        <span class="j-pill moon">${moonLabel}</span>
      </div>
      <p style="font-size: 0.92rem; line-height: 1.55; white-space: pre-wrap;">${entry.text}</p>
    `;
    container.appendChild(div);
  });
}

const cycleForm = document.getElementById('cycle-form');
if (cycleForm) {
  cycleForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const startDate = document.getElementById('last-period-date').value;
    const length = parseInt(document.getElementById('cycle-length').value, 10) || 28;
    if (!startDate) return;

    cycleData = { startDate, length };
    await BloomDB.set('bloom_cycle', cycleData);
    renderCycle();
    renderJournal();
  });
}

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
// 8. PWA & DISATTIVAZIONE REALE PROMEMORIA
// ==========================================
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(err => console.error('SW error:', err));
  });
}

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
  if (!('Notification' in window)) {
    alert('Questo browser non supporta le notifiche.');
    return;
  }

  // Se già attivi -> spegne subito tutto e chiude eventuali notifiche attive
  if (remindersEnabled) {
    remindersEnabled = false;
    await BloomDB.set('bloom_reminders_enabled', false);
    if (reminderIntervalId) {
      clearInterval(reminderIntervalId);
      reminderIntervalId = null;
    }
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) {
        const activeNotifs = await reg.getNotifications();
        activeNotifs.forEach(n => n.close());
      }
    }
    updateNotifyButtonUI();
    return;
  }

  const permission = Notification.permission === 'granted'
    ? 'granted'
    : await Notification.requestPermission();

  if (permission === 'granted') {
    remindersEnabled = true;
    await BloomDB.set('bloom_reminders_enabled', true);
    updateNotifyButtonUI();
    sendBloomNotification('Promemoria attivi', 'Ti avviserò sulle task aperte e sugli eventi imminenti.');
    startReminderLoop();
  } else {
    alert('Permesso negato. Abilita le notifiche dalle impostazioni del browser se vuoi ricevere i promemoria.');
  }
};

function sendBloomNotification(title, body) {
  if (!remindersEnabled || Notification.permission !== 'granted') return;
  new Notification(title, {
    body: body,
    icon: 'assets/img/oggi.jpg'
  });
}

let notifiedEvents = new Set();

function startReminderLoop() {
  if (reminderIntervalId) clearInterval(reminderIntervalId);
  reminderIntervalId = setInterval(() => {
    if (!remindersEnabled) return;
    const now = new Date();

    getAllCombinedEvents().forEach(ev => {
      if (!ev.start.includes('T')) return;
      const start = new Date(ev.start);
      const diffMin = Math.round((start - now) / 60000);

      if (diffMin > 0 && diffMin <= 15 && !notifiedEvents.has(ev.title + ev.start)) {
        notifiedEvents.add(ev.title + ev.start);
        sendBloomNotification(`Tra ${diffMin} min: ${ev.title}`, 'Preparati con calma, ci sei quasi.');
      }
    });

    const openTasks = tasks.filter(t => !t.done);
    if (openTasks.length > 0 && now.getMinutes() % 45 === 0 && now.getSeconds() < 30) {
      sendBloomNotification('Check-in gentile', `Hai ancora "${openTasks[0].text}" da completare. Puoi farcela in 5 minuti!`);
    }
  }, 30000);
}

// ==========================================
// 9. AVVIO E RIPRISTINO DA INDEXEDDB
// ==========================================
function initBloomApp() {
  resetAppStateToEmpty();
  renderHomeMiniCalendar();
}

initBloomApp();