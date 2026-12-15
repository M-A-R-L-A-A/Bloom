// ==========================================
// 1. TIMER STUDIO (3 MODALITÀ: POMODORO 25/5×5->15, DEEP 50/15, CUSTOM)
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
// 2. 6 RADIO STUDIO & PLAYLIST YOUTUBE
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
// 3. MEDITAZIONE SEPARATA (3 MODALITÀ + TRACCIA RILASSANTE DEDICATA)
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

selectStudyPreset('pomodoro');
renderRadioStations();
selectMeditationMode('reset', false);