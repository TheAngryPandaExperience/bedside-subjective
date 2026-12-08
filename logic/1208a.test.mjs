// APP-12-08A (12/8/2026): dialysis chair time, Assessed "in", kept exam devices, note type, visit times. Made-up patients.
import assert from 'node:assert';
import { DEFAULT_LOCATIONS, LOC_PLACES, NOTE_TYPES, HP_MINUTES, DIAL_TIMES } from '../../app/js/defaults.js';
import { dialTime, dialysisSentence, standingState, locSentence, LOC_RE, devLines, devCarry, devText, noteType, noteTypeAuto, setNoteType, setSplit, visitTimes, summaryLines } from '../../app/js/note.js';
import { makeDocx } from '../../app/js/docx.js';

// --- 1. dialysis time ---
assert.equal(dialTime('6'), '6:00 AM'); assert.equal(dialTime('6am'), '6:00 AM'); assert.equal(dialTime('6:30 PM'), '6:30 PM');
assert.equal(dialTime('14:15'), '2:15 PM'); assert.equal(dialTime('0630'), '6:30 AM'); assert.equal(dialTime('12 pm'), '12:00 PM'); assert.equal(dialTime('12am'), '12:00 AM');
for (const bad of ['', 'soon', '25', '6:75', '13pm']) assert.equal(dialTime(bad), '', `not a time: ${bad}`);
for (const t of DIAL_TIMES) assert.equal(dialTime(t), t, 'every button is a time the app reads back the same');
const dial = { days: ['Mon', 'Wed', 'Fri'], time: '6:00 AM', access: 'AV fistula', side: 'left', site: 'upper arm' };
assert.equal(dialysisSentence({ dial }), 'Pt receives dialysis on Monday, Wednesday and Friday at 6:00 AM via left upper arm AV fistula.');
assert.equal(dialysisSentence({ dial: { ...dial, time: undefined } }), 'Pt receives dialysis on Monday, Wednesday and Friday via left upper arm AV fistula.', 'no time = the sentence as before');
assert.equal(dialysisSentence({ dial: { time: '6am' } }), 'Pt receives dialysis at 6:00 AM.');
assert.equal(standingState({ dial }).dial.time, '6:00 AM', 'the time is carried to the next day with the days and access');

// --- 2. Assessed "in" ---
assert.ok(DEFAULT_LOCATIONS.some((l) => l.text === 'Pt assessed with walker.'), 'walker is one of the Assessed choices');
assert.ok(LOC_PLACES.includes('therapy room'));
assert.equal(locSentence('Pt assessed with walker.', 'therapy room'), 'Pt assessed with walker in therapy room.');
assert.equal(locSentence('Pt assessed in wheelchair.', ' in dining room. '), 'Pt assessed in wheelchair in dining room.', 'a typed "in" or period is not doubled');
assert.equal(locSentence('Pt assessed up at bedside.', ''), 'Pt assessed up at bedside.', 'no place = as before');
assert.ok(LOC_RE.test(locSentence('Pt assessed with walker.', 'therapy room')), 'still read as the assessed sentence');

// --- 3. kept exam devices ---
const dev = { ostomy: 'colostomy', fistula: '1', fisSide: 'left', fisSite: 'upper arm' };
assert.deepEqual(devLines({ dev }), ['Exam device: Ostomy: colostomy', 'Exam device: AV fistula: left upper arm']);
assert.equal(devText({ fistula: '1' }, 'fistula'), 'present', 'a fistula with no side picked still has words');
assert.deepEqual(devLines({}), []);
assert.deepEqual(devLines({ dev: { ...dev, off: ['ostomy'] } }), ['Exam device off: Ostomy', 'Exam device: AV fistula: left upper arm'], 'Take off sends "off" for that one');
assert.deepEqual(devCarry(dev), { ostomy: 'colostomy', fistula: true, fisSide: 'left', fisSite: 'upper arm' }, 'both follow the patient to the next note');
assert.deepEqual(devCarry({ ...dev, off: ['ostomy'] }), { fistula: true, fisSide: 'left', fisSite: 'upper arm' }, 'what was taken off is not carried');
assert.equal(devCarry({ ostomy: 'colostomy', off: ['ostomy'] }), null);
{ const day = { date: '2026-12-08', building: 'Test Hall', patients: [{ last: 'Duck', first: 'Donald', mrn: '1111', text: 'Pt assessed up at bedside.', fields: {}, dev }], sends: [] };
  const L = summaryLines(day); const i = L.findIndex((l) => l.startsWith('DUCK, DONALD'));
  assert.ok(i >= 0 && L.slice(i + 1).includes('Exam device: Ostomy: colostomy') && !L[i].includes('Exam device'), 'the device lines go under the patient, never in the note text'); }

// --- 4. note type ---
assert.deepEqual(NOTE_TYPES, ['PN', 'MN', 'HP', 'DC']);
assert.equal(noteType({}), 'PN'); assert.equal(noteType({ isNew: true }), 'MN'); assert.equal(noteType({ dc: { on: 'today' } }), 'DC'); assert.equal(noteType({ dc: { on: 'week' } }), 'PN');
{ const p = { isNew: true }; setSplit(p, 'W'); assert.equal(noteType(p), 'HP', 'a split visit is HP');
  setNoteType(p, 'PN'); assert.equal(noteType(p), 'PN', 'his tap wins'); setNoteType(p, 'HP'); assert.equal(p.ntype, undefined, 'tapping what the app picked stores nothing'); assert.equal(noteTypeAuto(p), 'HP'); }

// --- 5. visit times: his own example ---
const V = (s) => s.split(' ').map((type) => ({ type }));
let r = visitTimes([{ in: '08:00', out: '09:30' }], V('PN HP PN MN DC'));
assert.ok(r.ok && r.total === 90 && r.hp === 1 && r.others === 4 && r.each === 18.75);
assert.deepEqual(r.rows, [{ minutes: 19, at: '08:00' }, { minutes: 15, at: '08:19' }, { minutes: 19, at: '08:34' }, { minutes: 19, at: '08:53' }, { minutes: 18, at: '09:12' }]);
assert.equal(HP_MINUTES, 15);
// the minutes always add up to the total, the first visit is the start time, the last visit ends at the end time
for (const [span, kinds] of [[['07:10', '11:47'], 'PN PN PN PN PN PN PN'], [['13:00', '16:00'], 'HP HP PN PN PN PN PN PN PN PN PN'], [['08:00', '08:45'], 'HP PN'], [['09:00', '10:00'], 'PN']]) {
  const x = visitTimes([{ in: span[0], out: span[1] }], V(kinds));
  assert.ok(x.ok, kinds); assert.equal(x.rows.reduce((n, y) => n + y.minutes, 0), x.total, 'minutes add up');
  assert.equal(x.rows[0].at, span[0], 'the first visit is the start time');
  const last = x.rows[x.rows.length - 1]; const [h, m] = last.at.split(':').map(Number); const end = h * 60 + m + last.minutes;
  assert.equal(`${String(Math.floor(end / 60)).padStart(2, '0')}:${String(end % 60).padStart(2, '0')}`, span[1], 'the last visit ends at the end time');
  V(kinds).forEach((v, i) => { if (v.type === 'HP') assert.equal(x.rows[i].minutes, 15); });
  const o = x.rows.filter((_, i) => V(kinds)[i].type !== 'HP').map((y) => y.minutes); assert.ok(Math.max(...o) - Math.min(...o) <= 1, 'the others are equal to the minute');
}
// a break (clocked out and back in) is not counted, and no visit starts inside it
r = visitTimes([{ in: '08:00', out: '09:00' }, { in: '09:30', out: '10:00' }], V('PN PN PN'));
assert.ok(r.total === 90 && r.breaks === 30); assert.deepEqual(r.rows.map((x) => x.at), ['08:00', '08:30', '09:30']);
r = visitTimes([{ in: '08:00', out: '09:00' }, { in: '10:00', out: '11:00' }], V('PN PN PN')); // a visit that runs across the break
assert.deepEqual(r.rows.map((x) => x.at), ['08:00', '08:40', '10:20']);
// only HP notes: 15 minutes each, the rest is said, not spread
r = visitTimes([{ in: '08:00', out: '09:00' }], V('HP HP')); assert.ok(r.ok && r.left === 30); assert.deepEqual(r.rows, [{ minutes: 15, at: '08:00' }, { minutes: 15, at: '08:15' }]);
// what stops it
assert.match(visitTimes([{ in: '08:00', out: '' }], V('PN')).error, /still clocked in/);
assert.match(visitTimes([], V('PN')).error, /no start and end time/);
assert.match(visitTimes([{ in: '08:00', out: '09:00' }], []).error, /No patient has a note/);
assert.match(visitTimes([{ in: '08:00', out: '08:20' }], V('HP HP')).error, /Not enough time/);
assert.match(visitTimes([{ in: '08:00', out: '08:16' }], V('HP PN PN')).error, /Not enough time/);

// --- the Word file: a real table ---
{ const bytes = makeDocx(['Visit Times', { table: [['#', 'Patient', 'Time'], ['1', 'DUCK, DONALD (1111) <&>', '8:00 AM']] }, 'after']);
  const text = new TextDecoder().decode(bytes);
  assert.ok(text.includes('<w:tbl>') && text.includes('<w:tblBorders>') && text.includes('DUCK, DONALD (1111) &lt;&amp;&gt;') && text.includes('<w:b/>'), 'the list is a table with lines and a bold first row');
  assert.ok(new TextDecoder().decode(makeDocx(['one', '', 'two'])).includes('<w:p/>') && !new TextDecoder().decode(makeDocx(['one'])).includes('<w:tbl>'), 'plain files are made as before'); }
console.log('1208a ok');
