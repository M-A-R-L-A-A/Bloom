// ==========================================
// 1. LUNA DI OGGI: FASE LUNARE + SEGNO ZODIACALE + RITUALI
// ==========================================
const LUNAR_PHASES_GUIDE = [
  {
    name: 'Luna Nuova',
    icon: '🌑',
    meaning: 'È il momento del buio fertile e dei nuovi inizi. L’energia è rivolta verso l’interno: ideale per piantare intenzioni, chiudere un capitolo e progettare ciò che vuoi far crescere nelle prossime settimane.',
    actions: [
      'Scrivi 3 intenzioni chiare nel Diario per il nuovo ciclo lunare',
      'Purifica i tuoi mazzi di tarocchi e i cristalli con incenso o sale',
      'Concediti silenzio, riposo e riduci gli stimoli esterni'
    ]
  },
  {
    name: 'Luna Crescente',
    icon: '🌒',
    meaning: 'La luce torna a crescere e porta slancio, curiosità e coraggio. È la fase in cui le idee iniziano a prendere forma concreta e richiedono i primi passi pratici.',
    actions: [
      'Inizia un nuovo progetto di studio o una nuova abitudine',
      'Raccogli informazioni, appunti e risorse utili',
      'Fai una stesura a 3 carte per orientare le scelte della settimana'
    ]
  },
  {
    name: 'Primo Quarto',
    icon: '🌓',
    meaning: 'Fase di azione, decisione e superamento degli ostacoli. Potresti sentire attrito o dubbi: serve determinazione per correggere la rotta senza mollare.',
    actions: [
      'Affronta una task rimandata usando una sessione Focus da 25 minuti',
      'Prendi una decisione netta su ciò che non ti convince',
      'Rafforza la concentrazione con una tisana energizzante (rosmarino o menta)'
    ]
  },
  {
    name: 'Gibbosa Crescente',
    icon: '🌔',
    meaning: 'L’energia è quasi al culmine: è il tempo del perfezionamento, della revisione e dell’allineamento ai dettagli prima del raccolto.',
    actions: [
      'Rivedi gli appunti, rifinisci un lavoro o prepara una verifica',
      'Ascolta l’intuito: nota quali segnali o sogni si ripetono',
      'Prepara l’altare o la scrivania eliminando il disordine superfluo'
    ]
  },
  {
    name: 'Luna Piena',
    icon: '🌕',
    meaning: 'Massima illuminazione, emotività intensa e rivelazione. Tutto ciò che era nascosto viene a galla: è il momento della gratitudine, della celebrazione e del rilascio.',
    actions: [
      'Prepara Acqua di Luna lasciando una bottiglia di vetro sul davanzale',
      'Fai una stesura completa (Croce Celtica o Ferro di Cavallo)',
      'Scrivi ciò che vuoi lasciare andare e ringrazia per i traguardi raggiunti'
    ]
  },
  {
    name: 'Gibbosa Calante',
    icon: '🌖',
    meaning: 'Dopo il picco della Luna Piena arriva il momento di condividere ciò che hai imparato, integrare le intuizioni e rallentare il ritmo.',
    actions: [
      'Condividi idee, appunti o riflessioni con qualcuno di fidato',
      'Dedica tempo alla lettura o a un film nella tua Watchlist',
      'Rifletti sui messaggi ricevuti nelle ultime estrazioni dei tarocchi'
    ]
  },
  {
    name: 'Ultimo Quarto',
    icon: '🌗',
    meaning: 'Fase di pulizia, distacco e chiusura. È il momento perfetto per tagliare rami secchi, liberare spazio mentale e lasciare andare vecchie abitudini.',
    actions: [
      'Fai decluttering digitale o riordina la camera e lo zaino',
      'Chiudi le questioni in sospeso ed evita di iniziare nuovi impegni',
      'Fai un bagno o una doccia purificante con lavanda o sale'
    ]
  },
  {
    name: 'Luna Calante (Balsamica)',
    icon: '🌘',
    meaning: 'Energia di resa, introspezione profonda e recupero. La Luna si ritira nel buio per rigenerarsi: ascolta il corpo e proteggi le tue energie.',
    actions: [
      'Usa la modalità Meditazione per 10 minuti di respiro profondo',
      'Annota i sogni appena sveglia sul quaderno',
      'Riposa senza sensi di colpa e prepara il terreno per la prossima Luna Nuova'
    ]
  }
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

  // Calcolo longitudine eclittica lunare approssimata (precisione entro ~1-2°)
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
  {
    id: 'daily',
    name: '1. Carta del Giorno',
    cardsCount: 1,
    when: 'Ogni mattina o prima di iniziare a studiare per cogliere l’energia dominante della giornata.',
    positions: ['1. L’energia guida e il consiglio centrale di oggi'],
    diagramHtml: `<div style="display:flex; justify-content:center;"><div class="tarot-card-slot"><strong>I</strong><span style="font-size:0.6rem;">Guida</span></div></div>`
  },
  {
    id: 'ppf',
    name: '2. Passato • Presente • Futuro',
    cardsCount: 3,
    when: 'Per capire l’evoluzione di una situazione scolastica, personale o relazionale nel tempo.',
    positions: [
      '1. Passato: ciò che ha generato la situazione attuale',
      '2. Presente: dove ti trovi adesso e cosa stai vivendo',
      '3. Futuro prossimo: la direzione verso cui stai andando'
    ],
    diagramHtml: `
      <div style="display:flex; gap:14px; justify-content:center; align-items:center;">
        <div class="tarot-card-slot"><strong>I</strong><span style="font-size:0.58rem;">Passato</span></div>
        <div class="tarot-card-slot"><strong>II</strong><span style="font-size:0.58rem;">Presente</span></div>
        <div class="tarot-card-slot"><strong>III</strong><span style="font-size:0.58rem;">Futuro</span></div>
      </div>`
  },
  {
    id: 'mcs',
    name: '3. Mente • Corpo • Spirito',
    cardsCount: 3,
    when: 'Quando ti senti sovraccarica o confusa e vuoi fare un check-in interiore completo.',
    positions: [
      '1. Mente: pensieri dominanti, blocchi mentali o chiarezza',
      '2. Corpo: livello di energia fisica e bisogni pratici',
      '3. Spirito: intuizione profonda e messaggio dell’anima'
    ],
    diagramHtml: `
      <div style="display:flex; flex-direction:column; align-items:center; gap:10px;">
        <div class="tarot-card-slot"><strong>III</strong><span style="font-size:0.58rem;">Spirito</span></div>
        <div style="display:flex; gap:28px;">
          <div class="tarot-card-slot"><strong>I</strong><span style="font-size:0.58rem;">Mente</span></div>
          <div class="tarot-card-slot"><strong>II</strong><span style="font-size:0.58rem;">Corpo</span></div>
        </div>
      </div>`
  },
  {
    id: 'choice',
    name: '4. La Scelta tra Due Strade',
    cardsCount: 5,
    when: 'Quando sei indecisa tra due opzioni (es. due progetti, due decisioni o due percorsi).',
    positions: [
      '1. Il cuore del dilemma attuale',
      '2. Energia e sviluppo della Strada A',
      '3. Conseguenza / esito della Strada A',
      '4. Energia e sviluppo della Strada B',
      '5. Conseguenza / esito della Strada B'
    ],
    diagramHtml: `
      <div style="display:flex; flex-direction:column; align-items:center; gap:10px;">
        <div style="display:flex; gap:64px;">
          <div class="tarot-card-slot"><strong>III</strong><span style="font-size:0.55rem;">Esito A</span></div>
          <div class="tarot-card-slot"><strong>V</strong><span style="font-size:0.55rem;">Esito B</span></div>
        </div>
        <div style="display:flex; gap:34px;">
          <div class="tarot-card-slot"><strong>II</strong><span style="font-size:0.55rem;">Strada A</span></div>
          <div class="tarot-card-slot"><strong>IV</strong><span style="font-size:0.55rem;">Strada B</span></div>
        </div>
        <div class="tarot-card-slot"><strong>I</strong><span style="font-size:0.55rem;">Scelta</span></div>
      </div>`
  },
  {
    id: 'horseshoe',
    name: '5. Il Ferro di Cavallo (7 Carte)',
    cardsCount: 7,
    when: 'Per analizzare in profondità una situazione complessa con ostacoli e fattori nascosti.',
    positions: [
      '1. Passato recente',
      '2. Situazione presente',
      '3. Influenze nascoste o inattese',
      '4. Ostacoli da affrontare',
      '5. Ambiente e persone intorno a te',
      '6. Azione migliore da compiere',
      '7. Esito probabile'
    ],
    diagramHtml: `
      <div style="display:grid; grid-template-columns:repeat(5, 52px); gap:8px; justify-items:center; align-items:center;">
        <div class="tarot-card-slot" style="width:48px; height:76px;"><strong>I</strong></div>
        <div></div>
        <div class="tarot-card-slot" style="width:48px; height:76px;"><strong>IV</strong></div>
        <div></div>
        <div class="tarot-card-slot" style="width:48px; height:76px;"><strong>VII</strong></div>
        <div class="tarot-card-slot" style="width:48px; height:76px;"><strong>II</strong></div>
        <div class="tarot-card-slot" style="width:48px; height:76px;"><strong>III</strong></div>
        <div></div>
        <div class="tarot-card-slot" style="width:48px; height:76px;"><strong>V</strong></div>
        <div class="tarot-card-slot" style="width:48px; height:76px;"><strong>VI</strong></div>
      </div>`
  },
  {
    id: 'celtic',
    name: '6. La Croce Celtica (10 Carte)',
    cardsCount: 10,
    when: 'La stesura tradizionale più completa per una visione totale di una grande questione di vita.',
    positions: [
      '1. Il Presente (il cuore della questione)',
      '2. L’Ostacolo / Ciò che attraversa la situazione',
      '3. La Radice (inconscio e base del problema)',
      '4. Il Passato recente che sta sfumando',
      '5. Il Coronamento (ciò a cui aspiri / potenziale)',
      '6. Il Futuro immediato',
      '7. Tu stessa (atteggiamento ed energia personale)',
      '8. L’Ambiente esterno e gli altri',
      '9. Speranze e timori',
      '10. Sintesi ed esito finale'
    ],
    diagramHtml: `
      <div style="display:flex; gap:20px; align-items:center; justify-content:center;">
        <div style="display:grid; grid-template-columns:repeat(3, 52px); gap:6px; justify-items:center; align-items:center;">
          <div></div><div class="tarot-card-slot" style="width:46px; height:72px;"><strong>V</strong></div><div></div>
          <div class="tarot-card-slot" style="width:46px; height:72px;"><strong>IV</strong></div>
          <div style="position:relative; width:46px; height:72px;">
            <div class="tarot-card-slot" style="width:46px; height:72px;"><strong>I</strong></div>
            <div class="tarot-card-slot crossed" style="width:42px; height:64px; position:absolute; top:4px; left:2px;"><strong>II</strong></div>
          </div>
          <div class="tarot-card-slot" style="width:46px; height:72px;"><strong>VI</strong></div>
          <div></div><div class="tarot-card-slot" style="width:46px; height:72px;"><strong>III</strong></div><div></div>
        </div>
        <div style="display:flex; flex-direction:column; gap:5px;">
          <div class="tarot-card-slot" style="width:44px; height:56px;"><strong>X</strong></div>
          <div class="tarot-card-slot" style="width:44px; height:56px;"><strong>IX</strong></div>
          <div class="tarot-card-slot" style="width:44px; height:56px;"><strong>VIII</strong></div>
          <div class="tarot-card-slot" style="width:44px; height:56px;"><strong>VII</strong></div>
        </div>
      </div>`
  }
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
// 5. TIMER STUDIO & MEDITAZIONE + 6 RADIO + YOUTUBE
// ==========================================
let timerMode = 'study';
let timerSecondsLeft = 25 * 60;
let timerInterval = null;
let timerRunning = false;

const TIMER_CONFIG = {
  study: {
    kicker: 'SESSIONE DI STUDIO • FOCUS',
    guidance: 'Scegli un blocco di tempo, avvia la radio in sottofondo e concentrati su un solo obiettivo.',
    presets: [
      { label: '15 min (Micro-start)', mins: 15 },
      { label: '25 min (Pomodoro)', mins: 25 },
      { label: '50 min (Deep Work)', mins: 50 }
    ]
  },
  meditate: {
    kicker: 'MEDITAZIONE & RESPIRO • CALMA',
    guidance: 'Chiudi gli occhi, rallenta il respiro e lascia andare il rumore mentale. Al termine suonerà una campana dolce.',
    presets: [
      { label: '5 min (Reset)', mins: 5 },
      { label: '10 min (Calma)', mins: 10 },
      { label: '20 min (Profonda)', mins: 20 }
    ]
  }
};

function playSoftBell() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(528, ctx.currentTime);
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.5);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 2.5);
  } catch (e) {}
}

function updateTimerDisplay() {
  const el = document.getElementById('focus-timer-clock');
  if (!el) return;
  const mins = String(Math.floor(timerSecondsLeft / 60)).padStart(2, '0');
  const secs = String(timerSecondsLeft % 60).padStart(2, '0');
  el.textContent = `${mins}:${secs}`;
}

window.setTimerMode = function(mode) {
  timerMode = mode;
  clearInterval(timerInterval);
  timerRunning = false;
  const startBtn = document.getElementById('timer-start-btn');
  if (startBtn) startBtn.textContent = 'Avvia Sessione';

  document.getElementById('mode-study-btn')?.classList.toggle('active', mode === 'study');
  document.getElementById('mode-meditate-btn')?.classList.toggle('active', mode === 'meditate');

  const cfg = TIMER_CONFIG[mode];
  document.getElementById('timer-mode-kicker').textContent = cfg.kicker;
  document.getElementById('timer-guidance-text').textContent = cfg.guidance;

  const presetsEl = document.getElementById('timer-presets');
  if (presetsEl) {
    presetsEl.innerHTML = cfg.presets.map((p, idx) => `
      <button class="filter-chip ${idx === 1 ? 'active' : ''}" onclick="setTimerPreset(this, ${p.mins})">${p.label}</button>
    `).join('');
  }

  timerSecondsLeft = cfg.presets[1].mins * 60;
  updateTimerDisplay();
};

window.setTimerPreset = function(btn, mins) {
  clearInterval(timerInterval);
  timerRunning = false;
  const startBtn = document.getElementById('timer-start-btn');
  if (startBtn) startBtn.textContent = 'Avvia Sessione';
  document.querySelectorAll('#timer-presets .filter-chip').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  timerSecondsLeft = mins * 60;
  updateTimerDisplay();
};

window.toggleFocusTimer = function() {
  const startBtn = document.getElementById('timer-start-btn');
  if (timerRunning) {
    clearInterval(timerInterval);
    timerRunning = false;
    if (startBtn) startBtn.textContent = 'Riprendi';
    return;
  }

  if (timerMode === 'meditate') playSoftBell();
  timerRunning = true;
  if (startBtn) startBtn.textContent = 'Pausa';

  timerInterval = setInterval(() => {
    if (timerSecondsLeft > 0) {
      timerSecondsLeft--;
      updateTimerDisplay();
    } else {
      clearInterval(timerInterval);
      timerRunning = false;
      if (startBtn) startBtn.textContent = 'Avvia Sessione';
      playSoftBell();
      alert(timerMode === 'study' ? 'Sessione di studio completata! Fai una piccola pausa.' : 'Meditazione completata. Bentornata nel presente.');
    }
  }, 1000);
};

window.resetFocusTimer = function() {
  setTimerMode(timerMode);
};

const RADIO_STATIONS = [
  { name: '1. Lofi Girl • Beats to Study', sub: 'Live 24/7 Studio', embed: '[https://www.youtube.com/embed/jfKfPfyJRdk?autoplay=1&rel=0](https://www.youtube.com/embed/jfKfPfyJRdk?autoplay=1&rel=0)' },
  { name: '2. Dark Academia Classical', sub: 'Pianoforte & Archi Notturni', embed: '[https://www.youtube.com/embed/4Tr0otuiQuU?autoplay=1&rel=0](https://www.youtube.com/embed/4Tr0otuiQuU?autoplay=1&rel=0)' },
  { name: '3. Pioggia & Camino Scoppiettante', sub: 'Suoni Ambient Rilassanti', embed: '[https://www.youtube.com/embed/mPZkdNFkNps?autoplay=1&rel=0](https://www.youtube.com/embed/mPZkdNFkNps?autoplay=1&rel=0)' },
  { name: '4. Synthwave & Chill Beats', sub: 'Focus Serale & Coding', embed: '[https://www.youtube.com/embed/4xDzrJKXOOY?autoplay=1&rel=0](https://www.youtube.com/embed/4xDzrJKXOOY?autoplay=1&rel=0)' },
  { name: '5. Meditazione 432Hz • Campane', sub: 'Rilassamento & Respiro', embed: '[https://www.youtube.com/embed/1ZYbU82GVz4?autoplay=1&rel=0](https://www.youtube.com/embed/1ZYbU82GVz4?autoplay=1&rel=0)' },
  { name: '6. Vintage Rainy Jazz Café', sub: 'Atmosfera Caffetteria', embed: '[https://www.youtube.com/embed/DSGyEsJ17cI?autoplay=1&rel=0](https://www.youtube.com/embed/DSGyEsJ17cI?autoplay=1&rel=0)' }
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
  btn.classList.add('active');
  const iframe = document.getElementById('bloom-yt-iframe');
  if (iframe) iframe.src = embedUrl;
};

function parseYouTubeEmbedUrl(rawUrl) {
  try {
    const url = new URL(rawUrl.trim());
    const listId = url.searchParams.get('list');
    if (listId) return `[https://www.youtube.com/embed/videoseries?list=$](https://www.youtube.com/embed/videoseries?list=$){encodeURIComponent(listId)}&autoplay=1`;

    let videoId = url.searchParams.get('v');
    if (!videoId && url.hostname.includes('youtu.be')) {
      videoId = url.pathname.replace('/', '');
    }
    if (!videoId && url.pathname.includes('/live/')) {
      videoId = url.pathname.split('/live/')[1]?.split('/')[0];
    }
    if (videoId) return `[https://www.youtube.com/embed/$](https://www.youtube.com/embed/$){encodeURIComponent(videoId)}?autoplay=1&rel=0`;
  } catch (e) {}
  return null;
}

document.getElementById('custom-yt-form')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const input = document.getElementById('custom-yt-url');
  const embed = parseYouTubeEmbedUrl(input.value);
  if (!embed) {
    alert('Incolla un link YouTube valido (es. [https://www.youtube.com/watch?v=](https://www.youtube.com/watch?v=)... oppure .../playlist?list=...)');
    return;
  }
  document.querySelectorAll('.radio-station-btn').forEach(b => b.classList.remove('active'));
  const iframe = document.getElementById('bloom-yt-iframe');
  if (iframe) iframe.src = embed;
  input.value = '';
});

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
// INIZIALIZZAZIONE MODULI GRIMORIO & FOCUS
// ==========================================
renderLunarSection();
renderRituals();
renderTarotSpreads();
renderTarotDeck();
setTimerMode('study');
renderRadioStations();
renderMediaList();