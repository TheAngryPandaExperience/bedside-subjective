// APP-12-16A (version 90): the month-grid calendar and the visit records for the computer. Made-up patients only (water
// birds, MRNs from 8000). His words: "I want to make a calendar that populates the days that patients were seen ...", "I want
// the calendar also on the desktop", "build it". Shared spec 12/16/2026.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import { visitTimes, clock12, formatDate, noteType, vtHeadLines, vtWho, vtListLine, NOTE_BUILD } from '../../app/js/note.js';
import {
  VISITS_BUILD, DAYS_KEY, seenPts, dayTimes, logEntry, rowPt, rowsHaveKinds, buildingDay, dayChecks, byStart, monthSummary, kindsLine, range12,
  sharedTimesDiffer, buildingColour, squash, localIso, recordFromDay, recordFromLog, recordHash, chooseRecords, RECORDS_PER_SEND,
} from '../../app/js/visits.js';
import { CAL_VIEWS, calView, looksSummary, CAL_CSS, LOOK_CSS, LOOK_BUILD } from '../../app/js/look.js';

const read = (f) => fs.readFileSync(new URL(`../../app/${f}`, import.meta.url), 'utf8');
const NOTE = 'Pt assessed at the bedside. Denies chest pain.'; // made-up note text: it must never reach a record

// ---- the version 89 code, copied word for word from app.js (APP-12-08A), to prove the words did not change in the move ----
function v89Head(name, iso, r) {
  const each = r.others ? (Number.isInteger(r.each) ? `${r.each} minutes each` : `${Math.floor(r.each)} or ${Math.ceil(r.each)} minutes each`) : '';
  return [`${name || 'No building'} - ${formatDate(iso)}`,
    `Start ${clock12(r.start)}   End ${clock12(r.end)}   Total ${r.total} minutes${r.breaks ? ` (breaks of ${r.breaks} minutes left out)` : ''}`,
    `${r.hp} HP note${r.hp === 1 ? '' : 's'} at ${r.hpMin} minutes${r.others ? `; ${r.others} other note${r.others === 1 ? '' : 's'}, ${each}` : ''}${r.left ? `; ${r.left} minutes not given to a visit` : ''}`,
    'Times are worked out from the start and end time. They are not the times recorded at each visit.'];
}
const v89Who = (p) => `${String(p.last).trim().toUpperCase()}, ${String(p.first).trim().toUpperCase()} (${p.mrn})`;
const v89Line = (i, p, kind, row) => `${i + 1}. ${v89Who(p)} - ${kind} - ${clock12(row.at)} (${row.minutes} min)`;

// ---- made-up days ----
const pt = (last, first, mrn, extra = {}) => ({ last, first, mrn, text: NOTE, status: 'done', ...extra });
/** Wellsprings 12/12 of the approved pictures: 3:30 - 4:00 PM, 2 MN then 3 PN, one with nothing written, one not seen. */
function wellsprings() {
  return {
    id: 'Wellsprings|2026-12-12', date: '2026-12-12', building: 'Wellsprings', sends: [{ n: 1, at: 1, hashes: { 8000: 'x' } }],
    patients: [pt('Duck', 'Ella', '8000', { ntype: 'MN' }), pt('Drake', 'Ned', '8001', { ntype: 'MN' }), pt('Mallard', 'El', '8002'),
      pt('Tern', 'Tom', '8010', { text: '' }), pt('Teal', 'Greta', '8003'), pt('Coot', 'Cora', '8011', { notSeen: 'at specialist appointment', notSeenNote: { 'at specialist appointment': 'typed words that stay on the phone' } }),
      pt('Wigeon', 'Al', '8004', { where: 'LTC' })],
  };
}
const CLOCK = [{ in: '15:30', out: '16:00' }];

test('version 90; the build stamps; the files are marked and have no look-behind', () => {
  // APP-12-17A (version 91): "90" became "90 or later" here on purpose - version 91 raised the version number and look.js's
  // build stamp (rules 7 and 8 of CLAUDE.md), as the 1213 tests already allow for theirs.
  const atLeast90 = (n) => Number(n) >= 90;
  assert.ok(atLeast90((/self\.BEDSIDE_VERSION = (\d+);/.exec(read('js/version.js')) || [])[1]));
  assert.ok(atLeast90(VISITS_BUILD) && atLeast90(NOTE_BUILD) && atLeast90(LOOK_BUILD));
  const app = read('js/app.js');
  const needs = (f, stamp) => atLeast90((new RegExp(`'${f.replace('.', '\\.')}': \\[${stamp}, (\\d+)\\]`).exec(app) || [])[1]);
  assert.ok(needs('note.js', 'NOTE_BUILD') && needs('look.js', 'LOOK_BUILD') && needs('visits.js', 'VISITS_BUILD'), 'NEEDS asks for the new files');
  assert.ok(read('sw.js').includes("'js/visits.js'"), 'the offline copy has visits.js');
  for (const f of ['js/app.js', 'js/visits.js', 'js/note.js', 'js/look.js', 'js/store.js']) {
    const s = read(f);
    assert.ok(s.includes('APP-12-16A  START') && s.includes('APP-12-16A  END'), `${f}: marked`);
    assert.equal(s.split('APP-12-16A  START').length, s.split('APP-12-16A  END').length, `${f}: every START has an END`);
    assert.ok(!/\(\?<[=!]/.test(s), `${f}: no look-behind`);
  }
  assert.ok(!read('css/app.css').includes('mgcal'), 'css/app.css not changed for it');
});

test('the Visit times words moved to note.js unchanged (compared with the version 89 code)', () => {
  const cases = [
    [[{ in: '15:30', out: '16:00' }], ['MN', 'MN', 'PN', 'PN', 'PN']],
    [[{ in: '16:20', out: '17:40' }], ['PN', 'MN', 'PN', 'HP', 'PN', 'PN', 'PN', 'PN', 'PN']],
    [[{ in: '08:00', out: '09:30' }], ['PN', 'HP', 'PN', 'PN', 'DC']],
    [[{ in: '08:00', out: '10:00' }, { in: '13:00', out: '14:30' }], ['PN', 'PN', 'PN', 'HP']],
    [[{ in: '11:00', out: '11:30' }], ['HP']],
    [[{ in: '11:00', out: '11:31' }], ['HP', 'HP']].map((x, i) => (i ? ['HP', 'HP'] : [{ in: '11:00', out: '11:31' }])),
    [[{ in: '09:00', out: '09:07' }], ['PN', 'PN', 'PN']],
    [[{ in: '23:00', out: '23:59' }], ['PN']],
  ];
  let n = 0;
  for (const [spans, kinds] of cases) {
    const r = visitTimes(spans, kinds.map((type) => ({ type })));
    if (!r.ok) continue;
    for (const name of ['Wellsprings', 'Desert Blossom', '']) {
      assert.deepEqual(vtHeadLines(name, '2026-12-09', r), v89Head(name, '2026-12-09', r));
      n++;
    }
    kinds.forEach((k, i) => { const p = { last: ' Duck ', first: 'ella', mrn: '8000' }; assert.equal(vtListLine(i, p, k, r.rows[i]), v89Line(i, p, k, r.rows[i])); });
  }
  assert.ok(n >= 18, `compared ${n} headings`);
  assert.equal(vtWho({ last: 'Duck', first: 'Ella', mrn: '8000' }), 'DUCK, ELLA (8000)');
  const app = read('js/app.js');
  assert.ok(app.includes('const vtHead = (r, d = day) => vtHeadLines(bname(d.building), d.date, r);') && app.includes('vtListLine(i, p, noteType(p), d.r.rows[i])'), 'the card, Copy list and the Word file use them');
});

test('the visit record of a day still on the phone: the spec\'s fields, the card\'s exact strings, no note text', () => {
  const d = wellsprings();
  const rec = recordFromDay(d, { name: 'Wellsprings', clockSegs: CLOCK, appVersion: 90, now: Date.parse('2026-12-13T00:42:10Z') });
  assert.deepEqual(Object.keys(rec), ['format', 'version', 'from', 'app_version', 'sent_at', 'date', 'building', 'start', 'end', 'total', 'times_from', 'head', 'foot', 'patients', 'not_written', 'not_seen']);
  assert.equal(rec.format, 'bedside-visit-record'); assert.equal(rec.version, 1); assert.equal(rec.from, 'day'); assert.equal(rec.app_version, 90);
  assert.match(rec.sent_at, /^2026-12-1[23]T\d{2}:\d{2}:10[+-]\d{2}:\d{2}$/);
  assert.equal(rec.date, '2026-12-12'); assert.equal(rec.building, 'Wellsprings');
  assert.equal(rec.start, '15:30'); assert.equal(rec.end, '16:00'); assert.equal(rec.total, 30); assert.equal(rec.times_from, 'clock');
  // the spec's example, word for word
  assert.deepEqual(rec.head, ['Wellsprings - 12/12/2026', 'Start 3:30 PM   End 4:00 PM   Total 30 minutes', '0 HP notes at 15 minutes; 5 other notes, 6 minutes each']);
  assert.equal(rec.foot, 'Times are worked out from the start and end time. They are not the times recorded at each visit.');
  assert.deepEqual(rec.patients[0], { n: 1, last: 'Duck', first: 'Ella', mrn: '8000', note: 'MN', seen_at: 'Acute', time: '15:30', minutes: 6, line: '1. DUCK, ELLA (8000) - MN - 3:30 PM (6 min)' });
  assert.deepEqual(rec.patients.map((p) => p.line), ['1. DUCK, ELLA (8000) - MN - 3:30 PM (6 min)', '2. DRAKE, NED (8001) - MN - 3:36 PM (6 min)',
    '3. MALLARD, EL (8002) - PN - 3:42 PM (6 min)', '4. TEAL, GRETA (8003) - PN - 3:48 PM (6 min)', '5. WIGEON, AL (8004) - PN - 3:54 PM (6 min)']);
  assert.deepEqual(rec.patients.map((p) => p.seen_at), ['Acute', 'Acute', 'Acute', 'Acute', 'LTC']);
  assert.deepEqual(rec.patients.map((p) => p.n), [1, 2, 3, 4, 5], 'the seen, in LIST ORDER, numbered from 1');
  assert.deepEqual(rec.not_written, [{ last: 'Tern', first: 'Tom', mrn: '8010' }]);
  assert.deepEqual(rec.not_seen, [{ last: 'Coot', first: 'Cora', mrn: '8011', reason: 'at specialist appointment' }], 'the reason words only');
  const json = JSON.stringify(rec);
  assert.ok(!json.includes('Denies') && !json.includes('assessed') && !json.includes('typed words'), 'no note text and none of his typed Not seen words');
  assert.ok(json.length < 2000, `about 1 KB (${json.length} bytes)`);
  // the same strings as the card's Copy list gives (head lines 1-2, then every line)
  const r = visitTimes(CLOCK, seenPts(d).map((p) => ({ type: noteType(p) })));
  assert.deepEqual([rec.head[0], rec.head[1], ...rec.patients.map((p) => p.line)], [...v89Head('Wellsprings', d.date, r).slice(0, 2), ...seenPts(d).map((p, i) => v89Line(i, p, noteType(p), r.rows[i]))]);
});

test('typed Start and End win over the time clock (the card\'s own rule)', () => {
  const d = { ...wellsprings(), vt: { start: '15:00', end: '16:00' } };
  const rec = recordFromDay(d, { name: 'Wellsprings', clockSegs: CLOCK, appVersion: 90 });
  assert.equal(rec.times_from, 'typed'); assert.equal(rec.start, '15:00'); assert.equal(rec.total, 60);
  assert.deepEqual(dayTimes(d, CLOCK), { from: 'typed', spans: [{ in: '15:00', out: '16:00' }] });
  assert.deepEqual(dayTimes({ vt: { start: '15:00' } }, CLOCK), { from: 'clock', spans: [{ in: '15:30', out: '16:00' }] }, 'a Start alone does not count');
});

test('when the times cannot be worked out the record still goes, with the app\'s own sentence', () => {
  const still = recordFromDay(wellsprings(), { name: 'Wellsprings', clockSegs: [{ in: '16:10', out: '' }], appVersion: 90 });
  assert.equal(still.start, '16:10'); assert.equal(still.end, ''); assert.equal(still.total, null);
  assert.deepEqual(still.head, []); assert.equal(still.foot, ''); assert.equal(still.times_from, 'clock');
  assert.equal(still.times_error, 'You are still clocked in. Clock out (or type the end time) to get the visit times.');
  assert.deepEqual(Object.keys(still.patients[0]), ['n', 'last', 'first', 'mrn', 'note', 'seen_at'], 'no time, minutes or line');
  const none = recordFromDay(wellsprings(), { name: 'Wellsprings', clockSegs: [], appVersion: 90 });
  assert.equal(none.start, ''); assert.equal(none.end, ''); assert.equal(none.times_from, '');
  assert.equal(none.times_error, 'There is no start and end time for this building today. Clock in and out, or type the times.');
  const short = recordFromDay(wellsprings(), { name: 'Wellsprings', clockSegs: [{ in: '15:30', out: '15:33' }], appVersion: 90 });
  assert.equal(short.start, '15:30'); assert.equal(short.end, '15:33'); assert.equal(short.total, null);
  assert.equal(short.times_error, 'Not enough time: 3 minutes for 5 visits. Check the start and end times.');
});

test('the record of an older day from the log: names (and the kind when kept), no times', () => {
  const rows = [['Duck', 'Ella', '8000', 'MN'], ['Drake', 'Ned', '8001', 'PN', 'LTC']];
  const rec = recordFromLog(rows, { from: 'clock', nw: [['Tern', 'Tom', '8010']], ns: [['Coot', 'Cora', '8011', 'not admitted']] }, { date: '2026-12-01', name: 'Wellsprings', appVersion: 90 });
  assert.equal(rec.from, 'log'); assert.equal(rec.start, ''); assert.equal(rec.end, ''); assert.equal(rec.total, null); assert.equal(rec.times_from, '');
  assert.deepEqual(rec.head, []); assert.equal(rec.foot, '');
  assert.deepEqual(rec.patients, [{ n: 1, last: 'Duck', first: 'Ella', mrn: '8000', note: 'MN' }, { n: 2, last: 'Drake', first: 'Ned', mrn: '8001', note: 'PN' }]);
  assert.deepEqual(rec.not_written, [{ last: 'Tern', first: 'Tom', mrn: '8010' }]);
  assert.deepEqual(rec.not_seen, [{ last: 'Coot', first: 'Cora', mrn: '8011', reason: 'not admitted' }]);
  const old = recordFromLog([['Duck', 'Ella', '8000']], undefined, { date: '2026-12-01', name: 'Wellsprings' });
  assert.deepEqual(old.patients, [{ n: 1, last: 'Duck', first: 'Ella', mrn: '8000' }], 'an old entry: names only');
  assert.deepEqual(old.not_written, []); assert.deepEqual(old.not_seen, []);
});

test('the fingerprint ignores when it was sent, and changes with the content', () => {
  const a = recordFromDay(wellsprings(), { name: 'Wellsprings', clockSegs: CLOCK, appVersion: 90, now: 1 });
  const b = recordFromDay(wellsprings(), { name: 'Wellsprings', clockSegs: CLOCK, appVersion: 91, now: 999999999 });
  const c = recordFromDay(wellsprings(), { name: 'Wellsprings', clockSegs: [{ in: '15:30', out: '16:05' }], appVersion: 90, now: 1 });
  assert.equal(recordHash(a), recordHash(b));
  assert.notEqual(recordHash(a), recordHash(c), 'an end time fixed after sending is a new fingerprint');
  assert.match(localIso(Date.parse('2026-12-12T17:42:10Z')), /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$/);
});

test('the visit log: the seen in list order with kinds; times, sharing, no-note and not-seen names; no note text', () => {
  const d = { ...wellsprings(), vtSent: 1765586700000, vtSentTimes: [{ in: '15:30', out: '16:00' }] };
  const e = logEntry(d, CLOCK);
  assert.deepEqual(e.rows, [['Duck', 'Ella', '8000', 'MN'], ['Drake', 'Ned', '8001', 'MN'], ['Mallard', 'El', '8002', 'PN'], ['Teal', 'Greta', '8003', 'PN'], ['Wigeon', 'Al', '8004', 'PN', 'LTC']]);
  assert.deepEqual(e.info, { from: 'clock', nw: [['Tern', 'Tom', '8010']], ns: [['Coot', 'Cora', '8011', 'at specialist appointment']], sent: 1765586700000, sentSpans: [['15:30', '16:00']] });
  assert.ok(!JSON.stringify(e).includes('Denies') && !JSON.stringify(e).includes('typed words'), 'no note text, no typed words');
  assert.deepEqual(logEntry({ ...d, vt: { start: '15:00', end: '16:00' } }, CLOCK).info.spans, [['15:00', '16:00']], 'typed times are copied (they go with the day)');
  assert.equal(logEntry({ date: '2026-12-12', patients: [pt('Duck', 'Ella', '8000', { text: '  ' })] }, CLOCK), null, 'nobody seen: no calendar day');
  // version 78's calendar reads the first three places of a row: they are where they were
  for (const r of e.rows) { assert.equal(typeof r[0], 'string'); assert.equal(typeof r[1], 'string'); assert.match(r[2], /^80\d\d$/); }
  assert.equal(DAYS_KEY, '~days');
  assert.ok(!/^~/.test('Wellsprings') && read('js/app.js').includes("const cleanBuilding = (s) => String(s).replace(/[^A-Za-z0-9 _.\\-]/g, '')"), 'a building id can never start with ~');
});

test('old entries (version 78: [last, first, mrn]) keep working and show names only', () => {
  const old = [['Duck', 'Ella', '8000'], ['Drake', 'Ned', '8001']];
  assert.equal(rowsHaveKinds(old), false);
  assert.deepEqual(rowPt(old[0]), { last: 'Duck', first: 'Ella', mrn: '8000', kind: '', where: 'Acute' });
  const bd = buildingDay({ date: '2026-12-08', id: 'Wellsprings', name: 'Wellsprings', rows: old, info: undefined, clockSegs: CLOCK });
  assert.equal(bd.kinds, false); assert.equal(bd.known, false); assert.equal(bd.r, null); assert.equal(bd.ok, false); assert.equal(bd.sent, 0);
  assert.deepEqual(bd.pts.map((p) => p.last), ['Duck', 'Drake']);
  assert.deepEqual(dayChecks([bd]), [], 'nothing is flagged on a day whose times were never kept');
  const mixed = buildingDay({ date: '2026-12-08', id: 'W', name: 'W', rows: [['Duck', 'Ella', '8000', 'MN'], ['Drake', 'Ned', '8001']], info: { from: 'clock' }, clockSegs: CLOCK });
  assert.equal(mixed.known, false, 'a row without its kind makes the day names only');
});

test('a building-day for the calendar: clocked times are read live (a time fixed later shows); typed ones from the log', () => {
  const rows = logEntry(wellsprings(), CLOCK).rows;
  const open = buildingDay({ date: '2026-12-12', id: 'Wellsprings', name: 'Wellsprings', rows, info: { from: 'clock' }, clockSegs: [{ in: '15:30', out: '' }] });
  assert.equal(open.ok, false); assert.equal(open.open, true); assert.equal(open.start, '15:30'); assert.equal(open.end, '');
  const fixed = buildingDay({ date: '2026-12-12', id: 'Wellsprings', name: 'Wellsprings', rows, info: { from: 'clock' }, clockSegs: CLOCK });
  assert.equal(fixed.ok, true); assert.equal(fixed.total, 30); assert.equal(fixed.start, '15:30'); assert.equal(fixed.end, '16:00');
  const typed = buildingDay({ date: '2026-12-12', id: 'Wellsprings', name: 'Wellsprings', rows, info: { from: 'typed', spans: [['15:00', '16:00']] }, clockSegs: CLOCK });
  assert.equal(typed.total, 60); assert.equal(typed.from, 'typed');
  assert.equal(kindsLine(fixed.pts), '2 MN · 3 PN');
  assert.equal(range12('15:30', '16:00'), '3:30 - 4:00 PM'); assert.equal(range12('11:45', '12:50'), '11:45 AM - 12:50 PM');
  const shared = buildingDay({ date: '2026-12-12', id: 'W', name: 'W', rows, info: { from: 'clock', sent: 5, sentSpans: [['15:30', '15:55']] }, clockSegs: CLOCK });
  assert.equal(sharedTimesDiffer(shared), true, 'shared with other times than it has now');
  assert.equal(sharedTimesDiffer({ ...shared, sentSpans: [{ in: '15:30', out: '16:00' }] }), false);
});

test('the things to check (approved picture A4), in his pictures\' words', () => {
  const mk = (id, rows, info, clock) => buildingDay({ date: '2026-12-09', id, name: id, rows, info, clockSegs: clock });
  const pts = (n) => Array.from({ length: n }, (_, i) => ['Bird', `B${i}`, String(8040 + i), 'PN']);
  const db = mk('Desert Blossom', pts(8), { from: 'clock', nw: [['Godwit', 'Gordy', '8047'], ['Sanderling', 'Sid', '8049']] }, [{ in: '08:00', out: '09:50' }]);
  const w = mk('Wellsprings', pts(11), { from: 'clock' }, [{ in: '14:20', out: '16:20' }]);
  const s = mk('Springdale', pts(6), { from: 'clock' }, [{ in: '16:10', out: '' }]);
  const list = [s, w, db].sort(byStart);
  assert.deepEqual(list.map((b) => b.id), ['Desert Blossom', 'Wellsprings', 'Springdale'], 'the order seen');
  assert.deepEqual(dayChecks(list).map((c) => c.text), ['Springdale: no end time - visit times not worked out', 'Desert Blossom: 2 patients with no note', 'Wellsprings and Springdale times overlap 4:10 - 4:20 PM']);
  assert.deepEqual(dayChecks(list).map((c) => c.kind), ['noend', 'nonote', 'overlap']);
  const none = mk('Lakeside', pts(2), { from: '' }, []);
  const short = mk('Show Low', pts(5), { from: 'clock' }, [{ in: '09:00', out: '09:03' }]);
  assert.deepEqual(dayChecks([none, short]).map((c) => c.text), ['Show Low: not enough time for 5 visits - visit times not worked out', 'Lakeside: no start or end time - visit times not worked out']);
  const brk = mk('A', pts(2), { from: 'clock' }, [{ in: '08:00', out: '10:00' }, { in: '13:00', out: '14:00' }]);
  const between = mk('B', pts(2), { from: 'clock' }, [{ in: '10:30', out: '12:30' }]);
  assert.deepEqual(dayChecks([brk, between]), [], 'a building seen during the other\'s break is not an overlap');
  assert.deepEqual(dayChecks([mk('X', pts(1), { from: 'clock' }, [{ in: '08:00', out: '' }]), mk('Y', pts(1), { from: 'clock' }, [{ in: '09:00', out: '' }])]).map((c) => c.text).slice(-1), ['X and Y times overlap from 9:00 AM']);
});

test('the month summary (approved picture A1)', () => {
  const rows = (n, k = 'PN') => Array.from({ length: n }, (_, i) => ['Bird', `B${i}`, String(8000 + i), k]);
  const mk = (date, id, r, info, clock) => buildingDay({ date, id, name: id, rows: r, info, clockSegs: clock });
  const bds = [
    mk('2026-12-01', 'Wellsprings', rows(5), { from: 'clock', sent: 1 }, [{ in: '15:30', out: '16:00' }]),
    mk('2026-12-01', 'Springdale', [...rows(2, 'MN'), ...rows(1, 'HP')], { from: 'clock' }, [{ in: '16:20', out: '17:20' }]),
    mk('2026-12-02', 'Wellsprings', rows(3), { from: 'clock' }, [{ in: '08:00', out: '' }]),
    mk('2026-12-03', 'Old Place', [['Duck', 'Ella', '8000']], undefined, []),
  ];
  const s = monthSummary(bds, ['Springdale', 'Wellsprings']);
  assert.equal(s.days, 3); assert.equal(s.visits, 12); assert.equal(s.minutes, 90, 'a building-day with no end time is left out of the minutes');
  assert.deepEqual(s.kinds, { PN: 8, MN: 2, HP: 1, DC: 0 });
  assert.equal(s.shared, 1); assert.equal(s.sharedOf, 3, 'shared out of the building-days whose sharing is known');
  assert.deepEqual(s.byB.map((b) => [b.name, b.days, b.visits, b.minutes]), [['Springdale', 1, 3, 60], ['Wellsprings', 2, 8, 30], ['Old Place', 1, 1, 0]], 'the app\'s order, then the rest');
});

test('building colours: exactly the spec\'s table (section 7)', () => {
  const t = { Wellsprings: ['#257de0', '#338ced'], Springdale: ['#008a17', '#0aac23'], 'Springdale Post Acute': ['#008a17', '#0aac23'], 'Desert Blossom': ['#ee7fac', '#e24d8b'],
    'Show Low': ['#6a4ce2', '#9887ef'], 'Haven Health of Show Low': ['#6a4ce2', '#9887ef'], Lakeside: ['#00b894', '#00a888'], 'Haven Health of Lakeside': ['#00b894', '#00a888'],
    'Heritage Court': ['#8d6e63', '#a1887f'], Montecito: ['#607d8b', '#90a4ae'], 'Alta Mesa': ['#c2185b', '#f06292'], 'Tempe Post Acute': ['#00838f', '#4dd0e1'],
    Mobile: ['#3949ab', '#7986cb'], 'Maple Grove Rehab': ['#757575', '#bdbdbd'], '': ['#757575', '#bdbdbd'] };
  for (const [name, c] of Object.entries(t)) assert.deepEqual(buildingColour(name), c, name);
  assert.deepEqual(buildingColour('DESERT-BLOSSOM.'), t['Desert Blossom'], 'spaces, capitals and punctuation removed');
  assert.equal(squash('Show Low!'), 'showlow');
});

test('the catch-up choice: the day just sent first, then what an address lacks or has with other content, oldest first, at most 60', () => {
  const c = (key, from = 'day', hash = 'h1') => ({ key, date: key.split('|')[0], name: key.split('|')[1], from, hash });
  const cands = [c('2026-12-10|Wellsprings'), c('2026-12-01|Springdale', 'log'), c('2026-12-03|Wellsprings', 'log', 'h9'), c('2026-12-12|Wellsprings'), c('2026-12-02|Lakeside', 'log')];
  const had = { '2026-12-10|Wellsprings': { h: 'h1', f: 'day', has: 'day' }, '2026-12-12|Wellsprings': { h: 'h1', f: 'day', has: 'day' },
    '2026-12-01|Springdale': { h: 'h1', f: 'day', has: 'day' }, '2026-12-03|Wellsprings': { h: 'h8', f: 'log', has: 'log' } };
  const got = chooseRecords(cands, had, { first: '2026-12-12|Wellsprings' }).map((x) => x.key);
  assert.deepEqual(got, ['2026-12-12|Wellsprings', '2026-12-02|Lakeside', '2026-12-03|Wellsprings'],
    'the day just sent always goes first; unchanged ones are skipped; a log record never goes where the computer keeps a day record; the rest oldest first');
  assert.deepEqual(chooseRecords(cands, {}, { first: '' }).map((x) => x.key), ['2026-12-01|Springdale', '2026-12-02|Lakeside', '2026-12-03|Wellsprings', '2026-12-10|Wellsprings', '2026-12-12|Wellsprings'], 'a new address gets everything, oldest first');
  assert.deepEqual(chooseRecords([c('2026-12-10|Wellsprings', 'day', 'h2')], had).map((x) => x.key), ['2026-12-10|Wellsprings'], 'a day record whose content changed (an end time fixed later) goes again');
  assert.deepEqual(chooseRecords([c('2026-12-11|W', 'day', 'h1')], { '2026-12-11|W': { h: 'h1', f: 'day', bad: 1 } }), [], 'a record the computer refused goes again only when it changes');
  const many = Array.from({ length: 150 }, (_, i) => c(`2026-${String(1 + Math.floor(i / 28)).padStart(2, '0')}-${String(1 + (i % 28)).padStart(2, '0')}|B`, 'log'));
  assert.equal(RECORDS_PER_SEND, 60);
  assert.equal(chooseRecords(many, {}).length, 60, 'at most 60 per Send day');
  assert.equal(chooseRecords(many, {}, { limit: 30 }).length, 30);
});

test('Send day: the records go after the send is finished, are not waited for, and cannot fail it', () => {
  const app = read('js/app.js');
  const send = app.slice(app.indexOf('async function sendDay('), app.indexOf('async function sendLabFiles('));
  const at = send.indexOf('vrQueue(');
  assert.ok(at > send.indexOf('day.sends.push(send);') && at > send.indexOf('await saveDay(day);') && at < send.indexOf('} catch (err) {'), 'after the send is saved, inside the part that runs only when it worked');
  assert.ok(/try \{ vrQueue\(calKey\(day\.date, day\.building\), got\); \} catch \(e\)/.test(send), 'in its own try, not awaited');
  assert.ok(!/await vrQueue|await vrSendAll/.test(app), 'nothing waits for the records');
  assert.ok(app.includes('api/visitrecord') && app.includes("if (res.status === 404) { old.push(baseName(base)); break; }"), 'a 404 = an older receiver: stop for this address');
});

test('Settings: "Calendar: Month grid / By building" under How the app looks; Month grid by default', () => {
  assert.deepEqual(CAL_VIEWS, [['month', 'Month grid'], ['building', 'By building']]);
  for (const s of [undefined, null, {}, { calView: 'month' }, { calView: 'x' }]) assert.equal(calView(s), 'month');
  assert.equal(calView({ calView: 'building' }), 'building');
  assert.equal(looksSummary({}), 'Classic look', 'the default adds nothing to the folded heading');
  assert.equal(looksSummary({ look: 'new', calView: 'building' }), 'New look · calendar by building');
  const app = read('js/app.js');
  const block = app.slice(app.indexOf('id="s-looks" data-setbody'), app.indexOf('<label>Your name'));
  assert.ok(block.includes('<div id="s-calview">') && block.includes('data-act="calview"'), 'the pair is inside the heading\'s block');
  // the calendar's own rules touch only the calendar screen; the New look's touches stay under html.look-new
  const sel = CAL_CSS.replace(/@media[^{]*\{([^{}]*\{[^}]*\})\s*\}/g, '$1').split('}').map((x) => x.split('{')[0].trim()).filter(Boolean).flatMap((x) => x.split(',').map((y) => y.trim()));
  assert.ok(sel.length > 40 && sel.every((x) => x.startsWith('.mgcal ')), `every calendar rule starts with .mgcal: ${sel.filter((x) => !x.startsWith('.mgcal ')).join(' | ')}`);
  assert.ok(LOOK_CSS.includes('html.look-new .mgcal .mg-card'));
});
