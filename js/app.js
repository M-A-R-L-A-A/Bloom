// 1. Data odierna automatica
const dateEl = document.getElementById('current-date');
const oggi = new Date().toLocaleDateString('it-IT', {
  weekday: 'long',
  day: 'numeric',
  month: 'long'
});
dateEl.textContent = oggi.toUpperCase();

// 2. Navigazione tra schede + Menu a tendina Mobile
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

// 3. Gestione Task (Locale + Google Tasks)
let tasks = JSON.parse(localStorage.getItem('bloom_tasks')) || [
  { id: '1', text: 'Ripassare appunti per verifica', category: 'verifica', done: false },
  { id: '2', text: 'Bere un bicchiere d’acqua', category: 'personale', done: false }
];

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

function saveAndRender(limit = null) {
  localStorage.setItem('bloom_tasks', JSON.stringify(tasks));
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
  saveAndRender();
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
  saveAndRender();
};

// ==========================================
// 4. CALENDARI POTENZIATI (Eventi + Viste 7g, 5g, Mensile, Lista Verifiche)
// ==========================================
let localEvents = JSON.parse(localStorage.getItem('bloom_events')) || [
  { id: 'e1', title: 'Lezioni', start: getThisWeekDate(0) + 'T08:00:00', type: 'scuola', isLocal: true },
  { id: 'e2', title: 'Verifica Sistemi e Reti', start: getThisWeekDate(3), type: 'verifica', isLocal: true },
  { id: 'e3', title: 'Consegna progetto GPOI', start: getThisWeekDate(4), type: 'scuola', isLocal: true }
];
let googleEvents = [];
let currentCalFilter = 'all';
let currentCalView = 'week7';

function getThisWeekDate(offsetFromMonday) {
  const now = new Date();
  const day = now.getDay() === 0 ? 7 : now.getDay();
  const monday = new Date(now);
  monday.setDate(now.getDate() - day + 1 + offsetFromMonday);
  return monday.toISOString().split('T')[0];
}

function getAllCombinedEvents() {
  return [...localEvents, ...googleEvents];
}

window.mergeGoogleEvents = function(gEvents) {
  googleEvents = gEvents;
  renderCalendarSection();
  renderUpcomingWidget(getAllCombinedEvents());
};

// Form aggiungi evento
const addEventForm = document.getElementById('add-event-form');
document.getElementById('ev-date').value = new Date().toISOString().split('T')[0];

addEventForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = document.getElementById('ev-title').value.trim();
  const dateStr = document.getElementById('ev-date').value;
  const timeStr = document.getElementById('ev-time').value;
  const type = document.getElementById('ev-type').value;

  if (!title || !dateStr) return;

  const startVal = timeStr ? `${dateStr}T${timeStr}:00` : dateStr;

  localEvents.push({
    id: 'loc_' + Date.now(),
    title,
    start: startVal,
    type,
    isLocal: true
  });
  localStorage.setItem('bloom_events', JSON.stringify(localEvents));

  if (typeof createGoogleCalendarEvent === 'function') {
    await createGoogleCalendarEvent(title, dateStr, timeStr, type);
  }

  document.getElementById('ev-title').value = '';
  renderCalendarSection();
  renderUpcomingWidget(getAllCombinedEvents());
});

window.deleteLocalEvent = function(id) {
  localEvents = localEvents.filter(e => e.id !== id);
  localStorage.setItem('bloom_events', JSON.stringify(localEvents));
  renderCalendarSection();
  renderUpcomingWidget(getAllCombinedEvents());
};

// Filtri calendario con switch automatico vista suggerita
document.querySelectorAll('.filter-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    currentCalFilter = chip.getAttribute('data-cal');

    // Vista predefinita intelligente in base al calendario scelto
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

function renderCalendarSection() {
  const container = document.getElementById('calendar-view-container');
  if (!container) return;

  const filtered = getAllCombinedEvents().filter(ev => {
    if (currentCalFilter === 'all') return true;
    return ev.type === currentCalFilter;
  });

  if (currentCalView === 'week7' || currentCalView === 'week5') {
    const daysCount = currentCalView === 'week5' ? 5 : 7;
    const dayNames = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'].slice(0, daysCount);

    let gridHtml = `<div class="weekly-planner-layout"><div class="days-grid ${daysCount === 5 ? 'five-days' : ''}">`;

    dayNames.forEach((dayName, idx) => {
      const dayEvents = filtered.filter(ev => {
        const d = new Date(ev.start);
        const dIdx = d.getDay() === 0 ? 6 : d.getDay() - 1;
        return dIdx === idx;
      });

      const eventsHtml = dayEvents.map(ev => {
        const d = new Date(ev.start);
        const timeStr = ev.start.includes('T')
          ? d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }) + ' '
          : '';
        const delBtn = ev.isLocal
          ? `<button class="delete-btn" onclick="deleteLocalEvent('${ev.id}')" title="Rimuovi">✕</button>`
          : '';
        return `<div class="cal-event ${ev.type}"><span>${timeStr}${ev.title}</span>${delBtn}</div>`;
      }).join('');

      gridHtml += `
        <div class="day-box">
          <div class="day-header">${dayName}</div>
          <div class="day-content planner-grid-bg">${eventsHtml}</div>
        </div>
      `;
    });

    const savedNotes = localStorage.getItem('bloom_weekly_notes') || '';
    gridHtml += `</div>
      <div class="planner-side-notes">
        <div class="day-box">
          <div class="day-header">NOTES</div>
          <textarea id="weekly-notes-area" class="notes-area planner-grid-bg" placeholder="Appunti veloci della settimana...">${savedNotes}</textarea>
        </div>
      </div>
    </div>`;

    container.innerHTML = gridHtml;

    const notesEl = document.getElementById('weekly-notes-area');
    if (notesEl) {
      notesEl.addEventListener('input', () => {
        localStorage.setItem('bloom_weekly_notes', notesEl.value);
      });
    }
  } else if (currentCalView === 'month') {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();
    const startOffset = firstDay === 0 ? 6 : firstDay - 1;

    const weekLabels = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'];
    let html = `<div class="month-grid">`;
    weekLabels.forEach(w => { html += `<div class="month-weekday">${w}</div>`; });

    for (let i = 0; i < startOffset; i++) {
      html += `<div class="month-cell" style="opacity:0.35;"></div>`;
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const isToday = day === now.getDate();
      const dayEvs = filtered.filter(ev => ev.start.startsWith(dateStr));

      const evBadges = dayEvs.map(ev => `<div class="cal-event ${ev.type}" style="padding:2px 5px; font-size:0.7rem;">${ev.title}</div>`).join('');
      html += `
        <div class="month-cell ${isToday ? 'today' : ''}">
          <span class="month-day-num">${day}</span>
          ${evBadges}
        </div>
      `;
    }
    html += `</div>`;
    container.innerHTML = html;
  } else if (currentCalView === 'exams') {
    const sorted = [...filtered].sort((a, b) => new Date(a.start) - new Date(b.start));
    if (sorted.length === 0) {
      container.innerHTML = `<p class="muted-text">Nessuna verifica o scadenza in lista.</p>`;
      return;
    }

    let html = `<ul class="task-list">`;
    sorted.forEach(ev => {
      const d = new Date(ev.start);
      const dateLabel = d.toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' });
      const delBtn = ev.isLocal ? `<button class="delete-btn" onclick="deleteLocalEvent('${ev.id}')">✕</button>` : '';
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
// 6. BUDGET PLANNER COMPLETO
// ==========================================
let budgetLimit = parseFloat(localStorage.getItem('bloom_budget_limit')) || 60;
let transactions = JSON.parse(localStorage.getItem('bloom_transactions')) || [];

const limitInput = document.getElementById('weekly-limit-input');
limitInput.value = budgetLimit;

document.getElementById('save-limit-btn').addEventListener('click', () => {
  const val = parseFloat(limitInput.value);
  if (val > 0) {
    budgetLimit = val;
    localStorage.setItem('bloom_budget_limit', budgetLimit);
    renderBudget();
  }
});

document.getElementById('budget-form').addEventListener('submit', (e) => {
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

  localStorage.setItem('bloom_transactions', JSON.stringify(transactions));
  document.getElementById('tx-desc').value = '';
  document.getElementById('tx-amount').value = '';
  renderBudget();
});

window.deleteTransaction = function(id) {
  transactions = transactions.filter(t => t.id !== id);
  localStorage.setItem('bloom_transactions', JSON.stringify(transactions));
  renderBudget();
};

function renderBudget() {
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
// 7. DIARIO & PREVISIONE CICLO
// ==========================================
let selectedMood = 'Serena';
document.querySelectorAll('.mood-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    selectedMood = btn.getAttribute('data-mood');
  });
});

let journalEntries = JSON.parse(localStorage.getItem('bloom_journal')) || [];

document.getElementById('save-journal-btn').addEventListener('click', () => {
  const text = document.getElementById('journal-entry').value.trim();
  if (!text) return;

  journalEntries.unshift({
    id: Date.now(),
    mood: selectedMood,
    text,
    date: new Date().toLocaleDateString('it-IT', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    })
  });

  localStorage.setItem('bloom_journal', JSON.stringify(journalEntries));
  document.getElementById('journal-entry').value = '';
  renderJournal();
});

window.deleteJournal = function(id) {
  journalEntries = journalEntries.filter(j => j.id !== id);
  localStorage.setItem('bloom_journal', JSON.stringify(journalEntries));
  renderJournal();
};

function renderJournal() {
  const container = document.getElementById('journal-history');
  container.innerHTML = '';

  if (journalEntries.length === 0) {
    container.innerHTML = '<p class="muted-text">Nessuna pagina salvata ancora.</p>';
    return;
  }

  journalEntries.forEach(entry => {
    const div = document.createElement('div');
    div.className = 'journal-card';
    div.innerHTML = `
      <div class="journal-card-top">
        <span>${entry.date} • Umore: <strong>${entry.mood}</strong></span>
        <button class="delete-btn" onclick="deleteJournal(${entry.id})">✕</button>
      </div>
      <p style="font-size: 0.9rem; line-height: 1.5; white-space: pre-wrap;">${entry.text}</p>
    `;
    container.appendChild(div);
  });
}

const cycleForm = document.getElementById('cycle-form');
let cycleData = JSON.parse(localStorage.getItem('bloom_cycle')) || null;

cycleForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const startDate = document.getElementById('last-period-date').value;
  const length = parseInt(document.getElementById('cycle-length').value, 10) || 28;
  if (!startDate) return;

  cycleData = { startDate, length };
  localStorage.setItem('bloom_cycle', JSON.stringify(cycleData));
  renderCycle();
});

function renderCycle() {
  if (!cycleData) return;

  document.getElementById('last-period-date').value = cycleData.startDate;
  document.getElementById('cycle-length').value = cycleData.length;

  const start = new Date(cycleData.startDate + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const diffDays = Math.floor((today - start) / (1000 * 60 * 60 * 24));
  const currentDay = ((diffDays % cycleData.length) + cycleData.length) % cycleData.length + 1;
  const daysLeft = cycleData.length - currentDay;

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

  const progressPct = Math.min(100, Math.round((currentDay / cycleData.length) * 100));

  document.getElementById('detail-phase-name').textContent = phase;
  document.getElementById('detail-day-count').textContent = `Giorno ${currentDay}`;
  document.getElementById('detail-next-date').innerHTML = `Prossimo arrivo stimato: <strong>${nextDateStr}</strong> (tra ${daysLeft} giorni)`;
  document.getElementById('detail-adhd-tip').textContent = tip;

  document.getElementById('home-cycle-badge').textContent = phase;
  document.getElementById('home-cycle-prediction').innerHTML = `Giorno <strong>${currentDay}</strong> • Prossimo ciclo tra <strong>${daysLeft} giorni</strong>.`;
  document.getElementById('home-cycle-bar').style.width = `${progressPct}%`;
}

// ==========================================
// 8. PWA & PROMEMORIA ANTI-ADHD
// ==========================================
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(err => console.error('SW error:', err));
  });
}

window.requestNotificationPermission = async function() {
  if (!('Notification' in window)) {
    alert('Questo browser non supporta le notifiche desktop/mobile.');
    return;
  }

  const permission = await Notification.requestPermission();
  const btn = document.getElementById('notify-btn');

  if (permission === 'granted') {
    if (btn) {
      btn.textContent = 'Promemoria Attivi ✓';
      btn.style.borderColor = '#8fa399';
      btn.style.color = '#8fa399';
    }
    sendBloomNotification('Promemoria attivi', 'Ti avviserò sulle task aperte e sugli eventi imminenti.');
    startReminderLoop();
  } else {
    alert('Permesso negato. Abilita le notifiche dalle impostazioni del browser se vuoi ricevere i promemoria.');
  }
};

function sendBloomNotification(title, body) {
  if (Notification.permission === 'granted') {
    new Notification(title, {
      body: body,
      icon: 'assets/img/oggi.jpg'
    });
  }
}

let notifiedEvents = new Set();

function startReminderLoop() {
  setInterval(() => {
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

if ('Notification' in window && Notification.permission === 'granted') {
  const btn = document.getElementById('notify-btn');
  if (btn) {
    btn.textContent = 'Promemoria Attivi ✓';
    btn.style.borderColor = '#8fa399';
    btn.style.color = '#8fa399';
  }
  startReminderLoop();
}

// Inizializza tutto
renderTasks();
renderCalendarSection();
renderUpcomingWidget(getAllCombinedEvents());
renderBudget();
renderJournal();
renderCycle();