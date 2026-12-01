// Tiny IndexedDB key-value wrapper for audio data (tape chunks, samples, mixdowns).
// Stores: 'tape' | 'samples' | 'misc'. Keys are strings; values are structured-clone data (typed arrays ok).
const DB_NAME = 'fieldsynth', DB_VERSION = 1, STORES = ['tape', 'samples', 'misc'];
let dbp = null, asked = false;

/**
 * How saving goes, for the screens: `db` (this file) and `state` (localStorage, see store.js) are
 * 'ok' | 'off' (not available, or refused) | 'full'; `kept` is the browser's answer to keep() (null = not asked).
 * onFail(what, why) is called for the first write that fails, and again when writing failed anew.
 */
export const health = { db: 'ok', state: 'ok', kept: null, onFail: null };
const told = { db: '', state: '' };

/** Note how an access to `what` ('db' | 'state') went: e is the error, or null when it worked. */
export function noteAccess(what, e, write) {
  const why = !e ? 'ok' : e.name === 'QuotaExceededError' ? 'full' : 'off';
  if (e || write) health[what] = why;
  if (!write) return;
  if (e && told[what] !== why && health.onFail) health.onFail(what, why);
  told[what] = e ? why : '';
}

function open() {
  if (dbp) return dbp;
  const p = dbp = new Promise((resolve, reject) => {
    const rq = indexedDB.open(DB_NAME, DB_VERSION);
    rq.onupgradeneeded = () => { for (const s of STORES) if (!rq.result.objectStoreNames.contains(s)) rq.result.createObjectStore(s); };
    rq.onsuccess = () => { rq.result.onclose = () => { if (dbp === p) dbp = null; }; resolve(rq.result); };
    rq.onerror = () => reject(rq.error);
  });
  // a refused open is not kept: the next access tries again
  p.catch(() => { if (dbp === p) dbp = null; });
  return p;
}

async function tx(store, mode, fn) {
  const write = mode === 'readwrite';
  try {
    const db = await open();
    const result = await new Promise((resolve, reject) => {
      const t = db.transaction(store, mode), os = t.objectStore(store);
      let result;
      Promise.resolve(fn(os)).then((r) => { result = r; });
      t.oncomplete = () => resolve(result);
      t.onerror = t.onabort = () => reject(t.error);
    });
    noteAccess('db', null, write);
    return result;
  } catch (e) { noteAccess('db', e || new Error('storage'), write); throw e; }
}
const req = (r) => new Promise((resolve, reject) => { r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); });

export const storage = {
  get: (store, key) => tx(store, 'readonly', (os) => req(os.get(key))),
  put: (store, key, value) => tx(store, 'readwrite', (os) => req(os.put(value, key))),
  del: (store, key) => tx(store, 'readwrite', (os) => req(os.delete(key))),
  /** All keys starting with `prefix`. */
  keys: (store, prefix = '') => tx(store, 'readonly', (os) => req(os.getAllKeys(IDBKeyRange.bound(prefix, prefix + '￿')))),
  /** Delete every key starting with `prefix`. */
  delPrefix: (store, prefix) => tx(store, 'readwrite', (os) => req(os.delete(IDBKeyRange.bound(prefix, prefix + '￿')))),
  /** Several puts in one transaction: entries = [[key, value], ...]. */
  putMany: (store, entries) => tx(store, 'readwrite', (os) => { for (const [k, v] of entries) os.put(v, k); }),
  /** Ask the browser not to clear the data when space runs short. Asked once, when there is something to lose. */
  keep() {
    if (asked) return;
    asked = true;
    try { const s = navigator.storage; if (s && s.persist) s.persist().then((ok) => { health.kept = !!ok; }, () => {}); } catch (e) { /* not available */ }
  },
};
