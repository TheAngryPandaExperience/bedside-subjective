// Local storage in IndexedDB. Nothing here leaves the device.
// "visits" holds one record per building + date of service; "kv" holds settings.

import { DEFAULT_SETTINGS } from './defaults.js';

// APP-11-28A: the demo (demo.html) keeps its own storage, so it can never read or change the real app's patients.
const DB_NAME = globalThis.BEDSIDE_DEMO ? 'bedside-demo' : 'bedside-subjective';
let dbp;

export const visitId = (date, building = '') => (building ? `${building}|${date}` : date);

function db() {
  dbp ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 2);
    req.onupgradeneeded = (e) => {
      const d = req.result;
      if (e.oldVersion < 1) d.createObjectStore('kv');
      const visits = d.createObjectStore('visits', { keyPath: 'id' });
      // Version 1 kept one record per date with no building. Carry those over unchanged.
      if (e.oldVersion === 1) {
        const old = req.transaction.objectStore('days');
        old.openCursor().onsuccess = (ev) => {
          const cur = ev.target.result;
          if (!cur) { d.deleteObjectStore('days'); return; }
          visits.put({ ...cur.value, id: cur.value.date, building: '' });
          cur.continue();
        };
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbp;
}

// ===== APP-11-28B  START: the one-file demo keeps everything in memory =====
// "Bedside demo.html" is opened straight from a phone's Downloads, where a browser may not allow saved storage at all.
// There the demo (and only the demo: the flag is set by the one-file build) keeps its made-up days in memory, with the
// same get / put / delete / getAll the real storage has. Closing the page forgets everything, which suits a demo.
const MEM = globalThis.BEDSIDE_DEMO_MEMORY ? { kv: new Map(), visits: new Map() } : null;
function memStore(name) {
  const m = MEM[name];
  const copy = (v) => (v === undefined ? undefined : structuredClone(v));
  return {
    get: (k) => ({ result: copy(m.get(k)) }),
    put: (v, k) => { m.set(name === 'visits' ? v.id : k, copy(v)); return { result: undefined }; },
    delete: (k) => { m.delete(k); return { result: undefined }; },
    getAll: () => ({ result: [...m.values()].map(copy) }),
  };
}
// ===== APP-11-28B  END =====

async function tx(store, mode, fn) {
  if (MEM) return fn(memStore(store))?.result; // APP-11-28B
  const d = await db();
  return new Promise((resolve, reject) => {
    const t = d.transaction(store, mode);
    const r = fn(t.objectStore(store));
    t.oncomplete = () => resolve(r?.result);
    t.onerror = () => reject(t.error);
  });
}

export async function getDay(date, building = '') {
  const id = visitId(date, building);
  return (await tx('visits', 'readonly', (s) => s.get(id))) || { id, date, building, patients: [], sends: [] };
}

export function saveDay(day) {
  return tx('visits', 'readwrite', (s) => s.put(day));
}

export function deleteDay(day) {
  return tx('visits', 'readwrite', (s) => s.delete(day.id));
}

export async function listDays() {
  return (await tx('visits', 'readonly', (s) => s.getAll())) || [];
}

export async function getSettings() {
  const saved = await tx('kv', 'readonly', (s) => s.get('settings'));
  return { ...DEFAULT_SETTINGS, ...(saved || {}) };
}

export function saveSettings(settings) {
  return tx('kv', 'readwrite', (s) => s.put(settings, 'settings'));
}

/** Antibiotic courses by MRN: { [mrn]: [course, ...] }. Kept apart from days so they outlast the cleanup below. */
export async function getAbx() {
  return (await tx('kv', 'readonly', (s) => s.get('abx'))) || {};
}

export function saveAbx(abx) {
  return tx('kv', 'readwrite', (s) => s.put(abx, 'abx'));
}

// APP-11-22-CHART: each building's chart (diagnoses and medications) as last pulled from the computer:
// { [building id]: { chart, modified, at } }. Kept apart from days; replaced whole on every pull.
export async function getCharts() {
  return (await tx('kv', 'readonly', (s) => s.get('charts'))) || {};
}

export function saveCharts(charts) {
  return tx('kv', 'readwrite', (s) => s.put(charts, 'charts'));
}

// APP-11-26F: the day's roster as pulled from the computer's roster folder:
// { "<date>|<building id>": { file, modified, at, text, n } }. Entries more than a week old are dropped on save.
export async function getRosters() {
  return (await tx('kv', 'readonly', (s) => s.get('rosters'))) || {};
}

export function saveRosters(rosters) {
  const cut = new Date(Date.now() - 8 * 86400000).toISOString().slice(0, 10);
  const kept = Object.fromEntries(Object.entries(rosters).filter(([k]) => k.split('|')[0] >= cut));
  return tx('kv', 'readwrite', (s) => s.put(kept, 'rosters'));
}

// APP-11-24: the time clock. { "<date>|<building id>": [{ in: "HH:MM", out: "HH:MM" or "" }] }.
// Kept apart from the days so a day cleared after it was sent does not take its times with it.
// APP-12-03H: lab pictures and documents wait here until they have gone to the computer: "file:<id>" -> { name, type, data }
// (data is base64). They are kept apart from the days, so a day is not slowed down by a picture inside it.
export const putFile = (id, rec) => tx('kv', 'readwrite', (s) => s.put(rec, `file:${id}`));
export const getFile = (id) => tx('kv', 'readonly', (s) => s.get(`file:${id}`));
export const delFile = (id) => tx('kv', 'readwrite', (s) => s.delete(`file:${id}`));

// APP-12-10B: which patients were seen on which day, per building - kept after the day itself is aged off the phone
export async function getVisitLog() {
  return (await tx('kv', 'readonly', (st) => st.get('visitlog'))) || {};
}
export function saveVisitLog(log) {
  return tx('kv', 'readwrite', (st) => st.put(log, 'visitlog'));
}
// ===== APP-12-16A  START (version 90): which visit records each computer address has =====
// Shared spec 12/16/2026 section 5: "Remember per address what was sent, using a content hash", so the catch-up after each
// Send day sends only what an address does not have, or what changed. { [address]: { "date|building id": { h, f, has, at } } }.
// No patient names and no note text: the keys are dates and building ids, the values fingerprints.
export async function getVisitSent() {
  return (await tx('kv', 'readonly', (st) => st.get('visitsent'))) || {};
}
export function saveVisitSent(all) {
  return tx('kv', 'readwrite', (st) => st.put(all, 'visitsent'));
}
// ===== APP-12-16A  END =====

export async function getClock() {
  return (await tx('kv', 'readonly', (s) => s.get('timeclock'))) || {};
}

export function saveClock(clock) {
  return tx('kv', 'readwrite', (s) => s.put(clock, 'timeclock'));
}

/** Delete visits that were sent and are older than the retention window. */
export async function purgeOld(retentionDays, keep = () => false) {
  if (!retentionDays) return;
  const cutoff = Date.now() - retentionDays * 86400000;
  for (const day of await listDays()) {
    const last = [...(day.sends || [])].reverse().find((s) => s.hashes);
    // APP-11-11: a day that was changed after its last send is kept until it is sent again (or deleted by hand).
    if (last && last.at < cutoff && !keep(day)) await deleteDay(day);
  }
}

// ===== APP-11-11  START: backup =====

/** Everything on this phone as one object: days, antibiotic courses and settings (never the receiver token). */
export async function exportAll() {
  const { receiverToken, ...settings } = await getSettings();
  return { app: 'bedside-subjective', backup: 1, made: new Date().toISOString(), days: await listDays(), abx: await getAbx(), clock: await getClock(), settings };
}

/**
 * Put a backup back. Only what is missing is added: a day already on this phone is left as it is,
 * an antibiotic course already here is left as it is, and settings are not touched.
 * Returns { days, skipped, abx } counts.
 */
export async function importAll(data) {
  if (data?.app !== 'bedside-subjective' || !Array.isArray(data.days)) throw new Error('That is not a Bedside backup file.');
  const have = new Set((await listDays()).filter((d) => d.patients.length).map((d) => d.id));
  let days = 0;
  let skipped = 0;
  for (const d of data.days) {
    if (!d?.id || !d.date || !Array.isArray(d.patients)) continue;
    if (have.has(d.id)) { skipped++; continue; }
    await saveDay({ ...d, sends: d.sends || [] });
    days++;
  }
  const abx = await getAbx();
  let added = 0;
  for (const [mrn, list] of Object.entries(data.abx || {})) {
    if (!Array.isArray(list)) continue;
    const mine = abx[mrn] || [];
    for (const c of list) if (c?.id && !mine.some((x) => x.id === c.id)) { mine.push(c); added++; }
    if (mine.length) abx[mrn] = mine;
  }
  if (added) await saveAbx(abx);
  // APP-11-24: clock times in the backup are added only for a day and building that has none on this phone.
  const clock = await getClock();
  let times = 0;
  for (const [key, segs] of Object.entries(data.clock || {})) {
    if (Array.isArray(segs) && segs.length && !(clock[key] || []).length) { clock[key] = segs; times++; }
  }
  if (times) await saveClock(clock);
  return { days, skipped, abx: added, times };
}

// ===== APP-11-11  END =====

/** Ask the browser not to evict our data under storage pressure. */
export async function requestPersistence() {
  try {
    return await navigator.storage?.persist?.();
  } catch {
    return false;
  }
}

// ===== APP-12-11A  START: the Mobile building's permanent roster =====
// { "<building id>": { seq, patients: [...], homes: [...], backupAt } } - never aged out (unlike the day rosters above).
export async function getMobile() {
  return (await tx('kv', 'readonly', (s) => s.get('mobile'))) || {};
}
export function saveMobile(all) {
  return tx('kv', 'readwrite', (s) => s.put(all, 'mobile'));
}
// ===== APP-12-11A  END =====
