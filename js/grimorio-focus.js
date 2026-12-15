// ==========================================
// 0. CALENDARIO CELTICO: WHEEL OF THE YEAR & LUNE PIENE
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
      badgesHtml += `<div class="cal-event personale" style="cursor:pointer; border-left-color:var(--gold-soft);" onclick="event.stopPropagation(); openCelticDetailModal('${key}')">🌕 ${moonInfo.name}</div>`;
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
        <strong style="color:var(--gold-soft); display:block; margin-bottom:0.4rem;">🕯️ Cosa fare in questa giornata</strong>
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
        <strong style="color:var(--gold-soft);">🕯️ Cosa fare</strong>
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

// ==========================================
// 1. LUNA DI OGGI: FASE LUNARE + SEGNO ZODIACALE + RITUALI
// ==========================================
const LUNAR_PHASES_GUIDE = [
  { name: 'Luna Nuova', icon: '🌑', meaning: 'È il momento del buio fertile e dei nuovi inizi. L’energia è rivolta verso l’interno: ideale per piantare intenzioni, chiudere un capitolo e progettare ciò che vuoi far crescere nelle prossime settimane.', actions: ['Scrivi 3 intenzioni chiare nel Diario per il nuovo ciclo lunare', 'Purifica i tuoi mazzi di tarocchi e i cristalli con incenso o sale', 'Concediti silenzio, riposo e riduci gli stimoli esterni'] },
  { name: 'Luna Crescente', icon: '🌒', meaning: 'La luce torna a crescere e porta slancio, curiosità e coraggio. È la fase in cui le idee iniziano a prendere forma concreta e richiedono i primi passi pratici.', actions: ['Inizia un nuovo progetto di studio o una nuova abitudine', 'Raccogli informazioni, appunti e risorse utili', 'Fai una stesura a 3 carte per orientare le scelte della settimana'] },
  { name: 'Primo Quarto', icon: '🌓', meaning: 'Fase di azione, decisione e superamento degli ostacoli. Potresti sentire attrito o dubbi: serve determinazione per correggere la rotta senza mollare.', actions: ['Affronta una task rimandata usando una sessione Focus da 25 minuti', 'Prendi una decisione netta su ciò che non ti convince', 'Rafforza la concentrazione con una tisana energizzante (rosmarino o menta)'] },
  { name: 'Gibbosa Crescente', icon: '🌔', meaning: 'L’energia è quasi al culmine: è il tempo del perfezionamento, della revisione e dell’allineamento ai dettagli prima del raccolto.', actions: ['Rivedi gli appunti, rifinisci un lavoro o prepara una verifica', 'Ascolta l’intuito: nota quali segnali o sogni si ripetono', 'Prepara l’altare o la scrivania eliminando il disordine superfluo'] },
  { name: 'Luna Piena', icon: '🌕', meaning: 'Massima illuminazione, emotività intensa e rivelazione. Tutto ciò che era nascosto viene a galla: è il momento della gratitudine, della celebrazione e del rilascio.', actions: ['Prepara Acqua di Luna lasciando una bottiglia di vetro sul davanzale', 'Fai una stesura completa (Croce Celtica o Ferro di Cavallo)', 'Scrivi ciò che vuoi lasciare andare e ringrazia per i traguardi raggiunti'] },
  { name: 'Gibbosa Calante', icon: '🌖', meaning: 'Dopo il picco della Luna Piena arriva il momento di condividere ciò che hai imparato, integrare le intuizioni e rallentare il ritmo.', actions: ['Condividi idee, appunti o riflessioni con qualcuno di fidato', 'Dedica tempo alla lettura o a un film nella tua Watchlist', 'Rifletti sui messaggi ricevuti nelle ultime estrazioni dei tarocchi'] },
  { name: 'Ultimo Quarto', icon: '🌗', meaning: 'Fase di pulizia, distacco e chiusura. È il momento perfetto per tagliare rami secchi, liberare spazio mentale e lasciare andare vecchie abitudini.', actions: ['Fai decluttering digitale o riordina la camera e lo zaino', 'Chiudi le questioni in sospeso ed evita di iniziare nuovi impegni', 'Fai un bagno o una doccia purificante con lavanda o sale'] },
  { name: 'Luna Calante (Balsamica)', icon: '🌘', meaning: 'Energia di resa, introspezione profonda e recupero. La Luna si ritira nel buio per rigenerarsi: ascolta il corpo e proteggi le tue energie.', actions: ['Usa la scheda Meditazione per 10 minuti di respiro profondo', 'Annota i sogni appena sveglia sul quaderno', 'Riposa senza sensi di colpa e prepara il terreno per la prossima Luna Nuova'] }
];

const ZODIAC_MOON_SIGNS = [
  { sign: 'Ariete ♈', element: 'Fuoco', text: 'Luna impulsiva, diretta e piena di scintilla. Ottima per rompere gli indugi e agire subito, ma attenzione alla fretta e all’irritabilità.' },
  { sign: 'Toro ♉', element: 'Terra', text: 'Luna sensoriale, stabile e radicata. Cerca comfort, buon cibo, musica avvolgente e ritmi lenti. Perfetta per consolidare ciò che conta.' },
  { sign: 'Gemelli ♊', element: 'Aria', text: 'Luna curiosa, mentale e veloce. Voglia di leggere, scrivere, parlare e saltare da un’idea all’altra: ottima per lo studio creativo.' },
  { sign: 'Cancro ♋', element: 'Acqua', text: 'La Luna è nel suo domicilio: intuito altissimo, sensibilità profonda, bisogno di casa, protezione e cura emotiva.' },
  { sign: 'Leone ♌', element: 'Fuoco', text: 'Luna espressiva, calda e creativa. Porta voglia di brillare, creare qualcosa di tuo e seguire ciò che accende l’entusiasmo.' },
  { sign: 'Vergine ♍', element: 'Terra', text: 'Luna analitica, ordinata e concreta. Ideale per sistemare programmi di studio, fare schemi, liste e prendersi cura del corpo.' },
  { sign: 'Bilancia ♎', element: 'Aria', text: 'Luna estetica, diplomatica e armoniosa. Ricerca bellezza, equilibrio nelle relazioni e atmosfere curate intorno a te.' },
  { sign: 'Scorpione ♏', element: 'Acqua', text: 'Luna magnetica, intensa e profonda. Perfetta per l’introspezione, i tarocchi, lo studio concentrato e scavare sotto la superficie.' },
  { sign: 'Sagittario ♐', element: 'Fuoco', text: 'Luna avventurosa, filosofica e ottimista. Spinge a guardare lontano, esplorare nuovi argomenti e liberarsi dalla routine.' },
  { sign: 'Capricorno ♑', element: 'Terra', text: 'Luna lucida, disciplinata e strategica. Ottima per affrontare esami, scadenze e obiettivi a lungo termine con sangue freddo.' },
  { sign: 'Acquario ♒', element: 'Aria', text: 'Luna indipendente, anticonformista e visionaria. Porta intuizioni improvvise, voglia di libertà e idee fuori dagli schemi.' },
  { sign: 'Pesci ♓', element: 'Acqua', text: 'Luna sognante, empatica e mistica. Confini sottili tra realtà e immaginazione: meravigliosa per musica, arte, sogni e divinazione.' }
];

function getDailyLunarDetails(dateObj = new Date()) {
  const knownNewMoon = Date.UTC(2000, 0, 6, 18, 14, 0);
  const synodicMonth = 29.53058867 * 24 * 60 * 60 * 1000;
  const elapsed = dateObj.getTime() - knownNewMoon;
  const phaseRatio = ((elapsed % synodicMonth) + synodicMonth) % synodicMonth / synodicMonth;

  let phaseIdx = 0;
  if (phaseRatio < 0.0625 || phaseRatio >= 0.9375) phaseIdx = 0;
  else if (phaseRatio < 0.1875) phaseIdx = 1;
  else if (phaseRatio < 0.3125) phaseIdx = 2;
  else if (phaseRatio < 0.4375) phaseIdx = 3;
  else if (phaseRatio < 0.5625) phaseIdx = 4;
  else if (phaseRatio < 0.6875) phaseIdx = 5;
  else if (phaseRatio < 0.8125) phaseIdx = 6;
  else phaseIdx = 7;

  const daysSinceJ2000 = (dateObj.getTime() - Date.UTC(2000, 0, 1, 12, 0, 0)) / 86400000;
  const L = (218.316 + 13.176396 * daysSinceJ2000) % 360;
  const M = (134.963 + 13.064993 * daysSinceJ2000) % 360;
  const rad = Math.PI / 180;
  let moonLon = (L + 6.289 * Math.sin(M * rad)) % 360;
  if (moonLon < 0) moonLon += 360;

  const signIdx = Math.floor(moonLon / 30) % 12;
  const illPct = Math.round((1 - Math.cos(phaseRatio * 2 * Math.PI)) / 2 * 100);

  return {
    phase: LUNAR_PHASES_GUIDE[phaseIdx],
    zodiac: ZODIAC_MOON_SIGNS[signIdx],
    illumination: illPct
  };
}

function renderLunarSection() {
  const info = getDailyLunarDetails(new Date());
  const titleEl = document.getElementById('grimorio-moon-title');
  const signEl = document.getElementById('grimorio-moon-sign');
  const headingEl = document.getElementById('lunar-guide-heading');
  const meaningEl = document.getElementById('lunar-phase-meaning');
  const signMeaningEl = document.getElementById('lunar-sign-meaning');
  const actionsEl = document.getElementById('lunar-actions-list');

  if (titleEl) titleEl.textContent = `${info.phase.icon} ${info.phase.name} (${info.illumination}%)`;
  if (signEl) signEl.textContent = `Luna in ${info.zodiac.sign} • ${info.zodiac.element}`;
  if (headingEl) headingEl.textContent = `${info.phase.name} in ${info.zodiac.sign}`;
  if (meaningEl) meaningEl.textContent = info.phase.meaning;
  if (signMeaningEl) signMeaningEl.textContent = info.zodiac.text;
  if (actionsEl) {
    actionsEl.innerHTML = info.phase.actions.map(act => `<li><div><span class="dot personale"></span>${act}</div></li>`).join('');
  }
}

// ==========================================
// 1B. CORRISPONDENZE: CANDELE, INCENSI E ACQUE MAGICHE
// ==========================================
const CORRESPONDENCES_DATA = {
  candele: [
    { name: 'Candela Bianca', tag: 'Purezza • Luna', meaning: 'Protezione universale, pace mentale, purificazione e verità. Può sostituire qualsiasi altro colore in caso di necessità.', when: 'In Luna Nuova, all’inizio della settimana, durante la meditazione o per pulire l’energia della stanza.' },
    { name: 'Candela Nera', tag: 'Protezione • Saturno', meaning: 'Assorbe e dissolve negatività, ansia, pensieri ossessivi e legami tossici. Crea uno scudo energetico saldo.', when: 'In Luna Calante, a Samhain, o quando ti senti scarica e vuoi tagliare ciò che ti appesantisce.' },
    { name: 'Candela Rosa', tag: 'Amore di Sé • Venere', meaning: 'Dolcezza, guarigione emotiva, armonia nei rapporti, empatia e cura gentile verso se stessi.', when: 'Il venerdì, con la Luna Piena, o nei giorni in cui hai bisogno di calma e autocompassione.' },
    { name: 'Candela Rossa', tag: 'Coraggio • Marte', meaning: 'Forza vitale, passione, determinazione, grinta e superamento della pigrizia o della paura.', when: 'Il martedì, a Beltane, o prima di affrontare una sfida impegnativa che richiede coraggio.' },
    { name: 'Candela Verde', tag: 'Abbondanza • Terra', meaning: 'Prosperità materiale, crescita, fortuna nei progetti, equilibrio fisico e radicamento.', when: 'In Luna Crescente, per intenzioni legate a studio, lavoro, budget o nuovi progetti.' },
    { name: 'Candela Gialla / Oro', tag: 'Mente & Successo • Sole', meaning: 'Chiarezza mentale, memoria, concentrazione nello studio, creatività, fiducia e gioia solare.', when: 'La domenica o il mercoledì, prima di studiare o sostenere un’interrogazione/esame.' },
    { name: 'Candela Viola', tag: 'Intuito & Spirito • Giove', meaning: 'Connessione spirituale, sogni lucidi, saggezza superiore, divinazione e trasformazione interiore.', when: 'Prima di leggere i tarocchi, durante la meditazione o nelle notti di Luna Piena.' },
    { name: 'Candela Azzurra / Blu', tag: 'Calma & Comunicazione', meaning: 'Serenità profonda, sonno ristoratore, comunicazione sincera e pacificazione dei conflitti.', when: 'La sera prima di dormire, o quando devi esprimere con chiarezza ciò che provi.' },
    { name: 'Candela Arancione', tag: 'Creatività & Slancio', meaning: 'Entusiasmo, sblocco creativo, magnetismo personale, adattabilità e nuove opportunità.', when: 'Quando ti senti bloccata su un progetto creativo o vuoi attirare novità positive.' },
    { name: 'Candela Marrone', tag: 'Radicamento & Casa', meaning: 'Stabilità concreta, protezione degli spazi domestici, concentrazione pratica e ordine.', when: 'A Mabon, o quando hai la testa tra le nuvole e vuoi tornare con i piedi per terra.' }
  ],
  incensi: [
    { name: 'Salvia Bianca / Rosmarino', tag: 'Purificazione & Focus', meaning: 'Elimina le energie stagnanti, rinfresca l’aria e stimola la memoria e la lucidità mentale.', when: 'Prima di iniziare a studiare, dopo una giornata pesante o prima di una stesura di tarocchi.' },
    { name: 'Lavanda', tag: 'Calma & Sonno', meaning: 'Rilassa il sistema nervoso, scioglie l’ansia, favorisce la pace interiore e sogni sereni.', when: 'La sera, durante la meditazione o nei momenti di sovraccarico mentale.' },
    { name: 'Olibano (Incenso Puro)', tag: 'Elevazione & Protezione', meaning: 'Resina sacra che eleva le vibrazioni, purifica in profondità e favorisce la meditazione.', when: 'Durante rituali importanti, Sabbat, Luna Nuova o sessioni meditative profonde.' },
    { name: 'Sandalo', tag: 'Intuito & Radicamento', meaning: 'Unisce calma terrestre e apertura spirituale; aiuta a silenziare il rumore mentale.', when: 'Prima di consultare i tarocchi, durante il journaling serale o lo yoga.' },
    { name: 'Cannella', tag: 'Energia & Abbondanza', meaning: 'Accelera i risultati, porta calore, vitalità, protezione attiva e magnetismo.', when: 'In Luna Crescente, a Yule/Mabon o quando hai bisogno di una spinta di energia.' },
    { name: 'Palo Santo', tag: 'Armonia & Luce', meaning: 'Purifica con dolcezza senza svuotare l’ambiente, attirando serenità e ispirazione.', when: 'Al mattino per iniziare la giornata con buonumore o dopo aver riordinato la camera.' },
    { name: 'Mirra', tag: 'Guarigione & Ombra', meaning: 'Resina profonda che accompagna il lavoro interiore, il rilascio e la trasformazione emotiva.', when: 'In Luna Calante, a Samhain, o durante sessioni profonde di shadow work.' },
    { name: 'Rosa / Gelsomino', tag: 'Cuore & Dolcezza', meaning: 'Apre il cuore, favorisce l’amore per se stessi, la sensibilità artistica e l’armonia.', when: 'Il venerdì, con Luna Rosa o quando vuoi creare un’atmosfera romantica e accogliente.' },
    { name: 'Sangue di Drago', tag: 'Potenziamento & Scudo', meaning: 'Resina potentissima che amplifica l’intenzione di qualsiasi rituale e crea protezione forte.', when: 'Quando hai bisogno di protezione extra o vuoi dare forza a un’intenzione chiara.' },
    { name: 'Menta / Eucalipto', tag: 'Chiarezza & Respiro', meaning: 'Libera la mente dalla nebbia, risveglia l’attenzione e porta freschezza immediata.', when: 'Durante le sessioni di studio pomeridiane o quando ti senti “fusa”.' }
  ],
  acque: [
    { name: 'Acqua di Luna (Moon Water)', tag: 'Intuito • Notte', meaning: 'Acqua caricata dalla luce lunare: assorbe le qualità del segno zodiacale e della fase della Luna in cui viene preparata.', when: 'Lascia una bottiglia di vetro sul davanzale nella notte di Luna Piena (per potenziare) o Luna Nuova (per nuovi inizi). Usala per bagnare le piante, sulla fronte o nell’acqua del bagno.' },
    { name: 'Acqua di Sole (Sun Water)', tag: 'Vitalità • Giorno', meaning: 'Acqua caricata dai raggi solari: porta energia attiva, gioia, chiarezza, forza e ottimismo.', when: 'Esponi una caraffa di vetro al sole del mattino per 3–4 ore (soprattutto a Litha o di domenica). Ottima per risvegliare l’energia.' },
    { name: 'Acqua di Pioggia', tag: 'Rinascita & Pulizia', meaning: 'Acqua caduta direttamente dal cielo: porta rinnovamento, lavaggio energetico e trasformazione naturale.', when: 'Raccoglila durante un temporale estivo (per forza) o una pioggia leggera (per dolcezza) e usala per purificare oggetti o spazi.' },
    { name: 'Acqua di Mare', tag: 'Purificazione Totale', meaning: 'Unisce acqua e sale naturale: scioglie blocchi profondi, protegge e riequilibra all’istante.', when: 'Per purificare cristalli resistenti (mai seleniti o malachite!), spruzzare negli angoli della stanza o scaricare tensioni.' },
    { name: 'Acqua di Sorgente / Fiume', tag: 'Flusso & Movimento', meaning: 'Acqua viva in movimento continuo: aiuta a sbloccare situazioni stagnanti e portare avanti i progetti.', when: 'Quando ti senti ferma o bloccata nello studio o in una decisione.' },
    { name: 'Acqua di Neve', tag: 'Quiete & Purezza', meaning: 'Acqua cristallizzata dal freddo invernale: porta silenzio mentale, purezza e protezione.', when: 'Raccolta in inverno o a Imbolc/Yule, lasciata sciogliere lentamente per benedire nuovi inizi.' },
    { name: 'Acqua di Rose', tag: 'Amore & Armonia', meaning: 'Infusione o distillato di petali di rosa: addolcisce l’aura, calma l’emotività e favorisce la cura di sé.', when: 'Sul viso al mattino, prima di scrivere sul diario o nei momenti in cui hai bisogno di gentilezza.' },
    { name: 'Acqua Florida (Colonia Ritualistica)', tag: 'Rinfresco & Protezione', meaning: 'Preparazione tradizionale a base di agrumi, lavanda e spezie usata per rinfrescare e pulire l’aura.', when: 'Sulle mani prima e dopo aver letto i tarocchi per azzerare le energie delle carte.' }
  ]
};

let activeCorrespTab = 'candele';

window.setCorrespTab = function(btn, tabKey) {
  activeCorrespTab = tabKey;
  document.querySelectorAll('.filter-chip[data-corresp]').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderCorrespondences();
};

function renderCorrespondences() {
  const grid = document.getElementById('corresp-cards-grid');
  if (!grid) return;
  const items = CORRESPONDENCES_DATA[activeCorrespTab] || [];
  grid.innerHTML = items.map(item => `
    <div class="tarot-item-card">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:0.4rem;">
        <strong style="font-family:'Playfair Display', serif; font-size:1.05rem; color:var(--rose-blush);">${item.name}</strong>
        <span class="tag">${item.tag}</span>
      </div>
      <div class="tarot-meaning-block">
        <strong style="color:var(--gold-soft);">Significato:</strong> ${item.meaning}
      </div>
      <div class="tarot-meaning-block">
        <strong style="color:var(--sage-muted);">Quando usarla:</strong> ${item.when}
      </div>
    </div>
  `).join('');
}

// ==========================================
// 1C. RUNE DEL FUTHARK ANTICO (DRITTA & ROVESCIA / MERKSTAVE)
// ==========================================
const ELDER_FUTHARK_RUNES = [
  { glyph: 'ᚠ', name: 'Fehu', phon: 'F • Ricchezza', reversible: true, up: 'Abbondanza, energia vitale, nuovi guadagni, fertilità creativa e realizzazione materiale.', rev: 'Perdita di energia, spese avventate, avidità, blocco materiale o stanchezza fisica.' },
  { glyph: 'ᚢ', name: 'Uruz', phon: 'U • Forza Vitale', reversible: true, up: 'Forza primordiale, salute, coraggio, determinazione fisica e rinascita dopo una prova.', rev: 'Debolezza momentanea, impulsività cieca, testardaggine o energia usata male.' },
  { glyph: 'ᚦ', name: 'Thurisaz', phon: 'TH • Difesa & Soglia', reversible: true, up: 'Protezione attiva, tagliare ciò che non serve, decisione netta prima di varcare una soglia.', rev: 'Conflitto interiore, reazioni difensive eccessive, sentirsi attaccati o vulnerabili.' },
  { glyph: 'ᚨ', name: 'Ansuz', phon: 'A • Parola & Saggezza', reversible: true, up: 'Ispirazione, comunicazione chiara, studio brillante, segni dell’universo e guida saggia.', rev: 'Incomprensioni, blocchi nello studio o nel parlare, consigli ingannevoli o mente confusa.' },
  { glyph: 'ᚱ', name: 'Raidho', phon: 'R • Viaggio & Ritmo', reversible: true, up: 'Movimento, viaggio fisico o interiore, progresso fluido, allineamento al proprio cammino.', rev: 'Ritardi, imprevisti negli spostamenti, sensazione di essere fuori rotta o stallo.' },
  { glyph: 'ᚲ', name: 'Kenaz', phon: 'K • Torcia & Fuoco', reversible: true, up: 'Chiarezza improvvisa, creatività accesa, passione, talento tecnico e illuminazione.', rev: 'Senso di spegnimento creativo, freddo emotivo, qualcosa che viene nascosto o confusione.' },
  { glyph: 'ᚷ', name: 'Gebo', phon: 'G • Dono & Scambio', reversible: false, up: 'Dono inatteso, equilibrio nel dare e ricevere, alleanza sincera, armonia nei legami.', rev: 'Runa simmetrica (non si capovolge): in polarità bloccata indica squilibrio tra ciò che dai e ciò che ricevi.' },
  { glyph: 'ᚹ', name: 'Wunjo', phon: 'W • Gioia & Armonia', reversible: true, up: 'Felicità autentica, successo condiviso, serenità interiore e compimento di un desiderio.', rev: 'Malinconia passeggera, insoddisfazione, difficoltà a godersi il momento presente.' },
  { glyph: 'ᚺ', name: 'Hagalaz', phon: 'H • Grandine & Rottura', reversible: false, up: 'Evento improvviso che rompe gli schemi vecchi per liberarti; purificazione radicale.', rev: 'Runa simmetrica: indica resistenza al cambiamento necessario o tempesta emotiva da attraversare.' },
  { glyph: 'ᚾ', name: 'Nauthiz', phon: 'N • Necessità & Resistenza', reversible: true, up: 'Forza interiore nata dal bisogno, pazienza, autodisciplina e capacità di cavarsela.', rev: 'Senso di restrizione, ansia da scarsità, fretta di forzare eventi non ancora maturi.' },
  { glyph: 'ᛁ', name: 'Isa', phon: 'I • Ghiaccio & Quiete', reversible: false, up: 'Pausa sacra, concentrazione immobile, attesa lucida prima che il ghiaccio si sciolga.', rev: 'Runa simmetrica: in ombra indica blocco prolungato, freddezza emotiva o immobilismo.' },
  { glyph: 'ᛃ', name: 'Jera', phon: 'J • Raccolto & Cicli', reversible: false, up: 'Raccolto meritato dopo l’impegno, cicli naturali che si compiono a tuo favore, giustizia.', rev: 'Runa simmetrica: impazienza verso i tempi naturali o risultati che richiedono ancora cura.' },
  { glyph: 'ᛇ', name: 'Eihwaz', phon: 'EI • Tasso & Trasformazione', reversible: false, up: 'Protezione profonda, connessione tra cielo e terra, resilienza e trasformazione spirituale.', rev: 'Runa simmetrica: paura di cambiare pelle o sensazione di essere sospesi tra due fasi.' },
  { glyph: 'ᛈ', name: 'Perthro', phon: 'P • Mistero & Destino', reversible: true, up: 'Intuito magico, sincronicità, segreti svelati, fiducia nel mistero della vita.', rev: 'Segreti pesanti, rifiuto di accettare l’imprevedibile, disillusioni momentanee.' },
  { glyph: 'ᛉ', name: 'Algiz', phon: 'Z • Protezione Divina', reversible: true, up: 'Scudo spirituale altissimo, risveglio dell’istinto, protezione da energie esterne.', rev: 'Vulnerabilità energetica, confini personali troppo deboli, bisogno di riposo e centratura.' },
  { glyph: 'ᛊ', name: 'Sowilo', phon: 'S • Sole & Vittoria', reversible: false, up: 'Luce solare, successo pieno, vitalità, chiarezza mentale e guida sicura.', rev: 'Runa simmetrica: calo di batterie o necessità di non bruciarsi lavorando troppo.' },
  { glyph: 'ᛏ', name: 'Tiwaz', phon: 'T • Giustizia & Coraggio', reversible: true, up: 'Determinazione, vittoria giusta, lealtà ai propri principi, coraggio e focus.', rev: 'Sforzi mal indirizzati, esitazione, ingiustizia percepita o calo di motivazione.' },
  { glyph: 'ᛒ', name: 'Berkano', phon: 'B • Betulla & Rinascita', reversible: true, up: 'Nuova nascita, crescita dolce, cura di sé, fertilità creativa e guarigione.', rev: 'Crescita rallentata, bisogno di prendersi più cura del proprio corpo ed emozioni.' },
  { glyph: 'ᛖ', name: 'Ehwaz', phon: 'E • Cavallo & Collaborazione', reversible: true, up: 'Progresso rapido, fiducia reciproca, lavoro di squadra armonioso, cambiamento positivo.', rev: 'Irrequietezza, mancata sintonia con gli altri o voglia di scappare senza meta.' },
  { glyph: 'ᛗ', name: 'Mannaz', phon: 'M • Sé & Umanità', reversible: true, up: 'Consapevolezza di sé, intelligenza lucida, supporto dagli amici e crescita personale.', rev: 'Senso di isolamento, autocritica eccessiva o difficoltà a chiedere aiuto.' },
  { glyph: 'ᛚ', name: 'Laguz', phon: 'L • Acqua & Intuito', reversible: true, up: 'Flusso emotivo, sogni profetici, intuito femminile, adattabilità e creatività fluida.', rev: 'Paura di lasciarsi andare alle emozioni, confusione interiore o ristagno.' },
  { glyph: 'ᛜ', name: 'Ingwaz', phon: 'NG • Seme Interiore', reversible: false, up: 'Gestazione silenziosa di un grande progetto, pace interiore e compimento naturale.', rev: 'Runa simmetrica: energie trattenute che hanno bisogno di essere espresse al momento giusto.' },
  { glyph: 'ᛞ', name: 'Dagaz', phon: 'D • Alba & Svolta', reversible: false, up: 'Risveglio improvviso, luce dopo il buio, trasformazione positiva e chiarezza totale.', rev: 'Runa simmetrica: difficoltà a vedere la luce in fondo al tunnel per stanchezza momentanea.' },
  { glyph: 'ᛟ', name: 'Othala', phon: 'O • Casa & Radici', reversible: true, up: 'Senso di appartenenza, protezione della casa, eredità spirituale e stabilità.', rev: 'Senso di sradicamento, attaccamento a vecchi schemi familiari o disordine domestico.' }
];

function renderRunesDeck() {
  const grid = document.getElementById('runes-cards-grid');
  if (!grid) return;
  const query = (document.getElementById('rune-search')?.value || '').toLowerCase().trim();

  const filtered = ELDER_FUTHARK_RUNES.filter(r =>
    !query ||
    r.name.toLowerCase().includes(query) ||
    r.phon.toLowerCase().includes(query) ||
    r.up.toLowerCase().includes(query) ||
    r.rev.toLowerCase().includes(query)
  );

  grid.innerHTML = filtered.map(r => `
    <div class="tarot-item-card">
      <div style="display:flex; align-items:center; gap:0.75rem;">
        <div class="rune-glyph-badge">${r.glyph}</div>
        <div>
          <strong style="font-family:'Playfair Display', serif; font-size:1.1rem; color:var(--rose-blush); display:block;">${r.name}</strong>
          <span class="tag">${r.phon}</span>
        </div>
      </div>
      <div class="tarot-meaning-block">
        <strong style="color:var(--sage-muted);">↑ Dritta:</strong> ${r.up}
      </div>
      <div class="tarot-meaning-block">
        <strong style="color:#e06d7d;">${r.reversible ? '↓ Rovescia (Merkstave):' : '◈ Polarità Inversa:'}</strong> ${r.rev}
      </div>
    </div>
  `).join('');
}

window.drawRunes = function(count = 1) {
  const area = document.getElementById('rune-drawn-area');
  if (!area) return;

  const pool = [...ELDER_FUTHARK_RUNES];
  const drawn = [];
  for (let i = 0; i < count; i++) {
    const idx = Math.floor(Math.random() * pool.length);
    const rune = pool.splice(idx, 1)[0];
    const isReversed = rune.reversible ? Math.random() < 0.42 : false;
    drawn.push({ ...rune, isReversed });
  }

  const nornsLabels = ['1. Urd (Passato / Radice)', '2. Verdandi (Presente / Azione)', '3. Skuld (Futuro / Esito)'];

  area.style.display = 'block';
  area.innerHTML = `
    <div class="cycle-result-box">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.85rem;">
        <span class="kicker">${count === 3 ? 'LETTURA DELLE TRE NORNE' : 'RUNA ESTRATTA DAL SACCHETTO'}</span>
        <button class="delete-btn" onclick="document.getElementById('rune-drawn-area').style.display='none'">✕ Chiudi</button>
      </div>
      <div class="tarot-grid" style="max-height:none;">
        ${drawn.map((r, idx) => `
          <div class="tarot-item-card ${r.isReversed ? 'reversed-card' : ''}">
            ${count === 3 ? `<span class="kicker" style="color:var(--gold-soft);">${nornsLabels[idx]}</span>` : ''}
            <div style="display:flex; align-items:center; justify-content:space-between; gap:0.6rem;">
              <div style="display:flex; align-items:center; gap:0.7rem;">
                <div class="rune-glyph-badge ${r.isReversed ? 'reversed' : ''}">${r.glyph}</div>
                <strong style="font-family:'Playfair Display', serif; font-size:1.15rem; color:var(--rose-blush);">${r.name}</strong>
              </div>
              <span class="badge">${r.isReversed ? '↓ Rovescia' : '↑ Dritta'}</span>
            </div>
            <p style="font-size:0.88rem; line-height:1.5;">${r.isReversed ? r.rev : r.up}</p>
          </div>
        `).join('')}
      </div>
    </div>
  `;
  area.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
};

// ==========================================
// 2. HABIT & RITUAL TRACKER STREGHESCO
// ==========================================
let witchRituals = [];

document.getElementById('ritual-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const inp = document.getElementById('ritual-input');
  const text = inp.value.trim();
  if (!text) return;
  witchRituals.push({ id: Date.now(), text, done: false });
  inp.value = '';
  if (typeof saveCloudBackupToDrive === 'function') await saveCloudBackupToDrive();
  renderRituals();
});

window.toggleWitchRitual = async function(id) {
  witchRituals = witchRituals.map(r => r.id === id ? { ...r, done: !r.done } : r);
  if (typeof saveCloudBackupToDrive === 'function') await saveCloudBackupToDrive();
  renderRituals();
};

window.deleteWitchRitual = async function(id) {
  witchRituals = witchRituals.filter(r => r.id !== id);
  if (typeof saveCloudBackupToDrive === 'function') await saveCloudBackupToDrive();
  renderRituals();
};

function renderRituals() {
  const list = document.getElementById('ritual-list');
  const badge = document.getElementById('ritual-streak-badge');
  if (!list) return;

  const doneCount = witchRituals.filter(r => r.done).length;
  if (badge) badge.textContent = `${doneCount} / ${witchRituals.length} completati`;

  if (witchRituals.length === 0) {
    list.innerHTML = '<li class="muted-text">Nessun rituale aggiunto. Inserisci le tue abitudini quotidiane qui sopra!</li>';
    return;
  }

  list.innerHTML = witchRituals.map(r => `
    <li class="task-item ${r.done ? 'done' : ''}">
      <div class="task-left" onclick="toggleWitchRitual(${r.id})">
        <span style="color:var(--gold-soft); font-size:1.1rem;">${r.done ? '✦' : '✧'}</span>
        <span>${r.text}</span>
      </div>
      <button class="delete-btn" onclick="deleteWitchRitual(${r.id})">✕</button>
    </li>
  `).join('');
}

// ==========================================
// 3. STESURE TAROCCHI CON DIAGRAMMI ILLUSTRATI
// ==========================================
const TAROT_SPREADS = [
  { id: 'daily', name: '1. Carta del Giorno', cardsCount: 1, when: 'Ogni mattina o prima di iniziare a studiare per cogliere l’energia dominante della giornata.', positions: ['1. L’energia guida e il consiglio centrale di oggi'], diagramHtml: `<div style="display:flex; justify-content:center;"><div class="tarot-card-slot"><strong>I</strong><span style="font-size:0.6rem;">Guida</span></div></div>` },
  { id: 'ppf', name: '2. Passato • Presente • Futuro', cardsCount: 3, when: 'Per capire l’evoluzione di una situazione scolastica, personale o relazionale nel tempo.', positions: ['1. Passato: ciò che ha generato la situazione attuale', '2. Presente: dove ti trovi adesso e cosa stai vivendo', '3. Futuro prossimo: la direzione verso cui stai andando'], diagramHtml: `<div style="display:flex; gap:14px; justify-content:center; align-items:center;"><div class="tarot-card-slot"><strong>I</strong><span style="font-size:0.58rem;">Passato</span></div><div class="tarot-card-slot"><strong>II</strong><span style="font-size:0.58rem;">Presente</span></div><div class="tarot-card-slot"><strong>III</strong><span style="font-size:0.58rem;">Futuro</span></div></div>` },
  { id: 'mcs', name: '3. Mente • Corpo • Spirito', cardsCount: 3, when: 'Quando ti senti sovraccarica o confusa e vuoi fare un check-in interiore completo.', positions: ['1. Mente: pensieri dominanti, blocchi mentali o chiarezza', '2. Corpo: livello di energia fisica e bisogni pratici', '3. Spirito: intuizione profonda e messaggio dell’anima'], diagramHtml: `<div style="display:flex; flex-direction:column; align-items:center; gap:10px;"><div class="tarot-card-slot"><strong>III</strong><span style="font-size:0.58rem;">Spirito</span></div><div style="display:flex; gap:28px;"><div class="tarot-card-slot"><strong>I</strong><span style="font-size:0.58rem;">Mente</span></div><div class="tarot-card-slot"><strong>II</strong><span style="font-size:0.58rem;">Corpo</span></div></div></div>` },
  { id: 'choice', name: '4. La Scelta tra Due Strade', cardsCount: 5, when: 'Quando sei indecisa tra due opzioni (es. due progetti, due decisioni o due percorsi).', positions: ['1. Il cuore del dilemma attuale', '2. Energia e sviluppo della Strada A', '3. Conseguenza / esito della Strada A', '4. Energia e sviluppo della Strada B', '5. Conseguenza / esito della Strada B'], diagramHtml: `<div style="display:flex; flex-direction:column; align-items:center; gap:10px;"><div style="display:flex; gap:64px;"><div class="tarot-card-slot"><strong>III</strong><span style="font-size:0.55rem;">Esito A</span></div><div class="tarot-card-slot"><strong>V</strong><span style="font-size:0.55rem;">Esito B</span></div></div><div style="display:flex; gap:34px;"><div class="tarot-card-slot"><strong>II</strong><span style="font-size:0.55rem;">Strada A</span></div><div class="tarot-card-slot"><strong>IV</strong><span style="font-size:0.55rem;">Strada B</span></div></div><div class="tarot-card-slot"><strong>I</strong><span style="font-size:0.55rem;">Scelta</span></div></div>` },
  { id: 'horseshoe', name: '5. Il Ferro di Cavallo (7 Carte)', cardsCount: 7, when: 'Per analizzare in profondità una situazione complessa con ostacoli e fattori nascosti.', positions: ['1. Passato recente', '2. Situazione presente', '3. Influenze nascoste o inattese', '4. Ostacoli da affrontare', '5. Ambiente e persone intorno a te', '6. Azione migliore da compiere', '7. Esito probabile'], diagramHtml: `<div style="display:grid; grid-template-columns:repeat(5, 52px); gap:8px; justify-items:center; align-items:center;"><div class="tarot-card-slot" style="width:48px; height:76px;"><strong>I</strong></div><div></div><div class="tarot-card-slot" style="width:48px; height:76px;"><strong>IV</strong></div><div></div><div class="tarot-card-slot" style="width:48px; height:76px;"><strong>VII</strong></div><div class="tarot-card-slot" style="width:48px; height:76px;"><strong>II</strong></div><div class="tarot-card-slot" style="width:48px; height:76px;"><strong>III</strong></div><div></div><div class="tarot-card-slot" style="width:48px; height:76px;"><strong>V</strong></div><div class="tarot-card-slot" style="width:48px; height:76px;"><strong>VI</strong></div></div>` },
  { id: 'celtic', name: '6. La Croce Celtica (10 Carte)', cardsCount: 10, when: 'La stesura tradizionale più completa per una visione totale di una grande questione di vita.', positions: ['1. Il Presente (il cuore della questione)', '2. L’Ostacolo / Ciò che attraversa la situazione', '3. La Radice (inconscio e base del problema)', '4. Il Passato recente che sta sfumando', '5. Il Coronamento (ciò a cui aspiri / potenziale)', '6. Il Futuro immediato', '7. Tu stessa (atteggiamento ed energia personale)', '8. L’Ambiente esterno e gli altri', '9. Speranze e timori', '10. Sintesi ed esito finale'], diagramHtml: `<div style="display:flex; gap:20px; align-items:center; justify-content:center;"><div style="display:grid; grid-template-columns:repeat(3, 52px); gap:6px; justify-items:center; align-items:center;"><div></div><div class="tarot-card-slot" style="width:46px; height:72px;"><strong>V</strong></div><div></div><div class="tarot-card-slot" style="width:46px; height:72px;"><strong>IV</strong></div><div style="position:relative; width:46px; height:72px;"><div class="tarot-card-slot" style="width:46px; height:72px;"><strong>I</strong></div><div class="tarot-card-slot crossed" style="width:42px; height:64px; position:absolute; top:4px; left:2px;"><strong>II</strong></div></div><div class="tarot-card-slot" style="width:46px; height:72px;"><strong>VI</strong></div><div></div><div class="tarot-card-slot" style="width:46px; height:72px;"><strong>III</strong></div><div></div></div><div style="display:flex; flex-direction:column; gap:5px;"><div class="tarot-card-slot" style="width:44px; height:56px;"><strong>X</strong></div><div class="tarot-card-slot" style="width:44px; height:56px;"><strong>IX</strong></div><div class="tarot-card-slot" style="width:44px; height:56px;"><strong>VIII</strong></div><div class="tarot-card-slot" style="width:44px; height:56px;"><strong>VII</strong></div></div></div>` }
];

let activeSpreadId = 'ppf';

function renderTarotSpreads() {
  const bar = document.getElementById('spread-selector-bar');
  const box = document.getElementById('spread-detail-container');
  if (!bar || !box) return;

  bar.innerHTML = TAROT_SPREADS.map(sp => `
    <button class="filter-chip ${sp.id === activeSpreadId ? 'active' : ''}" onclick="selectTarotSpread('${sp.id}')">${sp.name}</button>
  `).join('');

  const sp = TAROT_SPREADS.find(s => s.id === activeSpreadId) || TAROT_SPREADS[0];
  box.innerHTML = `
    <div>
      <span class="kicker">${sp.cardsCount} ${sp.cardsCount === 1 ? 'CARTA' : 'CARTE'} • GUIDA ALLA LETTURA</span>
      <h3 style="margin-bottom:0.45rem;">${sp.name}</h3>
      <p class="muted-text" style="margin-bottom:0.85rem;"><strong>Quando usarla:</strong> ${sp.when}</p>
      <ul class="mini-list" style="margin-bottom:1rem;">
        ${sp.positions.map(p => `<li style="font-size:0.82rem;">${p}</li>`).join('')}
      </ul>
      <button class="btn-primary" onclick="drawTarotCards(${sp.cardsCount}, '${sp.id}')">Estrai le ${sp.cardsCount} carte per questa stesura</button>
    </div>
    <div class="spread-diagram-box">${sp.diagramHtml}</div>
  `;
}

window.selectTarotSpread = function(id) {
  activeSpreadId = id;
  renderTarotSpreads();
};

// ==========================================
// 4. TUTTI I 78 TAROCCHI (DRITTO & ROVESCIO)
// ==========================================
const MAJOR_ARCANA = [
  { name: '0. Il Matto', suit: 'maggiori', up: 'Nuovo inizio, libertà, salto nel vuoto con fiducia, spontaneità, avventura inattesa.', rev: 'Imprudenza, caos, paura di buttarsi, scelte avventate senza valutare le conseguenze.' },
  { name: 'I. Il Mago', suit: 'maggiori', up: 'Hai tutti gli strumenti per riuscire: volontà, talento, concentrazione e potere creativo.', rev: 'Energia dispersa, insicurezza nelle proprie capacità, manipolazione o blocchi creativi.' },
  { name: 'II. La Papessa', suit: 'maggiori', up: 'Intuito profondo, mistero, saggezza interiore, ascolto del silenzio e segreti svelati.', rev: 'Ignorare la propria voce interiore, segreti trattenuti, distacco emotivo.' },
  { name: 'III. L’Imperatrice', suit: 'maggiori', up: 'Abbondanza, creatività fertile, bellezza, cura di sé e fioritura di un progetto.', rev: 'Blocco creativo, trascuratezza verso se stessi, dipendenza affettiva.' },
  { name: 'IV. L’Imperatore', suit: 'maggiori', up: 'Struttura, disciplina, stabilità, leadership e controllo lucido della situazione.', rev: 'Rigidità eccessiva, autoritarismo, mancanza di organizzazione o testardaggine.' },
  { name: 'V. Il Papa', suit: 'maggiori', up: 'Studio, tradizione, guida saggia, apprendimento strutturato e valori solidi.', rev: 'Ribellione alle regole, dogmi stretti, bisogno di trovare la propria strada fuori dagli schemi.' },
  { name: 'VI. Gli Amanti', suit: 'maggiori', up: 'Scelta importante fatta con il cuore, armonia, unione e allineamento ai propri valori.', rev: 'Indecisione, conflitto interiore, squilibrio in una relazione o scelta rimandata.' },
  { name: 'VII. Il Carro', suit: 'maggiori', up: 'Vittoria, determinazione, avanzamento rapido, controllo delle forze opposte.', rev: 'Mancanza di direzione, frustrazione, aggressività o perdita di controllo.' },
  { name: 'VIII. La Forza', suit: 'maggiori', up: 'Coraggio gentile, padronanza delle emozioni, resilienza calma e fiducia in sé.', rev: 'Dubbi interiori, stanchezza emotiva, reazioni impulsive o bassa autostima.' },
  { name: 'IX. L’Eremita', suit: 'maggiori', up: 'Riflessione solitaria, ricerca della verità, pausa rigenerante e saggezza interiore.', rev: 'Isolamento eccessivo, solitudine pesante, rifiuto di chiedere aiuto.' },
  { name: 'X. La Ruota della Fortuna', suit: 'maggiori', up: 'Svolta improvvisa, cicli che girano a favore, destino in movimento e nuove opportunità.', rev: 'Resistenza al cambiamento, imprevisti temporanei, sensazione di stallo.' },
  { name: 'XI. La Giustizia', suit: 'maggiori', up: 'Equilibrio, chiarezza, verità, causa ed effetto, decisioni eque e oggettive.', rev: 'Ingiustizia percepita, mancanza di obiettività, evitare le proprie responsabilità.' },
  { name: 'XII. L’Appeso', suit: 'maggiori', up: 'Cambio di prospettiva, pausa necessaria, resa consapevole prima della rinascita.', rev: 'Stallo inutile, martirio, resistenza a lasciare andare ciò che non funziona.' },
  { name: 'XIII. La Morte', suit: 'maggiori', up: 'Trasformazione radicale, fine definitiva di un ciclo per fare spazio al nuovo.', rev: 'Paura del cambiamento, attaccamento al passato, transizione rallentata.' },
  { name: 'XIV. La Temperanza', suit: 'maggiori', up: 'Alchimia, pazienza, guarigione, equilibrio tra gli opposti e flusso armonioso.', rev: 'Eccessi, impazienza, squilibrio energetico o fretta di bruciare le tappe.' },
  { name: 'XV. Il Diavolo', suit: 'maggiori', up: 'Desiderio intenso, magnetismo, legami profondi, ambizione e passione materiale.', rev: 'Liberazione da una catena, consapevolezza di un’abitudine tossica, riscatto.' },
  { name: 'XVI. La Torre', suit: 'maggiori', up: 'Crollo improvviso delle false certezze, rivelazione shock che libera la verità.', rev: 'Paura dell’inevitabile, crisi interiore trattenuta, ricostruzione lenta.' },
  { name: 'XVII. La Stella', suit: 'maggiori', up: 'Speranza, ispirazione pura, guarigione, serenità e fiducia nell’universo.', rev: 'Sfiducia momentanea, disconnessione dalla propria luce, pessimismo.' },
  { name: 'XVIII. La Luna', suit: 'maggiori', up: 'Sogni vividi, inconscio, intuizione sottile, mistero e immaginazione fertile.', rev: 'Confusione che si dirada, illusioni smascherate, ansie notturne superate.' },
  { name: 'XIX. Il Sole', suit: 'maggiori', up: 'Gioia piena, successo, chiarezza totale, vitalità e calore radioso.', rev: 'Ottimismo velato, successo rimandato, bisogno di ritrovare entusiasmo.' },
  { name: 'XX. Il Giudizio', suit: 'maggiori', up: 'Risveglio, chiamata interiore, rinascita, bilancio lucido e liberazione.', rev: 'Autocritica severa, paura di cambiare pelle, ignorare un richiamo chiaro.' },
  { name: 'XXI. Il Mondo', suit: 'maggiori', up: 'Compimento totale, traguardo raggiunto, armonia, successo e chiusura perfetta.', rev: 'Ultimo passo ancora da compiere, senso di incompiutezza prima del traguardo.' }
];

const SUIT_CONFIG = [
  { key: 'coppe', label: 'Coppe', themeUp: 'emozioni, legami, creatività e apertura del cuore', themeRev: 'blocchi emotivi, sensibilità ferita o chiusura affettiva' },
  { key: 'bastoni', label: 'Bastoni', themeUp: 'passione, energia vitale, iniziativa e slancio creativo', themeRev: 'calo di energia, impulsività o progetti rallentati' },
  { key: 'spade', label: 'Spade', themeUp: 'mente lucida, verità, decisioni nette e comunicazione', themeRev: 'overthinking, ansia mentale, parole taglienti o confusione' },
  { key: 'denari', label: 'Denari', themeUp: 'concretezza, studio, risorse materiali, stabilità e risultati', themeRev: 'spese impulsive, insicurezza pratica o fatica nel concretizzare' }
];

const RANKS_DATA = [
  { r: 'Asso', up: 'Un nuovo seme puro di', rev: 'Un’opportunità bloccata o ritardata sul piano di' },
  { r: 'Due', up: 'Equilibrio, scelta duale e incontro tra forze di', rev: 'Squilibrio, indecisione o tensione interna riguardo a' },
  { r: 'Tre', up: 'Espansione, collaborazione e primi frutti concreti di', rev: 'Disallineamento, ritardi o fatica nel condividere' },
  { r: 'Quattro', up: 'Stabilità, protezione, pausa e consolidamento di', rev: 'Stagnazione, chiusura difensiva o bisogno di sbloccare' },
  { r: 'Cinque', up: 'Sfida, cambiamento necessario e lezione evolutiva su', rev: 'Superamento di una crisi, accettazione e ripresa dopo' },
  { r: 'Sei', up: 'Armonia, scambio reciproco, riconoscimento e flusso positivo di', rev: 'Nostalgia, squilibrio nel dare/ricevere o attesa di' },
  { r: 'Sette', up: 'Valutazione strategica, pazienza e visione a lungo termine su', rev: 'Impazienza, dispersione o dubbi sul valore di' },
  { r: 'Otto', up: 'Movimento rapido, padronanza, impegno intenso e progresso in', rev: 'Rallentamento, sensazione di essere intrappolati o perfezionismo su' },
  { r: 'Nove', up: 'Pienezza, resilienza, maturità raggiunta quasi al culmine di', rev: 'Stanchezza prima del traguardo, insicurezza o eccessiva difesa di' },
  { r: 'Dieci', up: 'Compimento massimo, abbondanza e chiusura del ciclo di', rev: 'Sovraccarico, peso eccessivo o necessità di rinnovare' },
  { r: 'Fante', up: 'Messaggio in arrivo, curiosità fresca e spirito da apprendista in', rev: 'Immaturità, notizie rimandate o distrazione sul piano di' },
  { r: 'Cavaliere', up: 'Azione decisa, conquista, movimento veloce e coraggio verso', rev: 'Fretta sconsiderata, estremismo o mancanza di costanza in' },
  { r: 'Regina', up: 'Padronanza interiore, maturità intuitiva, cura e magnetismo in', rev: 'Insicurezza emotiva, chiusura o eccessiva severità su' },
  { r: 'Re', up: 'Autorità saggia, controllo completo, leadership e realizzazione in', rev: 'Rigidità, abuso di controllo o distacco sul piano di' }
];

const FULL_TAROT_DECK = [
  ...MAJOR_ARCANA,
  ...SUIT_CONFIG.flatMap(s => RANKS_DATA.map(rk => ({
    name: `${rk.r} di ${s.label}`,
    suit: s.key,
    up: `${rk.up} ${s.themeUp}.`,
    rev: `${rk.rev} ${s.themeRev}.`
  })))
];

function renderTarotDeck() {
  const grid = document.getElementById('tarot-cards-grid');
  if (!grid) return;
  const query = (document.getElementById('tarot-search')?.value || '').toLowerCase().trim();
  const suitFilter = document.getElementById('tarot-suit-filter')?.value || 'all';

  const filtered = FULL_TAROT_DECK.filter(c => {
    const matchSuit = suitFilter === 'all' || c.suit === suitFilter;
    const matchQuery = !query || c.name.toLowerCase().includes(query) || c.up.toLowerCase().includes(query) || c.rev.toLowerCase().includes(query);
    return matchSuit && matchQuery;
  });

  grid.innerHTML = filtered.map(c => `
    <div class="tarot-item-card">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <strong style="font-family:'Playfair Display', serif; font-size:1.05rem; color:var(--rose-blush);">${c.name}</strong>
        <span class="tag">${c.suit}</span>
      </div>
      <div class="tarot-meaning-block">
        <strong style="color:var(--sage-muted);">↑ Dritto:</strong> ${c.up}
      </div>
      <div class="tarot-meaning-block">
        <strong style="color:#e06d7d;">↓ Rovescio:</strong> ${c.rev}
      </div>
    </div>
  `).join('');
}

window.drawTarotCards = function(count = 1, spreadId = null) {
  const area = document.getElementById('tarot-drawn-area');
  if (!area) return;

  const pool = [...FULL_TAROT_DECK];
  const drawn = [];
  for (let i = 0; i < count; i++) {
    const idx = Math.floor(Math.random() * pool.length);
    const card = pool.splice(idx, 1)[0];
    const isReversed = Math.random() < 0.42;
    drawn.push({ ...card, isReversed });
  }

  const spread = spreadId ? TAROT_SPREADS.find(s => s.id === spreadId) : null;

  area.style.display = 'block';
  area.innerHTML = `
    <div class="cycle-result-box">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.85rem;">
        <span class="kicker">${spread ? spread.name.toUpperCase() : 'RESPONSO ESTRATTO'}</span>
        <button class="delete-btn" onclick="document.getElementById('tarot-drawn-area').style.display='none'">✕ Chiudi</button>
      </div>
      <div class="tarot-grid" style="max-height:none;">
        ${drawn.map((c, idx) => `
          <div class="tarot-item-card ${c.isReversed ? 'reversed-card' : ''}">
            ${spread && spread.positions[idx] ? `<span class="kicker" style="color:var(--gold-soft);">${spread.positions[idx]}</span>` : ''}
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <strong style="font-family:'Playfair Display', serif; font-size:1.1rem; color:var(--rose-blush);">${c.name}</strong>
              <span class="badge">${c.isReversed ? '↓ Rovescio' : '↑ Dritto'}</span>
            </div>
            <p style="font-size:0.88rem; line-height:1.5;">${c.isReversed ? c.rev : c.up}</p>
          </div>
        `).join('')}
      </div>
    </div>
  `;
  area.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
};

// ==========================================
// 5A. TIMER STUDIO (3 MODALITÀ: POMODORO 25/5×5->15, DEEP 50/15, CUSTOM)
// ==========================================
let studyPreset = 'pomodoro';
let studyPhase = 'work';
let studyCycleCount = 1;
let studySecondsLeft = 25 * 60;
let studyInterval = null;
let studyRunning = false;

function playSoftBell() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(528, ctx.currentTime);
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.4);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 2.4);
  } catch (e) {}
}

window.syncCustomStudyInputs = function() {
  const sInp = document.getElementById('custom-study-mins');
  const bInp = document.getElementById('custom-break-mins');
  const saved = (typeof customStudySettings !== 'undefined') ? customStudySettings : { study: 35, break: 10 };
  if (sInp) sInp.value = saved.study || 35;
  if (bInp) bInp.value = saved.break || 10;
};

function updateStudyUI() {
  const clockEl = document.getElementById('study-timer-clock');
  const badgeEl = document.getElementById('study-cycle-badge');
  const kickerEl = document.getElementById('study-phase-kicker');
  const guideEl = document.getElementById('study-guidance-text');
  const saved = (typeof customStudySettings !== 'undefined') ? customStudySettings : { study: 35, break: 10 };

  if (clockEl) {
    const mins = String(Math.floor(studySecondsLeft / 60)).padStart(2, '0');
    const secs = String(studySecondsLeft % 60).padStart(2, '0');
    clockEl.textContent = `${mins}:${secs}`;
  }

  if (studyPreset === 'pomodoro') {
    if (badgeEl) badgeEl.textContent = `Pomodoro • Ciclo ${studyCycleCount} / 5`;
    if (studyPhase === 'work') {
      if (kickerEl) kickerEl.textContent = `FASE DI STUDIO • CICLO ${studyCycleCount} DI 5`;
      if (guideEl) guideEl.textContent = '25 minuti di studio concentrato, seguiti da 5 minuti di pausa. Dopo 5 cicli avrai una pausa lunga di 15 minuti.';
    } else if (studyPhase === 'short_break') {
      if (kickerEl) kickerEl.textContent = `PAUSA BREVE (5 MIN) • DOPO CICLO ${studyCycleCount}`;
      if (guideEl) guideEl.textContent = 'Alzati, bevi un sorso d’acqua e riposa gli occhi per 5 minuti prima del prossimo ciclo.';
    } else {
      if (kickerEl) kickerEl.textContent = `PAUSA LUNGA (15 MIN) • 5 CICLI COMPLETATI!`;
      if (guideEl) guideEl.textContent = 'Hai completato tutti e 5 i cicli Pomodoro! Rilassati 15 minuti prima di ricominciare.';
    }
  } else if (studyPreset === 'deep') {
    if (badgeEl) badgeEl.textContent = `Deep Work • Ciclo ${studyCycleCount}`;
    if (studyPhase === 'work') {
      if (kickerEl) kickerEl.textContent = `DEEP WORK • 50 MINUTI DI STUDIO`;
      if (guideEl) guideEl.textContent = '50 minuti di immersione profonda, seguiti sempre da 15 minuti di pausa rigenerante.';
    } else {
      if (kickerEl) kickerEl.textContent = `PAUSA DEEP WORK • 15 MINUTI`;
      if (guideEl) guideEl.textContent = 'Pausa di 15 minuti: stacca completamente dalla scrivania.';
    }
  } else {
    const sMin = saved.study || 35;
    const bMin = saved.break || 10;
    if (badgeEl) badgeEl.textContent = `Personalizzato (${sMin}m / ${bMin}m)`;
    if (studyPhase === 'work') {
      if (kickerEl) kickerEl.textContent = `STUDIO PERSONALIZZATO • ${sMin} MINUTI`;
      if (guideEl) guideEl.textContent = `Sessione personalizzata da ${sMin} minuti di studio e ${bMin} minuti di pausa (salvata automaticamente).`;
    } else {
      if (kickerEl) kickerEl.textContent = `PAUSA PERSONALIZZATA • ${bMin} MINUTI`;
      if (guideEl) guideEl.textContent = `Pausa personalizzata di ${bMin} minuti.`;
    }
  }
}

window.selectStudyPreset = function(preset) {
  studyPreset = preset;
  clearInterval(studyInterval);
  studyRunning = false;
  studyPhase = 'work';
  studyCycleCount = 1;

  const startBtn = document.getElementById('study-start-btn');
  if (startBtn) startBtn.textContent = 'Avvia Studio';

  document.getElementById('study-preset-pomodoro')?.classList.toggle('active', preset === 'pomodoro');
  document.getElementById('study-preset-deep')?.classList.toggle('active', preset === 'deep');
  document.getElementById('study-preset-custom')?.classList.toggle('active', preset === 'custom');

  const customForm = document.getElementById('custom-study-form');
  if (customForm) customForm.style.display = preset === 'custom' ? 'flex' : 'none';

  const saved = (typeof customStudySettings !== 'undefined') ? customStudySettings : { study: 35, break: 10 };
  if (preset === 'pomodoro') studySecondsLeft = 25 * 60;
  else if (preset === 'deep') studySecondsLeft = 50 * 60;
  else studySecondsLeft = (saved.study || 35) * 60;

  syncCustomStudyInputs();
  updateStudyUI();
};

document.getElementById('custom-study-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const sVal = parseInt(document.getElementById('custom-study-mins').value, 10) || 35;
  const bVal = parseInt(document.getElementById('custom-break-mins').value, 10) || 10;
  window.customStudySettings = { study: sVal, break: bVal };
  if (typeof customStudySettings !== 'undefined') {
    customStudySettings.study = sVal;
    customStudySettings.break = bVal;
  }
  localStorage.setItem('bloom_custom_study', JSON.stringify({ study: sVal, break: bVal }));
  if (typeof saveCloudBackupToDrive === 'function') await saveCloudBackupToDrive();
  selectStudyPreset('custom');
});

function advanceStudyPhase(notifyUser = true) {
  playSoftBell();
  const saved = (typeof customStudySettings !== 'undefined') ? customStudySettings : { study: 35, break: 10 };
  if (studyPreset === 'pomodoro') {
    if (studyPhase === 'work') {
      if (studyCycleCount < 5) {
        studyPhase = 'short_break';
        studySecondsLeft = 5 * 60;
        if (notifyUser) alert(`Ciclo ${studyCycleCount}/5 completato! Partono 5 minuti di pausa.`);
      } else {
        studyPhase = 'long_break';
        studySecondsLeft = 15 * 60;
        if (notifyUser) alert('5 cicli Pomodoro completati! Partono 15 minuti di pausa lunga.');
      }
    } else if (studyPhase === 'short_break') {
      studyCycleCount++;
      studyPhase = 'work';
      studySecondsLeft = 25 * 60;
      if (notifyUser) alert(`Pausa terminata! Inizia il ciclo ${studyCycleCount} di 5 (25 minuti).`);
    } else {
      studyCycleCount = 1;
      studyPhase = 'work';
      studySecondsLeft = 25 * 60;
      if (notifyUser) alert('Pausa lunga terminata! Nuovo ciclo Pomodoro 1/5 pronto.');
    }
  } else if (studyPreset === 'deep') {
    if (studyPhase === 'work') {
      studyPhase = 'short_break';
      studySecondsLeft = 15 * 60;
      if (notifyUser) alert('50 minuti di Deep Work completati! Partono 15 minuti di pausa.');
    } else {
      studyCycleCount++;
      studyPhase = 'work';
      studySecondsLeft = 50 * 60;
      if (notifyUser) alert('Pausa terminata! Nuovo blocco Deep Work da 50 minuti.');
    }
  } else {
    const sMin = saved.study || 35;
    const bMin = saved.break || 10;
    if (studyPhase === 'work') {
      studyPhase = 'short_break';
      studySecondsLeft = bMin * 60;
      if (notifyUser) alert(`Studio completato! Partono ${bMin} minuti di pausa.`);
    } else {
      studyCycleCount++;
      studyPhase = 'work';
      studySecondsLeft = sMin * 60;
      if (notifyUser) alert(`Pausa terminata! Riprendi lo studio per ${sMin} minuti.`);
    }
  }
  updateStudyUI();
}

window.toggleStudyTimer = function() {
  const startBtn = document.getElementById('study-start-btn');
  if (studyRunning) {
    clearInterval(studyInterval);
    studyRunning = false;
    if (startBtn) startBtn.textContent = 'Riprendi';
    return;
  }
  studyRunning = true;
  if (startBtn) startBtn.textContent = 'Pausa';
  studyInterval = setInterval(() => {
    if (studySecondsLeft > 0) {
      studySecondsLeft--;
      updateStudyUI();
    } else {
      advanceStudyPhase(true);
    }
  }, 1000);
};

window.skipStudyPhase = function() {
  advanceStudyPhase(false);
};

window.resetStudyTimer = function() {
  selectStudyPreset(studyPreset);
};

// ==========================================
// 5B. 6 RADIO STUDIO & PLAYLIST YOUTUBE
// ==========================================
const RADIO_STATIONS = [
  { name: '1. Lofi Girl • Beats to Study', sub: 'Radio Studio 24/7', embed: 'https://www.youtube.com/embed/jfKfPfyJRdk?rel=0' },
  { name: '2. Dark Academia • Chopin & Piano', sub: 'Classica Notturna', embed: 'https://www.youtube.com/embed/9E6b3swbnWg?rel=0' },
  { name: '3. Pioggia & Camino Scoppiettante', sub: 'Suoni Ambient', embed: 'https://www.youtube.com/embed/mPZkdNFkNps?rel=0' },
  { name: '4. Synthwave Radio • Chill Beats', sub: 'Focus & Coding', embed: 'https://www.youtube.com/embed/4xDzrJKXOOY?rel=0' },
  { name: '5. Brown Noise & Pioggia Profonda', sub: 'Zero Distrazioni ADHD', embed: 'https://www.youtube.com/embed/RqzGzwTY-6w?rel=0' },
  { name: '6. Rainy Jazz Café • Atmosfera', sub: 'Caffetteria Vintage', embed: 'https://www.youtube.com/embed/DSGyEsJ17cI?rel=0' }
];

function renderRadioStations() {
  const grid = document.getElementById('radio-stations-grid');
  if (!grid) return;
  grid.innerHTML = RADIO_STATIONS.map((st, i) => `
    <button type="button" class="radio-station-btn ${i === 0 ? 'active' : ''}" onclick="selectRadioStation(this, '${st.embed}')">
      <strong style="display:block; font-size:0.84rem; color:var(--rose-blush);">${st.name}</strong>
      <span class="muted-text" style="font-size:0.74rem;">${st.sub}</span>
    </button>
  `).join('');
}

window.selectRadioStation = function(btn, embedUrl) {
  document.querySelectorAll('.radio-station-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  const iframe = document.getElementById('bloom-yt-iframe');
  if (iframe) {
    const sep = embedUrl.includes('?') ? '&' : '?';
    iframe.src = `${embedUrl}${sep}autoplay=1`;
  }
};

function parseYouTubeEmbedUrl(rawUrl) {
  try {
    const url = new URL(rawUrl.trim());
    const listId = url.searchParams.get('list');
    if (listId) return `https://www.youtube.com/embed/videoseries?list=${encodeURIComponent(listId)}&autoplay=1`;

    let videoId = url.searchParams.get('v');
    if (!videoId && url.hostname.includes('youtu.be')) videoId = url.pathname.replace('/', '');
    if (!videoId && url.pathname.includes('/live/')) videoId = url.pathname.split('/live/')[1]?.split('/')[0];
    if (videoId) return `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0`;
  } catch (e) {}
  return null;
}

document.getElementById('custom-yt-form')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const input = document.getElementById('custom-yt-url');
  const embed = parseYouTubeEmbedUrl(input.value);
  if (!embed) {
    alert('Incolla un link YouTube valido (es. https://www.youtube.com/watch?v=... oppure .../playlist?list=...)');
    return;
  }
  document.querySelectorAll('.radio-station-btn').forEach(b => b.classList.remove('active'));
  const iframe = document.getElementById('bloom-yt-iframe');
  if (iframe) iframe.src = embed;
  input.value = '';
});

// ==========================================
// 5C. MEDITAZIONE SEPARATA (3 MODALITÀ + TRACCIA RILASSANTE DEDICATA)
// ==========================================
const MEDITATION_MODES = {
  reset: {
    mins: 5,
    badge: 'Campane 432Hz',
    kicker: 'MEDITAZIONE RESET • 5 MINUTI',
    guidance: 'Chiudi gli occhi, appoggia i piedi a terra e fai respiri lenti (4 secondi inspiro, 6 secondi espiro) per sciogliere lo stress immediato.',
    trackTitle: 'Campane Tibetane & Frequenza 432Hz',
    trackDesc: 'Suono cristallino a 432Hz abbinato alla modalità Reset di 5 minuti per azzerare il sovraccarico mentale.',
    embed: 'https://www.youtube.com/embed/1ZYbU82GVz4?rel=0',
    embedAutoplay: 'https://www.youtube.com/embed/1ZYbU82GVz4?autoplay=1&rel=0'
  },
  calma: {
    mins: 10,
    badge: 'Pioggia & Foresta',
    kicker: 'MEDITAZIONE CALMA • 10 MINUTI',
    guidance: 'Immagina di camminare in un bosco silenzioso sotto una pioggia leggera. Ad ogni espiro lascia scivolare via le tensioni dalle spalle.',
    trackTitle: 'Pioggia Dolce nella Foresta Notturna',
    trackDesc: 'Suoni naturali di pioggia e vento tra gli alberi abbinati alla modalità Calma di 10 minuti.',
    embed: 'https://www.youtube.com/embed/q76bMs-NwRk?rel=0',
    embedAutoplay: 'https://www.youtube.com/embed/q76bMs-NwRk?autoplay=1&rel=0'
  },
  profonda: {
    mins: 20,
    badge: 'Deep Ether Ambient',
    kicker: 'MEDITAZIONE PROFONDA • 20 MINUTI',
    guidance: 'Rilassa ogni muscolo dalla fronte fino ai piedi. Resta in ascolto silenzioso del respiro e delle intuizioni che emergono.',
    trackTitle: 'Musica Meditativa Profonda & Onde Theta',
    trackDesc: 'Atmosfera eterea lenta abbinata alla modalità Profonda di 20 minuti per introspezione e visualizzazione.',
    embed: 'https://www.youtube.com/embed/lFcSrYw-ARY?rel=0',
    embedAutoplay: 'https://www.youtube.com/embed/lFcSrYw-ARY?autoplay=1&rel=0'
  }
};

let activeMedMode = 'reset';
let medSecondsLeft = 5 * 60;
let medInterval = null;
let medRunning = false;

function updateMedDisplay() {
  const el = document.getElementById('med-timer-clock');
  if (!el) return;
  const mins = String(Math.floor(medSecondsLeft / 60)).padStart(2, '0');
  const secs = String(medSecondsLeft % 60).padStart(2, '0');
  el.textContent = `${mins}:${secs}`;
}

window.selectMeditationMode = function(modeKey, autoPlayTrack = false) {
  activeMedMode = modeKey;
  clearInterval(medInterval);
  medRunning = false;

  const startBtn = document.getElementById('med-start-btn');
  if (startBtn) startBtn.textContent = 'Inizia Meditazione';

  document.getElementById('med-mode-reset')?.classList.toggle('active', modeKey === 'reset');
  document.getElementById('med-mode-calma')?.classList.toggle('active', modeKey === 'calma');
  document.getElementById('med-mode-profonda')?.classList.toggle('active', modeKey === 'profonda');

  const cfg = MEDITATION_MODES[modeKey];
  medSecondsLeft = cfg.mins * 60;
  updateMedDisplay();

  const badgeEl = document.getElementById('med-sound-badge');
  const kickerEl = document.getElementById('med-kicker');
  const guideEl = document.getElementById('med-guidance-text');
  const trackTitleEl = document.getElementById('med-track-title');
  const trackDescEl = document.getElementById('med-track-desc');
  const iframe = document.getElementById('meditation-yt-iframe');

  if (badgeEl) badgeEl.textContent = cfg.badge;
  if (kickerEl) kickerEl.textContent = cfg.kicker;
  if (guideEl) guideEl.textContent = cfg.guidance;
  if (trackTitleEl) trackTitleEl.textContent = cfg.trackTitle;
  if (trackDescEl) trackDescEl.textContent = cfg.trackDesc;
  if (iframe) iframe.src = autoPlayTrack ? cfg.embedAutoplay : cfg.embed;
};

window.toggleMedTimer = function() {
  const startBtn = document.getElementById('med-start-btn');
  if (medRunning) {
    clearInterval(medInterval);
    medRunning = false;
    if (startBtn) startBtn.textContent = 'Riprendi';
    return;
  }

  playSoftBell();
  const cfg = MEDITATION_MODES[activeMedMode];
  const iframe = document.getElementById('meditation-yt-iframe');
  if (iframe && !iframe.src.includes('autoplay=1')) {
    iframe.src = cfg.embedAutoplay;
  }

  medRunning = true;
  if (startBtn) startBtn.textContent = 'Pausa';

  medInterval = setInterval(() => {
    if (medSecondsLeft > 0) {
      medSecondsLeft--;
      updateMedDisplay();
    } else {
      clearInterval(medInterval);
      medRunning = false;
      if (startBtn) startBtn.textContent = 'Inizia Meditazione';
      playSoftBell();
      alert('Meditazione completata. Bentornata nel presente.');
    }
  }, 1000);
};

window.resetMedTimer = function() {
  selectMeditationMode(activeMedMode, false);
};

// ==========================================
// 6. LIBRERIA, WATCHLIST & MEDIA TRACKER
// ==========================================
let mediaItems = [];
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

  mediaItems.unshift({ id: Date.now(), type, title, status, rating, quote });
  document.getElementById('media-title').value = '';
  document.getElementById('media-quote').value = '';

  if (typeof saveCloudBackupToDrive === 'function') await saveCloudBackupToDrive();
  renderMediaList();
});

window.deleteMediaItem = async function(id) {
  mediaItems = mediaItems.filter(m => m.id !== id);
  if (typeof saveCloudBackupToDrive === 'function') await saveCloudBackupToDrive();
  renderMediaList();
};

function renderMediaList() {
  const grid = document.getElementById('media-list-grid');
  if (!grid) return;

  const filtered = mediaItems.filter(m => currentMediaFilter === 'all' ? true : m.type === currentMediaFilter);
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
      ${m.quote ? `<p style="font-family:'Cormorant Garamond', serif; font-style:italic; font-size:1rem; color:var(--text-muted); border-top:1px dashed var(--border-soft); padding-top:0.45rem;">“${m.quote}”</p>` : ''}
    </div>
  `).join('');
}

// ==========================================
// INIZIALIZZAZIONE MODULI GRIMORIO, RUNE, STUDIO & MEDITAZIONE
// ==========================================
renderLunarSection();
renderCorrespondences();
renderRunesDeck();
renderRituals();
renderTarotSpreads();
renderTarotDeck();
selectStudyPreset('pomodoro');
renderRadioStations();
selectMeditationMode('reset', false);
renderMediaList();