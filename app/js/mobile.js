// ===== APP-12-11A (12/11/2026): the Mobile building - a permanent roster, group homes, kept notes, a copy on the computer =====
// His words: "DrGermainnespts button, I want to change the name to Mobile ... add a button after pushing the load pt
// button. The button is going to be a roster button. This would have a list of pt's that you tap to add to the day to be
// seen. There would need to be a permanent folder to hold them so they will not get deleted. I also want to keep the daily
// notes on the phone as well." Then: "Mobile is separate from the other buildings", the roster comes from a file he is
// given (Word, PDF or spreadsheet) AND anyone added or seen joins by themselves, the permanent copy is the phone plus the
// computer, and group homes: "Tap GH: opens list of names and the ability to add or make a location, tap on that location
// and you can add one or more people to that group home ... some might be seen while others are not" - each home with an
// optional address, telephone, fax and e-mail. One home per patient; moving keeps the notes; the home's name goes in the note.
// Nothing here runs for a building that is not a Mobile building.
export const MOBILE_BUILD = 79;
let C = null; // what app.js lends: day, settings, saves, toast, go, render ...
let all = {}; // every Mobile building's roster, as stored
let st = { tab: 'list', sort: 'az', filt: '', q: '', picks: new Set(), homeId: null, editId: null, found: null, msg: '' };
export function init(ctx, stored) { C = ctx; all = stored || {}; }
const esc = (s) => C.esc(s);
const today = () => C.day.date;
const nat = (a, b) => String(a || '').localeCompare(String(b || ''), undefined, { numeric: true, sensitivity: 'base' });
const byName = (a, b) => nat(a.last, b.last) || nat(a.first, b.first) || nat(a.mrn, b.mrn);
const fmt = (iso) => (iso ? `${+iso.slice(5, 7)}/${+iso.slice(8, 10)}/${iso.slice(0, 4)}` : '');

/** Is this building a Mobile building? Its Rename screen has the tick box; a building named "Mobile" starts ticked. */
export function isMobile(id) {
  const set = C.settings?.mobileSet || {};
  return id in set ? !!set[id] : String(C.bname(id) || '').trim().toLowerCase() === 'mobile';
}
export function roster(id = C.day.building) {
  if (!all[id]) all[id] = { seq: 1, patients: [], homes: [], backupAt: 0, keepNotes: true, copy: true };
  return all[id];
}
const save = () => C.saveMobile(all);
const homeOf = (r, p) => r.homes.find((h) => h.id === p.home) || null;

// ---------- reading a roster file (pure functions: tested without a phone) ----------
const NAME_RE = /^\s*(?:\d{1,3}[.)]\s*)?([A-Za-z][A-Za-z'’\- ]{0,40}?),\s*([A-Za-z][A-Za-z'’\-. ]{0,40}?)(?=\s*(?:\(|\t|\s{2,}|\d|$|[-–|;]))/;
const HOME_WORDS = /\b(?:home|house|care|living|residence|manor|villa|haven|place|inn|adult|assisted|casa)\b/i;
const clean = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
const HOME_VISITS = /^(?:home visits?|homes?|private (?:homes?|residences?)|own homes?|house calls?|no (?:group )?home)\s*:?$/i; // a heading that ends the group home above it
const cap = (s) => (s === s.toUpperCase() || s === s.toLowerCase() ? s.toLowerCase().replace(/(^|[\s'’-])([a-z])/g, (m, a, b) => a + b.toUpperCase()) : s);
function person(last, first, mrn, dob, homeName) {
  return { last: cap(clean(last)), first: cap(clean(first)), mrn: clean(mrn).replace(/^#/, ''), dob: clean(dob), homeName: clean(homeName) };
}
function splitName(v) {
  const s = clean(v);
  if (s.includes(',')) { const [l, ...f] = s.split(','); return [l, f.join(' ')]; }
  const parts = s.split(' ');
  return parts.length > 1 ? [parts[parts.length - 1], parts.slice(0, -1).join(' ')] : [s, ''];
}
const COLS = [['email', /e-?mail/i], ['fax', /fax/i], ['phone', /phone|tel/i], ['address', /address|street/i], ['dob', /dob|birth/i],
  ['mrn', /mrn|medical\s*rec|chart|acc(?:oun)?t|\bid\b|number|#/i], ['last', /^(?:last|surname|family)\b|last\s*name/i], ['first', /^(?:first|given)\b|first\s*name/i],
  ['home', /group\s*home|home|facility|location|residence|site|community/i], ['name', /name|patient|resident|client|member/i]];
/** Rows of cells (a spreadsheet, a CSV, a Word table) -> { patients, homes }. */
export function parseRows(rows) {
  const R = (rows || []).map((r) => (r || []).map(clean)).filter((r) => r.some(Boolean));
  let head = -1; let map = {};
  for (let i = 0; i < Math.min(R.length, 12) && head < 0; i++) {
    const m = {};
    R[i].forEach((cell, c) => { for (const [k, rx] of COLS) if (!(k in m) && cell && cell.length < 40 && !/\d{3}/.test(cell) && rx.test(cell)) { m[k] = c; break; } });
    if (('name' in m || 'last' in m) && Object.keys(m).length >= 2) { head = i; map = m; }
    else if (('name' in m || 'last' in m) && R[i].filter(Boolean).length === 1 && !R[i].join('').includes(',')) { head = i; map = m; }
  }
  const out = { patients: [], homes: [] };
  const homes = new Map();
  const note = (name, extra = {}) => { if (!name) return; const k = name.toLowerCase(); homes.set(k, { name, address: '', phone: '', fax: '', email: '', ...homes.get(k), ...Object.fromEntries(Object.entries(extra).filter(([, v]) => v)) }); };
  let cur = '';
  for (let i = head + 1; i < R.length; i++) {
    const r = R[i]; const filled = r.filter(Boolean);
    const get = (k) => (k in map ? r[map[k]] || '' : '');
    let last = get('last'); let first = get('first'); let mrn = get('mrn'); let dob = get('dob');
    if (!last && 'name' in map) [last, first] = splitName(get('name'));
    if (head < 0 || (!last && !('name' in map) && !('last' in map))) { // no heading row: look at the cells themselves
      const nm = r.find((c) => NAME_RE.test(c)) || '';
      if (nm) { const m = nm.match(NAME_RE); last = m[1]; first = m[2]; mrn = (nm.match(/\(\s*([\w-]+)\s*\)/) || [])[1] || r.find((c) => c !== nm && /^#?\d{3,}$/.test(c)) || ''; dob = r.find((c) => /^\d{1,2}[/-]\d{1,2}[/-]\d{2,4}$/.test(c)) || ''; }
    }
    if (filled.length === 1 && HOME_VISITS.test(filled[0])) { cur = ''; continue; }
    if (filled.length === 1 && !filled[0].includes(',') && !/^\d+$/.test(filled[0]) && (head < 0 || !last || HOME_WORDS.test(filled[0])) && (HOME_WORDS.test(filled[0]) || /:$/.test(filled[0]) || /^(?:group home|home|facility|location)\b/i.test(filled[0]))) {
      cur = clean(filled[0].replace(/^(?:group home|facility|location)\s*[:-]\s*/i, '').replace(/:$/, '')); note(cur); continue; // a heading row: the homes that follow live here
    }
    if (!last || /^(?:name|patient|last|total|count)\b/i.test(last)) continue;
    const mm = String(last + ' ' + first).match(/\(\s*([\w-]+)\s*\)/);
    if (mm && !mrn) mrn = mm[1];
    last = last.replace(/\([^)]*\)/g, ''); first = first.replace(/\([^)]*\)/g, '');
    const home = get('home') || cur;
    note(home, { address: get('address'), phone: get('phone'), fax: get('fax'), email: get('email') });
    out.patients.push(person(last, first, mrn, dob, home));
  }
  out.homes = [...homes.values()];
  return out;
}
/** Plain text (a Word file, a PDF, a paste) -> { patients, homes }. Lines with tabs are read as a table. */
export function parseText(text) {
  const lines = String(text || '').split(/\r?\n/).map((l) => l.replace(/ /g, ' ')).filter((l) => l.trim());
  if (lines.filter((l) => l.includes('\t')).length >= Math.max(2, lines.length / 2)) return parseRows(lines.map((l) => l.split('\t')));
  const out = { patients: [], homes: [] };
  const homes = new Map(); let cur = '';
  const note = (name, extra = {}) => { if (!name) return; const k = name.toLowerCase(); homes.set(k, { name, address: '', phone: '', fax: '', email: '', ...homes.get(k), ...Object.fromEntries(Object.entries(extra).filter(([, v]) => v)) }); };
  for (const raw of lines) {
    const line = raw.trim();
    const m = line.match(NAME_RE);
    const labelled = line.match(/^(?:group home|home|facility|location|residence)\s*[:-]\s*(\S.*)$/i);
    if (HOME_VISITS.test(line)) { cur = ''; continue; }
    if (labelled) { cur = HOME_VISITS.test(clean(labelled[1])) || /^(?:none|n\/?a|no|-+)$/i.test(clean(labelled[1])) ? '' : clean(labelled[1]); note(cur); continue; }
    if (!m) {
      const info = { phone: (line.match(/(?:phone|tel(?:ephone)?)\s*[:#]?\s*([\d().\- +x]{7,})/i) || [])[1], fax: (line.match(/fax\s*[:#]?\s*([\d().\- +x]{7,})/i) || [])[1],
        email: (line.match(/[\w.+-]+@[\w-]+\.[\w.-]+/) || [])[0], address: (line.match(/^(?:address\s*[:-]\s*)?(\d{1,6}\s+[A-Za-z0-9.' \-]+(?:,\s*[A-Za-z0-9 .\-]+)*)$/i) || [])[1] };
      if (cur && Object.values(info).some(Boolean)) { note(cur, Object.fromEntries(Object.entries(info).map(([k, v]) => [k, clean(v)]))); continue; }
      if (!/\d{3}/.test(line) && line.length < 60 && HOME_WORDS.test(line) && !/^(?:patient|name|roster|list|page|printed|date)\b/i.test(line)) { cur = clean(line.replace(/:$/, '')); note(cur); }
      continue;
    }
    const rest = line.slice(m[0].length);
    const mrn = (line.match(/\(\s*([\w-]*\d[\w-]*)\s*\)/) || line.match(/(?:MRN|ID|Acct|Chart)\s*[:#]?\s*([\w-]*\d[\w-]*)/i) || rest.match(/(?:^|\s)#?(\d{3,})(?=\s|$)/) || [])[1] || '';
    const dob = (line.match(/(?:DOB|born)\s*[:-]?\s*(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})/i) || rest.match(/(\d{1,2}[/-]\d{1,2}[/-]\d{4})/) || [])[1] || '';
    const inline = (rest.match(/(?:group home|home|facility|location)\s*[:-]\s*([^|;\t]+)/i) || [])[1] || '';
    const none = /^(?:none|n\/?a|no|-+|home|private home|own home)$/i.test(clean(inline));
    const home = none ? '' : clean(inline) || cur;
    note(home);
    out.patients.push(person(m[1], m[2], mrn, dob, home));
  }
  out.homes = [...homes.values()];
  return out;
}
/** CSV text -> rows of cells. */
export function csvRows(text) {
  const rows = []; let row = []; let cell = ''; let q = false;
  const s = String(text || '').replace(/^﻿/, '');
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) { if (ch === '"') { if (s[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; }
    else if (ch === '"') q = true;
    else if (ch === ',' || ch === '\t' || ch === ';') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && s[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}
/** An Excel .xlsx file -> rows of cells of its first sheet. Uses the browser's own unzip; no library. */
export async function xlsxRows(buf) {
  const u8 = new Uint8Array(buf); const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  let e = u8.length - 22;
  while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('This is not an Excel (.xlsx) file.');
  const n = dv.getUint16(e + 10, true); let p = dv.getUint32(e + 16, true);
  const files = {};
  for (let i = 0; i < n; i++) {
    const method = dv.getUint16(p + 10, true); const csize = dv.getUint32(p + 20, true);
    const nl = dv.getUint16(p + 28, true); const xl = dv.getUint16(p + 30, true); const cl = dv.getUint16(p + 32, true); const off = dv.getUint32(p + 42, true);
    const name = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nl));
    files[name] = { method, csize, off };
    p += 46 + nl + xl + cl;
  }
  const read = async (name) => {
    const f = files[name]; if (!f) return '';
    const start = f.off + 30 + dv.getUint16(f.off + 26, true) + dv.getUint16(f.off + 28, true);
    const raw = u8.subarray(start, start + f.csize);
    if (f.method === 0) return new TextDecoder().decode(raw);
    const ds = new DecompressionStream('deflate-raw');
    return await new Response(new Blob([raw]).stream().pipeThrough(ds)).text();
  };
  const xml = (t) => new DOMParser().parseFromString(t, 'application/xml');
  const shared = [...xml(await read('xl/sharedStrings.xml') || '<sst/>').getElementsByTagName('si')].map((si) => [...si.getElementsByTagName('t')].map((t) => t.textContent).join(''));
  const sheet = Object.keys(files).filter((k) => /^xl\/worksheets\/sheet\d+\.xml$/.test(k)).sort((a, b) => nat(a, b))[0];
  if (!sheet) throw new Error('No sheet was found in this Excel file.');
  const rows = [];
  for (const r of xml(await read(sheet)).getElementsByTagName('row')) {
    const row = [];
    for (const c of r.getElementsByTagName('c')) {
      const ref = c.getAttribute('r') || ''; const letters = ref.replace(/\d+/g, '');
      let col = 0; for (const ch of letters) col = col * 26 + (ch.charCodeAt(0) - 64);
      const v = c.getElementsByTagName('v')[0]?.textContent ?? ''; const type = c.getAttribute('t');
      const val = type === 's' ? shared[+v] ?? '' : type === 'inlineStr' ? [...c.getElementsByTagName('t')].map((t) => t.textContent).join('') : v;
      row[(col || row.length + 1) - 1] = val;
    }
    rows.push(Array.from(row, (x) => x ?? ''));
  }
  return rows;
}
/** Put what a file held into a roster. Same MRN (or, with no MRN, same name) = the same patient. Returns counts. */
export function mergeFound(r, found, day = '') {
  let added = 0; let same = 0; let homes = 0;
  const homeId = (name) => {
    if (!name) return null;
    let h = r.homes.find((x) => x.name.toLowerCase() === name.toLowerCase());
    if (!h) { h = { id: `h${r.seq++}`, name, address: '', phone: '', fax: '', email: '' }; r.homes.push(h); homes++; }
    return h;
  };
  for (const h of found.homes || []) { const mine = homeId(h.name); for (const k of ['address', 'phone', 'fax', 'email']) if (h[k] && !mine[k]) mine[k] = h[k]; }
  for (const f of found.patients || []) {
    const key = (x) => `${x.last}|${x.first}`.toLowerCase();
    const have = r.patients.find((x) => (f.mrn && x.mrn === f.mrn) || (!f.mrn && key(x) === key(f)) || (f.mrn && !x.mrn && key(x) === key(f)));
    const h = homeId(f.homeName);
    if (have) { same++; if (!have.mrn && f.mrn) have.mrn = f.mrn; if (!have.dob && f.dob) have.dob = f.dob; if (h && !have.home) { have.home = h.id; have.where = 'GH'; } continue; }
    r.patients.push({ id: `p${r.seq++}`, last: f.last, first: f.first, mrn: f.mrn || '', dob: f.dob || '', where: h ? 'GH' : f.where || 'Home', home: h ? h.id : null, active: true, added: day, lastSeen: '' });
    added++;
  }
  return { added, same, homes };
}
/** Today's list in stop order: each group home's patients together (homes A to Z), then home visits, then the rest. */
export function groupOf(p) {
  return p.where === 'GH' ? (p.homeName ? `1${p.homeName.toLowerCase()}` : '2') : p.where === 'Home' ? '3' : '4';
}
export function sortByHome(list) {
  return [...list].sort((a, b) => nat(groupOf(a), groupOf(b)) || byName(a, b));
}
export function groupLabel(p) {
  return p.where === 'GH' ? p.homeName || 'Group home not chosen' : p.where === 'Home' ? 'Home visits' : 'Other';
}

// ---------- keeping the roster in step with the days ----------
/** Everyone on any day of this building is on its roster; "last seen" follows the notes. True when something changed. */
export async function sync(id = C.day.building) {
  if (!isMobile(id)) return false;
  const r = roster(id); const before = JSON.stringify(r);
  const days = (await C.listDays()).filter((d) => d.building === id);
  if (C.day.building === id && !days.some((d) => d.date === C.day.date)) days.push(C.day);
  for (const d of days) {
    for (const p of (d.date === C.day.date && d.building === C.day.building ? C.day : d).patients || []) {
      if (!p.mrn && !p.last) continue;
      let m = r.patients.find((x) => (p.mrn && x.mrn === String(p.mrn)) || (!x.mrn && `${x.last}|${x.first}`.toLowerCase() === `${p.last}|${p.first}`.toLowerCase()));
      if (!m) { m = { id: `p${r.seq++}`, last: p.last || '', first: p.first || '', mrn: String(p.mrn || ''), dob: '', where: p.where === 'GH' ? 'GH' : 'Home', home: p.homeId || null, active: true, added: d.date, lastSeen: '' }; r.patients.push(m); }
      if (!m.mrn && p.mrn) m.mrn = String(p.mrn);
      if (p.text && !p.notSeen && d.date > (m.lastSeen || '')) m.lastSeen = d.date;
    }
  }
  if (JSON.stringify(r) !== before) { await save(); return true; }
  return false;
}
/** A day patient made from a roster patient. */
function dayPatient(r, m) {
  const h = homeOf(r, m);
  const p = { last: m.last, first: m.first, mrn: m.mrn, room: '', status: 'new', text: '', whereSet: true, where: m.where === 'GH' ? 'GH' : 'Home' };
  if (h) { p.homeId = h.id; p.homeName = h.name; }
  return p;
}
async function addToDay(ids) {
  const r = roster(); let n = 0;
  for (const id of ids) {
    const m = r.patients.find((x) => x.id === id);
    if (!m || !m.mrn || C.day.patients.some((x) => String(x.mrn) === m.mrn)) continue;
    C.day.patients.push(dayPatient(r, m)); n++;
  }
  if (n) { C.setPatients(sortByHome(C.day.patients)); C.markToday(C.day.building); await C.saveSettings(); await C.saveDay(); }
  return n;
}
/** The home's name on today's patients follows the roster (a rename, a move). */
async function refreshDay() {
  const r = roster(); let ch = false;
  for (const p of C.day.patients) {
    const m = r.patients.find((x) => x.mrn && x.mrn === String(p.mrn)); if (!m) continue;
    const h = homeOf(r, m);
    if ((p.homeId || null) !== (h?.id || null) || (p.homeName || '') !== (h?.name || '')) { if (h) { p.homeId = h.id; p.homeName = h.name; if (!p.text) { p.where = 'GH'; p.whereSet = true; } } else { delete p.homeId; delete p.homeName; } ch = true; }
  }
  if (ch) await C.saveDay();
}

// ---------- the copy on the computer ----------
const hdr = () => ({ 'Content-Type': 'application/json', 'X-Token': C.settings.receiverToken || '' });
export async function backup({ quiet = true } = {}) {
  const id = C.day.building; const r = roster(id);
  if (!isMobile(id) || r.copy === false) return false;
  try {
    const days = (await C.listDays()).filter((d) => d.building === id);
    const res = await C.fetchAny('api/mobile', { method: 'POST', headers: hdr(), body: JSON.stringify({ building: C.bname(id), data: { app: 'bedside-mobile', made: new Date().toISOString(), roster: { ...r }, days } }) });
    if (!res.ok) throw new Error(res.status === 404 ? 'The receiver on the computer is an older one - it needs the 12/11/2026 version to keep the copy.' : res.status === 401 ? 'The receiver rejected the token. Check Settings.' : `Receiver error ${res.status}`);
    r.backupAt = Date.now(); r.backupNote = ''; await save();
    if (!quiet) C.toast(`Copied to the computer: ${r.patients.length} roster patients, ${days.length} days of notes`, 4000);
    return true;
  } catch (err) {
    r.backupNote = err instanceof TypeError ? 'The computer could not be reached. The copy goes with the next send that gets through.' : err.message; await save();
    if (!quiet) C.toast(r.backupNote, 5000);
    return false;
  }
}
async function restore() {
  const id = C.day.building; const r = roster(id);
  try {
    const res = await C.fetchAny(`api/mobile?building=${encodeURIComponent(C.bname(id))}`, { headers: hdr(), cache: 'no-store' });
    if (!res.ok) throw new Error(res.status === 404 ? 'The receiver on the computer is an older one - it needs the 12/11/2026 version.' : `Receiver error ${res.status}`);
    const info = await res.json();
    if (!info.found) throw new Error('The computer has no copy for this building yet.');
    const got = info.data || {}; const theirs = got.roster || { patients: [], homes: [] };
    let pts = 0; let homes = 0; let days = 0;
    const hmap = {};
    for (const h of theirs.homes || []) {
      let mine = r.homes.find((x) => x.name.toLowerCase() === String(h.name).toLowerCase());
      if (!mine) { mine = { ...h, id: `h${r.seq++}` }; r.homes.push(mine); homes++; }
      hmap[h.id] = mine.id;
    }
    for (const p of theirs.patients || []) {
      if (r.patients.some((x) => (p.mrn && x.mrn === p.mrn) || (!p.mrn && `${x.last}|${x.first}`.toLowerCase() === `${p.last}|${p.first}`.toLowerCase()))) continue;
      r.patients.push({ ...p, id: `p${r.seq++}`, home: p.home ? hmap[p.home] || null : null }); pts++;
    }
    const have = new Set((await C.listDays()).filter((d) => d.building === id).map((d) => d.date));
    for (const d of got.days || []) if (d?.date && !have.has(d.date) && d.date !== C.day.date) { await C.putDay({ ...d, building: id }); days++; }
    await save();
    C.toast(`Brought back from the computer: ${pts} roster patients, ${homes} group homes, ${days} days of notes (nothing on the phone was replaced)`, 6000);
  } catch (err) { C.toast(err instanceof TypeError ? 'The computer could not be reached.' : err.message, 5000); }
  render();
}

// ---------- screens ----------
export function open() { st = { ...st, tab: 'list', filt: '', q: '', picks: new Set(), msg: '', homeId: null, found: null }; C.go({ name: 'mroster' }); }
const top = (title, sub = '') => `<div class="top"><button class="ghost" data-act="${st.tab === 'list' ? 'back' : 'mr-up'}">‹ ${st.tab === 'list' ? 'Back' : 'Roster'}</button><div class="grow"><h1>${esc(title)}</h1>${sub ? `<div class="small muted">${sub}</div>` : ''}</div></div>`;
const tag = (m) => `<span class="where-tag w-${m.where === 'GH' ? 'gh' : 'home'}">${m.where === 'GH' ? 'GH' : 'HOME'}</span>`;
function ptRow(r, m, { sub = '', pickable = true } = {}) {
  const onDay = C.day.patients.some((x) => m.mrn && String(x.mrn) === m.mrn);
  const picked = st.picks.has(m.id);
  const line = sub || (onDay ? 'Already on today\'s list' : !m.mrn ? 'MRN needed before a visit - tap Edit in Manage' : m.lastSeen ? `Last seen ${fmt(m.lastSeen)}` : `Never seen${m.added ? ` - added ${fmt(m.added)}` : ''}`);
  const off = pickable && (onDay || !m.mrn);
  return `<button class="mr-row ${picked ? 'sel' : ''} ${off ? 'off' : ''}" data-act="mr-pick" data-id="${esc(m.id)}" ${off ? 'disabled' : ''} aria-pressed="${picked}">
    <span class="grow"><span class="mr-name">${esc(m.last)}, ${esc(m.first)}${m.mrn ? ` (${esc(m.mrn)})` : ''}</span>${tag(m)}<span class="small muted mr-sub">${esc(line)}</span></span>
    <span class="mr-ck">${picked || (pickable && onDay) ? '✓' : ''}</span></button>`;
}
function listRows(r) {
  const q = st.q.trim().toLowerCase();
  let list = r.patients.filter((m) => m.active !== false);
  if (st.filt === 'Home') list = list.filter((m) => m.where !== 'GH');
  if (q) list = list.filter((m) => `${m.last}, ${m.first} ${m.mrn} ${homeOf(r, m)?.name || ''}`.toLowerCase().includes(q));
  list.sort(st.sort === 'seen' ? (a, b) => nat(b.lastSeen, a.lastSeen) || byName(a, b) : byName);
  return list.length ? list.map((m) => ptRow(r, m)).join('') : `<div class="empty card small">${r.patients.length ? 'No one matches.' : 'The roster is empty. Tap <b>Load a roster file</b> or <b>+ New roster patient</b>. Anyone you add to a day in this building joins by themselves.'}</div>`;
}
function homesRows(r) {
  const q = st.q.trim().toLowerCase();
  const homes = [...r.homes].sort((a, b) => nat(a.name, b.name)).filter((h) => !q || `${h.name} ${h.address}`.toLowerCase().includes(q) || r.patients.some((m) => m.home === h.id && `${m.last}, ${m.first} ${m.mrn}`.toLowerCase().includes(q)));
  const loose = r.patients.filter((m) => m.active !== false && m.where === 'GH' && !homeOf(r, m)).length;
  return `<div class="small muted" style="margin:2px 0 6px">Group homes</div>
    ${homes.map((h) => { const res = r.patients.filter((m) => m.home === h.id && m.active !== false); const lastV = res.map((m) => m.lastSeen).filter(Boolean).sort().pop();
    return `<button class="mr-home" data-act="mr-home" data-id="${esc(h.id)}"><span class="grow"><b>${esc(h.name)}</b><span class="small muted mr-sub">${esc([h.address || 'No address yet', lastV ? `last visit ${fmt(lastV)}` : 'never visited'].join(' - '))}</span></span><span class="mr-n">${res.length}</span></button>`; }).join('') || '<div class="empty card small">No group homes yet.</div>'}
    <button class="grow" data-act="mr-home-new" style="width:100%;margin-top:6px"><b>+ New group home</b></button>
    ${loose ? `<button class="ghost small" data-act="mr-loose" style="width:100%;margin-top:6px">GH patients with no home chosen yet: <b>${loose}</b> ›</button>` : ''}`;
}
const addBar = () => (st.picks.size ? `<button class="primary" data-act="mr-add-today" style="width:100%;margin-top:8px">Add ${st.picks.size} to ${esc(fmt(today()))}</button>` : `<button class="primary" disabled style="width:100%;margin-top:8px">Tick the patients you are seeing</button>`);
export function render() {
  const app = C.app(); const r = roster();
  const active = r.patients.filter((m) => m.active !== false);
  let html = '';
  if (st.tab === 'list') {
    html = `${top(`${C.bname(C.day.building)} roster`, `${active.length} patient${active.length === 1 ? '' : 's'} · for ${esc(fmt(today()))}`)}
      <div class="stack"><input id="mr-q" placeholder="Search name, MRN or home" autocomplete="off" value="${esc(st.q)}">
      <div class="row" style="flex-wrap:wrap;gap:6px">${[['az', 'A to Z', 'sort'], ['seen', 'Last seen', 'sort'], ['Home', 'Home', 'filt'], ['GH', 'GH', 'filt']].map(([v, label, kind]) => `<button class="dpreset ${(kind === 'sort' ? st.sort === v && !st.filt : st.filt === v) ? 'on' : ''}" data-act="mr-${kind}" data-v="${v}" style="min-height:36px;padding:4px 12px">${label}</button>`).join('')}</div>
      ${st.msg ? `<div class="banner ok" id="mr-msg">${esc(st.msg)}</div>` : ''}
      <div id="mr-list">${st.filt === 'GH' ? homesRows(r) : listRows(r)}</div>
      ${st.filt === 'GH' ? '' : `<div id="mr-addbar">${addBar()}</div>`}
      <div class="row" style="flex-wrap:wrap"><button class="grow" data-act="mr-pt-new">+ New roster patient</button><button class="grow" data-act="mr-loadscreen">Load a roster file</button><button class="grow" data-act="mr-manage">Manage</button></div></div>`;
  } else if (st.tab === 'home' || st.tab === 'loose') {
    const h = st.tab === 'home' ? r.homes.find((x) => x.id === st.homeId) : null;
    const res = (st.tab === 'home' ? r.patients.filter((m) => m.home === st.homeId) : r.patients.filter((m) => m.where === 'GH' && !homeOf(r, m))).filter((m) => m.active !== false).sort(byName);
    const free = res.filter((m) => m.mrn && !C.day.patients.some((x) => String(x.mrn) === m.mrn));
    html = `${top(h ? h.name : 'GH patients with no home yet', h ? esc([h.address, h.phone && `Tel ${h.phone}`, h.fax && `Fax ${h.fax}`, h.email].filter(Boolean).join(' · ') || 'No address, telephone, fax or e-mail yet') : 'Tap Manage, then Edit, to choose a home for each.')}
      <div class="stack">${h ? `<div class="row" style="flex-wrap:wrap;gap:6px"><button class="dpreset" data-act="mr-home-edit" style="min-height:36px;padding:4px 12px">Edit home</button>${h.phone ? `<a class="dpreset" href="tel:${esc(h.phone.replace(/[^\d+]/g, ''))}" style="min-height:36px;padding:8px 12px;text-decoration:none">Call</a>` : ''}${h.email ? `<a class="dpreset" href="mailto:${esc(h.email)}" style="min-height:36px;padding:8px 12px;text-decoration:none">E-mail</a>` : ''}</div>` : ''}
      <div class="row" style="gap:6px"><button class="dpreset" data-act="mr-all" style="min-height:36px;padding:4px 12px">Tick all</button><button class="dpreset" data-act="mr-clear" style="min-height:36px;padding:4px 12px">Clear</button></div>
      <div id="mr-list">${res.map((m) => ptRow(r, m)).join('') || '<div class="empty card small">No one lives here yet. Tap <b>+ Add people to this home</b>.</div>'}</div>
      <button class="primary" data-act="mr-add-today" ${st.picks.size ? '' : 'disabled'} style="width:100%">${st.picks.size ? `Add ${st.picks.size} of ${res.length} to ${esc(fmt(today()))}` : free.length ? 'Tick the residents you are seeing' : 'Everyone here is already on today\'s list'}</button>
      ${h ? `<div class="row" style="flex-wrap:wrap"><button class="grow" data-act="mr-home-add"><b>+ Add people to this home</b></button><button class="grow" data-act="mr-home-out" ${st.picks.size ? '' : 'disabled'}>Move out${st.picks.size ? ` (${st.picks.size})` : ''}</button></div>` : ''}</div>`;
  } else if (st.tab === 'homeadd') {
    const h = r.homes.find((x) => x.id === st.homeId); const q = st.q.trim().toLowerCase();
    const cand = r.patients.filter((m) => m.active !== false && m.home !== st.homeId && (!q || `${m.last}, ${m.first} ${m.mrn}`.toLowerCase().includes(q))).sort(byName);
    const loose = cand.filter((m) => m.where === 'GH' && !homeOf(r, m)); const rest = cand.filter((m) => !loose.includes(m));
    const row = (m) => ptRow(r, m, { pickable: false, sub: m.home ? `Lives at ${homeOf(r, m)?.name || 'another home'} - ticking moves them here` : m.where === 'GH' ? 'No home chosen yet' : 'Home visits - ticking moves them to this group home' });
    html = `${top(`Add to ${h?.name || ''}`, 'A patient lives in one home at a time. Moving keeps every note.')}
      <div class="stack"><input id="mr-q" placeholder="Search the roster" autocomplete="off" value="${esc(st.q)}">
      <div id="mr-list">${loose.length ? `<div class="small muted" style="margin:2px 0 6px">GH patients with no home yet</div>${loose.map(row).join('')}` : ''}
      ${rest.length ? `<div class="small muted" style="margin:8px 0 6px">Everyone else on the roster</div>${rest.map(row).join('')}` : ''}${cand.length ? '' : '<div class="empty card small">No one else is on the roster.</div>'}</div>
      <button class="primary" data-act="mr-home-add-go" ${st.picks.size ? '' : 'disabled'} style="width:100%">${st.picks.size ? `Add ${st.picks.size} to this home` : 'Tick the people who live here'}</button>
      <button class="grow" data-act="mr-pt-new" style="width:100%">+ New patient at this home (name, MRN)</button></div>`;
  } else if (st.tab === 'homeedit') {
    const h = r.homes.find((x) => x.id === st.homeId) || { name: '', address: '', phone: '', fax: '', email: '' };
    html = `${top(st.homeId ? 'Edit group home' : 'New group home', 'Only the name is needed.')}
      <div class="stack"><label>Name<input id="mh-name" value="${esc(h.name)}" autocomplete="off" placeholder="e.g. Desert Rose Care Home"></label>
      <label>Address (optional)<input id="mh-address" value="${esc(h.address)}" autocomplete="off"></label>
      <label>Telephone (optional)<input id="mh-phone" value="${esc(h.phone)}" autocomplete="off" inputmode="tel"></label>
      <label>Fax (optional)<input id="mh-fax" value="${esc(h.fax)}" autocomplete="off" inputmode="tel"></label>
      <label>E-mail (optional)<input id="mh-email" value="${esc(h.email)}" autocomplete="off" inputmode="email"></label>
      <div id="mr-err" class="small" style="color:var(--bad)"></div>
      <button class="primary" data-act="mr-home-save">Save</button></div>`;
  } else if (st.tab === 'ptedit') {
    const m = r.patients.find((x) => x.id === st.editId) || { last: '', first: '', mrn: '', dob: '', where: st.homeId ? 'GH' : 'Home', home: st.homeId || null };
    html = `${top(st.editId ? 'Edit roster patient' : 'New roster patient')}
      <div class="stack"><div class="row"><input id="mp-last" placeholder="Last name" value="${esc(m.last)}" autocomplete="off" style="flex:1;min-width:0"><input id="mp-first" placeholder="First name" value="${esc(m.first)}" autocomplete="off" style="flex:1;min-width:0"></div>
      <div class="row"><input id="mp-mrn" placeholder="MRN" value="${esc(m.mrn)}" autocomplete="off" style="flex:1;min-width:0"><input id="mp-dob" placeholder="DOB (optional)" value="${esc(m.dob || '')}" autocomplete="off" style="flex:1;min-width:0"></div>
      <label>Seen at<select id="mp-where"><option value="Home" ${m.where !== 'GH' ? 'selected' : ''}>Home</option><option value="GH" ${m.where === 'GH' ? 'selected' : ''}>Group home (GH)</option></select></label>
      <label>Group home<select id="mp-home"><option value="">None chosen</option>${[...r.homes].sort((a, b) => nat(a.name, b.name)).map((h) => `<option value="${esc(h.id)}" ${m.home === h.id ? 'selected' : ''}>${esc(h.name)}</option>`).join('')}</select></label>
      <div id="mr-err" class="small" style="color:var(--bad)"></div>
      <button class="primary" data-act="mr-pt-save">Save</button></div>`;
  } else if (st.tab === 'manage') {
    const list = [...r.patients].sort((a, b) => (a.active === false) - (b.active === false) || byName(a, b));
    html = `${top(`Manage ${C.bname(C.day.building)} roster`, 'Nothing here deletes a note.')}
      <div class="stack">
      <label class="check"><input type="checkbox" id="mr-keep" ${r.keepNotes !== false ? 'checked' : ''}> <span><b>Keep this building's daily notes on this phone</b><br><span class="small muted">Never cleared after sending. Other buildings still clear after ${esc(C.settings.retentionDays)} days.</span></span></label>
      <label class="check"><input type="checkbox" id="mr-copy" ${r.copy !== false ? 'checked' : ''}> <span><b>Copy the roster and notes to the computer</b><br><span class="small muted" id="mr-copyline">Every send also saves them in this building's folder. ${r.backupAt ? `Last copy: ${esc(new Date(r.backupAt).toLocaleString('en-US', { month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' }))}` : 'No copy has been made yet.'}${r.backupNote ? ` <b style="color:var(--bad)">${esc(r.backupNote)}</b>` : ''}</span></span></label>
      <div class="row" style="flex-wrap:wrap"><button class="grow" data-act="mr-backup">Copy to the computer now</button><button class="grow" data-act="mr-restore">Restore from computer</button></div>
      <p class="small muted">If the phone is lost or its browser data is cleared, Restore brings the roster and the notes back. It only adds what is missing; it never replaces what is on the phone.</p>
      <h2>Patients (${r.patients.length})</h2>
      ${list.map((m) => `<div class="mr-row ${m.active === false ? 'off' : ''}"><span class="grow"><span class="mr-name">${esc(m.last)}, ${esc(m.first)}${m.mrn ? ` (${esc(m.mrn)})` : ' <b style="color:var(--bad)">MRN needed</b>'}</span>${tag(m)}<span class="small muted mr-sub">${esc([homeOf(r, m)?.name, m.active === false ? 'Not active' : m.lastSeen ? `last seen ${fmt(m.lastSeen)}` : 'never seen'].filter(Boolean).join(' - '))}</span></span>
        <button class="ghost small" data-act="mr-pt-edit" data-id="${esc(m.id)}">Edit</button><button class="small" data-act="mr-active" data-id="${esc(m.id)}">${m.active === false ? 'Bring back' : 'Not active'}</button></div>`).join('') || '<div class="empty card small">No one yet.</div>'}</div>`;
  } else if (st.tab === 'load') {
    const f = st.found;
    html = `${top('Load a roster file', 'A Word file, a PDF, an Excel or CSV spreadsheet, or a photo.')}
      <div class="stack"><input type="file" id="mr-file" accept=".docx,.pdf,.xlsx,.csv,.txt,.tsv,image/*">
      <p class="small muted">One patient per line or per row: <b>Last, First</b> with the MRN. A column or a heading line naming the group home puts each patient in that home. People already on the roster are not added twice.</p>
      <div id="mr-loadmsg" class="small">${esc(st.msg)}</div>
      ${f ? `<div class="card"><b>${f.patients.length} patient${f.patients.length === 1 ? '' : 's'} found${f.homes.length ? `, ${f.homes.length} group home${f.homes.length === 1 ? '' : 's'}` : ''}</b>
        ${f.patients.filter((p) => !p.mrn).length ? `<div class="small" style="color:var(--bad)">${f.patients.filter((p) => !p.mrn).length} have no MRN in the file. They are added, and need an MRN (Manage, Edit) before a visit.</div>` : ''}
        <div class="small mono" style="max-height:220px;overflow:auto;margin-top:6px;white-space:pre">${esc(f.patients.slice(0, 60).map((p) => `${p.last}, ${p.first}${p.mrn ? ` (${p.mrn})` : ''}${p.homeName ? `  -  ${p.homeName}` : ''}`).join('\n'))}${f.patients.length > 60 ? `\n… and ${f.patients.length - 60} more` : ''}</div></div>
        <button class="primary" data-act="mr-load-go" ${f.patients.length ? '' : 'disabled'}>Add these to the roster</button>` : ''}</div>`;
  }
  app.innerHTML = html;
  const q = app.querySelector('#mr-q');
  if (q) q.addEventListener('input', () => { st.q = q.value; const box = app.querySelector('#mr-list'); if (st.tab === 'list') box.innerHTML = st.filt === 'GH' ? homesRows(r) : listRows(r); else render.again(); });
  const file = app.querySelector('#mr-file');
  if (file) file.addEventListener('change', () => file.files[0] && loadFile(file.files[0]));
  for (const [sel, key] of [['#mr-keep', 'keepNotes'], ['#mr-copy', 'copy']]) {
    const el = app.querySelector(sel);
    if (el) el.addEventListener('change', async () => { r[key] = el.checked; await save(); C.toast(key === 'keepNotes' ? (el.checked ? 'This building\'s notes stay on the phone' : `This building's notes clear ${C.settings.retentionDays} days after sending, like the others`) : el.checked ? 'Every send also copies the roster and notes to the computer' : 'No copy is made on the computer'); });
  }
}
render.again = () => { const el = document.activeElement; const pos = el?.selectionStart; render(); const q = C.app().querySelector('#mr-q'); if (q) { q.focus(); try { q.setSelectionRange(pos, pos); } catch { /* not a text box */ } } };
/** Should this building's sent days stay on the phone? */
export function keeps(id) { return isMobile(id) && roster(id).keepNotes !== false; }

async function loadFile(file) {
  const box = C.app().querySelector('#mr-loadmsg');
  if (box) box.textContent = `Reading ${file.name} …`;
  try {
    let found;
    if (/\.xlsx$/i.test(file.name)) found = parseRows(await xlsxRows(await file.arrayBuffer()));
    else if (/\.xls$/i.test(file.name)) throw new Error('This is an old Excel format (.xls). In Excel use Save As and pick .xlsx or CSV, then load that.');
    else if (/\.(csv|tsv)$/i.test(file.name)) found = parseRows(csvRows(await file.text()));
    else {
      const text = /\.txt$/i.test(file.name) ? await file.text() : await C.fileToText(file, (m) => { if (box) box.textContent = m; });
      found = parseText(text);
      if (!found.patients.length) found = { patients: C.parseRoster(text).map((p) => ({ last: p.last, first: p.first, mrn: String(p.mrn || ''), dob: '', homeName: '' })), homes: [] };
    }
    st.found = found; st.msg = found.patients.length ? '' : 'No patients were found in this file. It needs lines or rows with Last, First and the MRN.';
  } catch (err) { st.found = null; st.msg = `Could not read ${file.name}: ${err.message}`; }
  render();
}

/** Every tap on this screen. True when the act was one of ours. */
export async function act(name, b) {
  if (!name.startsWith('mr-')) return false;
  const r = roster(); const id = b?.dataset?.id; const val = (sel) => C.app().querySelector(sel)?.value.trim() || '';
  switch (name) {
    case 'mr-open': await sync(); open(); break;
    case 'mr-up': st = { ...st, tab: ['homeadd', 'homeedit'].includes(st.tab) && st.homeId && r.homes.some((h) => h.id === st.homeId) ? 'home' : st.tab === 'ptedit' && st.back ? st.back : 'list', q: '', picks: new Set(), msg: '', found: null, editId: null }; if (st.tab === 'list') st.homeId = null; render(); break;
    case 'mr-sort': st.sort = b.dataset.v; st.filt = ''; st.picks = new Set(); render(); break;
    case 'mr-filt': st.filt = st.filt === b.dataset.v ? '' : b.dataset.v; st.picks = new Set(); render(); break;
    case 'mr-pick': if (st.picks.has(id)) st.picks.delete(id); else st.picks.add(id); st.msg = ''; render.again(); break;
    case 'mr-all': { const pool = st.tab === 'home' ? r.patients.filter((m) => m.home === st.homeId) : r.patients.filter((m) => m.where === 'GH' && !homeOf(r, m)); st.picks = new Set(pool.filter((m) => m.active !== false && m.mrn && !C.day.patients.some((x) => String(x.mrn) === m.mrn)).map((m) => m.id)); render(); break; }
    case 'mr-clear': st.picks = new Set(); render(); break;
    case 'mr-add-today': {
      const h = st.tab === 'home' ? r.homes.find((x) => x.id === st.homeId) : null;
      const n = await addToDay([...st.picks]);
      st.picks = new Set();
      C.toast(n ? `${n} added${h ? ` from ${h.name}` : ' from the roster'} to ${fmt(today())}` : 'No one was added', 3500);
      if (h) { st.tab = 'list'; st.filt = 'GH'; st.msg = `${n} added from ${h.name}. Tap another home, or Back for today's list.`; render(); } else { C.backToDay(); }
      break;
    }
    case 'mr-home': st = { ...st, tab: 'home', homeId: id, picks: new Set(), q: '', msg: '' }; render(); break;
    case 'mr-loose': st = { ...st, tab: 'loose', homeId: null, picks: new Set(), q: '' }; render(); break;
    case 'mr-home-new': st = { ...st, tab: 'homeedit', homeId: null }; render(); break;
    case 'mr-home-edit': st = { ...st, tab: 'homeedit' }; render(); break;
    case 'mr-home-save': {
      const name = val('#mh-name').replace(/\s+/g, ' ');
      const err = C.app().querySelector('#mr-err');
      if (!name) { err.textContent = 'Type the home\'s name.'; break; }
      if (r.homes.some((h) => h.id !== st.homeId && h.name.toLowerCase() === name.toLowerCase())) { err.textContent = `${name} is already a group home.`; break; }
      let h = r.homes.find((x) => x.id === st.homeId);
      if (!h) { h = { id: `h${r.seq++}` }; r.homes.push(h); }
      Object.assign(h, { name, address: val('#mh-address'), phone: val('#mh-phone'), fax: val('#mh-fax'), email: val('#mh-email') });
      await save(); await refreshDay();
      st = { ...st, tab: 'home', homeId: h.id, picks: new Set() }; C.toast(`Saved ${name}`); render(); break;
    }
    case 'mr-home-add': st = { ...st, tab: 'homeadd', picks: new Set(), q: '' }; render(); break;
    case 'mr-home-add-go': {
      const h = r.homes.find((x) => x.id === st.homeId); let n = 0;
      for (const m of r.patients) if (st.picks.has(m.id)) { m.home = h.id; m.where = 'GH'; n++; }
      await save(); await refreshDay();
      st = { ...st, tab: 'home', picks: new Set(), q: '' }; C.toast(`${n} added to ${h.name}`); render(); break;
    }
    case 'mr-home-out': {
      let n = 0;
      for (const m of r.patients) if (st.picks.has(m.id) && m.home === st.homeId) { m.home = null; n++; }
      await save(); await refreshDay(); st.picks = new Set();
      C.toast(`${n} moved out. They stay on the roster as GH with no home chosen; their notes are kept.`, 4500); render(); break;
    }
    case 'mr-pt-new': st = { ...st, back: st.tab === 'homeadd' ? 'home' : st.tab, tab: 'ptedit', editId: null }; render(); break;
    case 'mr-pt-edit': st = { ...st, back: 'manage', tab: 'ptedit', editId: id, homeId: null }; render(); break;
    case 'mr-pt-save': {
      const err = C.app().querySelector('#mr-err');
      const f = { last: val('#mp-last'), first: val('#mp-first'), mrn: val('#mp-mrn'), dob: val('#mp-dob'), where: val('#mp-where') === 'GH' ? 'GH' : 'Home', home: val('#mp-home') || null };
      if (!f.last || !f.mrn) { err.textContent = 'Last name and MRN are needed.'; break; }
      const clash = r.patients.find((x) => x.id !== st.editId && x.mrn === f.mrn);
      if (clash) { err.textContent = `MRN ${f.mrn} is already on the roster: ${clash.last}, ${clash.first}.`; break; }
      if (f.home) f.where = 'GH';
      let m = r.patients.find((x) => x.id === st.editId);
      const oldMrn = m?.mrn;
      if (!m) { m = { id: `p${r.seq++}`, active: true, added: today(), lastSeen: '' }; r.patients.push(m); }
      Object.assign(m, f);
      if (oldMrn && oldMrn === f.mrn) for (const p of C.day.patients) if (String(p.mrn) === oldMrn && !p.text) { p.last = f.last; p.first = f.first; }
      await save(); await refreshDay();
      C.toast(`Saved ${m.last}, ${m.first}`);
      st = { ...st, tab: st.back || 'list', editId: null, back: null }; render(); break;
    }
    case 'mr-active': { const m = r.patients.find((x) => x.id === id); m.active = m.active === false; if (!m.active) m.inactiveAt = today(); await save(); C.toast(m.active ? `${m.last}, ${m.first} is back on the pick list` : `${m.last}, ${m.first} is off the pick list. Notes are kept.`); render(); break; }
    case 'mr-manage': st = { ...st, tab: 'manage', picks: new Set() }; render(); break;
    case 'mr-loadscreen': st = { ...st, tab: 'load', found: null, msg: '' }; render(); break;
    case 'mr-load-go': {
      const res = mergeFound(r, st.found, today()); await save();
      st = { ...st, tab: 'list', filt: '', found: null, msg: `${res.added} added to the roster${res.same ? `, ${res.same} already there` : ''}${res.homes ? `, ${res.homes} new group home${res.homes === 1 ? '' : 's'}` : ''}.` };
      render(); break;
    }
    case 'mr-backup': await backup({ quiet: false }); render(); break;
    case 'mr-restore': await restore(); break;
    default: return false;
  }
  return true;
}
/** The heading in front of patient i on the day's list ('' when the list is not in stop order). */
export function head(list, i) {
  if (!isMobile(C.day.building) || list.length < 2) return '';
  const g = list.map(groupOf);
  for (let k = 1; k < g.length; k++) if (g[k] !== g[k - 1] && g.slice(0, k).includes(g[k])) return ''; // a group is split: no headings
  if (new Set(g).size < 2 && list[0].where !== 'GH') return '';
  if (i > 0 && g[i] === g[i - 1]) return '';
  const r = roster(); const p = list[i];
  const n = list.filter((x) => groupOf(x) === g[i]).length;
  const total = p.where === 'GH' && p.homeId ? r.patients.filter((m) => m.home === p.homeId && m.active !== false).length : 0;
  return `<div class="mr-head ${p.where === 'Home' ? 'hv' : ''}"><span>${esc(groupLabel(p))}</span><span class="small muted">${total ? `${n} of ${total} residents today` : `${n} today`}</span></div>`;
}
// ===== APP-12-11A  END =====
