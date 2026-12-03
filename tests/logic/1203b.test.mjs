// Made-up data only. Pure logic of APP-12-03B: "Reported" (nursing / patient / free text) and the therapy sentence.
import * as n from '../../app/js/note.js';
import * as d from '../../app/js/defaults.js';
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
const eq = (a, b, m) => ok(a === b, `${m}: got "${a}"`);
const text = 'Pt assessed up in chair. Pain 2/10. Pt continues to work with therapy.';
const keys = d.DETAILS.map((x) => x.key);
ok(keys.includes('reported') && !keys.includes('nursing') && !keys.includes('new') && keys.includes('therapy'), 'one Reported button replaces Nursing and New; Therapy stays');
eq(d.REPORTED.map((r) => r.label).join(', '), 'Nursing, Patient, Therapy, Free text', 'who reported it');
// reported
eq(n.fullNote({ text, fields: { nursing: 'No new concerns per nursing' } }), 'Pt assessed up in chair. No new concerns per nursing. Pain 2/10. Pt continues to work with therapy.', 'nursing preset, as before');
eq(n.fullNote({ text, fields: { nursing: 'pt refused shower' } }), 'Pt assessed up in chair. Per nursing, pt refused shower. Pain 2/10. Pt continues to work with therapy.', 'nursing typed, as before');
eq(n.fullNote({ text, fields: { ptrep: 'poor sleep last night' } }), 'Pt assessed up in chair. Pt reports poor sleep last night. Pain 2/10. Pt continues to work with therapy.', 'patient');
eq(n.fullNote({ text, fields: { new: 'family at bedside' } }), 'Pt assessed up in chair. Family at bedside. Pain 2/10. Pt continues to work with therapy.', 'free text is written as typed');
eq(n.fullNote({ text, fields: { nursing: 'No new concerns per nursing', ptrep: 'nausea', new: 'daughter visiting' } }), 'Pt assessed up in chair. No new concerns per nursing. Pt reports nausea. Daughter visiting. Pain 2/10. Pt continues to work with therapy.', 'all three together, in that order');
// therapy
const th = (ther, therapy) => n.therapySentence({ ther, fields: { therapy } });
eq(th(undefined, '100'), 'Pt ambulated 100 ft with therapy.', 'a number alone, as before');
eq(th({ mode: 'ambulated' }, '150'), 'Pt ambulated 150 ft with therapy.', 'ambulated + feet');
eq(th({ mode: 'ambulated', device: 'walker' }, '150'), 'Pt ambulated 150 ft with therapy using a walker.', 'with a walker');
eq(th({ device: 'cane' }, '50'), 'Pt ambulated 50 ft with therapy using a cane.', 'a cane without tapping Ambulated');
eq(th({ mode: 'wheeled' }, '200'), 'Pt wheeled 200 ft with therapy.', 'wheeled');
eq(th({ mode: 'wheeled', device: 'walker' }, '200'), 'Pt wheeled 200 ft with therapy.', 'wheeled: no walker in the sentence');
eq(th({ mode: 'ambulated' }, ''), 'Pt ambulated with therapy.', 'ambulated with no distance');
eq(th({ device: 'walker' }, ''), 'Pt ambulated with therapy using a walker.', 'walker with no distance');
eq(th({ no: true }, ''), 'Pt did not participate in therapy today.', 'did not participate, no reason');
eq(th({ no: true, why: ['ill'] }, ''), 'Pt did not participate in therapy today due to feeling ill.', 'one reason');
eq(th({ no: true, why: ['pain', 'ill', 'diarrhea'] }, ''), 'Pt did not participate in therapy today due to feeling ill, diarrhea and pain limitations.', 'three reasons, in button order');
eq(th({ mode: 'ambulated', device: 'walker' }, 'needed two rest breaks'), 'Pt ambulated with therapy using a walker. Therapy: needed two rest breaks.', 'typed text follows the buttons');
eq(th(undefined, 'worked on transfers'), 'Therapy: worked on transfers.', 'typed text alone, as before');
eq(th(undefined, 'Did not ambulate with therapy today'), 'Did not ambulate with therapy today.', 'the earlier button\'s words on an older note stay as they were');
eq(th(undefined, ''), '', 'nothing set');
eq(n.fullNote({ text, ther: { mode: 'ambulated', device: 'walker' }, fields: { therapy: '100' } }), 'Pt assessed up in chair. Pain 2/10. Pt continues to work with therapy. Pt ambulated 100 ft with therapy using a walker.', 'it goes after the therapy sentence');
console.log(`logic 12-03B: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
