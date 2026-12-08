// APP-12-07D: "Not seen" (his words: 'I want a "not seen" button. And buttons: not admitted, at specialist appointment.
// This keeps that the patient was not seen but demographics'). Made-up patients.
import assert from 'node:assert';
import { NOT_SEEN_WHY } from '../../app/js/defaults.js';
import { summaryLines, setNotSeen, notSeenWhy, notSeenLine, notSeenText, setNotSeenText } from '../../app/js/note.js';

const pt = (last, first, mrn, text) => ({ last, first, mrn, text, fields: {}, status: '' });
const day = { date: '2026-12-07', building: 'Test Hall', patients: [pt('Mouse', 'Mickey', '7961', 'Pt assessed up at bedside.'), pt('Duck', 'Donald', '1111', ''), pt('Dog', 'Pluto', '7963', 'Pt assessed in wheelchair.')], sends: [] };
assert.deepEqual(NOT_SEEN_WHY, ['not admitted', 'at specialist appointment'], 'the two reasons he named');

const before = summaryLines(day);
assert.ok(before.some((l) => l.startsWith('DUCK, DONALD (1111): New pt')), 'before: a patient with nothing typed goes as before');

setNotSeen(day.patients[1], true, 'at specialist appointment');
assert.equal(notSeenWhy(day.patients[1]), 'at specialist appointment');
assert.equal(notSeenLine(day.patients[1]), 'Not seen: DUCK, DONALD (1111) - at specialist appointment');
let L = summaryLines(day);
assert.equal(L[3], 'Not seen: DUCK, DONALD (1111) - at specialist appointment', 'the line sits right under the date, above the first patient');
assert.ok(!L.some((l) => l.startsWith('DUCK, DONALD')), 'the patient has no note line of his own');
assert.ok(L.some((l) => l.startsWith('MOUSE, MICKEY (7961):')) && L.some((l) => l.startsWith('DOG, PLUTO (7963):')), 'the others are sent as always');
assert.equal(day.patients[1].last, 'Duck'); assert.equal(day.patients[1].mrn, '1111'); // name and number are untouched

// no reason; and a patient who has a note typed
setNotSeen(day.patients[1], true);
setNotSeen(day.patients[2], true, 'not admitted');
L = summaryLines(day);
assert.equal(L[3], 'Not seen: DUCK, DONALD (1111)');
assert.equal(L[4], 'Not seen: DOG, PLUTO (7963) - not admitted');
assert.ok(!L.some((l) => /wheelchair/.test(l)), 'a typed note is not sent while the patient is marked not seen');
assert.equal(day.patients[2].text, 'Pt assessed in wheelchair.', 'and it is kept on the phone');

// his words: "I need a free text area in each button" - each button keeps its own words
setNotSeen(day.patients[1], true, 'at specialist appointment'); setNotSeenText(day.patients[1], ' cardiology,\n back about 2 pm ');
assert.equal(notSeenLine(day.patients[1]), 'Not seen: DUCK, DONALD (1111) - at specialist appointment: cardiology, back about 2 pm');
setNotSeen(day.patients[1], true, 'not admitted'); assert.equal(notSeenText(day.patients[1]), '', 'another button starts with its own empty box');
setNotSeenText(day.patients[1], 'expected tomorrow'); assert.equal(notSeenLine(day.patients[1]), 'Not seen: DUCK, DONALD (1111) - not admitted: expected tomorrow');
setNotSeen(day.patients[1], true); setNotSeenText(day.patients[1], 'out on pass'); assert.equal(notSeenLine(day.patients[1]), 'Not seen: DUCK, DONALD (1111) - out on pass', 'Not seen alone takes words too');
setNotSeen(day.patients[1], true, 'at specialist appointment'); assert.equal(notSeenText(day.patients[1]), 'cardiology, back about 2 pm', 'going back to a button brings its words back');
for (const w of ['', 'not admitted', 'at specialist appointment']) { setNotSeen(day.patients[1], true, w); setNotSeenText(day.patients[1], ''); }
assert.equal(day.patients[1].notSeenNote, undefined, 'emptied boxes leave nothing behind');
// undo
setNotSeen(day.patients[1], false); setNotSeen(day.patients[2], false);
assert.deepEqual(summaryLines(day), before, 'undo puts the day back exactly as it was');
console.log('1207d ok');
