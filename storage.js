/*
 * Storage layer — the ONLY file that talks to IndexedDB.
 *
 * Everything else uses this small repository interface:
 *   store.list() / put(rec) / remove(id)       saved notes ("files")
 *   store.getMeta(key) / setMeta(key, value)   small app data (open-tabs session)
 *
 * To add cloud sync or accounts later, replace/extend this one module;
 * the rest of the app does not need to change.
 *
 * DB name + 'files' store are unchanged from the original single-file app.
 */
const DB_NAME = 'notepad-files';
const DB_VERSION = 2;           // v2 adds the 'meta' store (v1 = 'files' only)

let idb = null;
const ready = new Promise(res => {
  try {
    const q = indexedDB.open(DB_NAME, DB_VERSION);
    q.onupgradeneeded = () => {
      const d = q.result;
      if (!d.objectStoreNames.contains('files')) d.createObjectStore('files', { keyPath: 'id' });
      if (!d.objectStoreNames.contains('meta')) d.createObjectStore('meta');
    };
    q.onsuccess = () => { idb = q.result; idb.onversionchange = () => idb.close(); res(true); };
    q.onerror = () => res(false);
    q.onblocked = () => res(false);
  } catch (e) { res(false); }
});

const tx = (storeName, mode, fn) => new Promise((res, rej) => {
  if (!idb) return rej(new Error('IndexedDB unavailable'));
  const t = idb.transaction(storeName, mode), r = fn(t.objectStore(storeName));
  t.oncomplete = () => res(r.result);
  t.onerror = t.onabort = () => rej(t.error);
});

export const store = {
  async list() { await ready; try { return (await tx('files', 'readonly', s => s.getAll())) || []; } catch (e) { return []; } },
  async put(rec) { await ready; return tx('files', 'readwrite', s => s.put(rec)); },
  async remove(id) { await ready; return tx('files', 'readwrite', s => s.delete(id)); },
  async getMeta(key) { await ready; try { return await tx('meta', 'readonly', s => s.get(key)); } catch (e) { return undefined; } },
  async setMeta(key, val) { await ready; return tx('meta', 'readwrite', s => s.put(val, key)); },
  /** Ask the browser not to evict our data under storage pressure. */
  requestPersistence() { try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (_) {} }
};
