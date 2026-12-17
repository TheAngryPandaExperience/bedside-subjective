// ===== APP-12-16A  START (12/16/2026, version 90): the month-grid calendar and the visit records =====
// His words: "I want to make a calendar that populates the days that patients were seen And when you click on the day it
// opens up and shows you the Buildings seen, click on them and it opens that day and the list of patients", each list in
// the Visit Times layout; then "I want the calendar also on the desktop"; then, after the pictures (option A), "build it".
// This file has no page in it (like look.js), so the tests run every function here without a browser. Nothing here is a
// sentence of a note: the Visit times words come from note.js (vtHeadLines, vtListLine), unchanged since version 68.
//
// THE VISIT LOG (store.js "visitlog", started by APP-12-10B) keeps what the calendar needs after a day has left the phone:
//   log[building id][date] = [[last, first, mrn, kind, where?], ...]
//       the patients SEEN that day (a note, not marked Not seen), in the day's LIST ORDER - the order the visit times are
//       worked out in. kind = PN / MN / HP / DC; where only when not Acute. Version 78 kept [last, first, mrn]: such a
//       row still works everywhere and that day shows names only. The first three places are where version 78 reads
//       them, so version 89 (if he ever goes back) still reads this log.
//   log['~days']['date|building id'] = { from, spans?, nw?, ns?, sent?, sentSpans? }     (no note text)
//       from: 'typed' (the Visit times card, day.vt) / 'clock' (the time clock keeps the times) / '' (none);
//       spans: [[start, end]] when typed (they are lost with the day otherwise); nw: [[last, first, mrn]] nothing
//       written; ns: [[last, first, mrn, reason]] marked Not seen; sent: when the Visit times list was shared
//       (day.vtSent); sentSpans: the times it was shared with (day.vtSentTimes, from version 90 on).
//       '~' can never start a building id (app.js cleanBuilding), and the key starts with the date, so version 89's
//       400-day clean-up ages these out correctly too.
//
// THE VISIT RECORD (shared spec 12/16/2026, section 2): one building and one day, sent to the computer after Send day.
import { visitTimes, clock12, formatDate, noteType, seenAt, notSeenWhy, vtHeadLines, vtListLine } from './note.js';

export const VISITS_BUILD = 90;
export const DAYS_KEY = '~days';
export const KINDS = ['PN', 'MN', 'HP', 'DC'];
const HM = /^\d{1,2}:\d{2}$/;
const toMin = (t) => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(t || '')); return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : null; };
const hhmm = (n) => `${String(Math.floor(n / 60) % 24).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

// ---------- the day itself ----------
/** The patients seen on a day: a note, and not marked Not seen - the Visit times card's own rule (APP-12-08A vtSeen). List order. */
export const seenPts = (d) => (d?.patients || []).filter((p) => !p.notSeen && String(p.text || '').trim());
/** On the list with nothing written, and not marked Not seen. */
export const notWrittenPts = (d) => (d?.patients || []).filter((p) => !p.notSeen && !String(p.text || '').trim());
/** Where the day's times come from - the Visit times card's own rule (APP-12-08A vtOverride / vtSpans): typed Start AND End
 *  win over the time clock. Returns { from: 'typed' | 'clock' | '', spans: [{ in, out }] }. */
export function dayTimes(d, clockSegs) {
  const t = d?.vt || {};
  if (/^\d{2}:\d{2}$/.test(t.start || '') && /^\d{2}:\d{2}$/.test(t.end || '')) return { from: 'typed', spans: [{ in: t.start, out: t.end }] };
  const spans = (Array.isArray(clockSegs) ? clockSegs : []).filter((s) => s && s.in).map((s) => ({ in: s.in, out: s.out || '' }));
  return { from: spans.length ? 'clock' : '', spans };
}
const nameRow = (p) => [p.last || '', p.first || '', String(p.mrn || '')];

/** What the visit log keeps for one building-day: { rows, info }, or null when nobody was seen (no calendar day). */
export function logEntry(d, clockSegs) {
  const seen = seenPts(d);
  if (!seen.length) return null;
  const rows = seen.map((p) => { const r = [...nameRow(p), noteType(p)]; if (seenAt(p) !== 'Acute') r.push(seenAt(p)); return r; });
  const t = dayTimes(d, clockSegs);
  const info = { from: t.from };
  if (t.from === 'typed') info.spans = t.spans.map((s) => [s.in, s.out]);
  const nw = notWrittenPts(d).map(nameRow);
  const ns = (d.patients || []).filter((p) => p.notSeen).map((p) => [...nameRow(p), notSeenWhy(p)]);
  if (nw.length) info.nw = nw;
  if (ns.length) info.ns = ns;
  if (d.vtSent) {
    info.sent = d.vtSent;
    if (Array.isArray(d.vtSentTimes)) info.sentSpans = d.vtSentTimes.map((s) => [s.in || '', s.out || '']);
  }
  return { rows, info };
}
/** A row of the log as a patient. Old rows (version 78) have no kind. */
export const rowPt = (r) => ({ last: r[0] || '', first: r[1] || '', mrn: String(r[2] || ''), kind: KINDS.includes(r[3]) ? r[3] : '', where: r[4] || 'Acute' });
/** True when every row has its note kind (version 90 on); false = an old entry: names only. */
export const rowsHaveKinds = (rows) => Array.isArray(rows) && rows.length > 0 && rows.every((r) => Array.isArray(r) && KINDS.includes(r[3]));

// ---------- one building-day, for the calendar ----------
/**
 * date, id, name; rows from the log; info = log['~days'][date|id] (missing for an old entry); clockSegs = the time clock's
 * stretches for that date and building (never aged off, so it is read live: a time fixed later shows); onPhone = the day
 * itself is still on the phone. Returns what the month, the day sheet and the visit list show.
 */
export function buildingDay({ date, id, name, rows, info, clockSegs, onPhone = false }) {
  const kinds = rowsHaveKinds(rows);
  const pts = (rows || []).map(rowPt);
  const known = kinds && !!info; // the times, the sharing and the checks are known for this day
  let from = ''; let spans = []; let r = null;
  if (known) {
    if (info.from === 'typed' && Array.isArray(info.spans) && info.spans.length) { from = 'typed'; spans = info.spans.map(([a, b]) => ({ in: a, out: b || '' })); }
    else { spans = (Array.isArray(clockSegs) ? clockSegs : []).filter((s) => s && s.in).map((s) => ({ in: s.in, out: s.out || '' })); from = spans.length ? 'clock' : ''; }
    r = visitTimes(spans, pts.map((p) => ({ type: p.kind })));
  }
  const open = spans.some((s) => s.in && !s.out);
  const ins = spans.map((s) => toMin(s.in)).filter((x) => x != null);
  const outs = spans.map((s) => toMin(s.out)).filter((x) => x != null);
  const startMin = r?.ok ? toMin(r.start) : ins.length ? Math.min(...ins) : null;
  const endMin = r?.ok ? toMin(r.end) : !open && outs.length ? Math.max(...outs) : null;
  return {
    date, id, name, pts, kinds, known, onPhone, from, spans, r,
    ok: !!r?.ok, open, startMin, endMin, start: startMin == null ? '' : hhmm(startMin), end: endMin == null ? '' : hhmm(endMin),
    total: r?.ok ? r.total : null,
    nw: (info?.nw || []).map((x) => ({ last: x[0] || '', first: x[1] || '', mrn: String(x[2] || '') })),
    ns: (info?.ns || []).map((x) => ({ last: x[0] || '', first: x[1] || '', mrn: String(x[2] || ''), reason: x[3] || '' })),
    sent: known ? info.sent || 0 : 0,
    sentSpans: known && Array.isArray(info.sentSpans) ? info.sentSpans.map(([a, b]) => ({ in: a, out: b || '' })) : null,
  };
}
/** Was the list shared with other times than it has now? (Only known from version 90 on: false when not known.) */
export function sharedTimesDiffer(bd) {
  if (!bd.sent || !bd.sentSpans) return false;
  const key = (list) => JSON.stringify(list.map((s) => [s.in, s.out || '']));
  return key(bd.sentSpans) !== key(bd.spans);
}
/** "3:30 - 4:00 PM", "11:45 AM - 12:50 PM" */
export function range12(a, b) {
  const A = clock12(a); const B = clock12(b);
  if (!A || !B) return A || B;
  return A.slice(-2) === B.slice(-2) ? `${A.slice(0, -3)} - ${B}` : `${A} - ${B}`;
}
/** "5 patients · 2 MN · 3 PN": the rarer kinds first. */
export function kindsLine(pts) {
  const n = {}; for (const p of pts) if (p.kind) n[p.kind] = (n[p.kind] || 0) + 1;
  return ['MN', 'HP', 'DC', 'PN'].filter((k) => n[k]).map((k) => `${n[k]} ${k}`).join(' · ');
}

// ---------- the things to check on a day ----------
// His approved picture A4: "N things to check" - a building with no end time (visit times not worked out), patients with
// no note, and two buildings' times overlapping. Only for a day that is over (never today), only for days the log knows.
const segsOf = (bd) => bd.spans.map((s) => [toMin(s.in), s.out ? toMin(s.out) : Infinity]).filter(([a, b]) => a != null && b != null && b > a);
/** [{ kind: 'noend' | 'notimes' | 'short' | 'nonote' | 'overlap', id, id2?, text }] for one date's building-days. */
export function dayChecks(bds) {
  const list = bds.filter((b) => b.known).sort(byStart);
  const out = [];
  for (const b of list) {
    if (b.ok) continue;
    if (b.open) out.push({ kind: 'noend', id: b.id, text: `${b.name}: no end time - visit times not worked out` });
    else if (!b.spans.length) out.push({ kind: 'notimes', id: b.id, text: `${b.name}: no start or end time - visit times not worked out` });
    else out.push({ kind: 'short', id: b.id, text: `${b.name}: not enough time for ${plural(b.pts.length, 'visit')} - visit times not worked out` });
  }
  for (const b of list) if (b.nw.length) out.push({ kind: 'nonote', id: b.id, text: `${b.name}: ${plural(b.nw.length, 'patient')} with no note` });
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      let lo = Infinity; let hi = Infinity;
      for (const [a0, a1] of segsOf(list[i])) {
        for (const [b0, b1] of segsOf(list[j])) {
          const s = Math.max(a0, b0); const e = Math.min(a1, b1);
          if (s < e && s < lo) { lo = s; hi = e; }
        }
      }
      if (lo === Infinity) continue;
      const when = hi === Infinity ? `from ${clock12(hhmm(lo))}` : range12(hhmm(lo), hhmm(hi));
      out.push({ kind: 'overlap', id: list[i].id, id2: list[j].id, text: `${list[i].name} and ${list[j].name} times overlap ${when}` });
    }
  }
  return out;
}
/** The order seen: by start time; a building-day with no known start goes last, then by name. */
export function byStart(a, b) {
  const x = a.startMin ?? Infinity; const y = b.startMin ?? Infinity;
  return x - y || String(a.name).localeCompare(String(b.name));
}

// ---------- the month ----------
/** The month summary of approved picture A1 from the building-days of the month (already cut at today for this month). */
export function monthSummary(bds, order = []) {
  const at = (id) => { const i = order.indexOf(id); return i < 0 ? order.length : i; };
  const byB = new Map();
  const kinds = { PN: 0, MN: 0, HP: 0, DC: 0 };
  let visits = 0; let minutes = 0; let shared = 0; let knownN = 0;
  for (const b of bds) {
    visits += b.pts.length;
    if (b.ok) minutes += b.total;
    for (const p of b.pts) if (p.kind) kinds[p.kind]++;
    if (b.known) { knownN++; if (b.sent) shared++; }
    const x = byB.get(b.id) || { id: b.id, name: b.name, dates: new Set(), visits: 0, minutes: 0, known: 0 };
    x.dates.add(b.date); x.visits += b.pts.length; if (b.ok) x.minutes += b.total; if (b.known) x.known++;
    byB.set(b.id, x);
  }
  const list = [...byB.values()].map((x) => ({ id: x.id, name: x.name, days: x.dates.size, visits: x.visits, minutes: x.minutes, known: x.known }))
    .sort((a, b) => at(a.id) - at(b.id) || a.name.localeCompare(b.name));
  return { days: new Set(bds.map((b) => b.date)).size, visits, minutes, byB: list, kinds, shared, sharedOf: knownN, buildingDays: bds.length };
}

// ---------- building colours (shared spec, section 7: both builders use exactly this table) ----------
// A building is matched by its name with spaces, capitals and punctuation removed. [light, dark]. Amber, red and the green
// of "done" stay off the buildings (they mean "check", DC and done).
const COLOURS = [
  [['wellsprings'], '#257de0', '#338ced'],
  [['springdale', 'springdalepostacute'], '#008a17', '#0aac23'],
  [['desertblossom'], '#ee7fac', '#e24d8b'],
  [['showlow', 'havenhealthofshowlow'], '#6a4ce2', '#9887ef'],
  [['lakeside', 'havenhealthoflakeside'], '#00b894', '#00a888'],
  [['heritagecourt'], '#8d6e63', '#a1887f'],
  [['montecito'], '#607d8b', '#90a4ae'],
  [['altamesa'], '#c2185b', '#f06292'],
  [['tempepostacute'], '#00838f', '#4dd0e1'],
  [['mobile'], '#3949ab', '#7986cb'],
];
export const OTHER_COLOUR = ['#757575', '#bdbdbd'];
export const squash = (name) => String(name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
/** [light, dark] for a building name. */
export function buildingColour(name) {
  const s = squash(name);
  const hit = COLOURS.find(([names]) => names.includes(s));
  return hit ? [hit[1], hit[2]] : [...OTHER_COLOUR];
}

// ---------- the visit record (shared spec, sections 2 and 5) ----------
export const RECORD_FORMAT = 'bedside-visit-record';
/** "2026-12-12T17:42:10-07:00": the phone's own clock, with its offset from UTC. */
export function localIso(ms = Date.now()) {
  const d = new Date(ms);
  const p2 = (n) => String(Math.floor(Math.abs(n))).padStart(2, '0');
  const off = -d.getTimezoneOffset();
  return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}T${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}${off < 0 ? '-' : '+'}${p2(off / 60)}:${p2(off % 60)}`;
}
const nameOf = (p) => ({ last: String(p.last || '').trim(), first: String(p.first || '').trim(), mrn: String(p.mrn || '').trim() });
/**
 * The record of a building-day that is still on the phone (from: "day"). name = the building's name exactly as Send day gives
 * it to the receiver. head / foot / each patient's line are the Visit times card's own strings at this moment. When the times
 * cannot be worked out the record is still made, with the app's own sentence in times_error.
 */
export function recordFromDay(d, { name, clockSegs, appVersion = 0, now = Date.now() } = {}) {
  const seen = seenPts(d);
  const t = dayTimes(d, clockSegs);
  const r = visitTimes(t.spans, seen.map((p) => ({ type: noteType(p) })));
  const head = r.ok ? vtHeadLines(name, d.date, r) : null;
  const ins = t.spans.map((s) => toMin(s.in)).filter((x) => x != null);
  const outs = t.spans.map((s) => toMin(s.out)).filter((x) => x != null);
  const open = t.spans.some((s) => s.in && !s.out);
  const rec = {
    format: RECORD_FORMAT, version: 1, from: 'day', app_version: appVersion, sent_at: localIso(now), date: d.date, building: name,
    start: r.ok ? r.start : ins.length ? hhmm(Math.min(...ins)) : '',
    end: r.ok ? r.end : !open && outs.length ? hhmm(Math.max(...outs)) : '',
    total: r.ok ? r.total : null,
    times_from: t.from,
    head: r.ok ? head.slice(0, 3) : [],
    foot: r.ok ? head[3] : '',
    patients: seen.map((p, i) => ({ n: i + 1, ...nameOf(p), note: noteType(p), seen_at: seenAt(p),
      ...(r.ok ? { time: r.rows[i].at, minutes: r.rows[i].minutes, line: vtListLine(i, p, noteType(p), r.rows[i]) } : {}) })),
    not_written: notWrittenPts(d).map(nameOf),
    not_seen: (d.patients || []).filter((p) => p.notSeen).map((p) => ({ ...nameOf(p), reason: notSeenWhy(p) })),
  };
  if (!r.ok) rec.times_error = r.error;
  return rec;
}
/** The record of an older building-day from the visit log (from: "log"): names (and the note kind when the log kept it). */
export function recordFromLog(rows, info, { date, name, appVersion = 0, now = Date.now() } = {}) {
  return {
    format: RECORD_FORMAT, version: 1, from: 'log', app_version: appVersion, sent_at: localIso(now), date, building: name,
    start: '', end: '', total: null, times_from: '', head: [], foot: '',
    patients: (rows || []).map((r, i) => { const p = rowPt(r); return { n: i + 1, ...nameOf(p), ...(p.kind ? { note: p.kind } : {}) }; }),
    not_written: (info?.nw || []).map((x) => nameOf({ last: x[0], first: x[1], mrn: x[2] })),
    not_seen: (info?.ns || []).map((x) => ({ ...nameOf({ last: x[0], first: x[1], mrn: x[2] }), reason: x[3] || '' })),
  };
}
/** A short fingerprint of a record's content: when it was sent and by which app version are left out, so the same day
 *  sent again later has the same fingerprint, and a changed end time (for example) has a new one. */
export function recordHash(rec) {
  const { sent_at: _s, app_version: _v, ...rest } = rec || {};
  const str = JSON.stringify(rest);
  let h1 = 0xdeadbeef; let h2 = 0x41c6ce57; // cyrb53
  for (let i = 0; i < str.length; i++) { const c = str.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}
export const RECORDS_PER_SEND = 60; // shared spec section 5: "At most 60 records per Send day, so it can never stall a send"
/**
 * Which records one computer address gets now, in the order to send them.
 * cands: [{ key: 'date|building id', date, name, from: 'day' | 'log', hash }]. had: what that address got before,
 * { [key]: { h: hash, f: 'day' | 'log', has: 'day' | 'log', bad?: 1 } }. first: the building-day Send day just sent - it
 * always goes, first. The rest: what the address does not have, or has with other content; oldest first. A log record is
 * never sent where the computer keeps a day record (the receiver would keep the day record anyway).
 */
export function chooseRecords(cands, had = {}, { first = '', limit = RECORDS_PER_SEND } = {}) {
  const want = (c) => {
    if (c.key === first) return true;
    const h = had[c.key];
    if (!h) return true;
    if (c.from === 'log' && h.has === 'day') return false;
    return h.h !== c.hash;
  };
  const order = (a, b) => (b.key === first) - (a.key === first) || (a.date < b.date ? -1 : a.date > b.date ? 1 : 0) || String(a.name).localeCompare(String(b.name)) || (a.key < b.key ? -1 : 1);
  return cands.filter(want).sort(order).slice(0, Math.max(0, limit));
}
// ===== APP-12-16A  END =====
