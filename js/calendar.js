// ==========================================
// 1. FESTIVITÀ ITALIANE & EVENTI CALENDARIO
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

window.localEvents = window.localEvents || [];
window.googleEvents = window.googleEvents || [];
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
  return [...(window.localEvents || []), ...(window.googleEvents || [])].map(ev => ({
    ...ev,
    type: isExamOrHomeworkEvent(ev) ? 'verifica' : (ev.type || 'personale')
  }));
}

window.mergeGoogleEvents = async function(gEvents) {
  window.googleEvents = gEvents;
  renderCalendarSection();
  if (typeof renderUpcomingWidget === 'function') {
    renderUpcomingWidget(getAllCombinedEvents());
  }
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

  window.localEvents.push(newEv);
  await BloomDB.set('bloom_events', window.localEvents);

  renderCalendarSection();
  if (typeof renderUpcomingWidget === 'function') {
    renderUpcomingWidget(getAllCombinedEvents());
  }

  if (typeof createGoogleCalendarEvent === 'function') {
    const synced = await createGoogleCalendarEvent(title, dateStr, startTimeStr, normalizedType, endTimeStr);
    if (synced && typeof syncGoogleCalendars === 'function') {
      window.localEvents = window.localEvents.filter(ev => ev.id !== newEv.id);
      await BloomDB.set('bloom_events', window.localEvents);
      await syncGoogleCalendars();
    }
  }
}

const addEventForm = document.getElementById('add-event-form');
if (document.getElementById('ev-date')) {
  document.getElementById('ev-date').value = toLocalIsoDate(new Date());
}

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
  const targetGoogle = (window.googleEvents || []).find(e => String(e.id) === strId);
  const targetLocal = (window.localEvents || []).find(e => String(e.id) === strId);

  window.localEvents = (window.localEvents || []).filter(e => String(e.id) !== strId);
  window.googleEvents = (window.googleEvents || []).filter(e => String(e.id) !== strId);

  renderCalendarSection();
  if (typeof renderUpcomingWidget === 'function') {
    renderUpcomingWidget(getAllCombinedEvents());
  }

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

window.renderCalendarSection = function() {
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
};

// ==========================================
// 2. CALENDARIO CELTICO (WHEEL OF THE YEAR & LUNE PIENE)
// ==========================================
const CELTIC_SABBATS = [
  {
    mmdd: '02-01',
    name: 'Imbolc',
    subtitle: 'Festa della Luce Crescente & Brigid',
    meaning: 'Segna il risveglio silenzioso della terra sotto la neve. È il momento della purificazione, della scintilla creativa e del ritorno graduale della luce.',
    todo: [
      'Accendi una candela bianca o verde chiaro per benedire nuovi progetti',
      'Fai pulizia energetica della stanza e della scrivania con incenso al rosmarino o salvia',
      'Scrivi su un foglio i semi (obiettivi di studio o personali) che vuoi far germogliare in primavera'
    ],
    questions: [
      'Quale idea o progetto sta chiedendo di nascere dentro di me adesso?',
      'Di quale peso mentale ho bisogno di liberarmi per fare spazio al nuovo?',
      'Cosa nutre davvero la mia creatività in questo periodo?'
    ],
    meditation: 'Visualizza una piccola fiamma dorata al centro del petto che ad ogni inspiro si espande, sciogliendo stanchezza e torpore invernale (8–10 minuti).',
    spreadTitle: 'Stesura della Scintilla di Brigid (3 Carte)',
    spreadDesc: '1. Cosa si sta risvegliando in me • 2. Cosa va purificato o lasciato andare • 3. Come nutrire il mio nuovo inizio.',
    spreadCount: 3
  },
  {
    mmdd: '03-20',
    name: 'Ostara',
    subtitle: 'Equinozio di Primavera',
    meaning: 'Giorno e notte sono in perfetto equilibrio, ma da oggi la luce prevale sul buio. Simboleggia rinascita, fertilità delle idee, equilibrio e fioritura.',
    todo: [
      'Pianta un seme o prenditi cura di una pianta in camera',
      'Porta fiori freschi o colori pastello/verdi sul tuo spazio di lavoro',
      'Riorganizza il piano di studi primaverile con obiettivi realistici e bilanciati'
    ],
    questions: [
      'Dove ho bisogno di portare più equilibrio tra dovere e riposo?',
      'Quali abitudini stanno finalmente dando i primi germogli?',
      'Cosa voglio far fiorire entro l’estate?'
    ],
    meditation: 'Meditazione dell’Equilibrio: respira contando 4 secondi in entrata e 4 in uscita, immaginando radici profonde nella terra e rami protesi verso il sole.',
    spreadTitle: 'Stesura dell’Equilibrio di Ostara (3 Carte)',
    spreadDesc: '1. La mia luce (punti di forza attuali) • 2. La mia ombra (ciò che va armonizzato) • 3. Il frutto che sta per sbocciare.',
    spreadCount: 3
  },
  {
    mmdd: '05-01',
    name: 'Beltane',
    subtitle: 'Festa del Fuoco, Passione & Vitalità',
    meaning: 'Celebra il culmine della primavera, l’energia vitale al massimo, la gioia del corpo, la passione creativa e l’abbondanza.',
    todo: [
      'Intreccia nastri colorati (rosso, bianco, verde) o indossa un dettaglio che ti fa sentire sicura',
      'Dedica tempo a un’attività creativa o artistica senza giudicarti',
      'Prepara una tisana floreale (rosa, camomilla o ibisco)'
    ],
    questions: [
      'Cosa accende il mio entusiasmo e mi fa sentire pienamente viva?',
      'Dove sto trattenendo la mia energia per paura del giudizio?',
      'Come posso celebrare il mio corpo e i miei traguardi oggi?'
    ],
    meditation: 'Meditazione del Fuoco Vitale: porta l’attenzione al plesso solare, respira profondamente e visualizza un calore rosso-dorato che scioglie ogni blocco.',
    spreadTitle: 'Stesura della Fiamma di Beltane (5 Carte)',
    spreadDesc: 'Usa lo schema a 5 carte: 1. Il tuo desiderio centrale • 2. Energia che ti sostiene • 3. Ostacolo da bruciare • 4. Azione coraggiosa • 5. Fioritura.',
    spreadCount: 5
  },
  {
    mmdd: '06-21',
    name: 'Litha',
    subtitle: 'Solstizio d’Estate',
    meaning: 'Il giorno più lungo dell’anno: il Sole raggiunge la sua massima potenza. È il tempo del trionfo, della chiarezza totale e della gratitudine.',
    todo: [
      'Carica cristalli, tarocchi o Acqua di Sole alla luce diretta del mattino',
      'Fai una lista di tutto ciò che hai conquistato negli ultimi sei mesi',
      'Trascorri tempo all’aria aperta nella natura o al tramonto'
    ],
    questions: [
      'Qual è la mia più grande conquista di quest’anno finora?',
      'Su cosa voglio puntare tutta la mia luce e attenzione adesso?',
      'Cosa sono pronta a celebrare senza sminuirmi?'
    ],
    meditation: 'Meditazione Solare: immagina di assorbire luce calda dalla sommità del capo fino ai piedi, illuminando ogni dubbio con chiarezza.',
    spreadTitle: 'Stesura del Sole di Litha (3 Carte)',
    spreadDesc: '1. Il mio punto di massima forza • 2. Ciò che il Sole illumina con chiarezza • 3. Come mantenere viva questa energia.',
    spreadCount: 3
  },
  {
    mmdd: '08-01',
    name: 'Lughnasadh (Lammas)',
    subtitle: 'Primo Raccolto & Gratitudine',
    meaning: 'Inizia il primo raccolto: si raccolgono i frutti del lavoro svolto ma si riconosce che le giornate iniziano lentamente ad accorciarsi.',
    todo: [
      'Cucina qualcosa con cereali, avena, miele o frutta di stagione',
      'Fai un bilancio concreto dei tuoi progetti e conserva ciò che funziona',
      'Ringrazia chi ti ha aiutata o sostenuta nel tuo percorso'
    ],
    questions: [
      'Quali frutti sto raccogliendo dagli sforzi degli ultimi mesi?',
      'Quali abitudini hanno dato buon raccolto e quali invece erano sterili?',
      'Per cosa provo profonda gratitudine oggi?'
    ],
    meditation: 'Meditazione dell’Abbondanza: porta le mani al cuore e ripercorri mentalmente 3 momenti in cui hai superato una difficoltà.',
    spreadTitle: 'Stesura del Primo Raccolto (5 Carte)',
    spreadDesc: '1. Il frutto maturato • 2. La lezione appresa • 3. Ciò che va potato • 4. Risorse su cui contare • 5. Prossimo passo.',
    spreadCount: 5
  },
  {
    mmdd: '09-22',
    name: 'Mabon',
    subtitle: 'Equinozio d’Autunno',
    meaning: 'Secondo equilibrio dell’anno tra luce e ombra, prima dell’ingresso nella metà oscura. È il momento del bilancio, della calma e della preparazione interiore.',
    todo: [
      'Sistema la scrivania, gli appunti e l’archivio digitale per la nuova stagione',
      'Accendi una candela arancione, marrone o oro con incenso alla cannella/sandalo',
      'Scrivi una pagina di bilancio sul diario prima dell’autunno'
    ],
    questions: [
      'Cosa nella mia vita è in equilibrio e cosa pende troppo da un lato?',
      'Quali energie voglio conservare per l’inverno e quali lasciare andare?',
      'Come posso rendere la mia routine più accogliente e sostenibile?'
    ],
    meditation: 'Meditazione delle Foglie che Cadono: ad ogni espiro visualizza una preoccupazione che si stacca come una foglia d’autunno.',
    spreadTitle: 'Stesura della Bilancia di Mabon (3 Carte)',
    spreadDesc: '1. Ciò che ho raccolto • 2. Ciò che devo lasciare andare • 3. Come preparare la mia energia per l’autunno.',
    spreadCount: 3
  },
  {
    mmdd: '10-31',
    name: 'Samhain',
    subtitle: 'Capodanno Celtico & Velo Sottile',
    meaning: 'La notte in cui il velo tra i mondi è più sottile. Segna la fine dell’anno streghesco, il ricordo degli antenati, l’introspezione profonda e la divinazione.',
    todo: [
      'Fai una lettura dei tarocchi approfondita (Croce Celtica o Ferro di Cavallo)',
      'Accendi una candela bianca o nera in onore dei tuoi antenati o di chi non c’è più',
      'Scrivi su un foglio ciò che chiudi definitivamente con questo ciclo annuale'
    ],
    questions: [
      'Quale versione di me stessa sto lasciando andare in questa notte?',
      'Quale verità interiore ho evitato di guardare finora?',
      'Quale saggezza del passato voglio portare nel mio nuovo anno?'
    ],
    meditation: 'Meditazione del Silenzio Notturno: al buio con una sola candela, osserva la fiamma per 5 minuti e ascolta l’intuito senza giudicare.',
    spreadTitle: 'Stesura del Velo Sottile (7 Carte)',
    spreadDesc: 'Usa il Ferro di Cavallo a 7 carte per esplorare messaggi nascosti, intuizioni profonde e la direzione del nuovo anno.',
    spreadCount: 7
  },
  {
    mmdd: '12-21',
    name: 'Yule',
    subtitle: 'Solstizio d’Inverno & Rinascita del Sole',
    meaning: 'La notte più lunga dell’anno, dal cui buio più profondo rinasce la luce del Sole. È una festa di speranza silenziosa, calore domestico e rinascita.',
    todo: [
      'Accendi luci calde o candele rosse, oro e verdi per dare il benvenuto al ritorno della luce',
      'Prepara una tisana speziata (cannella, arancia, chiodi di garofano)',
      'Concediti riposo vero e sogna in grande per l’anno che sta per iniziare'
    ],
    questions: [
      'Cosa ho imparato attraversando i momenti più bui o faticosi di quest’anno?',
      'Quale nuova luce voglio accendere nella mia vita?',
      'Di quale tipo di cura e dolcezza ho bisogno adesso?'
    ],
    meditation: 'Meditazione della Stella d’Inverno: immagina un cielo notturno limpidissimo e una stella brillante che guida i tuoi passi nei mesi futuri.',
    spreadTitle: 'Stesura della Rinascita di Yule (3 Carte)',
    spreadDesc: '1. Il dono dell’oscurità (cosa ho imparato) • 2. La luce che rinasce • 3. Il mio faro per il nuovo ciclo.',
    spreadCount: 3
  }
];

const FULL_MOON_NAMES_BY_MONTH = [
  { name: 'Luna del Lupo', meaning: 'Luna di protezione, istinto, resilienza e ascolto della propria voce interiore nel cuore dell’inverno.', todo: 'Rafforza i tuoi confini energetici, carica acqua di luna e dedica tempo all’introspezione.', questions: 'Dove ho bisogno di proteggere di più le mie energie? Cosa mi dice il mio istinto?', meditation: 'Meditazione del Branco Interiore: visualizza un cerchio di luce protettiva intorno a te.', spreadDesc: '1. Il mio istinto • 2. Ciò da cui proteggermi • 3. La mia forza nascosta.' },
  { name: 'Luna della Neve', meaning: 'Luna di quiete, purificazione profonda e pazienza sotto la superficie.', todo: 'Purifica la stanza con incenso bianco, riposa e lascia sedimentare i piani prima di agire.', questions: 'Cosa sta maturando silenziosamente dentro di me anche se non lo vedo ancora?', meditation: 'Respira immaginando fiocchi di neve luminosi che calmano i pensieri frenetici.', spreadDesc: '1. Cosa si sta purificando • 2. Cosa richiede pazienza • 3. Chiara visione.' },
  { name: 'Luna del Verme (del Risveglio)', meaning: 'Segna il disgelo della terra e il ritorno del movimento, della fertilità creativa e della rinascita.', todo: 'Metti per iscritto i nuovi obiettivi primaverili e riattiva il corpo con una camminata.', questions: 'Quali vecchie abitudini si stanno sciogliendo per lasciare spazio al nuovo?', meditation: 'Visualizza la terra che si risveglia sotto i tuoi piedi e ti trasmette energia fresca.', spreadDesc: '1. Il risveglio • 2. Il primo passo pratico • 3. L’energia che mi sostiene.' },
  { name: 'Luna Rosa', meaning: 'Prende il nome dai primi fiori primaverili: parla di fioritura, apertura del cuore e rinnovamento.', todo: 'Usa acqua di rose, dedica cura a te stessa e celebra ciò che sta sbocciando.', questions: 'In quale ambito della mia vita sto finalmente fiorendo?', meditation: 'Meditazione sul chakra del cuore: espandi una luce rosa morbida ad ogni respiro.', spreadDesc: '1. Ciò che sboccia • 2. Come prendermene cura • 3. Armonia emotiva.' },
  { name: 'Luna dei Fiori', meaning: 'Abbondanza, creatività esplosiva, bellezza e manifestazione concreta delle idee.', todo: 'Crea qualcosa di artistico, indossa colori vivaci e ringrazia per l’abbondanza presente.', questions: 'Come posso esprimere al meglio i miei talenti senza trattenermi?', meditation: 'Visualizza un giardino in piena fioritura che rappresenta le tue potenzialità.', spreadDesc: '1. Il mio talento in fiore • 2. Opportunità in arrivo • 3. Come manifestarla.' },
  { name: 'Luna della Fragola', meaning: 'Dolcezza, pienezza emotiva, legami sinceri e gioia di raccogliere i primi frutti estivi.', todo: 'Condividi un momento speciale con chi ami e prepara un infuso ai frutti o fiori.', questions: 'Cosa porta dolcezza autentica nelle mie giornate?', meditation: 'Meditazione della Gratitudine: sorridi interiormente pensando a 3 persone o momenti felici.', spreadDesc: '1. Gioia presente • 2. Legami e cuore • 3. Consiglio per l’estate.' },
  { name: 'Luna del Cervo', meaning: 'Crescita, coraggio, determinazione e fierezza nel perseguire i propri traguardi.', todo: 'Definisci un obiettivo ambizioso e carica i tuoi strumenti divinatori alla luce lunare.', questions: 'Dove sono chiamata a mostrare più coraggio e sicurezza in me stessa?', meditation: 'Visualizzati ferma e maestosa in una radura illuminata dalla Luna Piena.', spreadDesc: '1. La mia forza • 2. La sfida da affrontare • 3. Il traguardo.' },
  { name: 'Luna dello Storione', meaning: 'Abbondanza, profondità, saggezza pratica e capacità di nuotare anche nelle acque più intense.', todo: 'Fai chiarezza sulle tue risorse (tempo, energie, budget) e lascia andare gli sprechi.', questions: 'Dove sto disperdendo energie preziose senza ricevere nulla in cambio?', meditation: 'Immagina di immergerti in un lago notturno calmo e trasparente.', spreadDesc: '1. Risorse da valorizzare • 2. Dispersioni da chiudere • 3. Abbondanza.' },
  { name: 'Luna del Raccolto', meaning: 'La Luna Piena più vicina all’Equinozio d’Autunno: illumina il raccolto dell’anno e porta chiarezza.', todo: 'Raccogli i risultati del tuo lavoro, ringrazia e organizza i prossimi mesi.', questions: 'Di quali risultati sono davvero fiera in questo momento?', meditation: 'Meditazione di ringraziamento sotto la luce argentata della Luna.', spreadDesc: '1. Il raccolto principale • 2. Ciò che va completato • 3. Prossimo ciclo.' },
  { name: 'Luna del Cacciatore', meaning: 'Focus affilato, preparazione, verità senza filtri e capacità di puntare dritto all’essenziale.', todo: 'Taglia le distrazioni, fai ordine nelle priorità e preparati alla stagione oscura.', questions: 'Qual è l’unico bersaglio su cui vale davvero la pena concentrarmi adesso?', meditation: 'Concentra lo sguardo su un punto fisso o sulla fiamma di una candela per 5 minuti.', spreadDesc: '1. Obiettivo essenziale • 2. Distrazione da eliminare • 3. Strategia.' },
  { name: 'Luna del Castoro', meaning: 'Protezione del nido, cura della casa, preparazione e solidità interiore prima dell’inverno.', todo: 'Rendi accogliente la tua camera, prepara tisane calde e consolida le tue abitudini.', questions: 'Di cosa ho bisogno per sentirmi al sicuro, protetta e centrata?', meditation: 'Visualizza una luce calda che avvolge la tua stanza come un rifugio sicuro.', spreadDesc: '1. Il mio rifugio • 2. Cosa consolidare • 3. Cura di sé.' },
  { name: 'Luna Fredda', meaning: 'L’ultima Luna Piena dell’anno: chiusura, saggezza silenziosa, perdono e rinascita interiore.', todo: 'Scrivi una lettera di chiusura dell’anno, purifica l’ambiente e prepara Acqua di Luna invernale.', questions: 'Cosa lascio definitivamente in questo anno prima che inizi il prossimo?', meditation: 'Meditazione del Rilascio: lascia andare ogni peso dell’anno trascorso.', spreadDesc: '1. Ciò che si chiude • 2. L’insegnamento dell’anno • 3. Il seme per il futuro.' }
];

function getFullMoonDaysInMonth(year, month) {
  const knownNewMoon = Date.UTC(2000, 0, 6, 18, 14, 0);
  const synodicMonth = 29.53058867 * 24 * 60 * 60 * 1000;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const fullMoonDays = [];

  for (let d = 1; d <= daysInMonth; d++) {
    const t = Date.UTC(year, month, d, 12, 0, 0);
    const ratio = (((t - knownNewMoon) % synodicMonth) + synodicMonth) % synodicMonth / synodicMonth;
    if (Math.abs(ratio - 0.5) < 0.017) fullMoonDays.push(d);
  }
  return fullMoonDays;
}

let activeCelticItemsCache = {};

window.renderCelticCalendar = function(container, periodLabel, offsetMonths) {
  const now = new Date();
  const targetDate = new Date(now.getFullYear(), now.getMonth() + offsetMonths, 1);
  const year = targetDate.getFullYear();
  const month = targetDate.getMonth();

  if (periodLabel) {
    periodLabel.textContent = `Calendario Celtico • ${targetDate.toLocaleDateString('it-IT', { month: 'long', year: 'numeric' })}`;
  }

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const startOffset = firstDay === 0 ? 6 : firstDay - 1;
  const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const fullMoonDays = getFullMoonDaysInMonth(year, month);

  activeCelticItemsCache = {};

  const weekLabels = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'];
  let html = `
    <p class="muted-text" style="margin-bottom:0.85rem;">Clicca su un <strong>Sabbat (Wheel of the Year)</strong> o su una <strong>Luna Piena</strong> per aprire rituali, domande di journaling, meditazione e stesura consigliata.</p>
    <div class="month-grid">
  `;
  weekLabels.forEach(w => { html += `<div class="month-weekday">${w}</div>`; });
  for (let i = 0; i < startOffset; i++) html += `<div class="month-cell" style="opacity:0.35; cursor:default;"></div>`;

  for (let day = 1; day <= daysInMonth; day++) {
    const mmdd = `${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const dateStr = `${year}-${mmdd}`;
    const isToday = dateStr === todayIso;

    const sabbat = CELTIC_SABBATS.find(s => s.mmdd === mmdd);
    const isFullMoon = fullMoonDays.includes(day);
    const moonInfo = FULL_MOON_NAMES_BY_MONTH[month];

    let badgesHtml = '';
    if (sabbat) {
      const key = `sabbat_${dateStr}`;
      activeCelticItemsCache[key] = { kind: 'sabbat', dateStr, data: sabbat };
      badgesHtml += `<div class="holiday-pill" style="cursor:pointer; font-weight:600;" onclick="event.stopPropagation(); openCelticDetailModal('${key}')">🔥 ${sabbat.name}</div>`;
    }
    if (isFullMoon) {
      const key = `moon_${dateStr}`;
      activeCelticItemsCache[key] = { kind: 'moon', dateStr, data: moonInfo };
      badgesHtml += `<div class="cal-event personale" style="cursor:pointer; border-left-color:var(--sage-muted);" onclick="event.stopPropagation(); openCelticDetailModal('${key}')">🌕 ${moonInfo.name}</div>`;
    }

    const clickAttr = sabbat
      ? `onclick="openCelticDetailModal('sabbat_${dateStr}')"`
      : isFullMoon
        ? `onclick="openCelticDetailModal('moon_${dateStr}')"`
        : `onclick="openQuickEventModal('${dateStr}', '20:00')"`;

    html += `
      <div class="month-cell ${isToday ? 'today' : ''}" ${clickAttr}>
        <span class="month-day-num">${day}</span>
        ${badgesHtml}
      </div>
    `;
  }
  html += `</div>`;
  container.innerHTML = html;
};

window.openCelticDetailModal = function(key) {
  const item = activeCelticItemsCache[key];
  const modal = document.getElementById('celtic-detail-modal');
  if (!item || !modal) return;

  const kickerEl = document.getElementById('celtic-modal-kicker');
  const titleEl = document.getElementById('celtic-modal-title');
  const bodyEl = document.getElementById('celtic-modal-body');

  if (item.kind === 'sabbat') {
    const s = item.data;
    kickerEl.textContent = `WHEEL OF THE YEAR • ${item.dateStr}`;
    titleEl.textContent = `🔥 ${s.name} — ${s.subtitle}`;
    bodyEl.innerHTML = `
      <div class="cycle-result-box">
        <strong style="color:var(--rose-blush);">Significato del Sabbat</strong>
        <p class="muted-text" style="margin-top:0.35rem; line-height:1.55;">${s.meaning}</p>
      </div>
      <div>
        <strong style="color:var(--rose-primary); display:block; margin-bottom:0.4rem;">🕯️ Cosa fare in questa giornata</strong>
        <ul class="mini-list">${s.todo.map(t => `<li><div><span class="dot personale"></span>${t}</div></li>`).join('')}</ul>
      </div>
      <div>
        <strong style="color:var(--rose-blush); display:block; margin-bottom:0.4rem;">✒️ Domande da farsi (Journaling)</strong>
        <ul class="mini-list">${s.questions.map(q => `<li><div>• ${q}</div></li>`).join('')}</ul>
      </div>
      <div class="cycle-result-box">
        <strong style="color:var(--sage-muted);">🧘 Meditazione consigliata</strong>
        <p class="muted-text" style="margin-top:0.35rem; line-height:1.55;">${s.meditation}</p>
      </div>
      <div class="cycle-result-box">
        <strong style="color:var(--rose-blush);">🔮 ${s.spreadTitle}</strong>
        <p class="muted-text" style="margin-top:0.35rem; margin-bottom:0.75rem; line-height:1.5;">${s.spreadDesc}</p>
        <button type="button" class="btn-primary" onclick="closeCelticDetailModal(); jumpToTarotDraw(${s.spreadCount})">Fai questa stesura nel Grimorio</button>
      </div>
    `;
  } else {
    const m = item.data;
    kickerEl.textContent = `PLENILUNIO • ${item.dateStr}`;
    titleEl.textContent = `🌕 ${m.name}`;
    bodyEl.innerHTML = `
      <div class="cycle-result-box">
        <strong style="color:var(--rose-blush);">Energia di questa Luna Piena</strong>
        <p class="muted-text" style="margin-top:0.35rem; line-height:1.55;">${m.meaning}</p>
      </div>
      <div class="cycle-result-box">
        <strong style="color:var(--rose-primary);">🕯️ Cosa fare</strong>
        <p class="muted-text" style="margin-top:0.35rem; line-height:1.55;">${m.todo}</p>
      </div>
      <div class="cycle-result-box">
        <strong style="color:var(--rose-blush);">✒️ Domande da farsi</strong>
        <p class="muted-text" style="margin-top:0.35rem; line-height:1.55;">${m.questions}</p>
      </div>
      <div class="cycle-result-box">
        <strong style="color:var(--sage-muted);">🧘 Meditazione Lunare</strong>
        <p class="muted-text" style="margin-top:0.35rem; line-height:1.55;">${m.meditation}</p>
      </div>
      <div class="cycle-result-box">
        <strong style="color:var(--rose-blush);">🔮 Stesura Plenilunio (3 Carte)</strong>
        <p class="muted-text" style="margin-top:0.35rem; margin-bottom:0.75rem; line-height:1.5;">${m.spreadDesc}</p>
        <button type="button" class="btn-primary" onclick="closeCelticDetailModal(); jumpToTarotDraw(3)">Estrai 3 Carte nel Grimorio</button>
      </div>
    `;
  }

  modal.style.display = 'flex';
};

window.closeCelticDetailModal = function() {
  const modal = document.getElementById('celtic-detail-modal');
  if (modal) modal.style.display = 'none';
};

window.jumpToTarotDraw = function(count) {
  const grimorioTabBtn = document.querySelector('.nav-links li[data-tab="grimorio"]');
  if (grimorioTabBtn) grimorioTabBtn.click();
  if (typeof drawTarotCards === 'function') {
    drawTarotCards(count, count === 3 ? 'ppf' : null);
  }
};

renderCalendarSection();