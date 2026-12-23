// The one central database. Never edit an old migration: add a new one.
const DB_NAME = 'luma';
const migrations = [
  db => db.createObjectStore('settings', { keyPath: 'id' }),   // version 1
];
let opening;
function open() {
  opening ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, migrations.length);
    req.onupgradeneeded = e => migrations.slice(e.oldVersion).forEach(m => m(req.result, req.transaction));
    req.onsuccess = () => {
      req.result.onversionchange = () => req.result.close();
      resolve(req.result);
    };
    req.onerror = () => reject(req.error);
  });
  return opening;
}
async function run(store, mode, action) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, mode);
    const req = action(tx.objectStore(store));
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = tx.onabort = () => reject(tx.error);
  });
}
export const get = (store, id) => run(store, 'readonly', s => s.get(id));
export const put = (store, value) => run(store, 'readwrite', s => s.put(value));
