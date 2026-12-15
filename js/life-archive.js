// ==========================================
// 1. GESTIONE TASK & ENERGIA GIORNALIERA
// ==========================================
window.tasks = window.tasks || [];
const taskList = document.getElementById('task-list');
const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const taskCategory = document.getElementById('task-category');

window.renderTasks = function(limit = null) {
  if (!taskList) return;
  taskList.innerHTML = '';
  const visibleTasks = limit ? (window.tasks || []).filter(t => !t.done).slice(0, limit) : (window.tasks || []);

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
};

async function saveAndRender(limit = null) {
  await BloomDB.set('bloom_tasks', window.tasks);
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

    window.tasks.unshift({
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
  window.tasks = (window.tasks || []).map(t => {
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
// 2. WIDGET PROSSIME SCADENZE (HOME)
// ==========================================
window.renderUpcomingWidget = function(events) {
  const list = document.getElementById('upcoming-list');
  if (!list) return;
  const schoolEvents = (events || [])
    .filter(e => {
      if (e.type === 'verifica' || e.type === 'scuola') return true;
      const t = (e.title || '').toLowerCase();
      return t.includes('verifica') || t.includes('interrogazione') || t.includes('compito') || t.includes('esame') || t.includes('test');
    })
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
    li.innerHTML = `<div><span class="dot ${ev.type || 'scuola'}"></span> ${ev.title}</div><span class="date-pill">${dayLabel}</span>`;
    list.appendChild(li);
  });
};

// ==========================================
// 3. BUDGET PLANNER
// ==========================================
window.budgetLimit = window.budgetLimit || 60;
window.transactions = window.transactions || [];
const limitInput = document.getElementById('weekly-limit-input');

document.getElementById('save-limit-btn')?.addEventListener('click', async () => {
  const val = parseFloat(limitInput.value);
  if (val > 0) {
    window.budgetLimit = val;
    await BloomDB.set('bloom_budget_limit', window.budgetLimit);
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

  window.transactions.unshift({
    id: Date.now(),
    type,
    desc,
    cat,
    amount,
    date: new Date().toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit' })
  });

  await BloomDB.set('bloom_transactions', window.transactions);
  document.getElementById('tx-desc').value = '';
  document.getElementById('tx-amount').value = '';
  renderBudget();
});

window.deleteTransaction = async function(id) {
  window.transactions = (window.transactions || []).filter(t => t.id !== id);
  await BloomDB.set('bloom_transactions', window.transactions);
  renderBudget();
};

window.renderBudget = function() {
  if (!limitInput) return;
  limitInput.value = window.budgetLimit;
  const list = document.getElementById('budget-list');
  if (!list) return;
  list.innerHTML = '';

  let totalSpent = 0;
  let totalIncome = 0;

  (window.transactions || []).forEach(tx => {
    if (tx.type === 'expense') totalSpent += tx.amount;
    else totalIncome += tx.amount;

    const li = document.createElement('li');
    li.className = 'task-item';
    const sign = tx.type === 'expense' ? '-' : '+';
    const amountColor = tx.type === 'expense' ? '#e06d7d' : '#8fa699';
    li.innerHTML = `
      <div><strong>${tx.desc}</strong><span class="tag" style="margin-left:8px;">${tx.cat}</span><span class="muted-text" style="font-size:0.78rem; margin-left:6px;">${tx.date}</span></div>
      <div style="display:flex; align-items:center; gap:10px;"><strong style="color:${amountColor};">${sign} € ${tx.amount.toFixed(2)}</strong><button class="delete-btn" onclick="deleteTransaction(${tx.id})">✕</button></div>
    `;
    list.appendChild(li);
  });

  const baseLimit = window.budgetLimit || 60;
  const remaining = baseLimit + totalIncome - totalSpent;
  const percent = Math.min(100, Math.round((totalSpent / (baseLimit + totalIncome)) * 100));

  document.getElementById('budget-total-spent').textContent = `€ ${totalSpent.toFixed(2)}`;
  document.getElementById('budget-total-left').textContent = `€ ${remaining.toFixed(2)}`;
  document.getElementById('budget-total-income').textContent = `€ ${totalIncome.toFixed(2)}`;
  document.getElementById('home-budget-spent').textContent = `€ ${totalSpent.toFixed(2)} spesi`;
  document.getElementById('home-budget-limit').textContent = `su € ${(baseLimit + totalIncome).toFixed(2)}`;
  document.getElementById('home-budget-bar').style.width = `${percent}%`;
};

// ==========================================
// 4. DIARIO, FASI LUNARI, CICLO & ESPORTAZIONE PDF
// ==========================================
window.cycleData = window.cycleData || null;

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
  if (!window.cycleData || !window.cycleData.startDate) return 'Ciclo non impostato';
  const start = new Date(window.cycleData.startDate + 'T00:00:00');
  const target = new Date(dateStr + 'T00:00:00');
  const diffDays = Math.floor((target - start) / (1000 * 60 * 60 * 24));
  const len = parseInt(window.cycleData.length, 10) || 28;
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

window.journalEntries = window.journalEntries || [];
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

window.renderJournalCalendar = function() {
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
    const hasEntry = (window.journalEntries || []).some(entry => (entry.dayIso || '').startsWith(iso));
    html += `<div class="jcal-day ${isSelected ? 'selected' : ''} ${hasEntry ? 'has-entry' : ''}" onclick="selectJournalDay('${iso}')">${d}</div>`;
  }
  grid.innerHTML = html;
};

document.getElementById('save-journal-btn')?.addEventListener('click', async () => {
  const text = document.getElementById('journal-entry').value.trim();
  if (!text) return;
  const timeNow = new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
  window.journalEntries.unshift({
    id: Date.now(),
    dayIso: selectedJournalDate,
    mood: selectedMood,
    cyclePhase: getCyclePhaseForDate(selectedJournalDate),
    moonPhase: getMoonPhaseForDate(selectedJournalDate),
    text,
    time: timeNow
  });
  await BloomDB.set('bloom_journal', window.journalEntries);
  closeNotebookModal();
  renderJournalCalendar();
  renderJournal();
});

window.deleteJournal = async function(id) {
  window.journalEntries = (window.journalEntries || []).filter(j => j.id !== id);
  await BloomDB.set('bloom_journal', window.journalEntries);
  renderJournalCalendar();
  renderJournal();
};

window.renderJournal = function() {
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

  const dayEntries = (window.journalEntries || []).filter(entry => entry.dayIso ? entry.dayIso === selectedJournalDate : selectedJournalDate === todayIso);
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
};

window.exportJournalPDF = function() {
  const win = window.open('', '_blank');
  if (!win) return;
  const list = window.journalEntries || [];
  const entriesHtml = list.length === 0
    ? '<p>Nessuna pagina salvata nel diario.</p>'
    : list.map(e => `
      <div style="border-bottom:1px solid #cbb6bc; padding:18px 0; page-break-inside:avoid;">
        <div style="font-size:12px; letter-spacing:1.2px; color:#5b2535; text-transform:uppercase;">
          ${e.dayIso} • Ore ${e.time || ''} • ${e.moonPhase || ''} • ${e.cyclePhase || ''} • Mood: ${e.mood}
        </div>
        <p style="font-family:Georgia, serif; font-size:16px; line-height:1.7; margin-top:8px; white-space:pre-wrap;">${e.text}</p>
      </div>
    `).join('');

  win.document.write(`
    <html><head><title>Bloom — Archivio Diario</title></head>
    <body style="font-family:Georgia, serif; max-width:740px; margin:40px auto; color:#352027; background:#faf3f4; padding:24px;">
      <div style="border-bottom:2px solid #5b2535; padding-bottom:12px; margin-bottom:24px;">
        <div style="font-size:11px; letter-spacing:2px; color:#5b2535;">BLOOM • BOTANICAL ARCHIVE</div>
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
  window.cycleData = { startDate, length };
  await BloomDB.set('bloom_cycle', window.cycleData);
  renderCycle();
  renderJournal();
});

window.renderCycle = function() {
  if (!window.cycleData || !window.cycleData.startDate) return;
  const dateInput = document.getElementById('last-period-date');
  const lenInput = document.getElementById('cycle-length');
  if (dateInput) dateInput.value = window.cycleData.startDate;
  if (lenInput) lenInput.value = window.cycleData.length;

  const start = new Date(window.cycleData.startDate + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const len = parseInt(window.cycleData.length, 10) || 28;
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
};

// ==========================================
// 5. LIBRERIA, WATCHLIST & MEDIA TRACKER
// ==========================================
window.mediaItems = window.mediaItems || [];
let currentMediaFilter = 'all';

window.setMediaFilter = function(btn, filter) {
  currentMediaFilter = filter;
  document.querySelectorAll('.filter-chip[data-media]').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderMediaList();
};

document.getElementById('media-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const type = document.getElementById('media-type').value;
  const title = document.getElementById('media-title').value.trim();
  const status = document.getElementById('media-status').value;
  const rating = document.getElementById('media-rating').value;
  const quote = document.getElementById('media-quote').value.trim();
  if (!title) return;

  window.mediaItems.unshift({ id: Date.now(), type, title, status, rating, quote });
  document.getElementById('media-title').value = '';
  document.getElementById('media-quote').value = '';

  if (typeof saveCloudBackupToDrive === 'function') await saveCloudBackupToDrive();
  renderMediaList();
});

window.deleteMediaItem = async function(id) {
  window.mediaItems = (window.mediaItems || []).filter(m => m.id !== id);
  if (typeof saveCloudBackupToDrive === 'function') await saveCloudBackupToDrive();
  renderMediaList();
};

window.renderMediaList = function() {
  const grid = document.getElementById('media-list-grid');
  if (!grid) return;

  const filtered = (window.mediaItems || []).filter(m => currentMediaFilter === 'all' ? true : m.type === currentMediaFilter);
  if (filtered.length === 0) {
    grid.innerHTML = '<p class="muted-text">Nessun titolo salvato in questa categoria.</p>';
    return;
  }

  grid.innerHTML = filtered.map(m => `
    <div class="tarot-item-card">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <span class="tag">${m.type} • ${m.status}</span>
        <button class="delete-btn" onclick="deleteMediaItem(${m.id})">✕</button>
      </div>
      <strong style="font-family:'Playfair Display', serif; font-size:1.1rem; color:var(--rose-blush);">${m.title}</strong>
      <div style="font-size:0.85rem; color:var(--gold-soft);">${m.rating}</div>
      ${m.quote ? `<p style="font-family:'Cormorant Garamond', serif; font-style:italic; font-size:1rem; color:var(--text-muted); border-top:1px solid var(--border-soft); padding-top:0.45rem;">“${m.quote}”</p>` : ''}
    </div>
  `).join('');
};

renderTasks();
renderBudget();
renderJournalCalendar();
renderJournal();
renderCycle();
renderMediaList();