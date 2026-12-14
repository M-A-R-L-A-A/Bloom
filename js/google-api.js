const CLIENT_ID = '817348760612-3vlohdpe8n16jp6qlv0ctp7r2m8b9hko.apps.googleusercontent.com';
const API_KEY = 'AIzaSyB2ztKGR19TqGsJPpB_4WGhNE1POHob0xs';

const DISCOVERY_DOCS = [
  'https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest',
  'https://www.googleapis.com/discovery/v1/apis/tasks/v1/rest',
  'https://www.googleapis.com/discovery/v1/apis/drive/v3/rest'
];

const SCOPES = [
  'https://www.googleapis.com/auth/calendar.events',
  'https://www.googleapis.com/auth/calendar.readonly',
  'https://www.googleapis.com/auth/tasks',
  'https://www.googleapis.com/auth/drive.file'
].join(' ');

let tokenClient = null;
let gapiInited = false;
let gisInited = false;
let driveBackupFileId = null;
let isUserAuthenticated = false;

function clearAllLocalSessionData() {
  isUserAuthenticated = false;
  driveBackupFileId = null;
  localStorage.clear();
  sessionStorage.clear();
  if (window.indexedDB) {
    indexedDB.deleteDatabase('BloomPlannerDB');
  }
}

function initGoogleServices() {
  if (!gapiInited && typeof gapi !== 'undefined') {
    gapi.load('client', async () => {
      try {
        await gapi.client.init({
          apiKey: API_KEY,
          discoveryDocs: DISCOVERY_DOCS,
        });
        gapiInited = true;
      } catch (err) {
        console.error('Errore init GAPI:', err);
      }
    });
  }

  if (!gisInited && typeof google !== 'undefined' && google.accounts) {
    tokenClient = google.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID,
      scope: SCOPES,
      callback: '',
    });
    gisInited = true;
  }
}

window.addEventListener('DOMContentLoaded', () => {
  clearAllLocalSessionData();
  initGoogleServices();
});

window.addEventListener('load', () => {
  initGoogleServices();
});

window.handleGoogleAuth = function() {
  initGoogleServices();
  const statusEl = document.getElementById('auth-gate-status');

  if (!gisInited || !tokenClient) {
    if (statusEl) statusEl.textContent = 'Libreria Google non ancora pronta. Controlla la connessione e riprova.';
    return;
  }

  if (statusEl) statusEl.textContent = 'Accesso in corso...';

  tokenClient.callback = async (resp) => {
    if (resp.error !== undefined) {
      if (statusEl) statusEl.textContent = 'Accesso annullato o non riuscito.';
      return;
    }

    isUserAuthenticated = true;
    if (gapiInited && gapi.client) {
      gapi.client.setToken({ access_token: resp.access_token });
    }
    if (statusEl) statusEl.textContent = 'Caricamento del tuo archivio personale...';

    if (typeof resetAppStateToEmpty === 'function') {
      resetAppStateToEmpty();
    }

    await fullGoogleSync();

    const gate = document.getElementById('auth-gate-screen');
    if (gate) gate.style.display = 'none';
  };

  tokenClient.requestAccessToken({ prompt: 'select_account' });
};

window.handleGoogleAuth = function() {
  const statusEl = document.getElementById('auth-gate-status');
  if (!gisInited || !tokenClient || !gapiInited) {
    if (statusEl) statusEl.textContent = 'Caricamento servizi Google in corso, riprova tra un attimo...';
    return;
  }

  if (statusEl) statusEl.textContent = 'Accesso in corso...';

  tokenClient.callback = async (resp) => {
    if (resp.error !== undefined) {
      if (statusEl) statusEl.textContent = 'Accesso annullato o non riuscito.';
      return;
    }

    isUserAuthenticated = true;
    gapi.client.setToken({ access_token: resp.access_token });
    if (statusEl) statusEl.textContent = 'Caricamento del tuo archivio personale...';

    // Reset completo in memoria prima di caricare solo i dati di questo account
    if (typeof resetAppStateToEmpty === 'function') {
      resetAppStateToEmpty();
    }

    await fullGoogleSync();

    // Nasconde la schermata di login e mostra Bloom
    const gate = document.getElementById('auth-gate-screen');
    if (gate) gate.style.display = 'none';
  };

  tokenClient.requestAccessToken({ prompt: 'select_account' });
};

window.logoutGoogleAccount = function() {
  const token = gapi.client ? gapi.client.getToken() : null;
  if (token && token.access_token && google.accounts && google.accounts.oauth2) {
    google.accounts.oauth2.revoke(token.access_token, () => {});
  }
  clearAllLocalSessionData();
  window.location.reload();
};

async function fullGoogleSync() {
  if (!isUserAuthenticated) return;
  await loadCloudBackupFromDrive();
  await syncGoogleTasks();
  await syncGoogleCalendars();
}

// ==========================================
// GOOGLE DRIVE: ARCHIVIO PERSONALE PRIVATO
// ==========================================
async function findDriveBackupFile() {
  if (driveBackupFileId) return driveBackupFileId;
  try {
    const res = await gapi.client.drive.files.list({
      q: "name = 'bloom_planner_backup.json' and trashed = false",
      fields: 'files(id, name)',
      spaces: 'drive'
    });
    const files = res.result.files || [];
    if (files.length > 0) {
      driveBackupFileId = files[0].id;
      return driveBackupFileId;
    }
  } catch (err) {
    console.error('Errore ricerca file Drive:', err);
  }
  return null;
}

window.loadCloudBackupFromDrive = async function() {
  if (!isUserAuthenticated || !gapi.client.getToken()) return;
  try {
    const fileId = await findDriveBackupFile();
    if (!fileId) {
      // Prima volta che questo account accede: crea subito il suo file vuoto su Drive
      await saveCloudBackupToDrive();
      return;
    }

    const token = gapi.client.getToken().access_token;
    const response = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) return;

    const cloudData = await response.json();
    if (typeof applyCloudBackup === 'function') {
      applyCloudBackup(cloudData);
    }
  } catch (err) {
    console.error('Errore lettura da Drive:', err);
  }
};

window.saveCloudBackupToDrive = async function() {
  if (!isUserAuthenticated || !gapi.client.getToken() || typeof getLocalBackupPayload !== 'function') return;

  try {
    const payload = getLocalBackupPayload();
    const fileContent = JSON.stringify(payload);
    const token = gapi.client.getToken().access_token;
    let fileId = await findDriveBackupFile();

    if (fileId) {
      await fetch(`https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: fileContent
      });
    } else {
      const metadata = {
        name: 'bloom_planner_backup.json',
        mimeType: 'application/json'
      };
      const form = new FormData();
      form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
      form.append('file', new Blob([fileContent], { type: 'application/json' }));

      const createRes = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: form
      });
      if (createRes.ok) {
        const created = await createRes.json();
        driveBackupFileId = created.id;
      }
    }
  } catch (err) {
    console.error('Errore salvataggio su Drive:', err);
  }
};

// ==========================================
// GOOGLE TASKS & GOOGLE CALENDAR
// ==========================================
async function syncGoogleTasks() {
  if (!isUserAuthenticated) return;
  try {
    const response = await gapi.client.tasks.tasks.list({
      tasklist: '@default',
      showCompleted: false,
      maxResults: 25
    });

    const items = response.result.items || [];
    tasks = items.map(item => ({
      id: item.id,
      text: item.title,
      category: detectCategory(item.title),
      done: item.status === 'completed',
      isGoogle: true
    }));
    renderTasks();
  } catch (err) {
    console.error('Errore Google Tasks:', err);
  }
}

async function createGoogleTask(title) {
  if (!isUserAuthenticated || !gapi.client.getToken()) return null;
  try {
    const res = await gapi.client.tasks.tasks.insert({
      tasklist: '@default',
      resource: { title: title }
    });
    return res.result.id;
  } catch (err) {
    console.error('Errore creazione task:', err);
    return null;
  }
}

async function completeGoogleTask(taskId, isDone) {
  if (!isUserAuthenticated || !gapi.client.getToken()) return;
  try {
    await gapi.client.tasks.tasks.patch({
      tasklist: '@default',
      task: taskId,
      resource: { status: isDone ? 'completed' : 'needsAction' }
    });
  } catch (err) {
    console.error('Errore aggiornamento task:', err);
  }
}

async function syncGoogleCalendars() {
  if (!isUserAuthenticated) return;
  try {
    const calListRes = await gapi.client.calendar.calendarList.list();
    const calendars = calListRes.result.items || [];

    const now = new Date();
    const startRange = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endRange = new Date(now.getFullYear(), now.getMonth() + 2, 0, 23, 59, 59);

    let allEvents = [];

    for (const cal of calendars) {
      const name = cal.summary.toLowerCase();
      let type = 'personale';
      if (name.includes('scuola')) type = 'scuola';
      else if (name.includes('verific') || name.includes('compit')) type = 'verifica';
      else if (name.includes('festiv') || name.includes('holiday')) type = 'festivo';
      else if (!cal.primary) continue;

      const eventsRes = await gapi.client.calendar.events.list({
        calendarId: cal.id,
        timeMin: startRange.toISOString(),
        timeMax: endRange.toISOString(),
        singleEvents: true,
        orderBy: 'startTime'
      });

      const events = (eventsRes.result.items || []).map(ev => ({
        id: ev.id,
        title: ev.summary || '(Senza titolo)',
        start: ev.start.dateTime || ev.start.date,
        type: type,
        isGoogle: true
      }));

      allEvents = allEvents.concat(events);
    }

    if (typeof mergeGoogleEvents === 'function') {
      mergeGoogleEvents(allEvents);
    }
  } catch (err) {
    console.error('Errore Google Calendar:', err);
  }
}

async function createGoogleCalendarEvent(title, dateStr, timeStr, type) {
  if (!isUserAuthenticated || !gapi.client.getToken()) return false;
  try {
    const calListRes = await gapi.client.calendar.calendarList.list();
    const calendars = calListRes.result.items || [];

    let targetCalId = 'primary';
    for (const cal of calendars) {
      const name = cal.summary.toLowerCase();
      if (type === 'scuola' && name.includes('scuola')) {
        targetCalId = cal.id;
        break;
      }
      if (type === 'verifica' && (name.includes('verific') || name.includes('compit'))) {
        targetCalId = cal.id;
        break;
      }
      if (type === 'personale' && cal.primary) {
        targetCalId = cal.id;
        break;
      }
    }

    const resource = { summary: title };
    if (timeStr) {
      const startObj = new Date(`${dateStr}T${timeStr}:00`);
      const endObj = new Date(startObj.getTime() + 60 * 60 * 1000);
      resource.start = { dateTime: startObj.toISOString() };
      resource.end = { dateTime: endObj.toISOString() };
    } else {
      resource.start = { date: dateStr };
      resource.end = { date: dateStr };
    }

    await gapi.client.calendar.events.insert({
      calendarId: targetCalId,
      resource: resource
    });
    return true;
  } catch (err) {
    console.error('Errore salvataggio evento su Google:', err);
    return false;
  }
}

function detectCategory(text) {
  const lower = text.toLowerCase();
  if (lower.includes('verifica') || lower.includes('interrogazione')) return 'verifica';
  if (lower.includes('studiare') || lower.includes('compiti') || lower.includes('scuola')) return 'scuola';
  return 'personale';
}