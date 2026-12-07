import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import {
  createSession,
  loadSessions,
  mountApp,
  saveSessions,
  STORAGE_KEY,
  totalMinutes
} from './app.js';

function createMemoryStorage(initialValue = null) {
  const values = new Map();
  if (initialValue !== null) values.set(STORAGE_KEY, initialValue);
  return {
    get length() {
      return values.size;
    },
    key(index) {
      return [...values.keys()][index] ?? null;
    },
    getItem(key) {
      return values.has(key) ? values.get(key) : null;
    },
    setItem(key, value) {
      values.set(key, value);
    }
  };
}

function createDocument() {
  class Element {
    children = [];
    listeners = new Map();
    attributes = new Map();
    hidden = false;
    textContent = '';
    value = '';

    addEventListener(name, listener) {
      this.listeners.set(name, listener);
    }

    append(...elements) {
      this.children.push(...elements);
    }

    replaceChildren(...elements) {
      this.children = elements;
    }

    setAttribute(name, value) {
      this.attributes.set(name, value);
    }

    removeAttribute(name) {
      this.attributes.delete(name);
    }

    focus() {
      this.ownerDocument.activeElement = this;
    }

    reset() {
      this.ownerDocument.elements.get('#activity').value = '';
      this.ownerDocument.elements.get('#minutes').value = '';
    }

    submit() {
      this.listeners.get('submit')({ preventDefault() {} });
    }
  }

  const documentRoot = {
    activeElement: null,
    elements: new Map(),
    createElement() {
      const element = new Element();
      element.ownerDocument = documentRoot;
      return element;
    },
    querySelector(selector) {
      return documentRoot.elements.get(selector);
    }
  };

  for (const selector of [
    '#session-form', '#activity', '#minutes', '#sessions', '#total',
    '#empty-state', '#form-error', '#storage-warning', '#confirmation'
  ]) {
    const element = documentRoot.createElement();
    documentRoot.elements.set(selector, element);
  }
  return documentRoot;
}

test('createSession trims names and accepts both duration boundaries', () => {
  assert.deepEqual(createSession('  Leitura  ', '1'), {
    activity: 'Leitura',
    minutes: 1
  });
  assert.deepEqual(createSession('x'.repeat(100), '1440'), {
    activity: 'x'.repeat(100),
    minutes: 1440
  });
});

test('createSession rejects invalid names and durations', () => {
  for (const activity of ['', '   ', 'x'.repeat(101), null]) {
    assert.throws(() => createSession(activity, 15), /atividade/i);
  }
  for (const minutes of ['', '0', '-1', '1441', '1.5', 'abc', NaN, null]) {
    assert.throws(() => createSession('Leitura', minutes), /duração/i);
  }
});

test('totalMinutes counts duplicate activities in their complete session list', () => {
  const sessions = [
    createSession('Leitura', 25),
    createSession('Leitura', 10),
    createSession('Escrita', 5)
  ];
  assert.equal(totalMinutes(sessions), 40);
});

test('loadSessions restores valid sessions and rejects malformed or invalid data', () => {
  const sessions = [createSession('Leitura', 25), createSession('Leitura', 10)];
  const restored = loadSessions(() => createMemoryStorage(JSON.stringify(sessions)));
  assert.deepEqual(restored, { sessions, warning: '' });

  for (const content of ['{', 'null', '[{"activity":"Inválida","minutes":0}]']) {
    const result = loadSessions(() => createMemoryStorage(content));
    assert.deepEqual(result.sessions, []);
    assert.match(result.warning, /inválidos/i);
  }
});

test('loadSessions and saveSessions report storage access and write errors', () => {
  const blockedStorage = () => {
    throw new Error('storage disabled');
  };
  assert.match(loadSessions(blockedStorage).warning, /ler os dados/i);
  assert.match(saveSessions(blockedStorage, []), /não foi possível salvar/i);

  const blockedRead = () => ({
    get length() {
      return 0;
    },
    key() {
      return null;
    },
    getItem() {
      throw new Error('read blocked');
    },
    setItem() {
      throw new Error('write blocked');
    }
  });
  assert.match(loadSessions(blockedRead).warning, /ler os dados/i);
  assert.match(saveSessions(blockedRead, [createSession('Leitura', 1)]), /não foi possível salvar/i);
});

test('the page exposes labeled controls and a narrow-screen layout', async () => {
  const html = await readFile(new URL('./index.html', import.meta.url), 'utf8');
  const css = await readFile(new URL('./styles.css', import.meta.url), 'utf8');
  assert.match(html, /<label[^>]+for="activity"/);
  assert.match(html, /<label[^>]+for="minutes"/);
  assert.match(html, /type="submit"/);
  assert.match(html, /id="sessions"/);
  assert.match(html, /id="total"/);
  assert.match(html, /id="empty-state"/);
  assert.match(css, /@media\s*\(max-width:\s*32rem\)/);
});

test('the form registers, announces, persists and restores sessions', () => {
  const storage = createMemoryStorage();
  const documentRoot = createDocument();
  const form = documentRoot.querySelector('#session-form');
  const activity = documentRoot.querySelector('#activity');
  const minutes = documentRoot.querySelector('#minutes');

  mountApp(documentRoot, () => storage);
  assert.equal(documentRoot.querySelector('#total').textContent, '0 minutos');
  assert.equal(documentRoot.querySelector('#empty-state').hidden, false);

  activity.value = '  Leitura  ';
  minutes.value = '25';
  form.submit();
  assert.equal(documentRoot.querySelector('#sessions').children.length, 1);
  assert.equal(documentRoot.querySelector('#sessions').children[0].children[0].textContent, 'Leitura');
  assert.equal(documentRoot.querySelector('#total').textContent, '25 minutos');
  assert.equal(documentRoot.querySelector('#confirmation').textContent, 'Sessão registrada.');
  assert.equal(documentRoot.activeElement, activity);
  assert.equal(activity.value, '');
  assert.equal(minutes.value, '');

  activity.value = 'Leitura';
  minutes.value = '10';
  form.submit();
  assert.equal(documentRoot.querySelector('#sessions').children.length, 2);
  assert.equal(documentRoot.querySelector('#total').textContent, '35 minutos');

  const restoredDocument = createDocument();
  mountApp(restoredDocument, () => storage);
  assert.equal(restoredDocument.querySelector('#sessions').children.length, 2);
  assert.equal(restoredDocument.querySelector('#total').textContent, '35 minutos');
});

test('invalid submissions preserve state and direct focus to the invalid field', () => {
  const documentRoot = createDocument();
  const form = documentRoot.querySelector('#session-form');
  const activity = documentRoot.querySelector('#activity');
  const minutes = documentRoot.querySelector('#minutes');
  mountApp(documentRoot, () => createMemoryStorage());

  activity.value = 'Leitura';
  minutes.value = '20';
  form.submit();
  activity.value = 'Escrita';
  minutes.value = '1.5';
  form.submit();

  assert.equal(documentRoot.querySelector('#sessions').children.length, 1);
  assert.equal(documentRoot.querySelector('#total').textContent, '20 minutos');
  assert.equal(documentRoot.querySelector('#form-error').hidden, false);
  assert.equal(minutes.attributes.get('aria-invalid'), 'true');
  assert.equal(documentRoot.activeElement, minutes);
});

test('storage failures and invalid saved content keep the form usable with warnings', () => {
  const documentRoot = createDocument();
  const form = documentRoot.querySelector('#session-form');
  const activity = documentRoot.querySelector('#activity');
  const minutes = documentRoot.querySelector('#minutes');
  const blockedStorage = () => {
    throw new Error('storage disabled');
  };

  mountApp(documentRoot, blockedStorage);
  assert.equal(documentRoot.querySelector('#storage-warning').hidden, false);
  activity.value = 'Anotação';
  minutes.value = '15';
  form.submit();
  assert.equal(documentRoot.querySelector('#sessions').children.length, 1);
  assert.equal(documentRoot.querySelector('#total').textContent, '15 minutos');
  assert.match(documentRoot.querySelector('#storage-warning').textContent, /não foi possível salvar/i);

  const invalidDocument = createDocument();
  mountApp(invalidDocument, () => createMemoryStorage('[{"activity":"Inválida","minutes":0}]'));
  assert.equal(invalidDocument.querySelector('#sessions').children.length, 0);
  assert.equal(invalidDocument.querySelector('#total').textContent, '0 minutos');
  assert.equal(invalidDocument.querySelector('#storage-warning').hidden, false);
});

test('stale app instances preserve records written by the other instance', () => {
  const storage = createMemoryStorage();
  const firstDocument = createDocument();
  const secondDocument = createDocument();
  mountApp(firstDocument, () => storage);
  mountApp(secondDocument, () => storage);

  firstDocument.querySelector('#activity').value = 'Revisão';
  firstDocument.querySelector('#minutes').value = '25';
  firstDocument.querySelector('#session-form').submit();

  secondDocument.querySelector('#activity').value = 'Exercícios';
  secondDocument.querySelector('#minutes').value = '15';
  secondDocument.querySelector('#session-form').submit();

  const restoredDocument = createDocument();
  mountApp(restoredDocument, () => storage);
  assert.equal(restoredDocument.querySelector('#sessions').children.length, 2);
  assert.deepEqual(
    restoredDocument.querySelector('#sessions').children.map(row => row.children[0].textContent),
    ['Revisão', 'Exercícios']
  );
  assert.equal(restoredDocument.querySelector('#total').textContent, '40 minutos');
});

test('a recovered read failure preserves the saved history when a new session is added', () => {
  const storage = createMemoryStorage(JSON.stringify([
    createSession('Histórico', 20)
  ]));
  let reads = 0;
  const getStorage = () => {
    reads += 1;
    if (reads === 1) throw new Error('temporary read failure');
    return storage;
  };
  const documentRoot = createDocument();
  mountApp(documentRoot, getStorage);

  assert.match(documentRoot.querySelector('#storage-warning').textContent, /ler os dados/i);
  documentRoot.querySelector('#activity').value = 'Nova';
  documentRoot.querySelector('#minutes').value = '10';
  documentRoot.querySelector('#session-form').submit();

  assert.equal(documentRoot.querySelector('#sessions').children.length, 2);
  assert.equal(documentRoot.querySelector('#total').textContent, '30 minutos');
  const restored = loadSessions(() => storage);
  assert.deepEqual(restored.sessions, [
    createSession('Histórico', 20),
    createSession('Nova', 10)
  ]);
});

test('a partial write can be retried without creating a duplicate record', () => {
  const storage = createMemoryStorage();
  const originalSetItem = storage.setItem.bind(storage);
  let writeCount = 0;
  let failedOnce = false;
  const getStorage = () => ({
    get length() {
      return storage.length;
    },
    key(index) {
      return storage.key(index);
    },
    getItem(key) {
      return storage.getItem(key);
    },
    setItem(key, value) {
      writeCount += 1;
      if (writeCount === 2 && !failedOnce) {
        failedOnce = true;
        throw new Error('temporary write failure');
      }
      originalSetItem(key, value);
    }
  });
  const sessions = [
    createSession('Primeira gravação', 12),
    createSession('Gravação repetida', 8)
  ];

  assert.match(saveSessions(getStorage, sessions), /não foi possível salvar/i);
  assert.equal(storage.length, 1);
  assert.deepEqual(loadSessions(() => storage).sessions, [sessions[0]]);
  assert.equal(saveSessions(getStorage, sessions), '');
  assert.equal(saveSessions(getStorage, sessions), '');
  assert.equal(storage.length, 2);
  assert.deepEqual(loadSessions(() => storage).sessions, sessions);
});

test('new records are appended after the unchanged legacy history', () => {
  const legacy = [
    createSession('Primeira sessão antiga', 5),
    createSession('Segunda sessão antiga', 7)
  ];
  const storage = createMemoryStorage(JSON.stringify(legacy));
  const documentRoot = createDocument();
  mountApp(documentRoot, () => storage);

  documentRoot.querySelector('#activity').value = 'Sessão nova';
  documentRoot.querySelector('#minutes').value = '9';
  documentRoot.querySelector('#session-form').submit();

  assert.equal(storage.getItem(STORAGE_KEY), JSON.stringify(legacy));
  assert.deepEqual(loadSessions(() => storage).sessions, [
    ...legacy,
    createSession('Sessão nova', 9)
  ]);
});
