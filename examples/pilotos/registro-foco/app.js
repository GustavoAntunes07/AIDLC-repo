export const STORAGE_KEY = 'registro-foco.sessions.v1';
const ENTRY_PREFIX = `${STORAGE_KEY}.entry.`;
const sessionRecords = new WeakMap();
const writerId = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
let lastTimestamp = 0;
let recordSequence = 0;

export function createSession(activity, minutes) {
  const name = typeof activity === 'string' ? activity.trim() : '';
  if (!name || name.length > 100) {
    throw new Error('Informe uma atividade com 1 a 100 caracteres.');
  }

  const duration = typeof minutes === 'number' || typeof minutes === 'string'
    ? Number(minutes)
    : NaN;
  if (!Number.isInteger(duration) || duration < 1 || duration > 1440) {
    throw new Error('Informe uma duração inteira entre 1 e 1440 minutos.');
  }
  return { activity: name, minutes: duration };
}

export function totalMinutes(sessions) {
  return sessions.reduce((total, session) => total + session.minutes, 0);
}

export function loadSessions(getStorage = () => globalThis.localStorage) {
  const sessions = [];
  let invalidContent = false;
  try {
    const storage = getStorage();
    const legacyContent = storage.getItem(STORAGE_KEY);
    if (legacyContent !== null) {
      try {
        const legacy = JSON.parse(legacyContent);
        if (!Array.isArray(legacy)) throw new Error('Invalid sessions');
        const validated = legacy.map(validateStoredSession);
        validated.forEach((session, index) => {
          sessionRecords.set(session, { id: `legacy-${index}`, createdAt: 0, persisted: true, legacy: true });
        });
        sessions.push(...validated);
      } catch {
        invalidContent = true;
      }
    }

    const keys = [];
    for (let index = 0; index < storage.length; index += 1) {
      const key = storage.key(index);
      if (key?.startsWith(ENTRY_PREFIX)) keys.push(key);
    }
    for (const key of new Set(keys)) {
      const content = storage.getItem(key);
      if (content === null) continue;
      try {
        const record = JSON.parse(content);
        if (!record || typeof record.id !== 'string' || key !== ENTRY_PREFIX + record.id ||
            !Number.isSafeInteger(record.createdAt) || record.createdAt < 1) {
          throw new Error('Invalid record');
        }
        const session = validateStoredSession(record.session);
        sessionRecords.set(session, { id: record.id, createdAt: record.createdAt, persisted: true, legacy: false });
        sessions.push(session);
      } catch {
        invalidContent = true;
      }
    }
    sessions.sort(compareSessions);
  } catch {
    return {
      sessions: sessions.sort(compareSessions),
      warning: 'Não foi possível ler os dados salvos. As novas sessões ficam disponíveis nesta página.'
    };
  }
  return {
    sessions,
    warning: invalidContent
      ? 'Há dados salvos inválidos. Os registros válidos estão disponíveis e você pode registrar novas sessões.'
      : ''
  };
}

export function saveSessions(getStorage, sessions) {
  // Assign once before accessing storage so failed writes keep stable identities.
  for (const session of sessions) {
    if (!sessionRecords.has(session)) {
      lastTimestamp = Math.max(Date.now(), lastTimestamp + 1);
      sessionRecords.set(session, {
        id: createRecordId(),
        createdAt: lastTimestamp,
        persisted: false,
        legacy: false
      });
    }
  }
  try {
    const storage = getStorage();
    for (const session of sessions) {
      const record = sessionRecords.get(session);
      if (record.persisted) continue;
      storage.setItem(ENTRY_PREFIX + record.id, JSON.stringify({
        id: record.id,
        createdAt: record.createdAt,
        session
      }));
      record.persisted = true;
    }
    return '';
  } catch {
    return 'Não foi possível salvar. As sessões continuam disponíveis nesta página e podem ser perdidas ao recarregar.';
  }
}

function createRecordId() {
  try {
    if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
    // Some browser origins expose crypto but restrict randomUUID.
  }
  recordSequence += 1;
  return `${writerId}-${recordSequence}`;
}

function validateStoredSession(session) {
  if (!session || typeof session.activity !== 'string' || typeof session.minutes !== 'number') {
    throw new Error('Invalid session');
  }
  return createSession(session.activity, session.minutes);
}

function compareSessions(first, second) {
  const left = sessionRecords.get(first);
  const right = sessionRecords.get(second);
  if (left.legacy && right.legacy) return 0;
  if (left.legacy) return -1;
  if (right.legacy) return 1;
  return left.createdAt - right.createdAt || left.id.localeCompare(right.id);
}

function mergeSessions(stored, local) {
  const unique = new Map();
  for (const session of [...stored, ...local]) {
    unique.set(sessionRecords.get(session).id, session);
  }
  return [...unique.values()].sort(compareSessions);
}

export function mountApp(documentRoot, getStorage = () => globalThis.localStorage) {
  const form = documentRoot.querySelector('#session-form');
  const activity = documentRoot.querySelector('#activity');
  const minutes = documentRoot.querySelector('#minutes');
  const list = documentRoot.querySelector('#sessions');
  const total = documentRoot.querySelector('#total');
  const empty = documentRoot.querySelector('#empty-state');
  const error = documentRoot.querySelector('#form-error');
  const warning = documentRoot.querySelector('#storage-warning');
  const confirmation = documentRoot.querySelector('#confirmation');
  const loaded = loadSessions(getStorage);
  let sessions = loaded.sessions;

  function showWarning(message) {
    warning.textContent = message;
    warning.hidden = !message;
  }

  function render() {
    list.replaceChildren();
    for (const session of sessions) {
      const row = documentRoot.createElement('li');
      const name = documentRoot.createElement('span');
      const duration = documentRoot.createElement('span');
      name.className = 'session-activity';
      name.textContent = session.activity;
      duration.className = 'session-duration';
      duration.textContent = formatMinutes(session.minutes);
      row.append(name, duration);
      list.append(row);
    }
    total.textContent = formatMinutes(totalMinutes(sessions));
    empty.hidden = sessions.length > 0;
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    error.hidden = true;
    error.textContent = '';
    confirmation.textContent = '';
    activity.removeAttribute('aria-invalid');
    minutes.removeAttribute('aria-invalid');
    let session;
    try {
      session = createSession(activity.value, minutes.value);
    } catch (validationError) {
      error.textContent = validationError.message;
      error.hidden = false;
      const invalidInput = activity.value.trim().length < 1 || activity.value.trim().length > 100
        ? activity
        : minutes;
      invalidInput.setAttribute('aria-invalid', 'true');
      invalidInput.focus();
      return;
    }

    sessions = [...sessions, session];
    const saveWarning = saveSessions(getStorage, sessions);
    const refreshed = loadSessions(getStorage);
    sessions = mergeSessions(refreshed.sessions, sessions);
    showWarning(saveWarning || refreshed.warning);
    render();
    form.reset();
    confirmation.textContent = 'Sessão registrada.';
    activity.focus();
  });

  showWarning(loaded.warning);
  render();
}

function formatMinutes(minutes) {
  return minutes === 1 ? '1 minuto' : `${minutes} minutos`;
}

if (typeof document !== 'undefined') mountApp(document);
