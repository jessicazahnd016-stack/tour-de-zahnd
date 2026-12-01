// Tiny IndexedDB wrapper. Everything lives on the phone itself.
window.DB = (() => {
  let dbp;
  function open() {
    if (!dbp) dbp = new Promise((res, rej) => {
      const r = indexedDB.open('tour-de-zahnd', 1);
      r.onupgradeneeded = () => {
        const d = r.result;
        d.createObjectStore('cards');                    // key: card number
        d.createObjectStore('photos', { keyPath: 'id' }); // photo blobs
        d.createObjectStore('meta');                     // misc settings
      };
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    return dbp;
  }
  async function tx(store, mode, fn) {
    const d = await open();
    return new Promise((res, rej) => {
      const t = d.transaction(store, mode);
      let out;
      const r = fn(t.objectStore(store));
      if (r && 'onsuccess' in r) r.onsuccess = () => { out = r.result; };
      t.oncomplete = () => res(out);
      t.onerror = () => rej(t.error);
      t.onabort = () => rej(t.error || new Error('Transaction aborted'));
    });
  }
  return {
    get: (st, k) => tx(st, 'readonly', s => s.get(k)),
    put: (st, v, k) => tx(st, 'readwrite', s => (k === undefined ? s.put(v) : s.put(v, k))),
    del: (st, k) => tx(st, 'readwrite', s => s.delete(k)),
    all: st => tx(st, 'readonly', s => s.getAll()),
    keys: st => tx(st, 'readonly', s => s.getAllKeys()),
    clear: st => tx(st, 'readwrite', s => s.clear()),
  };
})();
