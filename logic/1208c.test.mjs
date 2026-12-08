// APP-12-08C: GI/GU - "condom catheter" and "constipation" (his words: "In gi/gu button need to add condom catheter and
// constipation or constipated"). Made-up patient.
import assert from 'node:assert';
import { GI_SYMPTOMS, CATHETERS, CATH_TEXT, PHRASE_VARIANTS } from '../../app/js/defaults.js';
import { fullNote, guSentence, noteClashes } from '../../app/js/note.js';

assert.equal(GI_SYMPTOMS[0], 'constipation', 'constipation is the first GI choice');
assert.ok(CATHETERS.includes('Condom') && CATH_TEXT.Condom === 'Condom catheter in place', 'the condom catheter choice writes "Condom catheter in place"');
assert.equal(guSentence({ gu: { cath: 'Condom', cathOk: true } }), 'Condom catheter in place, denies any complications.');
assert.equal(guSentence({ gu: { gi: ['constipation'] } }), 'Pt complains of constipation.');
assert.equal(guSentence({ gu: { gi: ['nausea', 'constipation'] } }), 'Pt complains of constipation and nausea.');

const pt = (deny) => ({ last: 'Duck', first: 'Donald', mrn: '1111', fields: {}, status: '', text: `Pt assessed up at bedside. Denies breathing complications. ${deny} Pt continues to work with therapy.` });
// each routine wording of the denial is taken out, and the complaint goes in its place
const four = PHRASE_VARIANTS.find((v) => v.includes('Denies constipation.'));
assert.equal(four.length, 4);
for (const deny of four) {
  const p = pt(deny); p.gu = { gi: ['constipation'] };
  const n = fullNote(p);
  assert.equal(n, 'Pt assessed up at bedside. Denies breathing complications. Pt complains of constipation. Pt continues to work with therapy.', `"${deny}" -> ${n}`);
  assert.equal(noteClashes(p).filter((c) => c.what === 'constipation').length, 0, 'nothing left that does not fit together');
}
// the BM sentence comes along, in the same place
{ const p = pt('Denies constipation.'); p.gu = { gi: ['constipation', 'bloating'] }; p.bm = { date: '2026-12-05', dos: '2026-12-08', how: 'date' };
  assert.ok(fullNote(p).includes('Denies breathing complications. Last BM 12/5/26. Pt complains of constipation and bloating. Pt continues'), fullNote(p)); }
// not tapped: the note is as before
{ const p = pt('Denies constipation.'); p.gu = { gi: ['nausea'] };
  assert.ok(fullNote(p).includes('Denies constipation. Pt complains of nausea.'), 'another GI complaint leaves the denial alone'); }
// a longer sentence that denies something else too is not cut up: both stay, and it is shown as a clash
{ const p = pt('Denies constipation, no s/sx of sedation during assessment.'); p.gu = { gi: ['constipation'] };
  const n = fullNote(p);
  assert.ok(n.includes('Denies constipation, no s/sx of sedation during assessment.') && n.includes('Pt complains of constipation.'));
  assert.ok(noteClashes(p).some((c) => c.what === 'constipation'), 'and the app points it out'); }
// no denial in the note: the sentence is simply added
{ const p = { last: 'Duck', first: 'Donald', mrn: '1111', fields: {}, status: '', text: 'Pt assessed up at bedside.', gu: { gi: ['constipation'] } };
  assert.equal(fullNote(p), 'Pt assessed up at bedside. Pt complains of constipation.'); }
console.log('1208c ok');
