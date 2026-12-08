// APP-12-05E: the Split button - a split visit, by the doctor's letter. Made-up patients only.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { splitLines, setSplit, summaryLines, fullNote, carryForward, noteSources } from '../../app/js/note.js';
import { DETAILS, SPLIT_DOCS } from '../../app/js/defaults.js';
const pt = () => ({ last: 'Duck', first: 'Pat', mrn: '9002', text: 'Pt assessed in bed. No complaints.', fields: {} });
test('Split sits right after DC, with the letters W and Q', () => {
  const keys = DETAILS.map((d) => d.key);
  assert.equal(keys.indexOf('split'), keys.indexOf('dc') + 1);
  assert.deepEqual(SPLIT_DOCS, ['W', 'Q']);
});
test('a letter is picked, changed and taken off', () => {
  const p = pt();
  assert.deepEqual(splitLines(p), []);
  setSplit(p, 'W'); assert.deepEqual(splitLines(p), ['Split: W']);
  setSplit(p, 'Q'); assert.deepEqual(splitLines(p), ['Split: Q']);
  setSplit(p, 'Q'); assert.deepEqual(splitLines(p), []); assert.ok(!('split' in p));
  setSplit(p, 'w'); assert.deepEqual(splitLines(p), ['Split: W']);
  setSplit(p, '12'); assert.deepEqual(splitLines(p), []);
});
test('the line goes out under the patient and never into the note text', () => {
  const p = pt(); setSplit(p, 'Q');
  assert.ok(!/split/i.test(fullNote(p)));
  const out = summaryLines({ date: '2026-12-05', patients: [p] }, { name: 'Place Hall' }, {});
  const at = out.findIndex((l) => l.startsWith('DUCK, PAT (9002):'));
  assert.ok(at >= 0 && out.slice(at + 1).includes('Split: Q'), out.join(' | '));
  const none = summaryLines({ date: '2026-12-05', patients: [pt()] }, { name: 'Place Hall' }, {});
  assert.ok(!none.some((l) => /^Split:/.test(l)));
});
test('it is for that day only', () => {
  const p = pt(); setSplit(p, 'W');
  assert.ok(!/split/i.test(carryForward(fullNote(p), null, {})));
  assert.ok(!noteSources(p).some((x) => x.k === 'split'));
});
