const CLIENT_ID = '817348760612-3vlohdpe8n16jp6qlv0ctp7r2m8b9hko.apps.googleusercontent.com';
const API_KEY = 'AIzaSyB2ztKGR19TqGsJPpB_4WGhNE1POHob0xs';

const DISCOVERY_DOCS = [
  'https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest',
  'https://www.googleapis.com/discovery/v1/apis/tasks/v1/rest'
];

const SCOPES = 'https://www.googleapis.com/auth/calendar.readonly https://www.googleapis.com/auth/tasks';

let tokenClient = null;
let gapiInited = false;
let gisInited = false;

window.addEventListener('load', () => {
  if (typeof gapi !== 'undefined') {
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

  if (typeof google !== 'undefined' && google.accounts) {
    tokenClient = google.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID,
      scope: SCOPES,
      callback: '',
    });
    gisInited = true;
  }
});

window.handleGoogleAuth = function() {
  if (!gisInited || !tokenClient) {
    alert('Google non è ancora pronto o è bloccato dal browser. Riprova tra 2 secondi.');
    return;
  }

  tokenClient.callback = async (resp) => {
    if (resp.error !== undefined) {
      alert('Errore login Google: ' + resp.error);
      return;
    }

    const syncBtn = document.getElementById('google-sync-btn');
    if (syncBtn) {
      syncBtn.textContent = 'Google Collegato ✓';
      syncBtn.style.borderColor = '#8fa399';
      syncBtn.style.color = '#8fa399';
    }

    if (gapiInited) {
      await syncGoogleTasks();
      await syncGoogleCalendars();
    }
  };

  if (!gapiInited || gapi.client.getToken() === null) {
    tokenClient.requestAccessToken({ prompt: 'consent' });
  } else {
    tokenClient.requestAccessToken({ prompt: '' });
  }
};

async function syncGoogleTasks() {
  try {
    const response = await gapi.client.tasks.tasks.list({
      tasklist: '@default',
      showCompleted: false,
      maxResults: 20
    });

    const items = response.result.items || [];
    if (items.length > 0) {
      tasks = items.map(item => ({
        id: item.id,
        text: item.title,
        category: detectCategory(item.title),
        done: item.status === 'completed',
        isGoogle: true
      }));
      saveAndRender();
    }
  } catch (err) {
    console.error('Errore Google Tasks:', err);
  }
}

async function createGoogleTask(title) {
  if (!gapiInited || !gapi.client.getToken()) return null;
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
  if (!gapiInited || !gapi.client.getToken()) return;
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
  try {
    const calListRes = await gapi.client.calendar.calendarList.list();
    const calendars = calListRes.result.items || [];

    const now = new Date();
    const dayOfWeek = now.getDay() === 0 ? 7 : now.getDay();
    const monday = new Date(now);
    monday.setDate(now.getDate() - dayOfWeek + 1);
    monday.setHours(0, 0, 0, 0);

    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    sunday.setHours(23, 59, 59, 999);

    let allEvents = [];

    for (const cal of calendars) {
      const name = cal.summary.toLowerCase();
      let type = 'personale';
      if (name.includes('scuola')) type = 'scuola';
      else if (name.includes('verific') || name.includes('compit')) type = 'verifica';
      else if (!cal.primary) continue;

      const eventsRes = await gapi.client.calendar.events.list({
        calendarId: cal.id,
        timeMin: monday.toISOString(),
        timeMax: sunday.toISOString(),
        singleEvents: true,
        orderBy: 'startTime'
      });

      const events = (eventsRes.result.items || []).map(ev => ({
        title: ev.summary || '(Senza titolo)',
        start: ev.start.dateTime || ev.start.date,
        type: type
      }));

      allEvents = allEvents.concat(events);
    }

    renderWeeklyCalendar(allEvents);
    renderUpcomingWidget(allEvents);
  } catch (err) {
    console.error('Errore Google Calendar:', err);
  }
}

function detectCategory(text) {
  const lower = text.toLowerCase();
  if (lower.includes('verifica') || lower.includes('interrogazione')) return 'verifica';
  if (lower.includes('studiare') || lower.includes('compiti') || lower.includes('scuola')) return 'scuola';
  return 'personale';
}


async function createGoogleCalendarEvent(title, dateStr, timeStr, type) {
  if (!gapiInited || !gapi.client.getToken()) return;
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
    }

    const resource = { summary: title };
    if (timeStr) {
      const startIso = `${dateStr}T${timeStr}:00`;
      const endDate = new Date(new Date(startIso).getTime() + 60 * 60 * 1000);
      resource.start = { dateTime: new Date(startIso).toISOString() };
      resource.end = { dateTime: endDate.toISOString() };
    } else {
      resource.start = { date: dateStr };
      resource.end = { date: dateStr };
    }

    await gapi.client.calendar.events.insert({
      calendarId: targetCalId,
      resource: resource
    });
  } catch (err) {
    console.error('Errore salvataggio evento su Google:', err);
  }
}