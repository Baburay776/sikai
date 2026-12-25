/** A tiny key-value store on the device. Falls back to memory when the browser refuses storage. */
let opening: Promise<IDBDatabase | null> | undefined;
const memory = new Map<string, unknown>();
const open = () => (opening ??= new Promise((done) => {
  try {
    const r = indexedDB.open("sikai", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("kv");
    r.onsuccess = () => done(r.result);
    r.onerror = () => done(null);
  } catch { done(null); }
}));
export const isLasting = async () => (await open()) !== null;

export async function read<V>(key: string): Promise<V | undefined> {
  const db = await open();
  if (!db) return memory.get(key) as V | undefined;
  return new Promise((ok, no) => { const r = db.transaction("kv").objectStore("kv").get(key); r.onsuccess = () => ok(r.result as V | undefined); r.onerror = () => no(r.error); });
}
export async function readAll<V>(prefix: string): Promise<V[]> {
  const db = await open();
  if (!db) return [...memory].filter(([k]) => k.startsWith(prefix)).map(([, v]) => v as V);
  return new Promise((ok, no) => { const r = db.transaction("kv").objectStore("kv").getAll(IDBKeyRange.bound(prefix, prefix + "\uffff")); r.onsuccess = () => ok(r.result as V[]); r.onerror = () => no(r.error); });
}
/** Reads and writes in one step, so two tabs cannot lose each other's change. Return undefined to delete. */
export async function change<V>(key: string, fn: (old: V | undefined) => V | undefined): Promise<void> {
  const db = await open();
  if (!db) { const v = fn(memory.get(key) as V | undefined); if (v === undefined) memory.delete(key); else memory.set(key, v); return; }
  return new Promise((ok, no) => {
    const tx = db.transaction("kv", "readwrite"), kv = tx.objectStore("kv"), r = kv.get(key);
    r.onsuccess = () => { const v = fn(r.result as V | undefined); if (v === undefined) kv.delete(key); else kv.put(v, key); };
    tx.oncomplete = () => ok(); tx.onerror = tx.onabort = () => no(tx.error);
  });
}
